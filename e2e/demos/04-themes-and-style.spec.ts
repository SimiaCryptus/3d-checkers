import { expect, test } from "@playwright/test";
import {
  demoClick,
  demoOrbit,
  demoPressKey,
  demoSetRange,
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
    "3D Checkers ships with twelve constraint-solved themes that repaint the entire interface, fog, lattice glass, pieces, and three-point lighting in one click.",
  darkThemes:
    "Open the swatch-chip Theme picker in the view bar to switch between dark palettes like Neon and Blueprint, or press T to cycle themes on the fly.",
  lightThemes:
    "Light themes such as Frosted Glass, Terracotta, and Matcha transform the cube into a bright daylight studio scene.",
  styleDialog:
    "Click Style to open the Appearance dialog, where every colour, cell opacity, piece roughness, metalness, and lighting slider updates live.",
  tweak:
    "Adjust lattice opacity and piece metalness to craft your own look, and click Reset to theme whenever you want to restore the preset.",
  closing:
    "All theme choices and custom studio tweaks save automatically between sessions. Thanks for watching the 3D Checkers demo series.",
} as const;

let ep: EpisodeContext | undefined;
let rawVideoPath: string | undefined;
let passed = false;

test.beforeAll(async () => {
  ep = await setupEpisode({
    slug: "04-themes-and-style",
    title: "Episode 4 — Themes & Live Studio Lighting",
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

test("Episode 4: Theme picker, dark & light presets, and live Appearance studio controls", async ({
  page,
}) => {
  if (!ep) throw new Error("Episode context not initialized");
  const { demo, narrator, appUrl } = ep;
  const paced = narrator.enabled;

  narrator.start();
  await installDemoCursor(page, paced);

  await showIntroSplash(page, narrator, {
    badge: "Episode 4",
    title: "Themes & Live Studio Lighting",
    subtitle:
      "Explore twelve ThemeCAD OKLCH themes and fine-tune live 3D materials, transparency, and lighting.",
    commands: ["12 Themes (T)", "Dark & Light", "Style… Studio", "Live Materials"],
  });

  await page.goto(appUrl);
  await waitForSceneReady(page);

  // Start an 8×8 × 4-level Skirmish game in Isometric view
  await page.locator('#menu-form select[name="setup"]').selectOption("skirmish");
  await page.locator('#menu-form select[name="size"]').selectOption("8");
  await page.locator('#menu-form select[name="levels"]').selectOption("4");
  await page.locator('#menu-form button[type="submit"]').click();
  await waitForHumanTurn(page, 0);

  await demoClick(
    page,
    page.locator('#camera-presets button[data-preset="iso"]'),
    paced,
    700,
  );
  await narrator.say(page, NARRATION.intro);
  await demo.capture(
    page,
    "theme-midnight",
    "Default Midnight theme with cool slate lattice and emerald move highlights.",
  );

  await narrator.speakDuring(page, NARRATION.darkThemes, async () => {
    await demoClick(page, page.locator("#theme-picker .theme-trigger"), paced, 400);
    await demoClick(
      page,
      page.locator('#theme-picker .theme-option[data-theme-id="synthwave"]'),
      paced,
      700,
    );
    await demo.capture(
      page,
      "theme-neon",
      "Neon theme with high-chroma magenta framing and electric highlights.",
    );
    await demoClick(page, page.locator("#theme-picker .theme-trigger"), paced, 350);
    await demoClick(
      page,
      page.locator('#theme-picker .theme-option[data-theme-id="hydroZone"]'),
      paced,
      700,
    );
    await demo.capture(
      page,
      "theme-blueprint",
      "Blueprint technical theme with cyan lines on deep architectural blue.",
    );
  });

  await narrator.speakDuring(page, NARRATION.lightThemes, async () => {
    await demoClick(page, page.locator("#theme-picker .theme-trigger"), paced, 350);
    await demoClick(
      page,
      page.locator('#theme-picker .theme-option[data-theme-id="questLog"]'),
      paced,
      750,
    );
    await demo.capture(
      page,
      "theme-terracotta",
      "Terracotta light theme with warm clay studio tones.",
    );
    await demoPressKey(page, "t", paced, 650);
    await demo.capture(
      page,
      "theme-matcha",
      "Pressing T cycles directly to the next theme — Matcha.",
    );
  });

  await narrator.speakDuring(page, NARRATION.styleDialog, async () => {
    await demoClick(page, page.locator("#btn-style"), paced, 600);
    await expect(page.locator("#style")).toBeVisible();
    await demoClick(
      page,
      page.locator('.style-theme-card[data-theme-id="rosewood"]'),
      paced,
      650,
    );
  });
  await demo.capture(
    page,
    "style-dialog-rosewood",
    "The Appearance studio dialog with live theme swatch cards and material/lighting controls.",
  );

  await narrator.speakDuring(page, NARRATION.tweak, async () => {
    await demoSetRange(
      page,
      '#style-form input[name="latticeOpacity"]',
      0.55,
      paced,
      500,
    );
    await demoSetRange(
      page,
      '#style-form input[name="pieceMetalness"]',
      0.75,
      paced,
      500,
    );
    await demoClick(page, page.locator("#style-reset"), paced, 500);
    await demoClick(page, page.locator("#style-close"), paced, 450);
    await demoOrbit(page, 110, -20, paced);
  });
  await demo.capture(
    page,
    "rosewood-final",
    "Rosewood theme restored cleanly after live material experiments.",
  );

  await narrator.say(page, NARRATION.closing);
  await showOutroSplash(page, narrator);
});
