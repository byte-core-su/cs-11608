import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CAMPUS_MAPS, TileSpriteRef } from '../data/campusMaps';
import { MISSIONS, ZONE_INFO } from '../data/missions';
import { CampusZoneId, Direction, MissionMeta, PortalDef, RecordsMap, TeacherConfig } from '../types/game';
import { getMissionStatus, getRecommendedNextMainId } from '../utils/missionUnlock';
import { getCharacterSpritePalette } from './DetectivePortrait';
import {
  DEFAULT_PLAYER_STYLE,
  PetFollowerId,
  PlayerStyleConfig,
  resolvePlayerPalette,
} from '../utils/playerCustomization';
import { soundFX, StepMaterial } from '../utils/soundManager';
import { Compass, Gamepad2, Map as MapIcon, Sparkles, X } from 'lucide-react';

interface CampusRpgCanvasProps {
  zoneId: CampusZoneId;
  playerTeleportTarget: { zone: CampusZoneId; x: number; y: number; nonce: number } | null;
  records: RecordsMap;
  teacherConfig: TeacherConfig;
  isModalOpen: boolean;
  studentName: string;
  playerStyle?: PlayerStyleConfig;
  /** 解到一半先離開的關卡 */
  pausedMissionId: string | null;
  onChangeZone: (zone: CampusZoneId, spawnX: number, spawnY: number) => void;
  onTriggerMission: (mission: MissionMeta) => void;
  onLockedNotice: (msg: string) => void;
}

const TILE_PX = 48; // 16px * 3x crisp pixel scale
const CANVAS_W = 24 * TILE_PX; // 1152
const CANVAS_H = 15 * TILE_PX; // 720
const CANVAS_SCALE = 2; // 2x HiDPI backing store: crisp pixel-art tiles + razor-sharp Chinese labels
const MINI_SCALE = 5; // 24*5 = 120px, 15*5 = 75px

const DIR_TO_COL: Record<Direction, number> = {
  left: 23,
  down: 24,
  up: 25,
  right: 26,
};

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function scaleRgb(rgb: [number, number, number], factor: number): [number, number, number] {
  return [
    Math.max(0, Math.min(255, Math.round(rgb[0] * factor))),
    Math.max(0, Math.min(255, Math.round(rgb[1] * factor))),
    Math.max(0, Math.min(255, Math.round(rgb[2] * factor))),
  ];
}

function colorDistSq(r1: number, g1: number, b1: number, r2: number, g2: number, b2: number): number {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return dr * dr + dg * dg + db * db;
}

// Locked natural skin, blush, hand, and eye pixels from Kenney urban sprites (NEVER recolored!)
const LOCKED_SKIN_RGB: Array<[number, number, number]> = [
  [255, 201, 153], // #FFC999 bright skin
  [241, 176, 137], // #F1B089 shaded skin
  [255, 200, 161], // #FFC8A1 hands
  [226, 151, 121], // #E29779 blush
  [101, 65, 64],   // #654140 eyes
];

function getNpcTemplateRow(seed: string): number {
  return getCharacterSpritePalette(seed).isLongHair ? 3 : 0;
}

interface AmbientParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  color: string;
}

function createZoneParticles(zone: CampusZoneId): AmbientParticle[] {
  const list: AmbientParticle[] = [];
  const count = zone === 'principal_tower' ? 24 : 18;
  for (let i = 0; i < count; i++) {
    const seed = (i * 9301 + 49297) % 233280;
    const r1 = seed / 233280;
    const r2 = ((seed * 7 + 13) % 233280) / 233280;
    const r3 = ((seed * 19 + 31) % 233280) / 233280;
    if (zone === 'admin_lab') {
      list.push({
        x: (14 + r1 * 9) * TILE_PX,
        y: (8 + r2 * 6) * TILE_PX,
        vx: -8 - r3 * 10,
        vy: 5 + r1 * 8,
        size: 3 + (i % 3),
        alpha: 0.45 + r2 * 0.35,
        phase: r3 * Math.PI * 2,
        color: i % 3 === 0 ? '#fef08a' : i % 3 === 1 ? '#bbf7d0' : '#fde68a',
      });
    } else if (zone === 'library_counseling') {
      list.push({
        x: (1 + r1 * 22) * TILE_PX,
        y: (2 + r2 * 11) * TILE_PX,
        vx: 3 + r3 * 4,
        vy: -3 - r1 * 4,
        size: 2.2 + (i % 2),
        alpha: 0.3 + r2 * 0.35,
        phase: r3 * Math.PI * 2,
        color: i % 2 === 0 ? '#fef3c7' : '#fde68a',
      });
    } else if (zone === 'boardgame_arena') {
      list.push({
        x: (8 + r1 * 15) * TILE_PX,
        y: (2 + r2 * 11) * TILE_PX,
        vx: (r3 - 0.5) * 6,
        vy: -4 - r1 * 5,
        size: 2.5 + (i % 2),
        alpha: 0.32 + r2 * 0.3,
        phase: r3 * Math.PI * 2,
        color: i % 2 === 0 ? '#fcd34d' : '#a7f3d0',
      });
    } else {
      list.push({
        x: (4 + r1 * 16) * TILE_PX,
        y: (3 + r2 * 10) * TILE_PX,
        vx: (r3 - 0.5) * 8,
        vy: -12 - r1 * 14,
        size: 2.5 + (i % 3),
        alpha: 0.45 + r2 * 0.4,
        phase: r3 * Math.PI * 2,
        color: i % 3 === 0 ? '#fde047' : i % 3 === 1 ? '#67e8f9' : '#f0abfc',
      });
    }
  }
  return list;
}

function findNearestSafeTile(
  tx: number,
  ty: number,
  blocked: Set<string>,
  width: number,
  height: number
): { x: number; y: number } {
  const startX = Math.max(1, Math.min(width - 2, Math.round(tx)));
  const startY = Math.max(2, Math.min(height - 2, Math.round(ty)));
  if (!blocked.has(`${startX},${startY}`)) {
    return { x: startX, y: startY };
  }

  for (let radius = 1; radius <= 12; radius++) {
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        if (Math.abs(dx) !== radius && Math.abs(dy) !== radius) continue;
        const nx = startX + dx;
        const ny = startY + dy;
        if (nx < 1 || nx >= width - 1 || ny < 2 || ny >= height - 1) continue;
        if (!blocked.has(`${nx},${ny}`)) {
          return { x: nx, y: ny };
        }
      }
    }
  }
  return { x: 3, y: 7 };
}

function findShortestPath(
  startX: number,
  startY: number,
  goalX: number,
  goalY: number,
  blocked: Set<string>,
  width: number,
  height: number
): Array<{ x: number; y: number }> {
  const sx = Math.round(startX);
  const sy = Math.round(startY);
  if (sx === goalX && sy === goalY) return [];

  const queue: Array<{ x: number; y: number }> = [{ x: sx, y: sy }];
  const visited = new Set<string>([`${sx},${sy}`]);
  const parent = new Map<string, string>();
  const dirs = [
    { dx: 0, dy: -1 },
    { dx: 0, dy: 1 },
    { dx: -1, dy: 0 },
    { dx: 1, dy: 0 },
  ];

  let found = false;
  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur.x === goalX && cur.y === goalY) {
      found = true;
      break;
    }
    for (const d of dirs) {
      const nx = cur.x + d.dx;
      const ny = cur.y + d.dy;
      if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
      const key = `${nx},${ny}`;
      if (visited.has(key)) continue;
      if (blocked.has(key)) continue;
      visited.add(key);
      parent.set(key, `${cur.x},${cur.y}`);
      queue.push({ x: nx, y: ny });
    }
  }

  if (!found) return [];
  const path: Array<{ x: number; y: number }> = [];
  let curKey = `${goalX},${goalY}`;
  const startKey = `${sx},${sy}`;
  while (curKey !== startKey) {
    const [px, py] = curKey.split(',').map(Number);
    path.unshift({ x: px, y: py });
    const p = parent.get(curKey);
    if (!p) break;
    curKey = p;
  }
  return path;
}

const ZONE_SHORT: Record<CampusZoneId, string> = {
  admin_lab: '行政室',
  library_counseling: '媒體館',
  boardgame_arena: '桌遊館',
  principal_tower: '核心塔',
};

/** 從這一區出發，找出通往目的區的門（可能要連續穿過好幾區） */
function portalsToward(from: CampusZoneId, goal: CampusZoneId): PortalDef[] {
  const queue: CampusZoneId[] = [goal];
  const seen = new Set<CampusZoneId>([goal]);
  while (queue.length > 0) {
    const zone = queue.shift()!;
    const doors = CAMPUS_MAPS[from].portals.filter((p) => p.targetZone === zone);
    if (doors.length > 0) return doors;
    (Object.keys(CAMPUS_MAPS) as CampusZoneId[]).forEach((z) => {
      if (!seen.has(z) && CAMPUS_MAPS[z].portals.some((p) => p.targetZone === zone)) {
        seen.add(z);
        queue.push(z);
      }
    });
  }
  return [];
}

function getMiniTileColor(tile: TileSpriteRef): string {
  if (tile.sheet === 'urban') {
    if (tile.row <= 2 && tile.col <= 7) return '#65a34e'; // grass
    if (tile.col >= 8 && tile.col <= 15 && tile.row >= 6 && tile.row <= 8) return '#4ea8de'; // water
    if (tile.row >= 15) return '#78716c'; // asphalt / crosswalk
    if (tile.col <= 7 && tile.row >= 3 && tile.row <= 5) return '#d9b98b'; // wood floor
    return '#cbd5e1'; // stone / tech floor
  }
  if (tile.row === 15) return '#eab308'; // gold carpet
  if (tile.row === 14) return '#38bdf8'; // cyan carpet
  return '#d6c29f';
}

function getTileStepMaterial(tile: TileSpriteRef | undefined): StepMaterial {
  if (!tile) return 'stone';
  if (tile.sheet === 'indoor') return 'carpet';
  if (tile.row <= 2 && tile.col <= 7) return 'grass';
  if (tile.col <= 7 && tile.row >= 3 && tile.row <= 5) return 'wood';
  return 'stone';
}

function getNpcEmote(m: MissionMeta): string {
  if (m.category === 'M20_BOSS') return '👑';
  if (m.type === 'SIDE') return '✨';
  if (m.category === 'L04_CODE') return '💡';
  if (m.category === 'L05_SOCIAL') return '💬';
  return '🃏';
}

interface DustPuff {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  color: string;
}

interface FloatingBubble {
  x: number;
  y: number;
  text: string;
  until: number;
  bg: string;
  border: string;
}

const PET_CHAT_LINES: Record<PetFollowerId, string[]> = {
  none: [],
  pixel_cat: ['♥ 喵！一起破解謎題吧！', '🐱 呼嚕呼嚕～按 Shift 可以一起衝刺！', '🐾 發現可疑線索了嗎？'],
  code_bot: ['🤖 副程式模組 100% 穩定運行！', '⚡ 嗶嗶！偵測到演算法高能反應！', '🔧 隨時準備協助除錯！'],
  media_owl: ['🦉 停、看、聽、查證來源！', '📚 咕咕～假訊息逃不過我的法眼！', '💚 友善校園 1953 守護中！'],
  algo_fox: ['🦊 折半搜尋，每次砍一半最快！', '🃏 雙清單排序交給我就對了！', '✨ 咻咻！跟上我的節奏！'],
  truth_sprite: ['💎 真相核心能量 100% 滿載！', '✨ 首席神探走到哪都閃閃發光！', '🌟 校園數位秩序由我們守護！'],
};

