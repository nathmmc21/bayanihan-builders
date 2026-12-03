import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { BookOpen, Check, Home, Volume2, VolumeX } from 'lucide-react';
import { ClayPartIcon } from './ClayPartIcon';
import { ExactBayanihanBoard, type PawnMoveAnimation } from './ExactBayanihanBoard';
import { DiceThrowOverlay, type DiceThrowPhase } from './DiceThrowOverlay';
import { RulesModal } from './GameModals';
import { PipDie } from './PipDie';
import { VoiceChatControl } from './VoiceChatControl';
import { BOARD_SPACES } from '../data/boardSpaces';
import { MYSTERY_DECK, QUESTION_DECK } from '../data/cards';
import { VILLAGE_PARTS } from '../data/villageParts';
import { countCompletedCategories, createInitialGame, shuffleArray } from '../engine/gameLogic';
import { loadSavedGame, saveGame } from '../engine/savedGame';
import { sfx } from '../engine/soundEngine';
import type { OnlineBuilder, OnlineRoomSession } from '../services/firebase';
import type { BoardSpace, GameState, MysteryCard, PendingAction, PlayerState, VillagePartId } from '../types/game';
import './GameScreen.css';

type BuilderConfig = { name: string; token: string };
type PlayerIdx = number;
type DiceThrowState = { id: number; value: number; phase: DiceThrowPhase };
const PLAYER_COLORS = ['#e0473c', '#2563eb', '#d58a17', '#8052ad'];
const DICE_ROLL_MS = 1800;
const DICE_RESULT_HOLD_MS = 430;
const DICE_OVERLAY_FADE_MS = 240;
function getDiceRollDuration(): number {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1200 : DICE_ROLL_MS;
}
const TOKEN_AVATARS: Record<string, string> = {
  carabao: '🐃', bangka: '⛵', parol: '⭐', sampaguita: '🌼', tarsier: '🐒', bahay: '🏠',
};

function addLog(state: GameState, text: string): GameState {
  return { ...state, logs: [{ id: Date.now() + Math.random(), text }, ...state.logs].slice(0, 40) };
}
function updatePlayer(state: GameState, index: PlayerIdx, transform: (player: PlayerState) => PlayerState): GameState {
  const players = [...state.players];
  players[index] = transform(players[index]);
  return { ...state, players };
}
function drawQuestion(state: GameState): GameState {
  const isCurrentDeck = state.questionDeckVersion === 2;
  const order = isCurrentDeck && state.questionOrder.length ? state.questionOrder : shuffleArray(QUESTION_DECK.map((card) => card.id));
  const card = QUESTION_DECK.find((item) => item.id === order[0]);
  if (!card) return addLog({ ...state, pendingAction: null }, 'The question deck is empty.');
  const displayOptions = card.shuffleOptions ? shuffleArray([...card.options]) : card.options;
  const pendingAction: PendingAction = {
    type: 'question',
    card,
    chosenOption: null,
    displayOptions,
    answerIndex: displayOptions.indexOf(card.answer),
  };
  return addLog({ ...state, questionOrder: order.slice(1), questionDeckVersion: 2, pendingAction }, state.players[state.currentTurn].name + ' picked a Question card.');
}
function drawMystery(state: GameState): GameState {
  const validIds = new Set(MYSTERY_DECK.map((item) => item.id));
  const remaining = state.mysteryOrder.filter((id) => validIds.has(id));
  const hasOutdatedCards = state.mysteryOrder.some((id) => !validIds.has(id));
  const isCurrentDeck = state.mysteryDeckVersion === 3;
  const order = isCurrentDeck && remaining.length && !hasOutdatedCards ? remaining : shuffleArray(MYSTERY_DECK.map((card) => card.id));
  const card = MYSTERY_DECK.find((item) => item.id === order[0]);
  if (!card) return addLog({ ...state, pendingAction: null }, 'The Mystery deck is empty.');
  const remainingOrder = order.slice(1);
  if ('kind' in card) {
    const pendingAction: PendingAction = { type: 'mystery', card };
    return addLog({ ...state, mysteryOrder: remainingOrder, mysteryDeckVersion: 3, pendingAction }, state.players[state.currentTurn].name + ' picked a Mystery card.');
  }
  const displayChoices = shuffleArray([...card.choices]) as [string, string, string, string];
  const answerIndex = displayChoices.indexOf(card.choices[card.answerIndex]);
  const pendingAction: PendingAction = { type: 'trivia_question', card, displayChoices, answerIndex, chosenIndex: null };
  return addLog({ ...state, mysteryOrder: remainingOrder, mysteryDeckVersion: 3, pendingAction }, state.players[state.currentTurn].name + ' picked a Trivia card.');
}
function resolveLanding(state: GameState, position: number, depth = 0): GameState {
  if (depth > 5) return state;
  const space = BOARD_SPACES[position];
  if (!space) return state;
  const player = state.players[state.currentTurn];
  let next: GameState = { ...state, canBuildThisTurn: position === 0 || position === 10, freePartPending: false, pendingAction: null };
  switch (space.type) {
    case 'go':
    case 'home':
      return addLog(next, player.name + ' reached ' + space.name + '. Build Here is available.');
    case 'money': {
      const amount = space.amount ?? 0;
      next = updatePlayer(next, state.currentTurn, (current) => ({ ...current, money: current.money + amount }));
      return addLog(next, player.name + ' earned ₱' + amount + ' at ' + space.name + '.');
    }
    case 'jackpot': {
      const amount = space.amount ?? 500;
      next = updatePlayer(next, state.currentTurn, (current) => ({ ...current, money: current.money + amount }));
      return addLog(next, player.name + ' collected the ₱' + amount + ' Jackpot!');
    }
    case 'question':
      return addLog({ ...next, pendingAction: { type: 'pick_card', deck: 'question' } }, player.name + ' landed on QUESTION. Pick a card from the Question deck in the center of the board.');
    case 'mystery':
      return addLog({ ...next, pendingAction: { type: 'pick_card', deck: 'mystery' } }, player.name + ' landed on MYSTERY. Pick a card from the Mystery deck in the center of the board.');
    case 'bayanihan':
      return addLog({ ...next, freePartPending: true }, player.name + ' reached Bayanihan Benefits and may choose one free village part.');
    case 'stay':
      next = updatePlayer(next, state.currentTurn, (current) => ({ ...current, skipTurns: current.skipTurns + 1 }));
      return addLog(next, player.name + ' will miss their next turn.');
    case 'go_back_home':
      next = updatePlayer({ ...next, canBuildThisTurn: true }, state.currentTurn, (current) => ({ ...current, position: 10 }));
      return addLog(next, player.name + ' was sent backward to Your Home.');
    case 'step_forward': {
      const destination = (position + (space.steps ?? 0)) % BOARD_SPACES.length;
      next = updatePlayer(next, state.currentTurn, (current) => ({ ...current, position: destination }));
      next = addLog(next, player.name + ' moved forward ' + (space.steps ?? 0) + ' spaces.');
      return resolveLanding(next, destination, depth + 1);
    }
    case 'refund': {
      const amount = Math.min(player.money, space.amount ?? 0);
      next = updatePlayer(next, state.currentTurn, (current) => ({ ...current, money: current.money - amount }));
      return addLog(next, player.name + ' returned ₱' + amount + ' to the banker.');
    }
    case 'donate':
      return addLog({ ...next, pendingAction: { type: 'donate', amount: space.amount ?? 0 } }, player.name + ' must choose where to donate ₱' + (space.amount ?? 0) + '.');
    default: return next;
  }
}
function tracePawnMove(start: number, die: number): Omit<PawnMoveAnimation, 'id' | 'player'> {
  const path: number[] = [];
  let position = start;
  for (let step = 0; step < die; step += 1) {
    position = (position + 1) % BOARD_SPACES.length;
    path.push(position);
  }
  const rolledPosition = position;
  let redirects = 0;
  while (redirects < 10) {
    const landing = BOARD_SPACES[position];
    if (landing.type === 'step_forward') {
      for (let step = 0; step < (landing.steps ?? 0); step += 1) {
        position = (position + 1) % BOARD_SPACES.length;
        path.push(position);
      }
      redirects += 1;
      continue;
    }
    if (landing.type === 'go_back_home') {
      position = 10;
      path.push(position);
    }
    break;
  }
  return { from: start, path, rolledPosition, finalPosition: position, die };
}

