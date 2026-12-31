import React, { useState } from 'react';
import { CampusZoneId, RecordsMap } from '../types/game';
import {
  ACHIEVEMENTS,
  AchievementDef,
  getDetectiveRank,
  getUnlockedAchievementIds,
} from '../utils/achievements';
import {
  CAMPUS_CHARACTER_CODEX,
  isCharacterUnlocked,
} from '../data/characterCodex';
import { DetectivePortrait, PortraitMood } from './DetectivePortrait';
import { PlayerStyleConfig } from '../utils/playerCustomization';
import { soundFX } from '../utils/soundManager';
import { Award, BookOpen, CheckCircle2, Lock, Sparkles, Trophy, Users, X } from 'lucide-react';

interface AchievementModalProps {
  isOpen: boolean;
  studentName: string;
  records: RecordsMap;
  playerStyle?: PlayerStyleConfig;
  initialTab?: 'achievements' | 'codex';
  onOpenCertificate?: () => void;
  onClose: () => void;
}

const ZONE_META: Record<CampusZoneId, { label: string; pill: string }> = {
  admin_lab: { label: '行政研發', pill: 'bg-[#dbeafe] text-[#1e40af] border-[#93c5fd]' },
  library_counseling: { label: '媒體輔導', pill: 'bg-[#dcfce7] text-[#166534] border-[#86efac]' },
  boardgame_arena: { label: '桌遊競技', pill: 'bg-[#fef3c7] text-[#92400e] border-[#fcd34d]' },
  principal_tower: { label: '真相核心塔', pill: 'bg-[#f3e8ff] text-[#6b21a8] border-[#d8b4fe]' },
};

const MOOD_OPTIONS: Array<{ key: PortraitMood; label: string }> = [
  { key: 'normal', label: '平常' },
  { key: 'happy', label: '微笑' },
  { key: 'think', label: '推理' },
  { key: 'urgent', label: '警急' },
];

const MedalSvg: React.FC<{ kind: AchievementDef['iconKind']; tier: AchievementDef['tier']; unlocked: boolean }> = ({
  kind,
  tier,
  unlocked,
}) => {
  const fillMap = {
    bronze: '#d97706',
    silver: '#0284c7',
    gold: '#eab308',
    legend: '#9333ea',
  };
  const bg = unlocked ? fillMap[tier] : '#cbb28c';
  const stroke = unlocked ? '#3c210f' : '#8c6b48';
  const glyph = {
    badge: '偵',
    eye: '百',
    code: '碼',
    shield: '盾',
    cards: '牌',
    crown: '冠',
    compass: '探',
    spark: '秘',
    star: '★',
    trophy: '神',
  }[kind];

  return (
    <svg width="44" height="44" viewBox="0 0 44 44" className="shrink-0 drop-shadow-xs" aria-hidden="true">
      <polygon points="15,32 10,43 18,39 22,43 22,32" fill={unlocked ? '#dc2626' : '#a89070'} />
      <polygon points="29,32 34,43 26,39 22,43 22,32" fill={unlocked ? '#b91c1c' : '#8c765a'} />
      <circle cx="22" cy="20" r="15" fill={bg} stroke={stroke} strokeWidth="2.5" />
      <circle cx="22" cy="20" r="11" fill="none" stroke={unlocked ? '#fef08a' : '#e2d1b5'} strokeWidth="1.5" strokeDasharray="3 2" />
      <text
        x="22"
        y="25"
        textAnchor="middle"
        fontSize="13"
        fontWeight="900"
        fill={unlocked ? '#fffbeb' : '#7a5638'}
      >
        {unlocked ? glyph : '?'}
      </text>
    </svg>
  );
};

