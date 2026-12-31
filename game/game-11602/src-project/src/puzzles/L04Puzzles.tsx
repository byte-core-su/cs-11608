import React, { useRef, useState } from 'react';
import { BlockSlot, countEmptySlots } from '../components/BlockKit';
import { MissionId } from '../types/game';
import { soundFX } from '../utils/soundManager';
import { startPointerDrag } from '../utils/pointerDrag';
import {
  describeShape,
  runParallelSquares,
  runPolygonProgram,
  runShapes,
  TurtleSegment,
} from '../utils/programSim';
import { MotherboardSchematicVisual } from '../components/PuzzleIllustrations';
import { CheckCircle2, Cpu, Play, RotateCcw, Sparkles } from 'lucide-react';

export interface PuzzleCompletionPayload {
  score: number;
  wrongTags: string[];
}

export interface MissionPuzzleProps {
  missionId: MissionId;
  onComplete: (result: PuzzleCompletionPayload) => void;
}

function useMistakeTracker() {
  const [mistakes, setMistakes] = useState(0);
  const [wrongTags, setWrongTags] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err' | 'info'; text: string } | null>(
    null
  );

  const failCounts = useRef<Record<string, number>>({});

  // 第一次錯：只描述看到的現象，讓學生自己推理；同一處再錯才給完整提示
  const coach = (tag: string, hint: string, seen?: string) => {
    const n = (failCounts.current[tag] || 0) + 1;
    failCounts.current[tag] = n;
    if (n === 1) {
      return `🔎 ${seen || `「${tag}」這裡還不對。`} 先觀察、想一想再改；同一處再錯一次就會出現提示。`;
    }
    return `💡 提示：${hint}`;
  };

  const recordMistake = (tag: string, hintText: string, seen?: string) => {
    const empty = countEmptySlots();
    if (empty > 0 && tag !== '參數資料型態分類') {
      soundFX.play('error', 0.3);
      setFeedback({ type: 'err', text: `還有 ${empty} 個空格沒有放積木，先補滿再執行。（這次不扣分）` });
      return;
    }
    soundFX.play('error');
    setMistakes((m) => m + 1);
    setWrongTags((prev) => (prev.includes(tag) ? prev : [...prev, tag]));
    setFeedback({ type: 'err', text: coach(tag, hintText, seen) });
  };

  const recordSuccess = (msg: string) => {
    soundFX.play('confirm');
    setFeedback({ type: 'ok', text: msg });
  };

  const calcScore = () => Math.max(60, 100 - mistakes * 8);

  return { mistakes, wrongTags, feedback, setFeedback, recordMistake, recordSuccess, calcScore };
}

