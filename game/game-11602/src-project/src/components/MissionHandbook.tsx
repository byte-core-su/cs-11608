import React, { useState } from 'react';
import { MISSIONS, ZONE_INFO } from '../data/missions';
import { CampusZoneId, MissionMeta, RecordsMap, TeacherConfig } from '../types/game';
import { getMissionStatus } from '../utils/missionUnlock';
import { soundFX } from '../utils/soundManager';
import { CheckCircle2, Lock, MapPin, Navigation, Play, Star, Zap } from 'lucide-react';

interface MissionHandbookProps {
  currentZone: CampusZoneId;
  records: RecordsMap;
  teacherConfig: TeacherConfig;
  onTeleportToMission: (mission: MissionMeta, startImmediately: boolean) => void;
  onSwitchZone: (zone: CampusZoneId) => void;
}

export const MissionHandbook: React.FC<MissionHandbookProps> = ({
  currentZone,
  records,
  teacherConfig,
  onTeleportToMission,
  onSwitchZone,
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
    <aside className="w-full h-full flex flex-col bg-slate-950/95 border-l border-cyan-500/30 select-none">
      {/* Header */}
      <div className="p-3.5 border-b border-slate-800 bg-slate-900/80">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-extrabold text-white flex items-center gap-1.5">
            <span>🗺️ 偵探任務手冊</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
              快速傳送
            </span>
          </h3>
          <span className="text-xs font-mono text-slate-400">
            主線 {mainDoneCount}/20 ｜ 支線 {sideDoneCount}/6
          </span>
        </div>

        {/* 4 Campus Zone Teleport Pills */}
        <div className="grid grid-cols-2 gap-1.5 mb-2.5">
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
                className={`px-2 py-1.5 rounded-lg text-left text-[11px] font-bold border transition cursor-pointer flex items-center gap-1.5 ${
                  active
                    ? 'bg-cyan-600/30 border-cyan-400 text-cyan-100 shadow-sm'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                }`}
              >
                <MapPin className="w-3 h-3 shrink-0 text-cyan-400" />
                <span className="truncate">{z.shortName}</span>
              </button>
            );
          })}
        </div>

        {/* Main vs Side Tabs */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-950 border border-slate-800">
          <button
            type="button"
            onClick={() => {
              soundFX.play('click');
              setActiveTab('MAIN');
            }}
            className={`py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer ${
              activeTab === 'MAIN'
                ? 'bg-cyan-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            ❗ 必學主線 ({mainDoneCount}/20)
          </button>
          <button
            type="button"
            onClick={() => {
              soundFX.play('click');
              setActiveTab('SIDE');
            }}
            className={`py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer ${
              activeTab === 'SIDE'
                ? 'bg-amber-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            ⭐ 進階支線 ({sideDoneCount}/6)
          </button>
        </div>

        {/* Chapter Filter */}
        <div className="flex items-center gap-1 mt-2 overflow-x-auto pb-0.5">
          {[
            { id: 'ALL', label: '全部' },
            { id: 'L04', label: 'L04 副程式' },
            { id: 'L05', label: 'L05 社會議題' },
            { id: 'L06', label: 'L06 演算法' },
            ...(activeTab === 'MAIN' ? [{ id: 'BOSS', label: 'M20 總驗收' }] : []),
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setChapterFilter(f.id as typeof chapterFilter)}
              className={`px-2 py-0.5 rounded text-[11px] font-bold shrink-0 cursor-pointer transition ${
                chapterFilter === f.id
                  ? 'bg-slate-200 text-slate-900'
                  : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'SIDE' && (
        <div className="px-3.5 py-2 bg-amber-950/40 border-b border-amber-500/20 text-[11px] text-amber-200/90">
          💡 選修支線供進階挑戰加分，<strong>未完成支線絕不影響主線推進與期末塔解鎖</strong>！
        </div>
      )}

      {/* Mission List */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
        {displayedMissions.map((m) => {
          const st = getMissionStatus(m, records, teacherConfig);
          const rec = records[m.id];

          return (
            <div
              key={m.id}
              className={`rounded-xl p-2.5 border transition ${
                st.isCurrentRecommended
                  ? 'bg-cyan-950/45 border-cyan-400/80 shadow-md shadow-cyan-500/10'
                  : st.completed
                  ? 'bg-emerald-950/25 border-emerald-500/40'
                  : !st.unlocked
                  ? 'bg-slate-900/40 border-slate-800 opacity-65'
                  : m.type === 'SIDE'
                  ? 'bg-amber-950/20 border-amber-500/40 hover:border-amber-400'
                  : 'bg-slate-900/80 border-slate-800 hover:border-cyan-500/50'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-1">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className={`text-[11px] font-black px-1.5 py-0.5 rounded shrink-0 ${
                      m.type === 'SIDE'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                        : 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40'
                    }`}
                  >
                    {m.id}
                  </span>
                  <h4 className="text-xs font-extrabold text-white truncate">{m.title}</h4>
                </div>

                {st.completed && rec ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300 shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {rec.score}分
                  </span>
                ) : !st.unlocked ? (
                  <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                ) : st.isCurrentRecommended ? (
                  <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-cyan-500 text-slate-950 shrink-0">
                    當週推薦
                  </span>
                ) : null}
              </div>

              <p className="text-[11px] text-slate-400 line-clamp-1 mb-2">
                {ZONE_INFO[m.zone].shortName}・{m.npcName}（{m.textbookPages}）
              </p>

              {st.advisoryNote && !st.completed && (
                <div className="text-[10px] text-amber-300/90 mb-1.5 flex items-center gap-1">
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
                  className="flex-1 py-1 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 text-[11px] font-bold flex items-center justify-center gap-1 border border-slate-700 transition cursor-pointer"
                >
                  <Navigation className="w-3 h-3 text-cyan-400" />
                  <span>瞬移至現場</span>
                </button>
                <button
                  type="button"
                  disabled={!st.unlocked}
                  onClick={() => {
                    soundFX.play('questOpen');
                    onTeleportToMission(m, true);
                  }}
                  className={`flex-1 py-1 px-2 rounded-lg disabled:opacity-40 text-white text-[11px] font-extrabold flex items-center justify-center gap-1 transition cursor-pointer ${
                    m.type === 'SIDE'
                      ? 'bg-amber-600 hover:bg-amber-500'
                      : 'bg-cyan-600 hover:bg-cyan-500'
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
                      <span>立即闖關</span>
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
