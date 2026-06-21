// Arrow Maze Puzzle Game Logic
import {
  Direction,
  MazeCell,
  MazeGrid,
  tracePath,
  isPathComplete,
  rotateArrow,
} from '../data/mazeGenerator';

interface Arrow {
  row: number;
  col: number;
  direction: ArrowDirection;
  type: 'single' | 'double' | 'triple';
}

type ArrowDirection = 'up' | 'right' | 'down' | 'left';

export function getArrowRotation(direction: ArrowDirection): number {
  const rotations: Record<ArrowDirection, number> = {
    up: 0,
    right: 90,
    down: 180,
    left: 270,
  };
  return rotations[direction];
}

export function getOppositeDirection(direction: ArrowDirection): ArrowDirection {
  const opposite: Record<ArrowDirection, ArrowDirection> = {
    up: 'down',
    down: 'up',
    left: 'right',
    right: 'left',
  };
  return opposite[direction];
}

export function calculatePath(arrow: Arrow, gridSize: number): Array<{ row: number; col: number }> {
  const path: Array<{ row: number; col: number }> = [];
  let currentRow = arrow.row;
  let currentCol = arrow.col;
  let count = 0;
  const maxSteps = gridSize * 2;

  const directionMap: Record<ArrowDirection, { row: number; col: number }> = {
    up: { row: -1, col: 0 },
    down: { row: 1, col: 0 },
    left: { row: 0, col: -1 },
    right: { row: 0, col: 1 },
  };

  const direction = directionMap[arrow.direction];
  const steps = arrow.type === 'single' ? 1 : arrow.type === 'double' ? 2 : 3;

  while (count < maxSteps) {
    currentRow += direction.row;
    currentCol += direction.col;

    if (currentRow < 0 || currentRow >= gridSize || currentCol < 0 || currentCol >= gridSize) {
      break;
    }

    path.push({ row: currentRow, col: currentCol });
    count += steps;
  }

  return path;
}

export function checkCollisions(paths: Array<Array<{ row: number; col: number }>>, gridSize: number): number {
  const cellCount: Record<string, number> = {};

  paths.forEach((path) => {
    path.forEach((cell) => {
      const key = `${cell.row},${cell.col}`;
      cellCount[key] = (cellCount[key] || 0) + 1;
    });
  });

  return Object.values(cellCount).filter((count) => count > 1).length;
}

export function calculateScore(
  levelScore: number,
  movesLeft: number,
  timeLeft: number,
  hintsUsed: number,
  collisions: number
): number {
  let score = levelScore;

  // Bonus for moves left
  score += movesLeft * 10;

  // Bonus for time left (scale it down)
  score += Math.floor(timeLeft / 10);

  // Penalty for hints used
  score -= hintsUsed * 50;

  // Penalty for collisions
  score -= collisions * 25;

  return Math.max(score, 10); // Minimum score of 10
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function getRewardCoins(levelNumber: number, difficulty: string): number {
  const baseCoins = 10;
  const levelBonus = Math.floor(levelNumber / 10);
  const difficultyMultiplier = 
    difficulty === 'easy' ? 1 : 
    difficulty === 'medium' ? 1.5 : 
    difficulty === 'hard' ? 2 : 2.5;

  return Math.floor((baseCoins + levelBonus) * difficultyMultiplier);
}
