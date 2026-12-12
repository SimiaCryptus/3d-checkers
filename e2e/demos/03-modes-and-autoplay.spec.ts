import { expect, test } from "@playwright/test";
import {
  demoClick,
  demoOrbit,
  demoSelect,
  installDemoCursor,
  setupEpisode,
  showIntroSplash,
  showOutroSplash,
  waitForHistoryCount,
  waitForSceneReady,
  type EpisodeContext,
} from "../fixtures/demoHarness";

const NARRATION = {
  intro:
    "3D Checkers adapts to any session length, from a single-level classic 2D board up to a full eight-by-eight-by-eight cube with ninety-six pieces per side.",
  configure:
    "Let's pick CPU versus CPU autoplay on a compact six-by-six, three-level skirmish board and enable the sideways-step variant so action starts right away.",
  watching:
    "Both engines now play each other live in a Web Worker, showing search depth and evaluated nodes while pieces arc across the lattice.",
  pauseStep:
    "At any moment you can click Pause to freeze autoplay, then use Step to advance the match one engine move at a time.",
  preview:
    "Even during an autoplay exhibition, you can orbit the board or click any recorded ply to study tactical jumps.",
  closing:
    "Switch between vs CPU, Head-to-head with automatic camera flip, or CPU autoplay whenever you want to play or spectate.",
} as const;

let ep: EpisodeContext | undefined;
let rawVideoPath: string | undefined;
let passed = false;

test.beforeAll(async () => {
  ep = await setupEpisode({
    slug: "03-modes-and-autoplay",
    title: "Episode 3 — Board Scales, Variants & CPU Autoplay",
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

test("Episode 3: Custom board dimensions, rule variants, and CPU vs CPU autoplay controls", async ({
  page,
}) => {
  if (!ep) throw new Error("Episode context not initialized");
  const { demo, narrator, appUrl } = ep;
  const paced = narrator.enabled;

  narrator.start();
  await installDemoCursor(page, paced);

  await showIntroSplash(page, narrator, {
    badge: "Episode 3",
    title: "Board Scales, Variants & Autoplay",
    subtitle:
      "Customize board dimensions and rules, then watch two AI engines battle in live CPU vs CPU autoplay.",
    commands: ["6×6×3 Skirmish", "Sideways Variant", "CPU vs CPU", "Pause & Step"],
  });

  await page.goto(appUrl);
  await waitForSceneReady(page);
  await expect(page.locator("#menu")).toBeVisible();

  await narrator.say(page, NARRATION.intro);

  await narrator.speakDuring(page, NARRATION.configure, async () => {
    const autoLabel = page
      .locator('#menu-form input[name="mode"][value="auto"]')
      .locator("..");
    await demoClick(page, autoLabel, paced, 400);
    await demoSelect(
      page,
      page.locator('#menu-form select[name="redDifficulty"]'),
      "grade-6",
      paced,
      250,
    );
    await demoSelect(
      page,
      page.locator('#menu-form select[name="blackDifficulty"]'),
      "grade-6",
      paced,
      250,
    );
    await demoSelect(
      page,
      page.locator('#menu-form select[name="setup"]'),
      "skirmish",
      paced,
      250,
    );
    await demoSelect(
      page,
      page.locator('#menu-form select[name="size"]'),
      "6",
      paced,
      250,
    );
    await demoSelect(
      page,
      page.locator('#menu-form select[name="levels"]'),
      "3",
      paced,
      250,
    );
    await demoClick(
      page,
      page.locator('#menu-form input[name="menSideways"]').locator(".."),
      paced,
      350,
    );
    await demo.capture(
      page,
      "autoplay-config",
      "New Game dialog configured for CPU vs CPU autoplay on a 6×6×3 board with the sideways-step variant.",
    );
    await demoClick(
      page,
      page.locator('#menu-form button[type="submit"]'),
      paced,
      500,
    );
  });

  await expect(page.locator("#btn-auto")).toBeVisible();

  await narrator.speakDuring(page, NARRATION.watching, async () => {
    await waitForHistoryCount(page, 3, 20_000);
    await demoOrbit(page, -120, -20, paced);
  });
  await demo.capture(
    page,
    "autoplay-live",
    "CPU vs CPU autoplay running live with animated 3D moves and move notation.",
  );

  await narrator.speakDuring(page, NARRATION.pauseStep, async () => {
    await demoClick(page, page.locator("#btn-auto"), paced, 500);
    await expect(page.locator("#btn-step")).toBeVisible();
    await demo.capture(
      page,
      "autoplay-paused",
      "Pausing autoplay reveals the Step button for single-ply inspection.",
    );
    const beforeCount = await page.evaluate(
      () => (window as any).__checkers3d.game.history.length,
    );
    await demoClick(page, page.locator("#btn-step"), paced, 600);
    await waitForHistoryCount(page, beforeCount + 1, 15_000);
  });

  await narrator.speakDuring(page, NARRATION.preview, async () => {
    await demoOrbit(page, 140, 15, paced);
    const firstPly = page.locator("#move-list li span").first();
    await demoClick(page, firstPly, paced, 600);
    await demoClick(page, page.locator("#btn-live"), paced, 450);
  });
  await demo.capture(
    page,
    "autoplay-stepped",
    "Board after single-stepping the AI and returning to the live position.",
  );

  await narrator.say(page, NARRATION.closing);
  await showOutroSplash(page, narrator);
});
