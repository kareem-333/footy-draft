import PlayerCard from '../components/PlayerCard/PlayerCard';
import PitchPanel from '../components/PitchPanel/PitchPanel';
import FormationReadout from '../components/FormationReadout/FormationReadout';
import { getPlayerEligibleGroups } from '../utils/formation';
import { ROUNDS } from '../config';
import styles from './BuildScreen.module.css';

export default function BuildScreen({ state, validGroups, disabledPlayers, actions }) {
  const { round, wheelState, picks, formation, selectedPickIndex, emergencyFormation, rerollsLeft } = state;
  const squad = wheelState.squad;

  // The pick added this round (last in the array, if just picked)
  const roundPickIndex = round - 1;
  const roundPick = picks[roundPickIndex] ?? null;
  const playerPicked = roundPick != null;
  const playerAssigned = roundPick?.assignedGroup != null;

  const isLastRound = round === ROUNDS;

  // Phase 1: picking from roster. Phase 2: assigning to pitch.
  const phase = !playerPicked ? 'roster' : !playerAssigned ? 'assign' : 'done';

  // Intersect formation-valid groups with the specific player's eligible groups so only
  // slots the player can actually fill are highlighted on the pitch.
  const activeGroups = phase === 'assign' && roundPick
    ? new Set(getPlayerEligibleGroups(roundPick.player).filter(g => validGroups.has(g)))
    : new Set();

  function handlePickPlayer(player) {
    actions.pickPlayer(player);
  }

  function handleSlotAssign(group) {
    if (selectedPickIndex != null) {
      actions.assignPosition(selectedPickIndex, group);
    }
  }

  return (
    <div className={styles.screen}>
      <div className={styles.header}>
        <div className={styles.roundBadge}>Round {round} / {ROUNDS}</div>
        <FormationReadout formation={formation} emergencyFormation={emergencyFormation} />
      </div>

      <div className={styles.instructionRow}>
        {phase === 'roster' && (
          <span className={styles.instruction}>Pick one player from {squad?.country} {squad?.year}</span>
        )}
        {phase === 'assign' && (
          <span className={styles.instruction}>Assign {roundPick.player.name} to a position slot</span>
        )}
        {phase === 'done' && (
          <span className={styles.instruction}>
            {roundPick.player.name} → {roundPick.assignedGroup}. {isLastRound ? 'Ready for results!' : 'Move to next round.'}
          </span>
        )}

        {/* Change player: available from the moment a player is picked until Next Round */}
        {(phase === 'assign' || phase === 'done') && (
          <button className={styles.btnChange} onClick={actions.undoPick} title="Remove pick and choose again">
            ↩ Change
          </button>
        )}
      </div>

      {phase === 'roster' && rerollsLeft > 0 && (
        <button
          className={styles.btnRerollSquad}
          onClick={actions.rerollFromBuild}
        >
          ↺ Reroll squad ({rerollsLeft} left)
        </button>
      )}

      {emergencyFormation && (
        <div className={styles.emergencyBanner}>
          ⚠ Emergency Formation — minimum position relaxed (see spec §6)
        </div>
      )}

      <div className={styles.layout}>
        {/* Left: squad roster */}
        <div className={styles.rosterPanel}>
          <div className={styles.panelTitle}>
            {squad?.country} · {squad?.year}
          </div>
          <div className={styles.roster}>
            {squad?.players.map(player => (
              <PlayerCard
                key={player.name}
                player={player}
                squadMeta={{ year: squad.year, country: squad.country }}
                isDisabled={
                  playerPicked ||
                  disabledPlayers.has(player.name)
                }
                isSelected={false}
                onClick={() => handlePickPlayer(player)}
              />
            ))}
          </div>
        </div>

        {/* Right: pitch + token pool */}
        <div className={styles.pitchPanel}>
          <PitchPanel
            picks={picks}
            selectedPickIndex={phase === 'assign' ? selectedPickIndex : null}
            activeGroups={activeGroups}
            onSelectToken={actions.selectToken}
            onAssignPosition={handleSlotAssign}
            interactive={phase === 'assign'}
          />
        </div>
      </div>

      <div className={styles.footer}>
        <button
          className={`${styles.btn} ${isLastRound ? styles.btnResults : styles.btnNext}`}
          onClick={actions.nextRound}
          disabled={phase !== 'done'}
        >
          {isLastRound ? 'SEE RESULTS →' : 'NEXT ROUND →'}
        </button>
      </div>
    </div>
  );
}
