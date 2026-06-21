// ─────────────────────────────────────────────────────────────────────────────
//  Arrow Puzzle — Level Definitions
// ─────────────────────────────────────────────────────────────────────────────
export type Dir = 'U' | 'D' | 'L' | 'R';

export interface ArrowDef {
  id : string;
  col: number;
  row: number;
  dir: Dir;
}

export interface LevelDef {
  id    : number;
  name  : string;
  cols  : number;
  rows  : number;
  arrows: ArrowDef[];
}

// ─── Core free check ──────────────────────────────────────────────────────────
export function isFree(arrow: ArrowDef, active: ArrowDef[]): boolean {
  return !active.some(other => {
    if (other.id === arrow.id) return false;
    switch (arrow.dir) {
      case 'R': return other.row === arrow.row && other.col > arrow.col;
      case 'L': return other.row === arrow.row && other.col < arrow.col;
      case 'D': return other.col === arrow.col && other.row > arrow.row;
      case 'U': return other.col === arrow.col && other.row < arrow.row;
    }
  });
}

// ─── Direction assignment ─────────────────────────────────────────────────────
function assignDir(
  mask: number[][], c: number, r: number, rows: number, cols: number,
): Dir {
  const cell = mask[r]?.[c] ?? 0;
  if (cell === 2) return r < rows / 2 ? 'U' : 'D';

  const upFree    = !(mask[r - 1]?.[c]);
  const downFree  = !(mask[r + 1]?.[c]);
  const leftFree  = !(mask[r]?.[c - 1]);
  const rightFree = !(mask[r]?.[c + 1]);

  if (upFree || downFree || leftFree || rightFree) {
    const cx = cols / 2, cy = rows / 2;
    if (upFree    && !downFree && !leftFree && !rightFree) return 'U';
    if (downFree  && !upFree  && !leftFree && !rightFree) return 'D';
    if (leftFree  && !rightFree && !upFree && !downFree)  return 'L';
    if (rightFree && !leftFree  && !upFree && !downFree)  return 'R';
    if (rightFree && c >= cx) return 'R';
    if (leftFree  && c <  cx) return 'L';
    if (upFree    && r <  cy) return 'U';
    if (downFree  && r >= cy) return 'D';
    if (upFree)   return 'U';
    if (downFree) return 'D';
    if (leftFree) return 'L';
    return 'R';
  }
  // Interior: horizontal chains — even rows R, odd rows L
  return r % 2 === 0 ? 'R' : 'L';
}

function isSolvable(arrows: ArrowDef[]): boolean {
  let active = [...arrows];
  let iter = 0;
  while (active.length > 0 && iter < arrows.length + 1) {
    const free = active.filter(a => isFree(a, active));
    if (free.length === 0) return false;
    active = active.filter(a => a.id !== free[0].id);
    iter++;
  }
  return active.length === 0;
}

// ─── Shape builder ────────────────────────────────────────────────────────────
// '#' = arrow cell   'B' = body cell (U upper/D lower)   '.' = empty
function buildShape(id: number, name: string, template: string[]): LevelDef {
  const rows = template.length;
  const cols = Math.max(...template.map(r => r.length));

  const mask: number[][] = template.map(row =>
    Array.from({ length: cols }, (_, c) => {
      const ch = row[c] ?? '.';
      return ch === '#' ? 1 : ch === 'B' ? 2 : 0;
    }),
  );

  const arrows: ArrowDef[] = [];
  let idx = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!mask[r][c]) continue;
      arrows.push({ id: `${id}_${idx++}`, col: c, row: r, dir: assignDir(mask, c, r, rows, cols) });
    }
  }

  if (!isSolvable(arrows)) {
    const fallback = arrows.filter(a => {
      const up = !(mask[a.row - 1]?.[a.col]);
      const dn = !(mask[a.row + 1]?.[a.col]);
      const lf = !(mask[a.row]?.[a.col - 1]);
      const rt = !(mask[a.row]?.[a.col + 1]);
      return up || dn || lf || rt;
    });
    return { id, name, cols, rows, arrows: fallback };
  }
  return { id, name, cols, rows, arrows };
}

// ═══════════════════════════════════════════════════════════════════════════════
//  HAND-CRAFTED LEVELS 1-5  —  DENSE RECOGNISABLE SHAPES
// ═══════════════════════════════════════════════════════════════════════════════

