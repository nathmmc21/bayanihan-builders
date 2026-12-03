import React from 'react';

export const CenterParchmentIllustration: React.FC = () => (
  <svg
    viewBox="0 0 400 400"
    className="absolute inset-0 w-full h-full pointer-events-none opacity-[0.17] select-none"
    preserveAspectRatio="xMidYMid slice"
  >
    <path d="M230 140 Q310 185 390 150" stroke="#4a2e1b" strokeWidth="2.5" fill="none" />
    {[250, 280, 310, 340, 370].map((x, idx) => (
      <polygon
        key={idx}
        points={`${x},${156 + (idx % 2) * 8} ${x + 18},${158 + (idx % 2) * 8} ${x + 9},${178 + (idx % 2) * 8}`}
        fill="#4a2e1b"
      />
    ))}

    <g transform="translate(88, 72) scale(0.9)">
      <path d="M10 85 Q60 105 118 82 L105 98 Q60 112 22 98 Z" fill="#4a2e1b" />
      <line x1="62" y1="86" x2="62" y2="12" stroke="#4a2e1b" strokeWidth="3.5" />
      <polygon points="64,15 115,65 64,74" fill="none" stroke="#4a2e1b" strokeWidth="3" />
      <line x1="64" y1="30" x2="88" y2="45" stroke="#4a2e1b" strokeWidth="2" />
      <line x1="64" y1="45" x2="100" y2="58" stroke="#4a2e1b" strokeWidth="2" />
      <line x1="64" y1="60" x2="108" y2="66" stroke="#4a2e1b" strokeWidth="2" />
      <path d="M0 108 Q25 98 50 108 T100 108 T145 108" stroke="#4a2e1b" strokeWidth="2.5" fill="none" />
    </g>

    <g transform="translate(230, 62) scale(0.75)">
      <rect x="18" y="34" width="115" height="44" rx="8" fill="none" stroke="#4a2e1b" strokeWidth="3.5" />
      <path d="M22 34 L36 18 H120 L132 34" fill="none" stroke="#4a2e1b" strokeWidth="3.5" />
      <circle cx="42" cy="80" r="12" fill="none" stroke="#4a2e1b" strokeWidth="4" />
      <circle cx="110" cy="80" r="12" fill="none" stroke="#4a2e1b" strokeWidth="4" />
      <rect x="44" y="42" width="22" height="16" rx="2" fill="none" stroke="#4a2e1b" strokeWidth="2.5" />
      <rect x="74" y="42" width="22" height="16" rx="2" fill="none" stroke="#4a2e1b" strokeWidth="2.5" />
      <rect x="104" y="42" width="20" height="16" rx="2" fill="none" stroke="#4a2e1b" strokeWidth="2.5" />
    </g>

    <g transform="translate(48, 195)">
      <circle cx="24" cy="24" r="10" fill="none" stroke="#4a2e1b" strokeWidth="2.5" />
      <circle cx="40" cy="24" r="10" fill="none" stroke="#4a2e1b" strokeWidth="2.5" />
      <circle cx="32" cy="12" r="10" fill="none" stroke="#4a2e1b" strokeWidth="2.5" />
      <circle cx="27" cy="36" r="10" fill="none" stroke="#4a2e1b" strokeWidth="2.5" />
      <circle cx="38" cy="36" r="10" fill="none" stroke="#4a2e1b" strokeWidth="2.5" />
      <circle cx="32" cy="24" r="5" fill="#4a2e1b" />
    </g>

    <g transform="translate(135, 255)">
      <polygon points="60,10 15,52 105,52" fill="none" stroke="#4a2e1b" strokeWidth="3.5" />
      <rect x="26" y="52" width="68" height="44" fill="none" stroke="#4a2e1b" strokeWidth="3.5" />
      <rect x="48" y="64" width="24" height="22" fill="none" stroke="#4a2e1b" strokeWidth="2.5" />
      <line x1="32" y1="96" x2="32" y2="116" stroke="#4a2e1b" strokeWidth="4" />
      <line x1="88" y1="96" x2="88" y2="116" stroke="#4a2e1b" strokeWidth="4" />
    </g>

    <circle cx="200" cy="200" r="145" fill="none" stroke="#4a2e1b" strokeWidth="1.5" strokeDasharray="6 6" />
  </svg>
);
