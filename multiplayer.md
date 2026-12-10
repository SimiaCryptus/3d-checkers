# 3D Checkers — Multiplayer Design

> **Pattern:** 3. Turn-Based Shared Board  
> **Players:** 2 (Red vs Black; optional spectators join read-only if `maxPlayers > 2`, default `2`)  
> **Server Primitives Used:** `turnMode: true` (`active_seat` enforcement + `endTurn: true`), monotonic `seq`, in-memory ring buffer (`?since=seq`), atomic `claimKey` (draw/resign/rematch deduplication)  
> **Hosting / Origin:** `https://games.cognotik.com/games/3d-checkers/index.html` (same-origin `/api/mp/*` and `/ws/mp/*`)

---

## 1. Concept & Player Experience

Two friends play a synchronous head-to-head match of **Signature 3D Checkers** (or **Classic 2D Checkers**) across a shared board from their own devices. The host picks board dimensions, vertical layers, starting army, and rule variants, clicks **Host Room** in `<cognotik-game-bar>`, and sends the `?room=...` link. When the opponent joins, each player's camera automatically frames their assigned side (Red or Black), player cards display their OAuth display names, and turns alternate cleanly with full 3D jump animations, glowing last-move arcs, and clickable move history.

**Explicitly NOT synced (strictly local per client):**

- Camera orbit, zoom, presets (`1`–`5`), `flipBoard`, and `F` flip
- 3D inspection tools: `explode` slider, `focusLevel` slice (`[` / `]`), `xrayAuto` (`X`), and `levelGap`
- Visual theme (`cognotik:theme`) and `StylePanel` appearance overrides
- Move-history preview scrubbing (`game.setPreview(true)`) and hover/selection highlights prior to committing a complete move

---

## 2. Codebase Readiness Audit

| Area                           | Current State in `games/3d-checkers/`                                                                                                                                                                                                                                                                                                         | Readiness & Gaps                                                                                                                                                                                                                                                                                                                                                            |
| :----------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Core Engine**                | Pure, zero-DOM ES modules in `src/engine/`: `geometry.js` (`configureBoard`, `N`, `LEVELS`), `Board.js` (`createState`, `applyMove`, `RED=0`, `BLACK=1`), `moves.js` (`getLegalMoves`, multi-jump DFS), `notation.js` (`toNotation`, `fromNotation`), `setups.js` (`createSetup`), `status.js` (`getGameResult`), `zobrist.js` (`hashBoard`). | **Ready.** Moves serialize cleanly to compact strings (`c11-d22`, `c11xe32xg51`) and validate via `fromNotation(str, state, rules)`. `state.hash` provides built-in Zobrist desync detection.                                                                                                                                                                               |
| **Controller & Local 2P / AI** | `src/game/GameController.js` supports `cpu` (Web Worker `src/ai/ai.worker.js`), `h2h` (local 2P), and `auto` (CPU vs CPU). `clickCell(idx)` buffers multi-jump chains in `this.selection.chain` and calls `commitMove(move)` once complete.                                                                                                   | **3 targeted gaps:** (1) `isHumanTurn()` treats `h2h` as both sides local; needs a `mp` mode with `localSide` (`0` or `1`) gating input. (2) `resign()` currently forfeits `this.state.turn` instead of the resigning player's `localSide`. (3) `commitMove()` needs a `remote`/`animate` path so remote moves don't re-broadcast and `?since=seq` replays skip animations. |
| **RNG & Seeding**              | `zobrist.js` uses fixed-seed `xorshift32(0x9e3779b9)`. `setups.js`, `Board.js`, `moves.js`, and `status.js` are **100% deterministic**. The only `Math.random()` calls are in `src/ai/search.js` (lines 17, 85 — AI jitter/Easy mode), unused in PvP.                                                                                         | **Ready.** No gameplay RNG gaps; room `seed` is only needed for deterministic Red/Black side assignment when host picks random sides.                                                                                                                                                                                                                                       |
| **URL Settings & Boot**        | `src/urlSettings.js` + `src/main.js` persist `classic`, `mode`, `side`, `diff`, `redDiff`, `blackDiff`, `setup`, `size`, `levels`, `forced`, `sideways`, `draw`, `flip`, `xray`, `explode` while preserving unrelated params (`room`, `theme`).                                                                                               | **Minor gap:** `src/main.js` (line 808) autostart check `bootParams.has('room')` immediately starts a local game with local `store` settings before the room config arrives; must defer `game.newGame()` to `applyRoomConfig` when `?room=` is present.                                                                                                                     |
| **UI & Clearance**             | `index.html` loads `/js/game-bar.js`. `styles/main.css` already offsets `#side-panel` with `top: max(12px, calc(var(--cognotik-bar-height, 0px) + 12px), var(--cognotik-safe-top, 0px))` and uses ThemeCAD tokens (`--panel`, `--fg`, `--accent`, `--red`, `--color-player-black`).                                                           | **Minor gaps:** Disable `#btn-undo` & `U`/`Z`/`Ctrl+Z` in MP; lock `input.name` cards to OAuth names; replace `SidePanel.js` local draw confirm with remote draw-offer banner.                                                                                                                                                                                              |
| **CSP / Origin**               | `index.html` has no `<meta http-equiv="Content-Security-Policy">` tag (uses `importmap` for Three.js `0.165.0` from `unpkg.com`). Served from `games.cognotik.com`.                                                                                                                                                                           | **Ready.** Same-origin `/api/mp/*` and `/ws/mp/*` require zero CORS or CSP changes.                                                                                                                                                                                                                                                                                         |

