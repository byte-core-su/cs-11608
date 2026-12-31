import { CampusZoneId, DecorationLabel, PortalDef } from '../types/game';

export type SheetId = 'urban' | 'indoor';

export interface TileSpriteRef {
  sheet: SheetId;
  col: number;
  row: number;
}

export interface PropPlacement {
  x: number;
  y: number;
  sprite: TileSpriteRef;
  solid?: boolean;
}

export interface ZoneMapConfig {
  id: CampusZoneId;
  width: number; // 24
  height: number; // 15
  defaultSpawn: { x: number; y: number };
  groundGrid: TileSpriteRef[][];
  props: PropPlacement[];
  portals: PortalDef[];
  labels: DecorationLabel[];
}

// Verified Kenney Tilesheet Coordinates (from grid_urban.png & grid_indoor.png)
const T = {
  // Ground / Floors (urban sheet: 16x16, spacing 0)
  grass: { sheet: 'urban', col: 1, row: 1 } as TileSpriteRef,
  grassFlower: { sheet: 'urban', col: 4, row: 1 } as TileSpriteRef,
  woodFloor: { sheet: 'urban', col: 1, row: 4 } as TileSpriteRef,
  stoneFloor: { sheet: 'urban', col: 9, row: 1 } as TileSpriteRef,
  techFloor: { sheet: 'urban', col: 9, row: 4 } as TileSpriteRef,
  asphalt: { sheet: 'urban', col: 8, row: 16 } as TileSpriteRef,
  crosswalk: { sheet: 'urban', col: 0, row: 16 } as TileSpriteRef,
  water: { sheet: 'urban', col: 9, row: 7 } as TileSpriteRef,

  // Carpets (indoor sheet: 16x16, spacing 1)
  carpetCyanL: { sheet: 'indoor', col: 16, row: 14 } as TileSpriteRef,
  carpetCyanM: { sheet: 'indoor', col: 17, row: 14 } as TileSpriteRef,
  carpetCyanR: { sheet: 'indoor', col: 18, row: 14 } as TileSpriteRef,
  carpetGoldL: { sheet: 'indoor', col: 16, row: 15 } as TileSpriteRef,
  carpetGoldM: { sheet: 'indoor', col: 17, row: 15 } as TileSpriteRef,
  carpetGoldR: { sheet: 'indoor', col: 18, row: 15 } as TileSpriteRef,
  carpetGreenM: { sheet: 'indoor', col: 17, row: 16 } as TileSpriteRef,

  // Walls & Doors (urban sheet)
  redWallTop: { sheet: 'urban', col: 18, row: 0 } as TileSpriteRef,
  redWallMid: { sheet: 'urban', col: 18, row: 1 } as TileSpriteRef,
  brownWallTop: { sheet: 'urban', col: 18, row: 4 } as TileSpriteRef,
  brownWallMid: { sheet: 'urban', col: 18, row: 6 } as TileSpriteRef,
  windowTile: { sheet: 'urban', col: 12, row: 12 } as TileSpriteRef,
  glassDoor: { sheet: 'urban', col: 15, row: 10 } as TileSpriteRef,
  woodDoor: { sheet: 'urban', col: 13, row: 10 } as TileSpriteRef,
  portalDoor: { sheet: 'urban', col: 15, row: 12 } as TileSpriteRef,

  // Outdoor Nature & Campus Signs (urban sheet)
  pottedBush: { sheet: 'urban', col: 16, row: 10 } as TileSpriteRef,
  pottedTree: { sheet: 'urban', col: 17, row: 10 } as TileSpriteRef,
  flowerBox: { sheet: 'urban', col: 6, row: 10 } as TileSpriteRef,
  benchL: { sheet: 'urban', col: 5, row: 12 } as TileSpriteRef,
  benchR: { sheet: 'urban', col: 6, row: 12 } as TileSpriteRef,
  signRedTop: { sheet: 'urban', col: 4, row: 6 } as TileSpriteRef,
  signRedBot: { sheet: 'urban', col: 4, row: 7 } as TileSpriteRef,
  signGreenTop: { sheet: 'urban', col: 5, row: 6 } as TileSpriteRef,
  signGreenBot: { sheet: 'urban', col: 5, row: 7 } as TileSpriteRef,
  signBlueTop: { sheet: 'urban', col: 6, row: 6 } as TileSpriteRef,
  signBlueBot: { sheet: 'urban', col: 6, row: 7 } as TileSpriteRef,
  fence: { sheet: 'urban', col: 4, row: 13 } as TileSpriteRef,

  // Indoor Furniture, Poker Tables, Tech Racks (indoor sheet)
  deskSingle: { sheet: 'indoor', col: 4, row: 2 } as TileSpriteRef,
  tableRound: { sheet: 'indoor', col: 7, row: 0 } as TileSpriteRef,
  officeCounter: { sheet: 'indoor', col: 1, row: 13 } as TileSpriteRef,
  labBench: { sheet: 'indoor', col: 4, row: 13 } as TileSpriteRef,
  bookshelf1: { sheet: 'indoor', col: 20, row: 17 } as TileSpriteRef,
  bookshelf2: { sheet: 'indoor', col: 21, row: 17 } as TileSpriteRef,
  bookshelf3: { sheet: 'indoor', col: 22, row: 17 } as TileSpriteRef,
  whiteboardL: { sheet: 'indoor', col: 20, row: 12 } as TileSpriteRef,
  whiteboardR: { sheet: 'indoor', col: 21, row: 12 } as TileSpriteRef,
  noticeBoard: { sheet: 'indoor', col: 19, row: 13 } as TileSpriteRef,
  pokerOval: { sheet: 'indoor', col: 10, row: 9 } as TileSpriteRef,
  pokerRectL: { sheet: 'indoor', col: 8, row: 9 } as TileSpriteRef,
  pokerRectR: { sheet: 'indoor', col: 9, row: 9 } as TileSpriteRef,
  serverRack1: { sheet: 'indoor', col: 14, row: 14 } as TileSpriteRef,
  serverRack2: { sheet: 'indoor', col: 13, row: 17 } as TileSpriteRef,
  fernPlant: { sheet: 'indoor', col: 16, row: 0 } as TileSpriteRef,
  chairFront: { sheet: 'indoor', col: 0, row: 2 } as TileSpriteRef,
  coreCrystal: { sheet: 'indoor', col: 22, row: 10 } as TileSpriteRef,
  goldCandelabra: { sheet: 'indoor', col: 19, row: 7 } as TileSpriteRef,
};

