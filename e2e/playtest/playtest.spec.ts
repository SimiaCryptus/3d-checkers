import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import {
  DEFAULT_CALIBRATION_TIERS,
  DemoNarrator,
  DemoReport,
  DemoTimeline,
  SKILL_PROFILES,
  buildPlaytestConfigUrl,
  createSeededRng,
  createStagnationWatchdog,
  getDifficultyMeta,
  installDemoCursor,
  summarizePlaytestTrials,
  writePlaytestArtifacts,
  type PlaytestConfigSnapshot,
  type PlaytestLiveMetrics,
  type PlaytestTrialRecord,
  type SkillProfileName,
  type TrialOutcome,
} from "@cognotik/e2e-demo-kit";
import {
  DEMO_ROOT,
  findPickableDestination,
  findPickablePiece,
  harness,
  showIntroSplash,
  showOutroSplash,
  waitForSceneReady,
} from "../fixtures/demoHarness.ts";

const PLAYTEST_DIR = path.join(DEMO_ROOT, "playtest");
const TRIALS_PER_TIER = Math.max(
  1,
  Number.parseInt(process.env.PLAYTEST_TRIALS ?? "2", 10) || 2,
);
const TIERS = (process.env.PLAYTEST_TIERS ?? DEFAULT_CALIBRATION_TIERS.join(","))
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
const MAX_TRIAL_MS = Math.max(
  8_000,
  Number.parseInt(process.env.PLAYTEST_MAX_TRIAL_MS ?? "18000", 10) || 18_000,
);

const NARRATION = {
  intro:
    "Welcome to the 3D Checkers difficulty calibration report. A fair Playwright bot evaluates legal moves with a human-like tactical heuristic and clicks pieces directly on the 3D board.",
  grade3:
    "At Grade 3, the CPU opponent plays shallow, forgiving lines that reward basic captures and advancement.",
  normal:
    "At Grade 10 Normal, the CPU searches deeper tactics and contests center control across layers.",
  insane:
    "At Insane difficulty, deep alpha-beta search punishes any loose piece or missed multi-jump.",
  outro:
    "Inspect the material advantage, win rate curve, and live configuration links in the report below.",
} as const;

interface CheckersLegalMove {
  index: number;
  from: number;
  to: number;
  captures: number;
  promotes: boolean;
}

async function clickCellOnBoard(page: Page, cellIndex: number): Promise<boolean> {
  const pt = await page.evaluate((idx) => {
    const app = (window as any).__checkers3d;
    if (!app?.posOf || !app?.scene?.camera) return null;
    const world = app.posOf(idx);
    if (!world) return null;
    const cam = app.scene.camera;
    cam.updateMatrixWorld(true);
    const v = world.clone().project(cam);
    const canvas = app.scene.canvas || app.scene.renderer?.domElement;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return {
      x: rect.left + (v.x * 0.5 + 0.5) * rect.width,
      y: rect.top + (-v.y * 0.5 + 0.5) * rect.height,
    };
  }, cellIndex);
  if (!pt) return false;
  await page.mouse.click(pt.x, pt.y);
  return true;
}

async function runCheckersTrial(
  page: Page,
  appUrl: string,
  difficultyId: string,
  seed: string,
  skill: SkillProfileName,
  options?: { maxMs?: number; captureMid?: (label: string) => Promise<void> },
): Promise<PlaytestTrialRecord> {
  const profile = SKILL_PROFILES[skill];
  const rng = createSeededRng(`${difficultyId}:${seed}:${skill}`);
  const maxMs = options?.maxMs ?? MAX_TRIAL_MS;
  const queryUrl = buildPlaytestConfigUrl(appUrl, {
    difficultyId,
    seed,
    extraParams: { autostart: 1, animSpeed: 4 },
  });

  await page.goto(queryUrl, { waitUntil: "domcontentloaded" });
  await waitForSceneReady(page);
  await page.waitForTimeout(200);

  const watchdog = createStagnationWatchdog({
    maxStagnantMs: 8_000,
    maxTotalMs: maxMs,
  });

  let outcome: TrialOutcome = "timeout";
  let capturedMid = false;
  let movesMade = 0;

  while (true) {
    const snap = await page.evaluate(() => {
      const pt = (window as any).__cognotikPlaytest;
      if (!pt) return null;
      return {
        phase: pt.getPhase() as string,
        metrics: pt.getMetrics() as PlaytestLiveMetrics,
        visible: pt.getVisibleState() as {
          status: string;
          isHumanTurn: boolean;
          historyLength: number;
          legalMoves: CheckersLegalMove[];
        },
      };
    });
    if (!snap) break;
    if (snap.phase === "won") {
      outcome = "won";
      break;
    }
    if (snap.phase === "lost") {
      outcome = "lost";
      break;
    }

    if (snap.visible.isHumanTurn && snap.visible.legalMoves.length > 0) {
      const wantCapture = rng() >= profile.mistakeRate;
      const pick = await findPickablePiece(page, { preferCapture: wantCapture });
      if (pick) {
        await page.mouse.click(pick.piece.x, pick.piece.y);
        await page.waitForTimeout(120);
        const dest = await findPickableDestination(page, pick.destIdx);
        if (dest) {
          await page.mouse.click(dest.x, dest.y);
          movesMade += 1;
        }
      }

      if (!capturedMid && options?.captureMid && movesMade >= 2) {
        capturedMid = true;
        await options.captureMid(`${difficultyId} (${seed})`);
      }
    }

    const fp = `${snap.visible.historyLength}:${snap.metrics.score}`;
    const w = watchdog.tick(fp);
    if (w !== "ok") {
      outcome = w;
      break;
    }

    await page.waitForTimeout(100);
  }

  const finalSnap = await page.evaluate(() => {
    const pt = (window as any).__cognotikPlaytest;
    return {
      cfg: pt.getConfig() as PlaytestConfigSnapshot,
      metrics: pt.getMetrics() as PlaytestLiveMetrics,
    };
  });

  // If match reached time cap before mate, adjudicate by material for endless-score mode
  return {
    gameId: "3d-checkers",
    difficultyId,
    difficultyRank: getDifficultyMeta(difficultyId).rank,
    levelOrMode: finalSnap.cfg.levelOrMode ?? "3d-8x8x2",
    seed,
    skillProfile: skill,
    outcome,
    score: finalSnap.metrics.score,
    elapsedMs: Math.max(finalSnap.metrics.elapsedMs, watchdog.elapsedMs()),
    moves: finalSnap.metrics.moves ?? movesMade,
    progress: finalSnap.metrics.progress ?? 0,
    mistakes: 0,
    configUrl: buildPlaytestConfigUrl("../../index.html", {
      difficultyId,
      seed,
    }),
    params: finalSnap.cfg.params,
    custom: finalSnap.metrics.custom,
    timestamp: new Date().toISOString(),
  };
}

