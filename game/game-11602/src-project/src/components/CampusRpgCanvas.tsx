import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CAMPUS_MAPS, TileSpriteRef } from '../data/campusMaps';
import { MISSIONS, ZONE_INFO } from '../data/missions';
import { CampusZoneId, Direction, MissionMeta, PortalDef, RecordsMap, TeacherConfig } from '../types/game';
import { getMissionStatus } from '../utils/missionUnlock';
import { soundFX } from '../utils/soundManager';
import { Compass, Map as MapIcon, Minimize2, Sparkles } from 'lucide-react';

interface CampusRpgCanvasProps {
  zoneId: CampusZoneId;
  playerTeleportTarget: { zone: CampusZoneId; x: number; y: number; nonce: number } | null;
  records: RecordsMap;
  teacherConfig: TeacherConfig;
  isModalOpen: boolean;
  studentName: string;
  onChangeZone: (zone: CampusZoneId, spawnX: number, spawnY: number) => void;
  onTriggerMission: (mission: MissionMeta) => void;
  onLockedNotice: (msg: string) => void;
}

const TILE_PX = 48; // 16px * 3x crisp pixel scale
const CANVAS_W = 24 * TILE_PX; // 1152
const CANVAS_H = 15 * TILE_PX; // 720
const MINI_SCALE = 6; // 24*6 = 144px, 15*6 = 90px

const DIR_TO_COL: Record<Direction, number> = {
  left: 23,
  down: 24,
  up: 25,
  right: 26,
};

