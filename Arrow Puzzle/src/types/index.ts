export type ArrowDirection = 'up' | 'down' | 'left' | 'right';
export type ArrowType = 'single' | 'double' | 'triple';

export interface Arrow {
  id: string;
  direction: ArrowDirection;
  type: ArrowType;
  row: number;
  col: number;
}

export interface GameTile {
  id: string;
  row: number;
  col: number;
  isSelected: boolean;
  isPath: boolean;
  arrowCount: number;
}

export interface Level {
  id: number;
  title: string;
  description: string;
  arrows: Arrow[];
  gridSize: number;
  timeLimit?: number;
  moves: number;
  targetScore: number;
  hintsAvailable: number;
}

export interface GameState {
  currentLevel: number;
  score: number;
  health: number;
  moves: number;
  hintsUsed: number;
  completedLevels: number[];
  totalScore: number;
  coins: number;            // current spendable coin balance
  totalCoinsEarned: number; // all-time earned
  dailyStreak: number;
  lastPlayDate: string;     // 'YYYY-MM-DD'
  totalLevelsPlayed: number;
}

export interface Settings {
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  darkMode: boolean;
  musicVolume: number;
  soundVolume: number;
  language: string;
  showHints: boolean;
  animationsEnabled: boolean;
  adsRemoved: boolean;      // one-time purchase
  hasRatedApp: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt?: Date;
  isUnlocked: boolean;
}

export type AdType = 'banner' | 'interstitial' | 'rewarded';
