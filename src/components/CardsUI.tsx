import React from 'react';

export const QuestionCardBack: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <button
    type="button"
    onClick={onClick}
    style={{
      background: 'repeating-conic-gradient(from 0deg, #b89362 0deg 15deg, #d7bc94 15deg 30deg)',
    }}
    className="w-full h-full rounded-2xl border-4 border-[#3b210e] shadow-2xl p-6 flex flex-col items-center justify-center gap-5 hover:brightness-105 cursor-pointer"
  >
    <div className="bg-[#5c3a21]/92 border-4 border-[#f5e6d0] rounded-2xl px-7 py-5 shadow-xl text-center">
      <div className="text-4xl font-black tracking-wide text-[#fdf6e7] drop-shadow">Question</div>
      <div className="flex items-center justify-center gap-2 mt-3">
        {['?', '?', '?'].map((q, i) => (
          <span
            key={i}
            className="w-10 h-11 rounded-lg bg-[#f5e6d0] border-2 border-[#3b210e] text-[#3b210e] text-2xl font-black flex items-center justify-center shadow"
          >
            {q}
          </span>
        ))}
      </div>
    </div>
    <span className="px-4 py-1.5 rounded-full bg-[#3b210e] text-amber-100 text-xs font-black uppercase tracking-wider shadow animate-pulse">
      Tap to Flip Question Card
    </span>
  </button>
);

export const MysteryCardBack: React.FC<{ onClick: () => void; compact?: boolean }> = ({
  onClick,
  compact = false,
}) => {
  const letters = [
    { ch: 'M', bg: '#525252', rot: '-4deg' },
    { ch: 'Y', bg: '#737373', rot: '3deg' },
    { ch: 'S', bg: '#a3a3a3', rot: '-3deg' },
    { ch: 't', bg: '#525252', rot: '4deg' },
    { ch: 'e', bg: '#737373', rot: '-2deg' },
    { ch: 'r', bg: '#a3a3a3', rot: '3deg' },
    { ch: 'y', bg: '#525252', rot: '-3deg' },
  ];

  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        backgroundImage:
          'radial-gradient(rgba(0,0,0,0.16) 1px, transparent 1px), repeating-linear-gradient(125deg, #c7c7c7 0px, #c7c7c7 18px, #a8a8a8 18px, #a8a8a8 36px, #e5e5e5 36px, #e5e5e5 44px)',
        backgroundSize: '6px 6px, 100% 100%',
      }}
      className={`${
        compact ? 'w-full aspect-[3/4] p-3' : 'w-full h-full p-6'
      } relative rounded-2xl border-4 border-neutral-800 shadow-2xl flex flex-col items-center justify-center gap-4 overflow-hidden hover:brightness-105 cursor-pointer`}
    >
      <div
        className="absolute top-0 inset-x-0 h-3 opacity-80"
        style={{
          backgroundImage:
            'conic-gradient(#d4d4d4 90deg, #ffffff 90deg 180deg, #d4d4d4 180deg 270deg, #ffffff 270deg)',
          backgroundSize: '8px 8px',
        }}
      />
      <svg viewBox="0 0 80 80" className={compact ? 'w-12 h-12' : 'w-20 h-20'}>
        <circle cx="34" cy="34" r="22" fill="rgba(255,255,255,0.28)" stroke="#111111" strokeWidth="6" />
        <line x1="50" y1="50" x2="70" y2="70" stroke="#111111" strokeWidth="8" strokeLinecap="round" />
        <text x="34" y="43" textAnchor="middle" fill="#111111" fontSize="28" fontWeight="900" fontFamily="serif">
          ?
        </text>
      </svg>
      <div className="flex items-center justify-center gap-1">
        {letters.map((l, idx) => (
          <span
            key={idx}
            style={{ backgroundColor: l.bg, transform: `rotate(${l.rot})` }}
            className={`${
              compact ? 'w-5 h-6 text-xs' : 'w-9 h-11 text-2xl'
            } inline-flex items-center justify-center font-black text-neutral-950 border border-neutral-900 shadow-md`}
          >
            {l.ch}
          </span>
        ))}
      </div>
      {!compact && (
        <span className="mt-4 px-4 py-1.5 rounded-full bg-neutral-900 text-neutral-100 text-xs font-black uppercase tracking-wider shadow animate-pulse">
          Tap to Flip Mystery Card
        </span>
      )}
    </button>
  );
};

