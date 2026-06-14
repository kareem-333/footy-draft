import PitchPanel from '../components/PitchPanel/PitchPanel';
import HighlightCard from '../components/HighlightCard/HighlightCard';
import { calcTeamScore, getHighlights } from '../utils/scoring';
import { REROLL_COUNT } from '../config';
import styles from './ResultsScreen.module.css';

export default function ResultsScreen({ state, actions }) {
  const { picks, rerollsLeft } = state;
  const rerollsUsed = REROLL_COUNT - rerollsLeft;

  const teamScore = calcTeamScore(picks);
  const { topPlayer, bestFit, underdog } = getHighlights(picks);

  return (
    <div className={styles.screen}>
      <div className={styles.topBar}>
        <div className={styles.title}>FINAL SQUAD</div>
        <div className={styles.meta}>Rerolls used: {rerollsUsed} / {REROLL_COUNT}</div>
      </div>

      <div className={styles.scoreSection}>
        <div className={styles.scoreLabel}>TEAM SCORE <span className={styles.provisional}>(v0 provisional formula)</span></div>
        <div className={styles.scoreValue}>{teamScore}</div>
      </div>

      <div className={styles.pitchWrapper}>
        <PitchPanel
          picks={picks}
          selectedPickIndex={null}
          onSelectToken={() => {}}
          onAssignPosition={() => {}}
          interactive={false}
        />
      </div>

      <div className={styles.highlights}>
        <HighlightCard type="topPlayer" pick={topPlayer} />
        <HighlightCard type="bestFit"   pick={bestFit} />
        <HighlightCard type="underdog"  pick={underdog} />
      </div>

      {/* TODO: share card export */}

      <button className={styles.newGameBtn} onClick={actions.newGame}>
        PLAY AGAIN
      </button>
    </div>
  );
}