---

## 3. Multiplayer Modes & Rules

| Mode ID    | Label                 | Players              | Rules & Flow                                                                                                                                                                                                                                                                                                                                                          |
| :--------- | :-------------------- | :------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `duel`     | **Online Duel**       | 2 (`turnMode: true`) | Uses the host's configured variant (**Signature 3D** or **Classic 2D**), `size`, `levels`, `setup`, `forcedCapture`, `menSideways`, and `drawMoves`. Seat `0` plays **Red** (moves first) and Seat `1` plays **Black** (or swapped deterministically via `seed & 1` if `hostSide === 'random'`). Multi-jump chains are completed locally and sent as one atomic turn. |
| `skirmish` | **Quick 3D Skirmish** | 2 (`turnMode: true`) | One-click fast match preset: `classic: false`, `size: 6`, `levels: 2`, `setup: 'skirmish'`, `forcedCapture: true`, `menSideways: false`, `drawMoves: 30`. Same turn and win rules as `duel`.                                                                                                                                                                          |

**Start, Win, Draw & Rematch Rules:**

- **Start:** Match begins immediately when both seats (`0` and `1`) are occupied. Host can view the initial board while waiting for Seat 1.
- **Win / Draw:** Evaluated deterministically on both clients via `getGameResult(state, rules)` (`noPieces`, `noMoves`, `quietMoves`, `repetition`), plus explicit `match:resign` or accepted `draw:offer`.
- **Undo:** Disabled in online modes (server `turnMode` is strictly forward-only).
- **Rematch:** After `gameOver`, either player can click **Rematch** (`match:rematch`). When both seated players agree for the current `round`, both clients increment `round`, swap Red/Black seat mapping, and call `game.newGame(...)` with zero extra room creation.

---

## 4. Room Settings, Determinism & URL Format

### `getSettings()` Schema

Only board-defining and rule-defining settings are shared in the room config (camera/view/theme preferences stay local):

```js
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
    hostSide: 'red', // 'red' | 'black' | 'random'
  };
};
```

### How `seed` Ensures Fairness

Because `createSetup()`, `getLegalMoves()`, `applyMove()`, and `zobrist.js` are completely deterministic, both clients always compute identical board states from the same move sequence. The room's 64-bit `seed` resolves color assignment fairly when `hostSide === 'random'`: `const redSeat = (Number(BigInt(seed) & 1n) ^ (round & 1))`. Every `turn:move` also carries the sender's post-move `state.hash` (32-bit Zobrist hash) so any rule mismatch or corruption is caught immediately.

### Example Share URL

```text
https://games.cognotik.com/games/3d-checkers/index.html?size=8&levels=2&setup=light&room=k4x9m2-7p2q8r
```

---

## 5. Event Bus Protocol

All events ride the flat room WebSocket envelope (`/ws/mp/rooms/:roomId?since=seq`).

| Event `type`     | Direction              | Server Enforcement                    | Payload JSON                                                                                       | Rate / Frequency                 |
| :--------------- | :--------------------- | :------------------------------------ | :------------------------------------------------------------------------------------------------- | :------------------------------- |
| `turn:move`      | Active player → Room   | `turnMode: true`, `endTurn: true`     | `{ "round": 0, "ply": 4, "notation": "c11xe32xg51", "hash": 2918471203 }`                          | ~0.05–0.2 /sec (1 per full turn) |
| `draw:offer`     | Either player → Room   | `claimKey: "draw:<round>:<ply>"`      | `{ "round": 0, "ply": 42 }`                                                                        | Rare (< 1/min)                   |
| `draw:respond`   | Non-offerer → Room     | `claimKey: "draw-resp:<round>:<ply>"` | `{ "round": 0, "ply": 42, "accept": true }`                                                        | Rare                             |
| `match:resign`   | Either player → Room   | `claimKey: "end:<round>"`             | `{ "round": 0, "side": 0 }`                                                                        | Max 1 / round                    |
| `match:rematch`  | Either player → Room   | `claimKey: "rematch:<round>:<uid>"`   | `{ "round": 0 }`                                                                                   | Max 2 / round                    |
| `state:snapshot` | Host → Room (optional) | None (16 KB cap)                      | `{ "round": 0, "ply": 200, "turn": 0, "halfmoveClock": 12, "hash": 109482112, "boardB64": "..." }` | Only if `seq > 400` (~1 KB)      |

