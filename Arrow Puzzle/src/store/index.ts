import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GameState, Settings, Achievement } from '../types';

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

// ─── Game Store ───────────────────────────────────────────────────────────────
interface GameStore extends GameState {
  setCurrentLevel: (level: number) => void;
  setScore: (score: number) => void;
  addScore: (points: number) => void;
  setHealth: (health: number) => void;
  decreaseHealth: (amount?: number) => void;
  setMoves: (moves: number) => void;
  decreaseMoves: () => void;
  setHintsUsed: (hints: number) => void;
  useHint: () => void;
  completeLevel: () => void;
  resetLevel: () => void;
  earnCoins: (amount: number) => void;
  spendCoins: (amount: number) => boolean;
  addCoins: (amount: number) => void;
  removeCoins: (amount: number) => void;
  updateStreak: () => void;
  incrementLevelsPlayed: () => void;
}

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      currentLevel: 1,
      score: 0,
      health: 3,
      moves: 0,
      hintsUsed: 0,
      completedLevels: [],
      totalScore: 0,
      coins: 0,
      totalCoinsEarned: 0,
      dailyStreak: 0,
      lastPlayDate: '',
      totalLevelsPlayed: 0,

      setCurrentLevel: (level) => set({ currentLevel: level }),
      setScore: (score) => set({ score }),
      addScore: (points) => set((state) => ({
        score: state.score + points,
        totalScore: state.totalScore + points,
      })),
      setHealth: (health) => set({ health }),
      decreaseHealth: (amount = 1) => set((state) => ({
        health: Math.max(0, state.health - amount),
      })),
      setMoves: (moves) => set({ moves }),
      decreaseMoves: () => set((state) => ({
        moves: Math.max(0, state.moves - 1),
      })),
      setHintsUsed: (hints) => set({ hintsUsed: hints }),
      useHint: () => set((state) => ({ hintsUsed: state.hintsUsed + 1 })),
      completeLevel: () => set((state) => ({
        completedLevels: state.completedLevels.includes(state.currentLevel)
          ? state.completedLevels
          : [...state.completedLevels, state.currentLevel],
        currentLevel: state.currentLevel + 1,
        totalLevelsPlayed: state.totalLevelsPlayed + 1,
      })),
      resetLevel: () => set({ score: 0, health: 3, moves: 0, hintsUsed: 0 }),

      earnCoins: (amount) => set((state) => ({
        coins: state.coins + amount,
        totalCoinsEarned: state.totalCoinsEarned + amount,
      })),
      spendCoins: (amount) => {
        const state = get();
        if (state.coins < amount) return false;
        set({ coins: state.coins - amount });
        return true;
      },
      addCoins: (amount) => set((state) => ({
        coins: state.coins + amount,
        totalCoinsEarned: state.totalCoinsEarned + amount,
      })),
      removeCoins: (amount) => set((state) => ({
        coins: Math.max(0, state.coins - amount),
      })),

      updateStreak: () => set((state) => {
        const today = todayISO();
        if (state.lastPlayDate === today) return {};
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yISO = yesterday.toISOString().slice(0, 10);
        const streak = state.lastPlayDate === yISO ? state.dailyStreak + 1 : 1;
        return { dailyStreak: streak, lastPlayDate: today };
      }),
      incrementLevelsPlayed: () => set((state) => ({
        totalLevelsPlayed: state.totalLevelsPlayed + 1,
      })),
    }),
    {
      name: 'game-storage-v3',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

// ─── Settings Store ───────────────────────────────────────────────────────────
interface SettingsStore extends Settings {
  updateSettings: (settings: Partial<Settings>) => void;
  toggleSound: () => void;
  toggleVibration: () => void;
  toggleDarkMode: () => void;
  setMusicVolume: (volume: number) => void;
  setSoundVolume: (volume: number) => void;
  removeAds: () => void;
  markAppRated: () => void;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      soundEnabled: true,
      vibrationEnabled: true,
      darkMode: false,
      musicVolume: 0.7,
      soundVolume: 0.8,
      language: 'en',
      showHints: true,
      animationsEnabled: true,
      adsRemoved: false,
      hasRatedApp: false,

      updateSettings: (settings) => set(settings),
      toggleSound: () => set((state) => ({ soundEnabled: !state.soundEnabled })),
      toggleVibration: () => set((state) => ({ vibrationEnabled: !state.vibrationEnabled })),
      toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),
      setMusicVolume: (volume) => set({ musicVolume: volume }),
      setSoundVolume: (volume) => set({ soundVolume: volume }),
      removeAds: () => set({ adsRemoved: true }),
      markAppRated: () => set({ hasRatedApp: true }),
    }),
    {
      name: 'settings-storage-v2',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

// ─── Achievement Store ────────────────────────────────────────────────────────
interface AchievementStore {
  achievements: Achievement[];
  unlockAchievement: (achievementId: string) => void;
  getUnlockedCount: () => number;
}

export const useAchievementStore = create<AchievementStore>()((set, get) => ({
  achievements: [
    { id: 'first-win',  title: 'First Victory',  description: 'Complete your first level',              icon: '🏆', isUnlocked: false },
    { id: 'level-10',   title: 'Climbing',        description: 'Reach level 10',                         icon: '🧗', isUnlocked: false },
    { id: 'level-50',   title: 'Persistent',      description: 'Reach level 50',                         icon: '⭐', isUnlocked: false },
    { id: 'level-100',  title: 'Legendary',       description: 'Reach level 100',                        icon: '👑', isUnlocked: false },
    { id: 'level-200',  title: 'Master',          description: 'Complete all 200 levels',                icon: '💎', isUnlocked: false },
    { id: 'perfect',    title: 'Perfect Clear',   description: 'Complete a level with full health',      icon: '❤️', isUnlocked: false },
    { id: 'coins-100',  title: 'Coin Saver',      description: 'Collect 100 coins',                      icon: '🪙', isUnlocked: false },
    { id: 'coins-1000', title: 'Coin Collector',  description: 'Collect 1000 coins total',               icon: '💰', isUnlocked: false },
    { id: 'streak-3',   title: 'On a Roll',       description: '3-day play streak',                      icon: '🔥', isUnlocked: false },
    { id: 'streak-7',   title: 'Weekly Warrior',  description: '7-day play streak',                      icon: '🌟', isUnlocked: false },
  ],
  unlockAchievement: (achievementId) => set((state) => ({
    achievements: state.achievements.map((ach) =>
      ach.id === achievementId ? { ...ach, isUnlocked: true, unlockedAt: new Date() } : ach
    ),
  })),
  getUnlockedCount: () => get().achievements.filter((ach) => ach.isUnlocked).length,
}));
