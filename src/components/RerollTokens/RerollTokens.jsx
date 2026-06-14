import styles from './RerollTokens.module.css';
import { REROLL_COUNT } from '../../config';

export default function RerollTokens({ remaining }) {
  return (
    <div className={styles.container} aria-label={`${remaining} of ${REROLL_COUNT} rerolls remaining`}>
      {Array.from({ length: REROLL_COUNT }, (_, i) => (
        <div
          key={i}
          className={`${styles.token} ${i < remaining ? styles.active : styles.spent}`}
          title={i < remaining ? 'Reroll available' : 'Reroll used'}
        >
          ↺
        </div>
      ))}
    </div>
  );
}
