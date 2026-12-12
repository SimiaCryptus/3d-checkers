/**
 * 11-level difficulty calibration for 3D Checkers (US Grades 3–10 + Challenge tiers).
 *
 * Anchor: `grade-10` (Grade 10 / Normal) preserves the original `medium` AI baseline
 * (`maxDepth: 3, timeMs: 1500, jitter: 12, blunderChance: 0, maxPly: 48, allowUndo: true`).
 *
 * All numeric knobs progress monotonically from `grade-3` (rank 3) through `insane` (rank 13):
 *   - maxDepth:      1 → 3 → 10    (non-decreasing iterative deepening ply cap)
 *   - timeMs:        250 → 1500 → 4500 (strictly increasing think budget in ms)
 *   - jitter:        110 → 12 → 0  (non-increasing root-score noise in centipawn-like units; man=100)
 *   - blunderChance: 0.65 → 0 → 0  (non-increasing chance of picking a random legal move)
 *   - maxPly:        16 → 48 → 64  (strictly increasing capture-extension horizon)
 *   - allowUndo:     true (grade-3..very-hard), false (insane)
 */

import { DIFFICULTY_LEVELS, describeDifficulty, normalizeDifficulty } from './difficultySync.js';

export const DIFFICULTY_CONFIGS = Object.freeze({
  'grade-3': Object.freeze({
    id: 'grade-3',
    label: 'Grade 3',
    shortLabel: 'G3',
    rank: 3,
    maxDepth: 1,
    timeMs: 250,
    jitter: 110,
    blunderChance: 0.65,
    maxPly: 16,
    allowUndo: true,
  }),
  'grade-4': Object.freeze({
    id: 'grade-4',
    label: 'Grade 4',
    shortLabel: 'G4',
    rank: 4,
    maxDepth: 1,
    timeMs: 350,
    jitter: 85,
    blunderChance: 0.45,
    maxPly: 18,
    allowUndo: true,
  }),
  'grade-5': Object.freeze({
    id: 'grade-5',
    label: 'Grade 5',
    shortLabel: 'G5',
    rank: 5,
    maxDepth: 1,
    timeMs: 500,
    jitter: 65,
    blunderChance: 0.28,
    maxPly: 22,
    allowUndo: true,
  }),
  'grade-6': Object.freeze({
    id: 'grade-6',
    label: 'Grade 6',
    shortLabel: 'G6',
    rank: 6,
    maxDepth: 2,
    timeMs: 700,
    jitter: 48,
    blunderChance: 0.16,
    maxPly: 26,
    allowUndo: true,
  }),
  'grade-7': Object.freeze({
    id: 'grade-7',
    label: 'Grade 7',
    shortLabel: 'G7',
    rank: 7,
    maxDepth: 2,
    timeMs: 900,
    jitter: 35,
    blunderChance: 0.08,
    maxPly: 32,
    allowUndo: true,
  }),
  'grade-8': Object.freeze({
    id: 'grade-8',
    label: 'Grade 8',
    shortLabel: 'G8',
    rank: 8,
    maxDepth: 2,
    timeMs: 1100,
    jitter: 24,
    blunderChance: 0.03,
    maxPly: 38,
    allowUndo: true,
  }),
  'grade-9': Object.freeze({
    id: 'grade-9',
    label: 'Grade 9',
    shortLabel: 'G9',
    rank: 9,
    maxDepth: 3,
    timeMs: 1300,
    jitter: 18,
    blunderChance: 0,
    maxPly: 44,
    allowUndo: true,
  }),
  'grade-10': Object.freeze({
    id: 'grade-10',
    label: 'Grade 10 (Normal)',
    shortLabel: 'Normal',
    rank: 10,
    maxDepth: 3,
    timeMs: 1500,
    jitter: 12,
    blunderChance: 0,
    maxPly: 48,
    allowUndo: true,
  }),
  hard: Object.freeze({
    id: 'hard',
    label: 'Hard',
    shortLabel: 'Hard',
    rank: 11,
    maxDepth: 5,
    timeMs: 2000,
    jitter: 4,
    blunderChance: 0,
    maxPly: 52,
    allowUndo: true,
  }),
  'very-hard': Object.freeze({
    id: 'very-hard',
    label: 'Very Hard',
    shortLabel: 'V. Hard',
    rank: 12,
    maxDepth: 8,
    timeMs: 3000,
    jitter: 0,
    blunderChance: 0,
    maxPly: 58,
    allowUndo: true,
  }),
  insane: Object.freeze({
    id: 'insane',
    label: 'Insane',
    shortLabel: 'Insane',
    rank: 13,
    maxDepth: 10,
    timeMs: 4500,
    jitter: 0,
    blunderChance: 0,
    maxPly: 64,
    allowUndo: false,
  }),
});

/**
 * Resolve any canonical difficulty ID, legacy alias (`easy`, `medium`, `hard`),
 * rank number (3–13), or descriptor object into a calibrated AI/game config.
 */
export function getDifficultyConfig(levelOrId) {
  const id = normalizeDifficulty(levelOrId);
  const cfg = DIFFICULTY_CONFIGS[id] || DIFFICULTY_CONFIGS['grade-10'];
  const info = describeDifficulty(id);
  return { ...info, ...cfg };
}

export { DIFFICULTY_LEVELS };