function endTurnState(state: GameState): GameState {
  if (state.phase !== 'playing' || !state.hasRolledThisTurn || state.pendingAction || state.freePartPending) return state;
  const players = [...state.players];
  let nextTurn = (state.currentTurn + 1) % players.length;
  let crossedStartingTurn = nextTurn === state.startingTurn;
  const skippedNames: string[] = [];
  let skippedCount = 0;
  while (skippedCount < players.length && players[nextTurn].skipTurns > 0) {
    skippedNames.push(players[nextTurn].name);
    players[nextTurn] = { ...players[nextTurn], skipTurns: players[nextTurn].skipTurns - 1 };
    nextTurn = (nextTurn + 1) % players.length;
    crossedStartingTurn ||= nextTurn === state.startingTurn;
    skippedCount += 1;
  }
  const roundCompleted = crossedStartingTurn;
  let next: GameState = {
    ...state, players, currentTurn: nextTurn, round: state.round + (roundCompleted ? 1 : 0),
    hasRolledThisTurn: false, lastDice: null, canBuildThisTurn: false, freePartPending: false,
    pendingAction: null, builtThisTurn: false,
  };
  for (const name of skippedNames) next = addLog(next, name + ' missed a turn.');
  if (!roundCompleted) return next;
  const completed = players.filter((player) => player.completedRound !== null && player.completedRound <= state.round);
  if (!completed.length) return next;
  const earliestRound = Math.min(...completed.map((player) => player.completedRound ?? state.round));
  const finishers = completed.filter((player) => player.completedRound === earliestRound);
  const highestCash = Math.max(...finishers.map((player) => player.money));
  const finalists = finishers.filter((player) => player.money === highestCash);
  const winner = finalists.length === 1 ? finalists[0] : null;
  const winnerIdx = winner?.id ?? 'tie';
  const reason = winner
    ? (finishers.length === 1
      ? winner.name + ' completed the village first!'
      : winner.name + ' wins the same-round finish with more remaining money.')
    : finalists.map((player) => player.name).join(' and ') + ' completed their villages with equal money. It is a Bayanihan draw!';
  next = { ...next, phase: 'game_over', winner: { winnerIdx, reason } };
  return addLog(next, winnerIdx === 'tie' ? 'The village is complete: Bayanihan draw!' : 'The village is complete. ' + reason);
}
function createGame(builders: BuilderConfig[], allowBuildAnyTurn = true): GameState {
  const initial = createInitialGame({ playerNames: builders.map((builder) => builder.name), allowBuildAnyTurn });
  const players = initial.players.map((player, index) => ({
    ...player, color: PLAYER_COLORS[index % PLAYER_COLORS.length], avatar: TOKEN_AVATARS[builders[index]?.token] ?? '🏡',
  }));
  return { ...initial, players, builtThisTurn: false };
}

function PlayerSummary({ player, active }: { player: PlayerState; active: boolean }) {
  const progress = countCompletedCategories(player.inventory);
  return (
    <article className={'game-player-card' + (active ? ' active' : '')} style={{ '--player-color': player.color } as CSSProperties}>
      <div className="game-player-heading">
        <span className="game-player-avatar" aria-hidden="true">{player.avatar}</span>
        <div className="game-player-identity">
          <strong>{player.name}</strong>
          <small className={'game-player-status' + (active ? ' is-active' : '')}><i aria-hidden="true" />{active ? 'Taking turn' : 'Up next'}</small>
        </div>
        <b className="game-player-cash">₱{player.money.toLocaleString()}</b>
      </div>
      <div className="progress-copy"><span>Village progress</span><strong>{progress}<small> / 8 parts</small></strong></div>
      <div className="progress-track"><span style={{ width: (progress / 8 * 100) + '%', background: player.color }} /></div>
      <div className="inventory-mini">
        {VILLAGE_PARTS.map((part) => {
          const count = player.inventory[part.id] || 0;
          return (
            <span key={part.id} className={count > 0 ? 'owned' : ''} title={part.name + ': ' + count} aria-label={part.name + ': ' + count}>
              <ClayPartIcon partId={part.id} className="inventory-icon" />
              {count > 0 && <i className="inventory-owned-mark" aria-hidden="true">✓</i>}
              {count > 1 && <b className="inventory-count">{count}</b>}
            </span>
          );
        })}
      </div>
      {player.skipTurns > 0 && <small className="skip-note">Misses next turn</small>}
    </article>
  );
}

function CommunityVillageCard({ player, isTarget }: { player: PlayerState; isTarget: boolean }) {
  return (
    <article className={'community-village-card' + (isTarget ? ' is-target' : '')} style={{ '--player-color': player.color } as CSSProperties}>
      <div className="community-village-heading">
        <span className="community-village-avatar" aria-hidden="true">{player.avatar}</span>
        <strong>{player.name}{isTarget ? ' · building' : ''}</strong>
        <small>{countCompletedCategories(player.inventory)}/8</small>
      </div>
      <div className="community-village-grid" aria-label={player.name + ' village preview'}>
        {player.grid.slice(0, VILLAGE_PARTS.length).map((partId, index) => (
          <span className={partId ? 'community-village-cell filled' : 'community-village-cell'} key={index}>
            {partId && <ClayPartIcon partId={partId} className="community-village-icon" />}
          </span>
        ))}
      </div>
    </article>
  );
}

