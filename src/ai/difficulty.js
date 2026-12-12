import { DIFFICULTY_CONFIGS, getDifficultyConfig } from '../difficultyConfig.js';

export const DIFFICULTY = Object.freeze({
  ...DIFFICULTY_CONFIGS,
  // Legacy aliases retained for backward compatibility with direct lookups.
  easy: DIFFICULTY_CONFIGS['grade-6'],
  medium: DIFFICULTY_CONFIGS['grade-10'],
});

export { getDifficultyConfig };
