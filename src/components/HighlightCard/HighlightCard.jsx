import styles from './HighlightCard.module.css';
import { calcPlayerScore } from '../../utils/scoring';

const TYPE_CONFIG = {
  topPlayer: { label: 'Top Player', icon: '⭐' },
  bestFit:   { label: 'Best Fit',   icon: '🎯' },
  underdog:  { label: 'Standout',   icon: '🌟' },
};

export default function HighlightCard({ type, pick }) {
  const config = TYPE_CONFIG[type];
  if (!pick) {
    return (
      <div className={`${styles.card} ${styles.stub}`}>
        <div className={styles.icon}>{config.icon}</div>
        <div className={styles.typeLabel}>{config.label}</div>
        <div className={styles.stubNote}>— coming soon —</div>
      </div>
    );
  }

  const score = calcPlayerScore(pick).toFixed(1);

  return (
    <div className={styles.card}>
      <div className={styles.icon}>{config.icon}</div>
      <div className={styles.typeLabel}>{config.label}</div>
      <div className={styles.playerName}>{pick.player.name}</div>
      <div className={styles.meta}>{pick.squad.country} · {pick.squad.year}</div>
      <div className={styles.score}>{score}</div>
      <div className={styles.fitBadge} data-fit={pick.fitType}>{pick.fitType}</div>
    </div>
  );
}