function BuildHereModal({ game, target, onClose, onBuy }: {
  game: GameState; target: PlayerIdx; onClose: () => void; onBuy: (partId: VillagePartId) => void;
}) {
  const player = game.players[target];
  const free = game.freePartPending;
  const canBuild = free || game.canBuildThisTurn || game.allowBuildAnyTurn;
  const alreadyBuilt = game.builtThisTurn;
  const gridFull = player.grid.slice(0, VILLAGE_PARTS.length).every(Boolean);
  return (
    <div className="game-modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && !free && onClose()}>
      <section className="game-modal build-here-modal" role="dialog" aria-modal="true" aria-labelledby="build-here-title">
        <button className="game-modal-close" onClick={onClose} aria-label="Close" type="button" disabled={free}>×</button>
        <p className="game-kicker">{free ? 'Bayanihan benefit' : 'BUILD HERE'}</p>
        <h2 id="build-here-title">{alreadyBuilt ? player.name + '’s village is updated' : free ? 'Choose one free village part' : 'Grow ' + player.name + '’s village'}</h2>
        <p className="game-modal-copy">{alreadyBuilt ? 'Your village and everyone else’s are shown below. You can build one part per turn.' : free ? 'Bayanihan helps the community. Choose one part at no cost.' : 'Choose one part to add to your village. Watch the village previews update as you build.'}</p>
        <div className="builder-modal-layout">
          <div className="builder-preview">
            <div className="builder-preview-heading"><strong>{player.name}’s village</strong><span>{countCompletedCategories(player.inventory)}/8 categories</span></div>
            <div className="builder-grid" aria-label="Village layout">
              {player.grid.slice(0, VILLAGE_PARTS.length).map((partId, index) => (
                <div className={partId ? 'builder-cell filled' : 'builder-cell'} key={index}>
                  {partId && <ClayPartIcon partId={partId} className="builder-grid-icon" />}
                </div>
              ))}
            </div>
            <div className="builder-cash"><span>Available money</span><strong>₱{player.money.toLocaleString()}</strong></div>
          </div>
          <div className="builder-options">
            {VILLAGE_PARTS.map((part) => {
              const alreadyOwned = player.inventory[part.id] > 0;
              const affordable = free || player.money >= part.cost;
              const disabled = alreadyOwned || !canBuild || !affordable || gridFull || (!free && game.builtThisTurn);
              return (
                <button className="builder-option" key={part.id} disabled={disabled} onClick={() => onBuy(part.id)} type="button">
                  <span className="builder-option-art"><ClayPartIcon partId={part.id} className="builder-option-icon" /></span>
                  <span className="builder-option-copy"><strong>{part.name}</strong><small>{part.desc}</small></span>
                  <b>{alreadyOwned ? 'BUILT' : free ? 'FREE' : '₱' + part.cost}</b>
                </button>
              );
            })}
            {gridFull && <p className="builder-warning">The village layout is full.</p>}
            {alreadyBuilt && <p className="builder-success">Village updated! You can build another part on a later turn.</p>}
            {!canBuild && !alreadyBuilt && <p className="builder-warning">Land on GO or Your Home to unlock Build Here.</p>}
          </div>
        </div>
        <section className="community-village-preview" aria-label="All builders’ village previews">
          <div className="community-village-title"><strong>Our villages</strong><span>Live previews for everyone</span></div>
          <div className="community-village-list">
            {game.players.map((builder, index) => <CommunityVillageCard key={builder.id} player={builder} isTarget={index === target} />)}
          </div>
        </section>
      </section>
    </div>
  );
}

function SpaceDetails({ space, onClose }: { space: BoardSpace; onClose: () => void }) {
  return (
    <div className="game-modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="game-modal space-details" role="dialog" aria-modal="true" aria-labelledby="space-detail-title">
        <button className="game-modal-close" onClick={onClose} aria-label="Close" type="button">×</button>
        <p className="game-kicker">Board space {space.id + 1} of 40</p>
        <h2 id="space-detail-title">{space.name}</h2>
        <p className="game-modal-copy">{space.description}</p>
        <div className="culture-note"><strong>Cultural note</strong><p>{space.culturalNote}</p></div>
        <button className="game-primary" onClick={onClose} type="button">Got it</button>
      </section>
    </div>
  );
}

