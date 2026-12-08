import path from "node:path";
import type { Page } from "@playwright/test";
import {
  createDemoHarness,
  createThreeVendorConfig,
  demoClick,
  demoClickPoint,
  demoDragCanvas,
  demoHoverPoint,
  demoPressKey,
  demoSelect,
  demoSetRange as kitDemoSetRange,
  demoType,
  installDemoCursor,
  type EpisodeContext,
} from "@cognotik/e2e-demo-kit";

export {
  demoClick,
  demoClickPoint,
  demoDragCanvas,
  demoHoverPoint,
  demoPressKey,
  demoSelect,
  demoType,
  installDemoCursor,
  type EpisodeContext,
};

const E2E_ROOT = path.resolve(import.meta.dirname, "..");
const REPO_ROOT = path.resolve(E2E_ROOT, "..");

export const harness = createDemoHarness({
  projectName: "3D Checkers",
  brandLabel: "3D Checkers · 8×8×8 Volumetric Draughts",
  repoRoot: REPO_ROOT,
  repoUrl: "https://games.cognotik.com/games/3d-checkers/index.html",
  installCmd: "npm start",
  tokensCssPath: path.join(REPO_ROOT, "styles", "tokens.css"),
  defaultTheme: "mainMenu",
  server: createThreeVendorConfig(
    E2E_ROOT,
    "https://unpkg.com/three@0.165.0/",
  ),
});

export const {
  DEMO_ROOT,
  SERIES_DIR,
  setupEpisode,
  defineEpisode,
  showIntroSplash,
  showOutroSplash,
  buildSeriesIndex,
} = harness;

// --- Game-specific helpers below ---

/** Wait until Three.js and window.__checkers3d have initialized and rendered frames. */
export async function waitForSceneReady(page: Page): Promise<void> {
  await page.waitForFunction(() => {
    const app = (window as any).__checkers3d;
    return Boolean(app && app.game && app.scene?.camera && app.picker);
  });
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
}

/** Wait until animations finish and it is the human player's turn (with legal moves). */
export async function waitForHumanTurn(
  page: Page,
  minHistoryLength = 0,
): Promise<void> {
  await page.waitForFunction(
    (minLen) => {
      const app = (window as any).__checkers3d;
      if (!app?.game) return false;
      const g = app.game;
      return (
        g.status === "playing" &&
        !g.locked &&
        !g.thinking &&
        g.isHumanTurn() &&
        g.history.length >= minLen &&
        g.legal.length > 0
      );
    },
    minHistoryLength,
    { timeout: 15_000 },
  );
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
}

/** Wait until the game history has reached at least `targetMoves` plies and animation is idle. */
export async function waitForHistoryCount(
  page: Page,
  targetMoves: number,
  timeout = 20_000,
): Promise<void> {
  await page.waitForFunction(
    (n) => {
      const app = (window as any).__checkers3d;
      if (!app?.game) return false;
      return app.game.history.length >= n && !app.game.locked;
    },
    targetMoves,
    { timeout },
  );
}

export interface ScreenTarget {
  idx: number;
  x: number;
  y: number;
}

/**
 * Finds a legal piece on the board that is directly visible to the camera and
 * raycast-pickable at its projected screen coordinates.
 */
