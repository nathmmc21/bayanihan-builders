import type { GameState } from '../types/game';

const SAVE_KEY = 'bayanihan-builders:autosave:v1';

export interface SavedBuilder {
  name: string;
  token: string;
}

export interface SavedGameSnapshot {
  version: 1;
  savedAt: number;
  builders: SavedBuilder[];
  game: GameState;
  mysteryRevealed: boolean;
  mysteryOutcome: string;
  botPlayerIndex?: number | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isSavedGame(value: unknown): value is SavedGameSnapshot {
  if (!isRecord(value) || value.version !== 1 || !Array.isArray(value.builders) || !isRecord(value.game)) return false;
  const game = value.game;
  const botPlayerIndex = value.botPlayerIndex;
  const validBotPlayerIndex = botPlayerIndex === undefined || botPlayerIndex === null || (
    typeof botPlayerIndex === 'number' && Number.isInteger(botPlayerIndex) &&
    botPlayerIndex >= 0 && botPlayerIndex < (Array.isArray(game.players) ? game.players.length : 0)
  );
  return (
    value.builders.length >= 2 && value.builders.length <= 4 &&
    value.builders.every((builder) => isRecord(builder) && typeof builder.name === 'string' && typeof builder.token === 'string') &&
    (game.phase === 'roll_off' || game.phase === 'playing' || game.phase === 'game_over') &&
    Array.isArray(game.players) && game.players.length === value.builders.length &&
    game.players.every((player) => isRecord(player) && typeof player.name === 'string' && typeof player.position === 'number') &&
    Array.isArray(game.logs) && typeof value.mysteryRevealed === 'boolean' && typeof value.mysteryOutcome === 'string' &&
    validBotPlayerIndex
  );
}

export function loadSavedGame(): SavedGameSnapshot | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isSavedGame(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function saveGame(snapshot: Omit<SavedGameSnapshot, 'version' | 'savedAt'>): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const saved: SavedGameSnapshot = { ...snapshot, version: 1, savedAt: Date.now() };
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(saved));
    return true;
  } catch {
    return false;
  }
}
