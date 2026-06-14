import styles from './FormationReadout.module.css';

export default function FormationReadout({ formation, emergencyFormation }) {
  const str = `${formation.DEF}-${formation.MID}-${formation.FWD}`;
  return (
    <div className={`${styles.readout} ${emergencyFormation ? styles.emergency : ''}`}>
      <span className={styles.label}>Formation</span>
      <span className={styles.value}>
        1-{str}
        {emergencyFormation && <span className={styles.badge}>EMERGENCY</span>}
      </span>
    </div>
  );
}
