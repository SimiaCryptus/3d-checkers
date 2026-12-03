import { expect, test } from "@playwright/test";
import {
  demoClick,
  demoOrbit,
  demoPressKey,
  demoSelect,
  demoSetRange,
  findPickablePiece,
  demoClickCanvas,
  installDemoCursor,
  setupEpisode,
  showIntroSplash,
  showOutroSplash,
  waitForHumanTurn,
  waitForSceneReady,
  type EpisodeContext,
} from "../fixtures/demoHarness";

const NARRATION = {
  intro:
    "Seeing inside a solid three-dimensional cube is the biggest design challenge of 3D Checkers. The view bar gives you four ways to open it up.",
  compact:
    "Click Compact, or press E, to collapse the lattice into a true solid cube so you can appreciate the volumetric geometry.",
  exploded:
    "Switch back to Exploded view and adjust the Gap slider to spread the horizontal checkerboards apart for clear sightlines.",
  slice:
    "Need to concentrate on a single plane? Choose a level from the Level picker or tap the bracket keys to isolate one slice and ghost the rest.",
  xray: "With X-ray active, selecting any piece fades unrelated pieces and cells so only legal moves and threats stand out.",
  cameras:
    "Five instant camera presets — Red, Black, Top, Isometric, and Side — plus F to flip the board let you inspect any angle in one click.",
  closing:
    "Combine exploded spacing, slice focus, and X-ray selection to read even the densest eight-level cube at a glance.",
} as const;

let ep: EpisodeContext | undefined;
let rawVideoPath: string | undefined;
let passed = false;

test.beforeAll(async () => {
  ep = await setupEpisode({
    slug: "02-views-and-cameras",
    title: "Episode 2 — Exploded, Slice & X-Ray Views",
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

test("Episode 2: Compact, Exploded, Slice focus, X-ray selection, and camera presets", async ({
  page,
}) => {
  if (!ep) throw new Error("Episode context not initialized");
  const { demo, narrator, appUrl } = ep;
  const paced = narrator.enabled;

  narrator.start();
  await installDemoCursor(page, paced);

  await showIntroSplash(page, narrator, {
    badge: "Episode 2",
    title: "Exploded, Slice & X-Ray Views",
    subtitle:
      "Master the volumetric visualization tools and camera presets that make a 3D board effortless to read.",
    commands: ["Compact (E)", "Exploded & Gap", "Slice ([ ])", "X-Ray (X)", "Cameras (1–5)"],
  });

  await page.goto(appUrl);
  await waitForSceneReady(page);

  // Start an 8×8 × 4-level Light game (richer interior for visual modes)
  await page.locator('#menu-form select[name="setup"]').selectOption("light");
  await page.locator('#menu-form select[name="size"]').selectOption("8");
  await page.locator('#menu-form select[name="levels"]').selectOption("4");
  await page.locator('#menu-form button[type="submit"]').click();
  await waitForHumanTurn(page, 0);

  // Start from an attractive isometric angle
  await demoClick(
    page,
    page.locator('#camera-presets button[data-preset="iso"]'),
    paced,
    750,
  );
  await narrator.say(page, NARRATION.intro);
  await demo.capture(
    page,
    "iso-exploded",
    "Isometric exploded view of an 8×8×4 board with two ranks per side.",
  );

  await narrator.speakDuring(page, NARRATION.compact, async () => {
    await demoClick(
      page,
      page.locator('#view-modes button[data-mode="compact"]'),
      paced,
      850,
    );
    await demoOrbit(page, 120, -25, paced);
  });
  await demo.capture(
    page,
    "compact-cube",
    "Compact view collapses the levels into a solid 3D lattice.",
  );

  await narrator.speakDuring(page, NARRATION.exploded, async () => {
    await demoClick(
      page,
      page.locator('#view-modes button[data-mode="exploded"]'),
      paced,
      800,
    );
    await demoSetRange(page, "#level-gap", 2.4, paced, 500);
    await demoSetRange(page, "#level-gap", 1.6, paced, 400);
  });

  await narrator.speakDuring(page, NARRATION.slice, async () => {
    await demoSelect(page, page.locator("#level"), "1", paced, 650);
    await demo.capture(
      page,
      "slice-level-2",
      "Slice mode isolates Level 2 while ghosting all other levels.",
    );
    await demoPressKey(page, "]", paced, 550);
    await demoSelect(page, page.locator("#level"), "-1", paced, 450);
  });

  await narrator.speakDuring(page, NARRATION.xray, async () => {
    const picked = await findPickablePiece(page, { preferVertical: true });
    expect(picked).not.toBeNull();
    if (picked) {
      await demoClickCanvas(page, picked.piece.x, picked.piece.y, paced, 700);
      await page.evaluate((idx) => {
        const app = (window as any).__checkers3d;
        if (app?.game && !app.game.selection) app.game.clickCell(idx);
      }, picked.piece.idx);
    }
  });
  await demo.capture(
    page,
    "xray-selection",
    "X-ray mode fades irrelevant parts of the cube when a piece is selected.",
  );

  // Clear selection before cycling camera presets
  await demoPressKey(page, "Escape", paced, 300);

  await narrator.speakDuring(page, NARRATION.cameras, async () => {
    await demoClick(
      page,
      page.locator('#camera-presets button[data-preset="top"]'),
      paced,
      800,
    );
    await demo.capture(
      page,
      "camera-top",
      "Top-down camera preset aligns all levels vertically.",
    );
    await demoClick(
      page,
      page.locator('#camera-presets button[data-preset="side"]'),
      paced,
      800,
    );
    await demo.capture(
      page,
      "camera-side",
      "Side profile preset clearly shows vertical spacing between levels.",
    );
    await demoClick(
      page,
      page.locator('#camera-presets button[data-preset="iso"]'),
      paced,
      700,
    );
  });

  await narrator.say(page, NARRATION.closing);
  await showOutroSplash(page, narrator);
});