const W = 24;
const H = 15;

function createBaseGrid(fill: TileSpriteRef): TileSpriteRef[][] {
  return Array.from({ length: H }, () => Array.from({ length: W }, () => fill));
}

function paintRect(
  grid: TileSpriteRef[][],
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  tile: TileSpriteRef
) {
  for (let y = Math.max(0, y1); y <= Math.min(H - 1, y2); y++) {
    for (let x = Math.max(0, x1); x <= Math.min(W - 1, x2); x++) {
      grid[y][x] = tile;
    }
  }
}

function addOuterWalls(
  props: PropPlacement[],
  wallTop: TileSpriteRef,
  wallMid: TileSpriteRef,
  openings: { left?: number[]; right?: number[]; top?: number[]; bottom?: number[] }
) {
  const topOpen = new Set(openings.top || []);
  const botOpen = new Set(openings.bottom || []);
  const leftOpen = new Set(openings.left || []);
  const rightOpen = new Set(openings.right || []);

  for (let x = 0; x < W; x++) {
    if (!topOpen.has(x)) {
      props.push({ x, y: 0, sprite: wallTop, solid: true });
      if (x % 4 === 2) {
        props.push({ x, y: 1, sprite: T.windowTile, solid: true });
      } else {
        props.push({ x, y: 1, sprite: wallMid, solid: true });
      }
    } else {
      props.push({ x, y: 0, sprite: T.portalDoor, solid: false });
    }
    if (!botOpen.has(x)) {
      props.push({ x, y: H - 1, sprite: wallTop, solid: true });
    } else {
      props.push({ x, y: H - 1, sprite: T.portalDoor, solid: false });
    }
  }

  for (let y = 1; y < H - 1; y++) {
    if (!leftOpen.has(y)) {
      props.push({ x: 0, y, sprite: wallTop, solid: true });
    } else {
      props.push({ x: 0, y, sprite: T.glassDoor, solid: false });
    }
    if (!rightOpen.has(y)) {
      props.push({ x: W - 1, y, sprite: wallTop, solid: true });
    } else {
      props.push({ x: W - 1, y, sprite: T.glassDoor, solid: false });
    }
  }
}