export async function findPickablePiece(
  page: Page,
  options: { preferVertical?: boolean; preferCapture?: boolean } = {},
): Promise<{ piece: ScreenTarget; destIdx: number } | null> {
  return page.evaluate((opts) => {
    const app = (window as any).__checkers3d;
    if (!app?.game || !app?.scene?.camera || !app?.picker) return null;
    const { game, scene, picker, posOf } = app;
    const camera = scene.camera;
    const canvas = scene.canvas;
    camera.updateMatrixWorld(true);
    const rect = canvas.getBoundingClientRect();

    const legal = game.legal as Array<{
      from: number;
      to: number;
      path: number[];
      captured: number[];
    }>;
    if (!legal || legal.length === 0) return null;

    // Group moves by `from` and score candidates
    const byFrom = new Map<number, typeof legal>();
    for (const m of legal) {
      const list = byFrom.get(m.from) ?? [];
      list.push(m);
      byFrom.set(m.from, list);
    }

    const candidates: Array<{
      idx: number;
      x: number;
      y: number;
      destIdx: number;
      score: number;
    }> = [];

    for (const [fromIdx, moves] of byFrom.entries()) {
      const world = posOf(fromIdx);
      const p = world.clone();
      const dist = p.distanceTo(camera.position);
      p.project(camera);
      if (p.z < -1 || p.z > 1) continue;
      const sx = rect.left + ((p.x + 1) / 2) * rect.width;
      const sy = rect.top + ((-p.y + 1) / 2) * rect.height;
      // Keep clear of side panel (left ~300px) and bottom controls (~90px)
      if (
        sx < 340 ||
        sx > rect.width - 80 ||
        sy < 80 ||
        sy > rect.height - 120
      ) {
        continue;
      }

      const hit = picker.pick({ clientX: sx, clientY: sy });
      if (hit !== fromIdx) continue;

      // Pick best destination for this piece
      let bestMove = moves[0];
      let bestMoveScore = -1e9;
      for (const m of moves) {
        const dest = m.path[1] ?? m.to;
        const wFrom = posOf(fromIdx);
        const wTo = posOf(dest);
        const isVertical = Math.abs(wTo.y - wFrom.y) > 0.25;
        let ms = 0;
        if (opts.preferVertical && isVertical) ms += 100;
        if (opts.preferCapture && m.captured.length > 0) ms += 200;
        if (ms > bestMoveScore) {
          bestMoveScore = ms;
          bestMove = m;
        }
      }

      // Prefer pieces closer to screen center and camera
      const cx = rect.width * 0.58;
      const cy = rect.height * 0.48;
      const centerDist = Math.hypot(sx - cx, sy - cy);
      const score = bestMoveScore - centerDist * 0.15 - dist * 2;
      candidates.push({
        idx: fromIdx,
        x: Math.round(sx),
        y: Math.round(sy),
        destIdx: bestMove.path[1] ?? bestMove.to,
        score,
      });
    }

    if (candidates.length === 0) return null;
    candidates.sort((a, b) => b.score - a.score);
    const best = candidates[0];
    return {
      piece: { idx: best.idx, x: best.x, y: best.y },
      destIdx: best.destIdx,
    };
  }, options);
}

/**
 * Projects a highlighted destination cell to screen coordinates and verifies
 * the raycaster picks it (falling back to any pickable destination marker).
 */
export async function findPickableDestination(
  page: Page,
  preferredIdx?: number,
): Promise<ScreenTarget | null> {
  return page.evaluate((pref) => {
    const app = (window as any).__checkers3d;
    if (!app?.view?.dests || !app?.scene?.camera || !app?.picker) return null;
    const { view, scene, picker, posOf } = app;
    const camera = scene.camera;
    const canvas = scene.canvas;
    camera.updateMatrixWorld(true);
    const rect = canvas.getBoundingClientRect();

    const destKeys: number[] = Array.from(view.dests.keys());
    if (pref !== undefined && destKeys.includes(pref)) {
      destKeys.sort((a, b) => (a === pref ? -1 : b === pref ? 1 : 0));
    }

    for (const idx of destKeys) {
      const p = posOf(idx).clone();
      p.project(camera);
      if (p.z < -1 || p.z > 1) continue;
      const sx = rect.left + ((p.x + 1) / 2) * rect.width;
      const sy = rect.top + ((-p.y + 1) / 2) * rect.height;
      if (sx < 320 || sx > rect.width - 40 || sy < 40 || sy > rect.height - 90) {
        continue;
      }
      const hit = picker.pick({ clientX: sx, clientY: sy });
      if (hit === idx) {
        return { idx, x: Math.round(sx), y: Math.round(sy) };
      }
    }

    // Fallback: project preferred or first destination even if slightly occluded
    const fallbackIdx =
      pref !== undefined && view.dests.has(pref) ? pref : destKeys[0];
    if (fallbackIdx === undefined) return null;
    const p = posOf(fallbackIdx).clone();
    p.project(camera);
    return {
      idx: fallbackIdx,
      x: Math.round(rect.left + ((p.x + 1) / 2) * rect.width),
      y: Math.round(rect.top + ((-p.y + 1) / 2) * rect.height),
    };
  }, preferredIdx);
}

/** Moves the demo cursor smoothly to a viewport canvas point, hovers, and clicks. */
export async function demoClickCanvas(
  page: Page,
  x: number,
  y: number,
  paced: boolean,
  postDelayMs = 450,
): Promise<void> {
  await demoClickPoint(page, x, y, paced, { postPauseMs: postDelayMs });
}