**Reconnect & `?since=seq` Replay Behavior:**

1. On initial join or page reload, the SDK connects with `?since=0` (or `?since=<lastSeq>` on transient socket drop).
2. During replay (`ev.replayed === true`), the adapter applies each `turn:move` via `game.applyRemoteMove(ev.payload.notation, { animate: false })`, skips `AnimationSystem.play()`, and rebuilds `game.history` and `state.reps` identically.
3. Once the replay burst completes (`onReplayEnd`), the client calls `pieces.setBoard(game.state.board, new Set())`, updates `highlights.setLastMove(...)`, and refreshes `SidePanel`.
4. Typical matches finish in 40–150 plies (well inside the server's ~500-event ring buffer). For marathon games exceeding 400 events, the host emits a `state:snapshot` (~1 KB base64 `Uint8Array(CELLS)` + `ply`/`turn`/`halfmoveClock`/`hash`) so late reconnectors never fall behind the ring buffer.

---

## 6. Client Integration Plan

### Files to Add / Modify

- **Add `src/multiplayer.js` (~110 lines):** Adapter registering with `window.CognotikMultiplayer`, seat-to-color mapping, replay batching, draw-offer state, and rematch coordination.
- **Modify `src/game/GameController.js`:**
  - Support `mode: 'mp'` with `localSide` (`RED`, `BLACK`, or `-1` for spectator/waiting) so `isHumanTurn()` returns `this.status === 'playing' && this.state.turn === this.localSide`.
  - Add `applyRemoteMove(notation, { animate = true } = {})` using `fromNotation(notation, this.state, this.rules)` and `commitMove(move, { remote: true, animate })`.
  - Update `resign(side = this.state.turn)` so online players always resign their own `localSide`.
- **Modify `src/main.js`:**
  - Defer `game.newGame()` on boot when `bootParams.has('room')` until `applyRoomConfig` fires.
  - Initialize `initMultiplayer({ game, bus, store, scene, pieces, highlights, anim, menu, sidePanel })` when `window.CognotikMultiplayer` is available.
  - Guard `U`/`Z`/`Ctrl+Z` undo shortcuts when `game.config?.mode === 'mp'`.
  - On `newGame` in `mp` mode, orient camera to `localSide === BLACK ? 'black' : 'red'`.
- **Modify `src/ui/SidePanel.js` & `styles/main.css`:**
  - Hide `#btn-undo`, make `input.name` `readOnly` in `mp` mode, and render a compact inline `#mp-banner` (waiting for opponent / incoming draw offer with Accept & Decline buttons / rematch button) inside `#side-panel`, inheriting `--panel`, `--border`, `--accent`, `--color-warning`, and existing `--cognotik-bar-height` top clearance.

### Registration Sketch (`src/multiplayer.js`)

```js
import { RED, BLACK } from './engine/Board.js';

export function registerMultiplayer({ game, bus, store, scene, pieces, menu, onUiUpdate }) {
  const mp = window.CognotikMultiplayer;
  if (!mp) return null;

  let roomCtx = null; // { roomId, mode, settings, seed, round, myUid, players, rematchVotes }

  function seatToSide(seat) {
    const swap =
      roomCtx.settings.hostSide === 'black'
        ? 1
        : roomCtx.settings.hostSide === 'random'
          ? Number(BigInt(roomCtx.seed) & 1n)
          : 0;
    return (seat ^ swap ^ (roomCtx.round & 1)) === 0 ? RED : BLACK;
  }

  function startRound() {
    const mySeat = roomCtx.players.findIndex((p) => p.uid === roomCtx.myUid);
    const localSide = mySeat === 0 || mySeat === 1 ? seatToSide(mySeat) : -1;
    const redPlayer = roomCtx.players.find((_, i) => seatToSide(i) === RED);
    const blackPlayer = roomCtx.players.find((_, i) => seatToSide(i) === BLACK);
    store.set('redName', redPlayer?.name || 'Waiting for Red…');
    store.set('blackName', blackPlayer?.name || 'Waiting for Black…');
    menu.hide();
    game.newGame({
      ...roomCtx.settings,
      mode: 'mp',
      localSide: roomCtx.players.length >= 2 ? localSide : -1,
    });
    scene.setClassicCamera(!!roomCtx.settings.classic, localSide === BLACK ? 'black' : 'red');
    onUiUpdate(roomCtx);
  }

  bus.on('moveMade', ({ move, prev, state, remote }) => {
    if (game.config?.mode !== 'mp' || remote) return;
    mp.send(
      'turn:move',
      { round: roomCtx.round, ply: prev.ply, notation: move.notation, hash: state.hash },
      { endTurn: true }
    );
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
          : settings;
      roomCtx = {
        roomId,
        mode,
        settings: effective,
        seed,
        round: 0,
        myUid,
        players,
        rematchVotes: new Set(),
      };
      startRound();
    },
    onPresence: ({ players }) => {
      if (!roomCtx) return;
      roomCtx.players = players;
      const mySeat = players.findIndex((p) => p.uid === roomCtx.myUid);
      if (
        game.config?.mode === 'mp' &&
        players.length >= 2 &&
        game.localSide === -1 &&
        (mySeat === 0 || mySeat === 1)
      ) {
        game.localSide = seatToSide(mySeat);
      }
      onUiUpdate(roomCtx);
    },
    onEvent: (ev) => {
      if (!roomCtx || ev.payload?.round !== roomCtx.round) return;
      if (ev.type === 'turn:move' && ev.senderId !== roomCtx.myUid) {
        const ok = game.applyRemoteMove(ev.payload.notation, { animate: !ev.replayed });
        if (!ok || game.state.hash !== ev.payload.hash) {
          mp.requestReconnect?.(); // hash mismatch safety net
        }
      } else if (ev.type === 'match:resign') {
        game.resign(ev.payload.side);
      } else if (ev.type === 'draw:offer' && ev.senderId !== roomCtx.myUid) {
        onUiUpdate({ ...roomCtx, pendingDrawPly: ev.payload.ply });
      } else if (ev.type === 'draw:respond' && ev.payload.accept) {
        game.agreeDraw();
      } else if (ev.type === 'match:rematch') {
        roomCtx.rematchVotes.add(ev.senderId);
        if (roomCtx.rematchVotes.size >= 2) {
          roomCtx.round += 1;
          roomCtx.rematchVotes.clear();
          startRound();
        }
      }
    },
  });
}
```

---

## 7. Edge Cases & Verification

- **Disconnects & Refresh:** If a player reloads mid-match, the room stays alive in RAM (up to 900s idle) and the browser reconnects via `?since=0`, replaying all `turn:move` events instantaneously without animation (`pieces.setBoard` once at the end). While a rival is offline, `onPresence` dims their card and shows a "Reconnecting…" pill; `turnMode` preserves whose turn it is.
- **Race Conditions:**
  - _Double-click / out-of-turn move:_ Local `GameController.isHumanTurn()` blocks clicks during opponent's turn and while `this.locked` is true; server `turnMode: true` rejects any out-of-turn `turn:move`.
  - _Simultaneous resign / draw:_ `claimKey: "end:<round>"` ensures first terminal action wins (409 rejected silently on the losing race).
  - _Move during `previewing`:_ Incoming `turn:move` updates `game.state` and `game.history` cleanly, keeps the player's preview intact, and pulses `#btn-live` ("New move — Back to live").
- **Host Leaving:** Because the server is the neutral turn sequencer and ring-buffer owner, the match continues uninterrupted even if Seat 0 temporarily disconnects; if either player leaves permanently, the remaining player sees "Opponent left" and can return to local play via **Menu**.
- **Single-Player Offline Isolation:** `js/multiplayer.js` is only loaded when `?room=` is present or the user opens the Multiplayer menu in `<cognotik-game-bar>`. Without it, `registerMultiplayer` is a no-op and `cpu` / `h2h` / `auto` modes remain 100% anonymous and offline.

### 2-Player Playwright E2E Test Plan

Add `games/3d-checkers/e2e/multiplayer.spec.ts` running against local `cargo run` (mock OAuth test cookie) + static file server:

1. **Room Creation & Join:** Open two isolated `BrowserContext`s (`hostPage`, `guestPage`). `hostPage` hosts a `skirmish` room and copies the `?room=` URL; `guestPage` navigates to it. Assert both pages render identical `window.__checkers3d.game.state.hash`, `hostPage` is Red (`localSide === 0`), and `guestPage` is Black (`localSide === 1`).
2. **Turn Lock & Multi-Jump Sync:** Attempt to click a Black piece on `guestPage` on ply 0 → assert move is rejected (`ply === 0`). Execute a legal Red move on `hostPage` → assert `guestPage` advances to `ply === 1` with matching `state.hash` and identical `move-list` notation. Play a multi-jump sequence and verify it arrives as a single `turn:move`.
3. **Reconnect Replay:** Reload `guestPage` mid-game → assert `?since=0` replay restores exact `history.length` and `state.hash` without console errors.
4. **Draw / Resign & Rematch:** Trigger `draw:offer` + `draw:respond(accept: true)` (or `match:resign`), assert both show `#gameover`, click **Rematch** on both pages, and verify colors swap (`round === 1`) and board resets cleanly.