// Level 1 · Butterfly  (20×16, ~250 arrows)
// Two large solid wings joined by a slim body (cols 9-10).
// Upper wings widest at rows 2-5; lower wings rows 11-14; waist rows 8-10.
function makeLevel1(): LevelDef {
  return buildShape(1, 'Butterfly', [
    '..#######BB#######..',   // 0
    '.########BB########.',   // 1
    '#########BB#########',   // 2
    '#########BB#########',   // 3
    '#########BB#########',   // 4
    '#########BB#########',   // 5
    '.########BB########.',   // 6
    '..#######BB#######..',   // 7
    '...######BB######...',   // 8  waist
    '...######BB######...',   // 9
    '...######BB######...',   // 10
    '..#######BB#######..',   // 11 lower wings
    '..#######BB#######..',   // 12
    '...######BB######...',   // 13
    '....#####BB#####....',   // 14
    '.........BB.........',   // 15 body tail
  ]);
}

// Level 2 · Car  (20×9, ~148 arrows)
// Narrow roof cab, full-width body, wheel-arch cutouts, wheel bumps.
function makeLevel2(): LevelDef {
  return buildShape(2, 'Car', [
    '......########......',   // 0  roof
    '....############....',   // 1  cabin
    '####################',   // 2
    '####################',   // 3  body
    '####################',   // 4
    '####################',   // 5
    '####################',   // 6
    '####.##########.####',   // 7  wheel arch gaps at col 4,15
    '.....##########.....',   // 8  wheel humps
  ]);
}

// Level 3 · House  (18×12, ~144 arrows)
// Triangular roof tapering to apex; solid rectangular walls.
function makeLevel3(): LevelDef {
  return buildShape(3, 'House', [
    '........##........',   // 0  apex
    '.......####.......',   // 1
    '......######......',   // 2
    '.....########.....',   // 3
    '....##########....',   // 4
    '...############...',   // 5
    '..##############..',   // 6
    '.################.',   // 7
    '##################',   // 8
    '##################',   // 9
    '##################',   // 10
    '##################',   // 11
  ]);
}

// Level 4 · Rocket  (12×18, ~172 arrows)
// Pointed nose cone, solid cylinder body, flared fins at base.
function makeLevel4(): LevelDef {
  return buildShape(4, 'Rocket', [
    '.....##.....',   // 0  tip
    '....####....',   // 1
    '...######...',   // 2
    '..########..',   // 3
    '.##########.',   // 4
    '############',   // 5
    '############',   // 6
    '############',   // 7
    '############',   // 8
    '############',   // 9
    '############',   // 10
    '############',   // 11
    '############',   // 12
    '.##########.',   // 13
    '..########..',   // 14
    '###......###',   // 15  fins
    '###......###',   // 16
    '##........##',   // 17
  ]);
}

// Level 5 · Shield  (20×14, ~190 arrows)
// Kite/pentagon shape — pointed top, wide rectangular base, fully filled.
function makeLevel5(): LevelDef {
  return buildShape(5, 'Shield', [
    '.........##.........',   // 0  tip
    '........####........',   // 1
    '.......######.......',   // 2
    '......########......',   // 3
    '.....##########.....',   // 4
    '....############....',   // 5
    '...##############...',   // 6
    '..################..',   // 7
    '.##################.',   // 8
    '####################',   // 9
    '####################',   // 10
    '####################',   // 11
    '####################',   // 12
    '####################',   // 13
  ]);
}

// ═══════════════════════════════════════════════════════════════════════════════
//  PROCEDURAL GENERATOR — levels 6-200
// ═══════════════════════════════════════════════════════════════════════════════
function mkRng(seed: number) {
  let s = (seed ^ 0xdeadbeef) >>> 0 || 1;
  return (): number => {
    s ^= s << 13; s ^= s >> 17; s ^= s << 5;
    return (s >>> 0) / 0x100000000;
  };
}
function ri(rng: () => number, lo: number, hi: number) {
  return lo >= hi ? lo : lo + Math.floor(rng() * (hi - lo + 1));
}