function getNpcBaseRow(seed: string): number {
  const rows = [0, 3, 9, 12, 15];
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return rows[hash % rows.length];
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

export const CampusRpgCanvas: React.FC<CampusRpgCanvasProps> = ({
  zoneId,
  playerTeleportTarget,
  records,
  teacherConfig,
  isModalOpen,
  studentName,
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
  const [nearbyMission, setNearbyMission] = useState<MissionMeta | null>(null);
  const [nearbyPortal, setNearbyPortal] = useState<PortalDef | null>(null);
  const [sheetsLoaded, setSheetsLoaded] = useState(false);
  const [miniMapExpanded, setMiniMapExpanded] = useState(true);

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
  }, [zoneId, playerTeleportTarget, mapCfg, blockedSet]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isModalOpen) {
        keysRef.current.clear();
        return;
      }
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const k = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        e.preventDefault();
        keysRef.current.add(k);
        playerRef.current.path = [];
        playerRef.current.pendingMission = null;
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
  }, [isModalOpen, nearbyMission, records, teacherConfig, onTriggerMission, onLockedNotice]);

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

    const drawCharacter = (
      ctx: CanvasRenderingContext2D,
      tileX: number,
      tileY: number,
      baseRow: number,
      dir: Direction,
      frameOffset: number,
      highlightColor?: string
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
      ctx.fillStyle = 'rgba(44, 24, 16, 0.42)';
      ctx.fill();
      ctx.restore();

      const img = imagesRef.current.urban;
      if (img && img.complete && img.naturalWidth > 0) {
        const col = DIR_TO_COL[dir];
        const row = baseRow + frameOffset;
        ctx.drawImage(img, col * 16, row * 16, 16, 16, px, py - 6, TILE_PX, TILE_PX);
      } else {
        ctx.fillStyle = '#d97706';
        ctx.fillRect(px + 10, py + 6, 28, 36);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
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

        const speed = 5.5;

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
            p.animTimer += dt * 9;
            soundFX.play('step');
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
            soundFX.play('step');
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

      // 1. Render Main 2D Campus Canvas
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = false;
          ctx.fillStyle = '#d8c39e';
          ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

          for (let y = 0; y < mapCfg.height; y++) {
            for (let x = 0; x < mapCfg.width; x++) {
              drawTileSprite(ctx, mapCfg.groundGrid[y][x], x * TILE_PX, y * TILE_PX);
            }
          }

          ctx.strokeStyle = 'rgba(92, 56, 30, 0.08)';
          ctx.lineWidth = 1;
          for (let x = 0; x <= mapCfg.width; x++) {
            ctx.beginPath();
            ctx.moveTo(x * TILE_PX, 0);
            ctx.lineTo(x * TILE_PX, CANVAS_H);
            ctx.stroke();
          }
          for (let y = 0; y <= mapCfg.height; y++) {
            ctx.beginPath();
            ctx.moveTo(0, y * TILE_PX);
            ctx.lineTo(CANVAS_W, y * TILE_PX);
            ctx.stroke();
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
            renderables.push({
              sortY: prop.y,
              draw: () => drawTileSprite(ctx, prop.sprite, prop.x * TILE_PX, prop.y * TILE_PX),
            });
          }

          for (const m of zoneMissions) {
            const st = getMissionStatus(m, records, teacherConfig);
            const npcRow = getNpcBaseRow(m.npcSeed);
            const idleFrame = Math.floor(now / 700 + m.orderIndex) % 2 === 0 ? 0 : 1;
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
                drawCharacter(ctx, m.mapX, m.mapY, npcRow, 'down', idleFrame === 0 ? 0 : 1, aura);
              },
            });
          }

          const playerFrame = p.moving ? (Math.floor(p.animTimer) % 2 === 0 ? 1 : 2) : 0;
          renderables.push({
            sortY: p.y,
            draw: () => {
              drawCharacter(
                ctx,
                p.x,
                p.y,
                6,
                p.dir,
                playerFrame,
                'rgba(245, 158, 11, 0.38)'
              );
            },
          });

          renderables.sort((a, b) => a.sortY - b.sortY);
          for (const item of renderables) {
            item.draw();
          }

          ctx.save();
          ctx.font = 'bold 13px "Microsoft JhengHei", sans-serif';
          ctx.textAlign = 'center';
          for (const lbl of mapCfg.labels) {
            const lx = lbl.x * TILE_PX;
            const ly = lbl.y * TILE_PX;
            const tw = ctx.measureText(lbl.text).width + 16;
            ctx.fillStyle = 'rgba(78, 44, 22, 0.92)';
            ctx.strokeStyle = '#eab676';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(lx - tw / 2, ly - 11, tw, 22, 6);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#fffbeb';
            ctx.fillText(lbl.text, lx, ly + 4);
          }
          ctx.restore();

          const bob = Math.sin(now / 210) * 4;
          for (const m of zoneMissions) {
            const st = getMissionStatus(m, records, teacherConfig);
            const rec = records[m.id];
            const cx = m.mapX * TILE_PX + TILE_PX / 2;
            const cy = m.mapY * TILE_PX - 12 + (st.completed ? 0 : bob);

            ctx.save();
            ctx.font = 'bold 11px "Microsoft JhengHei", sans-serif';
            ctx.textAlign = 'center';
            const tagText = `${m.id} ${m.npcName}`;
            const nw = ctx.measureText(tagText).width + 12;
            ctx.fillStyle = 'rgba(59, 33, 16, 0.9)';
            ctx.strokeStyle = '#cfa977';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.roundRect(cx - nw / 2, m.mapY * TILE_PX + TILE_PX - 6, nw, 17, 4);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = m.type === 'SIDE' ? '#fde68a' : '#fffbeb';
            ctx.fillText(tagText, cx, m.mapY * TILE_PX + TILE_PX + 6);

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

            ctx.font = 'bold 12px "Microsoft JhengHei", sans-serif';
            const bw = Math.max(28, ctx.measureText(badgeText).width + 14);
            ctx.fillStyle = bg;
            ctx.strokeStyle = border;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(cx - bw / 2, cy - 18, bw, 22, 6);
            ctx.fill();
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(cx - 5, cy + 4);
            ctx.lineTo(cx + 5, cy + 4);
            ctx.lineTo(cx, cy + 10);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = '#ffffff';
            ctx.fillText(badgeText, cx, cy - 3);
            ctx.restore();
          }

          ctx.save();
          const pcx = p.x * TILE_PX + TILE_PX / 2;
          const pcy = p.y * TILE_PX + TILE_PX + 5;
          ctx.font = 'bold 11px "Microsoft JhengHei", sans-serif';
          ctx.textAlign = 'center';
          const pLabel = `🕵️ ${studentName}`;
          const pw = ctx.measureText(pLabel).width + 12;
          ctx.fillStyle = 'rgba(22, 101, 52, 0.92)';
          ctx.strokeStyle = '#bbf7d0';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(pcx - pw / 2, pcy - 12, pw, 16, 4);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.fillText(pLabel, pcx, pcy);
          ctx.restore();
        }
      }

      // 2. Render Top-Right Live Mini-Map Thumbnail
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

          // Portal Doors on Mini-map
          for (const pt of mapCfg.portals) {
            mctx.fillStyle = '#facc15';
            mctx.fillRect(pt.x * MINI_SCALE - 1, pt.y * MINI_SCALE - 1, MINI_SCALE + 2, MINI_SCALE + 2);
          }

          // NPC Markers on Mini-map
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
              3,
              0,
              Math.PI * 2
            );
            mctx.fill();
          }

          // Live Pulsing Player Dot on Mini-map
          const px = p.x * MINI_SCALE + MINI_SCALE / 2;
          const py = p.y * MINI_SCALE + MINI_SCALE / 2;
          mctx.fillStyle = '#ffffff';
          mctx.beginPath();
          mctx.arc(px, py, 4.5, 0, Math.PI * 2);
          mctx.fill();
          mctx.fillStyle = '#16a34a';
          mctx.beginPath();
          mctx.arc(px, py, 3, 0, Math.PI * 2);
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
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    const clickX = Math.floor(((e.clientX - rect.left) * scaleX) / TILE_PX);
    const clickY = Math.floor(((e.clientY - rect.top) * scaleY) / TILE_PX);
    walkToTile(clickX, clickY);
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
      className="relative w-full h-full flex items-center justify-center overflow-hidden select-none p-2 md:p-4"
      style={{
        backgroundColor: '#e6d3b3',
        backgroundImage:
          'radial-gradient(circle at 50% 50%, rgba(255, 250, 240, 0.45) 0%, rgba(180, 138, 88, 0.25) 100%)',
      }}
    >
      {/* Main Scaled RPG Viewport with Stardew Pixel Oak Frame */}
      <div className="relative max-w-full max-h-full aspect-[24/15] rounded-xl overflow-hidden border-4 border-[#5c381e] ring-4 ring-[#c89256] shadow-2xl bg-[#d8c39e]">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onClick={handleCanvasClick}
          className="w-full h-full object-contain pixelated cursor-pointer"
        />

        {!sheetsLoaded && (
          <div className="absolute inset-0 bg-[#fdf6e7]/95 flex items-center justify-center text-[#5c381e] font-extrabold">
            載入 2D 校園像素地圖圖集中...
          </div>
        )}

        {/* Top-Left Wooden Zone Signpost */}
        <div className="absolute top-3 left-3 pointer-events-none flex items-center gap-2.5 bg-[#563219]/95 border-2 border-[#e2b170] px-3.5 py-2 rounded-xl shadow-lg max-w-[58%]">
          <div className="p-1.5 rounded-lg bg-[#d97706] border border-[#fef3c7] text-white shrink-0">
            <Compass className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold px-1.5 py-0.5 rounded bg-[#3c210f] text-[#fde68a] border border-[#b8824c] shrink-0">
                {zoneInfo.chapterBadge}
              </span>
              <h2 className="text-sm md:text-base font-black text-[#fffbeb] tracking-wide truncate">
                {zoneInfo.name}
              </h2>
            </div>
            <p className="text-[11px] text-[#f5dec0] hidden xl:block truncate">{zoneInfo.description}</p>
          </div>
        </div>

        {/* Top-Right Interactive Campus Mini-Map Widget */}
        <div className="absolute top-3 right-3 z-20 flex flex-col items-end">
          {!miniMapExpanded ? (
            <button
              type="button"
              onClick={() => {
                soundFX.play('click');
                setMiniMapExpanded(true);
              }}
              className="px-3 py-1.5 rounded-xl bg-[#563219]/95 hover:bg-[#6e4223] border-2 border-[#e2b170] text-[#fffbeb] text-xs font-extrabold flex items-center gap-1.5 shadow-lg cursor-pointer"
            >
              <MapIcon className="w-3.5 h-3.5 text-[#fcd34d]" />
              <span>校園縮圖</span>
            </button>
          ) : (
            <div className="w-44 sm:w-48 rounded-xl bg-[#fdf6e7]/95 border-3 border-[#5c381e] shadow-xl overflow-hidden text-[#3b2314]">
              {/* Mini-Map Wooden Title Bar */}
              <div className="px-2.5 py-1 bg-[#563219] text-[#fffbeb] flex items-center justify-between border-b border-[#3c210f]">
                <span className="text-[11px] font-extrabold flex items-center gap-1">
                  <MapIcon className="w-3 h-3 text-[#fcd34d]" />
                  <span>校園地圖縮圖</span>
                </span>
                <button
                  type="button"
                  onClick={() => setMiniMapExpanded(false)}
                  className="text-[#f5dec0] hover:text-white cursor-pointer"
                  title="收合縮圖"
                >
                  <Minimize2 className="w-3 h-3" />
                </button>
              </div>

              {/* 4-Building Campus Topology Map (Click to Travel) */}
              <div className="p-1.5 bg-[#f5e6c8] border-b border-[#cfa977]">
                <div className="flex justify-end pr-1 mb-1">
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.play('portal');
                      onChangeZone('principal_tower', 11, 11);
                    }}
                    className={`px-2 py-0.5 rounded text-[10px] font-extrabold border transition cursor-pointer ${
                      zoneId === 'principal_tower'
                        ? 'bg-[#16a34a] border-[#14532d] text-white shadow-xs'
                        : 'bg-[#fffaf0] border-[#b88b58] text-[#5c381e] hover:bg-[#fde68a]'
                    }`}
                    title="點擊前往：校長室中央真相核心塔"
                  >
                    {zoneId === 'principal_tower' ? '📍' : '🏰'} 核心塔
                  </button>
                </div>

                {/* North-East Connector Line */}
                <div className="flex justify-end pr-6 -my-0.5">
                  <div className="w-0.5 h-2 bg-[#8b5a2b]" />
                </div>

                <div className="grid grid-cols-3 gap-1 items-center">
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
                        className={`py-0.5 px-1 rounded text-[10px] font-extrabold border text-center truncate transition cursor-pointer ${
                          active
                            ? 'bg-[#16a34a] border-[#14532d] text-white shadow-xs'
                            : 'bg-[#fffaf0] border-[#b88b58] text-[#5c381e] hover:bg-[#fde68a]'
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

              {/* Live Current-Room Radar Thumbnail */}
              <div className="p-1.5 flex flex-col items-center bg-[#fdf6e7]">
                <canvas
                  ref={miniCanvasRef}
                  width={mapCfg.width * MINI_SCALE}
                  height={mapCfg.height * MINI_SCALE}
                  onClick={handleMiniMapClick}
                  className="w-full aspect-[24/15] rounded border border-[#8b5a2b] pixelated cursor-pointer"
                  title="點擊縮圖任意位置可自動尋路前往"
                />
                <div className="w-full flex items-center justify-between text-[9px] font-bold text-[#6e4b2b] mt-1 px-0.5">
                  <span>🟢 你的位置</span>
                  <span>🔴/🟡 委託</span>
                  <span>🟨 通道門</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom-Left Controls Hint Plaque */}
        <div className="absolute bottom-3 left-3 pointer-events-none hidden xl:flex items-center gap-1.5 bg-[#fffaf0]/90 border-2 border-[#b88b58] px-2.5 py-1 rounded-xl text-[11px] text-[#4a2e16] font-bold shadow">
          <span className="px-1.5 py-0.5 bg-[#efe0c2] rounded border border-[#b88b58] font-mono text-[#7c2d12]">
            WASD / 方向鍵
          </span>
          <span>或點擊地圖移動</span>
        </div>

        {/* Portal Hint Banner */}
        {nearbyPortal && !nearbyMission && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-[#563219]/95 border-2 border-[#fcd34d] px-4 py-2 rounded-full text-xs md:text-sm font-extrabold text-[#fffbeb] shadow-lg pointer-events-none">
            🚪 踏入通道即可 {nearbyPortal.label}
          </div>
        )}

        {/* Interactive NPC Prompt Button */}
        {nearbyMission && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20">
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
              className={`flex items-center gap-2.5 px-5 py-2.5 rounded-xl font-extrabold text-sm md:text-base shadow-xl border-2 transition transform hover:scale-105 active:scale-95 cursor-pointer ${
                nearbyMission.type === 'SIDE'
                  ? 'bg-[#d97706] hover:bg-[#b45309] border-[#fef08a] text-white'
                  : 'bg-[#16a34a] hover:bg-[#15803d] border-[#dcfce7] text-white'
              }`}
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>
                與【{nearbyMission.npcName}】對話 — 承接 {nearbyMission.id}《{nearbyMission.title}》
              </span>
              <span className="text-xs px-2 py-0.5 rounded bg-black/25 border border-white/30">
                Space / 點擊
              </span>
            </button>
          </div>
        )}

        {/* Touch / Tablet Wooden D-Pad */}
        <div className="absolute bottom-3 right-3 grid grid-cols-3 gap-1 w-28 h-28 md:opacity-75 hover:opacity-100 transition-opacity">
          <div />
          <button
            type="button"
            aria-label="向上移動"
            onPointerDown={() => (dpadDirRef.current = 'up')}
            onPointerUp={() => (dpadDirRef.current = null)}
            onPointerLeave={() => (dpadDirRef.current = null)}
            className="bg-[#563219]/90 border-2 border-[#d9a066] rounded-lg text-[#fffbeb] font-bold flex items-center justify-center active:bg-[#8b5a2b]"
          >
            ▲
          </button>
          <div />
          <button
            type="button"
            aria-label="向左移動"
            onPointerDown={() => (dpadDirRef.current = 'left')}
            onPointerUp={() => (dpadDirRef.current = null)}
            onPointerLeave={() => (dpadDirRef.current = null)}
            className="bg-[#563219]/90 border-2 border-[#d9a066] rounded-lg text-[#fffbeb] font-bold flex items-center justify-center active:bg-[#8b5a2b]"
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
            className="bg-[#563219]/90 border-2 border-[#d9a066] rounded-lg text-[#fffbeb] font-bold flex items-center justify-center active:bg-[#8b5a2b]"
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
            className="bg-[#563219]/90 border-2 border-[#d9a066] rounded-lg text-[#fffbeb] font-bold flex items-center justify-center active:bg-[#8b5a2b]"
          >
            ▼
          </button>
          <div />
        </div>
      </div>
    </div>
  );
};
