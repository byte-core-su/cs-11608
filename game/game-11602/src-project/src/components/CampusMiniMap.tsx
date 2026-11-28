import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CAMPUS_MAPS, TileSpriteRef } from '../data/campusMaps';
import { MISSIONS, ZONE_INFO } from '../data/missions';
import { CampusZoneId, RecordsMap, TeacherConfig } from '../types/game';
import { getMissionStatus } from '../utils/missionUnlock';
import { soundFX } from '../utils/soundManager';
import { ChevronDown, ChevronUp, Map as MapIcon } from 'lucide-react';

interface CampusMiniMapProps {
  currentZone: CampusZoneId;
  playerPosRef: React.MutableRefObject<{ x: number; y: number }>;
  records: RecordsMap;
  teacherConfig: TeacherConfig;
  onSwitchZone: (zone: CampusZoneId) => void;
  onWalkToTile: (tileX: number, tileY: number) => void;
}

const MINI_SCALE = 7; // 24*7 = 168px, 15*7 = 105px

function getMiniTileColor(tile: TileSpriteRef): string {
  if (tile.sheet === 'urban') {
    if (tile.row <= 2 && tile.col <= 7) return '#65a34e'; // grass
    if (tile.col >= 8 && tile.col <= 15 && tile.row >= 6 && tile.row <= 8) return '#4ea8de'; // water
    if (tile.row >= 15) return '#78716c'; // asphalt
    if (tile.col <= 7 && tile.row >= 3 && tile.row <= 5) return '#dfc298'; // wood floor
    return '#cbd5e1'; // stone / tech floor
  }
  if (tile.row === 15) return '#eab308'; // gold carpet
  if (tile.row === 14) return '#38bdf8'; // cyan carpet
  return '#d6c29f';
}

