import React from 'react';
import { BANKNOTE_MAP } from '../data/banknotes';

interface BanknoteProps {
  value: number;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

export const Banknote: React.FC<BanknoteProps> = ({ value, size = 'md', className = '' }) => {
  const spec = BANKNOTE_MAP[value] || BANKNOTE_MAP[20];
  const dims =
    size === 'xs'
      ? 'w-11 h-6'
      : size === 'sm'
      ? 'w-14 h-8'
      : size === 'lg'
      ? 'w-32 h-18'
      : 'w-20 h-11';

  return (
    <svg
      viewBox="0 0 120 68"
      className={`${dims} inline-block shrink-0 select-none drop-shadow-sm ${className}`}
      aria-label={`${spec.label} Bayanihan Banknote`}
    >
      <defs>
        <clipPath id={`bill-clip-${value}-${size}`}>
          <rect x="3" y="3" width="114" height="62" rx="5" />
        </clipPath>
      </defs>
      <rect x="3" y="3" width="114" height="62" rx="5" fill={spec.body} stroke="#111111" strokeWidth="4.5" />
      <g clipPath={`url(#bill-clip-${value}-${size})`}>
        <circle cx="3" cy="3" r="15" fill={spec.corners} stroke="#111111" strokeWidth="3.5" />
        <circle cx="117" cy="3" r="15" fill={spec.corners} stroke="#111111" strokeWidth="3.5" />
        <circle cx="3" cy="65" r="15" fill={spec.corners} stroke="#111111" strokeWidth="3.5" />
        <circle cx="117" cy="65" r="15" fill={spec.corners} stroke="#111111" strokeWidth="3.5" />
      </g>
      <circle cx="60" cy="34" r="22" fill={spec.circle} stroke="#111111" strokeWidth="3.5" />
      <text
        x="60"
        y="40"
        textAnchor="middle"
        fill="#111111"
        fontFamily="monospace"
        fontWeight="900"
        fontSize={value >= 100 ? '18' : '21'}
        letterSpacing="-0.5"
      >
        {value}
      </text>
    </svg>
  );
};
