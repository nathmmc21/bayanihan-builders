import { useEffect, useRef, useState } from 'react';
import { GameScreen } from './components/GameScreen';
import { loadSavedGame } from './engine/savedGame';
import { sfx } from './engine/soundEngine';
import type { OnlineRoomSession } from './services/firebase';

type TokenId = 'carabao' | 'bangka' | 'parol' | 'sampaguita' | 'tarsier' | 'bahay';
type Builder = { name: string; token: TokenId };
type Screen = 'home' | 'setup' | 'game';

const TOKEN_OPTIONS: { id: TokenId; label: string }[] = [
  { id: 'carabao', label: 'Carabao' },
  { id: 'bangka', label: 'Bangka' },
  { id: 'parol', label: 'Parol' },
  { id: 'sampaguita', label: 'Sampaguita' },
  { id: 'tarsier', label: 'Tarsier' },
  { id: 'bahay', label: 'Bahay Kubo' },
];

function onlineBuilderConfigs(session: OnlineRoomSession): Builder[] {
  const usedTokens = new Set<TokenId>();
  return Array.from({ length: session.playerLimit }, (_, index) => {
    const participant = session.players[index];
    const configuredToken = participant && TOKEN_OPTIONS.some((option) => option.id === participant.token)
      ? participant.token as TokenId
      : undefined;
    const token = configuredToken && !usedTokens.has(configuredToken)
      ? configuredToken
      : TOKEN_OPTIONS.find((option) => !usedTokens.has(option.id))?.id ?? TOKEN_OPTIONS[index % TOKEN_OPTIONS.length].id;
    usedTokens.add(token);
    return {
      name: participant?.name ?? 'Waiting for builder ' + (index + 1),
      token,
    };
  });
}

function TokenIcon({ type, size = 30 }: { type: TokenId; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      {type === 'carabao' && (
        <g fill="currentColor" stroke="#49301f" strokeWidth="1.5" strokeLinejoin="round">
          <path d="M10 20C4 17 5 10 6 8c3 5 7 5 11 5h14c4 0 8 0 11-5 1 3 2 9-4 12v15H12V22Z" />
          <circle cx="17" cy="22" r="2" fill="#fff" stroke="none" />
          <circle cx="31" cy="22" r="2" fill="#fff" stroke="none" />
          <path d="M18 30h12" fill="none" />
        </g>
      )}
      {type === 'bangka' && (
        <g stroke="#49301f" strokeWidth="1.5" strokeLinejoin="round">
          <path d="M7 31h34l-7 9H14Z" fill="#d7533f" />
          <path d="M24 7v25M24 9l13 15H24Z" fill="#f6bd35" />
          <path d="M4 40h40" fill="none" stroke="#2f7f8f" strokeWidth="3" />
        </g>
      )}
      {type === 'parol' && (
        <g stroke="#49301f" strokeWidth="1.5" strokeLinejoin="round">
          <path d="m24 4 5 13 14 1-11 9 3 14-11-8-11 8 3-14-11-9 14-1Z" fill="#e8763d" />
          <circle cx="24" cy="23" r="6" fill="#f6bd35" />
          <path d="m16 35-4 9m20-9 4 9" fill="none" stroke="#d7533f" strokeWidth="2" />
        </g>
      )}
      {type === 'sampaguita' && (
        <g stroke="#49301f" strokeWidth="1.5">
          {[0, 72, 144, 216, 288].map((rotation) => (
            <ellipse
              key={rotation}
              cx="24"
              cy="12"
              rx="6"
              ry="10"
              fill="#fffaf0"
              transform={'rotate(' + rotation + ' 24 24)'}
            />
          ))}
          <circle cx="24" cy="24" r="5" fill="#f6bd35" />
        </g>
      )}
      {type === 'tarsier' && (
        <g stroke="#49301f" strokeWidth="1.5">
          <circle cx="24" cy="25" r="16" fill="#7b6c5a" />
          <circle cx="17" cy="22" r="7" fill="#fff" />
          <circle cx="31" cy="22" r="7" fill="#fff" />
          <circle cx="17" cy="22" r="3" fill="#49301f" />
          <circle cx="31" cy="22" r="3" fill="#49301f" />
          <path d="m24 28-3 4h6Z" fill="#e79b2f" />
        </g>
      )}
      {type === 'bahay' && (
        <g stroke="#49301f" strokeWidth="1.5" strokeLinejoin="round">
          <path d="M8 22 24 8l16 14-4 2v16H12V24Z" fill="#e4bd79" />
          <path d="M6 23 24 5l18 18" fill="none" strokeWidth="4" />
          <rect x="20" y="28" width="8" height="12" fill="#f6bd35" />
          <path d="M10 42h28" fill="none" strokeWidth="3" />
        </g>
      )}
    </svg>
  );
}

