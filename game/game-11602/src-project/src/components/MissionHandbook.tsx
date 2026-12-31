import React, { useState } from 'react';
import { MISSIONS, ZONE_INFO } from '../data/missions';
import { CampusZoneId, MissionMeta, RecordsMap, TeacherConfig } from '../types/game';
import { getMissionStatus } from '../utils/missionUnlock';
import { soundFX } from '../utils/soundManager';
import { CheckCircle2, Lock, MapPin, Navigation, Play, Star, X, Zap } from 'lucide-react';

interface MissionHandbookProps {
  currentZone: CampusZoneId;
  records: RecordsMap;
  teacherConfig: TeacherConfig;
  onTeleportToMission: (mission: MissionMeta, startImmediately: boolean) => void;
  onSwitchZone: (zone: CampusZoneId) => void;
  onClose?: () => void;
}

export const MissionHandbook: React.FC<MissionHandbookProps> = ({
  currentZone,
  records,
  teacherConfig,
  onTeleportToMission,
  onSwitchZone,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'MAIN' | 'SIDE'>('MAIN');
  const [chapterFilter, setChapterFilter] = useState<'ALL' | 'L04' | 'L05' | 'L06' | 'BOSS'>('ALL');

  const mainMissions = MISSIONS.filter((m) => m.type === 'MAIN');
  const sideMissions = MISSIONS.filter((m) => m.type === 'SIDE');

  const mainDoneCount = mainMissions.filter((m) => Boolean(records[m.id])).length;
  const sideDoneCount = sideMissions.filter((m) => Boolean(records[m.id])).length;

  const displayedMissions = (activeTab === 'MAIN' ? mainMissions : sideMissions).filter((m) => {
    if (chapterFilter === 'ALL') return true;
    if (chapterFilter === 'L04') return m.category === 'L04_CODE';
    if (chapterFilter === 'L05') return m.category === 'L05_SOCIAL';
    if (chapterFilter === 'L06') return m.category === 'L06_ALGO';
    if (chapterFilter === 'BOSS') return m.category === 'M20_BOSS';
    return true;
  });

  return (
    <aside className="w-full h-full flex flex-col bg-[#f5e7cb] border-l-4 border-[#5c381e] shadow-inner select-none text-[#3b2314]">
      {/* Wooden Noticeboard Header */}
      <div className="p-3 border-b-2 border-[#c89d6c] bg-[#ead5b0]">
        <div className="flex items-center justify-between mb-2 gap-2">
          <h3 className="text-sm font-black text-[#3b2314] flex items-center gap-1.5">
            <span>📋 偵探委託佈告欄</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#6b3e26] text-[#fef3c7] font-bold">
              快速傳送
            </span>
          </h3>
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-extrabold text-[#6e4624]">
              {mainDoneCount}/20
            </span>
            {onClose && (
              <button
                type="button"
                onClick={() => {
                  soundFX.play('click');
                  onClose();
                }}
                className="px-2 py-0.5 rounded-md bg-[#6b3e26] hover:bg-[#4e2c1a] text-[#fffbeb] text-[11px] font-extrabold flex items-center gap-1 cursor-pointer shadow-xs"
                title="隱藏委託佈告欄"
              >
                <span>隱藏</span>
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* 4 Campus Zone Quick Pills */}
        <div className="grid grid-cols-2 gap-1.5 mb-2">
          {(Object.keys(ZONE_INFO) as CampusZoneId[]).map((zid) => {
            const z = ZONE_INFO[zid];
            const active = currentZone === zid;
            return (
              <button
                key={zid}
                type="button"
                onClick={() => {
                  soundFX.play('portal');
                  onSwitchZone(zid);
                }}
                className={`px-2 py-1 rounded-lg text-left text-[11px] font-extrabold border-2 transition cursor-pointer flex items-center gap-1 ${
                  active
                    ? 'bg-[#6b3e26] border-[#3c210f] text-[#fffbeb] shadow-xs'
                    : 'bg-[#fffaf0] border-[#cfa977] text-[#5c381e] hover:bg-[#fcf0d8]'
                }`}
              >
                <MapPin className={`w-3 h-3 shrink-0 ${active ? 'text-[#fcd34d]' : 'text-[#b45309]'}`} />
                <span className="truncate">{z.shortName}</span>
              </button>
            );
          })}
        </div>

        {/* Main vs Side Tabs */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#dfc498] border border-[#b88b58]">
          <button
            type="button"
            onClick={() => {
              soundFX.play('click');
              setActiveTab('MAIN');
              setChapterFilter('ALL');
            }}
            className={`py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer ${
              activeTab === 'MAIN'
                ? 'bg-[#15803d] text-white shadow'
                : 'text-[#5c381e] hover:text-[#2c1810]'
            }`}
          >
            📌 必學主線 ({mainDoneCount}/20)
          </button>
          <button
            type="button"
            onClick={() => {
              soundFX.play('click');
              setActiveTab('SIDE');
              setChapterFilter('ALL');
            }}
            className={`py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer ${
              activeTab === 'SIDE'
                ? 'bg-[#b45309] text-white shadow'
                : 'text-[#5c381e] hover:text-[#2c1810]'
            }`}
          >
            ⭐ 進階支線 ({sideDoneCount}/6)
          </button>
        </div>

        {/* Chapter Filter (flex-wrap so all pills stay visible without horizontal clipping!) */}
        <div className="flex flex-wrap items-center gap-1 mt-2">
          {[
            { id: 'ALL', label: '全部' },
            { id: 'L04', label: 'L04 副程式' },
            { id: 'L05', label: 'L05 素養' },
            { id: 'L06', label: 'L06 演算法' },
            ...(activeTab === 'MAIN' ? [{ id: 'BOSS', label: 'M20 驗收' }] : []),
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setChapterFilter(f.id as typeof chapterFilter)}
              className={`px-2 py-0.5 rounded text-[11px] font-extrabold shrink-0 cursor-pointer transition ${
                chapterFilter === f.id
                  ? 'bg-[#5c381e] text-[#fffbeb]'
                  : 'bg-[#fffaf0] text-[#6e4624] border border-[#cfa977] hover:bg-[#faeccf]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'SIDE' && (
        <div className="px-3.5 py-2 bg-[#fef3c7] border-b border-[#d97706]/40 text-[11px] text-[#78350f]">
          💡 選修支線供進階挑戰加分，<strong>未完成支線絕不影響主線推進與期末塔解鎖</strong>！
        </div>
      )}

      {/* Pinned Parchment Quest Notes */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
        {displayedMissions.map((m) => {
          const st = getMissionStatus(m, records, teacherConfig);
          const rec = records[m.id];

          return (
            <div
              key={m.id}
              className={`rounded-xl p-2.5 border-2 transition shadow-xs ${
                st.isCurrentRecommended
                  ? 'bg-[#fffbeb] border-[#d97706] ring-2 ring-[#f59e0b]/25'
                  : st.completed
                  ? 'bg-[#f0fdf4] border-[#16a34a]/60'
                  : !st.unlocked
                  ? 'bg-[#efe2c6] border-[#cbb28c] opacity-65'
                  : 'bg-[#fffaf0] border-[#cfa977] hover:border-[#8b5a2b]'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-1">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className={`text-[11px] font-black px-1.5 py-0.5 rounded shrink-0 ${
                      m.type === 'SIDE'
                        ? 'bg-[#fef3c7] text-[#92400e] border border-[#f59e0b]'
                        : 'bg-[#e6f4ea] text-[#166534] border border-[#4ade80]'
                    }`}
                  >
                    {m.id}
                  </span>
                  <h4 className="text-xs font-extrabold text-[#2c1810] truncate">{m.title}</h4>
                </div>

                {st.completed && rec ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#15803d] shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {rec.score}分
                  </span>
                ) : !st.unlocked ? (
                  <Lock className="w-3.5 h-3.5 text-[#8c6b48] shrink-0" />
                ) : st.isCurrentRecommended ? (
                  <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-[#dc2626] text-white shrink-0">
                    當週推薦
                  </span>
                ) : null}
              </div>

              <p className="text-[11px] text-[#6e4b2b] line-clamp-1 mb-2">
                {ZONE_INFO[m.zone].shortName}・{m.npcName}（{m.textbookPages}）
              </p>

              {st.advisoryNote && !st.completed && (
                <div className="text-[10px] font-bold text-[#b45309] mb-1.5 flex items-center gap-1">
                  <Star className="w-3 h-3" />
                  <span>{st.advisoryNote}</span>
                </div>
              )}

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={!st.unlocked}
                  onClick={() => {
                    soundFX.play('portal');
                    onTeleportToMission(m, false);
                  }}
                  className="flex-1 py-1 px-2 rounded-lg bg-[#f3e3c3] hover:bg-[#e7d0a5] disabled:opacity-40 text-[#4a2e16] text-[11px] font-extrabold flex items-center justify-center gap-1 border border-[#b88b58] transition cursor-pointer"
                >
                  <Navigation className="w-3 h-3 text-[#8b5a2b]" />
                  <span>瞬移至現場</span>
                </button>
                <button
                  type="button"
                  disabled={!st.unlocked}
                  onClick={() => {
                    soundFX.play('questOpen');
                    onTeleportToMission(m, true);
                  }}
                  className={`flex-1 py-1 px-2 rounded-lg disabled:opacity-40 text-white text-[11px] font-extrabold flex items-center justify-center gap-1 transition cursor-pointer shadow-xs ${
                    m.type === 'SIDE'
                      ? 'bg-[#d97706] hover:bg-[#b45309]'
                      : 'bg-[#16a34a] hover:bg-[#15803d]'
                  }`}
                >
                  {st.completed ? (
                    <>
                      <Zap className="w-3 h-3" />
                      <span>再次挑戰</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3 h-3 fill-current" />
                      <span>承接委託</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
};