// ==================== 1. 行政大樓與資訊研發室 (admin_lab) ====================
function buildAdminLabMap(): ZoneMapConfig {
  const grid = createBaseGrid(T.stoneFloor);
  // Top-left: Admin offices wood floor + gold carpet accent
  paintRect(grid, 1, 2, 8, 6, T.woodFloor);
  grid[4][3] = T.carpetGoldL;
  grid[4][4] = T.carpetGoldM;
  grid[4][5] = T.carpetGoldR;
  // Top-right: Coding R&D classroom tech floor + cyan carpet
  paintRect(grid, 9, 2, 22, 6, T.techFloor);
  grid[3][12] = T.carpetCyanL;
  grid[3][13] = T.carpetCyanM;
  grid[3][14] = T.carpetCyanR;
  // Central hallway
  paintRect(grid, 1, 7, 23, 8, T.stoneFloor);
  // Bottom-left: Hardware & Locker Lab
  paintRect(grid, 1, 9, 15, 13, T.techFloor);
  grid[12][5] = T.carpetCyanL;
  grid[12][6] = T.carpetCyanM;
  grid[12][7] = T.carpetCyanR;
  // Bottom-right: Outdoor Campus Eco-Garden (M06 Bird & Bug)
  paintRect(grid, 16, 9, 22, 13, T.grass);
  grid[10][17] = T.grassFlower;
  grid[11][17] = T.grassFlower;
  grid[12][19] = T.grassFlower;
  grid[12][21] = T.grassFlower;
  grid[10][22] = T.grassFlower;

  const props: PropPlacement[] = [];
  addOuterWalls(props, T.redWallTop, T.redWallMid, { right: [7, 8] });

  // Admin counters (M01 at 5,5)
  props.push({ x: 2, y: 3, sprite: T.officeCounter, solid: true });
  props.push({ x: 4, y: 3, sprite: T.officeCounter, solid: true });
  props.push({ x: 6, y: 3, sprite: T.officeCounter, solid: true });
  props.push({ x: 2, y: 2, sprite: T.fernPlant, solid: true });
  props.push({ x: 1, y: 6, sprite: T.pottedBush, solid: true });
  props.push({ x: 8, y: 2, sprite: T.noticeBoard, solid: true });

  // Coding R&D Whiteboards & Desks (M02 at 11,5; M03 at 17,5; S01 at 21,4)
  props.push({ x: 10, y: 2, sprite: T.whiteboardL, solid: true });
  props.push({ x: 11, y: 2, sprite: T.whiteboardR, solid: true });
  props.push({ x: 16, y: 2, sprite: T.whiteboardL, solid: true });
  props.push({ x: 17, y: 2, sprite: T.whiteboardR, solid: true });
  props.push({ x: 13, y: 4, sprite: T.deskSingle, solid: true });
  props.push({ x: 14, y: 4, sprite: T.deskSingle, solid: true });
  props.push({ x: 19, y: 3, sprite: T.bookshelf1, solid: true });
  props.push({ x: 20, y: 3, sprite: T.bookshelf2, solid: true });
  props.push({ x: 22, y: 2, sprite: T.fernPlant, solid: true });

  // Hardware workbench & Lockers (M04 at 6,11; M05 at 13,11)
  props.push({ x: 3, y: 10, sprite: T.labBench, solid: true });
  props.push({ x: 4, y: 10, sprite: T.labBench, solid: true });
  props.push({ x: 8, y: 10, sprite: T.serverRack1, solid: true });
  props.push({ x: 9, y: 10, sprite: T.serverRack2, solid: true });
  props.push({ x: 11, y: 10, sprite: T.tableRound, solid: true });
  props.push({ x: 1, y: 13, sprite: T.pottedBush, solid: true });
  props.push({ x: 2, y: 13, sprite: T.fernPlant, solid: true });
  props.push({ x: 15, y: 9, sprite: T.pottedBush, solid: true });

  // Eco-Garden fences, pond & trees (M06 at 20,11)
  props.push({ x: 16, y: 9, sprite: T.pottedTree, solid: true });
  props.push({ x: 22, y: 9, sprite: T.pottedTree, solid: true });
  props.push({ x: 17, y: 13, sprite: T.flowerBox, solid: true });
  props.push({ x: 21, y: 13, sprite: T.flowerBox, solid: true });
  props.push({ x: 18, y: 10, sprite: T.water, solid: true });
  props.push({ x: 19, y: 10, sprite: T.water, solid: true });

  return {
    id: 'admin_lab',
    width: W,
    height: H,
    defaultSpawn: { x: 3, y: 7 },
    groundGrid: grid,
    props,
    portals: [
      {
        x: 23,
        y: 7,
        targetZone: 'library_counseling',
        targetX: 3,
        targetY: 7,
        label: '前往【圖書媒體館與輔導室】➔',
      },
      {
        x: 23,
        y: 8,
        targetZone: 'library_counseling',
        targetX: 3,
        targetY: 8,
        label: '前往【圖書媒體館與輔導室】➔',
      },
    ],
    labels: [
      { x: 4.5, y: 2.6, text: '教務／學務／總務櫃台', color: '#38bdf8' },
      { x: 14.5, y: 2.6, text: '資訊研發室（副程式白板）', color: '#818cf8' },
      { x: 6.5, y: 9.6, text: '硬體維修與參數儲藏區', color: '#f59e0b' },
      { x: 19.5, y: 9.6, text: '校園生態園', color: '#4ade80' },
    ],
  };
}

