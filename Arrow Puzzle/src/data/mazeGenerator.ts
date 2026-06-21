// Arrow directions: 0=up, 1=right, 2=down, 3=left
export type Direction = 0 | 1 | 2 | 3;
export type MazeCell = Direction | null;

export interface MazeGrid {
  grid: MazeCell[][];
  width: number;
  height: number;
  startPos: [number, number];
  endPos: [number, number];
}

export interface GameState {
  grid: MazeCell[][];
  playerPath: Array<[number, number]>;
  isComplete: boolean;
  moves: number;
}

const DIRECTIONS = {
  UP: 0 as Direction,
  RIGHT: 1 as Direction,
  DOWN: 2 as Direction,
  LEFT: 3 as Direction,
};

const DIRECTION_VECTORS = {
  0: { x: 0, y: -1 }, // UP
  1: { x: 1, y: 0 },  // RIGHT
  2: { x: 0, y: 1 },  // DOWN
  3: { x: -1, y: 0 }, // LEFT
};

/**
 * Generate a random arrow maze puzzle
 */
export function generateMaze(width: number, height: number, difficulty: number): MazeGrid {
  const grid: MazeCell[][] = [];

  // Initialize grid with random directions
  for (let y = 0; y < height; y++) {
    grid[y] = [];
    for (let x = 0; x < width; x++) {
      // Higher difficulty = more valid arrows, lower = more dead ends
      if (Math.random() < 0.85 + difficulty * 0.1) {
        grid[y][x] = Math.floor(Math.random() * 4) as Direction;
      } else {
        grid[y][x] = null;
      }
    }
  }

  // Set start and end positions
  const startPos: [number, number] = [0, Math.floor(height / 2)];
  const endPos: [number, number] = [width - 1, Math.floor(height / 2)];

  // Ensure start and end have arrows
  if (grid[startPos[1]][startPos[0]] === null) {
    grid[startPos[1]][startPos[0]] = DIRECTIONS.RIGHT;
  }
  if (grid[endPos[1]][endPos[0]] === null) {
    grid[endPos[1]][endPos[0]] = DIRECTIONS.RIGHT;
  }

  return { grid, width, height, startPos, endPos };
}

/**
 * Trace a path starting from a position following the arrows
 */
export function tracePath(
  grid: MazeCell[][],
  startX: number,
  startY: number,
  width: number,
  height: number,
  maxSteps: number = 1000
): Array<[number, number]> {
  const path: Array<[number, number]> = [[startX, startY]];
  let x = startX;
  let y = startY;
  let steps = 0;

  while (steps < maxSteps) {
    const direction = grid[y]?.[x];
    
    if (direction === null || direction === undefined) {
      break;
    }

    const vec = DIRECTION_VECTORS[direction];
    const nextX = x + vec.x;
    const nextY = y + vec.y;

    // Check bounds
    if (nextX < 0 || nextX >= width || nextY < 0 || nextY >= height) {
      break;
    }

    // Check for loops
    if (path.some(p => p[0] === nextX && p[1] === nextY)) {
      break;
    }

    x = nextX;
    y = nextY;
    path.push([x, y]);
    steps++;
  }

  return path;
}

/**
 * Check if a path connects start to end
 */
export function isPathComplete(
  path: Array<[number, number]>,
  endPos: [number, number]
): boolean {
  return path.some(p => p[0] === endPos[0] && p[1] === endPos[1]);
}

/**
 * Rotate an arrow at a position
 */
export function rotateArrow(direction: Direction | null): Direction | null {
  if (direction === null) return null;
  return ((direction + 1) % 4) as Direction;
}

/**
 * Get arrow unicode symbol
 */
export function getArrowSymbol(direction: Direction | null): string {
  const symbols = ['↑', '→', '↓', '←'];
  return direction !== null ? symbols[direction] : '·';
}

/**
 * Generate levels with increasing difficulty
 */
export function generateLevel(levelNumber: number): MazeGrid {
  const baseDifficulty = Math.min(0.5 + (levelNumber * 0.05), 1);
  
  // Increase grid size every 10 levels
  const sizeIncrease = Math.floor(levelNumber / 10);
  const width = Math.min(6 + sizeIncrease, 12);
  const height = Math.min(5 + sizeIncrease, 10);

  return generateMaze(width, height, baseDifficulty);
}
