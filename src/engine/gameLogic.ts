import { MYSTERY_DECK, QUESTION_DECK } from '../data/cards';
import { VILLAGE_PARTS } from '../data/villageParts';
import { BankerMode, GameState, VillagePartId } from '../types/game';

export function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 5 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

export function createEmptyInventory(): Record<VillagePartId, number> {
  return {
    lot: 0,
    house: 0,
    tree: 0,
    water_pump: 0,
    farm_land: 0,
    people: 0,
    farm_animals: 0,
    plants: 0,
  };
}

export function countCompletedCategories(inventory: Record<VillagePartId, number>): number {
  return VILLAGE_PARTS.filter((p) => (inventory[p.id] || 0) >= 1).length;
}

export function getMissingCost(inventory: Record<VillagePartId, number>): number {
  return VILLAGE_PARTS.reduce((sum, p) => sum + ((inventory[p.id] || 0) < 1 ? p.cost : 0), 0);
}

export function getGridPos(spaceId: number): { col: number; row: number } {
  if (spaceId <= 10) return { col: 11 - spaceId, row: 11 };
  if (spaceId <= 20) return { col: 1, row: 11 - (spaceId - 10) };
  if (spaceId <= 30) return { col: 1 + (spaceId - 20), row: 1 };
  return { col: 11, row: 1 + (spaceId - 30) };
}

export function createInitialGame(options?: {
  p1Name?: string;
  p2Name?: string;
  playerNames?: string[];
  vsBot?: boolean;
  bankerMode?: BankerMode;
  allowBuildAnyTurn?: boolean;
  roomCode?: string | null;
}): GameState {
  const p1Name = options?.p1Name?.trim() || 'Builder 1';
  const vsBot = options?.vsBot ?? false;
  const p2Name = vsBot ? 'Kapwa Bot' : options?.p2Name?.trim() || 'Builder 2';
  const playerNames = options?.playerNames?.length
    ? options.playerNames.map((name, index) => name.trim() || 'Builder ' + (index + 1))
    : [p1Name, p2Name];
  const colors = ['#e0473c', '#2563eb', '#e89a24', '#7c4dba'];
  const avatars = ['🐃', '⛵', '⭐', '🌼'];

  return {
    roomCode: options?.roomCode ?? null,
    vsBot,
    bankerMode: options?.bankerMode ?? 'auto',
    allowBuildAnyTurn: options?.allowBuildAnyTurn ?? true,
    phase: 'roll_off',
    round: 1,
    startingTurn: 0,
    currentTurn: 0,
    rollOff: Array(playerNames.length).fill(null),
    hasRolledThisTurn: false,
    lastDice: null,
    canBuildThisTurn: false,
    freePartPending: false,
    pendingAction: null,
    questionOrder: shuffleArray(QUESTION_DECK.map((c) => c.id)),
    mysteryOrder: shuffleArray(MYSTERY_DECK.map((c) => c.id)),
    questionDeckVersion: 2,
    mysteryDeckVersion: 3,
    winner: null,
    players: playerNames.map((name, index) => ({
        id: index,
        name,
        isBot: index === 1 && vsBot,
        color: colors[index % colors.length],
        avatar: index === 1 && vsBot ? '🤖' : avatars[index % avatars.length],
        position: 0,
        money: 0,
        skipTurns: 0,
        inventory: createEmptyInventory(),
        grid: Array(VILLAGE_PARTS.length).fill(null),
        completedRound: null,
      })),
    logs: [
      {
        id: Date.now(),
        text: `Welcome to Bayanihan Builders! Banker shuffled ${QUESTION_DECK.length} Question cards and ${MYSTERY_DECK.length} Mystery cards. Mystery cards include Trivia and money surprises. Roll to decide who starts!`,
      },
    ],
  };
}

export function advanceTurnState(prev: GameState): GameState {
  const nextTurn = (prev.currentTurn + 1) % prev.players.length;
  const roundCompleted = nextTurn === prev.startingTurn;

  if (roundCompleted) {
    const completed = prev.players.filter((player) => player.completedRound !== null);
    if (completed.length) {
      const earliestRound = Math.min(...completed.map((player) => player.completedRound ?? prev.round));
      const finishers = completed.filter((player) => player.completedRound === earliestRound);
      const mostMoney = Math.max(...finishers.map((player) => player.money));
      const finalists = finishers.filter((player) => player.money === mostMoney);
      const winner = finalists.length === 1 ? finalists[0] : null;
      const reason = winner
        ? `${winner.name} completed the village first!`
        : `${finalists.map((player) => player.name).join(' and ')} completed their villages with equal money. It is a Bayanihan draw!`;
      return {
        ...prev,
        phase: 'game_over',
        winner: { winnerIdx: winner?.id ?? 'tie', reason },
        logs: [{ id: Date.now(), text: winner ? `🏆 ${winner.name} WINS THE GAME!` : '🤝 BAYANIHAN DRAW!' }, ...prev.logs.slice(0, 39)],
      };
    }
  }

  return {
    ...prev,
    currentTurn: nextTurn,
    round: roundCompleted ? prev.round + 1 : prev.round,
    hasRolledThisTurn: false,
    canBuildThisTurn: false,
    freePartPending: false,
    pendingAction: null,
  };
}