export const AchievementModal: React.FC<AchievementModalProps> = ({
  isOpen,
  studentName,
  records,
  playerStyle,
  initialTab = 'achievements',
  onOpenCertificate,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'achievements' | 'codex'>(initialTab);
  const [zoneFilter, setZoneFilter] = useState<'all' | CampusZoneId>('all');
  const [moodOverrides, setMoodOverrides] = useState<Record<string, PortraitMood>>({});

  if (!isOpen) return null;

  const rank = getDetectiveRank(records);
  const unlockedSet = new Set(getUnlockedAchievementIds(records));
  const unlockedCharacters = CAMPUS_CHARACTER_CODEX.filter((c) => isCharacterUnlocked(c, records));
  const visibleCharacters =
    zoneFilter === 'all'
      ? CAMPUS_CHARACTER_CODEX
      : CAMPUS_CHARACTER_CODEX.filter((c) => c.zone === zoneFilter);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#241409]/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] rounded-2xl rpg-panel journal-open-anim overflow-hidden flex flex-col text-[#2a170c]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Wooden Header */}
        <div className="px-5 py-3.5 rpg-wood-bar flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Trophy className="w-5 h-5 text-[#fcd34d] shrink-0" />
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-black text-[#fffbeb] truncate">
                🏆 偵探勳章室 ＆ 校園人物誌
              </h3>
              <p className="text-xs text-[#fff3dc] truncate">
                {studentName}｜勳章 {unlockedSet.size}/{ACHIEVEMENTS.length} 枚・校園人物解鎖 {unlockedCharacters.length}/{CAMPUS_CHARACTER_CODEX.length} 位
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {onOpenCertificate && (
              <button
                type="button"
                onClick={() => {
                  soundFX.play('click');
                  onClose();
                  onOpenCertificate();
                }}
                className="px-3 py-1.5 rounded-lg bg-[#277c52] hover:brightness-110 text-[#fffbeb] border border-[#86efac]/70 text-xs font-black flex items-center gap-1 cursor-pointer transition"
                title="開啟專屬偵探結業證書 PNG 下載"
              >
                <Award className="w-3.5 h-3.5 text-[#fde047]" />
                <span className="hidden sm:inline">下載證書 PNG</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                soundFX.play('click');
                onClose();
              }}
              className="p-1.5 rounded-lg bg-[#3c210f] hover:bg-[#7f1d1d] text-[#fef3c7] border border-[#b8824c] cursor-pointer shrink-0"
              title="關閉勳章室 (Esc)"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Carved Wood Dual-Tab Strip */}
        <div className="px-4 sm:px-5 py-2.5 bg-[#f2dfc0] border-b-2 border-[#cfa977] flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundFX.play('click');
                setActiveTab('achievements');
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-black border-2 transition cursor-pointer ${
                activeTab === 'achievements'
                  ? 'bg-[#6b3e26] text-[#fffbeb] border-[#3c210f] shadow-xs'
                  : 'bg-[#fffaf0] text-[#5c381e] border-[#cfa977] hover:bg-[#fef3c7]'
              }`}
            >
              <Trophy className="w-4 h-4 text-[#fcd34d]" />
              <span>榮譽勳章 ({unlockedSet.size}/{ACHIEVEMENTS.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundFX.play('bookOpen');
                setActiveTab('codex');
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-black border-2 transition cursor-pointer ${
                activeTab === 'codex'
                  ? 'bg-[#6b3e26] text-[#fffbeb] border-[#3c210f] shadow-xs'
                  : 'bg-[#fffaf0] text-[#5c381e] border-[#cfa977] hover:bg-[#fef3c7]'
              }`}
            >
              <Users className="w-4 h-4 text-[#fde68a]" />
              <span>校園人物誌 ({unlockedCharacters.length}/{CAMPUS_CHARACTER_CODEX.length})</span>
            </button>
          </div>

          {activeTab === 'codex' && (
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: '全校' },
                  { id: 'admin_lab', label: '行政研發' },
                  { id: 'library_counseling', label: '媒體輔導' },
                  { id: 'boardgame_arena', label: '桌遊競技' },
                  { id: 'principal_tower', label: '核心塔' },
                ] as const
              ).map((z) => (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => {
                    soundFX.play('click', 0.3);
                    setZoneFilter(z.id);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-extrabold border transition cursor-pointer ${
                    zoneFilter === z.id
                      ? 'bg-[#b45309] text-[#fffbeb] border-[#78350f]'
                      : 'bg-[#fffdf8] text-[#5c381e] border-[#cfa977] hover:bg-[#fef3c7]'
                  }`}
                >
                  {z.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Scrollable Content */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 bg-[#fdf6e7]">
          {activeTab === 'achievements' ? (
            <>
              {/* Detective Rank Showcase */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-[#fef9ee] via-[#f5e6c8] to-[#fef3c7] border-2 border-[#d9a066] flex flex-col sm:flex-row items-center gap-4 shadow-xs">
                <div
                  className="w-16 h-16 rounded-2xl border-3 border-[#5c381e] flex flex-col items-center justify-center text-[#fffbeb] shadow-md shrink-0"
                  style={{ backgroundColor: rank.badgeColor }}
                >
                  <Award className="w-7 h-7 text-[#fef08a]" />
                  <span className="text-[11px] font-black">Lv.{rank.level}</span>
                </div>
                <div className="flex-1 w-full text-center sm:text-left">
                  <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-[#7a5638]">目前偵探階級</span>
                      <h4 className="text-lg font-black text-[#241309]">{rank.title}</h4>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-[#fffdf8] border border-[#cfa977] text-xs font-extrabold text-[#5c381e]">
                      累計完成 {rank.completedTotal} / 26 件委託
                    </span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-[#e2c799] border border-[#b88b58] overflow-hidden mt-2">
                    <div
                      className="h-full bg-gradient-to-r from-[#d97706] via-[#f59e0b] to-[#277c52] transition-all duration-500"
                      style={{ width: `${rank.progressPct}%` }}
                    />
                  </div>
                  <div className="text-xs font-bold text-[#593a1f] mt-1">
                    {rank.nextRankAt !== null
                      ? `距離下一階級還差 ${Math.max(0, rank.nextRankAt - rank.completedTotal)} 件委託！`
                      : '🌟 已晉升最高榮譽「傳說首席神探」階級！'}
                  </div>
                </div>
              </div>

              {/* 10 Collectible Medals Grid */}
              <div className="grid sm:grid-cols-2 gap-2.5">
                {ACHIEVEMENTS.map((a) => {
                  const unlocked = unlockedSet.has(a.id);
                  return (
                    <div
                      key={a.id}
                      className={`p-3 rounded-xl border-2 flex items-center gap-3 transition ${
                        unlocked
                          ? 'bg-[#fffdf8] border-[#d97706] shadow-xs'
                          : 'bg-[#f3e5c9]/75 border-[#cfa977] opacity-80'
                      }`}
                    >
                      <MedalSvg kind={a.iconKind} tier={a.tier} unlocked={unlocked} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-sm font-black text-[#241309] truncate">
                            {a.title}
                          </span>
                          {unlocked ? (
                            <span className="px-1.5 py-0.5 rounded bg-[#dcfce7] text-[#166534] border border-[#4ade80] text-[11px] font-black shrink-0">
                              已解鎖
                            </span>
                          ) : (
                            <Lock className="w-3.5 h-3.5 text-[#7a5638] shrink-0" />
                          )}
                        </div>
                        <p className="text-xs text-[#593a1f] mt-0.5 leading-snug">{a.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              {/* Character Codex Intro Banner */}
              <div className="p-3.5 rounded-xl bg-[#fff8ea] border-2 border-[#d9a066] flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                <div className="flex items-center gap-2 font-bold text-[#4a2e16]">
                  <BookOpen className="w-4 h-4 text-[#b45309] shrink-0" />
                  <span>
                    每破解一件校園委託即可收錄對應人物檔案與課本破案金句，已收錄角色還可點擊切換 4 種表情！
                  </span>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-[#6b3e26] text-[#fde68a] font-black text-xs shrink-0">
                  圖鑑收集度 {Math.round((unlockedCharacters.length / CAMPUS_CHARACTER_CODEX.length) * 100)}%
                </span>
              </div>

              {/* 23 Bespoke Characters Grid */}
              <div className="grid sm:grid-cols-2 gap-3">
                {visibleCharacters.map((c) => {
                  const unlocked = isCharacterUnlocked(c, records);
                  const activeMood = moodOverrides[c.seed] ?? c.defaultMood;
                  const zoneBadge = ZONE_META[c.zone];
                  const displayName =
                    c.seed === 'detective-hero-11502' ? `${studentName}（見習神探）` : c.name;

                  return (
                    <div
                      key={c.seed}
                      className={`p-3.5 rounded-2xl border-2 flex flex-col gap-2.5 transition ${
                        unlocked
                          ? 'bg-[#fffdf8] border-[#c89256] shadow-xs'
                          : 'bg-[#efe0c2]/75 border-[#cbb28c]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="relative shrink-0">
                          <div className={unlocked ? '' : 'brightness-0 opacity-25 select-none pointer-events-none'}>
                            <DetectivePortrait
                              seed={c.seed}
                              alt={unlocked ? displayName : '未解鎖角色'}
                              mood={activeMood}
                              customStyle={c.seed === 'detective-hero-11502' ? playerStyle : undefined}
                              className="w-18 h-18 rounded-xl border-2 border-[#6b3e26] shadow-xs"
                            />
                          </div>
                          {!unlocked && (
                            <div className="absolute inset-0 flex items-center justify-center">
                              <span className="p-2 rounded-full bg-[#3c210f]/85 text-[#fde68a] border border-[#d9a066] shadow">
                                <Lock className="w-4 h-4" />
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <h4 className="text-sm sm:text-base font-black text-[#241309]">
                              {unlocked ? displayName : '？？？'}
                            </h4>
                            <span className={`px-2 py-0.5 rounded-md border text-[11px] font-extrabold ${zoneBadge.pill}`}>
                              {zoneBadge.label}
                            </span>
                          </div>
                          <div className="text-xs font-bold text-[#7a5638] mt-0.5">{c.role}</div>

                          {/* Mission Chips */}
                          <div className="flex flex-wrap items-center gap-1 mt-1.5">
                            {c.missionIds.length === 0 ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#fef3c7] border border-[#f59e0b] text-[#92400e] text-[11px] font-black">
                                <Sparkles className="w-3 h-3" />
                                偵探社創社成員
                              </span>
                            ) : (
                              c.missionIds.map((mid) => {
                                const done = Boolean(records[mid]);
                                return (
                                  <span
                                    key={mid}
                                    className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[11px] font-black border ${
                                      done
                                        ? 'bg-[#dcfce7] text-[#166534] border-[#4ade80]'
                                        : 'bg-[#f5e6c8] text-[#6e4b2b] border-[#cfa977]'
                                    }`}
                                  >
                                    {done && <CheckCircle2 className="w-3 h-3" />}
                                    <span>{mid}</span>
                                  </span>
                                );
                              })
                            )}
                          </div>
                        </div>
                      </div>

                      {unlocked ? (
                        <>
                          {/* Interactive 4-Mood Expression Preview Bar */}
                          <div className="flex items-center gap-1 flex-wrap">
                            <span className="text-[11px] font-extrabold text-[#7a5638] mr-1">表情預覽：</span>
                            {MOOD_OPTIONS.map((m) => (
                              <button
                                key={m.key}
                                type="button"
                                onClick={() => {
                                  soundFX.play('click', 0.25);
                                  setMoodOverrides((prev) => ({ ...prev, [c.seed]: m.key }));
                                }}
                                className={`px-2 py-0.5 rounded-md text-[11px] font-extrabold border transition cursor-pointer ${
                                  activeMood === m.key
                                    ? 'bg-[#6b3e26] text-[#fffbeb] border-[#3c210f]'
                                    : 'bg-[#f8ecd4] text-[#5c381e] border-[#cfa977] hover:bg-[#fde68a]'
                                }`}
                              >
                                {m.label}
                              </button>
                            ))}
                          </div>

                          <p className="text-xs text-[#3b2314] leading-relaxed font-medium">
                            {c.bio}
                          </p>

                          <div className="p-2.5 rounded-xl bg-[#fef6e4] border border-[#e0b882] text-xs font-extrabold text-[#78350f] leading-snug">
                            🔑 {c.quote}
                          </div>
                        </>
                      ) : (
                        <div className="p-2.5 rounded-xl bg-[#e7d4b3]/70 border border-dashed border-[#a87544] text-xs font-bold text-[#5c381e] flex items-center gap-2">
                          <Lock className="w-3.5 h-3.5 shrink-0 text-[#8b5a2b]" />
                          <span>
                            完成委託【{c.missionIds.join(' / ')}】即可解鎖人物檔案與課本破案金句！
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
