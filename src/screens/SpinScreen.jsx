import { useState, useEffect } from 'react';
import Wheel from '../components/Wheel/Wheel';
import RerollTokens from '../components/RerollTokens/RerollTokens';
import { AVAILABLE_YEARS, squadsByYear } from '../data/squads';
import { ROUNDS } from '../config';
import styles from './SpinScreen.module.css';

export default function SpinScreen({ state, actions }) {
  const { round, rerollsLeft, wheelState } = state;
  const { phase, yearIdx, countryIdx, squad } = wheelState;

  const yearItems = AVAILABLE_YEARS.map(String);
  const countryItems = yearIdx != null
    ? squadsByYear[AVAILABLE_YEARS[yearIdx]].map(s => s.country)
    : ['—'];

  const isSpinning = phase === 'spinning';
  const isRerolling = phase === 'rerolling';
  const isAnimating = isSpinning || isRerolling;
  const isSettled = phase === 'settled';

  function handleCountrySettle() {
    if (phase === 'rerolling') {
      actions.rerollSettle();
    } else {
      actions.spinSettle();
    }
  }

  return (
    <div className={styles.screen}>
      <div className={styles.header}>
        <div className={styles.roundBadge}>Round {round} / {ROUNDS}</div>
        <RerollTokens remaining={rerollsLeft} />
      </div>

      <div className={styles.title}>RETRO DRAW</div>
      <div className={styles.sub}>Spin to reveal your squad</div>

      <div className={styles.wheels}>
        <Wheel
          label="Year"
          items={yearItems}
          targetIndex={yearIdx ?? 0}
          phase={isRerolling ? 'settled' : phase}
          onSettle={undefined}
          staggerMs={0}
        />
        <div className={styles.wheelDivider}>→</div>
        <Wheel
          label="Country"
          items={countryItems}
          targetIndex={countryIdx ?? 0}
          phase={isRerolling ? 'spinning' : phase}
          onSettle={handleCountrySettle}
          staggerMs={isSpinning ? 1000 : 0}
        />
      </div>

      <div className={styles.actions}>
        <button
          className={`${styles.btn} ${styles.btnPrimary}`}
          onClick={actions.spinStart}
          disabled={phase !== 'idle'}
        >
          {phase === 'idle' ? 'SPIN' : isAnimating ? 'SPINNING…' : 'SPUN'}
        </button>

        <button
          className={`${styles.btn} ${styles.btnSecondary}`}
          onClick={actions.doReroll}
          disabled={!isSettled || rerollsLeft <= 0}
          aria-label="Reroll country"
        >
          ↺ Reroll Country ({rerollsLeft} left)
        </button>

        <button
          className={`${styles.btn} ${styles.btnCta}`}
          onClick={actions.goToBuild}
          disabled={!isSettled}
        >
          PICK FROM THIS SQUAD →
        </button>
      </div>

      {isSettled && squad && (
        <div className={styles.squadPreview}>
          <span className={styles.squadFlag}>{squad.country}</span>
          <span className={styles.squadYear}>{squad.year}</span>
          <span className={styles.squadCount}>{squad.players.length} players</span>
        </div>
      )}
    </div>
  );
}
