import { OUTFIELD_CAPS, OUTFIELD_TOTAL } from '../config';

// Core forced-minimum rule from spec §5.
// Returns a Set of group strings that are legal placement targets right now.
export function getValidGroups(formation, emergencyRelaxedGroup = null) {
  const outfieldGroups = ['DEF', 'MID', 'FWD'];
  const totalOutfield = outfieldGroups.reduce((s, g) => s + formation[g], 0);
  const slotsLeft = OUTFIELD_TOTAL - totalOutfield;

  const unmetMin = {};
  let totalUnmet = 0;
  for (const g of outfieldGroups) {
    const min = emergencyRelaxedGroup === g ? 0 : OUTFIELD_CAPS[g].min;
    const unmet = Math.max(0, min - formation[g]);
    unmetMin[g] = unmet;
    totalUnmet += unmet;
  }

  let validGroups;
  if (slotsLeft === totalUnmet) {
    validGroups = new Set(outfieldGroups.filter(g => unmetMin[g] > 0));
  } else {
    validGroups = new Set(outfieldGroups.filter(g => formation[g] < OUTFIELD_CAPS[g].max));
  }

  if (formation.GK === 0) validGroups.add('GK');
  return validGroups;
}

export function getPlayerEligibleGroups(player) {
  return [
    player.primary,
    ...player.secondary,
    ...(player.novelty ? [player.novelty] : []),
  ];
}

export function canPlayerBePlaced(player, validGroups) {
  return getPlayerEligibleGroups(player).some(g => validGroups.has(g));
}

export function getFitType(player, assignedGroup) {
  if (player.primary === assignedGroup) return 'primary';
  if (player.secondary.includes(assignedGroup)) return 'secondary';
  if (player.novelty === assignedGroup) return 'novelty';
  return 'forced';
}

// Spec §6: detect dead-end where no available squad player can fill required slots.
// squadPlayers should be the already-picked but not-yet-assigned players.
export function detectDeadEnd(squadPlayers, formation) {
  if (squadPlayers.length === 0) return false; // nothing unassigned → no dead-end
  const validGroups = getValidGroups(formation);
  if (validGroups.size === 0) return false;
  return !squadPlayers.some(p => canPlayerBePlaced(p, validGroups));
}

// Spec §6: returns which group to relax for emergency formation.
// FWD is most likely to be unmet; check in that order.
export function findGroupToRelax(formation) {
  for (const g of ['FWD', 'MID', 'DEF']) {
    if (formation[g] < OUTFIELD_CAPS[g].min) return g;
  }
  return null;
}

export function formationString(formation) {
  return `${formation.DEF}-${formation.MID}-${formation.FWD}`;
}
