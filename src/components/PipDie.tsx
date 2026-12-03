import React, { useEffect, useState } from 'react';

interface PipDieProps {
  value?: number;
  rolling?: boolean;
  size?: 'sm' | 'md';
}

export const PipDie: React.FC<PipDieProps> = ({ value = 6, rolling = false, size = 'md' }) => {
  const [rollingValue, setRollingValue] = useState(value);
  const pipMap: Record<number, number[]> = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8],
  };

  useEffect(() => {
    if (!rolling) {
      setRollingValue(value);
      return;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const changes = reducedMotion ? 7 : 10;
    const firstDelay = reducedMotion ? 70 : 65;
    const delayStep = reducedMotion ? 25 : 20;
    let change = 0;
    let timer = 0;
    const cycleFace = () => {
      if (change >= changes) return;
      setRollingValue(1 + Math.floor(Math.random() * 6));
      change += 1;
      timer = window.setTimeout(cycleFace, firstDelay + change * delayStep);
    };

    cycleFace();
    return () => window.clearTimeout(timer);
  }, [rolling, value]);

  const faceValue = rolling ? rollingValue : value;
  const active = pipMap[faceValue] || pipMap[6];
  const dims = size === 'sm' ? 'w-9 h-9 p-1.5 rounded-lg' : 'w-12 h-12 p-2 rounded-xl';
  const pipSize = size === 'sm' ? 'w-1.5 h-1.5' : 'w-2 h-2';

  return (
    <div
      className={`${dims} bg-gradient-to-br from-[#fffdf7] via-[#f7ecda] to-[#dcc6a3] border-2 border-[#5c3a21] shadow-[0_4px_0_#3b210e,inset_0_2px_3px_rgba(255,255,255,0.9)] grid grid-cols-3 grid-rows-3 place-items-center shrink-0 transition-transform ${
        rolling ? 'animate-dice-tumble' : ''
      }`}
    >
      {Array.from({ length: 9 }, (_, i) => (
        <span
          key={i}
          className={`${pipSize} rounded-full transition-all ${
            active.includes(i)
              ? faceValue === 1 || faceValue === 6
                ? 'bg-[#c92a2a] shadow-inner'
                : 'bg-[#2c1a0e] shadow-inner'
              : 'bg-transparent'
          }`}
        />
      ))}
    </div>
  );
};
