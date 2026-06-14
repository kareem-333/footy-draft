import { SCORE_MULTIPLIERS } from '../config';

export function calcPlayerScore(pick) {
  const mult = SCORE_MULTIPLIERS[pick.fitType ?? 'forced'];
  return pick.player.rating * mult;
}

export function calcTeamScore(picks) {
  if (picks.length === 0) return 0;
  const total = picks.reduce((s, p) => s + calcPlayerScore(p), 0);
  return +(total / picks.length).toFixed(1);
  // NOTE: stub for reroll-efficiency bonus and underdog multiplier (spec §7)
}

export function getHighlights(picks) {
  const scored = picks.map(p => ({ pick: p, score: calcPlayerScore(p) }));
  scored.sort((a, b) => b.score - a.score);

  const topPlayer = scored[0]?.pick ?? null;
  const bestFit = picks.find(p => p.fitType === 'primary') ?? topPlayer;

  // Underdog: best-scoring pick from the squad whose players have the lowest average rating
  let underdog = null;
  if (picks.length > 0) {
    const squadKeys = [...new Set(picks.map(p => `${p.squad.country}|${p.squad.year}`))];
    let lowestAvg = Infinity;
    let underdogSquadKey = null;
    for (const key of squadKeys) {
      const squadPicks = picks.filter(p => `${p.squad.country}|${p.squad.year}` === key);
      const avg = squadPicks.reduce((s, p) => s + p.player.rating, 0) / squadPicks.length;
      if (avg < lowestAvg) { lowestAvg = avg; underdogSquadKey = key; }
    }
    const underdogPicks = picks.filter(p => `${p.squad.country}|${p.squad.year}` === underdogSquadKey);
    underdog = underdogPicks.reduce((best, p) =>
      calcPlayerScore(p) > calcPlayerScore(best) ? p : best
    );
  }

  return { topPlayer, bestFit, underdog };
}