// ==================== 2. 圖書媒體館與溫暖輔導室 (library_counseling) ====================
function buildLibraryCounselingMap(): ZoneMapConfig {
  const grid = createBaseGrid(T.woodFloor);
  // Central walkway
  paintRect(grid, 0, 7, 23, 8, T.stoneFloor);
  // AI Maker corner
  paintRect(grid, 7, 6, 10, 8, T.techFloor);
  // Top library carpets
  grid[3][3] = T.carpetGoldL;
  grid[3][4] = T.carpetGoldM;
  grid[3][5] = T.carpetGoldR;
  grid[3][17] = T.carpetCyanL;
  grid[3][18] = T.carpetCyanM;
  grid[3][19] = T.carpetCyanR;
  // Warm Counseling room carpet
  grid[11][11] = T.carpetGoldL;
  grid[11][12] = T.carpetGoldM;
  grid[11][13] = T.carpetGoldR;
  grid[12][11] = T.carpetGoldL;
  grid[12][12] = T.carpetGoldM;
  grid[12][13] = T.carpetGoldR;
  // Health center clean floor
  paintRect(grid, 16, 9, 22, 13, T.stoneFloor);
  grid[11][18] = T.carpetCyanL;
  grid[11][19] = T.carpetCyanM;
  grid[11][20] = T.carpetCyanR;

  const props: PropPlacement[] = [];
  addOuterWalls(props, T.brownWallTop, T.brownWallMid, { left: [7, 8], right: [7, 8] });

  // Top Library Media Corridor & Bulletin Boards (M07 at 4,4; M08 at 11,4; M09 at 18,4)
  props.push({ x: 1, y: 2, sprite: T.fernPlant, solid: true });
  props.push({ x: 2, y: 2, sprite: T.bookshelf1, solid: true });
  props.push({ x: 3, y: 2, sprite: T.bookshelf2, solid: true });
  props.push({ x: 6, y: 2, sprite: T.bookshelf3, solid: true });
  props.push({ x: 7, y: 2, sprite: T.fernPlant, solid: true });
  props.push({ x: 10, y: 2, sprite: T.noticeBoard, solid: true });
  props.push({ x: 12, y: 2, sprite: T.noticeBoard, solid: true });
  props.push({ x: 14, y: 2, sprite: T.bookshelf3, solid: true });
  props.push({ x: 16, y: 2, sprite: T.bookshelf1, solid: true });
  props.push({ x: 17, y: 2, sprite: T.bookshelf2, solid: true });
  props.push({ x: 20, y: 2, sprite: T.whiteboardL, solid: true });
  props.push({ x: 21, y: 2, sprite: T.whiteboardR, solid: true });
  props.push({ x: 22, y: 2, sprite: T.fernPlant, solid: true });

  // AI Maker & Legal Aid desk (S03 at 8,8; S02 at 20,5)
  props.push({ x: 8, y: 6, sprite: T.serverRack1, solid: true });
  props.push({ x: 9, y: 6, sprite: T.labBench, solid: true });
  props.push({ x: 21, y: 5, sprite: T.officeCounter, solid: true });

  // Bottom-left Anonymous Terminal (M10 at 5,11)
  props.push({ x: 3, y: 10, sprite: T.serverRack2, solid: true });
  props.push({ x: 4, y: 10, sprite: T.deskSingle, solid: true });
  props.push({ x: 1, y: 13, sprite: T.pottedBush, solid: true });
  props.push({ x: 2, y: 13, sprite: T.fernPlant, solid: true });

  // Bottom-center Counseling Room (M11 at 12,11)
  props.push({ x: 11, y: 10, sprite: T.tableRound, solid: true });
  props.push({ x: 13, y: 10, sprite: T.fernPlant, solid: true });
  props.push({ x: 10, y: 13, sprite: T.benchL, solid: true });
  props.push({ x: 11, y: 13, sprite: T.benchR, solid: true });
  props.push({ x: 15, y: 13, sprite: T.pottedBush, solid: true });

  // Bottom-right Health Center (M12 at 19,11)
  props.push({ x: 17, y: 10, sprite: T.officeCounter, solid: true });
  props.push({ x: 18, y: 10, sprite: T.officeCounter, solid: true });
  props.push({ x: 21, y: 10, sprite: T.fernPlant, solid: true });
  props.push({ x: 22, y: 13, sprite: T.pottedBush, solid: true });

  return {
    id: 'library_counseling',
    width: W,
    height: H,
    defaultSpawn: { x: 3, y: 7 },
    groundGrid: grid,
    props,
    portals: [
      {
        x: 0,
        y: 7,
        targetZone: 'admin_lab',
        targetX: 20,
        targetY: 7,
        label: '⬅ 返回【行政大樓與研發室】',
      },
      {
        x: 0,
        y: 8,
        targetZone: 'admin_lab',
        targetX: 20,
        targetY: 8,
        label: '⬅ 返回【行政大樓與研發室】',
      },
      {
        x: 23,
        y: 7,
        targetZone: 'boardgame_arena',
        targetX: 3,
        targetY: 7,
        label: '前往【桌遊社與演算法館】➔',
      },
      {
        x: 23,
        y: 8,
        targetZone: 'boardgame_arena',
        targetX: 3,
        targetY: 8,
        label: '前往【桌遊社與演算法館】➔',
      },
    ],
    labels: [
      { x: 5, y: 2.6, text: '傳播時光走廊', color: '#34d399' },
      { x: 11.5, y: 2.6, text: '校園布告欄', color: '#fbbf24' },
      { x: 18.5, y: 2.6, text: '闢謠查證中心', color: '#38bdf8' },
      { x: 8.5, y: 6.7, text: 'AI 創客角', color: '#c084fc' },
      { x: 5, y: 9.6, text: '匿名留言終端', color: '#f87171' },
      { x: 12, y: 9.6, text: '溫暖輔導室 (1953)', color: '#fb923c' },
      { x: 19.5, y: 9.6, text: '校園健康中心', color: '#2dd4bf' },
    ],
  };
}

