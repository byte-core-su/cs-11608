import React, { useEffect, useRef, useState } from 'react';
import { MISSIONS } from '../data/missions';
import { CAMPUS_CHARACTER_CODEX, isCharacterUnlocked } from '../data/characterCodex';
import { RecordsMap } from '../types/game';
import { getDetectiveRank, getUnlockedAchievementIds } from '../utils/achievements';
import {
  PET_FOLLOWERS,
  PlayerStyleConfig,
  resolvePlayerPalette,
} from '../utils/playerCustomization';
import { soundFX } from '../utils/soundManager';
import { Award, Download, FileSpreadsheet, Sparkles, X } from 'lucide-react';

interface CertificateModalProps {
  isOpen: boolean;
  classId: string;
  seatNo: number;
  studentName: string;
  records: RecordsMap;
  playerStyle: PlayerStyleConfig;
  bestStreak: number;
  onClose: () => void;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawCustomAvatarOnCanvas(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  style: PlayerStyleConfig
) {
  const pal = resolvePlayerPalette(style);
  const s = size / 96;
  ctx.save();
  ctx.translate(cx - size / 2, cy - size / 2);
  ctx.scale(s, s);

  // Warm gold-cream portrait background
  const bg = ctx.createLinearGradient(0, 0, 0, 96);
  bg.addColorStop(0, '#fef3c7');
  bg.addColorStop(1, '#fde68a');
  drawRoundedRect(ctx, 0, 0, 96, 96, 16);
  ctx.fillStyle = bg;
  ctx.fill();

  // Clip interior
  ctx.save();
  drawRoundedRect(ctx, 2, 2, 92, 92, 14);
  ctx.clip();

  // Back hair for ponytail/bob
  ctx.fillStyle = pal.hair;
  if (pal.hairStyle === 'ponytail') {
    ctx.beginPath();
    ctx.ellipse(72, 42, 10, 16, 0.25, 0, Math.PI * 2);
    ctx.fill();
  }
  if (pal.hairStyle === 'bob') {
    drawRoundedRect(ctx, 22, 26, 52, 42, 16);
    ctx.fill();
  }

  // Shoulders & Detective Coat
  ctx.fillStyle = pal.outfitMain;
  drawRoundedRect(ctx, 18, 66, 60, 32, 14);
  ctx.fill();
  ctx.fillStyle = '#fffbeb';
  ctx.beginPath();
  ctx.moveTo(39, 67);
  ctx.lineTo(48, 84);
  ctx.lineTo(57, 67);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = pal.outfitTrim;
  ctx.fillRect(45.5, 72, 5, 16);

  // Neck & Head
  ctx.fillStyle = '#f3cca5';
  ctx.fillRect(42, 58, 12, 11);
  ctx.fillStyle = '#fde2c4';
  drawRoundedRect(ctx, 27, 25, 42, 40, 17);
  ctx.fill();

  // Blush
  ctx.fillStyle = 'rgba(251, 113, 133, 0.45)';
  ctx.beginPath();
  ctx.ellipse(34, 51, 4.5, 2.5, 0, 0, Math.PI * 2);
  ctx.ellipse(62, 51, 4.5, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Happy Smiling Eyes & Smile
  ctx.strokeStyle = '#241309';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(38, 45, 4, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(58, 45, 4, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();

  ctx.strokeStyle = '#9a3412';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(48, 52, 5.5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // Top Hair Bangs
  ctx.fillStyle = pal.hair;
  ctx.beginPath();
  ctx.arc(48, 34, 23, Math.PI, Math.PI * 2);
  ctx.lineTo(71, 42);
  ctx.lineTo(62, 34);
  ctx.lineTo(54, 41);
  ctx.lineTo(46, 33);
  ctx.lineTo(38, 41);
  ctx.lineTo(25, 42);
  ctx.closePath();
  ctx.fill();

  // Hair highlight streak
  ctx.fillStyle = pal.hairHi;
  ctx.globalAlpha = 0.65;
  drawRoundedRect(ctx, 35, 22, 24, 5, 3);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Signature Accessory
  if (pal.accessory === 'detective_hat') {
    ctx.fillStyle = '#78350f';
    drawRoundedRect(ctx, 18, 22, 60, 7, 3.5);
    ctx.fill();
    ctx.fillStyle = '#b45309';
    drawRoundedRect(ctx, 27, 11, 42, 13, 6);
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(27, 19, 42, 3.5);
  } else if (pal.accessory === 'goggles') {
    ctx.fillStyle = '#334155';
    drawRoundedRect(ctx, 25, 24, 46, 11, 5);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    drawRoundedRect(ctx, 29, 26, 15, 7, 3);
    ctx.fill();
    drawRoundedRect(ctx, 52, 26, 15, 7, 3);
    ctx.fill();
  } else if (pal.accessory === 'star_pin') {
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(64, 30, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b45309';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★', 64, 30.5);
  } else if (pal.accessory === 'headset') {
    ctx.strokeStyle = '#0ea5e9';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(48, 38, 24, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#0284c7';
    drawRoundedRect(ctx, 19, 36, 7, 16, 3);
    ctx.fill();
    drawRoundedRect(ctx, 70, 36, 7, 16, 3);
    ctx.fill();
  } else if (pal.accessory === 'beret') {
    ctx.fillStyle = '#9a3412';
    ctx.beginPath();
    ctx.ellipse(48, 20, 26, 10, -0.08, 0, Math.PI * 2);
    ctx.fill();
  } else if (pal.accessory === 'scarf') {
    ctx.fillStyle = '#f59e0b';
    drawRoundedRect(ctx, 28, 63, 40, 10, 4);
    ctx.fill();
    ctx.fillRect(54, 71, 10, 18);
  }

  ctx.restore();

  // Frame stroke
  drawRoundedRect(ctx, 0, 0, 96, 96, 16);
  ctx.strokeStyle = '#5c381e';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  isOpen,
  classId,
  seatNo,
  studentName,
  records,
  playerStyle,
  bestStreak,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [downloadedNotice, setDownloadedNotice] = useState<string | null>(null);

  const mainMissions = MISSIONS.filter((m) => m.type === 'MAIN');
  const sideMissions = MISSIONS.filter((m) => m.type === 'SIDE');
  const mainDone = mainMissions.filter((m) => Boolean(records[m.id]));
  const sideDone = sideMissions.filter((m) => Boolean(records[m.id]));
  const totalStars = MISSIONS.reduce((sum, m) => sum + (records[m.id]?.stars || 0), 0);
  const avgScore =
    mainDone.length > 0
      ? Math.round(mainDone.reduce((s, m) => s + (records[m.id]?.score || 0), 0) / mainDone.length)
      : 0;
  const rank = getDetectiveRank(records);
  const unlockedBadges = getUnlockedAchievementIds(records).length;
  const unlockedCodex = CAMPUS_CHARACTER_CODEX.filter((c) => isCharacterUnlocked(c, records)).length;
  const activePet = PET_FOLLOWERS.find((p) => p.id === playerStyle.petId) || PET_FOLLOWERS[0];

  const l04Done = ['M01', 'M02', 'M03', 'M04', 'M05', 'M06'].every((id) => Boolean(records[id as keyof RecordsMap]));
  const l05Done = ['M07', 'M08', 'M09', 'M10', 'M11', 'M12'].every((id) => Boolean(records[id as keyof RecordsMap]));
  const l06Done = ['M13', 'M14', 'M15', 'M16', 'M17', 'M18', 'M19'].every((id) => Boolean(records[id as keyof RecordsMap]));
  const m20Done = Boolean(records.M20);

  useEffect(() => {
    if (!isOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 1200;
    const H = 820;

    // 1. Carved Oak Outer Board
    const woodGrad = ctx.createLinearGradient(0, 0, W, H);
    woodGrad.addColorStop(0, '#6e4223');
    woodGrad.addColorStop(0.5, '#563219');
    woodGrad.addColorStop(1, '#3c210f');
    ctx.fillStyle = woodGrad;
    ctx.fillRect(0, 0, W, H);

    // 2. Inner Golden Brass Border + Warm Parchment Sheet
    drawRoundedRect(ctx, 28, 28, W - 56, H - 56, 26);
    ctx.fillStyle = '#d9a066';
    ctx.fill();

    const paperGrad = ctx.createLinearGradient(0, 40, 0, H - 40);
    paperGrad.addColorStop(0, '#fffdf7');
    paperGrad.addColorStop(1, '#f6e7c8');
    drawRoundedRect(ctx, 40, 40, W - 80, H - 80, 20);
    ctx.fillStyle = paperGrad;
    ctx.fill();
    ctx.strokeStyle = '#8b5a2b';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Brass Corner Rivets
    for (const [rx, ry] of [
      [64, 64],
      [W - 64, 64],
      [64, H - 64],
      [W - 64, H - 64],
    ]) {
      ctx.fillStyle = '#92400e';
      ctx.beginPath();
      ctx.arc(rx, ry, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(rx - 2, ry - 2, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Top Header Wooden Plaque Banner
    const bannerGrad = ctx.createLinearGradient(160, 68, W - 160, 150);
    bannerGrad.addColorStop(0, '#6e4223');
    bannerGrad.addColorStop(0.5, '#563219');
    bannerGrad.addColorStop(1, '#6e4223');
    drawRoundedRect(ctx, 160, 68, W - 320, 92, 18);
    ctx.fillStyle = bannerGrad;
    ctx.fill();
    ctx.strokeStyle = '#d9a066';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde68a';
    ctx.font = '800 18px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText('116 學年度八年級下學期（11602）資訊科技・榮譽戰報證書', W / 2, 103);

    ctx.fillStyle = '#fffbeb';
    ctx.font = '900 34px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText('《校園數位偵探社：演算法迷宮》偵探結業證書', W / 2, 144);

    // 4. Left Customized Avatar Showcase Card
    drawRoundedRect(ctx, 84, 198, 310, 448, 22);
    ctx.fillStyle = '#fff9eb';
    ctx.fill();
    ctx.strokeStyle = '#cfa977';
    ctx.lineWidth = 3;
    ctx.stroke();

    drawCustomAvatarOnCanvas(ctx, 239, 314, 176, playerStyle);

    // Student Name & Class
    ctx.textAlign = 'center';
    ctx.fillStyle = '#7a5638';
    ctx.font = '800 18px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText(`${classId} 班 ${seatNo} 號`, 239, 434);

    ctx.fillStyle = '#241309';
    ctx.font = '900 34px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText(studentName, 239, 476);

    // Detective Rank Pill
    drawRoundedRect(ctx, 114, 498, 250, 44, 22);
    ctx.fillStyle = rank.badgeColor;
    ctx.fill();
    ctx.strokeStyle = '#3c210f';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#fffbeb';
    ctx.font = '900 20px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText(`Lv.${rank.level} ${rank.title}`, 239, 527);

    // Equipped Pet Companion Badge
    drawRoundedRect(ctx, 114, 560, 250, 56, 16);
    ctx.fillStyle = '#f5e6c8';
    ctx.fill();
    ctx.strokeStyle = '#d9a066';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#7a5638';
    ctx.font = '800 14px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText('專屬校園跟班夥伴', 239, 581);
    ctx.fillStyle = '#241309';
    ctx.font = '900 20px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText(`${activePet.emoji} ${activePet.name}`, 239, 606);

    // 5. Right Stats Grid (2x2 Cards)
    const statCards = [
      { label: '主線委託完成', value: `${mainDone.length} / 20 關`, sub: `主線平均 ${avgScore} 分`, accent: '#1b5d3c' },
      { label: '收集偵探星數', value: `★ ${totalStars} / 78`, sub: `選修支線 ${sideDone.length} / 6 關`, accent: '#b45309' },
      { label: '勳章與人物圖鑑', value: `${unlockedBadges}/10 勳章`, sub: `人物誌 ${unlockedCodex} / 23 位`, accent: '#6b21a8' },
      { label: '最高神探連勝', value: `🔥 ${Math.max(bestStreak, mainDone.length > 0 ? 1 : 0)} 連勝`, sub: '連續高分破關紀錄', accent: '#b91c1c' },
    ];
    statCards.forEach((sc, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const sx = 426 + col * 348;
      const sy = 198 + row * 136;
      drawRoundedRect(ctx, sx, sy, 326, 118, 18);
      ctx.fillStyle = '#fffdf8';
      ctx.fill();
      ctx.strokeStyle = '#cfa977';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#7a5638';
      ctx.font = '800 16px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
      ctx.fillText(sc.label, sx + 22, sy + 34);

      ctx.fillStyle = sc.accent;
      ctx.font = '900 32px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
      ctx.fillText(sc.value, sx + 22, sy + 76);

      ctx.fillStyle = '#593a1f';
      ctx.font = '700 15px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
      ctx.fillText(sc.sub, sx + 22, sy + 102);
    });

    // 6. Chapter Mastery Badges Row
    drawRoundedRect(ctx, 426, 476, 674, 170, 20);
    ctx.fillStyle = '#fff8ea';
    ctx.fill();
    ctx.strokeStyle = '#d9a066';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#5c381e';
    ctx.font = '900 18px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText('📜 四大學習領域淨化認證', 450, 512);

    const chapters = [
      { label: 'L04 模組化程式', done: l04Done, color: '#1d4ed8' },
      { label: 'L05 媒體素養', done: l05Done, color: '#15803d' },
      { label: 'L06 排序與搜尋', done: l06Done, color: '#b45309' },
      { label: 'M20 真相核心', done: m20Done, color: '#7e22ce' },
    ];
    chapters.forEach((ch, idx) => {
      const cx = 450 + idx * 160;
      const cy = 534;
      drawRoundedRect(ctx, cx, cy, 148, 86, 14);
      ctx.fillStyle = ch.done ? ch.color : '#efe0c2';
      ctx.fill();
      ctx.strokeStyle = ch.done ? '#fef08a' : '#cfa977';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = ch.done ? '#fef08a' : '#8c6b48';
      ctx.font = '900 24px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
      ctx.fillText(ch.done ? '★ 已淨化' : '進行中', cx + 74, cy + 40);

      ctx.fillStyle = ch.done ? '#ffffff' : '#5c381e';
      ctx.font = '800 15px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
      ctx.fillText(ch.label, cx + 74, cy + 68);
    });

    // 7. Bottom Footer & Embossed Wax Seal
    const dateStr = new Date().toLocaleDateString('zh-TW', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    ctx.textAlign = 'left';
    ctx.fillStyle = '#6e4b2b';
    ctx.font = '800 17px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText(`核發日期：${dateStr} ｜ 校園數位偵探社總部認證（11602 八年級下學期資訊科技）`, 84, 720);

    // Golden-Crimson Wax Seal
    ctx.save();
    ctx.translate(1038, 704);
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath();
    ctx.arc(0, 0, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.setLineDash([5, 3]);
    ctx.beginPath();
    ctx.arc(0, 0, 41, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 17px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText('偵探總部', 0, -4);
    ctx.font = '900 15px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText('11602 認證', 0, 18);
    ctx.restore();
  }, [
    isOpen,
    classId,
    seatNo,
    studentName,
    playerStyle,
    bestStreak,
    mainDone.length,
    sideDone.length,
    totalStars,
    avgScore,
    rank,
    unlockedBadges,
    unlockedCodex,
    activePet,
    l04Done,
    l05Done,
    l06Done,
    m20Done,
  ]);

  if (!isOpen) return null;

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    soundFX.playBadgeUnlock();
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `11602_偵探結業證書_${classId}_${seatNo}_${studentName}.png`;
    a.click();
    setDownloadedNotice('🎉 已下載專屬偵探結業證書 PNG！可直接上傳 Google Classroom 或與同學分享！');
    window.setTimeout(() => setDownloadedNotice(null), 4000);
  };

  const handleDownloadCsv = () => {
    soundFX.play('confirm');
    const header = ['班級', '座號', '姓名', '關卡編號', '類型', '關卡名稱', '完成狀態', '分數', '星數'];
    const rows = MISSIONS.map((m) => {
      const rec = records[m.id];
      return [
        classId,
        String(seatNo),
        studentName,
        m.id,
        m.type === 'MAIN' ? '主線' : '支線',
        m.title,
        rec ? '已完成' : '未完成',
        rec ? String(rec.score) : '',
        rec ? String(rec.stars) : '',
      ];
    });
    const csv =
      '\uFEFF' +
      [header, ...rows]
        .map((r) => r.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(','))
        .join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `11602_偵探戰報_${classId}_${seatNo}_${studentName}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setDownloadedNotice('📊 已匯出 Excel 相容戰報 CSV！');
    window.setTimeout(() => setDownloadedNotice(null), 3500);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="專屬偵探結業證書"
      className="fixed inset-0 z-50 bg-[#241409]/75 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[92vh] rounded-2xl rpg-panel journal-open-anim overflow-hidden flex flex-col text-[#2a170c]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 rpg-wood-bar flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Award className="w-5 h-5 text-[#fcd34d] shrink-0" />
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-black text-[#fffbeb] truncate">
                🎓 專屬偵探結業證書 ＆ 學習戰報匯出
              </h3>
              <p className="text-xs text-[#fff3dc] truncate">
                自動印上你的專屬換裝造型、跟班小夥伴、稱號階級與星數（免連網即可一鍵下載交作業！）
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundFX.play('click');
              onClose();
            }}
            className="p-1.5 rounded-lg bg-[#3c210f] hover:bg-[#7f1d1d] text-[#fef3c7] border border-[#b8824c] cursor-pointer shrink-0"
            title="關閉證書視窗 (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto bg-[#fdf6e7] space-y-4">
          {downloadedNotice && (
            <div className="p-3 rounded-xl bg-[#dcfce7] border-2 border-[#277c52] text-[#14532d] text-xs sm:text-sm font-black flex items-center gap-2">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>{downloadedNotice}</span>
            </div>
          )}

          {/* Crisp High-Res Certificate Canvas Preview */}
          <div className="rounded-xl overflow-hidden border-2 border-[#cfa977] shadow-lg bg-[#3c210f]">
            <canvas
              ref={canvasRef}
              width={1200}
              height={820}
              className="w-full h-auto block"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="px-4 py-2.5 rounded-xl bg-[#fff8ea] hover:bg-[#f5e6c8] border-2 border-[#c89256] text-[#4a2e16] font-extrabold text-xs sm:text-sm flex items-center gap-2 cursor-pointer transition"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#b45309]" />
              <span>匯出 Excel 戰報 CSV</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadPng}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-b from-[#277c52] to-[#1b5d3c] hover:brightness-105 border border-[#13442c] border-b-4 border-b-[#0e3321] text-[#fffbeb] font-black text-sm flex items-center gap-2 shadow-lg cursor-pointer transition"
            >
              <Download className="w-4 h-4" />
              <span>📥 一鍵下載專屬證書 PNG</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
