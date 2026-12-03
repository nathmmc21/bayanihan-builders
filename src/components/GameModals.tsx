import React from 'react';
import { Bot, Copy, HelpCircle, Play, Users, X } from 'lucide-react';
import { VILLAGE_PARTS } from '../data/villageParts';
import { GameState } from '../types/game';

interface LobbyModalProps {
  p1Input: string;
  p2Input: string;
  joinCodeInput: string;
  lobbyError: string | null;
  cloudReady: boolean;
  onP1Change: (val: string) => void;
  onP2Change: (val: string) => void;
  onJoinCodeChange: (val: string) => void;
  onStartNewGame: (opts: { vsBot: boolean; withRoom: boolean }) => void;
  onJoinRoom: () => void;
  onClose: () => void;
}

export const LobbyModal: React.FC<LobbyModalProps> = ({
  p1Input,
  p2Input,
  joinCodeInput,
  lobbyError,
  cloudReady,
  onP1Change,
  onP2Change,
  onJoinCodeChange,
  onStartNewGame,
  onJoinRoom,
  onClose,
}) => (
  <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
    <div className="bg-[#3d2414] border-4 border-[#8c5a37] rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-black text-amber-100 flex items-center gap-2">
          <Users className="w-5 h-5 text-emerald-400" />
          Game Mode &amp; Multiplayer Room
        </h3>
        <button type="button" onClick={onClose} className="p-1.5 rounded-lg bg-[#2c1a0e] text-amber-200 cursor-pointer">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-2.5">
        <div>
          <label className="block text-xs font-bold text-amber-200 mb-1">Builder 1 Name</label>
          <input
            value={p1Input}
            onChange={(e) => onP1Change(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#2c1a0e] border border-[#6e4427] text-sm text-amber-50"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-amber-200 mb-1">Builder 2 Name (2-Player mode)</label>
          <input
            value={p2Input}
            onChange={(e) => onP2Change(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#2c1a0e] border border-[#6e4427] text-sm text-amber-50"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onStartNewGame({ vsBot: true, withRoom: false })}
          className="py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer shadow"
        >
          <Bot className="w-4 h-4" /> Solo vs. Kapwa Bot
        </button>
        <button
          type="button"
          onClick={() => onStartNewGame({ vsBot: false, withRoom: false })}
          className="py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer shadow"
        >
          <Play className="w-4 h-4" /> 2P Pass &amp; Play
        </button>
      </div>

      <div className="border-t border-[#6e4427] pt-3 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black text-amber-200">Play With Friends (Room Sync)</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-900/80 text-emerald-200 font-bold">
            {cloudReady ? 'Firebase Cloud Ready' : 'Same-Browser Sync'}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onStartNewGame({ vsBot: false, withRoom: true })}
          className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#26160c] text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Copy className="w-3.5 h-3.5" /> Create Shareable Room
        </button>
        <div className="flex gap-2">
          <input
            value={joinCodeInput}
            onChange={(e) => onJoinCodeChange(e.target.value.toUpperCase())}
            placeholder="ENTER ROOM CODE"
            className="flex-1 px-3 py-2 rounded-xl bg-[#2c1a0e] border border-[#6e4427] text-xs font-mono uppercase text-amber-50"
          />
          <button
            type="button"
            onClick={onJoinRoom}
            className="px-4 py-2 rounded-xl bg-[#6e4427] hover:bg-[#82512f] text-xs font-black cursor-pointer"
          >
            Join
          </button>
        </div>
        {lobbyError && <p className="text-xs text-rose-300 font-bold">{lobbyError}</p>}
      </div>
    </div>
  </div>
);

export const RulesModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <div className="game-rules-overlay">
    <section className="game-rules-panel" role="dialog" aria-modal="true" aria-labelledby="rules-title">
      <div className="rules-header">
        <div className="rules-title-wrap">
          <span className="rules-icon"><HelpCircle aria-hidden="true" /></span>
          <div>
            <span className="rules-eyebrow">A quick guide</span>
            <h3 id="rules-title">How to Play Bayanihan Builders</h3>
          </div>
        </div>
        <button type="button" onClick={onClose} className="rules-close" aria-label="Close how to play">
          <X aria-hidden="true" />
        </button>
      </div>

      <div className="rules-content">
        <div className="rules-goal">
          <div className="rules-section-title"><span aria-hidden="true">🎯</span> Main Goal</div>
          <p>
            Build a harmonious Filipino village! All builders start at <strong>GO</strong> with{' '}
            <strong>₱0</strong>. The first builder to complete all <strong>8 Village Parts</strong> wins. If multiple
            builders finish in the same round, the one with <strong>more remaining money</strong> wins!
          </p>
        </div>

        <div className="rules-section">
          <div className="rules-section-title"><span aria-hidden="true">🎲</span> Board Spaces</div>
          <ul className="rules-space-list">
            <li><strong>Traditional Games (₱20 / ₱50 / ₱100):</strong> Collect money automatically!</li>
            <li><strong>Question (?):</strong> Easy ₱20 • Average ₱50 • Difficult ₱100. Pick from the Question pile in the board center.</li>
            <li><strong>Mystery (🔍):</strong> Pick from its center pile for cultural trivia or a ±₱20 Money card.</li>
            <li><strong>Bayanihan Benefits (⭐):</strong> Pick ANY 1 Village Part for FREE!</li>
            <li><strong>Your Home / GO:</strong> Safe spaces that unlock <strong>BUILD HERE</strong>.</li>
            <li><strong>Jackpot (💰):</strong> Instant +₱500 from the Bank!</li>
          </ul>
        </div>

        <div className="rules-section">
          <div className="rules-section-title"><span aria-hidden="true">🏘️</span> Village Parts Price List</div>
          <div className="rules-price-list">
            {VILLAGE_PARTS.map((p) => (
              <div key={p.id} className="rules-price-row">
                <span className="font-bold">{p.name}</span>
                <span>₱{p.cost}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  </div>
);
export const SettingsModal: React.FC<{
  game: GameState;
  onToggleBankerMode: () => void;
  onToggleBuildAnyTurn: () => void;
  onClose: () => void;
}> = ({ game, onToggleBankerMode, onToggleBuildAnyTurn, onClose }) => (
  <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
    <div className="bg-[#3d2414] border-4 border-[#8c5a37] rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-black text-amber-100">Banker Settings</h3>
        <button type="button" onClick={onClose} className="p-1.5 rounded-lg bg-[#2c1a0e] text-amber-200 cursor-pointer">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-3 text-xs">
        <div className="flex items-center justify-between bg-[#2c1a0e] p-3 rounded-xl border border-[#6e4427]">
          <div>
            <div className="font-black text-amber-100">Banker Verification Mode</div>
            <div className="text-amber-200/70">Human Banker approves Question payouts (3P mode)</div>
          </div>
          <button
            type="button"
            onClick={onToggleBankerMode}
            className="px-3 py-1.5 rounded-lg bg-amber-500 text-[#26160c] font-black cursor-pointer"
          >
            {game.bankerMode === 'auto' ? 'Auto' : 'Human'}
          </button>
        </div>

        <div className="flex items-center justify-between bg-[#2c1a0e] p-3 rounded-xl border border-[#6e4427]">
          <div>
            <div className="font-black text-amber-100">Allow Buying Parts Any Turn</div>
            <div className="text-amber-200/70">Off: paid builds only at GO or Your Home. Bayanihan still grants its free part.</div>
          </div>
          <button
            type="button"
            onClick={onToggleBuildAnyTurn}
            className={`px-3 py-1.5 rounded-lg font-black cursor-pointer ${
              game.allowBuildAnyTurn ? 'bg-emerald-600 text-white' : 'bg-[#5c3a21] text-amber-200'
            }`}
          >
            {game.allowBuildAnyTurn ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>
    </div>
  </div>
);