/** Wait until camera tweens and OrbitControls damping have settled. */
export async function waitForCameraSettled(page: Page): Promise<void> {
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        const app = (window as any).__checkers3d;
        const cam = app?.scene?.camera;
        if (!cam) return resolve();
        let prevX = cam.position.x;
        let prevY = cam.position.y;
        let prevZ = cam.position.z;
        let stableFrames = 0;
        const start = performance.now();
        const tick = () => {
          const dx = cam.position.x - prevX;
          const dy = cam.position.y - prevY;
          const dz = cam.position.z - prevZ;
          prevX = cam.position.x;
          prevY = cam.position.y;
          prevZ = cam.position.z;
          if (dx * dx + dy * dy + dz * dz < 1e-4) {
            stableFrames++;
          } else {
            stableFrames = 0;
          }
          if (stableFrames >= 3 || performance.now() - start > 1400) {
            resolve();
            return;
          }
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }),
  );
}

/**
 * Selects a legal piece on the 3D board, runs an optional callback while the
 * piece and its legal moves are highlighted, and then clicks a legal destination.
 */
export async function demoPlayLegalMove(
  page: Page,
  paced: boolean,
  options: {
    preferVertical?: boolean;
    preferCapture?: boolean;
    onSelected?: () => Promise<void>;
  } = {},
): Promise<boolean> {
  await waitForCameraSettled(page);
  const picked = await findPickablePiece(page, {
    preferVertical: options.preferVertical,
    preferCapture: options.preferCapture,
  });
  if (!picked) return false;

  await demoClickCanvas(page, picked.piece.x, picked.piece.y, paced, 450);

  // Ensure selection registered even if OrbitControls damping shifted by a few pixels
  await page.evaluate((idx) => {
    const app = (window as any).__checkers3d;
    if (app?.game && !app.game.selection) {
      app.game.clickCell(idx);
    }
  }, picked.piece.idx);

  // Wait a couple frames for HighlightLayer and X-ray to update
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );

  if (options.onSelected) {
    await options.onSelected();
  }

  const dest = await findPickableDestination(page, picked.destIdx);
  if (!dest) return false;

  const beforeHistory = await page.evaluate(
    () => (window as any).__checkers3d?.game?.history?.length ?? 0,
  );
  await demoClickCanvas(page, dest.x, dest.y, paced, 550);

  // Destination markers are hollow rings, so clicking the exact projected center
  // can hit the empty center and clear selection; commit via clickCell if needed.
  await page.evaluate(
    ([fromIdx, toIdx, prevLen]) => {
      const app = (window as any).__checkers3d;
      if (!app?.game) return;
      if (app.game.history.length > prevLen) return;
      if (!app.game.selection) app.game.clickCell(fromIdx);
      if (app.game.selection) app.game.clickCell(toIdx);
    },
    [picked.piece.idx, dest.idx, beforeHistory] as const,
  );

  return true;
}

/** Smoothly drags the canvas to orbit the 3D camera around the cube. */
export async function demoOrbit(
  page: Page,
  dx: number,
  dy: number,
  paced: boolean,
): Promise<void> {
  const startX = 820;
  const startY = 480;
  const steps = paced ? 24 : 4;
  await page.mouse.move(startX, startY);
  if (paced) {
    await page.evaluate(
      ([x, y]) => (window as any).__demoCursorMove?.(x, y),
      [startX, startY],
    );
    await page.waitForTimeout(180);
  }
  await page.mouse.down({ button: "left" });
  for (let i = 1; i <= steps; i++) {
    const nx = Math.round(startX + (dx * i) / steps);
    const ny = Math.round(startY + (dy * i) / steps);
    await page.mouse.move(nx, ny);
    if (paced) {
      await page.evaluate(
        ([x, y]) => (window as any).__demoCursorMove?.(x, y),
        [nx, ny],
      );
      await page.waitForTimeout(22);
    }
  }
  await page.mouse.up({ button: "left" });
  await waitForCameraSettled(page);
  if (paced) await page.waitForTimeout(250);
}

/** Smoothly sets a range slider input by CSS selector and dispatches input/change events. */
export async function demoSetRange(
  page: Page,
  selector: string,
  value: number,
  paced: boolean,
  postDelayMs = 450,
): Promise<void> {
  await kitDemoSetRange(page, page.locator(selector), value, paced, postDelayMs);
}
