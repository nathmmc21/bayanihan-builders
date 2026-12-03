import { BoardSpace } from '../types/game';

/**
 * Exact 40-space Bayanihan Builders board layout moving clockwise from GO (index 0).
 */
export const BOARD_SPACES: BoardSpace[] = [
  // Bottom Row (Right to Left: 0 -> 9)
  { id: 0, name: 'GO', type: 'go', culturalNote: 'Start of the Bayanihan journey!', description: 'Safe space & unlocks BUILD HERE.' },
  { id: 1, name: 'Patintero', type: 'money', amount: 50, culturalNote: 'Classic Filipino street tag game testing speed & teamwork.', description: 'Traditional game bonus! Automatically collect ₱50.' },
  { id: 2, name: 'MYSTERY', type: 'mystery', culturalNote: 'Mystery cards mix Filipino Trivia questions with money surprises.', description: 'Draw a Mystery card: answer Trivia or gain or lose money.' },
  { id: 3, name: 'Bahay-Bahayan', type: 'money', amount: 20, culturalNote: 'Beloved childhood roleplay of building a caring home.', description: 'Traditional game bonus! Automatically collect ₱20.' },
  { id: 4, name: 'QUESTION', type: 'question', culturalNote: 'Test your knowledge of Philippine traditions & folklore.', description: 'Answer a Filipino cultural question to earn ₱20, ₱50, or ₱100.' },
  { id: 5, name: 'STAY', type: 'stay', culturalNote: 'Pause and rest with neighbors at the barangay.', description: 'Rest in the barangay. Miss your next turn.' },
  { id: 6, name: 'Langit-Lupa', type: 'money', amount: 50, culturalNote: 'Chasing game where elevated spots mean "heaven" (safe).', description: 'Traditional game bonus! Automatically collect ₱50.' },
  { id: 7, name: 'QUESTION', type: 'question', culturalNote: 'Test your knowledge of Philippine traditions & folklore.', description: 'Answer a Filipino cultural question to earn ₱20, ₱50, or ₱100.' },
  { id: 8, name: 'MYSTERY', type: 'mystery', culturalNote: 'Mystery cards mix Filipino Trivia questions with money surprises.', description: 'Draw a Mystery card: answer Trivia or gain or lose money.' },
  { id: 9, name: 'Sipa', type: 'money', amount: 20, culturalNote: 'Traditional kick-shuttlecock game of agility & balance.', description: 'Traditional game bonus! Automatically collect ₱20.' },

  // Left Column (Bottom to Top: 10 -> 19)
  { id: 10, name: 'Your Home', type: 'home', culturalNote: 'A warm, safe sanctuary in your bayan.', description: 'Safe space! Destination for Go Back Home. Unlocks BUILD HERE!' },
  { id: 11, name: 'Tagu-taguan', type: 'money', amount: 50, culturalNote: 'Moonlit hide-and-seek played across Filipino neighborhoods.', description: 'Traditional game bonus! Automatically collect ₱50.' },
  { id: 12, name: 'QUESTION', type: 'question', culturalNote: 'Test your knowledge of Philippine traditions & folklore.', description: 'Answer a Filipino cultural question to earn ₱20, ₱50, or ₱100.' },
  { id: 13, name: 'Step Forward 2', type: 'step_forward', steps: 2, culturalNote: 'A helpful push forward from your community!', description: 'Move forward 2 spaces.' },
  { id: 14, name: 'MYSTERY', type: 'mystery', culturalNote: 'Mystery cards mix Filipino Trivia questions with money surprises.', description: 'Draw a Mystery card: answer Trivia or gain or lose money.' },
  { id: 15, name: 'Jack en Poy', type: 'money', amount: 20, culturalNote: 'Filipino rock-paper-scissors accompanied by a rhythmic chant.', description: 'Traditional game bonus! Automatically collect ₱20.' },
  { id: 16, name: 'QUESTION', type: 'question', culturalNote: 'Test your knowledge of Philippine traditions & folklore.', description: 'Answer a Filipino cultural question to earn ₱20, ₱50, or ₱100.' },
  { id: 17, name: 'MYSTERY', type: 'mystery', culturalNote: 'Mystery cards mix Filipino Trivia questions with money surprises.', description: 'Draw a Mystery card: answer Trivia or gain or lose money.' },
  { id: 18, name: 'Gato-Gataan', type: 'money', amount: 50, culturalNote: 'Traditional playground chase game enjoyed by kids.', description: 'Traditional game bonus! Automatically collect ₱50.' },
  { id: 19, name: 'QUESTION', type: 'question', culturalNote: 'Test your knowledge of Philippine traditions & folklore.', description: 'Answer a Filipino cultural question to earn ₱20, ₱50, or ₱100.' },

  // Top Row (Left to Right: 20 -> 29)
  { id: 20, name: 'Bayanihan Benefits', type: 'bayanihan', culturalNote: 'The spirit of communal unity rewards you generously!', description: 'STAR SPACE! Receive ANY ONE village part for FREE!' },
  { id: 21, name: 'Step Forward 5', type: 'step_forward', steps: 5, culturalNote: 'Bayanihan momentum carries you 5 spaces ahead!', description: 'Move forward 5 spaces.' },
  { id: 22, name: 'Sungka', type: 'money', amount: 50, culturalNote: 'Wooden mancala-style strategy board game with cowrie shells.', description: 'Traditional game bonus! Automatically collect ₱50.' },
  { id: 23, name: 'QUESTION', type: 'question', culturalNote: 'Test your knowledge of Philippine traditions & folklore.', description: 'Answer a Filipino cultural question to earn ₱20, ₱50, or ₱100.' },
  { id: 24, name: 'STAY', type: 'stay', culturalNote: 'Take a breather at the town plaza.', description: 'Take a breather at the plaza. Miss your next turn.' },
  { id: 25, name: 'MYSTERY', type: 'mystery', culturalNote: 'Mystery cards mix Filipino Trivia questions with money surprises.', description: 'Draw a Mystery card: answer Trivia or gain or lose money.' },
  { id: 26, name: 'REFUND', type: 'refund', amount: 100, culturalNote: 'Community maintenance contribution to the treasury.', description: 'Refund ₱100 back to the Banker.' },
  { id: 27, name: 'QUESTION', type: 'question', culturalNote: 'Test your knowledge of Philippine traditions & folklore.', description: 'Answer a Filipino cultural question to earn ₱20, ₱50, or ₱100.' },
  { id: 28, name: 'MYSTERY', type: 'mystery', culturalNote: 'Mystery cards mix Filipino Trivia questions with money surprises.', description: 'Draw a Mystery card: answer Trivia or gain or lose money.' },
  { id: 29, name: 'Agawan Base', type: 'money', amount: 50, culturalNote: 'High-energy team capture-the-base game.', description: 'Traditional game bonus! Automatically collect ₱50.' },

  // Right Column (Top to Bottom: 30 -> 39)
  { id: 30, name: 'Go Back Home!', type: 'go_back_home', culturalNote: 'Unexpected detour! Head straight back to Your Home.', description: 'Automatically move backwards to the "Your Home" space.' },
  { id: 31, name: 'QUESTION', type: 'question', culturalNote: 'Test your knowledge of Philippine traditions & folklore.', description: 'Answer a Filipino cultural question to earn ₱20, ₱50, or ₱100.' },
  { id: 32, name: 'Step Forward 10', type: 'step_forward', steps: 10, culturalNote: 'Huge fiesta leap! Zoom 10 spaces forward!', description: 'Move forward 10 spaces!' },
  { id: 33, name: 'MYSTERY', type: 'mystery', culturalNote: 'Mystery cards mix Filipino Trivia questions with money surprises.', description: 'Draw a Mystery card: answer Trivia or gain or lose money.' },
  { id: 34, name: 'Tak-Tak Buro', type: 'money', amount: 100, culturalNote: 'Regional traditional Filipino game of skill.', description: 'Traditional game bonus! Automatically collect ₱100.' },
  { id: 35, name: 'QUESTION', type: 'question', culturalNote: 'Test your knowledge of Philippine traditions & folklore.', description: 'Answer a Filipino cultural question to earn ₱20, ₱50, or ₱100.' },
  { id: 36, name: 'DONATE', type: 'donate', amount: 100, culturalNote: 'Practice generosity by sharing with your opponent or the bank.', description: 'Donate ₱100 to either your opponent or the Banker.' },
  { id: 37, name: 'MYSTERY', type: 'mystery', culturalNote: 'Mystery cards mix Filipino Trivia questions with money surprises.', description: 'Draw a Mystery card: answer Trivia or gain or lose money.' },
  { id: 38, name: 'Palang Tawa', type: 'money', amount: 100, culturalNote: 'Joyful traditional Filipino game filled with laughter.', description: 'Traditional game bonus! Automatically collect ₱100.' },
  { id: 39, name: 'JACKPOT', type: 'jackpot', amount: 500, culturalNote: 'Grand Barangay Fiesta blessing!', description: 'JACKPOT! Receive ₱500 from the Bank!' },
];