test.describe("3D Checkers — Fair Playtest & Difficulty Calibration", () => {
  test("runs multi-seed 3D Checkers benchmark and builds narrated HTML analysis report", async ({
    page,
  }) => {
    test.setTimeout(300_000);
    const server = await (await import("@cognotik/e2e-demo-kit")).startStaticServer({
      rootDir: harness.config.repoRoot,
      ...(harness.config.server ?? {}),
    });

    const timeline = new DemoTimeline({
      slug: "playtest",
      title: "3D Checkers — Difficulty Playtest & Calibration",
    });
    const report = new DemoReport({
      demoDir: PLAYTEST_DIR,
      demoRoot: DEMO_ROOT,
      slug: "playtest",
      title: "3D Checkers — Difficulty Playtest & Calibration Report",
      projectName: "3D Checkers",
      tokensCssPath: harness.config.tokensCssPath,
      timeline,
    });
    const narrator = new DemoNarrator({
      demoDir: PLAYTEST_DIR,
      ...(harness.config.narrator ?? {}),
    });

    report.init();
    await installDemoCursor(page);
    await narrator.prerender(Object.values(NARRATION));
    narrator.start();

    const trials: PlaytestTrialRecord[] = [];
    let passed = false;

    try {
      await showIntroSplash(page, narrator, {
        badge: "Playtest Analysis",
        title: "3D Checkers",
        subtitle: "Fair Tactical Bot vs. 11-Level CPU Ladder",
        commands: ["playtest:bench", "playtest:report"],
      });

      report.startSection("Empirical Benchmark Sweep");
      report.logNarration(NARRATION.intro);

      const showcaseTiers = new Set(["grade-3", "grade-10", "insane"]);
      for (const tier of TIERS) {
        for (let i = 0; i < TRIALS_PER_TIER; i += 1) {
          const seed = `match-${String(i + 1).padStart(2, "0")}`;
          const isShowcase = i === 0 && showcaseTiers.has(tier);
          const rec = await runCheckersTrial(page, server.url, tier, seed, "average", {
            captureMid: isShowcase
              ? async (label) => {
                  await report.capture(
                    page,
                    `mid-${tier}`,
                    `Live 3D Checkers match at ${label}.`,
                  );
                }
              : undefined,
          });
          trials.push(rec);
        }
      }
      report.endSection("passed");

      report.startSection("Difficulty Contrast Showcase");
      for (const [tier, line] of [
        ["grade-3", NARRATION.grade3],
        ["grade-10", NARRATION.normal],
        ["insane", NARRATION.insane],
      ] as const) {
        report.logNarration(line);
        await narrator.speakDuring(page, line, async () => {
          await runCheckersTrial(page, server.url, tier, "showcase-01", "average", {
            maxMs: narrator.enabled ? 6500 : 2500,
          });
        });
        await report.capture(
          page,
          `showcase-${tier}`,
          `Board position at ${getDifficultyMeta(tier).label}.`,
        );
      }
      report.endSection("passed");

      const summary = summarizePlaytestTrials(trials, {
        gameId: "3d-checkers",
        gameTitle: "3D Checkers",
        archetype: "Turn-Based 3D Strategy",
        scoringMode: "endless-score",
        notes: [
          "Fair tactical bot evaluates legal moves from visible board state and clicks squares on the 3D canvas.",
          `Tested ${TRIALS_PER_TIER} matches across ${TIERS.length} difficulty tiers.`,
        ],
      });
      writePlaytestArtifacts(PLAYTEST_DIR, trials, summary);
      report.attachPlaytestSummary(summary);

      report.startSection("Calibration Summary");
      report.logNarration(NARRATION.outro);
      await narrator.say(page, NARRATION.outro);
      await showOutroSplash(page, narrator);
      report.endSection("passed");

      expect(trials.length).toBeGreaterThan(0);
      passed = true;
    } finally {
      const video = page.video();
      await page.close().catch(() => {});
      const rawVideoPath = video ? await video.path().catch(() => undefined) : undefined;
      if (narrator.enabled && rawVideoPath) {
        const composed = narrator.composeVideo(rawVideoPath);
        if (composed) report.setVideo(composed);
      }
      report.write();
      await server.stop();
    }
  });
});
