/**
 * Data layer for squad/wheel draws.
 *
 * Source:  src/data/squads.json  (80 World Cup squads, 1998-2022)
 * Metadata: src/data/coverage_index.json  — tracking only, never used for gameplay.
 *
 * Ratings are provisional placeholders (draft_from_memory).
 * Swap squads.json wholesale when verified data arrives — nothing is hardcoded here.
 *
 * Out of scope (do not add yet):
 *  - Filtering by stage_reached
 *  - Loading coverage_index pending_research teams
 *  - Runtime fetching of missing squads
 */

import rawData from './squads.json';

// ---------------------------------------------------------------------------
// Startup validation — run once at module load.
// Asserts: exactly 11 players, at least one GK-eligible player.
// Invalid squads are skipped and logged rather than crashing.
// ---------------------------------------------------------------------------
function isGKEligible(player) {
  return (
    player.primary === 'GK' ||
    (player.secondary ?? []).includes('GK') ||
    player.novelty === 'GK'
  );
}

function validateSquad(squad) {
  const tag = `${squad.year} ${squad.country}`;
  if (!squad.players || squad.players.length !== 11) {
    console.warn(`[RetroKit] Skipping ${tag}: expected 11 players, got ${squad.players?.length ?? 0}`);
    return false;
  }
  if (!squad.players.some(isGKEligible)) {
    console.warn(`[RetroKit] Skipping ${tag}: no GK-eligible player`);
    return false;
  }
  return true;
}

export const squads = rawData.squads.filter(validateSquad);

// ---------------------------------------------------------------------------
// Index: year → squads[]
// Only years that have at least one valid squad are included.
// ---------------------------------------------------------------------------
export const squadsByYear = squads.reduce((acc, squad) => {
  (acc[squad.year] ??= []).push(squad);
  return acc;
}, {});

/** Sorted array of years that have playable squads. */
export const AVAILABLE_YEARS = Object.keys(squadsByYear).map(Number).sort();
// e.g. [1998, 2002, 2006, 2010, 2014, 2018, 2022]

// ---------------------------------------------------------------------------
// Public helpers (keep RNG injectable for future daily-seed system)
// ---------------------------------------------------------------------------

/** Returns sorted array of years with populated squads. */
export function getYears() {
  return AVAILABLE_YEARS;
}

/** Returns all valid squads for a given year. */
export function getSquadsForYear(year) {
  return squadsByYear[year] ?? [];
}

/**
 * Returns a pseudo-random squad using the supplied RNG function.
 * rngFn must be a no-arg function returning a float in [0, 1).
 * Calling it twice (year draw, then country draw) matches the two-wheel mechanic.
 *
 * NOTE: stub hook for daily-seed system — pass a seeded RNG here to make
 * draws deterministic (see utils/rng.js).
 */
export function getRandomSquad(rngFn) {
  const years = getYears();
  const year = years[Math.floor(rngFn() * years.length)];
  const pool = getSquadsForYear(year);
  return pool[Math.floor(rngFn() * pool.length)];
}