function gridSize(level: number): { cols: number; rows: number } {
  if (level <=  5) return { cols: 10, rows:  9 };
  if (level <= 10) return { cols: 12, rows: 11 };
  if (level <= 20) return { cols: 14, rows: 13 };
  if (level <= 35) return { cols: 16, rows: 15 };
  if (level <= 55) return { cols: 18, rows: 17 };
  if (level <= 80) return { cols: 20, rows: 19 };
  if (level <= 120) return { cols: 22, rows: 21 };
  if (level <= 160) return { cols: 24, rows: 23 };
  return                   { cols: 26, rows: 25 };
}

const SHAPE_NAMES = [
  'Butterfly','Car','House','Rocket','Shield',
  'Diamond','Star','Crown','Sail','Bolt',
  'Flame','Crystal','Tower','Arch','Prism',
  'Comet','Arrow','Castle','Crescent','Vortex',
  'Nova','Phoenix','Titan','Cipher','Maze',
];
function levelName(n: number): string {
  return n <= SHAPE_NAMES.length ? SHAPE_NAMES[n - 1] : `Puzzle ${n}`;
}

function generateLevel(n: number): LevelDef {
  const { cols, rows } = gridSize(n);
  const rng = mkRng(n * 1337 + 7919);
  const complexity = Math.min(14, Math.floor((n - 6) / 6) + 2);

  let idC = 0;
  const mkId = () => `g${n}_${idC++}`;
  const occupied = new Set<string>();
  const arrows: ArrowDef[] = [];

  function add(col: number, row: number, dir: Dir) {
    if (col < 0 || col >= cols || row < 0 || row >= rows) return;
    const k = `${col},${row}`;
    if (occupied.has(k)) return;
    occupied.add(k);
    arrows.push({ id: mkId(), col, row, dir });
  }

  const topR = ri(rng, 1, 2);
  const botR = rows - 1 - ri(rng, 1, 2);
  const lefC = ri(rng, 1, 2);
  const rigC = cols - 1 - ri(rng, 1, 2);

  for (let c = lefC + 1; c < rigC; c++) add(c, topR, 'U');
  for (let c = lefC + 1; c < rigC; c++) add(c, botR, 'D');
  for (let r = topR + 1; r < botR; r++) add(lefC, r, 'L');
  for (let r = topR + 1; r < botR; r++) add(rigC, r, 'R');

  for (let p = 0; p < ri(rng, 2, Math.min(6, complexity)); p++) {
    const side = ri(rng, 0, 3);
    const depth = ri(rng, 1, Math.min(4, complexity));
    if (side === 0) { const mc = ri(rng, lefC+2, rigC-2); for (let d=1;d<=depth;d++) add(mc, topR-d, 'U'); }
    else if (side === 1) { const mc = ri(rng, lefC+2, rigC-2); for (let d=1;d<=depth;d++) add(mc, botR+d, 'D'); }
    else if (side === 2) { const mr = ri(rng, topR+2, botR-2); for (let d=1;d<=depth;d++) add(lefC-d, mr, 'L'); }
    else { const mr = ri(rng, topR+2, botR-2); for (let d=1;d<=depth;d++) add(rigC+d, mr, 'R'); }
  }

  for (let ci = 0; ci < complexity; ci++) {
    const chainLen = ri(rng, 2, Math.min(7, complexity + 2));
    if (rng() < 0.55) {
      const row = ri(rng, topR+1, botR-1);
      const sc = ri(rng, lefC+1, rigC-chainLen-1);
      for (let j = 0; j < chainLen; j++) add(sc+j, row, 'L');
    } else {
      const col = ri(rng, lefC+1, rigC-1);
      const sr = ri(rng, topR+1, botR-chainLen-1);
      for (let j = 0; j < chainLen; j++) add(col, sr+j, 'D');
    }
  }

  if (!isSolvable(arrows)) {
    const fb = arrows.filter(a => a.row===topR||a.row===botR||a.col===lefC||a.col===rigC);
    return { id: n, name: levelName(n), cols, rows, arrows: fb };
  }
  return { id: n, name: levelName(n), cols, rows, arrows };
}

// ─── Export 200 levels ────────────────────────────────────────────────────────
export const LEVELS: LevelDef[] = [
  makeLevel1(),
  makeLevel2(),
  makeLevel3(),
  makeLevel4(),
  makeLevel5(),
  ...Array.from({ length: 195 }, (_, i) => generateLevel(i + 6)),
];