const WIN_CONFETTI_COLORS = ['#f6bd35', '#d7533f', '#2f7f8f', '#6c8d3f', '#8052ad'];
const WIN_CONFETTI = Array.from({ length: 54 }, (_, index) => {
  const angle = index * 2.399963229728653;
  const radius = 140 + (index % 8) * 18;
  const x = Math.round(Math.cos(angle) * radius);
  const y = Math.round(Math.sin(angle) * radius);
  return {
    origin: 'calc(50% ' + (index % 2 === 0 ? '- 310px' : '+ 310px') + ')',
    x,
    y,
    endX: Math.round(x * 1.08),
    endY: Math.round(y * 1.08 + 22),
    delay: (index % 7) * 0.025,
    duration: 1.45 + (index % 5) * 0.09,
    color: WIN_CONFETTI_COLORS[index % WIN_CONFETTI_COLORS.length],
    spin: 300 + (index % 5) * 180,
  };
});
function WinConfetti() {
  return (
    <div className="win-confetti" aria-hidden="true">
      {WIN_CONFETTI.map((piece, index) => (
        <span
          key={index}
          className={'win-confetti-piece win-confetti-piece-' + (index % 4)}
          style={{
            left: piece.origin,
            top: '50%',
            animationDelay: piece.delay + 's',
            animationDuration: piece.duration + 's',
            backgroundColor: piece.color,
            '--confetti-x': piece.x + 'px',
            '--confetti-y': piece.y + 'px',
            '--confetti-end-x': piece.endX + 'px',
            '--confetti-end-y': piece.endY + 'px',
            '--confetti-spin': piece.spin + 'deg',
          } as CSSProperties}
        />
      ))}
    </div>
  );
}
export function GameScreen({ builders, onQuit, resume = false, onlineSession = null, allowBuildAnyTurn = true, botPlayerIndex = null, muted, onToggleSound }: { builders: BuilderConfig[]; onQuit: () => void; resume?: boolean; onlineSession?: OnlineRoomSession | null; allowBuildAnyTurn?: boolean; botPlayerIndex?: number | null; muted: boolean; onToggleSound: () => void }) {
  const [initialSnapshot] = useState(() => resume ? loadSavedGame() : null);
  const [game, setGame] = useState<GameState>(() => {
    if (onlineSession?.initialState) return onlineSession.initialState;
    if (onlineSession) return { ...createGame(builders, allowBuildAnyTurn), roomCode: onlineSession.roomCode };
    return initialSnapshot?.game ?? createGame(builders, allowBuildAnyTurn);
  });
  const [rolling, setRolling] = useState(false);
  const [diceThrow, setDiceThrow] = useState<DiceThrowState | null>(null);
  const diceThrowTimers = useRef<number[]>([]);
  const [pawnMove, setPawnMove] = useState<PawnMoveAnimation | null>(null);
  const remoteVisualMoveRef = useRef(false);
  const pendingRoomStateRef = useRef<GameState | null>(null);
  const completedOnlineMoveRef = useRef<{ player: number; from: number; finalPosition: number } | null>(null);
  const lastRemoteRollKeyRef = useRef(
    onlineSession?.initialState?.hasRolledThisTurn && onlineSession.initialState.lastDice !== null
      ? `${onlineSession.initialState.round}:${onlineSession.initialState.currentTurn}:${onlineSession.initialState.lastDice}`
      : '',
  );
  const [builderTarget, setBuilderTarget] = useState<PlayerIdx | null>(null);
  const [selectedSpace, setSelectedSpace] = useState<BoardSpace | null>(null);
  const [showRules, setShowRules] = useState(false);
  const [mysteryRevealed, setMysteryRevealed] = useState(initialSnapshot?.mysteryRevealed ?? false);
  const [mysteryOutcome, setMysteryOutcome] = useState(initialSnapshot?.mysteryOutcome ?? '');
  const mysteryCardId = game.pendingAction?.type === 'mystery' ? game.pendingAction.card.id : null;
  const previousMysteryCardIdRef = useRef(mysteryCardId);
  const [notice, setNotice] = useState('');
  const [saveReady, setSaveReady] = useState(false);
  const [onlineGuestReady, setOnlineGuestReady] = useState(!onlineSession);
  const [onlineRoomPlayerCount, setOnlineRoomPlayerCount] = useState(onlineSession?.players.length ?? 0);
  const [onlineParticipants, setOnlineParticipants] = useState<OnlineBuilder[]>(onlineSession?.players ?? []);
  const botActionKeyRef = useRef('');
  const botTimerRef = useRef<number | null>(null);
  const onlineReadyRef = useRef(!onlineSession || Boolean(onlineSession.initialState) || onlineSession.playerIndex === 0);
  const lastOnlineStateRef = useRef(onlineSession?.initialState ? JSON.stringify(onlineSession.initialState) : '');
  const onlinePlayersRef = useRef(onlineSession?.players ?? []);
  const winCelebrationPlayedRef = useRef(false);
  const localPlayerLost = Boolean(
    game.winner &&
    game.winner.winnerIdx !== 'tie' &&
    (onlineSession
      ? game.winner.winnerIdx !== onlineSession.playerIndex
      : botPlayerIndex !== null && game.winner.winnerIdx === botPlayerIndex),
  );

  useEffect(() => () => diceThrowTimers.current.forEach((timer) => window.clearTimeout(timer)), []);
  useEffect(() => {
    if (game.phase !== 'game_over' || !game.winner || winCelebrationPlayedRef.current) return;
    winCelebrationPlayedRef.current = true;
    if (localPlayerLost) sfx.defeat();
    else sfx.victory();
  }, [game.phase, game.winner, localPlayerLost]);
  useEffect(() => () => {
    if (botTimerRef.current !== null) window.clearTimeout(botTimerRef.current);
  }, []);

  useEffect(() => {
    if (!onlineSession) return;
    let cancelled = false;
    let unsubscribe = () => {};
    void import('../services/firebase').then(({ subscribeToOnlineRoom }) => {
      if (cancelled) return;
      unsubscribe = subscribeToOnlineRoom(onlineSession.roomCode, (room) => {
        onlinePlayersRef.current = room.players;
        setOnlineRoomPlayerCount(room.players.length);
        setOnlineParticipants(room.players);
        setOnlineGuestReady(room.players.length >= room.playerLimit);
        setGame((previous) => {
          const players = [...previous.players];
          let changed = false;
          room.players.forEach((participant, index) => {
            if (!players[index]) return;
            const avatar = TOKEN_AVATARS[participant.token] ?? players[index].avatar;
            if (players[index].name !== participant.name || players[index].avatar !== avatar) {
              players[index] = { ...players[index], name: participant.name, avatar };
              changed = true;
            }
          });
          return changed ? { ...previous, players } : previous;
        });
      }, (error) => setNotice(error.message));
    }).catch((error: unknown) => setNotice(error instanceof Error ? error.message : 'Room connection failed.'));
    return () => { cancelled = true; unsubscribe(); };
  }, [onlineSession?.roomCode]);

  useEffect(() => {
    if (!onlineSession) return;
    onlineReadyRef.current = onlineSession.playerIndex === 0;
    let cancelled = false;
    let unsubscribe = () => {};
    void import('../services/firebase').then(({ subscribeToRoomState }) => {
      if (cancelled) return;
      unsubscribe = subscribeToRoomState(onlineSession.roomCode, (remoteState) => {
        let hydratedState: GameState = {
          ...remoteState,
          players: remoteState.players.map((player, index) => {
            const participant = onlinePlayersRef.current[index];
            if (!participant) return player;
            return {
              ...player,
              name: participant.name,
              avatar: TOKEN_AVATARS[participant.token] ?? player.avatar,
            };
          }),
        };
        const completedMove = completedOnlineMoveRef.current;
        const completedPlayer = completedMove ? hydratedState.players[completedMove.player] : null;
        if (completedMove && completedPlayer?.position === completedMove.from) {
          const players = [...hydratedState.players];
          players[completedMove.player] = { ...completedPlayer, position: completedMove.finalPosition };
          hydratedState = { ...hydratedState, players };
        } else if (completedMove && completedPlayer && completedPlayer.position !== completedMove.finalPosition) {
          completedOnlineMoveRef.current = null;
        }
        const serialized = JSON.stringify(hydratedState);
        lastOnlineStateRef.current = serialized;
        onlineReadyRef.current = true;
        if (remoteVisualMoveRef.current) {
          pendingRoomStateRef.current = hydratedState;
          return;
        }
        setGame((current) => JSON.stringify(current) === serialized ? current : hydratedState);
      }, (error) => setNotice(error.message));
    }).catch((error: unknown) => setNotice(error instanceof Error ? error.message : 'Room sync failed.'));
    return () => { cancelled = true; unsubscribe(); };
  }, [onlineSession?.roomCode, onlineSession?.playerIndex]);

  useEffect(() => {
    if (!onlineSession || (onlineSession.playerIndex > 0 && !onlineReadyRef.current)) return;
    const serialized = JSON.stringify(game);
    if (serialized === lastOnlineStateRef.current) return;
    let cancelled = false;
    void import('../services/firebase').then(({ saveRoomState }) => saveRoomState(onlineSession.roomCode, game)).then(() => {
      if (!cancelled) lastOnlineStateRef.current = serialized;
    }).catch((error: unknown) => {
      if (!cancelled) setNotice(error instanceof Error ? error.message : 'Room sync failed.');
    });
    return () => { cancelled = true; };
  }, [game, onlineSession?.roomCode, onlineSession?.playerIndex]);

  useEffect(() => {
    // Keep the last stable turn if the page closes in the middle of a roll or move.
    if (onlineSession) {
      setSaveReady(false);
      return;
    }
    if (rolling || pawnMove) return;
    setSaveReady(saveGame({ builders, game, mysteryRevealed, mysteryOutcome, botPlayerIndex }));
  }, [builders, botPlayerIndex, game, mysteryOutcome, mysteryRevealed, onlineSession, pawnMove, rolling]);
  useEffect(() => {
    if (game.freePartPending && game.currentTurn !== botPlayerIndex && (!onlineSession || game.currentTurn === onlineSession.playerIndex)) setBuilderTarget(game.currentTurn);
  }, [botPlayerIndex, game.freePartPending, game.currentTurn, onlineSession?.playerIndex]);
  useEffect(() => {
    if (previousMysteryCardIdRef.current === mysteryCardId) return;
    previousMysteryCardIdRef.current = mysteryCardId;
    setMysteryRevealed(false);
    setMysteryOutcome('');
  }, [mysteryCardId]);

  const announce = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 3200);
  };

  const rollForStarter = (botAction = false) => {
    if (game.phase !== 'roll_off' || (!canControlTurn && !botAction) || rolling) return;
    const die = 1 + Math.floor(Math.random() * 6);
    setRolling(true);
    window.setTimeout(() => setRolling(false), getDiceRollDuration());
    sfx.diceRoll();
    setGame((previous) => {
      if (previous.phase !== 'roll_off') return previous;
      const rolls = [...previous.rollOff];
      const roller = previous.currentTurn;
      rolls[roller] = die;
      const nextRoller = rolls.findIndex((roll) => roll === null);
      if (nextRoller >= 0) {
        return addLog({ ...previous, rollOff: rolls, currentTurn: nextRoller, lastDice: die }, previous.players[roller].name + ' rolled ' + die + '. ' + previous.players[nextRoller].name + ' rolls next.');
      }
      const highRoll = Math.max(...(rolls as number[]));
      const highestRollers = rolls.flatMap((roll, index) => roll === highRoll ? [index] : []);
      if (highestRollers.length > 1) {
        const tiedNames = highestRollers.map((index) => previous.players[index].name).join(', ');
        return addLog({ ...previous, rollOff: Array(rolls.length).fill(null), currentTurn: 0, lastDice: die }, tiedNames + ' tied for the highest roll. Everyone rolls again.');
      }
      const starter = highestRollers[0];
      return addLog({ ...previous, rollOff: rolls, currentTurn: starter, startingTurn: starter, phase: 'playing', lastDice: null, hasRolledThisTurn: false }, previous.players[starter].name + ' rolled higher and takes the first turn.');
    });
  };

  const rollDie = (botAction = false) => {
    if ((!canControlTurn && !botAction) || game.phase !== 'playing' || game.hasRolledThisTurn || game.pendingAction || rolling || pawnMove) return;
    const die = 1 + Math.floor(Math.random() * 6);
    const playerIdx = game.currentTurn;
    const from = game.players[playerIdx].position;
    const tracedMove = tracePawnMove(from, die);
    const move: PawnMoveAnimation = { ...tracedMove, id: Date.now() + Math.random(), player: playerIdx };
    diceThrowTimers.current.forEach((timer) => window.clearTimeout(timer));
    diceThrowTimers.current = [];
    setRolling(true);
    setDiceThrow({ id: move.id, value: die, phase: 'throwing' });
    sfx.diceRoll();
    const rollDuration = getDiceRollDuration();
    diceThrowTimers.current.push(window.setTimeout(() => {
      setDiceThrow((current) => current?.id === move.id ? { ...current, phase: 'result' } : current);
      diceThrowTimers.current.push(window.setTimeout(() => {
        setDiceThrow((current) => current?.id === move.id ? { ...current, phase: 'fading' } : current);
        setPawnMove(move);
        setRolling(false);
        diceThrowTimers.current.push(window.setTimeout(() => {
          setDiceThrow((current) => current?.id === move.id ? null : current);
        }, DICE_OVERLAY_FADE_MS));
      }, DICE_RESULT_HOLD_MS));
    }, rollDuration));
    setGame((previous) => {
      if (previous.phase !== 'playing' || previous.hasRolledThisTurn || previous.pendingAction) return previous;
      return { ...previous, lastDice: die, hasRolledThisTurn: true, canBuildThisTurn: false, builtThisTurn: false };
    });
  };

  const completePawnMove = (moveId: number) => {
    if (!pawnMove || pawnMove.id !== moveId) return;
    const move = pawnMove;
    if (onlineSession) {
      completedOnlineMoveRef.current = { player: move.player, from: move.from, finalPosition: move.finalPosition };
    }
    setPawnMove(null);
    if (move.remoteVisual) {
      remoteVisualMoveRef.current = false;
      const pendingRoomState = pendingRoomStateRef.current;
      pendingRoomStateRef.current = null;
      setGame((current) => {
        const latestState = pendingRoomState ?? current;
        if (latestState.players[move.player]?.position === move.finalPosition) return latestState;
        return updatePlayer(latestState, move.player, (player) => ({ ...player, position: move.finalPosition }));
      });
      return;
    }
    setGame((previous) => {
      if (previous.phase !== 'playing' || !previous.hasRolledThisTurn || previous.currentTurn !== move.player) return previous;
      const player = previous.players[move.player];
      let next = updatePlayer(previous, move.player, (current) => ({ ...current, position: move.finalPosition }));
      next = addLog(next, player.name + ' rolled ' + move.die + ' and moved to ' + BOARD_SPACES[move.rolledPosition].name + '.');
      if (move.finalPosition !== move.rolledPosition) {
        next = addLog(next, player.name + ' moved on to ' + BOARD_SPACES[move.finalPosition].name + '.');
      }
      return resolveLanding(next, move.finalPosition);
    });
  };

  useEffect(() => {
    if (!onlineSession || game.phase !== 'playing' || !game.hasRolledThisTurn || game.lastDice === null) return;
    if (game.currentTurn === onlineSession.playerIndex) return;

    const rollKey = `${game.round}:${game.currentTurn}:${game.lastDice}`;
    if (lastRemoteRollKeyRef.current === rollKey) return;
    lastRemoteRollKeyRef.current = rollKey;

    const tracedMove = tracePawnMove(game.players[game.currentTurn].position, game.lastDice);
    const move: PawnMoveAnimation = {
      ...tracedMove,
      id: Date.now() + Math.random(),
      player: game.currentTurn,
      remoteVisual: true,
    };

    diceThrowTimers.current.forEach((timer) => window.clearTimeout(timer));
    diceThrowTimers.current = [];
    setRolling(true);
    setDiceThrow({ id: move.id, value: game.lastDice, phase: 'throwing' });
    sfx.diceRoll();
    diceThrowTimers.current.push(window.setTimeout(() => {
      setDiceThrow((current) => current?.id === move.id ? { ...current, phase: 'result' } : current);
      diceThrowTimers.current.push(window.setTimeout(() => {
        setDiceThrow((current) => current?.id === move.id ? { ...current, phase: 'fading' } : current);
        remoteVisualMoveRef.current = true;
        setPawnMove(move);
        setRolling(false);
        diceThrowTimers.current.push(window.setTimeout(() => {
          setDiceThrow((current) => current?.id === move.id ? null : current);
        }, DICE_OVERLAY_FADE_MS));
      }, DICE_RESULT_HOLD_MS));
    }, getDiceRollDuration()));
  }, [game.currentTurn, game.hasRolledThisTurn, game.lastDice, game.phase, game.players, game.round, onlineSession]);

  const finishTurn = (botAction = false) => {
    if (!canControlTurn && !botAction) return;
    setGame((previous) => endTurnState(previous));
    setBuilderTarget(null);
    setSelectedSpace(null);
  };
  const continueCardTurn = (botAction = false) => {
    if (!canControlTurn && !botAction) return;
    setGame((previous) => endTurnState({ ...previous, pendingAction: null }));
  };
  const shareRoomCode = (roomCode: string) => {
    if (!navigator.clipboard?.writeText) { announce('Share this room code: ' + roomCode); return; }
    void navigator.clipboard.writeText(roomCode)
      .then(() => announce('Room code copied. Share ' + roomCode + ' with your friend.'))
      .catch(() => announce('Share this room code: ' + roomCode));
  };

  const chooseAnswer = (option: string, botAction = false) => {
    if (!canControlTurn && !botAction) return;
    setGame((previous) => {
      if (previous.pendingAction?.type !== 'question' || previous.pendingAction.chosenOption !== null) return previous;
      const action = previous.pendingAction;
      const correct = action.displayOptions && action.answerIndex !== undefined
        ? action.displayOptions[action.answerIndex] === option
        : option === action.card.answer;
      let next: GameState = { ...previous, pendingAction: { ...action, chosenOption: option } };
      if (correct) next = updatePlayer(next, previous.currentTurn, (player) => ({ ...player, money: player.money + action.card.reward }));
      return addLog(next, correct
        ? previous.players[previous.currentTurn].name + ' answered correctly and earned ₱' + action.card.reward + '.'
        : previous.players[previous.currentTurn].name + ' answered incorrectly. No money was earned.');
    });
    sfx.cardFlip();
  };

  const chooseTriviaAnswer = (chosenIndex: number, botAction = false) => {
    if (!canControlTurn && !botAction) return;
    setGame((previous) => {
      if (previous.pendingAction?.type !== 'trivia_question' || previous.pendingAction.chosenIndex !== null) return previous;
      const action = previous.pendingAction;
      const correct = chosenIndex === action.answerIndex;
      const next: GameState = { ...previous, pendingAction: { ...action, chosenIndex } };
      return addLog(next, correct
        ? previous.players[previous.currentTurn].name + ' answered the Trivia card correctly.'
        : previous.players[previous.currentTurn].name + ' answered the Trivia card incorrectly.');
    });
    sfx.cardFlip();
  };

  const pickBoardCard = (deck: 'question' | 'mystery', botAction = false) => {
    if (!canControlTurn && !botAction) return;
    const pending = game.pendingAction;
    if (pending?.type !== 'pick_card') {
      announce('Land on a ' + (deck === 'question' ? 'Question' : 'Mystery') + ' space before picking from this deck.');
      return;
    }
    if (pending.deck !== deck) {
      announce('Choose the highlighted ' + (pending.deck === 'question' ? 'Question' : 'Mystery') + ' deck in the middle of the board.');
      return;
    }
    setGame((previous) => {
      const action = previous.pendingAction;
      if (action?.type !== 'pick_card' || action.deck !== deck) return previous;
      const readyToDraw: GameState = { ...previous, pendingAction: null };
      return deck === 'question' ? drawQuestion(readyToDraw) : drawMystery(readyToDraw);
    });
    sfx.cardFlip();
  };

  const revealMystery = (botAction = false) => {
    if (!canControlTurn && !botAction) return;
    const action = game.pendingAction;
    if (mysteryRevealed || action?.type !== 'mystery') return;
    const card = action.card;
    const playerMoney = game.players[game.currentTurn].money;
    if (card.kind === 'gain') {
      setMysteryOutcome('You gained ₱' + card.amount + '.');
      setGame((previous) => addLog(updatePlayer(previous, previous.currentTurn, (player) => ({ ...player, money: player.money + card.amount })), previous.players[previous.currentTurn].name + ' gained ₱' + card.amount + ' from a Mystery card.'));
      sfx.gainMoney();
    } else if (card.kind === 'lose') {
      const paid = Math.min(card.amount, playerMoney);
      setMysteryOutcome('You paid ₱' + paid + '.');
      setGame((previous) => addLog(updatePlayer(previous, previous.currentTurn, (player) => ({ ...player, money: Math.max(0, player.money - card.amount) })), previous.players[previous.currentTurn].name + ' paid ₱' + paid + ' from a Mystery card.'));
      sfx.loseMoney();
    } else {
      setMysteryOutcome('A Filipino culture fact for the community.');
      sfx.cardFlip();
    }
    setMysteryRevealed(true);
  };

  const chooseDonation = (recipient: 'bank' | number, botAction = false) => {
    if (!canControlTurn && !botAction) return;
    setGame((previous) => {
      if (previous.pendingAction?.type !== 'donate') return previous;
      const paid = Math.min(previous.pendingAction.amount, previous.players[previous.currentTurn].money);
      let next = updatePlayer(previous, previous.currentTurn, (player) => ({ ...player, money: player.money - paid }));
      if (recipient !== 'bank') {
        next = updatePlayer(next, recipient, (player) => ({ ...player, money: player.money + paid }));
      }
      next = { ...next, pendingAction: null };
      const recipientName = recipient === 'bank' ? 'the banker' : previous.players[recipient].name;
      return addLog(next, previous.players[previous.currentTurn].name + ' donated ₱' + paid + ' to ' + recipientName + '.');
    });
    const name = recipient === 'bank' ? 'the banker' : game.players[recipient].name;
    announce('Donation sent to ' + name + '.');
  };

  const buyPartFor = (target: PlayerIdx | null, partId: VillagePartId, botAction = false) => {
    if (target === null || (!canControlTurn && !botAction)) return;
    const part = VILLAGE_PARTS.find((item) => item.id === partId);
    if (!part) return;
    const player = game.players[target];
    const free = game.freePartPending;
    if (!(free || game.canBuildThisTurn || game.allowBuildAnyTurn) || game.builtThisTurn && !free) return;
    if (player.inventory[partId] > 0) { announce('Each village part can only be built once.'); return; }
    if (!free && player.money < part.cost) { announce('Not enough money for ' + part.name + '.'); return; }
    const emptyCell = player.grid.slice(0, VILLAGE_PARTS.length).findIndex((item) => item === null);
    if (emptyCell < 0) { announce('This village layout is full.'); return; }
    const inventory = { ...player.inventory, [partId]: player.inventory[partId] + 1 };
    const completed = countCompletedCategories(inventory) === VILLAGE_PARTS.length;

    setGame((previous) => {
      const currentPlayer = previous.players[target];
      const grid = currentPlayer.grid.slice(0, VILLAGE_PARTS.length);
      const empty = grid.findIndex((item) => item === null);
      if (empty < 0) return previous;
      grid[empty] = partId;
      const nextInventory = { ...currentPlayer.inventory, [partId]: currentPlayer.inventory[partId] + 1 };
      const isComplete = countCompletedCategories(nextInventory) === VILLAGE_PARTS.length;
      let next = updatePlayer(previous, target, (item) => ({
        ...item,
        grid,
        inventory: nextInventory,
        money: free ? item.money : item.money - part.cost,
        completedRound: isComplete && item.completedRound === null ? previous.round : item.completedRound,
      }));
      next = { ...next, freePartPending: false, canBuildThisTurn: false, builtThisTurn: true };
      return addLog(next, currentPlayer.name + ' added ' + part.name + (free ? ' for free.' : ' for ₱' + part.cost + '.') + (isComplete ? ' Their village is complete!' : ''));
    });

    if (completed && !botAction) setBuilderTarget(null);
    sfx.clayPop();
    if (completed) announce(player.name + ' completed all 8 village parts!');
  };

  const buyPart = (partId: VillagePartId) => buyPartFor(builderTarget, partId);

  const openBuilder = (idx: PlayerIdx) => {
    if (!canControlTurn) { announce('Wait for your turn.'); return; }
    if (rolling || pawnMove) { announce('Wait until the builder reaches their space.'); return; }
    if (idx !== game.currentTurn) { announce('Only the active builder can use this Build Here space.'); return; }
    if (game.pendingAction) { announce('Finish the current card before building.'); return; }
    if (!game.hasRolledThisTurn) { announce('Roll the die before building.'); return; }
    if (game.builtThisTurn && !game.freePartPending) { announce('You have already built this turn.'); return; }
    if (!game.freePartPending && !game.canBuildThisTurn && !game.allowBuildAnyTurn) { announce('Land on GO or Your Home to unlock Build Here.'); return; }
    setBuilderTarget(idx);
  };

  const activePlayer = game.players[game.currentTurn];
  const canControlTurn = (!onlineSession || (onlineGuestReady && game.currentTurn === onlineSession.playerIndex)) && game.currentTurn !== botPlayerIndex;
  const questionAction = game.pendingAction?.type === 'question' ? game.pendingAction : null;
  const triviaQuestionAction = game.pendingAction?.type === 'trivia_question' ? game.pendingAction : null;
  const mysteryAction = game.pendingAction?.type === 'mystery' ? game.pendingAction : null;
  const donateAction = game.pendingAction?.type === 'donate' ? game.pendingAction : null;
  const cardPickAction = game.pendingAction?.type === 'pick_card' ? game.pendingAction : null;
  const correctAnswer = questionAction?.chosenOption === null || !questionAction
    ? false
    : questionAction.displayOptions && questionAction.answerIndex !== undefined
      ? questionAction.displayOptions[questionAction.answerIndex] === questionAction.chosenOption
      : questionAction.chosenOption === questionAction.card.answer;
  const canOpenBuilder = game.freePartPending || game.canBuildThisTurn || game.allowBuildAnyTurn;

  useEffect(() => {
    const isBotTurn = !onlineSession && botPlayerIndex !== null && game.currentTurn === botPlayerIndex && game.phase !== 'game_over';
    if (!isBotTurn || rolling || pawnMove) {
      if (botTimerRef.current !== null) window.clearTimeout(botTimerRef.current);
      botTimerRef.current = null;
      botActionKeyRef.current = '';
      return;
    }

    const player = game.players[botPlayerIndex];
    const pending = game.pendingAction;
    const key = [game.phase, game.currentTurn, game.round, player.position, game.hasRolledThisTurn, game.lastDice,
      pending?.type ?? '', pending && 'card' in pending ? pending.card.id : '',
      pending?.type === 'question' ? pending.chosenOption ?? '' : '',
      pending?.type === 'trivia_question' ? pending.chosenIndex ?? '' : '',
      mysteryRevealed, game.freePartPending, game.canBuildThisTurn, game.builtThisTurn, builderTarget ?? ''].join(':');
    if (botActionKeyRef.current === key) return;
    if (botTimerRef.current !== null) window.clearTimeout(botTimerRef.current);
    botActionKeyRef.current = key;

    let action: (() => void) | null = null;
    if (game.phase === 'roll_off') action = () => rollForStarter(true);
    else if (pending?.type === 'pick_card') action = () => pickBoardCard(pending.deck, true);
    else if (pending?.type === 'question') {
      action = pending.chosenOption === null
        ? () => {
            const options = pending.displayOptions ?? pending.card.options;
            chooseAnswer(options[Math.floor(Math.random() * options.length)], true);
          }
        : () => continueCardTurn(true);
    } else if (pending?.type === 'trivia_question') {
      action = pending.chosenIndex === null
        ? () => chooseTriviaAnswer(Math.floor(Math.random() * pending.displayChoices.length), true)
        : () => continueCardTurn(true);
    } else if (pending?.type === 'mystery') {
      action = mysteryRevealed ? () => continueCardTurn(true) : () => revealMystery(true);
    } else if (pending?.type === 'donate') action = () => chooseDonation('bank', true);
    else if (game.phase === 'playing' && !game.hasRolledThisTurn) action = () => rollDie(true);
    else if (game.phase === 'playing' && game.hasRolledThisTurn && !game.builtThisTurn && (game.freePartPending || game.canBuildThisTurn || game.allowBuildAnyTurn)) {
      const canAfford = VILLAGE_PARTS.filter((part) => player.inventory[part.id] < 1 && (game.freePartPending || player.money >= part.cost));
      const nextPart = canAfford.slice().sort((left, right) => {
        const leftOwned = player.inventory[left.id] > 0 ? 1 : 0;
        const rightOwned = player.inventory[right.id] > 0 ? 1 : 0;
        return leftOwned - rightOwned || left.cost - right.cost;
      })[0];
      action = nextPart ? () => buyPartFor(botPlayerIndex, nextPart.id, true) : () => finishTurn(true);
    } else if (game.phase === 'playing' && game.hasRolledThisTurn) action = () => finishTurn(true);

    if (!action) return;
    botTimerRef.current = window.setTimeout(() => {
      botTimerRef.current = null;
      action?.();
    }, 850);
  }, [onlineSession, botPlayerIndex, game, rolling, pawnMove, mysteryRevealed, builderTarget]);

  return (
    <main className="game-screen">
      <header className="game-header">
        <div className="game-brand"><span className="game-brand-mark">✦</span><strong>Bayanihan Builders</strong><small>Automated banker</small></div>
        
        <div className="game-header-actions">
          {onlineSession && <button className="game-header-button online-room-code" onClick={() => shareRoomCode(onlineSession.roomCode)} type="button">Room {onlineSession.roomCode} · {onlineRoomPlayerCount}/{onlineSession.playerLimit} joined</button>}
          <span className="game-save-status" aria-live="polite">{saveReady && <><Check size={14} /> Saved here</>}</span>
          <button className="game-header-button" onClick={() => setShowRules(true)} type="button"><BookOpen size={15} /> Rules</button>
          <button className="game-header-button sound-button" onClick={onToggleSound} type="button" aria-label={muted ? 'Turn sound on' : 'Turn sound off'}>{muted ? <VolumeX size={16} /> : <Volume2 size={16} />}</button>
          <button className="game-header-button" onClick={onQuit} type="button"><Home size={15} /> Home</button>
        </div>
      </header>

      <div className="game-layout">
        <section className="board-column">
          <div className="board-stage">
            <ExactBayanihanBoard
              game={game}
              highlightSpaceId={selectedSpace?.id ?? (game.phase === 'playing' && game.hasRolledThisTurn && !rolling && !pawnMove ? game.players[game.currentTurn].position : null)}
              pendingCardPick={cardPickAction?.deck ?? null}
              questionCardsRemaining={game.questionOrder.length}
              mysteryCardsRemaining={game.mysteryOrder.length}
              moveAnimation={pawnMove}
              isMoving={rolling || pawnMove !== null}
              onSelectSpace={setSelectedSpace}
              onPickCard={pickBoardCard}
              onOpenBuilder={openBuilder}
              onMoveComplete={completePawnMove}
            />
            {diceThrow && <DiceThrowOverlay value={diceThrow.value} phase={diceThrow.phase} durationMs={getDiceRollDuration()} />}
          </div>
          <section className="turn-panel">
            <div className="turn-player">
              <span className="turn-avatar" style={{ background: activePlayer.color }} aria-hidden="true">{activePlayer.avatar}</span>
              <div><small>{game.phase === 'roll_off' ? 'Roll off for first turn' : game.hasRolledThisTurn ? 'Turn in progress' : 'Current builder'}</small><strong>{game.phase === 'game_over' ? 'Game complete' : activePlayer.name}</strong></div>
            </div>
            <div className="turn-die"><PipDie value={game.lastDice ?? 1} rolling={rolling} size="sm" /></div>
            {game.phase === 'roll_off' ? (
              <div className="turn-controls"><p>{game.rollOff.every((roll) => roll === null) ? 'Each builder rolls once. Highest roll starts.' : canControlTurn ? activePlayer.name + ', roll to decide who starts.' : 'Waiting for ' + activePlayer.name + ' to roll.'}</p><button className="game-primary" disabled={!canControlTurn || rolling} onClick={() => rollForStarter()} type="button">Roll to start</button></div>
            ) : game.phase === 'game_over' ? (
              <button className="game-primary" onClick={onQuit} type="button">Back to home</button>
            ) : !game.hasRolledThisTurn ? (
              <button className="game-primary" disabled={!canControlTurn || rolling || pawnMove !== null} onClick={() => rollDie()} type="button">{onlineSession && !onlineGuestReady ? 'Waiting for builder…' : canControlTurn ? 'Roll die' : 'Waiting for ' + activePlayer.name}</button>
            ) : cardPickAction ? (
              <div className="turn-controls card-pick-controls" role="status">
                <p>{canControlTurn ? 'Pick the highlighted ' + (cardPickAction.deck === 'question' ? 'Question' : 'Mystery') + ' card from the middle of the board.' : 'Waiting for ' + activePlayer.name + ' to pick a card.'}</p>
              </div>
            ) : (
              <div className="turn-controls">
                {canControlTurn && canOpenBuilder && !game.builtThisTurn && <button className="game-secondary" onClick={() => openBuilder(game.currentTurn)} type="button">{game.freePartPending ? 'Choose free part' : 'Build Here'}</button>}
                <button className="game-primary" disabled={!canControlTurn || Boolean(game.pendingAction) || game.freePartPending || builderTarget !== null || rolling || pawnMove !== null} onClick={() => finishTurn()} type="button">{canControlTurn ? 'End turn' : 'Waiting for ' + activePlayer.name}</button>
              </div>
            )}
          </section>
        </section>

        <aside className="game-sidebar">
          {onlineSession && <VoiceChatControl roomCode={onlineSession.roomCode} participants={onlineParticipants} />}
          {game.players.map((player, index) => <PlayerSummary key={player.id} player={player} active={game.currentTurn === index} />)}
          <section className="banker-log">
            <div className="banker-log-heading"><strong>Banker’s log</strong><span>Latest first</span></div>
            <div className="banker-log-list" aria-live="polite">{game.logs.slice(0, 7).map((entry) => <p key={entry.id}>{entry.text}</p>)}</div>
          </section>
        </aside>
      </div>

      {questionAction && (
        <div className="game-modal-backdrop">
          <section className="game-modal question-modal" role="dialog" aria-modal="true" aria-labelledby="question-title">
            <p className="game-kicker">{questionAction.card.category ? questionAction.card.category + ' · ' + questionAction.card.region : questionAction.card.difficulty + ' Question · ₱' + questionAction.card.reward}</p>
            <h2 id="question-title">{questionAction.card.question}</h2>
            <div className="question-options">
              {(questionAction.displayOptions ?? questionAction.card.options).map((option, index) => {
                const isCorrectOption = questionAction.answerIndex === undefined ? option === questionAction.card.answer : index === questionAction.answerIndex;
                return (
                <button key={option} className={questionAction.chosenOption === null ? 'question-option' : isCorrectOption ? 'question-option correct' : option === questionAction.chosenOption ? 'question-option wrong' : 'question-option'} disabled={!canControlTurn || questionAction.chosenOption !== null} onClick={() => chooseAnswer(option)} type="button">
                  <span>{option}</span>{questionAction.chosenOption !== null && isCorrectOption && <b>✓</b>}
                </button>
                );
              })}
            </div>
            {questionAction.chosenOption !== null && (
              <div className={correctAnswer ? 'question-result correct' : 'question-result wrong'}>
                <strong>{correctAnswer ? 'Correct! ₱' + questionAction.card.reward + ' goes to ' + activePlayer.name + '.' : 'Not quite. No money this time.'}</strong>
                <span>{questionAction.card.explanation ?? 'The correct answer is: ' + questionAction.card.answer}</span>
                <button className="game-primary" disabled={!canControlTurn} onClick={() => continueCardTurn()} type="button">End turn</button>
              </div>
            )}
          </section>
        </div>
      )}

      {triviaQuestionAction && (
        <div className="game-modal-backdrop">
          <section className="game-modal trivia-question-modal" role="dialog" aria-modal="true" aria-labelledby="trivia-question-title">
            <p className="game-kicker">{triviaQuestionAction.card.category} · {triviaQuestionAction.card.region}</p>
            <h2 id="trivia-question-title">{triviaQuestionAction.card.question}</h2>
            <div className="question-options">
              {triviaQuestionAction.displayChoices.map((choice, index) => {
                const answered = triviaQuestionAction.chosenIndex !== null;
                const correctChoice = index === triviaQuestionAction.answerIndex;
                const selectedWrong = index === triviaQuestionAction.chosenIndex && !correctChoice;
                return (
                  <button
                    key={choice}
                    className={'question-option' + (answered && correctChoice ? ' correct' : '') + (selectedWrong ? ' wrong' : '')}
                    disabled={!canControlTurn || answered}
                    onClick={() => chooseTriviaAnswer(index)}
                    type="button"
                  >
                    <span>{choice}</span>{answered && correctChoice && <b>✓</b>}
                  </button>
                );
              })}
            </div>
            {triviaQuestionAction.chosenIndex !== null && (
              <div className={triviaQuestionAction.chosenIndex === triviaQuestionAction.answerIndex ? 'question-result correct' : 'question-result wrong'}>
                <strong>{triviaQuestionAction.chosenIndex === triviaQuestionAction.answerIndex ? 'Correct!' : 'Not quite.'}</strong>
                <span>{triviaQuestionAction.card.explanation}</span>
                <button className="game-primary" disabled={!canControlTurn} onClick={() => continueCardTurn()} type="button">End turn</button>
              </div>
            )}
          </section>
        </div>
      )}

      {mysteryAction && (
        <div className="game-modal-backdrop">
          <section className="game-modal mystery-modal" role="dialog" aria-modal="true" aria-labelledby="mystery-title">
            <div className="mystery-stamp">MYSTERY</div>
            <p className="game-kicker">A surprise for {activePlayer.name}</p>
            <h2 id="mystery-title">{mysteryRevealed ? mysteryAction.card.title : 'A mystery awaits...'}</h2>
            <p className="game-modal-copy">{mysteryRevealed ? mysteryAction.card.text : 'Turn over the card to discover what the banker has for you.'}</p>
            {mysteryRevealed && <div className={'mystery-result ' + mysteryAction.card.kind}>{mysteryOutcome}</div>}
            {!mysteryRevealed
              ? <button className="game-primary full" disabled={!canControlTurn} onClick={() => revealMystery()} type="button">Reveal card</button>
              : <button className="game-primary full" disabled={!canControlTurn} onClick={() => continueCardTurn()} type="button">End turn</button>}
          </section>
        </div>
      )}

      {donateAction && (
        <div className="game-modal-backdrop">
          <section className="game-modal donate-modal" role="dialog" aria-modal="true" aria-labelledby="donate-title">
            <p className="game-kicker">Give to the community</p>
            <h2 id="donate-title">Donate up to ₱{donateAction.amount}</h2>
            <p className="game-modal-copy">{activePlayer.name} has ₱{activePlayer.money}. Choose where the donation goes.</p>
            <div className="donate-actions">
              {game.players.filter((player) => player.id !== game.currentTurn).map((player) => (
                <button key={player.id} className="game-secondary" disabled={!canControlTurn} onClick={() => chooseDonation(player.id)} type="button">Give to {player.name}</button>
              ))}
              <button className="game-primary" disabled={!canControlTurn} onClick={() => chooseDonation('bank')} type="button">Give to banker</button>
            </div>
          </section>
        </div>
      )}

      {builderTarget !== null && <BuildHereModal game={game} target={builderTarget} onClose={() => { if (!game.freePartPending) setBuilderTarget(null); }} onBuy={buyPart} />}
      {selectedSpace && <SpaceDetails space={selectedSpace} onClose={() => setSelectedSpace(null)} />}
      {showRules && <RulesModal onClose={() => setShowRules(false)} />}
      {game.phase === 'game_over' && game.winner && (
        <div className="game-modal-backdrop">
          {!localPlayerLost && <WinConfetti />}
          <section className={'game-modal win-modal' + (localPlayerLost ? ' win-modal-loss' : '')} role="dialog" aria-modal="true" aria-labelledby="win-title">
            <div className="win-badge">{game.winner.winnerIdx === 'tie' ? '🤝' : localPlayerLost ? '😢' : '🏆'}</div>
            <p className="game-kicker">{localPlayerLost ? 'Better luck next time' : 'Village complete'}</p>
            <h2 id="win-title">{game.winner.winnerIdx === 'tie' ? 'Bayanihan draw!' : game.players[game.winner.winnerIdx].name + ' wins!'}</h2>
            <p className="game-modal-copy">{game.winner.reason}</p>
            <button className="game-primary full" onClick={onQuit} type="button">Back to home</button>
          </section>
        </div>
      )}
      {notice && <div className="game-toast" role="status" aria-live="polite">{notice}</div>}
    </main>
  );
}

