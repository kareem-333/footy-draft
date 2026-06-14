import styles from './TeamSlot.module.css';

const FIT_CLASS = { primary: 'fitPrimary', secondary: 'fitSecondary', novelty: 'fitNovelty', forced: 'fitForced' };

export default function TeamSlot({ group, pick, isValidTarget, isSelected, onClick }) {
  const filled = pick?.assignedGroup != null;
  const fitClass = filled ? styles[FIT_CLASS[pick.fitType]] : '';

  return (
    <button
      className={`${styles.slot} ${filled ? styles.filled : styles.empty} ${isValidTarget && !filled ? styles.validTarget : ''} ${isSelected ? styles.selected : ''} ${fitClass}`}
      onClick={onClick}
      aria-label={filled ? `${pick.player.name} at ${group}` : `Empty ${group} slot`}
    >
      {filled ? (
        <>
          <span className={styles.playerName}>{pick.player.name}</span>
          <span className={styles.playerRating}>{pick.player.rating}</span>
          <span className={styles.groupLabel}>{group}</span>
        </>
      ) : (
        <>
          <span className={styles.emptyGroup}>{group}</span>
          {isValidTarget && <span className={styles.pulse} />}
        </>
      )}
    </button>
  );
}
