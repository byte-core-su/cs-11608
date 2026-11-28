import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CAMPUS_MAPS, TileSpriteRef } from '../data/campusMaps';
import { MISSIONS, ZONE_INFO } from '../data/missions';
import { CampusZoneId, Direction, MissionMeta, PortalDef, RecordsMap, TeacherConfig } from '../types/game';
import { getMissionStatus } from '../utils/missionUnlock';
import { soundFX } from '../utils/soundManager';
import { Compass, Sparkles } from 'lucide-react';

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

// Character column mapping on urban/tilemap_packed.png (cols 23..26)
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
      // Allow stepping onto goal if not blocked, otherwise check blocked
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
  const mapCfg = CAMPUS_MAPS[zoneId];

  const zoneMissions = useMemo(
    () => MISSIONS.filter((m) => m.zone === zoneId),
    [zoneId]
  );

  // Build blocked tile set (solid props + NPC tiles)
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

  // Mutable game state in ref for 60fps smooth loop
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
    portalCooldown: 0.6,
  });

  const keysRef = useRef<Set<string>>(new Set());
  const dpadDirRef = useRef<Direction | null>(null);
  const [nearbyMission, setNearbyMission] = useState<MissionMeta | null>(null);
  const [nearbyPortal, setNearbyPortal] = useState<PortalDef | null>(null);
  const [sheetsLoaded, setSheetsLoaded] = useState(false);

  const imagesRef = useRef<{
    urban: HTMLImageElement | null;
    indoor: HTMLImageElement | null;
  }>({ urban: null, indoor: null });

  // Load Kenney CC0 spritesheets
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

  // Apply zone spawn or teleport target
  useEffect(() => {
    if (playerTeleportTarget && playerTeleportTarget.zone === zoneId) {
      playerRef.current.x = playerTeleportTarget.x;
      playerRef.current.y = playerTeleportTarget.y;
      playerRef.current.dir = 'up';
      playerRef.current.path = [];
      playerRef.current.pendingMission = null;
      playerRef.current.portalCooldown = 0.6;
    } else {
      playerRef.current.x = mapCfg.defaultSpawn.x;
      playerRef.current.y = mapCfg.defaultSpawn.y;
      playerRef.current.path = [];
      playerRef.current.pendingMission = null;
      playerRef.current.portalCooldown = 0.6;
    }
  }, [zoneId, playerTeleportTarget, mapCfg]);

  // Keyboard controls (WASD + Arrows + Space/Enter to interact)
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

  // Helper to test collision box on tile grid
  const canOccupy = (nx: number, ny: number): boolean => {
    const margin = 0.28;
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

  // Main 60fps Game & Render Loop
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

      // Ground aura / shadow
      ctx.save();
      if (highlightColor) {
        ctx.beginPath();
        ctx.ellipse(px + TILE_PX / 2, py + TILE_PX * 0.82, 20, 9, 0, 0, Math.PI * 2);
        ctx.fillStyle = highlightColor;
        ctx.fill();
      }
      ctx.beginPath();
      ctx.ellipse(px + TILE_PX / 2, py + TILE_PX * 0.84, 14, 6, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.fill();
      ctx.restore();

      const img = imagesRef.current.urban;
      if (img && img.complete && img.naturalWidth > 0) {
        const col = DIR_TO_COL[dir];
        const row = baseRow + frameOffset;
        ctx.drawImage(img, col * 16, row * 16, 16, 16, px, py - 6, TILE_PX, TILE_PX);
      } else {
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(px + 10, py + 6, 28, 36);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const p = playerRef.current;

      if (p.portalCooldown > 0) {
        p.portalCooldown = Math.max(0, p.portalCooldown - dt);
      }

      // 1. Update Movement if no modal open
      if (!isModalOpen) {
        let vx = 0;
        let vy = 0;
        const keys = keysRef.current;
        const dpad = dpadDirRef.current;

        if (keys.has('w') || keys.has('arrowup') || dpad === 'up') vy -= 1;
        if (keys.has('s') || keys.has('arrowdown') || dpad === 'down') vy += 1;
        if (keys.has('a') || keys.has('arrowleft') || dpad === 'left') vx -= 1;
        if (keys.has('d') || keys.has('arrowright') || dpad === 'right') vx += 1;

        const speed = 5.4; // tiles per second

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
                // Face the NPC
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

        // Check Portals
        if (p.portalCooldown <= 0) {
          for (const portal of mapCfg.portals) {
            if (Math.hypot(p.x - portal.x, p.y - portal.y) < 0.65) {
              p.portalCooldown = 1.0;
              p.path = [];
              soundFX.play('portal');
              onChangeZone(portal.targetZone, portal.targetX, portal.targetY);
              break;
            }
          }
        }

        // Check Nearby Mission NPC & Portal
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

      // 2. Render Scene
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = false;
          ctx.fillStyle = '#090d16';
          ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

          // Ground Layer
          for (let y = 0; y < mapCfg.height; y++) {
            for (let x = 0; x < mapCfg.width; x++) {
              drawTileSprite(ctx, mapCfg.groundGrid[y][x], x * TILE_PX, y * TILE_PX);
            }
          }

          // Subtle tactical grid overlay
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.12)';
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

          // Glowing Portal Pads
          const pulse = 0.55 + 0.35 * Math.sin(now / 260);
          for (const portal of mapCfg.portals) {
            const px = portal.x * TILE_PX + TILE_PX / 2;
            const py = portal.y * TILE_PX + TILE_PX / 2;
            const grad = ctx.createRadialGradient(px, py, 4, px, py, 28);
            grad.addColorStop(0, `rgba(56, 189, 248, ${pulse})`);
            grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(px, py, 28, 0, Math.PI * 2);
            ctx.fill();
          }

          // Click-to-walk Path breadcrumbs
          if (p.path.length > 0) {
            ctx.save();
            for (let i = 0; i < p.path.length; i++) {
              const node = p.path[i];
              const cx = node.x * TILE_PX + TILE_PX / 2;
              const cy = node.y * TILE_PX + TILE_PX / 2;
              if (i === p.path.length - 1) {
                ctx.strokeStyle = '#38bdf8';
                ctx.lineWidth = 2.5;
                ctx.beginPath();
                ctx.arc(cx, cy, 12 + 3 * Math.sin(now / 150), 0, Math.PI * 2);
                ctx.stroke();
              } else {
                ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
                ctx.beginPath();
                ctx.arc(cx, cy, 4, 0, Math.PI * 2);
                ctx.fill();
              }
            }
            ctx.restore();
          }

          // Y-Sorted Renderables (Props + NPCs + Player)
          type RenderItem = {
            sortY: number;
            draw: () => void;
          };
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
              ? `rgba(56, 189, 248, ${0.45 + 0.3 * Math.sin(now / 200)})`
              : m.type === 'SIDE' && st.unlocked && !st.completed
              ? `rgba(251, 191, 36, ${0.35 + 0.25 * Math.sin(now / 240)})`
              : st.completed
              ? 'rgba(34, 197, 94, 0.28)'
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
                6, // Detective sprite row in urban/tilemap_packed.png
                p.dir,
                playerFrame,
                'rgba(56, 189, 248, 0.35)'
              );
            },
          });

          renderables.sort((a, b) => a.sortY - b.sortY);
          for (const item of renderables) {
            item.draw();
          }

          // Room / Area Sign Labels
          ctx.save();
          ctx.font = 'bold 13px "Microsoft JhengHei", sans-serif';
          ctx.textAlign = 'center';
          for (const lbl of mapCfg.labels) {
            const lx = lbl.x * TILE_PX;
            const ly = lbl.y * TILE_PX;
            const tw = ctx.measureText(lbl.text).width + 14;
            ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
            ctx.strokeStyle = lbl.color || '#38bdf8';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.roundRect(lx - tw / 2, ly - 11, tw, 22, 6);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = lbl.color || '#e2e8f0';
            ctx.fillText(lbl.text, lx, ly + 4);
          }
          ctx.restore();

          // Overhead NPC Quest Bubbles ([!], [⭐], [✓]) & Nameplates
          const bob = Math.sin(now / 210) * 4;
          for (const m of zoneMissions) {
            const st = getMissionStatus(m, records, teacherConfig);
            const rec = records[m.id];
            const cx = m.mapX * TILE_PX + TILE_PX / 2;
            const cy = m.mapY * TILE_PX - 12 + (st.completed ? 0 : bob);

            ctx.save();
            // Nameplate below NPC
            ctx.font = 'bold 11px "Microsoft JhengHei", sans-serif';
            ctx.textAlign = 'center';
            const tagText = `${m.id} ${m.npcName}`;
            const nw = ctx.measureText(tagText).width + 10;
            ctx.fillStyle = 'rgba(9, 13, 22, 0.86)';
            ctx.beginPath();
            ctx.roundRect(cx - nw / 2, m.mapY * TILE_PX + TILE_PX - 6, nw, 17, 4);
            ctx.fill();
            ctx.fillStyle = m.type === 'SIDE' ? '#fde047' : '#e2e8f0';
            ctx.fillText(tagText, cx, m.mapY * TILE_PX + TILE_PX + 6);

            // Overhead Quest Marker Bubble
            let badgeText = '!';
            let bg = '#0284c7';
            let border = '#7dd3fc';
            if (st.completed) {
              badgeText = `✓ ${'★'.repeat(rec?.stars || 3)}`;
              bg = '#15803d';
              border = '#86efac';
            } else if (!st.unlocked) {
              badgeText = '🔒';
              bg = '#334155';
              border = '#94a3b8';
            } else if (m.type === 'SIDE') {
              badgeText = '⭐';
              bg = '#b45309';
              border = '#fde047';
            } else if (st.isCurrentRecommended) {
              badgeText = '❗ 推薦';
              bg = '#0369a1';
              border = '#38bdf8';
            } else {
              badgeText = '！';
              bg = '#1d4ed8';
              border = '#93c5fd';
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

            // Speech pointer triangle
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

          // Player Nameplate
          ctx.save();
          const pcx = p.x * TILE_PX + TILE_PX / 2;
          const pcy = p.y * TILE_PX + TILE_PX + 5;
          ctx.font = 'bold 11px "Microsoft JhengHei", sans-serif';
          ctx.textAlign = 'center';
          const pLabel = `🕵️ ${studentName}`;
          const pw = ctx.measureText(pLabel).width + 10;
          ctx.fillStyle = 'rgba(8, 47, 73, 0.9)';
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(pcx - pw / 2, pcy - 12, pw, 16, 4);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#bae6fd';
          ctx.fillText(pLabel, pcx, pcy);
          ctx.restore();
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
    records,
    teacherConfig,
    isModalOpen,
    studentName,
    onChangeZone,
    onTriggerMission,
    onLockedNotice,
  ]);

  // Handle Mouse Click / Touch Tap on Canvas for Pathfinding & NPC Click
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isModalOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    const clickX = Math.floor(((e.clientX - rect.left) * scaleX) / TILE_PX);
    const clickY = Math.floor(((e.clientY - rect.top) * scaleY) / TILE_PX);

    if (clickX < 0 || clickX >= mapCfg.width || clickY < 0 || clickY >= mapCfg.height) return;

    const p = playerRef.current;

    // Did user click directly on an NPC (or within 0.6 tiles)?
    const clickedNpc = zoneMissions.find((m) => m.mapX === clickX && m.mapY === clickY);
    if (clickedNpc) {
      soundFX.play('click');
      // If already adjacent, trigger right away!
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

      // Otherwise find closest walkable neighbor around the NPC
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

    // Clicked a walkable floor tile
    if (!blockedSet.has(`${clickX},${clickY}`)) {
      soundFX.play('click');
      const path = findShortestPath(p.x, p.y, clickX, clickY, blockedSet, mapCfg.width, mapCfg.height);
      p.path = path;
      p.pendingMission = null;
    }
  };

  const zoneInfo = ZONE_INFO[zoneId];

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-slate-950 overflow-hidden select-none p-2 md:p-4">
      {/* Main Scaled RPG Viewport */}
      <div className="relative max-w-full max-h-full aspect-[24/15] shadow-2xl rounded-xl overflow-hidden border-2 border-cyan-500/40 bg-slate-900">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onClick={handleCanvasClick}
          className="w-full h-full object-contain pixelated cursor-pointer"
        />

        {!sheetsLoaded && (
          <div className="absolute inset-0 bg-slate-950/90 flex items-center justify-center text-cyan-300 font-bold">
            載入 2D 校園像素地圖圖集中...
          </div>
        )}

        {/* Top-Left Zone Banner */}
        <div className="absolute top-3 left-3 pointer-events-none flex items-center gap-2.5 bg-slate-950/88 backdrop-blur-md border border-cyan-400/40 px-3.5 py-2 rounded-lg shadow-lg">
          <div className={`p-1.5 rounded-md bg-gradient-to-br ${zoneInfo.themeColor} text-white`}>
            <Compass className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
                {zoneInfo.chapterBadge}
              </span>
              <h2 className="text-sm md:text-base font-extrabold text-white tracking-wide">
                {zoneInfo.name}
              </h2>
            </div>
            <p className="text-[11px] text-slate-300 hidden sm:block">{zoneInfo.description}</p>
          </div>
        </div>

        {/* Controls Hint Pill */}
        <div className="absolute top-3 right-3 pointer-events-none hidden lg:flex items-center gap-2 bg-slate-950/80 border border-slate-700/80 px-3 py-1.5 rounded-lg text-xs text-slate-300">
          <span className="px-1.5 py-0.5 bg-slate-800 rounded border border-slate-600 font-mono text-cyan-300">
            WASD / 方向鍵
          </span>
          <span>或</span>
          <span className="px-1.5 py-0.5 bg-slate-800 rounded border border-slate-600 text-amber-300">
            滑鼠點擊地板／NPC
          </span>
          <span>自由探索</span>
        </div>

        {/* Portal Hint Banner */}
        {nearbyPortal && !nearbyMission && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-cyan-950/90 border border-cyan-400 px-4 py-2 rounded-full text-xs md:text-sm font-bold text-cyan-200 shadow-lg pointer-events-none animate-pulse">
            🚪 踏入傳送門即可 {nearbyPortal.label}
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
              className={`flex items-center gap-2.5 px-5 py-2.5 rounded-xl font-extrabold text-sm md:text-base shadow-2xl border-2 transition transform hover:scale-105 active:scale-95 cursor-pointer ${
                nearbyMission.type === 'SIDE'
                  ? 'bg-gradient-to-r from-amber-600 to-yellow-600 border-yellow-200 text-white'
                  : 'bg-gradient-to-r from-cyan-600 to-blue-600 border-cyan-200 text-white'
              }`}
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>
                與【{nearbyMission.npcName}】對話 — 進入 {nearbyMission.id}《{nearbyMission.title}》
              </span>
              <span className="text-xs px-2 py-0.5 rounded bg-black/30 border border-white/25">
                Space / 點擊
              </span>
            </button>
          </div>
        )}

        {/* Touch / Tablet Virtual D-Pad (Bottom-Right) */}
        <div className="absolute bottom-3 right-3 grid grid-cols-3 gap-1 w-28 h-28 md:opacity-65 hover:opacity-100 transition-opacity">
          <div />
          <button
            type="button"
            aria-label="向上移動"
            onPointerDown={() => (dpadDirRef.current = 'up')}
            onPointerUp={() => (dpadDirRef.current = null)}
            onPointerLeave={() => (dpadDirRef.current = null)}
            className="bg-slate-900/85 border border-cyan-400/50 rounded-lg text-cyan-200 font-bold flex items-center justify-center active:bg-cyan-600"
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
            className="bg-slate-900/85 border border-cyan-400/50 rounded-lg text-cyan-200 font-bold flex items-center justify-center active:bg-cyan-600"
          >
            ◀
          </button>
          <div className="bg-slate-950/60 rounded-lg border border-slate-700/60 flex items-center justify-center text-[10px] text-slate-400">
            移動
          </div>
          <button
            type="button"
            aria-label="向右移動"
            onPointerDown={() => (dpadDirRef.current = 'right')}
            onPointerUp={() => (dpadDirRef.current = null)}
            onPointerLeave={() => (dpadDirRef.current = null)}
            className="bg-slate-900/85 border border-cyan-400/50 rounded-lg text-cyan-200 font-bold flex items-center justify-center active:bg-cyan-600"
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
            className="bg-slate-900/85 border border-cyan-400/50 rounded-lg text-cyan-200 font-bold flex items-center justify-center active:bg-cyan-600"
          >
            ▼
          </button>
          <div />
        </div>
      </div>
    </div>
  );
};
