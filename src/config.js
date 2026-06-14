export const ROUNDS = 11;
export const REROLL_COUNT = 5;

// Total outfield slots = ROUNDS - 1 GK. Used by formation validation.
export const OUTFIELD_TOTAL = ROUNDS - 1; // 10

// 11-a-side formation caps (DEF + MID + FWD = 10)
// Supports: 4-4-2, 4-3-3, 3-5-2, 4-5-1, 5-3-2, 5-4-1, 3-4-3, 5-2-3, etc.
export const OUTFIELD_CAPS = {
  DEF: { min: 3, max: 5 },
  MID: { min: 2, max: 5 },
  FWD: { min: 1, max: 3 },
};

export const SCORE_MULTIPLIERS = {
  primary:   1.0,
  secondary: 0.85,
  novelty:   0.6,
  forced:    0.4,
};

// NOTE: stub for date-locked daily seed (out of scope for demo)
// export const DAILY_SEED = new Date().toISOString().slice(0, 10);