// ==================== 3. 桌遊社與演算法競技館 (boardgame_arena) ====================
function buildBoardgameArenaMap(): ZoneMapConfig {
  const grid = createBaseGrid(T.woodFloor);
  // Top-left School Gate & Bus Stop (M13)
  paintRect(grid, 1, 2, 7, 6, T.asphalt);
  grid[3][2] = T.crosswalk;
  grid[4][2] = T.crosswalk;
  grid[5][2] = T.crosswalk;
  paintRect(grid, 5, 2, 7, 3, T.grass);
  grid[2][6] = T.grassFlower;
  grid[3][7] = T.grassFlower;

  // Top-center & right: Poker Boardgame Club (M14, M15, S04)
  paintRect(grid, 8, 2, 19, 6, T.woodFloor);
  grid[3][9] = T.carpetGoldL;
  grid[3][10] = T.carpetGoldM;
  grid[3][11] = T.carpetGoldR;
  grid[3][16] = T.carpetGoldL;
  grid[3][17] = T.carpetGoldM;
  grid[3][18] = T.carpetGoldR;

  // Main Hallway
  paintRect(grid, 0, 7, 19, 8, T.stoneFloor);

  // Bottom-left & center: Class Party Room (M17, M18)
  paintRect(grid, 1, 9, 16, 13, T.woodFloor);
  grid[10][4] = T.carpetCyanL;
  grid[10][5] = T.carpetCyanM;
  grid[10][6] = T.carpetCyanR;
  grid[10][11] = T.carpetCyanL;
  grid[10][12] = T.carpetCyanM;
  grid[10][13] = T.carpetCyanR;

  // Right Wing: High-Speed Algorithm Server Room (M16, M19, S05)
  paintRect(grid, 17, 7, 22, 13, T.techFloor);

  const props: PropPlacement[] = [];
  addOuterWalls(props, T.redWallTop, T.redWallMid, { left: [7, 8], top: [11, 12] });

  // Bus Stop Signs (M13 at 4,4)
  props.push({ x: 1, y: 2, sprite: T.pottedTree, solid: true });
  props.push({ x: 3, y: 2, sprite: T.signBlueTop, solid: true });
  props.push({ x: 3, y: 3, sprite: T.signBlueBot, solid: true });
  props.push({ x: 5, y: 2, sprite: T.signGreenTop, solid: true });
  props.push({ x: 5, y: 3, sprite: T.signGreenBot, solid: true });
  props.push({ x: 6, y: 5, sprite: T.benchL, solid: true });
  props.push({ x: 7, y: 5, sprite: T.benchR, solid: true });

  // Authentic Green-Felt Poker Tables! (M14 at 11,4; M15 at 18,4; S04 at 14,5)
  props.push({ x: 8, y: 2, sprite: T.noticeBoard, solid: true });
  props.push({ x: 13, y: 2, sprite: T.noticeBoard, solid: true });
  props.push({ x: 9, y: 4, sprite: T.pokerRectL, solid: true });
  props.push({ x: 10, y: 4, sprite: T.pokerRectR, solid: true });
  props.push({ x: 16, y: 4, sprite: T.pokerOval, solid: true });
  props.push({ x: 14, y: 6, sprite: T.pokerOval, solid: true });
  props.push({ x: 22, y: 2, sprite: T.fernPlant, solid: true });

  // App Inventor station (S06 at 8,8)
  props.push({ x: 7, y: 8, sprite: T.labBench, solid: true });

  // Class Party Gift Exchange Tables (M17 at 5,11; M18 at 12,11)
  props.push({ x: 3, y: 11, sprite: T.tableRound, solid: true });
  props.push({ x: 4, y: 11, sprite: T.deskSingle, solid: true });
  props.push({ x: 10, y: 11, sprite: T.deskSingle, solid: true });
  props.push({ x: 11, y: 11, sprite: T.tableRound, solid: true });
  props.push({ x: 1, y: 13, sprite: T.fernPlant, solid: true });
  props.push({ x: 2, y: 13, sprite: T.pottedBush, solid: true });
  props.push({ x: 15, y: 13, sprite: T.fernPlant, solid: true });

  // High-Speed Algorithm Server Racks (M16 at 21,8; M19 at 19,11; S05 at 21,12)
  props.push({ x: 19, y: 2, sprite: T.serverRack1, solid: true });
  props.push({ x: 20, y: 2, sprite: T.serverRack2, solid: true });
  props.push({ x: 20, y: 6, sprite: T.serverRack1, solid: true });
  props.push({ x: 21, y: 6, sprite: T.serverRack2, solid: true });
  props.push({ x: 18, y: 9, sprite: T.serverRack1, solid: true });
  props.push({ x: 22, y: 10, sprite: T.serverRack2, solid: true });

  return {
    id: 'boardgame_arena',
    width: W,
    height: H,
    defaultSpawn: { x: 3, y: 7 },
    groundGrid: grid,
    props,
    portals: [
      {
        x: 0,
        y: 7,
        targetZone: 'library_counseling',
        targetX: 20,
        targetY: 7,
        label: '⬅ 返回【圖書媒體館與輔導室】',
      },
      {
        x: 0,
        y: 8,
        targetZone: 'library_counseling',
        targetX: 20,
        targetY: 8,
        label: '⬅ 返回【圖書媒體館與輔導室】',
      },
      {
        x: 11,
        y: 0,
        targetZone: 'principal_tower',
        targetX: 11,
        targetY: 11,
        label: '⬆ 進入【校長室中央真相核心塔】',
      },
      {
        x: 12,
        y: 0,
        targetZone: 'principal_tower',
        targetX: 12,
        targetY: 11,
        label: '⬆ 進入【校長室中央真相核心塔】',
      },
    ],
    labels: [
      { x: 4.2, y: 2.4, text: '校門口交通站牌', color: '#38bdf8' },
      { x: 14.5, y: 2.6, text: '撲克桌遊社（雙清單排序）', color: '#fbbf24' },
      { x: 8.5, y: 9.8, text: '班級同樂會（循序／二元搜尋）', color: '#4ade80' },
      { x: 20, y: 5.5, text: '高速演算法機房', color: '#c084fc' },
    ],
  };
}

