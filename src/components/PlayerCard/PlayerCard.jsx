import styles from './PlayerCard.module.css';

const POS_COLOR = { GK: 'gold', DEF: 'blue', MID: 'green', FWD: 'orange' };

export default function PlayerCard({ player, squadMeta, isDisabled, isSelected, onClick }) {
  const eligible = [player.primary, ...player.secondary, ...(player.novelty ? [player.novelty] : [])];

  return (
    <button
      className={`${styles.card} ${isDisabled ? styles.disabled : ''} ${isSelected ? styles.selected : ''}`}
      onClick={isDisabled ? undefined : onClick}
      aria-disabled={isDisabled}
      aria-pressed={isSelected}
      title={isDisabled ? 'No valid position for this player' : undefined}
    >
      <div className={`${styles.stripe} ${styles[POS_COLOR[player.primary]]}`} />
      <div className={styles.body}>
        <div className={styles.name}>{player.name}</div>
        <div className={styles.meta}>
          {squadMeta.country} · {squadMeta.year}
        </div>
        <div className={styles.tags}>
          {eligible.map((g, i) => (
            <span
              key={g}
              className={`${styles.tag} ${i === 0 ? styles.primary : ''} ${player.novelty === g ? styles.novelty : ''}`}
            >
              {g}
            </span>
          ))}
        </div>
      </div>
      <div className={styles.rating}>{player.rating}</div>
    </button>
  );
}
