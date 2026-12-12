import { expect, test } from "@playwright/test";
import {
  demoClick,
  demoOrbit,
  demoPlayLegalMove,
  demoSelect,
  installDemoCursor,
  setupEpisode,
  showIntroSplash,
  showOutroSplash,
  waitForHumanTurn,
  waitForSceneReady,
  type EpisodeContext,
} from "../fixtures/demoHarness";

const NARRATION = {
  menu: "Welcome to 3D Checkers, where classic English draughts expands into a volumetric lattice of stacked checkerboards.",
  launch:
    "Let's start an eight-by-eight, four-level skirmish against the computer on Easy so every level and diagonal path is easy to read.",
  orbit:
    "Drag anywhere on the canvas to orbit freely. Every cell whose three coordinates add up to an odd number is a playable dark square.",
  select:
    "Click any red piece to illuminate its legal three-dimensional diagonals. Pieces can advance flat across a level or climb diagonally between levels.",
  move: "Click a glowing destination marker to arc the piece into place. The computer replies automatically and logs each move in the side panel.",
  secondMove:
    "Let's play one more opening move, then test the interactive move history and undo controls.",
  history:
    "Click any ply in the move list to preview an earlier board state, jump back to the live position, or press Undo to take a turn back.",
  closing:
    "That is the core rhythm of 3D Checkers. Next, we explore the exploded, slice, and X-ray views that make a solid cube legible.",
} as const;

let ep: EpisodeContext | undefined;
let rawVideoPath: string | undefined;
let passed = false;

test.beforeAll(async () => {
  ep = await setupEpisode({
    slug: "01-cube-basics",
    title: "Episode 1 — The 3D Board & First Moves",
    narrationLines: Object.values(NARRATION),
  });
});

test.beforeEach(({}, testInfo) => {
  ep?.demo.startSection(testInfo.title);
});

test.afterEach(async ({ page }, testInfo) => {
  const video = page.video();
  if (video) {
    rawVideoPath = await video.path();
  }
  passed = testInfo.status === "passed";
  ep?.demo.endSection(passed ? "passed" : "failed", testInfo.duration);
});

test.afterAll(async () => {
  await ep?.stopAll(passed, rawVideoPath);
});

test("Episode 1: New game setup, 3D diagonal moves, CPU reply, and move history", async ({
  page,
}) => {
  if (!ep) throw new Error("Episode context not initialized");
  const { demo, narrator, appUrl } = ep;
  const paced = narrator.enabled;

  narrator.start();
  await installDemoCursor(page, paced);

  await showIntroSplash(page, narrator, {
    badge: "Episode 1",
    title: "The 3D Board & First Moves",
    subtitle:
      "Configure a volumetric checkerboard, inspect 3D diagonals, and play your opening moves against the AI.",
    commands: ["8×8×4 Lattice", "3D Diagonals", "CPU Reply", "Move History"],
  });

  await page.goto(appUrl);
  await waitForSceneReady(page);
  await expect(page.locator("#menu")).toBeVisible();

  await narrator.say(page, NARRATION.menu);
  await demo.capture(
    page,
    "new-game-menu",
    "The New Game modal lets you pick opponent mode, difficulty, army setup, board size, and level count.",
  );

  await narrator.speakDuring(page, NARRATION.launch, async () => {
    await demoSelect(
      page,
      page.locator('#menu-form select[name="difficulty"]'),
      "grade-6",
      paced,
      300,
    );
    await demoSelect(
      page,
      page.locator('#menu-form select[name="setup"]'),
      "skirmish",
      paced,
      300,
    );
    await demoSelect(
      page,
      page.locator('#menu-form select[name="size"]'),
      "8",
      paced,
      250,
    );
    await demoSelect(
      page,
      page.locator('#menu-form select[name="levels"]'),
      "4",
      paced,
      300,
    );
    await demoClick(
      page,
      page.locator('#menu-form button[type="submit"]'),
      paced,
      700,
    );
  });

  await waitForHumanTurn(page, 0);
  await demo.capture(
    page,
    "opening-board",
    "An 8×8×4 skirmish board rendered in exploded view with Red ready to move first.",
  );

  await narrator.speakDuring(page, NARRATION.orbit, async () => {
    await demoOrbit(page, 180, -40, paced);
    await demoOrbit(page, -140, 20, paced);
  });

  let moved = false;
  await narrator.speakDuring(page, NARRATION.select, async () => {
    moved = await demoPlayLegalMove(page, paced, {
      preferVertical: true,
      onSelected: async () => {
        await demo.capture(
          page,
          "piece-selected-3d",
          "Selecting a Red piece highlights its legal 3D diagonal destinations across levels with X-ray focus.",
        );
        if (paced) await narrator.pause(page, 650);
      },
    });
  });
  expect(moved).toBe(true);

  await narrator.speakDuring(page, NARRATION.move, async () => {
    await waitForHumanTurn(page, 2);
  });
  await demo.capture(
    page,
    "after-cpu-reply",
    "After Red moves and the CPU replies, both plies appear in the side-panel move list.",
  );

  await narrator.speakDuring(page, NARRATION.secondMove, async () => {
    const ok = await demoPlayLegalMove(page, paced, { preferVertical: true });
    expect(ok).toBe(true);
    await waitForHumanTurn(page, 4);
  });

  await narrator.speakDuring(page, NARRATION.history, async () => {
    const firstPly = page.locator("#move-list li span").first();
    await demoClick(page, firstPly, paced, 650);
    await expect(page.locator("#btn-live")).toBeVisible();
    await demo.capture(
      page,
      "history-preview",
      "Clicking any move in the history list previews that exact earlier board state.",
    );
    await demoClick(page, page.locator("#btn-live"), paced, 450);
    await demoClick(page, page.locator("#btn-undo"), paced, 550);
  });

  await waitForHumanTurn(page, 2);
  await demo.capture(
    page,
    "after-undo",
    "Undo rewinds both the CPU reply and your last move so you can try a different line.",
  );

  await narrator.say(page, NARRATION.closing);
  await showOutroSplash(page, narrator);
});
