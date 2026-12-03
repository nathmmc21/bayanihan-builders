import type { CSSProperties } from 'react';

export type DiceThrowPhase = 'throwing' | 'result' | 'fading';

const DICE_FACES = {
  front: { value: 1, transform: 'translateZ(var(--dice-half-size))' },
  back: { value: 6, transform: 'rotateY(180deg) translateZ(var(--dice-half-size))' },
  right: { value: 3, transform: 'rotateY(90deg) translateZ(var(--dice-half-size))' },
  left: { value: 4, transform: 'rotateY(-90deg) translateZ(var(--dice-half-size))' },
  top: { value: 2, transform: 'rotateX(90deg) translateZ(var(--dice-half-size))' },
  bottom: { value: 5, transform: 'rotateX(-90deg) translateZ(var(--dice-half-size))' },
} as const;

const LANDING_ROTATION: Record<number, [number, number]> = {
  1: [0, 0],
  2: [-90, 0],
  3: [0, -90],
  4: [0, 90],
  5: [90, 0],
  6: [0, 180],
};

function Pips({ value }: { value: number }) {
  const visible = new Set(([[], [5], [1, 9], [1, 5, 9], [1, 3, 7, 9], [1, 3, 5, 7, 9], [1, 3, 4, 6, 7, 9]][value]));
  return (
    <span className="dice-face-pips" aria-hidden="true">
      {Array.from({ length: 9 }, (_, index) => (
        <i className={visible.has(index + 1) ? 'is-visible' : ''} key={index} />
      ))}
    </span>
  );
}

export function DiceThrowOverlay({ value, phase, durationMs }: { value: number; phase: DiceThrowPhase; durationMs: number }) {
  const [rotateX, rotateY] = LANDING_ROTATION[value] ?? LANDING_ROTATION[1];
  const timingStyle = {
    '--dice-flight-duration': durationMs + 'ms',
    '--dice-half-size': 'clamp(38px, 5.5vw, 52px)',
    '--puff-first-delay': Math.round(durationMs * 0.52) + 'ms',
    '--puff-second-delay': Math.round(durationMs * 0.68) + 'ms',
  } as CSSProperties;

  return (
    <div className={'dice-throw-overlay is-' + phase} style={timingStyle} aria-live="polite" aria-atomic="true">
      <div className="dice-flight">
        <span className="dice-flight-shadow" />
        <div className="dice-cube" style={{ '--land-rotate-x': rotateX + 'deg', '--land-rotate-y': rotateY + 'deg' } as CSSProperties}>
          {Object.entries(DICE_FACES).map(([face, data]) => (
            <span className={'dice-cube-face dice-face-' + face} key={face} style={{ transform: data.transform }}>
              <Pips value={data.value} />
            </span>
          ))}
        </div>
      </div>
      <div className="dice-impact-puff puff-first" aria-hidden="true">
        {Array.from({ length: 9 }, (_, index) => <i key={index} style={{ '--dust-angle': index * 40 + 'deg' } as CSSProperties} />)}
      </div>
      <div className="dice-impact-puff puff-second" aria-hidden="true">
        {Array.from({ length: 7 }, (_, index) => <i key={index} style={{ '--dust-angle': index * 51 + 'deg' } as CSSProperties} />)}
      </div>
      {phase !== 'throwing' && (
        value === 6
          ? <div className="dice-six-burst" aria-label="Six!">
              {Array.from({ length: 12 }, (_, index) => <i key={index} style={{ '--burst-angle': index * 30 + 'deg' } as CSSProperties} />)}
              <strong>+6!</strong>
            </div>
          : <div className="dice-result-badge" aria-label={'Plus ' + value}>{'+' + value + '!'}</div>
      )}
    </div>
  );
}
