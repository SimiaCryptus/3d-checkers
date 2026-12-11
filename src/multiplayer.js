import { RED, BLACK } from './engine/Board.js';

/**
 * 3D Checkers — 2P Turn-Based Multiplayer Adapter
 * Connects GameController to window.CognotikMultiplayer (js/multiplayer.js).
 */
export function registerMultiplayer({
  game,
  bus,
  store,
  scene,
  pieces,
  highlights,
  posOf,
  menu,
  toast,
  onUiUpdate,
}) {
  const mp = window.CognotikMultiplayer;
  if (!mp) return null;

  let roomCtx = null;
  let replaying = false;

  function seatToSide(seat) {
    if (!roomCtx) return RED;
    const swap =
      roomCtx.settings.hostSide === 'black'
        ? 1
        : roomCtx.settings.hostSide === 'random'
          ? Number(BigInt(roomCtx.seed || 0) & 1n)
          : 0;
    return (seat ^ swap ^ (roomCtx.round & 1)) === 0 ? RED : BLACK;
  }

  function updateNamesFromPlayers() {
    if (!roomCtx) return;
    const redPlayer = roomCtx.players.find((_, i) => seatToSide(i) === RED);
    const blackPlayer = roomCtx.players.find((_, i) => seatToSide(i) === BLACK);
    store.set('redName', redPlayer?.name || 'Waiting for Red…');
    store.set('blackName', blackPlayer?.name || 'Waiting for Black…');
  }

  function startRound() {
    if (!roomCtx) return;
    const mySeat = roomCtx.players.findIndex((p) => p.uid === roomCtx.myUid);
    const assignedSide = mySeat === 0 || mySeat === 1 ? seatToSide(mySeat) : -1;
    const bothSeated = roomCtx.players.length >= 2;
    roomCtx.pendingDrawPly = null;
    roomCtx.drawOfferedByMe = false;

    updateNamesFromPlayers();
    menu.canCancel = true;
    menu.hide();

    game.newGame({
      ...roomCtx.settings,
      mode: 'mp',
      localSide: bothSeated ? assignedSide : -1,
    });
    scene.setClassicCamera(!!roomCtx.settings.classic, assignedSide === BLACK ? 'black' : 'red');
    notifyUi();
  }

  function notifyUi() {
    if (!roomCtx) {
      onUiUpdate(null);
      return;
    }
    const mySeat = roomCtx.players.findIndex((p) => p.uid === roomCtx.myUid);
    const assignedSide = mySeat === 0 || mySeat === 1 ? seatToSide(mySeat) : -1;
    const opponentPlayer =
      roomCtx.players.find((p, i) => (i === 0 || i === 1) && p.uid !== roomCtx.myUid) || null;
    onUiUpdate({
      ...roomCtx,
      mySeat,
      assignedSide,
      waitingForOpponent: roomCtx.players.length < 2,
      opponentOffline: Boolean(opponentPlayer && !opponentPlayer.connected),
      opponentName: opponentPlayer?.name || null,
      rematchVotedByMe: roomCtx.rematchVotes.has(roomCtx.myUid),
      rematchCount: roomCtx.rematchVotes.size,
      shareUrl: mp.getShareUrl(),
    });
  }

  bus.on('moveMade', ({ prev, state, notation, remote }) => {
    if (!roomCtx || game.config?.mode !== 'mp') return;
    // Clear any stale draw offer once a move is played
    if (
      (roomCtx.pendingDrawPly !== null && roomCtx.pendingDrawPly !== undefined) ||
      roomCtx.drawOfferedByMe
    ) {
      roomCtx.pendingDrawPly = null;
      roomCtx.drawOfferedByMe = false;
      notifyUi();
    }
    if (remote) return;
    mp.send(
      'turn:move',
      {
        round: roomCtx.round,
        ply: prev.ply,
        notation,
        hash: state.hash,
      },
      { endTurn: true }
    );
  });

  bus.on('gameOver', () => {
    if (roomCtx && game.config?.mode === 'mp') {
      roomCtx.pendingDrawPly = null;
      roomCtx.drawOfferedByMe = false;
      notifyUi();
    }
  });

  mp.registerGame({
    gameId: '3d-checkers',
    modes: [
      { id: 'duel', label: 'Online Duel (2P)', minPlayers: 2, maxPlayers: 2, turnMode: true },
      {
        id: 'skirmish',
        label: 'Quick 3D Skirmish (2P)',
        minPlayers: 2,
        maxPlayers: 2,
        turnMode: true,
      },
    ],
    getSettings: () => {
      const classic = !!store.get('classic');
      return {
        classic,
        setup: store.get('setup') ?? 'standard',
        size: classic ? 8 : +store.get('size') || 8,
        levels: classic ? 1 : +store.get('levels') || 2,
        forcedCapture: classic ? true : store.get('forcedCapture') !== false,
        menSideways: classic ? false : !!store.get('menSideways'),
        drawMoves: +store.get('drawMoves') || 40,
        hostSide: 'red',
      };
    },
    applyRoomConfig: ({ roomId, mode, settings, seed, myUid, players }) => {
      const effective =
        mode === 'skirmish'
          ? {
              classic: false,
              size: 6,
              levels: 2,
              setup: 'skirmish',
              forcedCapture: true,
              menSideways: false,
              drawMoves: 30,
              hostSide: 'random',
            }
          : {
              classic: !!settings.classic,
              setup: settings.setup ?? 'standard',
              size: settings.classic ? 8 : +settings.size || 8,
              levels: settings.classic ? 1 : +settings.levels || 2,
              forcedCapture: settings.classic ? true : settings.forcedCapture !== false,
              menSideways: settings.classic ? false : !!settings.menSideways,
              drawMoves: +settings.drawMoves || 40,
              hostSide: settings.hostSide || 'red',
            };

      // Sync shared rules into store so GameController.rules matches on both clients
      store.set('classic', effective.classic);
      store.set('setup', effective.setup);
      store.set('size', effective.size);
      store.set('levels', effective.levels);
      store.set('forcedCapture', effective.forcedCapture);
      store.set('menSideways', effective.menSideways);
      store.set('drawMoves', effective.drawMoves);

      roomCtx = {
        roomId,
        mode,
        settings: effective,
        seed: seed ?? 0,
        round: 0,
        myUid,
        players: players || [],
        rematchVotes: new Set(),
        pendingDrawPly: null,
        drawOfferedByMe: false,
      };
      replaying = true;
      startRound();
    },
    onPresence: ({ players }) => {
      if (!roomCtx) return;
      roomCtx.players = players || [];
      updateNamesFromPlayers();
      const mySeat = roomCtx.players.findIndex((p) => p.uid === roomCtx.myUid);
      if (
        game.config?.mode === 'mp' &&
        roomCtx.players.length >= 2 &&
        game.localSide === -1 &&
        (mySeat === 0 || mySeat === 1)
      ) {
        game.localSide = seatToSide(mySeat);
        scene.setClassicCamera(
          !!roomCtx.settings.classic,
          game.localSide === BLACK ? 'black' : 'red'
        );
        toast('Opponent joined — match started!');
      }
      notifyUi();
    },
    onEvent: (ev) => {
      if (!roomCtx) return;
      const p = ev.payload || {};
      if (typeof p.round === 'number' && p.round !== roomCtx.round) return;

      if (ev.type === 'turn:move') {
        if (!ev.replayed && ev.senderId === roomCtx.myUid) return;
        const ok = game.applyRemoteMove(p.notation, { animate: !ev.replayed });
        if (!ok || (typeof p.hash === 'number' && game.state.hash !== p.hash)) {
          if (!ev.replayed) {
            toast('Sync mismatch detected — resyncing…');
            mp.requestReconnect();
          }
        }
      } else if (ev.type === 'match:resign') {
        game.resign(p.side);
      } else if (ev.type === 'draw:offer') {
        if (ev.senderId !== roomCtx.myUid) {
          roomCtx.pendingDrawPly = p.ply;
          toast('Opponent offered a draw');
        } else {
          roomCtx.drawOfferedByMe = true;
        }
        notifyUi();
      } else if (ev.type === 'draw:respond') {
        roomCtx.pendingDrawPly = null;
        roomCtx.drawOfferedByMe = false;
        if (p.accept) {
          game.agreeDraw();
        } else if (ev.senderId !== roomCtx.myUid) {
          toast('Draw offer declined');
        }
        notifyUi();
      } else if (ev.type === 'match:rematch') {
        roomCtx.rematchVotes.add(ev.senderId);
        if (roomCtx.rematchVotes.size >= 2) {
          roomCtx.round += 1;
          roomCtx.rematchVotes.clear();
          toast('Rematch started — sides swapped!');
          startRound();
        } else {
          if (ev.senderId !== roomCtx.myUid) toast('Opponent wants a rematch!');
          notifyUi();
        }
      }
    },
    onReplayEnd: () => {
      if (!replaying) return;
      replaying = false;
      if (game.state) {
        pieces.setBoard(game.state.board, new Set());
        const last = game.history.length ? game.history[game.history.length - 1].move : null;
        if (last) highlights.setLastMove(last, posOf);
      }
      notifyUi();
    },
    onRoomClosed: ({ reason }) => {
      toast(`Room closed (${reason || 'ended'})`);
      notifyUi();
    },
    onLeave: () => {
      roomCtx = null;
      notifyUi();
    },
  });

  return {
    isActive: () => Boolean(roomCtx && game.config?.mode === 'mp'),
    getContext: () => roomCtx,
    resignOnline: () => {
      if (!roomCtx || game.status !== 'playing' || game.localSide < 0) return;
      mp.send(
        'match:resign',
        { round: roomCtx.round, side: game.localSide },
        { claimKey: `end:${roomCtx.round}` }
      );
    },
    offerDraw: () => {
      if (!roomCtx || game.status !== 'playing' || game.localSide < 0) return;
      const ply = game.state.ply;
      mp.send(
        'draw:offer',
        { round: roomCtx.round, ply },
        { claimKey: `draw:${roomCtx.round}:${ply}` }
      );
      roomCtx.drawOfferedByMe = true;
      toast('Draw offer sent');
      notifyUi();
    },
    respondDraw: (accept) => {
      if (!roomCtx || roomCtx.pendingDrawPly === null || roomCtx.pendingDrawPly === undefined) {
        return;
      }
      const ply = roomCtx.pendingDrawPly;
      mp.send(
        'draw:respond',
        { round: roomCtx.round, ply, accept: Boolean(accept) },
        { claimKey: `draw-resp:${roomCtx.round}:${ply}` }
      );
      roomCtx.pendingDrawPly = null;
      notifyUi();
    },
    voteRematch: () => {
      if (!roomCtx || game.status === 'playing') return;
      mp.send(
        'match:rematch',
        { round: roomCtx.round },
        { claimKey: `rematch:${roomCtx.round}:${roomCtx.myUid}` }
      );
    },
    copyInviteLink: async () => {
      const url = mp.getShareUrl();
      try {
        await navigator.clipboard.writeText(url);
        toast('Invite link copied!');
      } catch {
        toast('Copy the URL from your address bar');
      }
    },
  };
}