export const CampusRpgCanvas: React.FC<CampusRpgCanvasProps> = ({
  zoneId,
  playerTeleportTarget,
  records,
  teacherConfig,
  isModalOpen,
  studentName,
  playerStyle = DEFAULT_PLAYER_STYLE,
  pausedMissionId,
  onChangeZone,
  onTriggerMission,
  onLockedNotice,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const miniCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const mapCfg = CAMPUS_MAPS[zoneId];

  const zoneMissions = useMemo(
    () => MISSIONS.filter((m) => m.zone === zoneId),
    [zoneId]
  );

  const blockedSet = useMemo(() => {
    const set = new Set<string>();
    for (const p of mapCfg.props) {
      if (p.solid) set.add(`${p.x},${p.y}`);
    }
    for (const m of zoneMissions) {
      set.add(`${m.mapX},${m.mapY}`);
    }
    return set;
  }, [mapCfg, zoneMissions]);

  const portalSet = useMemo(() => {
    const set = new Set<string>();
    for (const pt of mapCfg.portals) {
      set.add(`${pt.x},${pt.y}`);
    }
    return set;
  }, [mapCfg]);

  const playerRef = useRef<{
    x: number;
    y: number;
    dir: Direction;
    moving: boolean;
    animTimer: number;
    path: Array<{ x: number; y: number }>;
    pendingMission: MissionMeta | null;
    portalCooldown: number;
  }>({
    x: mapCfg.defaultSpawn.x,
    y: mapCfg.defaultSpawn.y,
    dir: 'down',
    moving: false,
    animTimer: 0,
    path: [],
    pendingMission: null,
    portalCooldown: 0.8,
  });

  const keysRef = useRef<Set<string>>(new Set());
  const dpadDirRef = useRef<Direction | null>(null);
  /** 按住地圖時，角色一直朝游標或手指走 */
  const holdRef = useRef<{ x: number; y: number; since: number } | null>(null);
  const heldRef = useRef(false);
  /** 自動帶路的目的地；跨區時換圖後繼續走 */
  const [guideId, setGuideId] = useState<string | null>(null);
  const guideTo = MISSIONS.find((m) => m.id === guideId) ?? null;
  const hoverTileRef = useRef<{ x: number; y: number } | null>(null);
  const tintedSpriteCacheRef = useRef<Map<string, HTMLCanvasElement>>(new Map());
  const particlesRef = useRef<AmbientParticle[]>(createZoneParticles(zoneId));
  const dustPuffsRef = useRef<DustPuff[]>([]);
  const dustCooldownRef = useRef<number>(0);
  const irisProgressRef = useRef<number>(0);
  const petPosRef = useRef<{ x: number; y: number; facing: number; hopUntil: number }>({
    x: mapCfg.defaultSpawn.x - 0.85,
    y: mapCfg.defaultSpawn.y,
    facing: 1,
    hopUntil: 0,
  });
  const bubbleRef = useRef<FloatingBubble | null>(null);
  const [nearbyMission, setNearbyMission] = useState<MissionMeta | null>(null);
  const [nearbyPortal, setNearbyPortal] = useState<PortalDef | null>(null);
  const [sheetsLoaded, setSheetsLoaded] = useState(false);
  const [showDpad, setShowDpad] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(pointer: coarse)').matches : false
  );

  // Zone Mastery / Campus World Purification States
  const zoneMastery = useMemo(() => {
    const l04 = ['M01', 'M02', 'M03', 'M04', 'M05', 'M06'].every((id) => Boolean(records[id as keyof RecordsMap]));
    const l05 = ['M07', 'M08', 'M09', 'M10', 'M11', 'M12'].every((id) => Boolean(records[id as keyof RecordsMap]));
    const l06 = ['M13', 'M14', 'M15', 'M16', 'M17', 'M18', 'M19'].every((id) => Boolean(records[id as keyof RecordsMap]));
    const m20 = Boolean(records.M20);
    const currentPurified =
      zoneId === 'admin_lab'
        ? l04
        : zoneId === 'library_counseling'
        ? l05
        : zoneId === 'boardgame_arena'
        ? l06
        : m20;
    return { l04, l05, l06, m20, currentPurified };
  }, [records, zoneId]);

  // Progression-based Campus Time-of-Day atmosphere
  const timeOfDay = useMemo(() => {
    const mainDone = MISSIONS.filter((m) => m.type === 'MAIN' && Boolean(records[m.id])).length;
    if (zoneId === 'principal_tower' && zoneMastery.m20) {
      return { id: 'sanctuary' as const, badge: '✨ 淨化星輝', tint: 'rgba(250, 204, 21, 0.04)' };
    }
    if (zoneId === 'principal_tower' || mainDone >= 20) {
      return { id: 'starlit' as const, badge: '🌌 星夜決戰', tint: 'rgba(30, 27, 75, 0.14)' };
    }
    if (mainDone >= 14) {
      return { id: 'dusk' as const, badge: '🌇 黃昏夕照', tint: 'rgba(234, 88, 12, 0.08)' };
    }
    if (mainDone >= 7) {
      return { id: 'afternoon' as const, badge: '🌤️ 午後暖陽', tint: 'rgba(251, 191, 36, 0.05)' };
    }
    return { id: 'morning' as const, badge: '☀️ 清晨校園', tint: '' };
  }, [records, zoneId, zoneMastery.m20]);

  useEffect(() => {
    particlesRef.current = createZoneParticles(zoneId);
    dustPuffsRef.current = [];
    irisProgressRef.current = 0; // Trigger classic RPG circular iris-open transition
    soundFX.setBgmZone(zoneId);
  }, [zoneId]);

  const imagesRef = useRef<{
    urban: HTMLImageElement | null;
    indoor: HTMLImageElement | null;
  }>({ urban: null, indoor: null });

  useEffect(() => {
    let loadedCount = 0;
    const checkDone = () => {
      loadedCount += 1;
      if (loadedCount >= 2) setSheetsLoaded(true);
    };

    const urbanImg = new Image();
    urbanImg.src = './assets/kenney/urban/tilemap_packed.png';
    urbanImg.onload = checkDone;
    urbanImg.onerror = checkDone;

    const indoorImg = new Image();
    indoorImg.src = './assets/kenney/indoor/roguelikeIndoor_transparent.png';
    indoorImg.onload = checkDone;
    indoorImg.onerror = checkDone;

    imagesRef.current = { urban: urbanImg, indoor: indoorImg };
  }, []);

  // Safe Spawn / Teleport Placement (never lands on walls, props, or NPCs!)
  useEffect(() => {
    const rawTarget =
      playerTeleportTarget && playerTeleportTarget.zone === zoneId
        ? { x: playerTeleportTarget.x, y: playerTeleportTarget.y }
        : mapCfg.defaultSpawn;

    const safe = findNearestSafeTile(
      rawTarget.x,
      rawTarget.y,
      blockedSet,
      mapCfg.width,
      mapCfg.height
    );

    playerRef.current.x = safe.x;
    playerRef.current.y = safe.y;
    playerRef.current.dir = playerTeleportTarget ? 'up' : 'down';
    playerRef.current.path = [];
    playerRef.current.pendingMission = null;
    playerRef.current.portalCooldown = 0.85;
    petPosRef.current = { x: Math.max(1, safe.x - 0.85), y: safe.y, facing: 1, hopUntil: 0 };
    bubbleRef.current = null;
    setNearbyMission(null);
    setNearbyPortal(null);
  }, [zoneId, playerTeleportTarget, mapCfg, blockedSet]);

  // 目前該做的委託：解到一半的優先，其次是下一個還沒完成的主線
  const quest = useMemo(() => {
    const id = pausedMissionId ?? getRecommendedNextMainId(records, teacherConfig);
    return MISSIONS.find((m) => m.id === id) ?? null;
  }, [pausedMissionId, records, teacherConfig]);

  const stopGuide = () => setGuideId(null);

  // 自動帶路：同一區直接走到 NPC 面前，不同區先走到通往那一區的門
  useEffect(() => {
    if (!guideTo || isModalOpen) return;
    const id = window.setTimeout(() => {
      if (guideTo.zone === zoneId) {
        walkToTile(guideTo.mapX, guideTo.mapY);
        setGuideId(null);
        return;
      }
      const p = playerRef.current;
      const portals = portalsToward(zoneId, guideTo.zone);
      for (const portal of portals) {
        const path = findShortestPath(p.x, p.y, portal.x, portal.y, blockedSet, mapCfg.width, mapCfg.height);
        if (path.length > 0) {
          p.path = path;
          p.pendingMission = null;
          return;
        }
      }
      setGuideId(null);
      onLockedNotice('這裡走不過去，請用上方的校園縮圖換區');
    }, 120);
    return () => window.clearTimeout(id);
    // walkToTile 每次重畫都會更新，不列入相依
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guideTo, zoneId, isModalOpen, blockedSet, mapCfg]);

  useEffect(() => {
    const release = () => (holdRef.current = null);
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    window.addEventListener('blur', release);
    return () => {
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
      window.removeEventListener('blur', release);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isModalOpen) {
        keysRef.current.clear();
        return;
      }
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const k = e.key.toLowerCase();
      if (k === 'shift') {
        keysRef.current.add('shift');
        return;
      }
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        e.preventDefault();
        keysRef.current.add(k);
        playerRef.current.path = [];
        playerRef.current.pendingMission = null;
        stopGuide();
      } else if (k === 'g' && quest && !e.repeat) {
        soundFX.play('click');
        setGuideId(quest.id);
      } else if (k === ' ' || k === 'enter' || k === 'e') {
        if (nearbyMission) {
          e.preventDefault();
          const st = getMissionStatus(nearbyMission, records, teacherConfig);
          if (st.unlocked) {
            soundFX.play('questOpen');
            onTriggerMission(nearbyMission);
          } else {
            soundFX.play('error');
            onLockedNotice(st.lockReason || '此任務尚未開放');
          }
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [isModalOpen, nearbyMission, quest, records, teacherConfig, onTriggerMission, onLockedNotice]);

  const canOccupy = (nx: number, ny: number): boolean => {
    const margin = 0.2;
    const pts = [
      { x: Math.round(nx - margin), y: Math.round(ny - margin) },
      { x: Math.round(nx + margin), y: Math.round(ny - margin) },
      { x: Math.round(nx - margin), y: Math.round(ny + margin) },
      { x: Math.round(nx + margin), y: Math.round(ny + margin) },
    ];
    for (const pt of pts) {
      if (pt.x < 0 || pt.x >= mapCfg.width || pt.y < 0 || pt.y >= mapCfg.height) return false;
      if (blockedSet.has(`${pt.x},${pt.y}`)) return false;
    }
    return true;
  };

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const drawTileSprite = (
      ctx: CanvasRenderingContext2D,
      ref: TileSpriteRef,
      dx: number,
      dy: number,
      dw = TILE_PX,
      dh = TILE_PX
    ) => {
      const img = ref.sheet === 'urban' ? imagesRef.current.urban : imagesRef.current.indoor;
      if (!img || !img.complete || img.naturalWidth === 0) return;
      const spacing = ref.sheet === 'urban' ? 0 : 1;
      const sx = ref.col * (16 + spacing);
      const sy = ref.row * (16 + spacing);
      ctx.drawImage(img, sx, sy, 16, 16, dx, dy, dw, dh);
    };

    /**
     * Skin-locked pixel-level palette swap:
     * Keeps natural warm skin & dark eyes 100% untouched (ZERO blue/green alien faces!)
     * while remapping hair & outfit pixels to exact DetectivePortrait colors.
     */
    const getPaletteSwappedFrame = (
      img: HTMLImageElement,
      col: number,
      row: number,
      npcSeed: string
    ): HTMLCanvasElement | null => {
      const styleSig =
        npcSeed === '__player__'
          ? `${playerStyle.hairStyle}_${playerStyle.hairColorId}_${playerStyle.outfitColorId}`
          : npcSeed;
      const cacheKey = `pal_${col}_${row}_${styleSig}`;
      const cached = tintedSpriteCacheRef.current.get(cacheKey);
      if (cached) return cached;

      const off = document.createElement('canvas');
      off.width = 16;
      off.height = 16;
      const octx = off.getContext('2d', { willReadFrequently: true });
      if (!octx) return null;
      octx.imageSmoothingEnabled = false;
      octx.drawImage(img, col * 16, row * 16, 16, 16, 0, 0, 16, 16);

      const pal =
        npcSeed === '__player__'
          ? resolvePlayerPalette(playerStyle)
          : getCharacterSpritePalette(npcSeed);
      const hairRgb = hexToRgb(pal.hair);
      const hairHiRgb = hexToRgb(pal.hairHi);
      const hairDarkRgb = scaleRgb(hairRgb, 0.66);
      const outfitRgb = hexToRgb(pal.outfitMain);
      const outfitDarkRgb = scaleRgb(outfitRgb, 0.76);
      const pantsRgb: [number, number, number] =
        pal.outfitMain.toLowerCase() === '#ffffff' ? [51, 65, 85] : [62, 54, 68];
      const pantsDarkRgb = scaleRgb(pantsRgb, 0.78);

      try {
        const imgData = octx.getImageData(0, 0, 16, 16);
        const data = imgData.data;
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const i = (y * 16 + x) * 4;
            if (data[i + 3] < 20) continue;
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];

            // Lock natural skin, blush, hands, and eyes completely unchanged
            let isLockedSkin = false;
            for (const [sr, sg, sb] of LOCKED_SKIN_RGB) {
              if (colorDistSq(r, g, b, sr, sg, sb) <= 180) {
                isLockedSkin = true;
                break;
              }
            }
            if (isLockedSkin) continue;

            // Hair region (rows 0..8 on Kenney template 0 & 3)
            if (y <= 9 && colorDistSq(r, g, b, 220, 134, 82) <= 220) {
              [data[i], data[i + 1], data[i + 2]] = hairHiRgb;
            } else if (y <= 9 && colorDistSq(r, g, b, 197, 118, 82) <= 220) {
              [data[i], data[i + 1], data[i + 2]] = hairRgb;
            } else if (y <= 8 && colorDistSq(r, g, b, 141, 82, 67) <= 220) {
              [data[i], data[i + 1], data[i + 2]] = hairDarkRgb;
            } else if (
              // Shirt / jacket (template 0 teal #42A379 / template 3 crimson #C2504D)
              colorDistSq(r, g, b, 66, 163, 121) <= 240 ||
              colorDistSq(r, g, b, 194, 80, 77) <= 240
            ) {
              [data[i], data[i + 1], data[i + 2]] = outfitRgb;
            } else if (
              colorDistSq(r, g, b, 54, 144, 105) <= 240 ||
              colorDistSq(r, g, b, 165, 66, 64) <= 240
            ) {
              [data[i], data[i + 1], data[i + 2]] = outfitDarkRgb;
            } else if (
              // Pants (template 0 cream #D6D4AA / template 3 lavender #A09CCA)
              colorDistSq(r, g, b, 214, 212, 170) <= 240 ||
              colorDistSq(r, g, b, 160, 156, 202) <= 240
            ) {
              [data[i], data[i + 1], data[i + 2]] = pantsRgb;
            } else if (
              colorDistSq(r, g, b, 197, 185, 147) <= 240 ||
              colorDistSq(r, g, b, 122, 119, 164) <= 240
            ) {
              [data[i], data[i + 1], data[i + 2]] = pantsDarkRgb;
            }
          }
        }
        octx.putImageData(imgData, 0, 0);
      } catch {
        // Fallback if canvas tainted
      }

      tintedSpriteCacheRef.current.set(cacheKey, off);
      return off;
    };

    const drawCharacter = (
      ctx: CanvasRenderingContext2D,
      tileX: number,
      tileY: number,
      baseRow: number,
      dir: Direction,
      frameOffset: number,
      highlightColor?: string,
      npcSeed?: string,
      bobOffset = 0
    ) => {
      const px = tileX * TILE_PX;
      const py = tileY * TILE_PX;

      ctx.save();
      if (highlightColor) {
        ctx.beginPath();
        ctx.ellipse(px + TILE_PX / 2, py + TILE_PX * 0.82, 20, 9, 0, 0, Math.PI * 2);
        ctx.fillStyle = highlightColor;
        ctx.fill();
      }
      ctx.beginPath();
      ctx.ellipse(px + TILE_PX / 2, py + TILE_PX * 0.84, 14, 6, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(44, 24, 16, 0.44)';
      ctx.fill();
      ctx.restore();

      const drawY = py - 6 + bobOffset;
      const img = imagesRef.current.urban;
      if (img && img.complete && img.naturalWidth > 0) {
        const col = DIR_TO_COL[dir];
        const row = baseRow + frameOffset;
        const swapped = npcSeed ? getPaletteSwappedFrame(img, col, row, npcSeed) : null;
        if (swapped) {
          ctx.drawImage(swapped, 0, 0, 16, 16, px, drawY, TILE_PX, TILE_PX);
        } else {
          ctx.drawImage(img, col * 16, row * 16, 16, 16, px, drawY, TILE_PX, TILE_PX);
        }
      } else {
        ctx.fillStyle = '#d97706';
        ctx.fillRect(px + 10, drawY + 12, 28, 36);
      }

      // Signature pixel accessories synced 1-to-1 with bespoke DetectivePortrait sheets!
      if (npcSeed) {
        ctx.save();
        const cx = Math.round(px + TILE_PX / 2);
        const topY = Math.round(py - 4 + bobOffset);
        if (npcSeed === '__player__') {
          const acc = playerStyle.accessory;
          if (acc === 'detective_hat') {
            ctx.fillStyle = '#78350f';
            ctx.fillRect(cx - 12, topY + 6, 24, 4);
            ctx.fillStyle = '#b45309';
            ctx.fillRect(cx - 8, topY + 1, 16, 5);
            ctx.fillStyle = '#fbbf24';
            ctx.fillRect(cx - 8, topY + 4, 16, 2);
          } else if (acc === 'goggles') {
            ctx.fillStyle = '#334155';
            ctx.fillRect(cx - 9, topY + 7, 18, 4);
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(cx - 7, topY + 7, 5, 4);
            ctx.fillRect(cx + 2, topY + 7, 5, 4);
          } else if (acc === 'star_pin') {
            ctx.fillStyle = '#fde047';
            ctx.fillRect(cx + 5, topY + 6, 5, 5);
          } else if (acc === 'headset') {
            ctx.fillStyle = '#0ea5e9';
            ctx.fillRect(cx - 12, topY + 11, 4, 7);
            ctx.fillRect(cx + 8, topY + 11, 4, 7);
          } else if (acc === 'beret') {
            ctx.fillStyle = '#9a3412';
            ctx.fillRect(cx - 10, topY + 3, 20, 5);
          } else if (acc === 'scarf') {
            ctx.fillStyle = '#f59e0b';
            ctx.fillRect(cx - 8, topY + 23, 16, 4);
          }
        } else if (/ah-xian|ai-maker/.test(npcSeed)) {
          // Glowing cyan forehead goggles
          ctx.fillStyle = '#334155';
          ctx.fillRect(cx - 9, topY + 7, 18, 4);
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(cx - 7, topY + 7, 5, 4);
          ctx.fillRect(cx + 2, topY + 7, 5, 4);
        } else if (/nurse/.test(npcSeed)) {
          // Crisp white nurse cap with red cross
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(cx - 8, topY + 2, 16, 6);
          ctx.fillStyle = '#e11d48';
          ctx.fillRect(cx - 1, topY + 3, 2, 4);
          ctx.fillRect(cx - 2, topY + 4, 4, 2);
        } else if (/master-lina/.test(npcSeed)) {
          // Royal violet & gold card-master crown ribbon
          ctx.fillStyle = '#fbbf24';
          ctx.fillRect(cx - 7, topY + 2, 14, 4);
          ctx.fillStyle = '#dc2626';
          ctx.fillRect(cx - 2, topY + 1, 4, 4);
        } else if (/principal/.test(npcSeed)) {
          // Principal silver hair & golden collar crest
          ctx.fillStyle = '#e2e8f0';
          ctx.fillRect(cx - 9, topY + 4, 18, 5);
          ctx.fillStyle = '#fde047';
          ctx.fillRect(cx - 3, topY + 25, 6, 4);
        } else if (/xing-er|kui/.test(npcSeed)) {
          // Golden star hair clip
          ctx.fillStyle = '#fde047';
          ctx.fillRect(cx + 5, topY + 6, 5, 5);
        } else if (/kevin|lab-ta/.test(npcSeed)) {
          // Cyan gaming/engineer headset earcups
          ctx.fillStyle = '#0ea5e9';
          ctx.fillRect(cx - 12, topY + 11, 4, 7);
          ctx.fillRect(cx + 8, topY + 11, 4, 7);
        } else if (/xiaomi|editor|art-officer/.test(npcSeed)) {
          // Artist / Club beret
          ctx.fillStyle = npcSeed.includes('xiaomi') ? '#047857' : '#9a3412';
          ctx.fillRect(cx - 10, topY + 3, 20, 5);
        } else if (/counselor|bio/.test(npcSeed)) {
          // Warm amber scarf around neck
          ctx.fillStyle = '#f59e0b';
          ctx.fillRect(cx - 8, topY + 23, 16, 4);
        }
        ctx.restore();
      }
    };

    const drawPetFollower = (
      ctx: CanvasRenderingContext2D,
      petId: PetFollowerId,
      petX: number,
      petY: number,
      facing: number,
      nowMs: number,
      isMoving: boolean
    ) => {
      if (petId === 'none') return;
      const cx = Math.round(petX * TILE_PX + TILE_PX / 2);
      const baseY = Math.round(petY * TILE_PX + TILE_PX * 0.78);
      const hop = isMoving
        ? -Math.abs(Math.sin(nowMs / 135)) * 5.5
        : Math.sin(nowMs / 480) * 1.8;

      ctx.save();
      // Ground shadow
      ctx.fillStyle = 'rgba(44, 24, 16, 0.36)';
      ctx.beginPath();
      ctx.ellipse(cx, baseY + 2, 10, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      const py = Math.round(baseY - 12 + hop);
      if (petId === 'pixel_cat') {
        // Cute pixel orange tabby detective cat
        ctx.fillStyle = '#ea580c';
        ctx.fillRect(cx - 9, py - 2, 18, 12);
        ctx.fillStyle = '#fb923c';
        ctx.fillRect(cx - 8, py - 8, 16, 10);
        // Pointy cat ears
        ctx.fillStyle = '#c2410c';
        ctx.fillRect(cx - 8, py - 12, 4, 4);
        ctx.fillRect(cx + 4, py - 12, 4, 4);
        // White belly + cute face
        ctx.fillStyle = '#fffbeb';
        ctx.fillRect(cx - 4, py + 2, 8, 6);
        ctx.fillStyle = '#14532d';
        ctx.fillRect(cx - 5, py - 5, 2.5, 2.5);
        ctx.fillRect(cx + 2.5, py - 5, 2.5, 2.5);
        ctx.fillStyle = '#f43f5e';
        ctx.fillRect(cx - 1, py - 2, 2, 2);
        // Swishing tail
        const tailWag = Math.round(Math.sin(nowMs / 210) * 2.5);
        ctx.fillStyle = '#ea580c';
        ctx.fillRect(cx - facing * 11, py - 5 + tailWag, 4, 8);
      } else if (petId === 'code_bot') {
        // Floating L04 cyan modular drone bot
        const floatY = py - 5 + Math.sin(nowMs / 260) * 2.5;
        ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.beginPath();
        ctx.ellipse(cx, baseY - 2, 8, 3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(cx - 9, floatY - 6, 18, 14);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(cx - 7, floatY - 4, 14, 9);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(cx - 4, floatY - 1, 3, 3);
        ctx.fillRect(cx + 1, floatY - 1, 3, 3);
        // Blinking antenna
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(cx - 1, floatY - 12, 2, 6);
        ctx.fillStyle = Math.sin(nowMs / 200) > 0 ? '#4ade80' : '#fde047';
        ctx.fillRect(cx - 2.5, floatY - 15, 5, 4);
      } else if (petId === 'media_owl') {
        // L05 Truth Owl
        ctx.fillStyle = '#78350f';
        ctx.fillRect(cx - 8, py - 9, 16, 18);
        ctx.fillStyle = '#fde68a';
        ctx.fillRect(cx - 5, py + 1, 10, 7);
        // Big wise owl eyes
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(cx - 6, py - 6, 5, 5);
        ctx.fillRect(cx + 1, py - 6, 5, 5);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(cx - 4, py - 4, 2, 2);
        ctx.fillRect(cx + 2, py - 4, 2, 2);
        // Golden beak
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(cx - 1.5, py - 1, 3, 3);
        // Wing flutter
        const flap = isMoving ? Math.round(Math.sin(nowMs / 100) * 2) : 0;
        ctx.fillStyle = '#92400e';
        ctx.fillRect(cx - 11, py - 2 - flap, 3, 8);
        ctx.fillRect(cx + 8, py - 2 - flap, 3, 8);
      } else if (petId === 'algo_fox') {
        // L06 Algorithm Red Fox
        ctx.fillStyle = '#c2410c';
        ctx.fillRect(cx - 9, py - 2, 18, 11);
        ctx.fillStyle = '#ea580c';
        ctx.fillRect(cx - 7, py - 9, 14, 9);
        ctx.fillStyle = '#fffbeb';
        ctx.fillRect(cx - 4, py - 3, 8, 4);
        // Tall pointed ears
        ctx.fillStyle = '#7c2d12';
        ctx.fillRect(cx - 7, py - 14, 4, 5);
        ctx.fillRect(cx + 3, py - 14, 4, 5);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(cx - 4, py - 6, 2, 2);
        ctx.fillRect(cx + 2, py - 6, 2, 2);
        // Fluffy white-tipped tail
        ctx.fillStyle = '#ea580c';
        ctx.fillRect(cx - facing * 12, py - 2, 6, 8);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(cx - facing * 13, py - 3, 4, 4);
      } else if (petId === 'truth_sprite') {
        // M20 Prestige Glowing Truth Core Crystal Sprite
        const floatY = py - 8 + Math.sin(nowMs / 280) * 3.5;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(cx, floatY, 2, cx, floatY, 22);
        g.addColorStop(0, 'rgba(103, 232, 249, 0.72)');
        g.addColorStop(0.55, 'rgba(192, 132, 252, 0.35)');
        g.addColorStop(1, 'rgba(192, 132, 252, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, floatY, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Faceted diamond crystal
        ctx.fillStyle = '#38bdf8';
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(cx, floatY - 12);
        ctx.lineTo(cx + 8, floatY);
        ctx.lineTo(cx, floatY + 12);
        ctx.lineTo(cx - 8, floatY);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#e0f2fe';
        ctx.beginPath();
        ctx.moveTo(cx, floatY - 8);
        ctx.lineTo(cx + 4, floatY);
        ctx.lineTo(cx, floatY + 5);
        ctx.lineTo(cx - 4, floatY);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.max(0, Math.min(0.05, (now - lastTime) / 1000));
      lastTime = now;
      const p = playerRef.current;

      // Self-healing unstick guard: if ever overlapping a solid tile (except standing on a portal), nudge to nearest safe tile
      if (!canOccupy(p.x, p.y) && !portalSet.has(`${Math.round(p.x)},${Math.round(p.y)}`)) {
        const safe = findNearestSafeTile(p.x, p.y, blockedSet, mapCfg.width, mapCfg.height);
        p.x = safe.x;
        p.y = safe.y;
      }

      if (p.portalCooldown > 0) {
        p.portalCooldown = Math.max(0, p.portalCooldown - dt);
      }

      if (!isModalOpen) {
        let vx = 0;
        let vy = 0;
        const keys = keysRef.current;
        const dpad = dpadDirRef.current;

        if (keys.has('w') || keys.has('arrowup') || dpad === 'up') vy -= 1;
        if (keys.has('s') || keys.has('arrowdown') || dpad === 'down') vy += 1;
        if (keys.has('a') || keys.has('arrowleft') || dpad === 'left') vx -= 1;
        if (keys.has('d') || keys.has('arrowright') || dpad === 'right') vx += 1;

        const hold = holdRef.current;
        const mapCanvas = canvasRef.current;
        if (hold && mapCanvas && performance.now() - hold.since > 220 && vx === 0 && vy === 0) {
          const rect = mapCanvas.getBoundingClientRect();
          const dx = ((hold.x - rect.left) / rect.width) * mapCfg.width - 0.5 - p.x;
          const dy = ((hold.y - rect.top) / rect.height) * mapCfg.height - 0.5 - p.y;
          if (!heldRef.current) {
            heldRef.current = true;
            p.path = [];
            p.pendingMission = null;
            stopGuide();
          }
          if (Math.hypot(dx, dy) > 0.35) {
            vx = dx;
            vy = dy;
          }
        }

        const sprinting = keys.has('shift');
        const speed = sprinting ? 8.4 : 5.5;

        if (vx !== 0 || vy !== 0) {
          const len = Math.hypot(vx, vy);
          vx /= len;
          vy /= len;
          if (Math.abs(vx) > Math.abs(vy)) {
            p.dir = vx < 0 ? 'left' : 'right';
          } else {
            p.dir = vy < 0 ? 'up' : 'down';
          }

          const nextX = p.x + vx * speed * dt;
          const nextY = p.y + vy * speed * dt;
          let moved = false;
          if (canOccupy(nextX, p.y)) {
            p.x = nextX;
            moved = true;
          }
          if (canOccupy(p.x, nextY)) {
            p.y = nextY;
            moved = true;
          }
          p.moving = moved;
          if (moved) {
            p.animTimer += dt * (sprinting ? 13.5 : 9);
            const gy = Math.max(0, Math.min(mapCfg.height - 1, Math.round(p.y)));
            const gx = Math.max(0, Math.min(mapCfg.width - 1, Math.round(p.x)));
            const mat = getTileStepMaterial(mapCfg.groundGrid[gy]?.[gx]);
            soundFX.playStep(mat);
            dustCooldownRef.current -= dt;
            if (dustCooldownRef.current <= 0) {
              dustCooldownRef.current = sprinting ? 0.08 : 0.14;
              dustPuffsRef.current.push({
                x: p.x * TILE_PX + TILE_PX / 2 + (Math.random() - 0.5) * 10,
                y: p.y * TILE_PX + TILE_PX * 0.82,
                life: sprinting ? 0.42 : 0.34,
                maxLife: sprinting ? 0.42 : 0.34,
                color: sprinting ? '#fde68a' : mat === 'grass' ? '#bbf7d0' : '#fef3c7',
              });
            }
          }
        } else if (p.path.length > 0) {
          const target = p.path[0];
          const dx = target.x - p.x;
          const dy = target.y - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 0.09) {
            p.x = target.x;
            p.y = target.y;
            p.path.shift();
            if (p.path.length === 0) {
              p.moving = false;
              if (p.pendingMission) {
                const targetM = p.pendingMission;
                p.pendingMission = null;
                const ndx = targetM.mapX - p.x;
                const ndy = targetM.mapY - p.y;
                if (Math.abs(ndx) > Math.abs(ndy)) p.dir = ndx > 0 ? 'right' : 'left';
                else p.dir = ndy > 0 ? 'down' : 'up';

                const st = getMissionStatus(targetM, records, teacherConfig);
                if (st.unlocked) {
                  soundFX.play('questOpen');
                  onTriggerMission(targetM);
                } else {
                  soundFX.play('error');
                  onLockedNotice(st.lockReason || '此任務尚未開放');
                }
              }
            }
          } else {
            if (Math.abs(dx) > Math.abs(dy)) p.dir = dx < 0 ? 'left' : 'right';
            else p.dir = dy < 0 ? 'up' : 'down';
            const step = Math.min(dist, speed * dt);
            p.x += (dx / dist) * step;
            p.y += (dy / dist) * step;
            p.moving = true;
            p.animTimer += dt * 9;
            const gy = Math.max(0, Math.min(mapCfg.height - 1, Math.round(p.y)));
            const gx = Math.max(0, Math.min(mapCfg.width - 1, Math.round(p.x)));
            const mat = getTileStepMaterial(mapCfg.groundGrid[gy]?.[gx]);
            soundFX.playStep(mat);
            dustCooldownRef.current -= dt;
            if (dustCooldownRef.current <= 0) {
              dustCooldownRef.current = 0.14;
              dustPuffsRef.current.push({
                x: p.x * TILE_PX + TILE_PX / 2 + (Math.random() - 0.5) * 10,
                y: p.y * TILE_PX + TILE_PX * 0.82,
                life: 0.34,
                maxLife: 0.34,
                color: mat === 'grass' ? '#bbf7d0' : '#fef3c7',
              });
            }
          }
        } else {
          p.moving = false;
        }

        if (p.portalCooldown <= 0) {
          for (const portal of mapCfg.portals) {
            if (Math.hypot(p.x - portal.x, p.y - portal.y) < 0.72) {
              p.portalCooldown = 1.0;
              p.path = [];
              soundFX.play('portal');
              onChangeZone(portal.targetZone, portal.targetX, portal.targetY);
              break;
            }
          }
        }

        let closestM: MissionMeta | null = null;
        let minDist = 1.75;
        for (const m of zoneMissions) {
          const d = Math.hypot(p.x - m.mapX, p.y - m.mapY);
          if (d <= minDist) {
            minDist = d;
            closestM = m;
          }
        }
        setNearbyMission((prev) => (prev?.id === closestM?.id ? prev : closestM));

        let nearP: PortalDef | null = null;
        for (const portal of mapCfg.portals) {
          if (Math.hypot(p.x - portal.x, p.y - portal.y) < 2.2) {
            nearP = portal;
            break;
          }
        }
        setNearbyPortal((prev) => (prev?.label === nearP?.label ? prev : nearP));
      }

      // 1. Render Main 2D Campus Canvas (2x HiDPI for crystal-clear Chinese text + crisp integer pixel tiles)
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.setTransform(CANVAS_SCALE, 0, 0, CANVAS_SCALE, 0, 0);
          ctx.imageSmoothingEnabled = false;
          ctx.fillStyle = '#d8c39e';
          ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

          for (let y = 0; y < mapCfg.height; y++) {
            for (let x = 0; x < mapCfg.width; x++) {
              const tile = mapCfg.groundGrid[y][x];
              drawTileSprite(ctx, tile, x * TILE_PX, y * TILE_PX);
              // Subtle deterministic floor tile micro-variation (breaks flat uniform tiling)
              if (y >= 2 && y < mapCfg.height - 1 && x >= 1 && x < mapCfg.width - 1) {
                const h = (x * 37 + y * 17) % 11;
                if (h === 0) {
                  ctx.fillStyle = 'rgba(255, 251, 235, 0.05)';
                  ctx.fillRect(x * TILE_PX + 2, y * TILE_PX + 2, TILE_PX - 4, TILE_PX - 4);
                } else if (h === 5) {
                  ctx.fillStyle = 'rgba(44, 24, 16, 0.04)';
                  ctx.fillRect(x * TILE_PX + 3, y * TILE_PX + 3, TILE_PX - 6, TILE_PX - 6);
                }
              }
            }
          }

          // Cozy doorway welcome rugs beneath portals
          for (const portal of mapCfg.portals) {
            ctx.save();
            ctx.fillStyle = 'rgba(180, 83, 9, 0.34)';
            ctx.strokeStyle = 'rgba(253, 224, 71, 0.65)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.roundRect(portal.x * TILE_PX + 6, portal.y * TILE_PX + 8, TILE_PX - 12, TILE_PX - 16, 5);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }

          // Wall Ambient Occlusion (AO) depth shadows along top/side/bottom interior edges
          const topAo = ctx.createLinearGradient(0, 2 * TILE_PX, 0, 2 * TILE_PX + 18);
          topAo.addColorStop(0, 'rgba(38, 22, 10, 0.28)');
          topAo.addColorStop(1, 'rgba(38, 22, 10, 0)');
          ctx.fillStyle = topAo;
          ctx.fillRect(TILE_PX, 2 * TILE_PX, (mapCfg.width - 2) * TILE_PX, 18);

          const leftAo = ctx.createLinearGradient(TILE_PX, 0, TILE_PX + 12, 0);
          leftAo.addColorStop(0, 'rgba(38, 22, 10, 0.16)');
          leftAo.addColorStop(1, 'rgba(38, 22, 10, 0)');
          ctx.fillStyle = leftAo;
          ctx.fillRect(TILE_PX, 2 * TILE_PX, 12, (mapCfg.height - 3) * TILE_PX);

          const rightAo = ctx.createLinearGradient(
            (mapCfg.width - 1) * TILE_PX,
            0,
            (mapCfg.width - 1) * TILE_PX - 12,
            0
          );
          rightAo.addColorStop(0, 'rgba(38, 22, 10, 0.16)');
          rightAo.addColorStop(1, 'rgba(38, 22, 10, 0)');
          ctx.fillStyle = rightAo;
          ctx.fillRect(
            (mapCfg.width - 1) * TILE_PX - 12,
            2 * TILE_PX,
            12,
            (mapCfg.height - 3) * TILE_PX
          );

          // Crisp Pixel Hover Tile Cursor (replaces noisy static full-map grid!)
          const hovered = hoverTileRef.current;
          if (hovered && !isModalOpen) {
            const hx = hovered.x * TILE_PX;
            const hy = hovered.y * TILE_PX;
            const hoveredNpc = zoneMissions.find(
              (m) => m.mapX === hovered.x && m.mapY === hovered.y
            );
            const isWalkable = !blockedSet.has(`${hovered.x},${hovered.y}`);
            if (hoveredNpc || isWalkable) {
              const cursorPulse = 0.65 + 0.3 * Math.sin(now / 180);
              const color = hoveredNpc
                ? `rgba(250, 204, 21, ${cursorPulse})`
                : `rgba(255, 251, 235, ${cursorPulse * 0.9})`;
              ctx.save();
              ctx.fillStyle = hoveredNpc
                ? 'rgba(250, 204, 21, 0.16)'
                : 'rgba(255, 251, 235, 0.14)';
              ctx.fillRect(hx + 2, hy + 2, TILE_PX - 4, TILE_PX - 4);
              ctx.strokeStyle = color;
              ctx.lineWidth = 3;
              const seg = 10;
              const pad = 3;
              // 4 JRPG corner brackets
              ctx.beginPath();
              // TL
              ctx.moveTo(hx + pad, hy + pad + seg);
              ctx.lineTo(hx + pad, hy + pad);
              ctx.lineTo(hx + pad + seg, hy + pad);
              // TR
              ctx.moveTo(hx + TILE_PX - pad - seg, hy + pad);
              ctx.lineTo(hx + TILE_PX - pad, hy + pad);
              ctx.lineTo(hx + TILE_PX - pad, hy + pad + seg);
              // BR
              ctx.moveTo(hx + TILE_PX - pad, hy + TILE_PX - pad - seg);
              ctx.lineTo(hx + TILE_PX - pad, hy + TILE_PX - pad);
              ctx.lineTo(hx + TILE_PX - pad - seg, hy + TILE_PX - pad);
              // BL
              ctx.moveTo(hx + pad + seg, hy + TILE_PX - pad);
              ctx.lineTo(hx + pad, hy + TILE_PX - pad);
              ctx.lineTo(hx + pad, hy + TILE_PX - pad - seg);
              ctx.stroke();
              ctx.restore();
            }
          }

          const pulse = 0.55 + 0.35 * Math.sin(now / 260);
          for (const portal of mapCfg.portals) {
            const px = portal.x * TILE_PX + TILE_PX / 2;
            const py = portal.y * TILE_PX + TILE_PX / 2;
            const grad = ctx.createRadialGradient(px, py, 4, px, py, 28);
            grad.addColorStop(0, `rgba(251, 191, 36, ${pulse})`);
            grad.addColorStop(1, 'rgba(251, 191, 36, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(px, py, 28, 0, Math.PI * 2);
            ctx.fill();
          }

          if (p.path.length > 0) {
            ctx.save();
            for (let i = 0; i < p.path.length; i++) {
              const node = p.path[i];
              const cx = node.x * TILE_PX + TILE_PX / 2;
              const cy = node.y * TILE_PX + TILE_PX / 2;
              if (i === p.path.length - 1) {
                ctx.strokeStyle = '#d97706';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(cx, cy, 12 + 3 * Math.sin(now / 150), 0, Math.PI * 2);
                ctx.stroke();
              } else {
                ctx.fillStyle = 'rgba(217, 119, 6, 0.65)';
                ctx.beginPath();
                ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
                ctx.fill();
              }
            }
            ctx.restore();
          }

          type RenderItem = { sortY: number; draw: () => void };
          const renderables: RenderItem[] = [];

          for (const prop of mapCfg.props) {
            const isOuterWall =
              prop.y <= 1 || prop.y === mapCfg.height - 1 || prop.x === 0 || prop.x === mapCfg.width - 1;
            const isWater = prop.sprite.sheet === 'urban' && prop.sprite.col === 9 && prop.sprite.row === 7;
            const isCandelabra =
              prop.sprite.sheet === 'indoor' && prop.sprite.col === 19 && prop.sprite.row === 7;
            const isCrystal =
              prop.sprite.sheet === 'indoor' && prop.sprite.col === 22 && prop.sprite.row === 10;

            renderables.push({
              sortY: prop.y,
              draw: () => {
                const px = prop.x * TILE_PX;
                const py = prop.y * TILE_PX;
                if (!isOuterWall && !isWater) {
                  ctx.fillStyle = 'rgba(44, 24, 16, 0.22)';
                  ctx.beginPath();
                  ctx.ellipse(px + TILE_PX / 2, py + TILE_PX * 0.88, 17, 6, 0, 0, Math.PI * 2);
                  ctx.fill();
                }
                drawTileSprite(ctx, prop.sprite, px, py);

                // Animated water shimmer ripples
                if (isWater) {
                  const wave = Math.sin(now / 380 + prop.x * 1.7) * 4;
                  ctx.fillStyle = 'rgba(224, 242, 254, 0.65)';
                  ctx.fillRect(px + 10 + wave, py + 14, 14, 3);
                  ctx.fillRect(px + 20 - wave, py + 30, 12, 3);
                }

                // Warm candle flicker & Truth Core Crystal arcane aura
                if (isCandelabra) {
                  const flick = 0.28 + 0.1 * Math.sin(now / 110 + prop.x);
                  const cg = ctx.createRadialGradient(
                    px + TILE_PX / 2,
                    py + 12,
                    2,
                    px + TILE_PX / 2,
                    py + 12,
                    38
                  );
                  cg.addColorStop(0, `rgba(253, 224, 71, ${flick})`);
                  cg.addColorStop(1, 'rgba(253, 224, 71, 0)');
                  ctx.fillStyle = cg;
                  ctx.beginPath();
                  ctx.arc(px + TILE_PX / 2, py + 12, 38, 0, Math.PI * 2);
                  ctx.fill();
                }

                if (isCrystal) {
                  const glow = 0.42 + 0.2 * Math.sin(now / 260);
                  const rg = ctx.createRadialGradient(
                    px + TILE_PX / 2,
                    py + TILE_PX / 2,
                    6,
                    px + TILE_PX / 2,
                    py + TILE_PX / 2,
                    64
                  );
                  rg.addColorStop(0, `rgba(103, 232, 249, ${glow})`);
                  rg.addColorStop(0.55, `rgba(232, 121, 249, ${glow * 0.45})`);
                  rg.addColorStop(1, 'rgba(232, 121, 249, 0)');
                  ctx.fillStyle = rg;
                  ctx.beginPath();
                  ctx.arc(px + TILE_PX / 2, py + TILE_PX / 2, 64, 0, Math.PI * 2);
                  ctx.fill();
                }
              },
            });
          }

          // Render walking dust puffs behind feet
          if (dustPuffsRef.current.length > 0) {
            ctx.save();
            const nextPuffs: DustPuff[] = [];
            for (const puff of dustPuffsRef.current) {
              puff.life -= dt;
              if (puff.life <= 0) continue;
              const ratio = puff.life / puff.maxLife;
              ctx.globalAlpha = ratio * 0.65;
              ctx.fillStyle = puff.color;
              const r = 3 + (1 - ratio) * 4.5;
              ctx.beginPath();
              ctx.arc(puff.x, puff.y - (1 - ratio) * 6, r, 0, Math.PI * 2);
              ctx.fill();
              nextPuffs.push(puff);
            }
            dustPuffsRef.current = nextPuffs;
            ctx.restore();
          }

          for (const m of zoneMissions) {
            const st = getMissionStatus(m, records, teacherConfig);
            const npcRow = getNpcTemplateRow(m.npcSeed);
            const idleBob = Math.sin(now / 620 + m.orderIndex * 1.9) * 1.4;

            // Living NPC: face player within 2.9 tiles; otherwise periodically glance left/right!
            let npcDir: Direction = 'down';
            const distToPlayer = Math.hypot(p.x - m.mapX, p.y - m.mapY);
            if (distToPlayer <= 2.9) {
              const ndx = p.x - m.mapX;
              const ndy = p.y - m.mapY;
              if (Math.abs(ndx) > Math.abs(ndy)) {
                npcDir = ndx < 0 ? 'left' : 'right';
              } else {
                npcDir = ndy < 0 ? 'up' : 'down';
              }
            } else {
              const glancePhase = ((now / 1000) + m.orderIndex * 2.37) % 7.5;
              if (glancePhase < 1.35) {
                npcDir = m.orderIndex % 2 === 0 ? 'left' : 'right';
              } else if (glancePhase > 4.2 && glancePhase < 5.3) {
                npcDir = m.orderIndex % 2 === 0 ? 'right' : 'left';
              }
            }

            const aura = st.isCurrentRecommended
              ? `rgba(220, 38, 38, ${0.42 + 0.25 * Math.sin(now / 200)})`
              : m.type === 'SIDE' && st.unlocked && !st.completed
              ? `rgba(245, 158, 11, ${0.38 + 0.25 * Math.sin(now / 240)})`
              : st.completed
              ? 'rgba(22, 163, 74, 0.32)'
              : undefined;

            renderables.push({
              sortY: m.mapY,
              draw: () => {
                drawCharacter(
                  ctx,
                  m.mapX,
                  m.mapY,
                  npcRow,
                  npcDir,
                  0,
                  aura,
                  m.npcSeed,
                  idleBob
                );
              },
            });
          }

          const playerFrame = p.moving ? (Math.floor(p.animTimer) % 2 === 0 ? 1 : 2) : 0;
          const playerBob = p.moving ? -Math.abs(Math.sin(p.animTimer * 1.4)) * 1.6 : Math.sin(now / 580) * 1.0;
          const playerTemplateRow = resolvePlayerPalette(playerStyle).isLongHair ? 3 : 0;
          renderables.push({
            sortY: p.y,
            draw: () => {
              drawCharacter(
                ctx,
                p.x,
                p.y,
                playerTemplateRow,
                p.dir,
                playerFrame,
                'rgba(245, 158, 11, 0.38)',
                '__player__',
                playerBob
              );
            },
          });

          // Smoothly trail chosen Pet Follower behind the player!
          const pet = petPosRef.current;
          const pdx = p.x - pet.x;
          const pdy = p.y - pet.y;
          const pdist = Math.hypot(pdx, pdy);
          let petMoving = now < pet.hopUntil;
          if (pdist > 0.92) {
            const followSpeed = Math.min(pdist - 0.84, Math.max(5.2, pdist * 4.2) * dt);
            pet.x += (pdx / pdist) * followSpeed;
            pet.y += (pdy / pdist) * followSpeed;
            if (Math.abs(pdx) > 0.05) pet.facing = pdx > 0 ? 1 : -1;
            petMoving = true;
          }
          if (playerStyle.petId !== 'none') {
            renderables.push({
              sortY: pet.y - 0.05,
              draw: () => {
                drawPetFollower(ctx, playerStyle.petId, pet.x, pet.y, pet.facing, now, petMoving);
              },
            });
          }

          renderables.sort((a, b) => a.sortY - b.sortY);
          for (const item of renderables) {
            item.draw();
          }

          // Zone-Specific Hand-Crafted Architectural Landmarks, Volumetric God Rays & Additive Glows
          ctx.save();
          const rayColor =
            timeOfDay.id === 'starlit'
              ? 'rgba(147, 197, 253, 0.14)'
              : timeOfDay.id === 'dusk'
              ? 'rgba(253, 186, 116, 0.22)'
              : 'rgba(255, 246, 204, 0.24)';

          if (zoneId === 'library_counseling') {
            // Diagonal volumetric window light shafts (God Rays)
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            for (const wx of [2, 6, 10, 14, 18, 22]) {
              const bx = wx * TILE_PX + 10;
              const by = 2 * TILE_PX;
              const sway = Math.sin(now / 2200 + wx) * 4;
              const grad = ctx.createLinearGradient(bx, by, bx + 78, by + 195);
              grad.addColorStop(0, rayColor);
              grad.addColorStop(1, 'rgba(255, 244, 200, 0)');
              ctx.fillStyle = grad;
              ctx.beginPath();
              ctx.moveTo(bx, by);
              ctx.lineTo(bx + 34, by);
              ctx.lineTo(bx + 108 + sway, by + 195);
              ctx.lineTo(bx + 46 + sway, by + 195);
              ctx.closePath();
              ctx.fill();
            }
            ctx.restore();
            // Decorative library festival pennant bunting along north gallery
            const buntingColors = ['#d97706', '#16a34a', '#2563eb', '#dc2626', '#eab308'];
            for (let i = 0; i < 18; i++) {
              const fx = TILE_PX * 2.2 + i * 52;
              const fy = TILE_PX * 1.88;
              ctx.fillStyle = buntingColors[i % buntingColors.length];
              ctx.globalAlpha = 0.72;
              ctx.beginPath();
              ctx.moveTo(fx, fy);
              ctx.lineTo(fx + 16, fy);
              ctx.lineTo(fx + 8, fy + 13);
              ctx.closePath();
              ctx.fill();
              // L05 Purified Campus Evolution: warm glowing golden celebration bulbs along bunting!
              if (zoneMastery.l05) {
                const glowA = 0.65 + 0.3 * Math.sin(now / 360 + i * 0.7);
                ctx.globalAlpha = glowA;
                ctx.fillStyle = '#fef08a';
                ctx.beginPath();
                ctx.arc(fx + 8, fy + 15, 3.2, 0, Math.PI * 2);
                ctx.fill();
              }
            }
            ctx.globalAlpha = 1;
          } else if (zoneId === 'boardgame_arena') {
            // Additive warm tabletop spotlight pools + diagonal hall sunbeams
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            for (const wx of [3, 9, 15, 20]) {
              const bx = wx * TILE_PX + 6;
              const by = 2 * TILE_PX;
              const grad = ctx.createLinearGradient(bx, by, bx + 72, by + 170);
              grad.addColorStop(0, rayColor);
              grad.addColorStop(1, 'rgba(255, 244, 200, 0)');
              ctx.fillStyle = grad;
              ctx.beginPath();
              ctx.moveTo(bx, by);
              ctx.lineTo(bx + 30, by);
              ctx.lineTo(bx + 96, by + 170);
              ctx.lineTo(bx + 42, by + 170);
              ctx.closePath();
              ctx.fill();
            }
            for (const spot of [
              { x: 10.5 * TILE_PX, y: 4.5 * TILE_PX, r: 112 },
              { x: 16.5 * TILE_PX, y: 4.5 * TILE_PX, r: 102 },
              { x: 11.5 * TILE_PX, y: 11 * TILE_PX, r: 108 },
            ]) {
              const sg = ctx.createRadialGradient(spot.x, spot.y, 10, spot.x, spot.y, spot.r);
              sg.addColorStop(0, 'rgba(254, 243, 199, 0.22)');
              sg.addColorStop(1, 'rgba(254, 243, 199, 0)');
              ctx.fillStyle = sg;
              ctx.beginPath();
              ctx.arc(spot.x, spot.y, spot.r, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
            // Overhead warm club string lights along top beam
            ctx.strokeStyle = 'rgba(78, 44, 22, 0.55)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(TILE_PX * 1.5, TILE_PX * 1.9);
            ctx.quadraticCurveTo(CANVAS_W / 2, TILE_PX * 2.45, CANVAS_W - TILE_PX * 1.5, TILE_PX * 1.9);
            ctx.stroke();
            for (let i = 0; i < 13; i++) {
              const t = i / 12;
              const bx = TILE_PX * 1.5 + t * (CANVAS_W - TILE_PX * 3);
              const by = TILE_PX * 1.9 + Math.sin(t * Math.PI) * 24;
              const bulbGlow = 0.6 + 0.3 * Math.sin(now / 320 + i * 0.9);
              const champPalette = ['#fde047', '#f472b6', '#38bdf8', '#4ade80'];
              ctx.fillStyle = zoneMastery.l06
                ? `${champPalette[i % champPalette.length]}66`
                : `rgba(253, 224, 71, ${bulbGlow * 0.38})`;
              ctx.beginPath();
              ctx.arc(bx, by + 3, zoneMastery.l06 ? 13 : 11, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = zoneMastery.l06
                ? champPalette[i % champPalette.length]
                : `rgba(254, 249, 195, ${bulbGlow})`;
              ctx.beginPath();
              ctx.arc(bx, by + 3, 3.4, 0, Math.PI * 2);
              ctx.fill();
            }
            // L06 Purified Campus Evolution: floating champion golden suit glints above poker tables
            if (zoneMastery.l06) {
              const suits = ['♠', '♥', '♦', '♣'];
              ctx.font = 'bold 14px "Noto Sans TC", sans-serif';
              ctx.textAlign = 'center';
              for (let s = 0; s < 4; s++) {
                const sx = (9.5 + s * 2.8) * TILE_PX;
                const sy = 3.2 * TILE_PX + Math.sin(now / 520 + s * 1.5) * 6;
                ctx.fillStyle = s === 1 || s === 2 ? 'rgba(251, 113, 133, 0.78)' : 'rgba(253, 224, 71, 0.85)';
                ctx.fillText(suits[s], sx, sy);
              }
            }
          } else if (zoneId === 'admin_lab') {
            // Animated glowing Server Rack LED arrays along north computer lab wall
            for (const sx of [15, 16, 18, 19, 21, 22]) {
              const rx = sx * TILE_PX + 10;
              const ry = TILE_PX * 1.2;
              ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
              ctx.fillRect(rx, ry, 28, 22);
              ctx.strokeStyle = '#64748b';
              ctx.lineWidth = 1.5;
              ctx.strokeRect(rx, ry, 28, 22);
              for (let row = 0; row < 3; row++) {
                const blink = Math.sin(now / 260 + sx * 1.3 + row * 2.1) > 0;
                ctx.fillStyle = zoneMastery.l04
                  ? blink
                    ? '#4ade80'
                    : '#38bdf8'
                  : blink
                  ? '#38bdf8'
                  : '#4ade80';
                ctx.fillRect(rx + 4, ry + 4 + row * 6, 4, 3);
                ctx.fillStyle = zoneMastery.l04
                  ? '#4ade80'
                  : blink
                  ? '#fbbf24'
                  : '#38bdf8';
                ctx.fillRect(rx + 11, ry + 4 + row * 6, 12, 2.5);
              }
            }
            // L04 Purified Campus Evolution: Eco-Garden blooms with colorful animated pixel flowers!
            if (zoneMastery.l04) {
              const flowerSpots: Array<[number, number, string]> = [
                [16.3, 9.5, '#f472b6'],
                [17.4, 12.6, '#fde047'],
                [18.8, 9.4, '#38bdf8'],
                [21.6, 9.6, '#f472b6'],
                [22.4, 11.4, '#fb923c'],
                [21.8, 13.1, '#fde047'],
                [16.5, 13.3, '#c084fc'],
                [20.2, 13.4, '#f472b6'],
              ];
              for (let fi = 0; fi < flowerSpots.length; fi++) {
                const [fxTile, fyTile, petal] = flowerSpots[fi];
                const sway = Math.sin(now / 520 + fi * 1.1) * 1.4;
                const fx = Math.round(fxTile * TILE_PX + sway);
                const fy = Math.round(fyTile * TILE_PX);
                ctx.fillStyle = '#15803d';
                ctx.fillRect(fx - 1, fy + 2, 2, 5);
                ctx.fillStyle = petal;
                ctx.fillRect(fx - 4, fy - 1, 8, 3);
                ctx.fillRect(fx - 1, fy - 4, 3, 8);
                ctx.fillStyle = '#fef08a';
                ctx.fillRect(fx - 1, fy - 1, 3, 3);
              }
            }
            // Volumetric diagonal God Rays + additive server LED floor bounce + Eco-Garden sunlight
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            for (const wx of [3, 7, 11]) {
              const bx = wx * TILE_PX + 8;
              const by = 2 * TILE_PX;
              const sway = Math.sin(now / 2400 + wx) * 4;
              const grad = ctx.createLinearGradient(bx, by, bx + 78, by + 185);
              grad.addColorStop(0, rayColor);
              grad.addColorStop(1, 'rgba(255, 244, 200, 0)');
              ctx.fillStyle = grad;
              ctx.beginPath();
              ctx.moveTo(bx, by);
              ctx.lineTo(bx + 32, by);
              ctx.lineTo(bx + 104 + sway, by + 185);
              ctx.lineTo(bx + 44 + sway, by + 185);
              ctx.closePath();
              ctx.fill();
            }
            // Cool cyan-green additive glow spilling from north server racks onto lab floor
            const srvGlow = ctx.createRadialGradient(
              18.8 * TILE_PX,
              2.3 * TILE_PX,
              14,
              18.8 * TILE_PX,
              2.8 * TILE_PX,
              165
            );
            srvGlow.addColorStop(0, 'rgba(56, 189, 248, 0.16)');
            srvGlow.addColorStop(0.6, 'rgba(74, 222, 128, 0.07)');
            srvGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
            ctx.fillStyle = srvGlow;
            ctx.fillRect(14 * TILE_PX, 2 * TILE_PX, 10 * TILE_PX, 5 * TILE_PX);

            // Warm sun-dappled bloom over bottom-right Eco-Garden
            const eg = ctx.createRadialGradient(
              19.5 * TILE_PX,
              11 * TILE_PX,
              20,
              19.5 * TILE_PX,
              11 * TILE_PX,
              205
            );
            eg.addColorStop(0, 'rgba(254, 249, 195, 0.24)');
            eg.addColorStop(1, 'rgba(254, 249, 195, 0)');
            ctx.fillStyle = eg;
            ctx.fillRect(15 * TILE_PX, 8 * TILE_PX, 9 * TILE_PX, 7 * TILE_PX);
            ctx.restore();
          } else if (zoneId === 'principal_tower') {
            // Rotating Arcane Truth-Core Floor Seal + Additive Crystal Light Bloom
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            const towerBloom = ctx.createRadialGradient(
              (mapCfg.width / 2) * TILE_PX,
              6.5 * TILE_PX,
              18,
              (mapCfg.width / 2) * TILE_PX,
              6.5 * TILE_PX,
              210
            );
            towerBloom.addColorStop(0, 'rgba(103, 232, 249, 0.22)');
            towerBloom.addColorStop(0.5, 'rgba(192, 132, 252, 0.12)');
            towerBloom.addColorStop(1, 'rgba(103, 232, 249, 0)');
            ctx.fillStyle = towerBloom;
            ctx.beginPath();
            ctx.arc((mapCfg.width / 2) * TILE_PX, 6.5 * TILE_PX, 210, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            const cx = (mapCfg.width / 2) * TILE_PX;
            const cy = 6.5 * TILE_PX;
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(now / 4200);
            ctx.strokeStyle = zoneMastery.m20
              ? 'rgba(253, 224, 71, 0.72)'
              : 'rgba(125, 211, 252, 0.42)';
            ctx.lineWidth = zoneMastery.m20 ? 3 : 2.4;
            ctx.setLineDash([12, 8]);
            ctx.beginPath();
            ctx.arc(0, 0, 92, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.strokeStyle = zoneMastery.m20
              ? 'rgba(103, 232, 249, 0.68)'
              : 'rgba(253, 224, 71, 0.38)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, 64, 0, Math.PI * 2);
            ctx.stroke();
            if (zoneMastery.m20) {
              ctx.strokeStyle = 'rgba(254, 240, 138, 0.48)';
              ctx.lineWidth = 1.6;
              ctx.setLineDash([6, 10]);
              ctx.beginPath();
              ctx.arc(0, 0, 124, 0, Math.PI * 2);
              ctx.stroke();
            }
            ctx.restore();
          }

          // Update & draw ambient zone particles
          for (const pt of particlesRef.current) {
            pt.x += pt.vx * dt + Math.sin(now / 900 + pt.phase) * 6 * dt;
            pt.y += pt.vy * dt;
            if (zoneId === 'admin_lab') {
              if (pt.x < 14 * TILE_PX) pt.x = 23 * TILE_PX;
              if (pt.y > 14 * TILE_PX) pt.y = 8 * TILE_PX;
            } else {
              if (pt.x < TILE_PX) pt.x = (mapCfg.width - 1) * TILE_PX;
              if (pt.x > (mapCfg.width - 1) * TILE_PX) pt.x = TILE_PX;
              if (pt.y < 2 * TILE_PX) pt.y = (mapCfg.height - 2) * TILE_PX;
              if (pt.y > (mapCfg.height - 2) * TILE_PX) pt.y = 2 * TILE_PX;
            }
            const tw = 0.55 + 0.45 * Math.sin(now / 420 + pt.phase);
            ctx.globalAlpha = pt.alpha * tw;
            ctx.fillStyle = pt.color;
            ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
          }
          ctx.restore();

          ctx.save();
          ctx.font = '700 14px "Noto Sans TC", "Microsoft JhengHei", "PingFang TC", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          for (const lbl of mapCfg.labels) {
            const lx = Math.round(lbl.x * TILE_PX);
            const ly = Math.round(lbl.y * TILE_PX);
            const tw = Math.ceil(ctx.measureText(lbl.text).width) + 18;
            ctx.fillStyle = 'rgba(42, 22, 10, 0.94)';
            ctx.strokeStyle = '#f0be7a';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(lx - tw / 2, ly - 12, tw, 24, 6);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#ffffff';
            ctx.fillText(lbl.text, lx, ly + 0.5);
          }
          ctx.restore();

          const bob = Math.sin(now / 210) * 4;
          for (const m of zoneMissions) {
            const st = getMissionStatus(m, records, teacherConfig);
            const rec = records[m.id];
            const cx = Math.round(m.mapX * TILE_PX + TILE_PX / 2);
            const cy = Math.round(m.mapY * TILE_PX - 12 + (st.completed ? 0 : bob));

            ctx.save();
            ctx.font = '700 13px "Noto Sans TC", "Microsoft JhengHei", "PingFang TC", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            const tagText = `${m.id} ${m.npcName}`;
            const nw = Math.ceil(ctx.measureText(tagText).width) + 14;
            const tagTop = m.mapY * TILE_PX + TILE_PX - 6;
            ctx.fillStyle = 'rgba(38, 20, 10, 0.94)';
            ctx.strokeStyle = '#e0b882';
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            ctx.roundRect(cx - nw / 2, tagTop, nw, 20, 5);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = m.type === 'SIDE' ? '#fde047' : '#ffffff';
            ctx.fillText(tagText, cx, tagTop + 10.5);

            let badgeText = '!';
            let bg = '#b45309';
            let border = '#fef3c7';
            if (st.completed) {
              badgeText = `✓ ${'★'.repeat(rec?.stars || 3)}`;
              bg = '#15803d';
              border = '#dcfce7';
            } else if (!st.unlocked) {
              badgeText = '🔒';
              bg = '#57534e';
              border = '#d6d3d1';
            } else if (m.type === 'SIDE') {
              badgeText = '⭐';
              bg = '#d97706';
              border = '#fef08a';
            } else if (st.isCurrentRecommended) {
              badgeText = '❗ 推薦';
              bg = '#dc2626';
              border = '#fef08a';
            } else {
              badgeText = '！';
              bg = '#2563eb';
              border = '#eff6ff';
            }

            ctx.font = '800 13px "Noto Sans TC", "Microsoft JhengHei", "PingFang TC", sans-serif';
            const bw = Math.max(30, Math.ceil(ctx.measureText(badgeText).width) + 16);
            ctx.fillStyle = bg;
            ctx.strokeStyle = border;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(cx - bw / 2, cy - 20, bw, 24, 6);
            ctx.fill();
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(cx - 5, cy + 4);
            ctx.lineTo(cx + 5, cy + 4);
            ctx.lineTo(cx, cy + 10);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = '#ffffff';
            ctx.fillText(badgeText, cx, cy - 7.5);

            // Living NPC Periodic Pixel Emote Bubble on upper-right shoulder
            if (st.unlocked && !st.completed) {
              const cycle = ((now / 1000) + m.orderIndex * 1.43) % 6.4;
              if (cycle < 1.8) {
                const emAlpha = cycle < 0.25 ? cycle / 0.25 : cycle > 1.5 ? (1.8 - cycle) / 0.3 : 1;
                ctx.globalAlpha = Math.max(0, Math.min(1, emAlpha));
                const ex = cx + 22;
                const ey = m.mapY * TILE_PX + 2 - Math.sin(cycle * 3) * 2.5;
                ctx.fillStyle = '#fffbeb';
                ctx.strokeStyle = '#6b3e26';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.roundRect(ex - 9, ey - 9, 18, 16, 5);
                ctx.fill();
                ctx.stroke();
                ctx.font = '11px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
                ctx.fillText(getNpcEmote(m), ex, ey - 0.5);
                ctx.globalAlpha = 1;
              }
            }
            ctx.restore();
          }

          ctx.save();
          const pcx = Math.round(p.x * TILE_PX + TILE_PX / 2);
          const pTagTop = Math.round(p.y * TILE_PX + TILE_PX - 6);
          ctx.font = '700 13px "Noto Sans TC", "Microsoft JhengHei", "PingFang TC", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const pLabel = `🕵️ ${studentName}`;
          const pw = Math.ceil(ctx.measureText(pLabel).width) + 14;
          ctx.fillStyle = 'rgba(20, 83, 45, 0.95)';
          ctx.strokeStyle = '#bbf7d0';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(pcx - pw / 2, pTagTop, pw, 20, 5);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.fillText(pLabel, pcx, pTagTop + 10.5);
          ctx.restore();

          // Interactive Pet Chat / Campus Landmark Easter-Egg Floating Speech Bubble
          const activeBubble = bubbleRef.current;
          if (activeBubble && now < activeBubble.until) {
            const remain = activeBubble.until - now;
            const alpha = remain < 350 ? remain / 350 : 1;
            const floatLift = Math.sin(now / 260) * 2;
            ctx.save();
            ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
            ctx.font = '700 13px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            const bw = Math.ceil(ctx.measureText(activeBubble.text).width) + 22;
            const bx = Math.max(bw / 2 + 12, Math.min(CANVAS_W - bw / 2 - 12, activeBubble.x));
            const by = Math.max(36, activeBubble.y - 26 + floatLift);
            ctx.fillStyle = activeBubble.bg;
            ctx.strokeStyle = activeBubble.border;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(bx - bw / 2, by - 14, bw, 28, 10);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#241309';
            ctx.fillText(activeBubble.text, bx, by + 0.5);
            ctx.restore();
          } else if (activeBubble && now >= activeBubble.until) {
            bubbleRef.current = null;
          }

          // Dynamic Time-of-Day Campus Tint & Subtle Eastward-Style Corner Vignette
          if (timeOfDay.tint) {
            ctx.fillStyle = timeOfDay.tint;
            ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
          }
          const vig = ctx.createRadialGradient(
            CANVAS_W / 2,
            CANVAS_H / 2,
            CANVAS_W * 0.36,
            CANVAS_W / 2,
            CANVAS_H / 2,
            CANVAS_W * 0.65
          );
          vig.addColorStop(0, 'rgba(44, 24, 16, 0)');
          vig.addColorStop(1, 'rgba(44, 24, 16, 0.16)');
          ctx.fillStyle = vig;
          ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

          // Classic Pixel-RPG Circular Iris-Open Zone Transition
          if (irisProgressRef.current < 1) {
            irisProgressRef.current = Math.max(0, Math.min(1, irisProgressRef.current + dt * 2.5));
            const eased = Math.max(0, 1 - Math.pow(1 - irisProgressRef.current, 3));
            const maxR = Math.hypot(CANVAS_W, CANVAS_H);
            const curR = Math.max(0, eased * maxR);
            ctx.save();
            ctx.fillStyle = '#241409';
            ctx.beginPath();
            ctx.rect(0, 0, CANVAS_W, CANVAS_H);
            ctx.arc(pcx, p.y * TILE_PX + TILE_PX / 2, curR, 0, Math.PI * 2);
            ctx.fill('evenodd');
            ctx.restore();
          }
        }
      }

      // 鏡頭：大螢幕顯示整張地圖；手機把地圖放大並跟著玩家移動
      const box = canvas?.parentElement;
      if (canvas && box) {
        const fit = Math.min(box.clientWidth / CANVAS_W, box.clientHeight / CANVAS_H);
        const scale = fit * TILE_PX >= 24 ? fit : 42 / TILE_PX;
        const w = CANVAS_W * scale;
        const h = CANVAS_H * scale;
        const follow = (view: number, size: number, tile: number) =>
          size <= view
            ? (view - size) / 2
            : Math.min(0, Math.max(view - size, view / 2 - (tile + 0.5) * TILE_PX * scale));
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
        canvas.style.left = `${follow(box.clientWidth, w, playerRef.current.x)}px`;
        canvas.style.top = `${follow(box.clientHeight, h, playerRef.current.y)}px`;
      }

      // Render Always-Visible Top-Right Mini-Map Canvas (Outside Playable Map!)
      const mini = miniCanvasRef.current;
      if (mini) {
        const mctx = mini.getContext('2d');
        if (mctx) {
          mctx.clearRect(0, 0, mapCfg.width * MINI_SCALE, mapCfg.height * MINI_SCALE);
          for (let y = 0; y < mapCfg.height; y++) {
            for (let x = 0; x < mapCfg.width; x++) {
              mctx.fillStyle = getMiniTileColor(mapCfg.groundGrid[y][x]);
              mctx.fillRect(x * MINI_SCALE, y * MINI_SCALE, MINI_SCALE, MINI_SCALE);
            }
          }
          for (const prop of mapCfg.props) {
            if (prop.solid) {
              mctx.fillStyle = '#6b4423';
              mctx.fillRect(prop.x * MINI_SCALE, prop.y * MINI_SCALE, MINI_SCALE, MINI_SCALE);
            }
          }
          for (const pt of mapCfg.portals) {
            mctx.fillStyle = '#facc15';
            mctx.fillRect(pt.x * MINI_SCALE - 1, pt.y * MINI_SCALE - 1, MINI_SCALE + 2, MINI_SCALE + 2);
          }
          for (const m of zoneMissions) {
            const st = getMissionStatus(m, records, teacherConfig);
            mctx.fillStyle = st.completed
              ? '#16a34a'
              : m.type === 'SIDE'
              ? '#f59e0b'
              : st.isCurrentRecommended
              ? '#dc2626'
              : '#2563eb';
            mctx.beginPath();
            mctx.arc(
              m.mapX * MINI_SCALE + MINI_SCALE / 2,
              m.mapY * MINI_SCALE + MINI_SCALE / 2,
              2.6,
              0,
              Math.PI * 2
            );
            mctx.fill();
          }
          const px = p.x * MINI_SCALE + MINI_SCALE / 2;
          const py = p.y * MINI_SCALE + MINI_SCALE / 2;
          mctx.fillStyle = '#ffffff';
          mctx.beginPath();
          mctx.arc(px, py, 4, 0, Math.PI * 2);
          mctx.fill();
          mctx.fillStyle = '#16a34a';
          mctx.beginPath();
          mctx.arc(px, py, 2.7, 0, Math.PI * 2);
          mctx.fill();
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [
    mapCfg,
    zoneMissions,
    blockedSet,
    portalSet,
    records,
    teacherConfig,
    isModalOpen,
    studentName,
    playerStyle,
    zoneMastery,
    timeOfDay,
    onChangeZone,
    onTriggerMission,
    onLockedNotice,
  ]);

  const walkToTile = (clickX: number, clickY: number) => {
    if (clickX < 0 || clickX >= mapCfg.width || clickY < 0 || clickY >= mapCfg.height) return;
    const p = playerRef.current;

    const clickedNpc = zoneMissions.find((m) => m.mapX === clickX && m.mapY === clickY);
    if (clickedNpc) {
      soundFX.play('click');
      if (Math.hypot(p.x - clickedNpc.mapX, p.y - clickedNpc.mapY) <= 1.75) {
        const st = getMissionStatus(clickedNpc, records, teacherConfig);
        if (st.unlocked) {
          soundFX.play('questOpen');
          onTriggerMission(clickedNpc);
        } else {
          soundFX.play('error');
          onLockedNotice(st.lockReason || '此任務尚未開放');
        }
        return;
      }

      const neighbors = [
        { x: clickedNpc.mapX, y: clickedNpc.mapY + 1 },
        { x: clickedNpc.mapX - 1, y: clickedNpc.mapY },
        { x: clickedNpc.mapX + 1, y: clickedNpc.mapY },
        { x: clickedNpc.mapX, y: clickedNpc.mapY - 1 },
      ].filter(
        (n) =>
          n.x >= 0 &&
          n.x < mapCfg.width &&
          n.y >= 0 &&
          n.y < mapCfg.height &&
          !blockedSet.has(`${n.x},${n.y}`)
      );

      neighbors.sort(
        (a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)
      );

      for (const nb of neighbors) {
        const path = findShortestPath(p.x, p.y, nb.x, nb.y, blockedSet, mapCfg.width, mapCfg.height);
        if (path.length > 0 || (Math.round(p.x) === nb.x && Math.round(p.y) === nb.y)) {
          p.path = path;
          p.pendingMission = clickedNpc;
          return;
        }
      }
      return;
    }

    if (!blockedSet.has(`${clickX},${clickY}`)) {
      soundFX.play('click');
      const path = findShortestPath(p.x, p.y, clickX, clickY, blockedSet, mapCfg.width, mapCfg.height);
      p.path = path;
      p.pendingMission = null;
    }
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isModalOpen) return;
    // 剛剛是按住走路，放開時不要再當成點選
    if (heldRef.current) {
      heldRef.current = false;
      return;
    }
    stopGuide();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    const rawTileX = ((e.clientX - rect.left) * scaleX) / TILE_PX;
    const rawTileY = ((e.clientY - rect.top) * scaleY) / TILE_PX;
    const clickX = Math.floor(rawTileX);
    const clickY = Math.floor(rawTileY);

    // 1. Clicking Pet Follower triggers joyful bounce & cute voice reaction!
    if (playerStyle.petId !== 'none') {
      const pet = petPosRef.current;
      if (Math.hypot(rawTileX - (pet.x + 0.5), rawTileY - (pet.y + 0.5)) <= 0.78) {
        soundFX.playStarChime(1);
        const lines = PET_CHAT_LINES[playerStyle.petId];
        const pick = lines[Math.floor(Math.random() * lines.length)] || '✨ 一起加油！';
        pet.hopUntil = performance.now() + 900;
        bubbleRef.current = {
          x: pet.x * TILE_PX + TILE_PX / 2,
          y: pet.y * TILE_PX,
          text: pick,
          until: performance.now() + 2600,
          bg: 'rgba(255, 251, 235, 0.96)',
          border: '#d97706',
        };
        return;
      }
    }

    // 2. Clicking Campus Landmarks / Props reveals fun micro-easter-egg speech bubbles!
    const triggerLandmarkBubble = (text: string) => {
      soundFX.play('click', 0.35);
      bubbleRef.current = {
        x: clickX * TILE_PX + TILE_PX / 2,
        y: clickY * TILE_PX,
        text,
        until: performance.now() + 2800,
        bg: 'rgba(254, 249, 238, 0.96)',
        border: '#8b5a2b',
      };
    };
    if (zoneId === 'admin_lab' && clickY <= 2 && clickX >= 15 && clickX <= 22) {
      triggerLandmarkBubble(
        zoneMastery.l04
          ? '💚 伺服器陣列全綠燈！L04 模組防線運轉完美！'
          : '💻 資訊室主機群：溫度 34°C，等待模組化優化中...'
      );
      return;
    }
    if (zoneId === 'admin_lab' && clickX >= 17 && clickX <= 20 && clickY >= 9 && clickY <= 11) {
      triggerLandmarkBubble(
        zoneMastery.l04
          ? '🌸 淨化後的生態園百花齊放，池裡小魚游得超開心！'
          : '🌿 校園生態池：水質清澈，隱約看得到池裡的小魚！'
      );
      return;
    }
    if (zoneId === 'admin_lab' && clickX >= 11 && clickX <= 15 && clickY >= 3 && clickY <= 4) {
      triggerLandmarkBubble('📐 研發室白板筆記：畫正多邊形(邊數, 邊長) 每次轉 360 ÷ 邊數！');
      return;
    }
    if (zoneId === 'library_counseling' && clickY <= 3 && clickX >= 2 && clickX <= 21 && blockedSet.has(`${clickX},${clickY}`)) {
      triggerLandmarkBubble('📚 館藏典籍：《媒體識讀入門》與《反霸凌 1953 守護手冊》整齊排列中！');
      return;
    }
    if (zoneId === 'boardgame_arena' && clickX >= 9 && clickX <= 17 && clickY >= 4 && clickY <= 6 && blockedSet.has(`${clickX},${clickY}`)) {
      triggerLandmarkBubble('🃏 桌遊社牌桌：留著麗娜大師的雙清單撲克排序秘笈！');
      return;
    }
    if (zoneId === 'principal_tower' && clickX >= 10 && clickX <= 13 && clickY >= 5 && clickY <= 7) {
      triggerLandmarkBubble(
        zoneMastery.m20
          ? '💎 真相核心已全面淨化！金藍星輝守護全校！'
          : '⚡ 真相核心水晶正抵擋混沌病毒，快找林校長啟動防線！'
      );
      return;
    }

    walkToTile(clickX, clickY);
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isModalOpen) {
      hoverTileRef.current = null;
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    const tx = Math.floor(((e.clientX - rect.left) * scaleX) / TILE_PX);
    const ty = Math.floor(((e.clientY - rect.top) * scaleY) / TILE_PX);
    if (tx >= 0 && tx < mapCfg.width && ty >= 0 && ty < mapCfg.height) {
      hoverTileRef.current = { x: tx, y: ty };
    } else {
      hoverTileRef.current = null;
    }
  };

  const handleMiniMapClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isModalOpen) return;
    const mini = miniCanvasRef.current;
    if (!mini) return;
    const rect = mini.getBoundingClientRect();
    const scaleX = (mapCfg.width * MINI_SCALE) / rect.width;
    const scaleY = (mapCfg.height * MINI_SCALE) / rect.height;
    const clickX = Math.floor(((e.clientX - rect.left) * scaleX) / MINI_SCALE);
    const clickY = Math.floor(((e.clientY - rect.top) * scaleY) / MINI_SCALE);
    walkToTile(clickX, clickY);
  };

  const zoneInfo = ZONE_INFO[zoneId];

  return (
    <div
      className="relative w-full h-full flex flex-col items-center justify-center overflow-hidden select-none p-2 md:px-4 md:py-2 gap-2"
      style={{
        backgroundColor: '#e6d3b3',
        backgroundImage:
          'radial-gradient(circle at 50% 50%, rgba(255, 250, 240, 0.45) 0%, rgba(180, 138, 88, 0.25) 100%)',
      }}
    >
      {/* Dedicated Compact Top Bar OUTSIDE Playable Map: Left = Zone Title, Right = Always-Visible Campus Mini-Map! */}
      <div className="w-full max-w-[1152px] flex items-center justify-between gap-2.5 px-3 py-1 rounded-xl bg-[#563219] border-2 border-[#c89256] shadow-md shrink-0">
        {/* Left: Zone Title & Controls Hint */}
        <div className="hidden sm:flex flex-col justify-center min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <div className="p-1 rounded-md bg-[#d97706] border border-[#fef3c7] text-white shrink-0">
              <Compass className="w-3.5 h-3.5" />
            </div>
            <span className="text-[11px] font-extrabold px-1.5 py-0.5 rounded bg-[#3c210f] text-[#fde68a] border border-[#b8824c] shrink-0">
              {zoneInfo.chapterBadge}
            </span>
            <h2 className="text-xs sm:text-sm md:text-base font-black text-[#fffbeb] tracking-wide truncate">
              {zoneInfo.name}
            </h2>
            <span className="hidden md:inline-flex items-center px-1.5 py-0.5 rounded bg-[#3c210f]/75 border border-[#d9a066]/60 text-[11px] font-extrabold text-[#fef3c7] shrink-0">
              {timeOfDay.badge}
            </span>
            {zoneMastery.currentPurified && (
              <span className="hidden lg:inline-flex items-center px-2 py-0.5 rounded-full bg-[#15803d] border border-[#86efac] text-[11px] font-black text-[#fffbeb] shrink-0">
                ✨ 區域已淨化
              </span>
            )}
          </div>
          <p className="text-[11px] text-[#fff3dc] truncate mt-0.5 hidden sm:block">
            {zoneInfo.description}（<span className="text-[#fde68a] font-mono">WASD</span> 移動・按住 <span className="text-[#fde68a] font-mono">Shift</span> 衝刺・點跟班／設備有彩蛋）
          </p>
        </div>

        {/* Top-Right (Always Visible at ALL window widths & Outside Playable Map!): Campus Topology + Live Radar Mini-Map */}
        <div className="flex items-center gap-2 bg-[#fdf6e7] px-2.5 py-1.5 rounded-lg border-2 border-[#d9a066] shadow-inner shrink-0 text-[#3b2314]">
          {/* 4-Building Campus Topology Switcher */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[10px] font-black text-[#5c381e] flex items-center gap-1">
                <MapIcon className="w-3 h-3 text-[#b45309]" />
                <span>校園縮圖</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  soundFX.play('portal');
                  onChangeZone('principal_tower', 11, 11);
                }}
                className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold border transition cursor-pointer ${
                  zoneId === 'principal_tower'
                    ? 'bg-[#16a34a] border-[#14532d] text-white'
                    : 'bg-[#f5e6c8] border-[#b88b58] text-[#5c381e] hover:bg-[#fde68a]'
                }`}
                title="點擊前往：校長室中央真相核心塔"
              >
                {zoneId === 'principal_tower' ? '📍' : '🏰'}核心塔
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1">
              {(
                [
                  { id: 'admin_lab', short: '行政室' },
                  { id: 'library_counseling', short: '媒體館' },
                  { id: 'boardgame_arena', short: '桌遊館' },
                ] as Array<{ id: CampusZoneId; short: string }>
              ).map((b) => {
                const active = zoneId === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      soundFX.play('portal');
                      const def = CAMPUS_MAPS[b.id].defaultSpawn;
                      onChangeZone(b.id, def.x, def.y);
                    }}
                    className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold border text-center transition cursor-pointer ${
                      active
                        ? 'bg-[#16a34a] border-[#14532d] text-white'
                        : 'bg-[#f5e6c8] border-[#b88b58] text-[#5c381e] hover:bg-[#fde68a]'
                    }`}
                    title={`點擊前往：${ZONE_INFO[b.id].name}`}
                  >
                    {active ? '📍' : ''}
                    {b.short}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live 24x15 Room Radar Thumbnail */}
          <canvas
            ref={miniCanvasRef}
            width={mapCfg.width * MINI_SCALE}
            height={mapCfg.height * MINI_SCALE}
            onClick={handleMiniMapClick}
            className="w-[96px] h-[60px] sm:w-[112px] sm:h-[70px] rounded border-2 border-[#8b5a2b] pixelated cursor-pointer shrink-0"
            title="即時區域縮圖（綠點=你的位置，點擊任意位置可自動尋路）"
          />
        </div>
      </div>

      {/* Main Scaled 24x15 RPG Viewport — 100% Unobstructed Corners + JRPG Camera Focus Pull on Dialogue! */}
      <div className="relative flex-1 min-h-0 max-w-full aspect-[24/15] rounded-xl overflow-hidden border-4 border-[#5c381e] ring-4 ring-[#c89256] shadow-2xl bg-[#d8c39e]">
        <canvas
          ref={canvasRef}
          width={CANVAS_W * CANVAS_SCALE}
          height={CANVAS_H * CANVAS_SCALE}
          onClick={handleCanvasClick}
          onPointerDown={(e) => {
            heldRef.current = false;
            if (!isModalOpen && e.button === 0) {
              holdRef.current = { x: e.clientX, y: e.clientY, since: performance.now() };
            }
          }}
          onPointerMove={(e) => {
            if (holdRef.current) {
              holdRef.current.x = e.clientX;
              holdRef.current.y = e.clientY;
            }
          }}
          onContextMenu={(e) => e.preventDefault()}
          onMouseMove={handleCanvasMouseMove}
          onMouseLeave={() => {
            hoverTileRef.current = null;
          }}
          className={`absolute max-w-none cursor-pointer touch-none transition-[transform,filter] duration-500 ease-out ${
            isModalOpen ? 'scale-[1.08] blur-[1.5px] brightness-[0.88]' : 'scale-100 blur-0 brightness-100'
          }`}
        />

        {!sheetsLoaded && (
          <div className="absolute inset-0 bg-[#fdf6e7]/95 flex items-center justify-center text-[#5c381e] font-extrabold">
            載入 2D 校園像素地圖圖集中...
          </div>
        )}

        {/* 任務追蹤：隨時看得到下一步，按一下就自動帶路 */}
        {quest && !isModalOpen && (
          <div className="absolute top-2 left-2 z-20 max-w-[78%] sm:max-w-sm flex items-center gap-2 pl-3 pr-1.5 py-1.5 rounded-xl bg-[#3c210f]/90 border-2 border-[#d9a066] text-[#fffbeb]">
            <div className="min-w-0">
              <div className="text-xs font-bold text-[#fde68a]">
                {pausedMissionId ? '解到一半' : '下一件委託'}
                {quest.zone !== zoneId && `・${ZONE_SHORT[quest.zone]}`}
              </div>
              <div className="text-sm font-black truncate">
                {quest.id} {quest.title}
              </div>
            </div>
            <button
              type="button"
              title="自動走過去（G）"
              onClick={() => {
                soundFX.play('click');
                if (guideId) {
                  playerRef.current.path = [];
                  stopGuide();
                } else {
                  setGuideId(quest.id);
                }
              }}
              className="puzzle-tool shrink-0"
            >
              {guideId ? '停下' : '帶我去'}
            </button>
          </div>
        )}

        {/* Portal Hint Banner */}
        {nearbyPortal && !nearbyMission && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-[#563219]/95 border-2 border-[#fcd34d] px-4 py-2 rounded-full text-xs md:text-sm font-extrabold text-[#fffbeb] shadow-lg pointer-events-none">
            🚪 踏入通道即可 {nearbyPortal.label}
          </div>
        )}

        {/* Interactive NPC Prompt Button */}
        {nearbyMission && !isModalOpen && (
          <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-20 max-w-[92%]">
            <button
              type="button"
              onClick={() => {
                const st = getMissionStatus(nearbyMission, records, teacherConfig);
                if (st.unlocked) {
                  soundFX.play('questOpen');
                  onTriggerMission(nearbyMission);
                } else {
                  soundFX.play('error');
                  onLockedNotice(st.lockReason || '此任務尚未開放');
                }
              }}
              className={`max-w-full flex items-center gap-2 px-4 py-2 rounded-xl font-extrabold text-xs sm:text-sm shadow-xl border-2 transition transform hover:scale-105 active:scale-95 cursor-pointer ${
                nearbyMission.type === 'SIDE'
                  ? 'bg-[#d97706] hover:bg-[#b45309] border-[#fef08a] text-white'
                  : 'bg-[#16a34a] hover:bg-[#15803d] border-[#dcfce7] text-white'
              }`}
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span className="truncate">
                與【{nearbyMission.npcName}】對話 — {nearbyMission.id}《{nearbyMission.title}》
              </span>
              <span className="text-[11px] px-2 py-0.5 rounded bg-black/25 border border-white/30 shrink-0">
                Space / 點擊
              </span>
            </button>
          </div>
        )}

        {/* Touch / Tablet Wooden D-Pad (Collapsed by default on desktop so S05/M06 are 100% unobstructed!) */}
        {showDpad ? (
          <div className="absolute bottom-3 right-3 grid grid-cols-3 gap-1 w-28 h-28 md:opacity-85 hover:opacity-100 transition-opacity z-20">
            <div />
            <button
              type="button"
              aria-label="向上移動"
              onPointerDown={() => (dpadDirRef.current = 'up')}
              onPointerUp={() => (dpadDirRef.current = null)}
              onPointerLeave={() => (dpadDirRef.current = null)}
              className="bg-[#563219]/90 border-2 border-[#d9a066] rounded-lg text-[#fffbeb] font-bold flex items-center justify-center active:bg-[#8b5a2b] cursor-pointer"
            >
              ▲
            </button>
            <button
              type="button"
              aria-label="收合虛擬方向鍵"
              onClick={() => {
                soundFX.play('click');
                dpadDirRef.current = null;
                setShowDpad(false);
              }}
              className="bg-[#3c210f]/90 hover:bg-[#7f1d1d] border border-[#d9a066] rounded-lg text-[#fef3c7] flex items-center justify-center cursor-pointer"
              title="收合虛擬方向鍵"
            >
              <X className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              aria-label="向左移動"
              onPointerDown={() => (dpadDirRef.current = 'left')}
              onPointerUp={() => (dpadDirRef.current = null)}
              onPointerLeave={() => (dpadDirRef.current = null)}
              className="bg-[#563219]/90 border-2 border-[#d9a066] rounded-lg text-[#fffbeb] font-bold flex items-center justify-center active:bg-[#8b5a2b] cursor-pointer"
            >
              ◀
            </button>
            <div className="bg-[#3c210f]/75 rounded-lg border border-[#b8824c] flex items-center justify-center text-[10px] text-[#f5dec0] font-bold">
              移動
            </div>
            <button
              type="button"
              aria-label="向右移動"
              onPointerDown={() => (dpadDirRef.current = 'right')}
              onPointerUp={() => (dpadDirRef.current = null)}
              onPointerLeave={() => (dpadDirRef.current = null)}
              className="bg-[#563219]/90 border-2 border-[#d9a066] rounded-lg text-[#fffbeb] font-bold flex items-center justify-center active:bg-[#8b5a2b] cursor-pointer"
            >
              ▶
            </button>
            <div />
            <button
              type="button"
              aria-label="向下移動"
              onPointerDown={() => (dpadDirRef.current = 'down')}
              onPointerUp={() => (dpadDirRef.current = null)}
              onPointerLeave={() => (dpadDirRef.current = null)}
              className="bg-[#563219]/90 border-2 border-[#d9a066] rounded-lg text-[#fffbeb] font-bold flex items-center justify-center active:bg-[#8b5a2b] cursor-pointer"
            >
              ▼
            </button>
            <div />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              soundFX.play('click');
              setShowDpad(true);
            }}
            className="absolute bottom-2.5 right-2.5 z-20 px-2.5 py-1.5 rounded-lg bg-[#563219]/85 hover:bg-[#563219] border-2 border-[#d9a066] text-[#fffbeb] text-[11px] font-extrabold flex items-center gap-1 shadow-md transition cursor-pointer"
            title="展開觸控虛擬方向鍵"
          >
            <Gamepad2 className="w-3.5 h-3.5 text-[#fde68a]" />
            <span className="hidden sm:inline">方向鍵</span>
          </button>
        )}
      </div>
    </div>
  );
};
