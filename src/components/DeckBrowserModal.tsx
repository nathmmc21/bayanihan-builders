import React, { useState } from 'react';
import { BookOpen, Search } from 'lucide-react';
import { BANKNOTE_SPECS } from '../data/banknotes';
import { QUESTION_DECK, TRIVIA_CARDS } from '../data/cards';
import { Banknote } from './Banknote';
import { MysteryCardBack } from './CardsUI';

export type DeckBrowserTab = 'questions' | 'trivia' | 'banknotes';

interface DeckBrowserModalProps {
  initialTab: DeckBrowserTab;
  onClose: () => void;
}

export const DeckBrowserModal: React.FC<DeckBrowserModalProps> = ({ initialTab, onClose }) => {
  const [tab, setTab] = useState<DeckBrowserTab>(initialTab);
  const [diffFilter, setDiffFilter] = useState<'All' | 'Easy' | 'Average' | 'Difficult'>('All');
  const [search, setSearch] = useState('');

  return (
    <div className="game-deck-overlay fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div className="game-deck-panel bg-[#3d2414] text-amber-50 max-w-4xl w-full max-h-[88vh] rounded-2xl border-4 border-[#8c5a37] shadow-2xl flex flex-col overflow-hidden">
        <div className="p-4 border-b border-[#6e4427] flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-black text-amber-100 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-amber-400" />
              Official Bayanihan Builders Decks &amp; Bank
            </h3>
            <p className="text-xs text-amber-200/75">
              {QUESTION_DECK.length} Questions • {TRIVIA_CARDS.length} Trivia ({QUESTION_DECK.length + TRIVIA_CARDS.length} Cards) • 6 Official Play Money Bills
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-lg bg-[#5c3a21] hover:bg-[#6e4427] text-xs font-bold cursor-pointer"
          >
            Close
          </button>
        </div>

        <div className="px-4 py-2.5 bg-[#2c1a0e] border-b border-[#6e4427] flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'questions', label: `Questions (${QUESTION_DECK.length})` },
                { id: 'trivia', label: `Mystery: Trivia (${TRIVIA_CARDS.length})` },
                { id: 'banknotes', label: 'Play Money (6)' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-black transition cursor-pointer ${
                  tab === t.id
                    ? 'bg-amber-500 text-[#26160c]'
                    : 'bg-[#3d2414] text-amber-200/75 hover:bg-[#4a2e1b]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {(tab === 'questions' || tab === 'trivia') && (
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-amber-300/70 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search Filipino culture..."
                  className="pl-8 pr-3 py-1 rounded-lg bg-[#3d2414] border border-[#6e4427] text-xs text-amber-50 w-44"
                />
              </div>
              {tab === 'questions' && (
                <div className="flex gap-1">
                  {(['All', 'Easy', 'Average', 'Difficult'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setDiffFilter(lvl)}
                      className={`px-2 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                        diffFilter === lvl
                          ? 'bg-amber-400 text-[#2c1a0e]'
                          : 'bg-[#3d2414] text-amber-200/70'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="p-4 overflow-y-auto">
          {tab === 'questions' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {QUESTION_DECK.filter(
                (c) =>
                  (diffFilter === 'All' || c.difficulty === diffFilter) &&
                  (c.question.toLowerCase().includes(search.toLowerCase()) ||
                    c.answer.toLowerCase().includes(search.toLowerCase()))
              ).map((card, idx) => (
                <div
                  key={card.id}
                  style={{
                    background:
                      'repeating-conic-gradient(from 0deg, #c6a579 0deg 15deg, #dfc7a7 15deg 30deg)',
                  }}
                  className="rounded-xl border-4 border-[#5c3a21] p-3 text-[#2c1a0e] flex flex-col justify-between gap-2 shadow"
                >
                  <div className="flex items-center justify-between text-[10px] font-black">
                    <span>#{idx + 1}</span>
                    <span className="px-2 py-0.5 rounded-full bg-[#5c3a21] text-amber-200">
                      {card.difficulty}! • +₱{card.reward}
                    </span>
                  </div>
                  <p className="bg-[#f5e6d0]/90 rounded-lg p-2 text-xs font-bold leading-snug border border-[#5c3a21]/40">
                    {card.question}
                  </p>
                  <div className="space-y-1">
                    {card.options.map((opt) => (
                      <div
                        key={opt}
                        className={`text-center py-1 px-2 rounded-full text-[11px] font-bold border ${
                          opt === card.answer
                            ? 'bg-[#5c3a21] text-amber-200 border-amber-300'
                            : 'bg-[#8f6f4c]/85 text-[#fdf6e7] border-[#3b210e]'
                        }`}
                      >
                        {opt} {opt === card.answer ? '✓' : ''}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'trivia' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {TRIVIA_CARDS.filter(
                (c) =>
                  c.category.toLowerCase().includes(search.toLowerCase()) ||
                  c.region.toLowerCase().includes(search.toLowerCase()) ||
                  c.question.toLowerCase().includes(search.toLowerCase()) ||
                  c.explanation.toLowerCase().includes(search.toLowerCase())
              ).map((card, idx) => (
                <div
                  key={card.id}
                  style={{
                    backgroundImage:
                      'radial-gradient(rgba(0,0,0,0.14) 1px, transparent 1px), linear-gradient(135deg, #d4d4d4 0%, #9ca3af 55%, #737373 100%)',
                    backgroundSize: '7px 7px, 100% 100%',
                  }}
                  className="rounded-xl border-4 border-neutral-800 p-3 flex flex-col justify-between gap-2 shadow"
                >
                  <div className="flex items-center justify-between text-[10px] font-black tracking-widest text-white drop-shadow uppercase">
                    <span>{card.category}</span><span>{card.region}</span>
                  </div>
                  <div className="bg-white text-neutral-900 rounded-xl border-2 border-neutral-900 p-2.5 text-xs font-bold leading-snug">
                    {card.question}
                  </div>
                  <div className="space-y-1">
                    {card.choices.map((choice) => (
                      <div key={choice} className="text-center py-1 px-2 rounded-full text-[11px] font-bold border bg-[#8f6f4c]/85 text-[#fdf6e7] border-[#3b210e]">
                        {choice}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'banknotes' && (
            <div className="space-y-4">
              <div className="bg-[#2c1a0e] border border-[#6e4427] rounded-xl p-3 text-xs text-amber-200 flex flex-wrap items-center justify-between gap-2">
                <span>
                  <strong>Official Play Money Supply:</strong> 6 denominations × 25 bills ={' '}
                  <strong>150 total bills</strong>
                </span>
                <span className="px-2.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-amber-200 font-black">
                  Total Bank Value: ₱22,000
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {[...BANKNOTE_SPECS].reverse().map((spec) => (
                  <div
                    key={spec.value}
                    className="bg-[#2c1a0e] border-2 border-[#6e4427] rounded-xl p-4 flex flex-col items-center gap-2.5 shadow"
                  >
                    <Banknote value={spec.value} size="lg" />
                    <div className="text-center">
                      <div className="text-sm font-black text-amber-100">{spec.label} Banknote</div>
                      <div className="text-[11px] text-amber-200/70">
                        25 bills/sheet • Subtotal ₱{(spec.value * 25).toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