export const CampusMiniMap: React.FC<CampusMiniMapProps> = ({
  currentZone,
  playerPosRef,
  records,
  teacherConfig,
  onSwitchZone,
  onWalkToTile,
}) => {
  const [expanded, setExpanded] = useState(true);
  const miniCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const mapCfg = CAMPUS_MAPS[currentZone];

  const zoneMissions = useMemo(
    () => MISSIONS.filter((m) => m.zone === currentZone),
    [currentZone]
  );

  useEffect(() => {
    if (!expanded) return;
    let rafId = 0;

    const renderMini = () => {
      const mini = miniCanvasRef.current;
      if (mini) {
        const mctx = mini.getContext('2d');
        if (mctx) {
          const w = mapCfg.width * MINI_SCALE;
          const h = mapCfg.height * MINI_SCALE;
          mctx.clearRect(0, 0, w, h);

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
              3.2,
              0,
              Math.PI * 2
            );
            mctx.fill();
          }

          const px = playerPosRef.current.x * MINI_SCALE + MINI_SCALE / 2;
          const py = playerPosRef.current.y * MINI_SCALE + MINI_SCALE / 2;
          mctx.fillStyle = '#ffffff';
          mctx.beginPath();
          mctx.arc(px, py, 5, 0, Math.PI * 2);
          mctx.fill();
          mctx.fillStyle = '#16a34a';
          mctx.beginPath();
          mctx.arc(px, py, 3.3, 0, Math.PI * 2);
          mctx.fill();
        }
      }
      rafId = requestAnimationFrame(renderMini);
    };

    rafId = requestAnimationFrame(renderMini);
    return () => cancelAnimationFrame(rafId);
  }, [expanded, mapCfg, zoneMissions, records, teacherConfig, playerPosRef]);

  const handleMiniClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const mini = miniCanvasRef.current;
    if (!mini) return;
    const rect = mini.getBoundingClientRect();
    const scaleX = (mapCfg.width * MINI_SCALE) / rect.width;
    const scaleY = (mapCfg.height * MINI_SCALE) / rect.height;
    const clickX = Math.floor(((e.clientX - rect.left) * scaleX) / MINI_SCALE);
    const clickY = Math.floor(((e.clientY - rect.top) * scaleY) / MINI_SCALE);
    onWalkToTile(clickX, clickY);
  };

  return (
    <div className="border-b-2 border-[#c89d6c] bg-[#efe0c2]">
      <button
        type="button"
        onClick={() => {
          soundFX.play('click');
          setExpanded((v) => !v);
        }}
        className="w-full px-3.5 py-2 bg-[#5c381e] hover:bg-[#4e2c1a] text-[#fffbeb] flex items-center justify-between cursor-pointer transition"
      >
        <span className="text-xs font-extrabold flex items-center gap-1.5">
          <MapIcon className="w-3.5 h-3.5 text-[#fcd34d]" />
          <span>🗺️ 校園全區方位 ＆ 即時縮圖</span>
        </span>
        <span className="text-[11px] text-[#f5dec0] flex items-center gap-0.5">
          {expanded ? (
            <>
              <span>收合</span>
              <ChevronUp className="w-3.5 h-3.5" />
            </>
          ) : (
            <>
              <span>展開</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </>
          )}
        </span>
      </button>

      {expanded && (
        <div className="p-2.5 space-y-2">
          {/* 4-Building Campus Topology Schematic */}
          <div className="p-2 rounded-xl bg-[#fffaf0] border border-[#cfa977]">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-bold text-[#8c6b48]">點擊建築可快速切換場館：</span>
              <button
                type="button"
                onClick={() => {
                  soundFX.play('portal');
                  onSwitchZone('principal_tower');
                }}
                className={`px-2.5 py-0.5 rounded text-[11px] font-extrabold border transition cursor-pointer ${
                  currentZone === 'principal_tower'
                    ? 'bg-[#16a34a] border-[#14532d] text-white shadow-xs'
                    : 'bg-[#f5e6c8] border-[#b88b58] text-[#5c381e] hover:bg-[#fde68a]'
                }`}
              >
                {currentZone === 'principal_tower' ? '📍 ' : '🏰 '}中央核心塔
              </button>
            </div>

            <div className="flex justify-end pr-8 -my-0.5">
              <div className="w-0.5 h-2 bg-[#8b5a2b]" />
            </div>

            <div className="grid grid-cols-3 gap-1.5 items-center">
              {(
                [
                  { id: 'admin_lab', short: '行政研發室' },
                  { id: 'library_counseling', short: '媒體輔導館' },
                  { id: 'boardgame_arena', short: '桌遊演算法館' },
                ] as Array<{ id: CampusZoneId; short: string }>
              ).map((b) => {
                const active = currentZone === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      soundFX.play('portal');
                      onSwitchZone(b.id);
                    }}
                    className={`py-1 px-1.5 rounded-lg text-[11px] font-extrabold border text-center truncate transition cursor-pointer ${
                      active
                        ? 'bg-[#16a34a] border-[#14532d] text-white shadow-xs'
                        : 'bg-[#f5e6c8] border-[#b88b58] text-[#5c381e] hover:bg-[#fde68a]'
                    }`}
                    title={ZONE_INFO[b.id].name}
                  >
                    {active ? '📍' : ''}
                    {b.short}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Current-Room Radar Thumbnail (Outside Main Playable Map!) */}
          <div className="p-2 rounded-xl bg-[#fffaf0] border border-[#cfa977] flex items-center gap-2.5">
            <canvas
              ref={miniCanvasRef}
              width={mapCfg.width * MINI_SCALE}
              height={mapCfg.height * MINI_SCALE}
              onClick={handleMiniClick}
              className="w-40 shrink-0 aspect-[24/15] rounded border-2 border-[#8b5a2b] pixelated cursor-pointer shadow-xs"
              title="點擊縮圖任意位置可讓角色自動走過去"
            />
            <div className="flex-1 space-y-1 text-[10px] font-bold text-[#5c381e]">
              <div className="text-[11px] font-black text-[#3b2314] truncate">
                {ZONE_INFO[currentZone].shortName}
              </div>
              <div className="flex items-center gap-1">
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#16a34a] border border-white" />
                <span>你的即時位置</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#2563eb]" />
                <span>主線 / 🟡 支線</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="inline-block w-2.5 h-2.5 rounded-xs bg-[#facc15] border border-[#8b5a2b]" />
                <span>場館通道門</span>
              </div>
              <div className="text-[9px] text-[#8c6b48] leading-tight pt-0.5">
                💡 點擊縮圖可自動尋路
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