export const MoneyMysteryCardFront: React.FC<{
  kind: 'gain' | 'lose';
  onAction?: () => void;
  compact?: boolean;
}> = ({ kind, onAction, compact = false }) => {
  const isGain = kind === 'gain';
  return (
    <div
      style={{
        backgroundImage:
          'radial-gradient(rgba(16,64,34,0.14) 1px, transparent 1px), repeating-linear-gradient(135deg, #5d8c68 0px, #5d8c68 16px, #7ba985 16px, #7ba985 32px, #a3c9ab 32px, #a3c9ab 38px)',
        backgroundSize: '6px 6px, 100% 100%',
      }}
      className={`${
        compact ? 'p-3 rounded-xl border-4' : 'w-full h-full p-6 rounded-2xl border-4'
      } relative border-[#22452b] shadow-2xl text-center overflow-hidden flex flex-col items-center justify-between gap-3`}
    >
      <div
        className="absolute top-0 inset-x-0 h-2.5 opacity-80"
        style={{
          backgroundImage:
            'conic-gradient(#d1fae5 90deg, #ffffff 90deg 180deg, #d1fae5 180deg 270deg, #ffffff 270deg)',
          backgroundSize: '7px 7px',
        }}
      />
      <div className="pointer-events-none select-none absolute inset-0 opacity-75 text-xs">
        <span className="absolute top-4 left-4">💵</span>
        <span className="absolute top-5 right-5">🪙</span>
        <span className="absolute bottom-16 left-4">🪙</span>
        <span className="absolute bottom-20 right-4">💵</span>
      </div>
      <div className="relative z-10 mt-3">
        <div
          className={`${
            compact ? 'text-4xl' : 'text-7xl'
          } font-mono font-black tracking-tighter text-[#e6f4ea] drop-shadow-[0_4px_0_#1e3a24] leading-none`}
          style={{ WebkitTextStroke: compact ? '2px #1e3a24' : '3px #1e3a24' }}
        >
          20
        </div>
        <div
          className={`${
            compact ? 'text-xs' : 'text-lg'
          } font-mono font-black tracking-[0.25em] text-neutral-950 bg-amber-300/85 px-2.5 py-0.5 rounded inline-block mt-1 border border-neutral-900`}
        >
          PESOS
        </div>
      </div>
      <div className="relative z-10 my-1">
        {isGain ? (
          <div
            className={`${
              compact ? 'text-lg' : 'text-3xl'
            } font-mono font-black text-white drop-shadow-[0_3px_0_#14532d] leading-tight`}
          >
            <div>gain</div>
            <div className="flex items-center justify-center gap-0.5">
              <span>m</span>
              <span className="inline-block scale-110">😎</span>
              <span>ney</span>
            </div>
          </div>
        ) : (
          <div
            className={`${
              compact ? 'text-lg' : 'text-3xl'
            } font-mono font-black text-white drop-shadow-[0_3px_0_#7f1d1d] leading-tight`}
          >
            <div className="flex items-center justify-center gap-0.5">
              <span>l</span>
              <span className="inline-block scale-110">😢</span>
              <span>se</span>
            </div>
            <div>money</div>
          </div>
        )}
      </div>
      {!compact && onAction && (
        <button
          type="button"
          onClick={onAction}
          className={`relative z-10 w-full py-3 rounded-xl font-black text-sm text-white shadow-lg border-2 border-black/30 transition active:scale-95 cursor-pointer ${
            isGain ? 'bg-emerald-700 hover:bg-emerald-600' : 'bg-rose-700 hover:bg-rose-600'
          }`}
        >
          {isGain ? '+₱20 Collect from Bank' : '-₱20 Pay to Bank'}
        </button>
      )}
    </div>
  );
};

export const ConfettiBurst: React.FC<{ active: boolean }> = ({ active }) => {
  if (!active) return null;
  const colors = ['#facc15', '#ef4444', '#22c55e', '#3b82f6', '#f97316', '#ec4899'];
  return (
    <div className="fixed inset-0 pointer-events-none z-[60] overflow-hidden">
      {Array.from({ length: 42 }, (_, i) => (
        <span
          key={i}
          style={{
            left: `${(i * 2.4) % 100}%`,
            backgroundColor: colors[i % colors.length],
            animationDelay: `${(i % 7) * 0.08}s`,
            animationDuration: `${1.6 + (i % 5) * 0.25}s`,
          }}
          className="confetti-piece absolute -top-4 w-2.5 h-4 rounded-xs shadow-sm"
        />
      ))}
    </div>
  );
};
