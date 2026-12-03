import React from 'react';
import { VillagePartId } from '../types/game';

interface ClayPartIconProps {
  partId: VillagePartId;
  className?: string;
}

export const ClayPartIcon: React.FC<ClayPartIconProps> = ({ partId, className = 'w-10 h-10' }) => {
  switch (partId) {
    case 'lot':
      return (
        <svg viewBox="0 0 64 64" className={className}>
          <ellipse cx="32" cy="54" rx="25" ry="5" fill="rgba(0,0,0,0.22)" />
          <rect x="6" y="20" width="52" height="30" rx="9" fill="#8b5a2b" />
          <rect x="6" y="13" width="52" height="29" rx="9" fill="#52b85f" />
          <path d="M12 19 Q26 24 20 39 Q12 37 12 19 Z" fill="#4da6e8" />
          <ellipse cx="17" cy="27" rx="3" ry="1.8" fill="#a8dcff" opacity="0.7" />
          <circle cx="44" cy="22" r="4" fill="#7ce089" />
          <circle cx="49" cy="31" r="3" fill="#facc36" />
          <rect x="33" y="29" width="12" height="6" rx="2" fill="#9c6634" />
        </svg>
      );
    case 'house':
      return (
        <svg viewBox="0 0 64 64" className={className}>
          <ellipse cx="32" cy="56" rx="20" ry="5" fill="rgba(0,0,0,0.22)" />
          <rect x="16" y="30" width="32" height="24" rx="9" fill="#fff8ee" stroke="#dfd0bd" strokeWidth="2" />
          <path d="M8 35 C8 12, 56 12, 56 35 C56 38, 8 38, 8 35 Z" fill="#e04338" />
          <path d="M16 20 Q28 14 40 18" stroke="#ff7e75" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.65" />
          <circle cx="22" cy="26" r="4.5" fill="#ffffff" />
          <circle cx="41" cy="24" r="5" fill="#ffffff" />
          <circle cx="32" cy="17" r="3.2" fill="#ffffff" />
          <path d="M26 54 V40 C26 36 38 36 38 40 V54 Z" fill="#7c4a26" />
          <circle cx="35" cy="46" r="1.5" fill="#facc36" />
          <circle cx="43" cy="43" r="4.2" fill="#9bd8f5" stroke="#7c4a26" strokeWidth="2" />
        </svg>
      );
    case 'tree':
      return (
        <svg viewBox="0 0 64 64" className={className}>
          <ellipse cx="32" cy="56" rx="16" ry="4.5" fill="rgba(0,0,0,0.22)" />
          <rect x="25" y="32" width="14" height="23" rx="5" fill="#7c4a26" />
          <path d="M28 36 V52" stroke="#996138" strokeWidth="2" strokeLinecap="round" />
          <circle cx="20" cy="28" r="12" fill="#267d3d" />
          <circle cx="44" cy="28" r="12" fill="#3da355" />
          <circle cx="32" cy="17" r="14" fill="#4ec268" />
          <circle cx="40" cy="19" r="9" fill="#73d455" />
          <ellipse cx="27" cy="12" rx="5" ry="2.5" fill="#a8f5b8" opacity="0.6" transform="rotate(-18 27 12)" />
        </svg>
      );
    case 'water_pump':
      return (
        <svg viewBox="0 0 64 64" className={className}>
          <ellipse cx="32" cy="44" rx="26" ry="15" fill="#3a92d6" />
          <ellipse cx="32" cy="41" rx="24" ry="13.5" fill="#52b2f7" stroke="#9cd8ff" strokeWidth="2" />
          <circle cx="19" cy="45" r="6.5" fill="#4ead5b" />
          <circle cx="19" cy="43" r="3.2" fill="#ff85b3" />
          <circle cx="19" cy="42.5" r="1.4" fill="#fde047" />
          <ellipse cx="40" cy="36" rx="9" ry="6.5" fill="#ffffff" />
          <circle cx="45" cy="28" r="5.5" fill="#ffffff" />
          <polygon points="50,27 56,29.5 50,31.5" fill="#f97316" />
          <circle cx="46.5" cy="27" r="1.3" fill="#111" />
          <circle cx="29" cy="34" r="3.6" fill="#facc15" />
          <circle cx="30" cy="33.2" r="0.8" fill="#111" />
        </svg>
      );
    case 'farm_land':
      return (
        <svg viewBox="0 0 64 64" className={className}>
          <ellipse cx="32" cy="54" rx="25" ry="5" fill="rgba(0,0,0,0.22)" />
          <rect x="6" y="25" width="52" height="27" rx="8" fill="#7c4a26" stroke="#593216" strokeWidth="2" />
          <path d="M15 31 L22 31 L18.5 47 Z" fill="#f97316" />
          <circle cx="18.5" cy="28" r="3.5" fill="#4ead5b" />
          <ellipse cx="31" cy="39" rx="5.5" ry="8.5" fill="#7e22ce" />
          <circle cx="31" cy="29" r="3.2" fill="#4ead5b" />
          <circle cx="45" cy="39" r="8.5" fill="#fb923c" />
          <ellipse cx="45" cy="39" rx="4.5" ry="8.5" fill="#f97316" />
          <rect x="43.5" y="28" width="3" height="5" rx="1.2" fill="#3da355" />
        </svg>
      );
    case 'people':
      return (
        <svg viewBox="0 0 64 64" className={className}>
          <ellipse cx="32" cy="55" rx="21" ry="4.5" fill="rgba(0,0,0,0.22)" />
          <path d="M11 50 C11 35, 31 35, 31 50 Z" fill="#e0473c" />
          <circle cx="21" cy="23" r="9" fill="#fad2b4" />
          <path d="M12 22 C12 12, 30 12, 30 22 C26 17, 16 17, 12 22 Z" fill="#2c1a0e" />
          <circle cx="18" cy="23" r="1.4" fill="#222" />
          <circle cx="24" cy="23" r="1.4" fill="#222" />
          <path d="M19 27 Q21 29 23 27" stroke="#7c2d12" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <path d="M33 50 C33 35, 53 35, 53 50 Z" fill="#2563eb" />
          <circle cx="43" cy="24" r="9" fill="#fad2b4" />
          <path d="M34 22 C34 13, 52 13, 52 22 C48 18, 38 18, 34 22 Z" fill="#2c1a0e" />
          <circle cx="40" cy="24" r="1.4" fill="#222" />
          <circle cx="46" cy="24" r="1.4" fill="#222" />
          <path d="M41 28 Q43 30 45 28" stroke="#7c2d12" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'farm_animals':
      return (
        <svg viewBox="0 0 64 64" className={className}>
          <ellipse cx="32" cy="54" rx="24" ry="5" fill="rgba(0,0,0,0.2)" />
          <rect x="8" y="16" width="48" height="4" rx="2" fill="#f8fafc" />
          <rect x="13" y="12" width="4" height="14" rx="2" fill="#f8fafc" />
          <rect x="30" y="12" width="4" height="14" rx="2" fill="#f8fafc" />
          <rect x="47" y="12" width="4" height="14" rx="2" fill="#f8fafc" />
          <rect x="9" y="26" width="25" height="19" rx="8" fill="#ffffff" stroke="#d1d5db" strokeWidth="1.5" />
          <circle cx="17" cy="34" r="4.2" fill="#1f2937" />
          <circle cx="27" cy="38" r="3" fill="#1f2937" />
          <circle cx="12" cy="29" r="5.5" fill="#ffffff" />
          <circle cx="11" cy="28" r="1.3" fill="#111" />
          <ellipse cx="44" cy="40" rx="11.5" ry="8.5" fill="#fda4af" />
          <circle cx="51" cy="39" r="4.2" fill="#fb7185" />
          <circle cx="46" cy="36" r="1.3" fill="#111" />
          <circle cx="50" cy="39" r="0.9" fill="#9f1239" />
          <circle cx="52.5" cy="39" r="0.9" fill="#9f1239" />
        </svg>
      );
    case 'plants':
    default:
      return (
        <svg viewBox="0 0 64 64" className={className}>
          <ellipse cx="32" cy="56" rx="15" ry="4" fill="rgba(0,0,0,0.2)" />
          <rect x="30" y="34" width="4.5" height="20" rx="2" fill="#3da355" />
          <ellipse cx="23" cy="44" rx="7" ry="4" fill="#4ec268" transform="rotate(-25 23 44)" />
          <ellipse cx="41" cy="44" rx="7" ry="4" fill="#4ec268" transform="rotate(25 41 44)" />
          <circle cx="32" cy="23" r="14" fill="#facc15" />
          <circle cx="32" cy="23" r="7" fill="#6d472c" />
          <rect x="44" y="45" width="6" height="8" rx="2" fill="#fff7ed" />
          <path d="M40 46 C40 38, 54 38, 54 46 Z" fill="#ef4444" />
          <circle cx="45" cy="43" r="1.3" fill="#fff" />
          <circle cx="49" cy="42" r="1.2" fill="#fff" />
        </svg>
      );
  }
};
