import { useEffect, useRef } from 'react';
import styles from './Wheel.module.css';

const ITEM_HEIGHT = 64;
const VISIBLE_ITEMS = 5;
const VISIBLE_HEIGHT = ITEM_HEIGHT * VISIBLE_ITEMS;
const SPIN_DURATION = 2200;
const EXTRA_ROTATIONS = 3;

export default function Wheel({ items, targetIndex, phase, staggerMs = 0, onSettle, label }) {
  const stripRef = useRef(null);
  const timerRef = useRef(null);

  // Compute the translateY that places targetIndex in the center slot
  function getTargetOffset(idx) {
    const center = VISIBLE_HEIGHT / 2 - ITEM_HEIGHT / 2;
    return center - idx * ITEM_HEIGHT;
  }

  useEffect(() => {
    if (!stripRef.current) return;
    if (phase === 'idle') {
      // Reset to neutral: show first item centred
      stripRef.current.style.transition = 'none';
      stripRef.current.style.transform = `translateY(${getTargetOffset(0)}px)`;
      stripRef.current.classList.remove(styles.spinning);
      return;
    }

    if (phase === 'spinning' || phase === 'rerolling') {
      const targetOffset = getTargetOffset(targetIndex);
      // Overshoot by EXTRA_ROTATIONS full cycles before landing
      const totalScrollDown = EXTRA_ROTATIONS * items.length * ITEM_HEIGHT;
      const startOffset = targetOffset + totalScrollDown;

      // Snap to start position instantly
      stripRef.current.style.transition = 'none';
      stripRef.current.style.transform = `translateY(${startOffset}px)`;

      // Force reflow so the transition reset takes effect
      void stripRef.current.offsetHeight;

      timerRef.current = setTimeout(() => {
        stripRef.current.style.transition = `transform ${SPIN_DURATION}ms cubic-bezier(0.17, 0.67, 0.2, 1.0)`;
        stripRef.current.style.transform = `translateY(${targetOffset}px)`;

        timerRef.current = setTimeout(() => {
          stripRef.current.style.transition = 'none';
          onSettle?.();
        }, SPIN_DURATION);
      }, staggerMs);
    }

    if (phase === 'settled') {
      const targetOffset = getTargetOffset(targetIndex);
      stripRef.current.style.transition = 'none';
      stripRef.current.style.transform = `translateY(${targetOffset}px)`;
    }

    return () => clearTimeout(timerRef.current);
  }, [phase, targetIndex, staggerMs]); // eslint-disable-line react-hooks/exhaustive-deps

  // Items are tripled so the pre-spin "start" position always has items visible
  const tripled = [...items, ...items, ...items];
  const settledItem = phase === 'settled' || phase === 'rerolling' ? items[targetIndex] : null;

  return (
    <div className={styles.wheel}>
      {label && <div className={styles.label}>{label}</div>}
      <div className={styles.viewport} style={{ height: VISIBLE_HEIGHT }}>
        <div className={styles.highlightBar} style={{ top: ITEM_HEIGHT * 2, height: ITEM_HEIGHT }} />
        <ul ref={stripRef} className={styles.strip}>
          {tripled.map((item, i) => {
            const isCenter = phase === 'settled' && i % items.length === targetIndex % items.length;
            return (
              <li
                key={i}
                className={`${styles.item} ${isCenter ? styles.active : ''}`}
                style={{ height: ITEM_HEIGHT }}
              >
                {item}
              </li>
            );
          })}
        </ul>
        <div className={styles.fadeTop} />
        <div className={styles.fadeBottom} />
      </div>
      {settledItem && (
        <div className={styles.result}>{settledItem}</div>
      )}
    </div>
  );
}
