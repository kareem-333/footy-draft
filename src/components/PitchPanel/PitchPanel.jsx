import TeamSlot from '../TeamSlot/TeamSlot';
import { OUTFIELD_CAPS } from '../../config';
import styles from './PitchPanel.module.css';

// Layout: GK at bottom, then outfield rows (FWD top, MID middle, DEF above GK)
// Slots are ordered by group; picks are matched by assignedGroup.

function getSlotLayout(picks) {
  const slots = [
    { group: 'GK',  count: 1 },
    { group: 'DEF', count: OUTFIELD_CAPS.DEF.max },
    { group: 'MID', count: OUTFIELD_CAPS.MID.max },
    { group: 'FWD', count: OUTFIELD_CAPS.FWD.max },
  ];

  // Build pick lookup per group in order received
  const byGroup = { GK: [], DEF: [], MID: [], FWD: [] };
  picks.forEach(p => {
    if (p.assignedGroup) byGroup[p.assignedGroup].push(p);
  });

  return slots.map(({ group, count }) => ({
    group,
    slots: Array.from({ length: count }, (_, i) => byGroup[group][i] ?? null),
  }));
}

export default function PitchPanel({ picks, selectedPickIndex, activeGroups = new Set(), onSelectToken, onAssignPosition, interactive = true }) {
  const layout = getSlotLayout(picks);
  const unassigned = picks.map((p, i) => ({ ...p, index: i })).filter(p => p.assignedGroup == null);

  function handleSlotClick(group) {
    if (!interactive) return;
    if (selectedPickIndex != null && activeGroups.has(group)) {
      onAssignPosition(group);
    }
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.pitch}>
        <div className={styles.centerCircle} />
        <div className={styles.midLine} />

        {/* Rows rendered bottom-up: GK, DEF, MID, FWD */}
        {[...layout].reverse().map(({ group, slots }) => (
          <div key={group} className={styles.row}>
            {slots.map((pick, i) => (
              <TeamSlot
                key={`${group}-${i}`}
                group={group}
                pick={pick}
                isValidTarget={interactive && selectedPickIndex != null && activeGroups.has(group) && pick == null}
                isSelected={false}
                onClick={() => pick == null ? handleSlotClick(group) : undefined}
              />
            ))}
          </div>
        ))}
      </div>

      {interactive && unassigned.length > 0 && (
        <div className={styles.tokenPool}>
          <div className={styles.poolLabel}>Tap a player, then tap a slot</div>
          <div className={styles.tokens}>
            {unassigned.map(p => (
              <button
                key={p.index}
                className={`${styles.token} ${selectedPickIndex === p.index ? styles.tokenSelected : ''}`}
                onClick={() => onSelectToken(p.index)}
                aria-pressed={selectedPickIndex === p.index}
              >
                <span className={styles.tokenName}>{p.player.name}</span>
                <span className={styles.tokenCountry}>{p.squad.country}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
