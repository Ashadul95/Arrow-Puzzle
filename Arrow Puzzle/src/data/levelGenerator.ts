import { Level, Arrow, ArrowDirection, ArrowType } from '../types';

const directions: ArrowDirection[] = ['up', 'down', 'left', 'right'];
const arrowTypes: ArrowType[] = ['single', 'double', 'triple'];

function getRandomDirection(): ArrowDirection {
  return directions[Math.floor(Math.random() * directions.length)];
}

function getRandomArrowType(level: number): ArrowType {
  if (level < 50) return 'single';
  if (level < 100) return arrowTypes[Math.floor(Math.random() * 2)];
  return arrowTypes[Math.floor(Math.random() * arrowTypes.length)];
}

function getDifficultyLevel(level: number): 'easy' | 'medium' | 'hard' | 'expert' {
  if (level <= 50) return 'easy';
  if (level <= 100) return 'medium';
  if (level <= 150) return 'hard';
  return 'expert';
}

function getGridSize(level: number): number {
  if (level <= 30) return 3;
  if (level <= 75) return 4;
  if (level <= 120) return 5;
  if (level <= 160) return 6;
  return 7;
}

function generateArrows(level: number, gridSize: number): Arrow[] {
  const arrows: Arrow[] = [];
  const arrowCount = Math.min(3 + Math.floor(level / 30), 8);

  for (let i = 0; i < arrowCount; i++) {
    const row = Math.floor(Math.random() * gridSize);
    const col = Math.floor(Math.random() * gridSize);
    
    arrows.push({
      id: `arrow-${level}-${i}`,
      direction: getRandomDirection(),
      type: getRandomArrowType(level),
      row,
      col,
    });
  }

  return arrows;
}

export function generateLevel(levelNumber: number): Level {
  const gridSize = getGridSize(levelNumber);
  const difficulty = getDifficultyLevel(levelNumber);
  const baseScore = 100 + levelNumber * 10;
  const moves = 20 + Math.floor(levelNumber / 10);
  const timeLimit = 180 - Math.floor(levelNumber / 5) * 5; // Decreases by 5 seconds per 5 levels

  return {
    id: levelNumber,
    title: `Level ${levelNumber}`,
    description: `Solve puzzle ${levelNumber}`,
    arrows: generateArrows(levelNumber, gridSize),
    gridSize,
    timeLimit: Math.max(60, timeLimit),
    moves,
    targetScore: baseScore,
    hintsAvailable: Math.max(1, 3 - Math.floor(difficulty === 'expert' ? 2 : difficulty === 'hard' ? 1 : 0)),
  };
}

export function generateAllLevels(count: number = 200): Level[] {
  const levels: Level[] = [];
  for (let i = 1; i <= count; i++) {
    levels.push(generateLevel(i));
  }
  return levels;
}

export function getLevelStats(level: number): {
  expectedPlayTime: number;
  bestScore: number;
  averageDifficulty: number;
} {
  const difficulty = getDifficultyLevel(level);
  const difficultyScore = difficulty === 'easy' ? 1 : difficulty === 'medium' ? 2 : difficulty === 'hard' ? 3 : 4;
  
  return {
    expectedPlayTime: 180 - Math.floor(level / 5) * 5,
    bestScore: (100 + level * 10) * 2,
    averageDifficulty: difficultyScore,
  };
}