// ==================== 4. 校長室中央真相核心塔 (principal_tower) ====================
function buildPrincipalTowerMap(): ZoneMapConfig {
  const grid = createBaseGrid(T.techFloor);
  // Royal Sanctum inner floor
  paintRect(grid, 5, 3, 17, 12, T.stoneFloor);
  // Grand central carpet leading to Principal Lin & Truth Core
  for (let y = 5; y <= 12; y++) {
    grid[y][10] = T.carpetGoldL;
    grid[y][11] = T.carpetGoldM;
    grid[y][12] = T.carpetGoldR;
  }
  grid[4][10] = T.carpetCyanL;
  grid[4][11] = T.carpetCyanM;
  grid[4][12] = T.carpetCyanR;

  const props: PropPlacement[] = [];
  addOuterWalls(props, T.brownWallTop, T.brownWallMid, { bottom: [11, 12] });

  // Truth Core Altar & Flanking Server Pillars
  props.push({ x: 11, y: 4, sprite: T.coreCrystal, solid: true });
  props.push({ x: 9, y: 4, sprite: T.goldCandelabra, solid: true });
  props.push({ x: 13, y: 4, sprite: T.goldCandelabra, solid: true });
  props.push({ x: 8, y: 6, sprite: T.goldCandelabra, solid: true });
  props.push({ x: 14, y: 6, sprite: T.goldCandelabra, solid: true });
  props.push({ x: 8, y: 10, sprite: T.goldCandelabra, solid: true });
  props.push({ x: 14, y: 10, sprite: T.goldCandelabra, solid: true });

  for (const y of [5, 7, 9, 11]) {
    props.push({ x: 6, y, sprite: T.serverRack1, solid: true });
    props.push({ x: 16, y, sprite: T.serverRack1, solid: true });
  }
  props.push({ x: 6, y: 6, sprite: T.serverRack2, solid: true });
  props.push({ x: 16, y: 6, sprite: T.serverRack2, solid: true });
  props.push({ x: 6, y: 10, sprite: T.serverRack2, solid: true });
  props.push({ x: 16, y: 10, sprite: T.serverRack2, solid: true });

  props.push({ x: 2, y: 2, sprite: T.pottedTree, solid: true });
  props.push({ x: 21, y: 2, sprite: T.pottedTree, solid: true });
  props.push({ x: 3, y: 3, sprite: T.bookshelf1, solid: true });
  props.push({ x: 4, y: 3, sprite: T.bookshelf2, solid: true });
  props.push({ x: 18, y: 3, sprite: T.bookshelf2, solid: true });
  props.push({ x: 19, y: 3, sprite: T.bookshelf3, solid: true });
  props.push({ x: 2, y: 12, sprite: T.fernPlant, solid: true });
  props.push({ x: 4, y: 12, sprite: T.pottedTree, solid: true });
  props.push({ x: 18, y: 12, sprite: T.pottedTree, solid: true });
  props.push({ x: 21, y: 12, sprite: T.fernPlant, solid: true });

  return {
    id: 'principal_tower',
    width: W,
    height: H,
    defaultSpawn: { x: 11, y: 11 },
    groundGrid: grid,
    props,
    portals: [
      {
        x: 11,
        y: 14,
        targetZone: 'boardgame_arena',
        targetX: 11,
        targetY: 3,
        label: '⬇ 返回【桌遊社與演算法館】',
      },
      {
        x: 12,
        y: 14,
        targetZone: 'boardgame_arena',
        targetX: 12,
        targetY: 3,
        label: '⬇ 返回【桌遊社與演算法館】',
      },
    ],
    labels: [
      { x: 11, y: 3.1, text: '★ 校園中央真相核心 ★', color: '#e879f9' },
      { x: 6, y: 4, text: 'L04 模組防線', color: '#38bdf8' },
      { x: 16, y: 4, text: 'L06 演算法矩陣', color: '#fbbf24' },
    ],
  };
}

export const CAMPUS_MAPS: Record<CampusZoneId, ZoneMapConfig> = {
  admin_lab: buildAdminLabMap(),
  library_counseling: buildLibraryCounselingMap(),
  boardgame_arena: buildBoardgameArenaMap(),
  principal_tower: buildPrincipalTowerMap(),
};