function VillageScene() {
  return (
    <img
      className="village-scene"
      src="/village-home-art.png"
      alt="Neighbors carrying a bahay kubo together and tending green rice terraces in a Filipino village"
    />
  );
}

function SoundToggle({ muted, onToggle }: { muted: boolean; onToggle: () => void }) {
  return (
    <button
      className="sound-toggle"
      onClick={onToggle}
      aria-pressed={!muted}
      aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
      type="button"
    >
      <span aria-hidden="true">{muted ? '×' : '♪'}</span>
      {muted ? 'Sound off' : 'Sound on'}
    </button>
  );
}

function HomeScreen({
  onNew,
  onContinue,
  onPlayOnline,
  onHow,
  hasSavedGame,
  muted,
  onToggleSound,
}: {
  onNew: () => void;
  onContinue: () => void;
  onPlayOnline: () => void;
  onHow: () => void;
  hasSavedGame: boolean;
  muted: boolean;
  onToggleSound: () => void;
}) {
  return (
    <main className="title-screen">
      <div className="title-copy">
        <div className="brand-chip"><span />A race to build a thriving village</div>
        <h1>Bayanihan<br /><em>Builders</em></h1>
        <p>Earn, choose, and build your village piece by piece.</p>
        <div className="title-actions">
          <button className="primary" onClick={onNew} type="button">New game <span>→</span></button>
          <button className="secondary" disabled={!hasSavedGame} onClick={onContinue} type="button">
            {hasSavedGame ? 'Continue village →' : 'No village saved yet'}
          </button>
          <button className="secondary" onClick={onPlayOnline} type="button">Play online →</button>
          <button className="text-button" onClick={onHow} type="button">How to play</button>
        </div>
      </div>
      <div className="art-wrap">
        <VillageScene />

      </div>
      <SoundToggle muted={muted} onToggle={onToggleSound} />
      <footer>2–4 builders · Automated banker · Local or online play</footer>
    </main>
  );
}

