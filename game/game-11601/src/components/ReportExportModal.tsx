import React, { useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Download,
  FileSpreadsheet,
  Image as ImageIcon,
  Star,
  Trophy,
  X,
} from 'lucide-react';
import { ChapterId, MissionDefinition, MissionRecord, StudentProfile } from '../types/game';
import { getPlayerAvatarOption } from '../data/avatars';
import { ACHIEVEMENTS } from '../data/achievements';
import { AvatarFrameId, getAvatarFrameDef } from '../data/cosmetics';
import { soundEngine } from '../utils/sound';

interface ReportExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: StudentProfile;
  missions: MissionDefinition[];
  records: Record<string, MissionRecord>;
  unlockedAchievementIds: string[];
  avatarFrameId?: AvatarFrameId;
  onJumpToMission?: (mission: MissionDefinition) => void;
}

function getRankTitle(completedMainCount: number): string {
  if (completedMainCount >= 20) return 'S 級・數位秩序大法官';
  if (completedMainCount >= 14) return 'A 級・首席資安檢察官';
  if (completedMainCount >= 8) return 'B 級・程式除錯特派員';
  if (completedMainCount >= 4) return 'C 級・校園倫理搜查官';
  return 'D 級・資安見習探員';
}

const CHAPTER_LABELS: Record<ChapterId, { name: string; color: string; barHex: string }> = {
  L01: { name: 'Ch.1 資訊倫理與數位包容', color: 'from-blue-500 to-sky-400', barHex: '#2563eb' },
  L02: { name: 'Ch.2 Scratch 進階程式', color: 'from-amber-500 to-orange-400', barHex: '#f59e0b' },
  L03: { name: 'Ch.3 資訊科技與相關法律', color: 'from-indigo-500 to-blue-500', barHex: '#4f46e5' },
  FINAL: { name: '終局章・期末 Boss 總驗收', color: 'from-rose-500 to-amber-500', barHex: '#e11d48' },
};

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export const ReportExportModal: React.FC<ReportExportModalProps> = ({
  isOpen,
  onClose,
  profile,
  missions,
  records,
  unlockedAchievementIds,
  avatarFrameId = 'classic',
  onJumpToMission,
}) => {
  const [copied, setCopied] = useState(false);
  const [exportNotice, setExportNotice] = useState('');
  const [renderingPng, setRenderingPng] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setCopied(false);
    setExportNotice('');
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const mainMissions = missions.filter((m) => m.type === 'MAIN');
  const sideMissions = missions.filter((m) => m.type === 'SIDE');
  const completedMain = mainMissions.filter((m) => records[m.id]);
  const completedSide = sideMissions.filter((m) => records[m.id]);
  const totalStars = Object.values(records).reduce((acc, r) => acc + r.stars, 0);
  const mainAvg =
    completedMain.length > 0
      ? Math.round(
          completedMain.reduce((acc, m) => acc + (records[m.id]?.score || 0), 0) /
            completedMain.length
        )
      : 0;
  const sideBonus = completedSide.length * 5;
  const rankTitle = getRankTitle(completedMain.length);
  const playerLevel = Math.min(20, 1 + Math.floor(totalStars / 3));
  const currentAvatar = getPlayerAvatarOption(profile.avatarId);
  const equippedFrame = getAvatarFrameDef(avatarFrameId);

  const chapterStats = (['L01', 'L02', 'L03', 'FINAL'] as ChapterId[]).map((ch) => {
    const chList = missions.filter((m) => m.chapter === ch);
    const done = chList.filter((m) => records[m.id]);
    const avg =
      done.length > 0
        ? Math.round(done.reduce((s, m) => s + (records[m.id]?.score || 0), 0) / done.length)
        : 0;
    return {
      ch,
      label: CHAPTER_LABELS[ch].name,
      color: CHAPTER_LABELS[ch].color,
      barHex: CHAPTER_LABELS[ch].barHex,
      doneCount: done.length,
      totalCount: chList.length,
      pct: Math.round((done.length / Math.max(1, chList.length)) * 100),
      avg,
    };
  });

  const dateStr = new Date().toLocaleDateString('zh-TW', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });

  const handleDownloadCsv = () => {
    soundEngine.playSfx('confirm');
    const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const rows: string[] = [
      ['班級', '座號', '姓名', '稱號', '主線完成', '支線完成', '總星數', '主線平均', '解鎖成就', '匯出日期']
        .map(esc)
        .join(','),
      [
        profile.classId,
        profile.seatNo,
        profile.studentName,
        rankTitle,
        `${completedMain.length}/20`,
        `${completedSide.length}/6`,
        `${totalStars}/78`,
        `${mainAvg}分`,
        `${unlockedAchievementIds.length}/${ACHIEVEMENTS.length}`,
        dateStr,
      ]
        .map(esc)
        .join(','),
      '',
      ['關卡編號', '類型', '章節', '關卡名稱', '課本頁碼', '狀態', '最高分數', '獲得星數', '完成時間']
        .map(esc)
        .join(','),
    ];

    missions.forEach((m) => {
      const rec = records[m.id];
      rows.push(
        [
          m.id,
          m.type === 'MAIN' ? '主線' : '支線',
          m.chapter,
          m.title,
          m.bookPages,
          rec ? '已過關' : '未完成',
          rec ? rec.score : '',
          rec ? rec.stars : '',
          rec?.completedAt ? new Date(rec.completedAt).toLocaleString('zh-TW') : '',
        ]
          .map(esc)
          .join(',')
      );
    });

    // UTF-8 BOM ensures Excel opens Traditional Chinese cleanly without mojibake
    const blob = new Blob(['\uFEFF' + rows.join('\r\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `資安特勤局_成績報表_${profile.classId}_${String(profile.seatNo).padStart(2, '0')}_${profile.studentName}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setExportNotice('✓ 已下載 Excel 相容成績報表（CSV）！');
  };

  const handleCopyText = async () => {
    soundEngine.playSfx('pop');
    const summary = [
      `【《資安特勤局：數位秩序防衛戰》個人學習戰報】`,
      `探員：${profile.classId} 班 ${String(profile.seatNo).padStart(2, '0')} 號 ${profile.studentName}`,
      `稱號：${rankTitle}（LV.${playerLevel}）`,
      `主線進度：${completedMain.length} / 20 關（平均 ${mainAvg} 分）`,
      `進階支線：${completedSide.length} / 6 關（加分 +${sideBonus}）`,
      `總計星數：★ ${totalStars} / 78 ｜ 榮譽成就：${unlockedAchievementIds.length} / ${ACHIEVEMENTS.length}`,
      ...chapterStats.map(
        (c) => `• ${c.label}：${c.doneCount}/${c.totalCount} 關（${c.pct}%，平均 ${c.avg} 分）`
      ),
      `核發日期：${dateStr}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setExportNotice('✓ 已複製文字成績單，可直接貼至 Google Classroom 或作業區！');
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setExportNotice('瀏覽器限制剪貼簿存取，請改用「下載 CSV」或「下載證書 PNG」。');
    }
  };

  const handleDownloadCertificatePng = async () => {
    if (renderingPng) return;
    setRenderingPng(true);
    soundEngine.playObjectionSting();

    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1200;
      canvas.height = 760;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Sky-white gradient backdrop
      const bgGrad = ctx.createLinearGradient(0, 0, 1200, 760);
      bgGrad.addColorStop(0, '#eef6ff');
      bgGrad.addColorStop(0.55, '#ffffff');
      bgGrad.addColorStop(1, '#fef9e7');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 1200, 760);

      // Decorative diagonal academy stripes
      ctx.save();
      ctx.fillStyle = 'rgba(37, 99, 235, 0.06)';
      ctx.beginPath();
      ctx.moveTo(860, 0);
      ctx.lineTo(1200, 0);
      ctx.lineTo(1200, 760);
      ctx.lineTo(720, 760);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Double Royal Blue & Gold Certificate Frame
      drawRoundedRect(ctx, 26, 26, 1148, 708, 28);
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#2563eb';
      ctx.stroke();

      drawRoundedRect(ctx, 40, 40, 1120, 680, 20);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#fbbf24';
      ctx.stroke();

      // Top Header Banner
      drawRoundedRect(ctx, 64, 64, 1072, 102, 18);
      const headGrad = ctx.createLinearGradient(64, 64, 1136, 166);
      headGrad.addColorStop(0, '#1d4ed8');
      headGrad.addColorStop(0.65, '#2563eb');
      headGrad.addColorStop(1, '#0ea5e9');
      ctx.fillStyle = headGrad;
      ctx.fill();

      ctx.fillStyle = '#fde047';
      ctx.font = '900 18px "Zen Maru Gothic", "Microsoft JhengHei", sans-serif';
      ctx.fillText('CYBER BUREAU 11601 // 八年級上學期《資訊科技》隨堂闖關認證', 94, 104);

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 34px "Zen Maru Gothic", "Microsoft JhengHei", sans-serif';
      ctx.fillText('《資安特勤局：數位秩序防衛戰》學習結業戰報證書', 94, 146);

      // Load and draw anime player avatar
      const loadImg = (src: string) =>
        new Promise<HTMLImageElement | null>((resolve) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = () => resolve(null);
          img.src = src;
        });

      const avatarImg = await loadImg(currentAvatar.src);

      // Agent Card Box
      drawRoundedRect(ctx, 64, 190, 1072, 174, 20);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#bfdbfe';
      ctx.stroke();

      // Avatar circular/rounded frame
      ctx.save();
      drawRoundedRect(ctx, 90, 212, 130, 130, 22);
      ctx.clip();
      if (avatarImg) {
        ctx.drawImage(avatarImg, 90, 212, 130, 130);
      } else {
        ctx.fillStyle = '#dbeafe';
        ctx.fillRect(90, 212, 130, 130);
      }
      ctx.restore();

      drawRoundedRect(ctx, 90, 212, 130, 130, 22);
      const frameGrad = ctx.createLinearGradient(90, 212, 220, 342);
      frameGrad.addColorStop(0, equippedFrame.canvasGradient[0]);
      frameGrad.addColorStop(0.5, equippedFrame.canvasGradient[1]);
      frameGrad.addColorStop(1, equippedFrame.canvasGradient[2]);
      ctx.lineWidth = 6;
      ctx.strokeStyle = frameGrad;
      ctx.stroke();

      // Student Name & Rank
      ctx.fillStyle = '#0f172a';
      ctx.font = '900 36px "Zen Maru Gothic", "Microsoft JhengHei", sans-serif';
      ctx.fillText(profile.studentName, 248, 256);

      ctx.fillStyle = '#2563eb';
      ctx.font = '800 22px "Zen Maru Gothic", "Microsoft JhengHei", sans-serif';
      ctx.fillText(
        `${profile.classId} 班 ${String(profile.seatNo).padStart(2, '0')} 號   ｜   LV.${playerLevel}   ｜   ${rankTitle}`,
        248,
        296
      );

      // Stat Pills Row
      const pills = [
        { label: `主線 ${completedMain.length}/20 關`, bg: '#eff6ff', border: '#93c5fd', text: '#1d4ed8' },
        { label: `支線 ${completedSide.length}/6 關`, bg: '#fffbeb', border: '#fcd34d', text: '#b45309' },
        { label: `★ 總星數 ${totalStars}/78`, bg: '#fef3c7', border: '#f59e0b', text: '#92400e' },
        { label: `平均 ${mainAvg} 分`, bg: '#ecfdf5', border: '#6ee7b7', text: '#047857' },
        { label: `成就 ${unlockedAchievementIds.length}/${ACHIEVEMENTS.length}`, bg: '#eef2ff', border: '#a5b4fc', text: '#3730a3' },
      ];
      let px = 248;
      ctx.font = '800 17px "Zen Maru Gothic", "Microsoft JhengHei", sans-serif';
      for (const p of pills) {
        const tw = ctx.measureText(p.label).width;
        const pw = tw + 28;
        drawRoundedRect(ctx, px, 314, pw, 34, 12);
        ctx.fillStyle = p.bg;
        ctx.fill();
        ctx.lineWidth = 1.8;
        ctx.strokeStyle = p.border;
        ctx.stroke();
        ctx.fillStyle = p.text;
        ctx.fillText(p.label, px + 14, 337);
        px += pw + 12;
      }

      // Chapter Mastery Bars Section
      ctx.fillStyle = '#1e3a8a';
      ctx.font = '900 22px "Zen Maru Gothic", "Microsoft JhengHei", sans-serif';
      ctx.fillText('各章節課本學習精熟度總覽（p.136–237）', 72, 412);

      chapterStats.forEach((c, idx) => {
        const y = 434 + idx * 58;
        drawRoundedRect(ctx, 64, y, 780, 46, 14);
        ctx.fillStyle = '#f8fafc';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = '#e2e8f0';
        ctx.stroke();

        ctx.fillStyle = '#1e293b';
        ctx.font = '800 18px "Zen Maru Gothic", "Microsoft JhengHei", sans-serif';
        ctx.fillText(c.label, 84, y + 29);

        // Bar Track
        drawRoundedRect(ctx, 370, y + 15, 290, 16, 8);
        ctx.fillStyle = '#e2e8f0';
        ctx.fill();

        if (c.pct > 0) {
          drawRoundedRect(ctx, 370, y + 15, Math.max(16, Math.round((290 * c.pct) / 100)), 16, 8);
          ctx.fillStyle = c.barHex;
          ctx.fill();
        }

        ctx.fillStyle = '#334155';
        ctx.font = '800 16px "Zen Maru Gothic", "Microsoft JhengHei", sans-serif';
        ctx.fillText(`${c.doneCount}/${c.totalCount} 關 (${c.avg}分)`, 676, y + 29);
      });

      // Official Circular Cyber Bureau Seal Stamp (Bottom Right)
      const cx = 1005;
      const cy = 548;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.14);
      ctx.beginPath();
      ctx.arc(0, 0, 88, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(254, 242, 242, 0.92)';
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#dc2626';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, 74, 0, Math.PI * 2);
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#dc2626';
      ctx.stroke();

      ctx.fillStyle = '#dc2626';
      ctx.textAlign = 'center';
      ctx.font = '900 18px "Zen Maru Gothic", "Microsoft JhengHei", sans-serif';
      ctx.fillText('資安特勤局', 0, -24);
      ctx.font = '900 28px "Zen Maru Gothic", "Microsoft JhengHei", sans-serif';
      ctx.fillText(completedMain.length >= 20 ? '全制霸認證' : '特勤認證章', 0, 12);
      ctx.font = '800 15px "Zen Maru Gothic", "Microsoft JhengHei", sans-serif';
      ctx.fillText(dateStr, 0, 42);
      ctx.restore();

      // Footer
      ctx.textAlign = 'left';
      ctx.fillStyle = '#64748b';
      ctx.font = '700 16px "Zen Maru Gothic", "Microsoft JhengHei", sans-serif';
      ctx.fillText(
        `簽發單位：11601 八年級上學期《資訊科技》資安特勤局總指揮部   ｜   核發日期：${dateStr}`,
        72,
        698
      );

      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `資安特勤局_結業證書_${profile.classId}_${String(profile.seatNo).padStart(2, '0')}_${profile.studentName}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setExportNotice('✓ 已產生並下載高畫質探員結業證書（PNG）！');
    } finally {
      setRenderingPng(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="探員學習戰報與結業證書匯出"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-3 sm:p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="cyber-panel w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-blue-700 via-blue-600 to-sky-500 text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-400 text-slate-900 shadow">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base md:text-lg font-black tracking-wide">
                📜 探員個人學習戰報 ＆ 結業證書匯出
              </h3>
              <p className="text-xs text-blue-100">
                免雲端帳號也能一鍵匯出 Excel 成績單（CSV）或下載結業證書（PNG）繳交作業
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playSfx('click');
              onClose();
            }}
            className="p-2 rounded-full bg-white/20 hover:bg-white/30 text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 bg-[#f8fbff] space-y-5">
          {/* Student Overview Card */}
          <div className="p-4 rounded-2xl bg-white border-2 border-blue-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div
                className={`w-16 h-16 rounded-2xl bg-sky-50 overflow-hidden shrink-0 ${equippedFrame.frameClass}`}
              >
                <img
                  src={currentAvatar.src}
                  alt={profile.studentName}
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-lg font-black text-slate-800">{profile.studentName}</span>
                  <span className="px-2 py-0.5 rounded-lg bg-blue-50 border border-blue-200 text-xs font-extrabold text-blue-700">
                    {profile.classId} 班 {String(profile.seatNo).padStart(2, '0')} 號
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-xs font-black text-amber-800">
                    {rankTitle}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center gap-3 flex-wrap text-xs font-extrabold">
                  <span className="text-blue-700">主線 {completedMain.length} / 20</span>
                  <span className="text-amber-600 flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                    {totalStars} / 78 星
                  </span>
                  <span className="text-emerald-600">主線平均 {mainAvg} 分</span>
                  <span className="text-indigo-600 flex items-center gap-1">
                    <Trophy className="w-3.5 h-3.5 text-amber-500" />
                    成就 {unlockedAchievementIds.length} / {ACHIEVEMENTS.length}
                  </span>
                </div>
              </div>
            </div>

            <div className="text-right text-xs text-slate-500 font-bold">
              核發日期：{dateStr}
            </div>
          </div>

          {/* 4-Chapter Mastery Bars */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {chapterStats.map((c) => (
              <div
                key={c.ch}
                className="p-3.5 rounded-2xl bg-white border-2 border-slate-200 space-y-2"
              >
                <div className="flex items-center justify-between gap-2 text-xs font-black">
                  <span className="text-slate-800">{c.label}</span>
                  <span className="text-blue-700">
                    {c.doneCount}/{c.totalCount} 關（{c.pct}%）
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    style={{ width: `${c.pct}%` }}
                    className={`h-full bg-gradient-to-r ${c.color} transition-all duration-500`}
                  />
                </div>
                <div className="text-[11px] font-bold text-slate-500">
                  已過關平均分數：<span className="text-emerald-600">{c.avg} 分</span>
                </div>
              </div>
            ))}
          </div>

          {/* 3 Export Actions */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-50 via-white to-amber-50 border-2 border-blue-200 space-y-3">
            <div className="text-xs font-black text-blue-800 flex items-center gap-1.5">
              <Download className="w-4 h-4 text-blue-600" />
              一鍵匯出作業憑證與學習紀錄（100% 單機離線可用）：
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                disabled={renderingPng}
                onClick={handleDownloadCertificatePng}
                className="game-btn-primary py-3 px-4 flex items-center justify-center gap-2 text-xs md:text-sm font-black cursor-pointer disabled:opacity-60"
              >
                <ImageIcon className="w-4 h-4" />
                {renderingPng ? '繪製證書中...' : '下載結業證書 (PNG)'}
              </button>

              <button
                type="button"
                onClick={handleDownloadCsv}
                className="game-btn-secondary py-3 px-4 flex items-center justify-center gap-2 text-xs md:text-sm font-black cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4" />
                匯出成績表 (Excel CSV)
              </button>

              <button
                type="button"
                onClick={handleCopyText}
                className="py-3 px-4 rounded-2xl bg-white hover:bg-blue-50 border-2 border-blue-300 text-blue-800 flex items-center justify-center gap-2 text-xs md:text-sm font-black shadow-xs transition cursor-pointer"
              >
                {copied ? (
                  <ClipboardCheck className="w-4 h-4 text-emerald-600" />
                ) : (
                  <Copy className="w-4 h-4 text-blue-600" />
                )}
                {copied ? '已複製戰報！' : '複製文字成績單'}
              </button>
            </div>

            {exportNotice && (
              <div className="text-xs font-extrabold text-emerald-700 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                {exportNotice}
              </div>
            )}
          </div>

          {/* Weak-Point Revenge Re-Challenge Zone */}
          {(() => {
            const weakItems: Array<{ mission: MissionDefinition; score: number; tags: string[] }> = [];
            missions.forEach((m) => {
              const rec = records[m.id];
              if (!rec) return;
              const tags = (rec.wrongTags || []).filter((t) => t.trim().length > 0);
              if (tags.length > 0 || rec.score < 100) {
                weakItems.push({ mission: m, score: rec.score, tags });
              }
            });
            if (weakItems.length === 0) return null;
            return (
              <div
                data-testid="weak-revenge-panel"
                className="p-4 rounded-2xl bg-amber-50/90 border-2 border-amber-300 space-y-2.5"
              >
                <div className="text-xs font-black text-amber-900">
                  🔥 弱點復仇重練專區（點擊直達未滿分／曾失誤關卡，刷新 100 分即消除弱點）
                </div>
                <div className="flex flex-wrap gap-2">
                  {weakItems.map(({ mission, score, tags }) => (
                    <button
                      key={mission.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playSfx('confirm');
                        onJumpToMission?.(mission);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-white hover:bg-amber-500 border-2 border-amber-400 text-amber-950 hover:text-white text-xs font-extrabold transition cursor-pointer shadow-2xs"
                    >
                      ⚔️ {mission.id} {mission.title}（目前 {score} 分
                      {tags.length > 0 ? `・${tags[0]}` : ''}）
                    </button>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* Per-Mission Score Table */}
          <div className="rounded-2xl bg-white border-2 border-slate-200 overflow-hidden">
            <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 text-xs font-black text-slate-700">
              全部 26 關成績明細表
            </div>
            <div className="max-h-56 overflow-y-auto">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-slate-100 text-slate-600 font-extrabold">
                  <tr>
                    <th className="py-2 px-3">關卡</th>
                    <th className="py-2 px-3">名稱</th>
                    <th className="py-2 px-3">狀態</th>
                    <th className="py-2 px-3 text-right">分數</th>
                    <th className="py-2 px-3 text-right">星數</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {missions.map((m) => {
                    const rec = records[m.id];
                    return (
                      <tr key={m.id} className="hover:bg-blue-50/40">
                        <td className="py-2 px-3 font-mono font-black text-blue-700">{m.id}</td>
                        <td className="py-2 px-3 font-bold text-slate-800">{m.title}</td>
                        <td className="py-2 px-3">
                          {rec ? (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-black">
                              已過關
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-400 text-[10px] font-bold">
                              未完成
                            </span>
                          )}
                        </td>
                        <td className="py-2 px-3 text-right font-mono font-black text-slate-700">
                          {rec ? `${rec.score} 分` : '—'}
                        </td>
                        <td className="py-2 px-3 text-right text-amber-500 font-black">
                          <span className="inline-flex items-center gap-1.5">
                            <span>{rec ? '★'.repeat(rec.stars) : '—'}</span>
                            {rec && rec.score < 100 && onJumpToMission && (
                              <button
                                type="button"
                                onClick={() => {
                                  soundEngine.playSfx('confirm');
                                  onJumpToMission(m);
                                }}
                                className="px-1.5 py-0.5 rounded bg-amber-100 hover:bg-amber-500 text-amber-900 hover:text-white text-[10px] font-black cursor-pointer transition"
                              >
                                重練
                              </button>
                            )}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