// ==================== M01: 行政大樓與主機拆解任務 ====================
const M01Puzzle: React.FC<{ onComplete: (r: PuzzleCompletionPayload) => void }> = ({
  onComplete,
}) => {
  const { wrongTags, feedback, recordMistake, recordSuccess, calcScore } = useMistakeTracker();
  const [stage, setStage] = useState<1 | 2>(1);

  // Stage 1: School Admin Office routing
  const tickets = [
    {
      id: 't1',
      title: '📄 清寒優秀學生獎學金申請單 ＆ 段考成績單補發',
      correct: 'academic',
      hint: '成績單、獎學金申請與教學計畫屬於「教務處」負責的模組喔！（課本 p.128）',
    },
    {
      id: 't2',
      title: '📄 病假缺曠課銷假單 ＆ 班級環境整潔評分表',
      correct: 'student',
      hint: '獎懲管理、缺曠課管制與環境衛生安全屬於「學務處」模組！（課本 p.128）',
    },
    {
      id: 't3',
      title: '📄 教室冷氣水電報修單 ＆ 校園門禁卡感應異常',
      correct: 'general',
      hint: '器材採購維護、門禁管理與水電管理屬於「總務處」模組！（課本 p.128）',
    },
  ];
  const [routed, setRouted] = useState<Record<string, string>>({});
  const [selectedTicket, setSelectedTicket] = useState<string>('t1');

  // Stage 2: PC Motherboard Hardware Slots
  const parts = [
    { id: 'cpu', name: 'CPU 中央處理器', desc: '負責核心運算與指令控制' },
    { id: 'ram', name: 'RAM 記憶體模組', desc: '暫存執行中的程式與資料' },
    { id: 'gpu', name: 'PCIe 獨立顯示卡', desc: '負責高速圖形與畫面渲染輸出' },
    { id: 'ssd', name: '儲存硬碟 (SSD/HDD)', desc: '長期保存作業系統與檔案資料' },
  ];
  const [selectedPart, setSelectedPart] = useState<string>('cpu');
  const [installed, setInstalled] = useState<Record<string, string>>({});

  const handleOfficeClick = (officeId: string, ticketId = selectedTicket) => {
    const t = tickets.find((x) => x.id === ticketId);
    if (!t || routed[t.id]) return;
    if (t.correct === officeId) {
      const next = { ...routed, [t.id]: officeId };
      setRouted(next);
      recordSuccess(`投遞正確！已將申請單送入對應處室模組。`);
      const remaining = tickets.find((x) => !next[x.id]);
      if (remaining) {
        setSelectedTicket(remaining.id);
      } else {
        setTimeout(() => setStage(2), 650);
      }
    } else {
      recordMistake('校務模組分工', t.hint, '這個處室把申請單退回來了：「不是我們負責的業務喔！」');
    }
  };

  const handleSlotClick = (slotId: string, partId = selectedPart) => {
    if (installed[slotId]) return;
    if (partId === slotId) {
      const next = { ...installed, [slotId]: partId };
      setInstalled(next);
      recordSuccess(`組裝成功！${parts.find((p) => p.id === slotId)?.name} 已就位。`);
      const rem = parts.find((p) => !next[p.id]);
      if (rem) setSelectedPart(rem.id);
    } else {
      recordMistake(
        '硬體模組插槽',
        `插槽規格不符！請對照主機板插槽標示（CPU 方形腳座、記憶體長條插槽、顯示卡擴充槽、硬碟儲存埠）。`,
        `這個插槽的形狀和「${parts.find((p) => p.id === partId)?.name}」不合，插不進去。`
      );
    }
  };

  const allInstalled = Object.keys(installed).length === 4;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs bg-[#fffaf0] px-3.5 py-2 rounded-lg border border-[#dec39b]">
        <span className="font-bold text-[#7c2d12]">
          機關進度：第 {stage} / 2 階段（{stage === 1 ? '校務行政系統模組分流' : '電腦主機硬體模組組裝'}）
        </span>
        <span className="text-[#7a5638]">把左側項目拖到右側（也可以先點左、再點右）</span>
      </div>

      {feedback && (
        <div
          className={`p-3 rounded-xl text-xs font-bold border ${
            feedback.type === 'ok'
              ? 'bg-[#dcfce7] border-2 border-[#16a34a] text-[#14532d]'
              : 'bg-[#fee2e2] border-2 border-[#dc2626] text-[#7f1d1d]'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {stage === 1 ? (
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <h4 className="text-xs font-extrabold text-[#5c3d24] mb-1">① 選擇待處理的同學申請單：</h4>
            {tickets.map((t) => {
              const done = Boolean(routed[t.id]);
              const active = selectedTicket === t.id && !done;
              return (
                <button
                  key={t.id}
                  type="button"
                  disabled={done}
                  onPointerDown={(e) =>
                    !done &&
                    startPointerDrag(e, {
                      label: t.title,
                      selector: '[data-drop-office]',
                      onStart: () => setSelectedTicket(t.id),
                      onDrop: (el) => handleOfficeClick(el.dataset.dropOffice || '', t.id),
                    })
                  }
                  onClick={() => {
                    soundFX.play('click');
                    setSelectedTicket(t.id);
                  }}
                  className={`w-full text-left p-3 rounded-xl border text-xs font-bold transition cursor-pointer ${
                    done
                      ? 'bg-[#eef7f0] border-emerald-500/40 text-[#166534] opacity-70'
                      : active
                      ? 'bg-[#fef3c7] border-[#b45309] text-[#2c1810] ring-2 ring-[#d97706]/30'
                      : 'bg-[#fffaf0] border-[#cfa977] text-[#5c3d24] hover:border-[#8b5a2b]'
                  }`}
                >
                  {done ? '✅ 已分流：' : '👉 '} {t.title}
                </button>
              );
            })}
          </div>

          <div className="space-y-2.5">
            <h4 className="text-xs font-extrabold text-[#5c3d24] mb-1">② 點擊送入正確的行政處室模組：</h4>
            {[
              { id: 'academic', name: '📘 教務處模組', sub: '負責課程教學計畫、成績評量、獎學金業務' },
              { id: 'student', name: '📗 學務處模組', sub: '負責學生獎懲、缺曠課管理、環境衛生與安全' },
              { id: 'general', name: '📙 總務處模組', sub: '負責校園器材採購維修、門禁管制、水電總務' },
            ].map((off) => (
              <button
                key={off.id}
                type="button"
                data-drop-office={off.id}
                onClick={() => handleOfficeClick(off.id)}
                className="w-full text-left p-3.5 rounded-xl bg-[#fffaf0] hover:bg-[#f5e6c8] border-2 border-[#b88b58] hover:border-[#b45309] transition cursor-pointer"
              >
                <div className="text-sm font-extrabold text-[#2c1810]">{off.name}</div>
                <div className="text-[11px] text-[#7a5638] mt-0.5">{off.sub}</div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <h4 className="text-xs font-extrabold text-[#5c3d24]">① 維修桌上的獨立硬體模組：</h4>
            {parts.map((p) => {
              const done = Boolean(installed[p.id]);
              const active = selectedPart === p.id && !done;
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={done}
                  onPointerDown={(e) =>
                    !done &&
                    startPointerDrag(e, {
                      label: p.name,
                      selector: '[data-drop-part]',
                      accepts: (el) => !(el as HTMLButtonElement).disabled,
                      onStart: () => setSelectedPart(p.id),
                      onDrop: (el) => handleSlotClick(el.dataset.dropPart || '', p.id),
                    })
                  }
                  onClick={() => {
                    soundFX.play('click');
                    setSelectedPart(p.id);
                  }}
                  className={`w-full text-left p-3 rounded-xl border text-xs transition cursor-pointer ${
                    done
                      ? 'bg-[#eef7f0] border-emerald-500/40 text-[#166534] opacity-70'
                      : active
                      ? 'bg-[#fef3c7] border-amber-400 text-[#2c1810] ring-2 ring-amber-400/30'
                      : 'bg-[#fffaf0] border-[#cfa977] text-[#5c3d24]'
                  }`}
                >
                  <div className="font-extrabold flex items-center gap-1.5">
                    <Cpu className="w-3.5 h-3.5 text-amber-400" />
                    <span>{done ? `✅ ${p.name}（已安裝）` : p.name}</span>
                  </div>
                  <div className="text-[11px] text-[#7a5638] mt-0.5">{p.desc}</div>
                </button>
              );
            })}
          </div>

          <div className="p-4 rounded-xl bg-[#eef7f0] border-2 border-emerald-500/40 space-y-2.5">
            <h4 className="text-xs font-extrabold text-[#166534]">② 主機板（Motherboard）模組插槽區：</h4>
            <MotherboardSchematicVisual installed={installed} />
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { id: 'cpu', label: '中央方形運算腳座', hint: '核心大腦插座' },
                { id: 'ram', label: 'DDR 長條雙通道插槽', hint: '高速暫存插槽' },
                { id: 'gpu', label: 'PCIe x16 影像擴充槽', hint: '連接螢幕輸出' },
                { id: 'ssd', label: 'M.2 / SATA 儲存介面埠', hint: '永久儲存資料' },
              ].map((s) => {
                const done = Boolean(installed[s.id]);
                return (
                  <button
                    key={s.id}
                    type="button"
                    disabled={done}
                    data-drop-part={s.id}
                    onClick={() => handleSlotClick(s.id)}
                    className={`p-3 rounded-xl border-2 border-dashed text-left transition cursor-pointer ${
                      done
                        ? 'bg-[#dcfce7] border-emerald-400 text-[#14532d]'
                        : 'bg-[#f6ead3] border-[#b88b58] hover:border-amber-400 text-[#3b2314]'
                    }`}
                  >
                    <div className="text-xs font-extrabold">
                      {done ? `✅ ${parts.find((x) => x.id === s.id)?.name}` : `🔌 ${s.label}`}
                    </div>
                    <div className="text-[10px] text-[#7a5638] mt-1">{s.hint}</div>
                  </button>
                );
              })}
            </div>

            {allInstalled && (
              <button
                type="button"
                onClick={() => onComplete({ score: calcScore(), wrongTags })}
                className="w-full mt-3 py-2.5 rounded-xl bg-gradient-to-r from-[#16a34a] to-[#15803d] text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>主機開機檢測通過！完成 M01 結算</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// ==================== M02: 幾何圖騰修復：認識副程式 ====================
const M02Puzzle: React.FC<{ onComplete: (r: PuzzleCompletionPayload) => void }> = ({
  onComplete,
}) => {
  const { wrongTags, feedback, recordMistake, recordSuccess, calcScore } = useMistakeTracker();
  const [triRepeat, setTriRepeat] = useState<number>(3);
  const [triAngle, setTriAngle] = useState<number>(90);
  const [sqRepeat, setSqRepeat] = useState<number>(4);
  const [sqAngle, setSqAngle] = useState<number>(120);
  const [mainFirst, setMainFirst] = useState<'畫正三角形' | '畫正方形' | ''>('');
  const [mainSecond, setMainSecond] = useState<'畫正三角形' | '畫正方形' | ''>('');
  const [drawnOk, setDrawnOk] = useState(false);
  const [segments, setSegments] = useState<TurtleSegment[]>([]);
  const [runNo, setRunNo] = useState(0);

  const handleRun = () => {
    const triShape = { repeat: triRepeat, turnLeft: triAngle };
    const sqShape = { repeat: sqRepeat, turnLeft: sqAngle };
    const calls = [mainFirst, mainSecond].filter(Boolean);
    setDrawnOk(false);
    setRunNo((n) => n + 1);
    setSegments(
      runShapes(
        calls.map((name) =>
          name === '畫正三角形' ? { shape: triShape, tone: 0 } : { shape: sqShape, tone: 1 }
        )
      )
    );
    if (triRepeat !== 3 || triAngle !== 120) {
      recordMistake(
        '正三角形副程式角度',
        '檢查「定義 畫正三角形」：正三角形有 3 個邊，每次左轉外角應為 360 ÷ 3 = 120 度！（課本 p.131）',
        `小貓照著跑了一遍：${describeShape('畫正三角形', triShape)}。`
      );
      return;
    }
    if (sqRepeat !== 4 || sqAngle !== 90) {
      recordMistake(
        '正方形副程式角度',
        '檢查「定義 畫正方形」：正方形有 4 個邊，每次左轉角度應為 360 ÷ 4 = 90 度！（課本 p.131）',
        `小貓照著跑了一遍：${describeShape('畫正方形', sqShape)}。`
      );
      return;
    }
    if (mainFirst !== '畫正三角形' || mainSecond !== '畫正方形') {
      recordMistake(
        '主程式呼叫副程式順序',
        '請對照課本 p.131 圖 4-4：主程式在 x:-150 先呼叫「畫正三角形」，移動 80 點後再呼叫「畫正方形」！',
        calls.length < 2 ? '主程式還有空的呼叫積木，畫布上少了圖形。' : '兩個副程式都正常，但畫布上的圖形和虛線目標對不起來。'
      );
      return;
    }
    setDrawnOk(true);
    recordSuccess('太棒了！阿顯與星兒的兩個副程式模組完美組裝，主程式變得超清晰好讀！');
  };

  return (
    <div className="grid md:grid-cols-12 gap-4">
      {feedback && (
        <div
          className={`md:col-span-12 p-2.5 rounded-xl text-xs font-bold border ${
            feedback.type === 'ok'
              ? 'bg-[#dcfce7] border-2 border-[#16a34a] text-[#14532d]'
              : 'bg-[#fee2e2] border-2 border-[#dc2626] text-[#7f1d1d]'
          }`}
        >
          {feedback.text}
        </div>
      )}
      <div className="md:col-span-7 space-y-3">

        <div className="grid sm:grid-cols-2 gap-3">
          {/* Subprogram 1: Triangle */}
          <div className="p-3 rounded-xl bg-[#fffaf0] border border-pink-500/40 space-y-1.5 text-xs">
            <div className="px-2.5 py-1.5 rounded-t-xl scratch-myblock font-extrabold">
              定義 畫正三角形（星兒模組）
            </div>
            <div className="px-2.5 py-1 rounded scratch-pen font-bold">下筆</div>
            <div className="p-2 rounded scratch-control space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold">
                <span>重複</span>
                <BlockSlot
                  value={triRepeat}
                  onChange={(e) => setTriRepeat(Number(e.target.value))}
                  className="bg-white text-slate-900 rounded px-1.5 py-0.5 font-extrabold"
                >
                  <option value={3}>3</option>
                  <option value={4}>4</option>
                  <option value={6}>6</option>
                </BlockSlot>
                <span>次</span>
              </div>
              <div className="px-2 py-1 rounded scratch-motion font-bold">移動 50 點</div>
              <div className="px-2 py-1 rounded scratch-motion font-bold flex items-center gap-1">
                <span>左轉</span>
                <BlockSlot
                  value={triAngle}
                  onChange={(e) => setTriAngle(Number(e.target.value))}
                  className="bg-white text-slate-900 rounded px-1 py-0.5 font-extrabold"
                >
                  <option value={60}>60</option>
                  <option value={90}>90</option>
                  <option value={120}>120</option>
                </BlockSlot>
                <span>度</span>
              </div>
            </div>
            <div className="px-2.5 py-1 rounded scratch-pen font-bold">停筆</div>
          </div>

          {/* Subprogram 2: Square */}
          <div className="p-3 rounded-xl bg-[#fffaf0] border border-pink-500/40 space-y-1.5 text-xs">
            <div className="px-2.5 py-1.5 rounded-t-xl scratch-myblock font-extrabold">
              定義 畫正方形（阿顯模組）
            </div>
            <div className="px-2.5 py-1 rounded scratch-pen font-bold">下筆</div>
            <div className="p-2 rounded scratch-control space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold">
                <span>重複</span>
                <BlockSlot
                  value={sqRepeat}
                  onChange={(e) => setSqRepeat(Number(e.target.value))}
                  className="bg-white text-slate-900 rounded px-1.5 py-0.5 font-extrabold"
                >
                  <option value={3}>3</option>
                  <option value={4}>4</option>
                  <option value={5}>5</option>
                </BlockSlot>
                <span>次</span>
              </div>
              <div className="px-2 py-1 rounded scratch-motion font-bold">移動 50 點</div>
              <div className="px-2 py-1 rounded scratch-motion font-bold flex items-center gap-1">
                <span>左轉</span>
                <BlockSlot
                  value={sqAngle}
                  onChange={(e) => setSqAngle(Number(e.target.value))}
                  className="bg-white text-slate-900 rounded px-1 py-0.5 font-extrabold"
                >
                  <option value={60}>60</option>
                  <option value={90}>90</option>
                  <option value={120}>120</option>
                </BlockSlot>
                <span>度</span>
              </div>
            </div>
            <div className="px-2.5 py-1 rounded scratch-pen font-bold">停筆</div>
          </div>
        </div>

        {/* Main Program */}
        <div className="p-3 rounded-xl bg-[#fffaf0] border border-amber-500/40 space-y-1.5 text-xs">
          <div className="px-2.5 py-1.5 rounded-t-xl scratch-event font-extrabold">
            當 🚩 被點擊（主程式組裝：先畫左邊正三角形、再畫右邊正方形）
          </div>
          <div className="px-2.5 py-1 rounded scratch-pen font-bold">筆跡全部清除</div>
          <div className="px-2.5 py-1 rounded scratch-motion font-bold">定位到 x: -150 y: 0</div>
          <div className="px-2.5 py-1.5 rounded scratch-myblock font-bold flex items-center gap-2">
            <span>呼叫副程式 ①：</span>
            <BlockSlot
              value={mainFirst}
              onChange={(e) => setMainFirst(e.target.value as typeof mainFirst)}
              className="bg-white text-slate-900 rounded px-2 py-0.5 font-extrabold"
            >
              <option value="">-- 請選擇函式積木 --</option>
              <option value="畫正三角形">畫正三角形</option>
              <option value="畫正方形">畫正方形</option>
            </BlockSlot>
          </div>
          <div className="px-2.5 py-1 rounded scratch-motion font-bold">移動 80 點</div>
          <div className="px-2.5 py-1.5 rounded scratch-myblock font-bold flex items-center gap-2">
            <span>呼叫副程式 ②：</span>
            <BlockSlot
              value={mainSecond}
              onChange={(e) => setMainSecond(e.target.value as typeof mainSecond)}
              className="bg-white text-slate-900 rounded px-2 py-0.5 font-extrabold"
            >
              <option value="">-- 請選擇函式積木 --</option>
              <option value="畫正三角形">畫正三角形</option>
              <option value="畫正方形">畫正方形</option>
            </BlockSlot>
          </div>
        </div>
      </div>

      {/* Live Canvas Stage */}
      <div className="md:col-span-5 flex flex-col justify-between p-4 rounded-xl bg-[#fffdf8] border border-[#cfa977]">
        <div>
          <h4 className="text-xs font-extrabold text-[#7c2d12] mb-2">🎨 即時幾何圖騰預覽畫布</h4>
          <svg viewBox="0 0 280 180" className="w-full rounded-lg bg-[#1f4732] border-4 border-[#8b5a2b]">
            {/* 虛線是目標，實線是學生的程式真正畫出來的軌跡 */}
            <polygon
              points="50,125 110,125 80,73"
              fill="none"
              stroke="rgba(255,250,240,0.45)"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
            <rect
              x="146"
              y="65"
              width="60"
              height="60"
              fill="none"
              stroke="rgba(255,250,240,0.45)"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
            {segments.map((g, i) => (
              <line
                key={`${runNo}-${i}`}
                x1={50 + g.x1 * 1.2}
                y1={125 - g.y1 * 1.2}
                x2={50 + g.x2 * 1.2}
                y2={125 - g.y2 * 1.2}
                stroke={g.tone === 0 ? '#fde68a' : '#f472b6'}
                strokeWidth="3.5"
                strokeLinecap="round"
                className="turtle-line"
                style={{ animationDelay: `${i * 170}ms` }}
              />
            ))}
            <text x="80" y="168" textAnchor="middle" fill="#fef3c7" fontSize="11">
              正三角形
            </text>
            <text x="176" y="168" textAnchor="middle" fill="#fef3c7" fontSize="11">
              正方形
            </text>
          </svg>
        </div>

        <div className="space-y-2 mt-4">
          <button
            type="button"
            onClick={handleRun}
            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>點擊綠旗執行繪圖測試</span>
          </button>

          {drawnOk && (
            <button
              type="button"
              onClick={() => onComplete({ score: calcScore(), wrongTags })}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#16a34a] to-[#15803d] text-white font-extrabold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>完成 M02 圖騰修復並領取筆記</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// ==================== M03: 六座平行方陣：模組化重構 ====================
const M03Puzzle: React.FC<{ onComplete: (r: PuzzleCompletionPayload) => void }> = ({
  onComplete,
}) => {
  const { wrongTags, feedback, recordMistake, recordSuccess, calcScore } = useMistakeTracker();
  const [subSide, setSubSide] = useState(30);
  const [mainCount, setMainCount] = useState(4);
  const [mainStep, setMainStep] = useState(30);
  const [callSub, setCallSub] = useState(false);
  const [m03Segments, setM03Segments] = useState<TurtleSegment[]>([]);
  const [m03RunNo, setM03RunNo] = useState(0);
  const [passed, setPassed] = useState(false);

  const handleTestDraw = () => {
    setPassed(false);
    setM03RunNo((n) => n + 1);
    if (!callSub) {
      setM03Segments([]);
      recordMistake('漏呼叫畫正方形副程式', '主程式迴圈內記得放入粉紅色的「畫正方形」呼叫積木喔！', '小貓只是一路向右移動了幾次，完全沒畫出正方形。');
      return;
    }
    setM03Segments(runParallelSquares(subSide, mainCount, mainStep));

    if (subSide !== 30) {
      recordMistake('副程式邊長設定', '課本規範每個小正方形邊長應為 30 點！（課本 p.139）', `畫出來的正方形邊長是 ${subSide} 點，和虛線框的大小不合。`);
      return;
    }
    if (mainCount !== 6) {
      recordMistake('平行方陣重複次數', '題目要求向右依序畫出「6 個」平行排列的正方形喔！', `畫布上只出現 ${mainCount} 個正方形，還有虛線框是空的。`);
      return;
    }
    if (mainStep !== 60) {
      recordMistake(
        '平行正方形間隔距離',
        mainStep <= 30
          ? '注意！正方形邊長已經是 30 點，若只移動 30 點，正方形邊線會黏在一起沒有間隔！請設為課本標準間隔 60 點（p.139）。'
          : '請設為課本標準間隔 60 點，確保六個正方形整齊排列且不超出畫面！（課本 p.139）',
        mainStep <= 30 ? '正方形黏在一起或疊在一起了。' : '正方形之間離太遠，後面幾個跑出畫面了。'
      );
      return;
    }
    setPassed(true);
    recordSuccess('完美重構！6 座邊長 30 點、間隔 60 點的平行方陣整齊繪製完成！');
  };

  return (
    <div className="grid md:grid-cols-12 gap-4">
      <div className="md:col-span-7 space-y-3 text-xs">
        {feedback && (
          <div
            className={`p-2.5 rounded-xl font-bold border ${
              feedback.type === 'ok'
                ? 'bg-[#dcfce7] border-2 border-[#16a34a] text-[#14532d]'
                : 'bg-[#fee2e2] border-2 border-[#dc2626] text-[#7f1d1d]'
            }`}
          >
            {feedback.text}
          </div>
        )}

        <div className="p-3 rounded-xl bg-[#fffaf0] border border-[#cfa977]">
          <div className="text-[11px] text-[#92400e] font-bold mb-1">
            📌 七年級模組化前寫法（雙層巢狀迴圈，較難一眼讀懂）：
          </div>
          <code className="text-[11px] text-[#5c3d24] block bg-[#fffdf8] p-2 rounded">
            重複 6 次 [ 下筆 → 重複 4 次 (移動 30 點, 右轉 90 度) → 停筆 → 移動 60 點 ]
          </code>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          {/* Subprogram */}
          <div className="p-3 rounded-xl bg-[#fffaf0] border border-pink-500/40 space-y-1.5">
            <div className="px-2.5 py-1.5 rounded-t-xl scratch-myblock font-extrabold">
              定義 畫正方形
            </div>
            <div className="px-2 py-1 rounded scratch-pen font-bold">下筆</div>
            <div className="p-2 rounded scratch-control space-y-1">
              <div className="font-bold">重複 4 次</div>
              <div className="px-2 py-1 rounded scratch-motion font-bold flex items-center gap-1">
                <span>移動</span>
                <BlockSlot
                  value={subSide}
                  onChange={(e) => setSubSide(Number(e.target.value))}
                  className="bg-white text-slate-900 rounded px-1 py-0.5 font-extrabold"
                >
                  <option value={20}>20</option>
                  <option value={30}>30</option>
                  <option value={60}>60</option>
                </BlockSlot>
                <span>點</span>
              </div>
              <div className="px-2 py-1 rounded scratch-motion font-bold">右轉 90 度</div>
            </div>
            <div className="px-2 py-1 rounded scratch-pen font-bold">停筆</div>
          </div>

          {/* Main Program */}
          <div className="p-3 rounded-xl bg-[#fffaf0] border border-amber-500/40 space-y-1.5">
            <div className="px-2.5 py-1.5 rounded-t-xl scratch-event font-extrabold">
              當 🚩 被點擊（主程式）
            </div>
            <div className="px-2 py-1 rounded scratch-pen font-bold">筆跡全部清除</div>
            <div className="px-2 py-1 rounded scratch-motion font-bold">定位到 x: -140 y: -20</div>
            <div className="p-2 rounded scratch-control space-y-1.5">
              <div className="font-bold flex items-center gap-1">
                <span>重複</span>
                <BlockSlot
                  value={mainCount}
                  onChange={(e) => setMainCount(Number(e.target.value))}
                  className="bg-white text-slate-900 rounded px-1.5 py-0.5 font-extrabold"
                >
                  <option value={4}>4</option>
                  <option value={5}>5</option>
                  <option value={6}>6</option>
                </BlockSlot>
                <span>次</span>
              </div>

              <label className="flex items-center gap-1.5 px-2 py-1.5 rounded scratch-myblock font-extrabold cursor-pointer">
                <input
                  type="checkbox"
                  checked={callSub}
                  onChange={(e) => setCallSub(e.target.checked)}
                  className="w-4 h-4 accent-slate-900"
                />
                <span>呼叫：畫正方形</span>
              </label>

              <div className="px-2 py-1 rounded scratch-motion font-bold flex items-center gap-1">
                <span>移動</span>
                <BlockSlot
                  value={mainStep}
                  onChange={(e) => setMainStep(Number(e.target.value))}
                  className="bg-white text-slate-900 rounded px-1.5 py-0.5 font-extrabold"
                >
                  <option value={15}>15</option>
                  <option value={30}>30</option>
                  <option value={60}>60</option>
                  <option value={120}>120</option>
                </BlockSlot>
                <span>點（間隔位移）</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="md:col-span-5 flex flex-col justify-between p-4 rounded-xl bg-[#fffdf8] border border-[#cfa977]">
        <div>
          <h4 className="text-xs font-extrabold text-[#7c2d12] mb-2">🐱 小貓繪圖舞台（課本 p.139）</h4>
          <svg viewBox="0 0 290 150" className="w-full rounded-lg bg-[#1f4732] border-4 border-[#8b5a2b]">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <rect
                key={`guide-${i}`}
                x={15 + i * 42}
                y={55}
                width={21}
                height={21}
                fill="none"
                stroke="rgba(255,250,240,0.42)"
                strokeDasharray="3 3"
              />
            ))}
            {m03Segments.map((g, idx) => (
              <line
                key={`m03-${m03RunNo}-${idx}`}
                x1={15 + g.x1 * 0.7}
                y1={55 - g.y1 * 0.7}
                x2={15 + g.x2 * 0.7}
                y2={55 - g.y2 * 0.7}
                stroke={mainStep <= subSide ? '#fca5a5' : g.tone === 0 ? '#fde68a' : '#86efac'}
                strokeWidth="2.8"
                strokeLinecap="round"
                className="turtle-line"
                style={{ animationDelay: `${idx * 55}ms` }}
              />
            ))}
          </svg>
          <p className="text-[11px] text-[#7a5638] mt-2">
            虛線框為目標六座平行方陣位置（邊長 30 點、每次向右移動 60 點）。
            {m03RunNo > 0 && mainStep <= subSide && (
              <span className="block text-[#b91c1c] font-bold mt-0.5">
                ⚠️ 目前間隔 {mainStep} 點 ≤ 邊長 {subSide} 點，正方形互相重疊／黏住了！
              </span>
            )}
          </p>
        </div>

        <div className="space-y-2 mt-4">
          <button
            type="button"
            onClick={handleTestDraw}
            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>執行模組化程式</span>
          </button>
          {passed && (
            <button
              type="button"
              onClick={() => onComplete({ score: calcScore(), wrongTags })}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#16a34a] to-[#15803d] text-white font-extrabold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>完成 M03 重構驗收</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// ==================== M04: 儲藏櫃解碼：參數與布林值 ====================
const M04Puzzle: React.FC<{ onComplete: (r: PuzzleCompletionPayload) => void }> = ({
  onComplete,
}) => {
  const { wrongTags, feedback, recordMistake, recordSuccess, calcScore } = useMistakeTracker();
  const [stage, setStage] = useState<1 | 2>(1);

  const items = [
    { id: 'i1', label: '150（正方形邊長點數）', type: 'number' },
    { id: 'i2', label: '"歡迎來到數位偵探社"（對話訊息）', type: 'string' },
    { id: 'i3', label: 'true / false（滑鼠鍵被按下？僅真假兩狀態）', type: 'boolean' },
  ];
  const [selectedItem, setSelectedItem] = useState('i1');
  const [matched, setMatched] = useState<Record<string, boolean>>({});
  const [minMemAns, setMinMemAns] = useState('');

  // Stage 2: Add input parameter & test values
  const [addedParam, setAddedParam] = useState(false);
  const [testedValues, setTestedValues] = useState<number[]>([]);

  const handleBucket = (bucketType: string, itemId = selectedItem) => {
    const cur = items.find((x) => x.id === itemId);
    if (!cur || matched[cur.id]) return;
    if (cur.type === bucketType) {
      const next = { ...matched, [cur.id]: true };
      setMatched(next);
      recordSuccess(`配對正確！${cur.label} 屬於對應資料型態。`);
      const rem = items.find((x) => !next[x.id]);
      if (rem) setSelectedItem(rem.id);
    } else {
      recordMistake(
        '參數資料型態分類',
        '再檢查一下：數值運算用「數字」、文字語句用「字串」、只有 true（真）與 false（假）兩種狀態的是「布林值」！（課本 p.140）'
      );
    }
  };

  const handleStage1Next = () => {
    if (Object.keys(matched).length < 3) {
      recordMistake('未完成型態分類', '請先將上方三個資料全部放入正確型態鎖槽！');
      return;
    }
    if (minMemAns !== 'boolean') {
      recordMistake(
        '布林值最小記憶體特性',
        '課本 p.140 重點：因為「布林值（boolean value）」只有 true 與 false 兩種狀態，電腦只用「最少的記憶體大小」來儲存它！'
      );
      return;
    }
    recordSuccess('儲藏櫃第一層解鎖！進入 Scratch「添加輸入方塊」參數實作台！');
    setStage(2);
  };

  const handleTestParam = (val: number) => {
    if (!addedParam) {
      recordMistake('未添加輸入方塊參數', '請先點擊上方「➕ 添加輸入方塊（數字或文字）：邊長」建立參數！');
      return;
    }
    soundFX.play('click');
    if (!testedValues.includes(val)) {
      const next = [...testedValues, val];
      setTestedValues(next);
      if (next.length >= 2) {
        recordSuccess('成功傳入多種參數值！同一個副程式只要改變傳入參數，就能畫出任意大小的正方形！');
      }
    }
  };

  return (
    <div className="space-y-4 text-xs">
      {feedback && (
        <div
          className={`p-2.5 rounded-xl font-bold border ${
            feedback.type === 'ok'
              ? 'bg-[#dcfce7] border-2 border-[#16a34a] text-[#14532d]'
              : 'bg-[#fee2e2] border-2 border-[#dc2626] text-[#7f1d1d]'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {stage === 1 ? (
        <div className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h4 className="font-extrabold text-[#7c2d12]">① 拖曳待鑑定的參數資料：</h4>
              {items.map((it) => (
                <button
                  key={it.id}
                  type="button"
                  disabled={matched[it.id]}
                  onPointerDown={(e) =>
                    !matched[it.id] &&
                    startPointerDrag(e, {
                      label: it.label,
                      selector: '[data-drop-type]',
                      onStart: () => setSelectedItem(it.id),
                      onDrop: (el) => handleBucket(el.dataset.dropType || '', it.id),
                    })
                  }
                  onClick={() => setSelectedItem(it.id)}
                  className={`w-full text-left p-3 rounded-xl border font-bold cursor-pointer ${
                    matched[it.id]
                      ? 'bg-[#eef7f0] border-emerald-500/40 text-[#166534] opacity-65'
                      : selectedItem === it.id
                      ? 'bg-[#fef3c7] border-[#b45309] text-[#2c1810]'
                      : 'bg-[#fffaf0] border-[#cfa977] text-[#5c3d24]'
                  }`}
                >
                  {matched[it.id] ? '✅ ' : '🔹 '} {it.label}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              <h4 className="font-extrabold text-[#7c2d12]">② 放入對應的參數資料型態槽：</h4>
              {[
                { id: 'number', title: '🔢 數字（Number）', desc: '可進行加減乘除、角度或步數控制' },
                { id: 'string', title: '🔤 字串（String / 文字）', desc: '一串文字訊息或名稱' },
                { id: 'boolean', title: '☯️ 布林值（Boolean）', desc: '六角形判斷條件，僅 true(真) / false(假)' },
              ].map((b) => (
                <button
                  key={b.id}
                  type="button"
                  data-drop-type={b.id}
                  onClick={() => handleBucket(b.id)}
                  className="w-full text-left p-3 rounded-xl bg-[#fffaf0] hover:bg-[#f5e6c8] border border-[#b88b58] cursor-pointer"
                >
                  <div className="font-extrabold text-[#2c1810]">{b.title}</div>
                  <div className="text-[11px] text-[#7a5638]">{b.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#fffaf0] border border-amber-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="font-extrabold text-[#92400e]">🔑 關鍵考點解碼：</span>
              <span className="text-[#3b2314] ml-1">
                哪一種資料型態只有兩種狀態，因此電腦只用<strong>最少的記憶體大小</strong>來儲存？
              </span>
            </div>
            <BlockSlot
              value={minMemAns}
              onChange={(e) => setMinMemAns(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-[#fffdf8] border border-amber-400 text-[#2c1810] font-bold"
            >
              <option value="">-- 請選擇 --</option>
              <option value="number">數字 (Number)</option>
              <option value="string">字串 (String)</option>
              <option value="boolean">布林值 (Boolean)</option>
            </BlockSlot>
          </div>

          <button
            type="button"
            onClick={handleStage1Next}
            className="w-full py-2.5 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white font-extrabold text-sm cursor-pointer"
          >
            驗證第一階段並進入「添加輸入方塊」組裝台 ➔
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-[#fffaf0] border border-pink-500/40 space-y-3">
            <h4 className="font-extrabold text-pink-300">🛠️ Scratch「建立一個積木」視窗模擬（課本 p.148）</h4>
            <div className="p-3 rounded-xl scratch-myblock font-extrabold text-sm flex items-center gap-2">
              <span>定義 畫正方形</span>
              {addedParam ? (
                <span className="px-2.5 py-0.5 rounded-full bg-pink-800 border border-white text-xs">
                  邊長
                </span>
              ) : (
                <span className="text-xs opacity-75">（尚未加入參數）</span>
              )}
            </div>

            <button
              type="button"
              disabled={addedParam}
              onClick={() => {
                soundFX.play('confirm');
                setAddedParam(true);
              }}
              className="w-full py-2 px-3 rounded-lg bg-pink-600 hover:bg-pink-500 disabled:opacity-50 text-white font-extrabold cursor-pointer"
            >
              {addedParam ? '✅ 已添加輸入方塊（邊長）並嵌入「移動 (邊長) 點」' : '➕ 點此【添加輸入方塊（數字或文字）】：命名為「邊長」'}
            </button>

            <div className="space-y-1.5 pt-2 border-t border-[#dec39b]">
              <div className="text-[#5c3d24] font-bold">點選以下至少 2 組不同參數呼叫測試：</div>
              <div className="flex gap-2">
                {[40, 80, 120].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => handleTestParam(v)}
                    className={`flex-1 py-2 rounded-lg font-extrabold border cursor-pointer ${
                      testedValues.includes(v)
                        ? 'scratch-myblock border-white'
                        : 'bg-[#efe0c2] border-[#b88b58] text-[#3b2314] hover:border-pink-400'
                    }`}
                  >
                    畫正方形 ({v})
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#fffdf8] border border-[#cfa977] flex flex-col justify-between">
            <div>
              <h4 className="font-extrabold text-[#7c2d12] mb-2">📐 參數傳入執行結果</h4>
              <svg viewBox="0 0 220 160" className="w-full rounded-lg bg-[#1f4732] border-4 border-[#8b5a2b]">
                {testedValues.map((v, i) => (
                  <rect
                    key={v}
                    x={35}
                    y={20}
                    width={v}
                    height={v}
                    fill="none"
                    stroke={['#38bdf8', '#f472b6', '#fbbf24'][i % 3]}
                    strokeWidth="3"
                  />
                ))}
              </svg>
            </div>

            {testedValues.length >= 2 && (
              <button
                type="button"
                onClick={() => onComplete({ score: calcScore(), wrongTags })}
                className="w-full mt-3 py-2.5 rounded-xl bg-gradient-to-r from-[#16a34a] to-[#15803d] text-white font-extrabold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>儲藏櫃完全解碼！完成 M04</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// ==================== M05: 擴張迷宮：帶參數副程式簡化 ====================
const M05Puzzle: React.FC<{ onComplete: (r: PuzzleCompletionPayload) => void }> = ({
  onComplete,
}) => {
  const { wrongTags, feedback, recordMistake, recordSuccess, calcScore } = useMistakeTracker();
  const [moveInside, setMoveInside] = useState<'fixed50' | 'paramSide' | ''>('');
  const [args, setArgs] = useState<[number, number, number, number]>([50, 50, 50, 50]);
  const [bestMethodAns, setBestMethodAns] = useState('');
  const [unlocked, setUnlocked] = useState(false);

  const handleVerify = () => {
    if (moveInside !== 'paramSide') {
      recordMistake(
        '副程式內部未使用參數積木',
        '在「定義 畫正方形(邊長)」內，移動積木必須嵌入粉紅圓塊「移動 (邊長) 點」，不能寫死固定數字 50！（課本 p.149）',
        moveInside === 'fixed50' ? '主程式傳進來 4 個不同的邊長，畫布上卻只有 4 個疊在一起的同樣大小正方形。' : '副程式裡的移動積木還空著，小貓沒有畫出任何線。'
      );
      return;
    }
    const target = [50, 100, 150, 200];
    if (args.some((v, idx) => v !== target[idx])) {
      recordMistake(
        '擴張正方形傳入參數順序',
        '課本《畫逐漸擴大的正方形》應依序傳入邊長 50、100、150、200 點！（課本 p.151）',
        `你的程式依序畫出邊長 ${args.join('、')} 的正方形，和虛線目標不一樣。`
      );
      return;
    }
    if (bestMethodAns !== 'm3') {
      recordMistake(
        '三種模組化方法比較',
        '比較課本 p.150–151 三種方法：方法二建了 4 個重複副程式太占空間；方法三「利用副程式的參數」只需 1 個副程式即可畫任意大小正方形！'
      );
      return;
    }
    setUnlocked(true);
    recordSuccess('擴張圖騰門鎖開啟！4 個臃腫副程式已成功壓縮為 1 個高彈性參數副程式！');
  };

  return (
    <div className="grid md:grid-cols-12 gap-4 text-xs">
      <div className="md:col-span-7 space-y-3">
        {feedback && (
          <div
            className={`p-2.5 rounded-xl font-bold border ${
              feedback.type === 'ok'
                ? 'bg-[#dcfce7] border-2 border-[#16a34a] text-[#14532d]'
                : 'bg-[#fee2e2] border-2 border-[#dc2626] text-[#7f1d1d]'
            }`}
          >
            {feedback.text}
          </div>
        )}

        <div className="p-3 rounded-xl bg-[#fee2e2]/70 border border-rose-500/30 text-[11px] text-[#7f1d1d]">
          ❌ <strong>阿顯原本的寫法（課本方法二）</strong>：建立了「正方形50」、「正方形100」、「正方形150」、「正方形200」四個幾乎重複的副程式，共 28 塊積木！
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div className="p-3 rounded-xl bg-[#fffaf0] border border-pink-500/40 space-y-1.5">
            <div className="px-2.5 py-1.5 rounded-t-xl scratch-myblock font-extrabold">
              定義 畫正方形 ( 邊長 )
            </div>
            <div className="px-2 py-1 rounded scratch-pen font-bold">下筆</div>
            <div className="p-2 rounded scratch-control space-y-1.5">
              <div className="font-bold">重複 4 次</div>
              <div className="px-2 py-1 rounded scratch-motion font-bold">
                <BlockSlot
                  value={moveInside}
                  onChange={(e) => setMoveInside(e.target.value as typeof moveInside)}
                  className="w-full bg-white text-slate-900 rounded px-1.5 py-0.5 font-extrabold"
                >
                  <option value="">-- 選擇移動積木寫法 --</option>
                  <option value="fixed50">移動 ( 50 ) 點</option>
                  <option value="paramSide">移動 ( 邊長 ) 點</option>
                </BlockSlot>
              </div>
              <div className="px-2 py-1 rounded scratch-motion font-bold">右轉 90 度</div>
              <div className="px-2 py-1 rounded scratch-control font-bold">等待 0.2 秒</div>
            </div>
            <div className="px-2 py-1 rounded scratch-pen font-bold">停筆</div>
          </div>

          <div className="p-3 rounded-xl bg-[#fffaf0] border border-amber-500/40 space-y-1.5">
            <div className="px-2.5 py-1.5 rounded-t-xl scratch-event font-extrabold">
              當 🚩 被點擊（主程式）
            </div>
            <div className="px-2 py-1 rounded scratch-motion font-bold">定位到 x: -120 y: 80</div>
            <div className="px-2 py-1 rounded scratch-pen font-bold">筆跡全部清除</div>
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="px-2.5 py-1 rounded scratch-myblock font-extrabold flex items-center justify-between"
              >
                <span>畫正方形</span>
                <BlockSlot
                  value={args[idx]}
                  onChange={(e) => {
                    const next = [...args] as [number, number, number, number];
                    next[idx] = Number(e.target.value);
                    setArgs(next);
                  }}
                  className="bg-white text-slate-900 rounded px-1.5 py-0.5 font-extrabold"
                >
                  {[50, 100, 150, 200].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </BlockSlot>
              </div>
            ))}
          </div>
        </div>

        <div className="p-3 rounded-xl bg-[#fffaf0] border border-[#cfa977] space-y-1.5">
          <div className="font-extrabold text-[#7c2d12]">🤔 課本 p.150–151 總結比較：哪一種模組化方式最精簡且易於維護擴充？</div>
          <BlockSlot
            value={bestMethodAns}
            onChange={(e) => setBestMethodAns(e.target.value)}
            className="w-full px-3 py-1.5 rounded-lg bg-[#fffdf8] border border-[#b88b58] text-[#2c1810] font-bold"
          >
            <option value="">-- 請選擇最佳設計方案 --</option>
            <option value="m1">方法一：不使用副程式，全部塞在雙層巢狀迴圈裡</option>
            <option value="m2">方法二：建立 4 個無參數副程式（正方形50～正方形200）</option>
            <option value="m3">方法三：建立 1 個帶參數「畫正方形(邊長)」副程式並傳入不同數值</option>
          </BlockSlot>
        </div>
      </div>

      <div className="md:col-span-5 flex flex-col justify-between p-4 rounded-xl bg-[#fffdf8] border border-[#cfa977]">
        <div>
          <h4 className="font-extrabold text-[#7c2d12] mb-2">🔓 擴張正方形圖騰鎖預覽</h4>
          <svg viewBox="0 0 240 200" className="w-full rounded-lg bg-[#1f4732] border-4 border-[#8b5a2b]">
            {[50, 100, 150, 200].map((s) => (
              <rect
                key={`target-${s}`}
                x={30}
                y={15}
                width={s * 0.8}
                height={s * 0.8}
                fill="none"
                stroke="rgba(255,250,240,0.40)"
                strokeDasharray="3 3"
              />
            ))}
            {(moveInside === 'paramSide' ? args : moveInside === 'fixed50' ? [50, 50, 50, 50] : []).map(
              (s, idx) => (
                <rect
                  key={`draw-${idx}-${s}`}
                  x={30}
                  y={15}
                  width={s * 0.8}
                  height={s * 0.8}
                  fill="none"
                  stroke="#fde68a"
                  strokeWidth="2.5"
                  className="chalk-draw-anim"
                  style={{ animationDelay: `${idx * 150}ms` }}
                />
              )
            )}
          </svg>
        </div>

        <div className="space-y-2 mt-3">
          <button
            type="button"
            onClick={handleVerify}
            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold cursor-pointer"
          >
            ▶ 執行擴張圖騰解鎖
          </button>
          {unlocked && (
            <button
              type="button"
              onClick={() => onComplete({ score: calcScore(), wrongTags })}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#16a34a] to-[#15803d] text-white font-extrabold text-sm cursor-pointer"
            >
              ✅ 完成 M05 任務結算
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// ==================== M06: 生態園清道夫：小鳥吃蟲 ====================
const M06Puzzle: React.FC<{ onComplete: (r: PuzzleCompletionPayload) => void }> = ({
  onComplete,
}) => {
  const { wrongTags, feedback, recordMistake, recordSuccess, calcScore } = useMistakeTracker();
  const [hideMaster, setHideMaster] = useState<'隱藏' | '顯示'>('顯示');
  const [initCount, setInitCount] = useState(5);
  const [logicOp, setLogicOp] = useState<'且' | '或'>('或');
  const [touchTarget, setTouchTarget] = useState<'birdRole' | 'beakColor' | ''>('');
  const [respawnOrder, setRespawnOrder] = useState<'spawnThenDelete' | 'deleteOnly' | ''>('');
  const [simReady, setSimReady] = useState(false);
  const [eatenCount, setEatenCount] = useState(0);
  const [bugs, setBugs] = useState([
    { id: 1, x: 24, y: 38 },
    { id: 2, x: 58, y: 65 },
    { id: 3, x: 76, y: 30 },
  ]);
  const [birdPos, setBirdPos] = useState({ x: 50, y: 50 });
  const [isPecking, setIsPecking] = useState(false);

  const handleAssemble = () => {
    if (hideMaster !== '隱藏') {
      recordMistake('蟲本尊未隱藏', '記得上學期分身觀念：綠旗點擊時蟲「本尊」必須先「隱藏」，才不會有一隻吃不掉的本尊留在畫面上！（課本 p.156）', `試跑結果：畫面上出現 ${initCount + 1} 隻蟲，其中 1 隻怎麼點都吃不掉。`);
      return;
    }
    if (initCount !== 10) {
      recordMistake('產生蟲初始次數', '課本規範綠旗點擊時要重複「10」次呼叫「產生蟲」，製造十隻蟲分身！（課本 p.156）', `試跑結果：畫面上只有 ${initCount} 隻蟲，任務需要 10 隻。`);
      return;
    }
    if (logicOp !== '且' || touchTarget !== 'beakColor') {
      recordMistake(
        '鳥嘴顏色碰撞條件',
        '關鍵技巧（課本 p.157）：因為「小鳥嘴巴」不是獨立角色，必須同時滿足「滑鼠鍵被按下？」【且】「碰到顏色 [小鳥嘴巴橘黃色]？」才算吃到蟲！',
        !touchTarget
          ? '碰撞條件還空著，小鳥碰到蟲也沒有反應。'
          : logicOp === '或'
          ? '試跑結果：滑鼠隨便按一下，全部的蟲就同時消失，根本沒碰到嘴巴。'
          : '試跑結果：小鳥用尾巴碰到蟲也算吃到，太奇怪了。'
      );
      return;
    }
    if (respawnOrder !== 'spawnThenDelete') {
      recordMistake(
        '補生新蟲與刪除分身積木',
        '蟲被吃掉後要「呼叫 產生蟲 補生一隻新蟲」並執行「分身刪除」！（課本 p.157）',
        respawnOrder === 'deleteOnly' ? '試跑結果：吃了 10 隻之後，草地上一隻蟲都不剩。' : '被吃掉後的動作還空著，蟲碰到嘴巴也不會消失。'
      );
      return;
    }
    setSimReady(true);
    recordSuccess('積木組裝完全正確！現在請在右側生態園點擊 3 隻蟲實測「小鳥彎腰鳥嘴吃蟲＋自動補生」吧！');
  };

  const handleEatBug = (id: number) => {
    soundFX.play('confirm');
    setEatenCount((c) => c + 1);
    setBugs((prev) =>
      prev.map((b) =>
        b.id === id
          ? {
              id: Date.now(),
              x: 15 + Math.floor(Math.random() * 70),
              y: 25 + Math.floor(Math.random() * 55),
            }
          : b
      )
    );
  };

  return (
    <div className="grid md:grid-cols-12 gap-4 text-xs">
      <div className="md:col-span-7 space-y-2.5">
        {feedback && (
          <div
            className={`p-2.5 rounded-xl font-bold border ${
              feedback.type === 'ok'
                ? 'bg-[#dcfce7] border-2 border-[#16a34a] text-[#14532d]'
                : 'bg-[#fee2e2] border-2 border-[#dc2626] text-[#7f1d1d]'
            }`}
          >
            {feedback.text}
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-2.5">
          <div className="p-3 rounded-xl bg-[#fffaf0] border border-pink-500/40 space-y-1.5">
            <div className="px-2 py-1 rounded scratch-myblock font-extrabold">定義 產生蟲</div>
            <div className="px-2 py-1 rounded scratch-motion font-bold">定位到 隨機 位置</div>
            <div className="px-2 py-1 rounded scratch-control font-bold">建立 自己 的分身</div>

            <div className="mt-2 pt-2 border-t border-[#dec39b] space-y-1">
              <div className="px-2 py-1 rounded scratch-event font-extrabold">當 🚩 被點擊（蟲本尊）</div>
              <div className="px-2 py-1 rounded scratch-looks font-bold flex items-center gap-1">
                <span>本尊狀態：</span>
                <BlockSlot
                  value={hideMaster}
                  onChange={(e) => setHideMaster(e.target.value as '隱藏' | '顯示')}
                  className="bg-white text-slate-900 rounded px-1 font-extrabold"
                >
                  <option value="顯示">顯示</option>
                  <option value="隱藏">隱藏</option>
                </BlockSlot>
              </div>
              <div className="px-2 py-1 rounded scratch-control font-bold flex items-center gap-1">
                <span>重複</span>
                <BlockSlot
                  value={initCount}
                  onChange={(e) => setInitCount(Number(e.target.value))}
                  className="bg-white text-slate-900 rounded px-1 font-extrabold"
                >
                  <option value={1}>1</option>
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                </BlockSlot>
                <span>次 ➔ 呼叫【產生蟲】</span>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#fffaf0] border border-amber-500/40 space-y-1.5">
            <div className="px-2 py-1 rounded scratch-control font-extrabold">當分身產生（蟲分身碰撞判定）</div>
            <div className="p-2 rounded scratch-control space-y-1.5">
              <div className="font-bold">重複無限次 ➔ 如果：</div>
              <div className="p-1.5 rounded scratch-operator space-y-1">
                <div className="px-1.5 py-0.5 rounded scratch-sensing font-bold">滑鼠鍵被按下？</div>
                <BlockSlot
                  value={logicOp}
                  onChange={(e) => setLogicOp(e.target.value as '且' | '或')}
                  className="bg-white text-slate-900 rounded px-2 py-0.5 font-extrabold"
                >
                  <option value="或">或 (OR)</option>
                  <option value="且">且 (AND)</option>
                </BlockSlot>
                <BlockSlot
                  value={touchTarget}
                  onChange={(e) => setTouchTarget(e.target.value as typeof touchTarget)}
                  className="w-full bg-white text-slate-900 rounded px-1.5 py-0.5 font-extrabold"
                >
                  <option value="">-- 選擇碰撞條件 --</option>
                  <option value="birdRole">碰到 [小鳥整個身體] ？</option>
                  <option value="beakColor">碰到顏色 [🟧 小鳥嘴巴橘色] ？</option>
                </BlockSlot>
              </div>
              <div className="font-bold">那麼：</div>
              <BlockSlot
                value={respawnOrder}
                onChange={(e) => setRespawnOrder(e.target.value as typeof respawnOrder)}
                className="w-full bg-white text-slate-900 rounded px-1.5 py-1 font-extrabold"
              >
                <option value="">-- 選擇被吃掉後的動作 --</option>
                <option value="deleteOnly">只執行「分身刪除」</option>
                <option value="spawnThenDelete">呼叫「產生蟲」補生 ➔ 執行「分身刪除」</option>
              </BlockSlot>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleAssemble}
          className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold cursor-pointer"
        >
          ⚡ 編譯《小鳥吃蟲》模組化程式
        </button>
      </div>

      <div className="md:col-span-5 p-4 rounded-xl bg-gradient-to-b from-[#f0fdf4] to-[#e6f4ea] border border-emerald-500/40 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-extrabold text-[#166534]">🌿 生態園互動實測舞台</h4>
            <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-[#14532d] font-bold">
              已捕食：{eatenCount} / 3 隻
            </span>
          </div>

          <div
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
              const y = Math.max(15, Math.min(88, ((e.clientY - rect.top) / rect.height) * 100));
              setBirdPos({ x, y });
            }}
            onMouseDown={() => setIsPecking(true)}
            onMouseUp={() => setIsPecking(false)}
            onMouseLeave={() => setIsPecking(false)}
            className="relative h-48 rounded-xl border-4 border-[#8b5a2b] overflow-hidden select-none shadow-inner"
            style={{
              background:
                'radial-gradient(circle at 25% 20%, #40916c 0%, #2d6a4f 58%, #1b4332 100%)',
            }}
          >
            {/* Layered Pixel-Inspired SVG Eco-Garden Backdrop (grass tufts, wildflowers, mini pond & wood fence) */}
            <svg
              viewBox="0 0 360 190"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none opacity-85"
              aria-hidden="true"
            >
              {/* Soft sunlit meadow patches */}
              <ellipse cx="95" cy="115" rx="75" ry="38" fill="#52b788" opacity="0.28" />
              <ellipse cx="265" cy="95" rx="68" ry="34" fill="#74c69d" opacity="0.22" />
              {/* Mini shimmering eco-pond at bottom-left */}
              <ellipse cx="48" cy="158" rx="34" ry="18" fill="#38bdf8" opacity="0.55" stroke="#bae6fd" strokeWidth="2" />
              <line x1="34" y1="154" x2="54" y2="154" stroke="#e0f2fe" strokeWidth="2" strokeLinecap="round" />
              <line x1="46" y1="162" x2="62" y2="162" stroke="#e0f2fe" strokeWidth="1.5" strokeLinecap="round" />
              {/* Wooden garden fence top rail */}
              <rect x="0" y="0" width="360" height="8" fill="#6b3e26" opacity="0.65" />
              {[24, 72, 120, 168, 216, 264, 312].map((fx) => (
                <rect key={fx} x={fx} y="0" width="8" height="14" rx="2" fill="#8b5a2b" opacity="0.8" />
              ))}
              {/* Grass tufts & tiny wildflowers */}
              {[
                { x: 40, y: 68, f: '#fef08a' },
                { x: 145, y: 148, f: '#fbcfe8' },
                { x: 215, y: 58, f: '#fef08a' },
                { x: 305, y: 132, f: '#fde68a' },
                { x: 112, y: 88, f: '#ffffff' },
              ].map((g, i) => (
                <g key={i} transform={`translate(${g.x}, ${g.y})`}>
                  <path d="M0 10 L3 2 L6 10 M5 10 L9 4 L12 10" stroke="#95d5b2" strokeWidth="2" fill="none" strokeLinecap="round" />
                  <circle cx="6" cy="2" r="2.6" fill={g.f} />
                </g>
              ))}
            </svg>

            {!simReady ? (
              <div className="inset-0 absolute flex items-center justify-center p-4 text-center text-[#fef9c3] font-bold leading-relaxed bg-[#1b4332]/45 backdrop-blur-[1px]">
                請先完成左側積木組裝並點擊「編譯程式」，即可啟動小鳥彎腰捕蟲模擬！
              </div>
            ) : (
              <>
                <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-[#1b4332]/75 border border-[#95d5b2]/40 text-[11px] text-[#fef9c3] font-bold pointer-events-none z-10">
                  👆 移動滑鼠讓小鳥跟隨，點擊草地上的蟲分身（彎腰用橘色鳥嘴捕食）！
                </div>
                {bugs.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => handleEatBug(b.id)}
                    style={{ left: `${b.x}%`, top: `${b.y}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 p-1.5 rounded-full bg-lime-400/20 hover:bg-amber-400/35 border border-lime-200/70 transition transform hover:scale-125 active:scale-90 cursor-pointer z-10"
                    title="點擊讓小鳥彎腰用橘色鳥嘴吃蟲！"
                  >
                    {/* Custom SVG Cute Segmented Caterpillar */}
                    <svg width="32" height="20" viewBox="0 0 32 20" className="drop-shadow-sm">
                      <circle cx="7" cy="12" r="4" fill="#84cc16" stroke="#365314" strokeWidth="1.3" />
                      <circle cx="13" cy="10" r="4.5" fill="#a3e635" stroke="#365314" strokeWidth="1.3" />
                      <circle cx="19" cy="11.5" r="4.5" fill="#84cc16" stroke="#365314" strokeWidth="1.3" />
                      <circle cx="25" cy="9.5" r="5" fill="#bef264" stroke="#365314" strokeWidth="1.4" />
                      <circle cx="26.8" cy="8.2" r="1.3" fill="#1e293b" />
                      <path d="M26 5 L28 2 M23 5 L22 2" stroke="#365314" strokeWidth="1.3" strokeLinecap="round" />
                    </svg>
                  </button>
                ))}
                {/* Custom SVG Mouse-following Bird Sprite (switches between standing & orange-beak pecking!) */}
                <div
                  style={{ left: `${birdPos.x}%`, top: `${birdPos.y}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none z-20 transition-transform duration-75 ${
                    isPecking ? 'rotate-18 scale-115' : 'rotate-0'
                  }`}
                >
                  <svg width="46" height="42" viewBox="0 0 46 42" className="drop-shadow-md">
                    {/* Legs */}
                    <path d="M18 33 L16 39 M24 33 L25 39" stroke="#d97706" strokeWidth="2.2" strokeLinecap="round" />
                    {/* Tail feathers */}
                    <path d="M10 24 L3 18 L6 27 Z" fill="#0284c7" stroke="#0c4a6e" strokeWidth="1.4" />
                    {/* Plump body */}
                    <ellipse cx="21" cy="24" rx="12" ry="10" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="1.8" />
                    {/* Soft cream belly */}
                    <ellipse cx="23" cy="27" rx="7.5" ry="5.5" fill="#fef9c3" />
                    {/* Wing (spreads when pecking!) */}
                    {isPecking ? (
                      <path d="M13 20 Q6 10 18 14 Q23 17 19 23 Z" fill="#0ea5e9" stroke="#0c4a6e" strokeWidth="1.6" />
                    ) : (
                      <ellipse cx="17" cy="24" rx="6.5" ry="4" fill="#0ea5e9" stroke="#0c4a6e" strokeWidth="1.5" />
                    )}
                    {/* Head */}
                    <circle cx="29" cy="14" r="8" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="1.8" />
                    {/* Eye */}
                    <circle cx="31.5" cy="12.5" r="2.2" fill="#ffffff" />
                    <circle cx="32.2" cy="12.5" r="1.2" fill="#0f172a" />
                    {/* Signature Bright Orange Beak (Scratch Touch-Color Detection Target!) */}
                    {isPecking ? (
                      <>
                        <polygon points="36,12 45,10 37,16" fill="#ff7a00" stroke="#7c2d12" strokeWidth="1.4" />
                        <polygon points="36,16 44,21 35,19" fill="#fb923c" stroke="#7c2d12" strokeWidth="1.4" />
                        <circle cx="42" cy="15" r="4.5" fill="#fdba74" opacity="0.45" />
                      </>
                    ) : (
                      <polygon points="36,13 44,15.5 36,18" fill="#ff7a00" stroke="#7c2d12" strokeWidth="1.4" />
                    )}
                  </svg>
                </div>
                <div className="absolute bottom-2 right-2.5 flex items-center gap-1.5 bg-[#fdf6e7]/95 px-2.5 py-1 rounded-lg border-2 border-[#d9a066] shadow-xs pointer-events-none">
                  <span className="text-xs font-extrabold text-[#3b2314]">
                    {isPecking ? '彎腰捕食中' : '小鳥站立'}
                  </span>
                  <span className="w-3 h-3 rounded-sm bg-[#ff7a00] inline-block border border-[#7c2d12]" />
                  <span className="text-[10px] text-[#78350f] font-bold">鳥嘴判定色</span>
                </div>
              </>
            )}
          </div>
        </div>

        {simReady && eatenCount >= 3 && (
          <button
            type="button"
            onClick={() => onComplete({ score: calcScore(), wrongTags })}
            className="w-full mt-3 py-2.5 rounded-xl bg-gradient-to-r from-[#16a34a] to-[#15803d] text-white font-extrabold text-sm cursor-pointer"
          >
            ✅ 生態園恢復平衡！完成 M06
          </button>
        )}
      </div>
    </div>
  );
};

// ==================== ⭐ S01: 幾何重構大師：反向座標與正 N 邊形 ====================
const S01Puzzle: React.FC<{ onComplete: (r: PuzzleCompletionPayload) => void }> = ({
  onComplete,
}) => {
  const { wrongTags, feedback, recordMistake, recordSuccess, calcScore } = useMistakeTracker();
  const [upStepAxis, setUpStepAxis] = useState<'x60' | 'y60' | ''>('');
  const [leftTurnDir, setLeftTurnDir] = useState<'right90' | 'left90' | ''>('');
  const [polyRepeat, setPolyRepeat] = useState<'fixed4' | 'sidesParam' | ''>('');
  const [polyAngle, setPolyAngle] = useState<'360divSides' | '180divSides' | 'fixed90' | ''>('');
  const [previewSides, setPreviewSides] = useState(6);
  const [s01RunNo, setS01RunNo] = useState(0);
  const [verified, setVerified] = useState(false);

  const simPoly = runPolygonProgram(
    previewSides,
    polyRepeat || 'sidesParam',
    polyAngle || '360divSides'
  );

  const handleCheck = () => {
    setS01RunNo((n) => n + 1);
    const actualSim = runPolygonProgram(previewSides, polyRepeat, polyAngle);
    if (upStepAxis !== 'y60') {
      recordMistake('向上排列座標軸', '課本 p.138 練習：要「向上」依序畫出六個平行正方形，垂直方向是 y 軸，應將「y 改變 60」！（x 軸是左右移動）');
      return;
    }
    if (leftTurnDir !== 'left90') {
      recordMistake('向左擴大正方形轉向', '課本 p.149 練習：當小貓面朝上方（0度）或水平向左擴張時，將「右轉 90 度」改為「左轉 90 度」（或面朝 -90 度）即可讓正方形往左半邊擴張！');
      return;
    }
    if (polyRepeat !== 'sidesParam' || polyAngle !== '360divSides') {
      recordMistake(
        '正多邊形雙參數公式',
        '萬用正多邊形「畫正多邊形(邊數, 邊長)」：必須重複「(邊數)」次，且每次旋轉外角為「360 ÷ 邊數」度！（例如正六邊形轉 360÷6 = 60 度）',
        `小貓用你的公式畫正 ${previewSides} 邊形：${actualSim.summary}。`
      );
      return;
    }
    setVerified(true);
    recordSuccess('幾何重構大師認證通過！試試調整右側滑桿預覽正五邊形、正六邊形與正八邊形！');
  };

  // Compute dashed target regular N-gon SVG points
  const polyPoints = Array.from({ length: previewSides }, (_, i) => {
    const rad = ((i * 360) / previewSides - 90) * (Math.PI / 180);
    const x = 110 + 55 * Math.cos(rad);
    const y = 85 + 55 * Math.sin(rad);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');

  return (
    <div className="grid md:grid-cols-12 gap-4 text-xs">
      <div className="md:col-span-7 space-y-3">
        {feedback && (
          <div
            className={`p-2.5 rounded-xl font-bold border ${
              feedback.type === 'ok'
                ? 'bg-[#dcfce7] border-2 border-[#16a34a] text-[#14532d]'
                : 'bg-[#fee2e2] border-2 border-[#dc2626] text-[#7f1d1d]'
            }`}
          >
            {feedback.text}
          </div>
        )}

        <div className="p-3 rounded-xl bg-[#fffaf0] border border-amber-500/40 space-y-2">
          <div className="font-extrabold text-[#92400e]">⭐ 變體挑戰 1（課本 p.138 & p.149 動腦想一想）</div>
          <div>
            <label className="block text-[#5c3d24] mb-1">
              ① 若要改為「向上」依序畫出六個平行正方形，每次畫完一個後應如何位移？
            </label>
            <BlockSlot
              value={upStepAxis}
              onChange={(e) => setUpStepAxis(e.target.value as typeof upStepAxis)}
              className="w-full px-2.5 py-1.5 rounded bg-[#fffdf8] border border-[#cfa977] text-[#2c1810] font-bold"
            >
              <option value="">-- 請選擇位移積木 --</option>
              <option value="x60">x 改變 60</option>
              <option value="y60">y 改變 60</option>
            </BlockSlot>
          </div>
          <div>
            <label className="block text-[#5c3d24] mb-1">
              ② 當小貓面朝 0 度（上方）出發，若要「向左側」畫出四個逐漸擴大的正方形，轉彎積木應改為？
            </label>
            <BlockSlot
              value={leftTurnDir}
              onChange={(e) => setLeftTurnDir(e.target.value as typeof leftTurnDir)}
              className="w-full px-2.5 py-1.5 rounded bg-[#fffdf8] border border-[#cfa977] text-[#2c1810] font-bold"
            >
              <option value="">-- 請選擇轉向積木 --</option>
              <option value="right90">維持「右轉 90 度」</option>
              <option value="left90">改為「左轉 90 度」</option>
            </BlockSlot>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-[#fffaf0] border border-pink-500/40 space-y-2">
          <div className="px-2.5 py-1.5 rounded scratch-myblock font-extrabold">
            定義 畫正多邊形 ( 邊數 ) ( 邊長 )
          </div>
          <div className="p-2 rounded scratch-control space-y-1.5">
            <div className="flex items-center gap-2 font-bold">
              <span>重複</span>
              <BlockSlot
                value={polyRepeat}
                onChange={(e) => setPolyRepeat(e.target.value as typeof polyRepeat)}
                className="bg-white text-slate-900 rounded px-2 py-0.5 font-extrabold"
              >
                <option value="">-- 次數 --</option>
                <option value="fixed4">4</option>
                <option value="sidesParam">邊數（參數）</option>
              </BlockSlot>
              <span>次</span>
            </div>
            <div className="px-2 py-1 rounded scratch-motion font-bold">移動 ( 邊長 ) 點</div>
            <div className="px-2 py-1 rounded scratch-motion font-bold flex items-center gap-2">
              <span>右轉</span>
              <BlockSlot
                value={polyAngle}
                onChange={(e) => setPolyAngle(e.target.value as typeof polyAngle)}
                className="bg-white text-slate-900 rounded px-2 py-0.5 font-extrabold"
              >
                <option value="">-- 外角公式 --</option>
                <option value="fixed90">90</option>
                <option value="180divSides">180 / 邊數</option>
                <option value="360divSides">360 / 邊數</option>
              </BlockSlot>
              <span>度</span>
            </div>
          </div>
        </div>
      </div>

      <div className="md:col-span-5 p-4 rounded-xl bg-[#fffdf8] border border-amber-500/40 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-extrabold text-[#92400e]">✨ 萬用正 N 邊形繪圖器</h4>
            <span className="text-[#7c2d12] font-mono">
              邊數 = {previewSides}（轉 {(360 / previewSides).toFixed(0)}°）
            </span>
          </div>
          <svg viewBox="0 0 220 170" className="w-full rounded-lg bg-[#1f4732] border-4 border-[#8b5a2b]">
            {/* 虛線目標正 N 邊形 */}
            <polygon
              points={polyPoints}
              fill="none"
              stroke="rgba(255,250,240,0.4)"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
            {/* 依目前所選公式實際畫出的小貓軌跡 */}
            {(polyRepeat || polyAngle) &&
              simPoly.segments.map((g, idx) => (
                <line
                  key={`s01-${s01RunNo}-${previewSides}-${polyRepeat}-${polyAngle}-${idx}`}
                  x1={g.x1}
                  y1={g.y1}
                  x2={g.x2}
                  y2={g.y2}
                  stroke={simPoly.closed ? '#fbbf24' : '#fca5a5'}
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  className="turtle-line"
                  style={{ animationDelay: `${idx * 90}ms` }}
                />
              ))}
          </svg>
          {(polyRepeat || polyAngle) && (
            <p className={`text-[11px] font-bold mt-1.5 ${simPoly.closed ? 'text-[#15803d]' : 'text-[#b91c1c]'}`}>
              🐢 小貓實測：{simPoly.summary}
            </p>
          )}
          <div className="mt-2">
            <label className="text-[11px] text-[#7a5638] block mb-1">拖動測試傳入不同「邊數」參數 (3～10)：</label>
            <input
              type="range"
              min={3}
              max={10}
              value={previewSides}
              onChange={(e) => setPreviewSides(Number(e.target.value))}
              className="w-full accent-amber-400"
            />
          </div>
        </div>

        <div className="space-y-2 mt-3">
          <button
            type="button"
            onClick={handleCheck}
            className="w-full py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-extrabold cursor-pointer"
          >
            <Sparkles className="w-4 h-4 inline mr-1" />
            驗證進階支線 S01 公式
          </button>
          {verified && (
            <button
              type="button"
              onClick={() => onComplete({ score: calcScore(), wrongTags })}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-extrabold text-sm cursor-pointer"
            >
              ⭐ 領取 S01 支線榮譽加分！
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export const L04PuzzleRouter: React.FC<MissionPuzzleProps> = ({ missionId, onComplete }) => {
  switch (missionId) {
    case 'M01':
      return <M01Puzzle onComplete={onComplete} />;
    case 'M02':
      return <M02Puzzle onComplete={onComplete} />;
    case 'M03':
      return <M03Puzzle onComplete={onComplete} />;
    case 'M04':
      return <M04Puzzle onComplete={onComplete} />;
    case 'M05':
      return <M05Puzzle onComplete={onComplete} />;
    case 'M06':
      return <M06Puzzle onComplete={onComplete} />;
    case 'S01':
      return <S01Puzzle onComplete={onComplete} />;
    default:
      return null;
  }
};