function BuilderSetup({
  builders,
  botMode,
  allowBuildAnyTurn,
  onChange,
  onPlayerCountChange,
  onToggleBot,
  onToggleBuildAnyTurn,
  onBack,
  onStart,
}: {
  builders: Builder[];
  botMode: boolean;
  allowBuildAnyTurn: boolean;
  onChange: (index: number, changes: Partial<Builder>) => void;
  onPlayerCountChange: (count: 2 | 3 | 4) => void;
  onToggleBot: () => void;
  onToggleBuildAnyTurn: () => void;
  onBack: () => void;
  onStart: (builders: Builder[], allowBuildAnyTurn: boolean) => void;
}) {
  const valid = builders.every((builder) => builder.name.trim().length > 0) &&
    new Set(builders.map((builder) => builder.token)).size === builders.length;

  return (
    <main className="setup-screen">
      <header className="page-header">
        <button className="icon-button" onClick={onBack} aria-label="Back to home" type="button">←</button>
        <div>
          <p className="eyebrow">{builders.length + (botMode ? 1 : 0)} builders, one community</p>
          <h1>Meet the builders</h1>
        </div>
        <span aria-hidden="true" />
      </header>
      <svg className="parol-divider" viewBox="0 0 320 42" aria-hidden="true">
        <path d="M0 10q160 34 320 0" fill="none" stroke="currentColor" strokeWidth="2" opacity=".45" />
        {[62, 128, 195, 261].map((x, index) => (
          <path
            key={x}
            d="m0-9 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z"
            transform={'translate(' + x + ' ' + (index % 2 ? 26 : 22) + ')'}
            fill={index % 2 ? '#2f7f8f' : '#e8763d'}
            stroke="#49301f"
            strokeWidth="1.4"
          />
        ))}
      </svg>
      <section className="builder-setup">
        {!botMode && <div className="player-count-control">
          <span className="player-count-label">Number of players</span>
          <div className="player-count-options" role="group" aria-label="Number of players">
            {([2, 3, 4] as const).map((count) => (
              <button
                key={count}
                className={builders.length === count ? 'selected' : ''}
                onClick={() => onPlayerCountChange(count)}
                aria-pressed={builders.length === count}
                type="button"
              >{count} players</button>
            ))}
          </div>
        </div>}
        <div className="build-any-turn-option bot-mode-option">
          <div>
            <strong>Play against Kapwa Bot</strong>
            <span>Play a solo game against the computer. Kapwa Bot takes its own turns.</span>
          </div>
          <button
            className={botMode ? 'enabled' : ''}
            onClick={onToggleBot}
            aria-label="Play against Kapwa Bot"
            aria-pressed={botMode}
            type="button"
          >{botMode ? 'On' : 'Off'}</button>
        </div>
        <div className="step-head">
          <span>1</span>
          <div>
            <h2>Choose names and tokens</h2>
            <p>{botMode ? 'Set up your builder to play against Kapwa Bot.' : 'Set up ' + builders.length + ' builders for your shared-device game.'}</p>
          </div>
        </div>
        <div className="player-editor-grid">
          {builders.map((builder, index) => (
            <article
              className={'player-editor player-' + (index + 1)}
              key={index}
            >
              <div className="player-number">BUILDER {index + 1}</div>
              <label htmlFor={'builder-name-' + index}>Name</label>
              <input
                id={'builder-name-' + index}
                maxLength={18}
                value={builder.name}
                onChange={(event) => onChange(index, { name: event.target.value })}
                autoComplete="off"
              />
              <fieldset>
                <legend>Token</legend>
                <div className="token-picker">
                  {TOKEN_OPTIONS.map((option) => {
                    const taken = builders.some((item, itemIndex) =>
                      itemIndex !== index && item.token === option.id
                    );
                    return (
                      <button
                        key={option.id}
                        type="button"
                        disabled={taken}
                        className={builder.token === option.id ? 'selected' : ''}
                        onClick={() => onChange(index, { token: option.id })}
                        aria-label={option.label}
                        aria-pressed={builder.token === option.id}
                        title={option.label}
                      >
                        <TokenIcon type={option.id} />
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            </article>
          ))}
          {botMode && <article className="player-editor player-2 kapwa-bot-card">
            <div className="player-number">KAPWA BOT</div>
            <span className="kapwa-bot-avatar" aria-hidden="true">🐒</span>
            <strong>Kapwa Bot</strong>
            <p>Ready to roll, answer questions, and build a village.</p>
          </article>}
        </div>
        <div className="starting-note">
          <strong>All builders begin at GO with ₱0.</strong>
          <span>Everyone rolls once; the highest roll takes the first turn.</span>
        </div>
        <div className="build-any-turn-option">
          <div>
            <strong>Build any turn</strong>
            <span>On: build once on any turn. Off: paid builds only at GO or Your Home; the Bayanihan free part still applies.</span>
          </div>
          <button
            className={allowBuildAnyTurn ? 'enabled' : ''}
            onClick={onToggleBuildAnyTurn}
            aria-label="Allow building any turn"
            aria-pressed={allowBuildAnyTurn}
            type="button"
          >{allowBuildAnyTurn ? 'On' : 'Off'}</button>
        </div>
        <button
          className="primary full"
          disabled={!valid}
          onClick={() => onStart(builders.map((builder) => ({
            name: builder.name.trim(),
            token: builder.token,
          })), allowBuildAnyTurn)}
          type="button"
        >
          Start building <span>→</span>
        </button>
      </section>
    </main>
  );
}

function HelpDialog({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="modal sheet how-to" role="dialog" aria-modal="true" aria-labelledby="how-title">
        <button className="close-button" onClick={onClose} aria-label="Close" type="button">×</button>
        <p className="eyebrow">Village guide</p>
        <h2 id="how-title">How to play</h2>
        <p className="modal-intro">Take turns around the 40-space board, earn money, answer Filipino culture questions, and build your village.</p>
        <div className="rules-grid">
          <article>
            <span>01</span>
            <h3>Choose your builders</h3>
            <p>Choose 2–4 builders to personalize your shared-device game.</p>
          </article>
          <article>
            <span>02</span>
            <h3>Roll and move</h3>
            <p>Roll once each to choose who starts. On your turn, roll the die and follow the space where you land.</p>
          </article>
          <article>
            <span>03</span>
            <h3>Build and win</h3>
            <p>Use Build Here at GO or Your Home, and claim one free part at Bayanihan. Complete all eight village parts to win.</p>
          </article>
        </div>
        <button className="primary full" onClick={onClose} type="button">Got it</button>
      </section>
    </div>
  );
}

function Notice({ message, onClose }: { message: string; onClose: () => void }) {
  if (!message) return null;

  return (
    <div className="notice-toast" role="status" aria-live="polite">
      <span>{message}</span>
      <button onClick={onClose} type="button" aria-label="Dismiss message">×</button>
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [resumeGame, setResumeGame] = useState(false);
  const [hasSavedGame, setHasSavedGame] = useState(() => loadSavedGame() !== null);
  const [showHow, setShowHow] = useState(false);
  const [showOnline, setShowOnline] = useState(false);
  const [onlineName, setOnlineName] = useState('Maya');
  const [onlineToken, setOnlineToken] = useState<TokenId>('carabao');
  const [onlinePlayerCount, setOnlinePlayerCount] = useState<2 | 3 | 4>(2);
  const [joinCode, setJoinCode] = useState('');
  const [onlineBusy, setOnlineBusy] = useState(false);
  const [onlineError, setOnlineError] = useState('');
  const [onlineSession, setOnlineSession] = useState<OnlineRoomSession | null>(null);
  const [allowBuildAnyTurn, setAllowBuildAnyTurn] = useState(true);
  const [botMode, setBotMode] = useState(false);
  const [botPlayerIndex, setBotPlayerIndex] = useState<number | null>(null);
  const [muted, setMuted] = useState(false);
  const [notice, setNotice] = useState('');
  const [builders, setBuilders] = useState<Builder[]>([
    { name: 'Maya', token: 'carabao' },
    { name: 'Lino', token: 'bangka' },
  ]);
  const changePlayerCount = (count: 2 | 3 | 4) => {
    const defaults: Builder[] = [
      { name: 'Maya', token: 'carabao' },
      { name: 'Lino', token: 'bangka' },
      { name: 'Kira', token: 'parol' },
      { name: 'Bayani', token: 'sampaguita' },
    ];
    setBuilders((current) => {
      const next = current.slice(0, count);
      while (next.length < count) {
        const fallback = defaults[next.length];
        const used = new Set(next.map((builder) => builder.token));
        const token = used.has(fallback.token)
          ? TOKEN_OPTIONS.find((option) => !used.has(option.id))?.id ?? fallback.token
          : fallback.token;
        next.push({ ...fallback, token });
      }
      return next;
    });
  };
  const noticeTimer = useRef<number | null>(null);

  useEffect(() => () => {
    if (noticeTimer.current !== null) window.clearTimeout(noticeTimer.current);
  }, []);

  useEffect(() => {
    sfx.setMuted(muted);
  }, [muted]);

  const announce = (message: string) => {
    if (noticeTimer.current !== null) window.clearTimeout(noticeTimer.current);
    setNotice(message);
    noticeTimer.current = window.setTimeout(() => setNotice(''), 4500);
  };

  const updateBuilder = (index: number, changes: Partial<Builder>) => {
    setBuilders((current) => current.map((builder, builderIndex) =>
      builderIndex === index ? { ...builder, ...changes } : builder
    ));
  };

  const startGame = (players: Builder[], buildAnyTurn: boolean) => {
    sfx.startBahayKuboMusic();
    const gameBuilders = botMode
      ? [...players, { name: 'Kapwa Bot', token: players[0]?.token === 'tarsier' ? 'bahay' as const : 'tarsier' as const }]
      : players;
    setBuilders(gameBuilders);
    setBotPlayerIndex(botMode ? players.length : null);
    setAllowBuildAnyTurn(buildAnyTurn);
    setOnlineSession(null);
    setResumeGame(false);
    setNotice('');
    setShowHow(true);
    setScreen('game');
  };

  const startOnlineGame = (session: OnlineRoomSession, players: Builder[]) => {
    sfx.startBahayKuboMusic();
    setBotMode(false);
    setBotPlayerIndex(null);
    setBuilders(players);
    setAllowBuildAnyTurn(session.allowBuildAnyTurn);
    setOnlineSession(session);
    setResumeGame(false);
    setHasSavedGame(false);
    setShowOnline(false);
    setOnlineError('');
    setShowHow(true);
    setScreen('game');
  };

  const createRoom = async () => {
    if (!onlineName.trim()) { setOnlineError('Enter your name first.'); return; }
    sfx.startBahayKuboMusic();
    setOnlineBusy(true);
    setOnlineError('');
    try {
      const { createOnlineRoom } = await import('./services/firebase');
      const session = await createOnlineRoom(onlineName, onlineToken, onlinePlayerCount, allowBuildAnyTurn);
      startOnlineGame(session, onlineBuilderConfigs(session));
    } catch (error) {
      setOnlineError(error instanceof Error ? error.message : 'Could not create an online room.');
    } finally {
      setOnlineBusy(false);
    }
  };

  const joinRoom = async () => {
    if (!onlineName.trim()) { setOnlineError('Enter your name first.'); return; }
    if (joinCode.trim().length !== 5) { setOnlineError('Enter the 5-character room code.'); return; }
    sfx.startBahayKuboMusic();
    setOnlineBusy(true);
    setOnlineError('');
    try {
      const { joinOnlineRoom } = await import('./services/firebase');
      const session = await joinOnlineRoom(joinCode, onlineName, onlineToken);
      startOnlineGame(session, onlineBuilderConfigs(session));
    } catch (error) {
      setOnlineError(error instanceof Error ? error.message : 'Could not join that room.');
    } finally {
      setOnlineBusy(false);
    }
  };

  const continueGame = () => {
    const saved = loadSavedGame();
    if (!saved) {
      setHasSavedGame(false);
      announce('There is no saved village on this device yet.');
      return;
    }
    setBuilders(saved.builders.map((builder, index) => ({
      name: builder.name,
      token: TOKEN_OPTIONS.some((option) => option.id === builder.token)
        ? builder.token as TokenId
        : TOKEN_OPTIONS[index].id,
    })));
    const savedBotPlayerIndex = saved.botPlayerIndex === undefined
      ? saved.builders.findIndex((builder) => builder.name === 'Kapwa Bot')
      : saved.botPlayerIndex;
    setBotPlayerIndex(typeof savedBotPlayerIndex === 'number' && savedBotPlayerIndex >= 0
      ? savedBotPlayerIndex
      : null);
    setBotMode(false);
    sfx.startBahayKuboMusic();
    setResumeGame(true);
    setNotice('');
    setScreen('game');
  };

  return (
    <>
      {screen === 'home' && (
        <HomeScreen
          onNew={() => {
            setNotice('');
            setAllowBuildAnyTurn(true);
            setBotMode(false);
            setBotPlayerIndex(null);
            setBuilders([{ name: 'Maya', token: 'carabao' }, { name: 'Lino', token: 'bangka' }]);
            setScreen('setup');
          }}
          onContinue={continueGame}
          onPlayOnline={() => { setOnlineError(''); setShowOnline(true); }}
          hasSavedGame={hasSavedGame}
          onHow={() => setShowHow(true)}
          muted={muted}
          onToggleSound={() => setMuted((current) => !current)}
        />
      )}
      {screen === 'setup' && (
        <BuilderSetup
          builders={builders}
          botMode={botMode}
          allowBuildAnyTurn={allowBuildAnyTurn}
          onChange={updateBuilder}
          onPlayerCountChange={changePlayerCount}
          onToggleBot={() => {
            const next = !botMode;
            setBotMode(next);
            setBuilders((players) => next
              ? players.slice(0, 1)
              : players.length >= 2 ? players : [...players, { name: 'Lino', token: players[0]?.token === 'bangka' ? 'parol' : 'bangka' }]);
          }}
          onToggleBuildAnyTurn={() => setAllowBuildAnyTurn((current) => !current)}
          onBack={() => {
            setNotice('');
            setScreen('home');
          }}
          onStart={startGame}
        />
      )}
      {screen === 'game' && (
        <GameScreen
          builders={builders}
          botPlayerIndex={botPlayerIndex}
          resume={resumeGame}
          onlineSession={onlineSession}
          allowBuildAnyTurn={allowBuildAnyTurn}
          muted={muted}
          onToggleSound={() => setMuted((current) => !current)}
          onQuit={() => {
            sfx.stopBahayKuboMusic();
            setHasSavedGame(loadSavedGame() !== null);
            setResumeGame(false);
            setOnlineSession(null);
            setBotPlayerIndex(null);
            setScreen('home');
          }}
        />
      )}
      {showHow && <HelpDialog onClose={() => setShowHow(false)} />}
      {showOnline && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setShowOnline(false)}>
          <section className="modal sheet how-to online-lobby" role="dialog" aria-modal="true" aria-labelledby="online-title">
            <button className="close-button" onClick={() => setShowOnline(false)} aria-label="Close" type="button">×</button>
            <p className="eyebrow">Play from 2–4 devices</p>
            <h2 id="online-title">Online room</h2>
            <p className="modal-intro">Choose a room size, create a room, and share its code. Each builder can join from their own device.</p>
            <div className="online-player-count">
              <span className="online-field-label">Room size for new rooms</span>
              <div className="player-count-options" role="group" aria-label="Online room size">
                {([2, 3, 4] as const).map((count) => (
                  <button
                    key={count}
                    className={onlinePlayerCount === count ? 'selected' : ''}
                    onClick={() => setOnlinePlayerCount(count)}
                    aria-pressed={onlinePlayerCount === count}
                    type="button"
                  >{count} players</button>
                ))}
              </div>
            </div>
            <label className="online-field-label" htmlFor="online-builder-name">Your name</label>
            <input id="online-builder-name" className="online-field" maxLength={18} value={onlineName} onChange={(event) => setOnlineName(event.target.value)} autoComplete="off" />
            <label className="online-field-label" htmlFor="online-builder-token">Your token</label>
            <select id="online-builder-token" className="online-field" value={onlineToken} onChange={(event) => setOnlineToken(event.target.value as TokenId)}>
              {TOKEN_OPTIONS.map((token) => <option key={token.id} value={token.id}>{token.label}</option>)}
            </select>
            <label className="online-build-setting">
              <input type="checkbox" checked={allowBuildAnyTurn} onChange={() => setAllowBuildAnyTurn((current) => !current)} />
              <span>Build any turn (off: GO or Your Home only)</span>
            </label>
            <button className="primary full" disabled={onlineBusy} onClick={createRoom} type="button">{onlineBusy ? 'Connecting…' : 'Create ' + onlinePlayerCount + '-player room and start'}</button>
            <div className="online-room-divider">or join a room</div>
            <label className="online-field-label" htmlFor="online-room-code">Room code</label>
            <div className="online-join-row">
              <input id="online-room-code" className="online-field" maxLength={5} value={joinCode} onChange={(event) => setJoinCode(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))} placeholder="5 characters" autoComplete="off" />
              <button className="secondary" disabled={onlineBusy} onClick={joinRoom} type="button">Join</button>
            </div>
            {onlineError && <p className="online-error" role="alert">{onlineError}</p>}
          </section>
        </div>
      )}
      <Notice message={notice} onClose={() => setNotice('')} />
    </>
  );
}










