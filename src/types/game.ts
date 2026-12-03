export type SpaceType =
  | 'go'
  | 'money'
  | 'mystery'
  | 'question'
  | 'stay'
  | 'home'
  | 'step_forward'
  | 'bayanihan'
  | 'refund'
  | 'go_back_home'
  | 'donate'
  | 'jackpot';

export interface BoardSpace {
  id: number;
  name: string;
  type: SpaceType;
  amount?: number;
  steps?: number;
  culturalNote: string;
  description: string;
}

export type VillagePartId =
  | 'lot'
  | 'house'
  | 'tree'
  | 'water_pump'
  | 'farm_land'
  | 'people'
  | 'farm_animals'
  | 'plants';

export interface VillagePartDefinition {
  id: VillagePartId;
  name: string;
  cost: number;
  unit: string;
  requiresLot: boolean;
  desc: string;
}

export type Difficulty = 'Easy' | 'Average' | 'Difficult';

export interface QuestionCard {
  id: string;
  difficulty: Difficulty;
  reward: number;
  question: string;
  options: string[];
  answer: string;
  category?: string;
  region?: string;
  explanation?: string;
  shuffleOptions?: boolean;
}

export interface TriviaQuestion {
  id: string;
  category: string;
  region: string;
  question: string;
  choices: [string, string, string, string];
  answerIndex: number;
  explanation: string;
}

export type MysteryKind = 'trivia' | 'gain' | 'lose';

export interface MysteryCard {
  id: string;
  kind: MysteryKind;
  title: string;
  text: string;
  amount: number;
}

export interface BanknoteSpec {
  value: number;
  body: string;
  circle: string;
  corners: string;
  label: string;
}

export interface BanknoteBreakdown {
  value: number;
  count: number;
}

export interface PlayerState {
  id: number;
  name: string;
  isBot: boolean;
  color: string;
  avatar: string;
  position: number;
  money: number;
  skipTurns: number;
  inventory: Record<VillagePartId, number>;
  grid: Array<VillagePartId | null>;
  completedRound: number | null;
}

export type PendingAction =
  | { type: 'pick_card'; deck: 'question' | 'mystery' }
  | { type: 'question'; card: QuestionCard; chosenOption: string | null; displayOptions?: string[]; answerIndex?: number }
  | { type: 'trivia_question'; card: TriviaQuestion; displayChoices: [string, string, string, string]; answerIndex: number; chosenIndex: number | null }
  | { type: 'mystery'; card: MysteryCard }
  | { type: 'donate'; amount: number };

export interface WinnerInfo {
  winnerIdx: number | 'tie';
  reason: string;
}

export interface GameLogEntry {
  id: number;
  text: string;
}

export type GamePhase = 'roll_off' | 'playing' | 'game_over';
export type BankerMode = 'auto' | 'human';

export interface GameState {
  roomCode: string | null;
  vsBot: boolean;
  bankerMode: BankerMode;
  allowBuildAnyTurn: boolean;
  phase: GamePhase;
  round: number;
  startingTurn: number;
  currentTurn: number;
  rollOff: Array<number | null>;
  hasRolledThisTurn: boolean;
  lastDice: number | null;
  canBuildThisTurn: boolean;
  builtThisTurn?: boolean;
  freePartPending: boolean;
  pendingAction: PendingAction | null;
  questionOrder: string[];
  mysteryOrder: string[];
  questionDeckVersion?: number;
  mysteryDeckVersion?: number;
  winner: WinnerInfo | null;
  players: PlayerState[];
  logs: GameLogEntry[];
}
