import { AVAILABLE_YEARS, squadsByYear } from '../data/squads';
import { ROUNDS } from '../config';

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

export function generateSpinResults(seed) {
  const random = seededRandom(seed);
  return Array.from({ length: ROUNDS }, () => {
    const yearIdx = Math.floor(random() * AVAILABLE_YEARS.length);
    const year = AVAILABLE_YEARS[yearIdx];
    const countryIdx = Math.floor(random() * squadsByYear[year].length);
    return { yearIdx, countryIdx };
  });
}

export function rerollCountry(yearIdx, existingCountryIdx, random) {
  const year = AVAILABLE_YEARS[yearIdx];
  const count = squadsByYear[year].length;
  if (count <= 1) return existingCountryIdx;
  let idx;
  do {
    idx = Math.floor(random() * count);
  } while (idx === existingCountryIdx);
  return idx;
}

export function freshRandom() {
  const seed = Math.floor(Math.random() * 0x100000000);
  return seededRandom(seed);
}
