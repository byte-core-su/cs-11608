import React, { useRef, useState } from 'react';
import { BlockSlot, countEmptySlots } from '../components/BlockKit';
import { soundFX } from '../utils/soundManager';
import { startPointerDrag } from '../utils/pointerDrag';
import {
  AlgoTraceFrame,
  FlowchartStep,
  runInsertionSort,
  runLinearSearch,
  runSelectionSort,
  runTraFlowchart,
  showList,
  traceInsertionSort,
  traceLinearSearch,
  traceSelectionSort,
} from '../utils/programSim';
import { StepTraceViewer } from '../components/StepTraceViewer';
import { MissionPuzzleProps, PuzzleCompletionPayload } from './L04Puzzles';
import { TaiwanRailRouteVisual, TruthCoreBossVisual } from '../components/PuzzleIllustrations';
import { ComboMeterBadge, DramaticSlashBanner } from '../components/GameFeelFX';
import { CheckCircle2, Cpu, Play, Radar, RotateCcw, Smartphone, Sparkles } from 'lucide-react';

function useAlgoTracker() {
  const [mistakes, setMistakes] = useState(0);
  const [wrongTags, setWrongTags] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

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

  const fail = (tag: string, msg: string, seen?: string) => {
    const empty = countEmptySlots();
    if (empty > 0) {
      soundFX.play('error', 0.3);
      setFeedback({ type: 'err', text: `還有 ${empty} 個空格沒有放積木，先補滿再執行。（這次不扣分）` });
      return;
    }
    soundFX.play('error');
    setMistakes((m) => m + 1);
    setWrongTags((p) => (p.includes(tag) ? p : [...p, tag]));
    setFeedback({ type: 'err', text: coach(tag, msg, seen) });
  };
  const ok = (msg: string) => {
    soundFX.play('confirm');
    setFeedback({ type: 'ok', text: msg });
  };
  const calcScore = () => Math.max(60, 100 - mistakes * 8);
  return { mistakes, wrongTags, feedback, fail, ok, calcScore, setFeedback };
}

// Helper: Real Kenney CC0 Playing Card Visual
const CARD_ASSET_BY_NUM: Record<number, string> = {
  1: './assets/kenney/cards/cardSpadesA.png',
  3: './assets/kenney/cards/cardClubs3.png',
  5: './assets/kenney/cards/cardHearts5.png',
  7: './assets/kenney/cards/cardDiamonds7.png',
  8: './assets/kenney/cards/cardClubs8.png',
  9: './assets/kenney/cards/cardSpades9.png',
  10: './assets/kenney/cards/cardHearts10.png',
  12: './assets/kenney/cards/cardDiamondsQ.png',
};

const PlayingCardView: React.FC<{
  num: number;
  faceDown?: boolean;
  highlight?: boolean;
  onClick?: () => void;
  badge?: string;
  /** 給了就能拖曳：放到符合 dropSelector 的目標時呼叫 */
  dropSelector?: string;
  onDropTo?: (el: HTMLElement) => void;
}> = ({ num, faceDown = false, highlight = false, onClick, badge, dropSelector, onDropTo }) => {
  const src = faceDown
    ? './assets/kenney/cards/cardBack_blue2.png'
    : CARD_ASSET_BY_NUM[num] || './assets/kenney/cards/cardSpadesA.png';

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick && !onDropTo}
      onPointerDown={(e) => {
        if (!dropSelector || !onDropTo) return;
        startPointerDrag(e, {
          label: `🃏 ${num}`,
          selector: dropSelector,
          onStart: () => soundFX.play('cardSlide', 0.4),
          onDrop: onDropTo,
        });
      }}
      className={`balatro-card group flex flex-col items-center ${onDropTo ? 'drag-card' : ''} ${
        onClick || onDropTo ? 'cursor-pointer' : 'cursor-default'
      }`}
    >
      <div
        className={`relative w-16 h-22 sm:w-18 sm:h-24 rounded-lg overflow-hidden shadow-lg border-2 ${
          highlight
            ? 'border-amber-300 ring-2 ring-amber-400/50'
            : 'border-[#b88b58] group-hover:border-[#b45309]'
        } bg-white`}
      >
        <img src={src} draggable={false} alt={`撲克牌 ${num}`} className="w-full h-full object-contain pixelated" />
        {onDropTo && !faceDown && (
          <span className="absolute top-0.5 left-0.5 px-1 rounded bg-[#d97706]/90 text-white font-black text-[9px] shadow-xs">
            ✋拖
          </span>
        )}
        {!faceDown && (
          <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-[#4e2c1a] text-[#fffbeb] font-black text-xs border border-[#d9a066]">
            {num}
          </span>
        )}
      </div>
      {badge && (
        <span className="mt-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#f5e3c3] text-[#4a2e16] border border-[#b88b58]">
          {badge}
        </span>
      )}
    </button>
  );
};

// ==================== M13: 校門口遠征：演算法與成本 ====================
const M13Puzzle: React.FC<{ onComplete: (r: PuzzleCompletionPayload) => void }> = ({
  onComplete,
}) => {
  const { wrongTags, feedback, fail, ok, calcScore } = useAlgoTracker();
  const [stage, setStage] = useState<1 | 2>(1);
  const [xianChoice, setXianChoice] = useState('');
  const [xingChoice, setXingChoice] = useState('');

  // Stage 2: TRA Ticket Flowchart
  const [diamondText, setDiamondText] = useState('');
  const [noBranchTarget, setNoBranchTarget] = useState('');
  const [yesStep, setYesStep] = useState('');
  const [flowSteps, setFlowSteps] = useState<FlowchartStep[]>([]);
  const [activeFlowIdx, setActiveFlowIdx] = useState(-1);
  const [done, setDone] = useState(false);

  const playFlowTrace = (steps: FlowchartStep[]) => {
    setFlowSteps(steps);
    setActiveFlowIdx(0);
    steps.forEach((_, idx) => {
      if (idx === 0) return;
      window.setTimeout(() => setActiveFlowIdx(idx), idx * 420);
    });
  };

  const handleStage1 = () => {
    if (xianChoice !== 'tra' || xingChoice !== 'thsr') {
      fail(
        '演算法時間與金錢成本評估',
        '請對照課本 p.185 圖 6-3：阿顯看晚上場次想「節省車資（824元）」應選臺鐵自強號；星兒中午要聚餐看展想「節省時間（1小時34分）」應選高鐵！'
      );
      return;
    }
    ok('交通演算法成本評估正確！接下來修補阿顯的「搭乘臺鐵訂票流程圖」（課本 p.184）！');
    setStage(2);
  };

  const handleStage2 = () => {
    if (diamondText && noBranchTarget && yesStep) {
      const sim = runTraFlowchart(diamondText, noBranchTarget, yesStep);
      playFlowTrace(sim.steps);
    }
    if (diamondText !== 'ticketOk') {
      fail('流程圖菱形決策符號', '流程圖中的「菱形」代表條件判斷，此處應填入「車票訂購成功？」！（課本 p.184 圖 6-2）', '模擬執行時，才剛選完班次就問是否抵達高雄，流程卡住了！');
      return;
    }
    if (noBranchTarget !== 'reselect') {
      fail('車票售完迴圈分支', '若車票訂購失敗（車票售完，否分支），箭頭必須拉回「選擇臺鐵班次」重新選擇，直到完成訂票！（課本 p.184）', '模擬遇到第 1 班售完時，流程直接跳到結束，阿顯沒搭上車！');
      return;
    }
    if (yesStep !== 'pickup') {
      fail('訂票成功後續步驟', '訂票成功（是分支）後，應先「領取車票」再持車票搭車！', '模擬訂票成功後卻把剛買好的票退掉了！');
      return;
    }
    setDone(true);
    ok('臺鐵訂票流程圖模擬通過！先遇售完重選班次，再成功領票搭車，清楚展現演算法有限且明確的步驟！');
  };

  return (
    <div className="space-y-3.5 text-xs">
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
        <div className="space-y-3">
          <TaiwanRailRouteVisual xianChoice={xianChoice} xingChoice={xingChoice} />
          <div className="grid sm:grid-cols-2 gap-3 p-3 rounded-xl bg-[#fffaf0] border border-[#dec39b]">
            <div className="p-3 rounded-lg bg-[#eff6ff] border border-sky-500/40">
              <div className="font-black text-[#1e40af] text-sm">🚆 方案 A：臺鐵（自強號）</div>
              <div className="text-[#5c3d24] mt-1">耗時：4 小時 36 分鐘 ｜ 票價：824 元（省金錢成本）</div>
            </div>
            <div className="p-3 rounded-lg bg-[#fef3c7] border border-amber-500/40">
              <div className="font-black text-[#92400e] text-sm">🚄 方案 B：高鐵（標準車廂）</div>
              <div className="text-[#5c3d24] mt-1">耗時：1 小時 34 分鐘 ｜ 票價：1,490 元（省時間成本）</div>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="p-3 rounded-xl bg-[#fffaf0] border border-[#dec39b] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span>① <strong>阿顯</strong>：晚上才看衛武營音樂劇，時間充裕，希望<strong>節省車資</strong>。</span>
              <BlockSlot
                value={xianChoice}
                onChange={(e) => setXianChoice(e.target.value)}
                className="px-3 py-1.5 rounded bg-[#fffdf8] border border-[#b45309] text-[#2c1810] font-bold"
              >
                <option value="">-- 為阿顯選擇 --</option>
                <option value="tra">臺鐵自強號（轉租機車）</option>
                <option value="thsr">高鐵標準車廂（轉計程車）</option>
              </BlockSlot>
            </div>

            <div className="p-3 rounded-xl bg-[#fffaf0] border border-[#dec39b] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span>② <strong>星兒</strong>：中午要先跟高雄朋友聚餐、下午看展，必須<strong>節省時間</strong>。</span>
              <BlockSlot
                value={xingChoice}
                onChange={(e) => setXingChoice(e.target.value)}
                className="px-3 py-1.5 rounded bg-[#fffdf8] border border-amber-400 text-[#2c1810] font-bold"
              >
                <option value="">-- 為星兒選擇 --</option>
                <option value="tra">臺鐵自強號（轉租機車）</option>
                <option value="thsr">高鐵標準車廂（轉計程車）</option>
              </BlockSlot>
            </div>
          </div>

          <button
            type="button"
            onClick={handleStage1}
            className="w-full py-2.5 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white font-extrabold cursor-pointer"
          >
            下一步：修補臺鐵訂票演算法流程圖 ➔
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="p-4 rounded-xl bg-[#fffaf0] border border-[#b88b58] space-y-2.5">
            <div className="font-extrabold text-[#7c2d12]">📐 搭乘臺鐵流程圖修補（課本 p.184 圖 6-2）：</div>
            <div className="flex flex-col items-center gap-2 text-center">
              {(() => {
                const curNode = activeFlowIdx >= 0 ? flowSteps[activeFlowIdx]?.nodeId : null;
                const hi = (id: FlowchartStep['nodeId']) =>
                  curNode === id ? 'ring-4 ring-amber-400 scale-105 shadow-md transition-all' : 'transition-all';
                return (
                  <>
                    <div className={`px-5 py-1 rounded-full bg-[#efe0c2] border border-[#a87544] font-bold ${hi('start')}`}>
                      {curNode === 'start' ? '🚆 ' : ''}開始
                    </div>
                    <div>⬇</div>
                    <div className={`px-5 py-1.5 rounded bg-[#dbeafe] border border-sky-400 font-bold text-[#1e3a8a] ${hi('select')}`}>
                      {curNode === 'select' ? '🚆 ' : ''}處理矩形：選擇臺鐵班次
                    </div>
                    <div>⬇</div>
                    <div className={`p-2.5 rounded-xl bg-[#fef3c7] border-2 border-amber-400 flex flex-col sm:flex-row items-center gap-2 ${hi('diamond')}`}>
                      <span className="font-extrabold text-[#92400e]">
                        {curNode === 'diamond' ? '⚡ ' : ''}◆ 菱形判斷框：
                      </span>
                      <BlockSlot
                        value={diamondText}
                        onChange={(e) => setDiamondText(e.target.value)}
                        className="px-2.5 py-1 rounded bg-[#fffdf8] border border-amber-300 text-[#2c1810] font-bold"
                      >
                        <option value="">-- 選擇菱形條件 --</option>
                        <option value="ticketOk">車票訂購成功？</option>
                        <option value="arrive">已經抵達高雄？</option>
                      </BlockSlot>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3 w-full max-w-xl mt-1">
                      <div className={`p-2.5 rounded-lg bg-[#fee2e2]/80 border border-rose-500/40 ${hi('no')}`}>
                        <div className="font-bold text-[#991b1b] mb-1">【否（車票售完）】箭頭應拉回哪裡？</div>
                        <BlockSlot
                          value={noBranchTarget}
                          onChange={(e) => setNoBranchTarget(e.target.value)}
                          className="w-full px-2 py-1 rounded bg-[#fffdf8] border border-rose-400 text-[#2c1810] font-bold"
                        >
                          <option value="">-- 選擇箭頭指向 --</option>
                          <option value="end">直接跳到「結束」放棄搭車</option>
                          <option value="reselect">拉回「選擇臺鐵班次」重新選班次</option>
                        </BlockSlot>
                      </div>

                      <div className={`p-2.5 rounded-lg bg-[#e6f4ea] border border-emerald-500/40 ${hi('yes')}`}>
                        <div className="font-bold text-[#166534] mb-1">【是】往下執行的處理步驟：</div>
                        <BlockSlot
                          value={yesStep}
                          onChange={(e) => setYesStep(e.target.value)}
                          className="w-full px-2 py-1 rounded bg-[#fffdf8] border border-emerald-400 text-[#2c1810] font-bold"
                        >
                          <option value="">-- 選擇步驟 --</option>
                          <option value="pickup">領取車票 ➔ 搭車 ➔ 結束</option>
                          <option value="rebook">退票重訂 ➔ 結束</option>
                        </BlockSlot>
                      </div>
                    </div>
                  </>
                );
              })()}
            </div>

            {flowSteps.length > 0 && (
              <div
                data-testid="m13-flow-trace"
                className="mt-2 p-2.5 rounded-xl bg-[#fffdf8] border border-[#d9a066] space-y-1 text-[11px]"
              >
                <div className="font-extrabold text-[#7c2d12]">
                  🚆 流程圖動態模擬軌跡（假設第 1 班售完、第 2 班訂到）：
                </div>
                {flowSteps.slice(0, Math.max(1, activeFlowIdx + 1)).map((st, i) => (
                  <div
                    key={i}
                    className={`font-bold ${
                      st.tone === 'err'
                        ? 'text-[#b91c1c]'
                        : st.tone === 'ok'
                        ? 'text-[#15803d]'
                        : st.tone === 'warn'
                        ? 'text-[#b45309]'
                        : 'text-[#3b2314]'
                    }`}
                  >
                    {st.label}
                  </div>
                ))}
              </div>
            )}
          </div>

          {!done ? (
            <button
              type="button"
              onClick={handleStage2}
              className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-extrabold cursor-pointer"
            >
              ▶ 模擬訂票流程並驗證流程圖邏輯
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onComplete({ score: calcScore(), wrongTags })}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#16a34a] to-[#15803d] text-white font-extrabold text-sm cursor-pointer"
            >
              ✅ 完成 M13 演算法入門任務
            </button>
          )}
        </div>
      )}
    </div>
  );
};

// ==================== M14: 桌遊社（一）：選擇排序法 (雙清單撲克牌) ====================
const M14Puzzle: React.FC<{ onComplete: (r: PuzzleCompletionPayload) => void }> = ({
  onComplete,
}) => {
  const { wrongTags, feedback, fail, ok, calcScore, setFeedback } = useAlgoTracker();
  const [rawList, setRawList] = useState<number[]>([8, 5, 10, 1, 7]);
  const [sortedList, setSortedList] = useState<number[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [combo, setCombo] = useState(0);

  const handlePickCard = (val: number, idx: number) => {
    const minVal = Math.min(...rawList);
    if (val !== minVal) {
      setCombo(0);
      fail(
        '選擇排序法挑最小值',
        `選擇排序法每回合必須從「原始資料」中挑出【最小】的牌！目前原始資料 [${rawList.join(', ')}] 中最小的是 ${minVal}，不是 ${val} 喔！（課本 p.188）`,
        `${val} 不是這回合該出場的牌。逐張比較看看原始資料裡還有誰？`
      );
      return;
    }

    const nextCombo = combo + 1;
    setCombo(nextCombo);
    soundFX.play('cardPlace');
    if (nextCombo >= 2) soundFX.playCombo(nextCombo);
    const nextRaw = rawList.filter((_, i) => i !== idx);
    const nextSorted = [...sortedList, val];
    const roundNo = nextSorted.length;
    setRawList(nextRaw);
    setSortedList(nextSorted);
    setHistory((h) => [
      ...h,
      `第 ${roundNo} 回合：挑最小牌 ${val} ➔ 原始 [${nextRaw.join(', ')}] ｜ 已排序 [${nextSorted.join(', ')}]`,
    ]);

    if (nextRaw.length === 0) {
      ok('🎉 連續 5 回合選擇排序完成！原始資料已全數搬移至已排序資料！');
    } else {
      setFeedback({
        type: 'ok',
        text: `第 ${roundNo} 回合正確！已將最小值 ${val} 加到「已排序資料」尾端並從「原始資料」刪除。`,
      });
    }
  };

  const handleReset = () => {
    soundFX.play('cardShuffle');
    setRawList([8, 5, 10, 1, 7]);
    setSortedList([]);
    setHistory([]);
    setCombo(0);
    setFeedback(null);
  };

  const isDone = rawList.length === 0 && sortedList.length === 5;

  return (
    <div className="space-y-3.5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#fffaf0] px-3 py-2 rounded-lg border border-amber-500/30">
        <span className="font-extrabold text-[#92400e]">
          🃏 雙清單【選擇排序法】操作台（目前進度：第 {Math.min(5, sortedList.length + 1)} / 5 回合）
        </span>
        <div className="flex items-center gap-2">
          <ComboMeterBadge combo={combo} />
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 text-[#5c3d24] hover:text-[#2c1810] px-2 py-0.5 rounded bg-[#efe0c2] cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" /> 重新洗牌
          </button>
        </div>
      </div>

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

      <div className="grid md:grid-cols-2 gap-4">
        {/* Raw List */}
        <div className="p-4 rounded-2xl bg-[#eef7f0] border-2 border-emerald-600/40">
          <div className="font-extrabold text-[#166534] mb-2 flex items-center justify-between">
            <span>📋 清單 1：【原始資料】（把該出場的牌拖到右邊）</span>
            <span className="font-mono text-[#5c3d24]">長度: {rawList.length}</span>
          </div>
          <div className="min-h-[120px] flex flex-wrap items-center gap-3">
            {rawList.length === 0 ? (
              <div className="text-[#7a5638] italic">（原始資料已全部取出清空 <code className="font-mono font-bold">[]</code>）</div>
            ) : (
              rawList.map((num, i) => (
                <PlayingCardView
                  key={`${num}-${i}`}
                  num={num}
                  badge={`第 ${i + 1} 項`}
                  onClick={() => handlePickCard(num, i)}
                  dropSelector="[data-drop-sorted]"
                  onDropTo={() => handlePickCard(num, i)}
                />
              ))
            )}
          </div>
        </div>

        {/* Sorted List */}
        <div data-drop-sorted className="p-4 rounded-2xl bg-[#fffaf0] border-2 border-[#b88b58]">
          <div className="font-extrabold text-[#7c2d12] mb-2 flex items-center justify-between">
            <span>🏆 清單 2：【已排序資料】（每次加在最後一項）</span>
            <span className="font-mono text-[#5c3d24]">長度: {sortedList.length}</span>
          </div>
          <div className="min-h-[120px] flex flex-wrap items-center gap-3">
            {sortedList.length === 0 ? (
              <div className="text-[#8c6b48] italic">（把這回合該搬過來的牌拖到這裡）</div>
            ) : (
              sortedList.map((num, i) => (
                <PlayingCardView key={`s-${num}-${i}`} num={num} highlight badge={`第 ${i + 1} 項`} />
              ))
            )}
          </div>
        </div>
      </div>

      {history.length > 0 && (
        <div className="p-2.5 rounded-xl bg-[#fffdf8] border border-[#dec39b] space-y-1 font-mono text-[11px] text-[#5c3d24]">
          {history.map((line) => (
            <div key={line}>{line}</div>
          ))}
        </div>
      )}

      {isDone && (
        <button
          type="button"
          onClick={() => onComplete({ score: calcScore(), wrongTags })}
          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-extrabold text-sm cursor-pointer"
        >
          <CheckCircle2 className="w-4 h-4 inline mr-1.5" />
          通過麗娜大師考驗！完成 M14 選擇排序法
        </button>
      )}
    </div>
  );
};

// ==================== M15: 桌遊社（二）：插入排序法 (雙清單插入空隙) ====================
const M15Puzzle: React.FC<{ onComplete: (r: PuzzleCompletionPayload) => void }> = ({
  onComplete,
}) => {
  const { wrongTags, feedback, fail, ok, calcScore, setFeedback } = useAlgoTracker();
  const [rawList, setRawList] = useState<number[]>([8, 5, 10, 1, 7]);
  const [sortedList, setSortedList] = useState<number[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [combo, setCombo] = useState(0);

  const currentFirstCard = rawList.length > 0 ? rawList[0] : null;

  const handleInsertAt = (slotIdx: number) => {
    if (currentFirstCard === null) return;

    // Textbook rule (p.192): compare front-to-back in sortedList, insert right before the first item > currentFirstCard; else at end.
    let expectedSlot = sortedList.findIndex((x) => x > currentFirstCard);
    if (expectedSlot === -1) expectedSlot = sortedList.length;

    if (slotIdx !== expectedSlot) {
      setCombo(0);
      fail(
        '插入排序法插入位置',
        `手上的牌是「${currentFirstCard}」！在已排序資料 [${sortedList.join(', ')}] 由前往後比對，應插在${
          expectedSlot < sortedList.length
            ? `第一個大於它的「${sortedList[expectedSlot]}」之前（位置 ${expectedSlot + 1}）`
            : '最後面（因為沒有任何牌比它大）'
        }！（課本 p.192–195）`,
        `插在這裡之後會變成 [${[...sortedList.slice(0, slotIdx), currentFirstCard, ...sortedList.slice(slotIdx)].join(', ')}]，順序不對。`
      );
      return;
    }

    const nextCombo = combo + 1;
    setCombo(nextCombo);
    soundFX.play('cardSlide');
    if (nextCombo >= 2) soundFX.playCombo(nextCombo);
    const nextRaw = rawList.slice(1);
    const nextSorted = [
      ...sortedList.slice(0, slotIdx),
      currentFirstCard,
      ...sortedList.slice(slotIdx),
    ];
    const roundNo = nextSorted.length;
    setRawList(nextRaw);
    setSortedList(nextSorted);
    setHistory((h) => [
      ...h,
      `第 ${roundNo} 回合（取第1項 ${currentFirstCard}）➔ 原始 [${nextRaw.join(', ')}] ｜ 已排序 [${nextSorted.join(', ')}]`,
    ]);

    if (nextRaw.length === 0) {
      ok('🎉 5 回合雙清單插入排序完美推導完成！');
    } else {
      setFeedback({
        type: 'ok',
        text: `第 ${roundNo} 回合正確！已將原始第 1 項「${currentFirstCard}」插入正確順序位置並刪除原始第 1 項！`,
      });
    }
  };

  const isDone = rawList.length === 0 && sortedList.length === 5;

  return (
    <div className="space-y-3.5 text-xs">
      <div className="p-2.5 rounded-lg bg-[#fffaf0] border border-amber-500/30 flex flex-wrap items-center justify-between gap-2">
        <span className="font-extrabold text-[#92400e]">
          🃏 雙清單【插入排序法】：每回合固定取出「原始資料第 1 項」，拖到右側正確的【➕插入點】！
        </span>
        <div className="flex items-center gap-2">
          <ComboMeterBadge combo={combo} />
          <span className="text-[#7c2d12] font-mono">回合 {Math.min(5, sortedList.length + 1)}/5</span>
        </div>
      </div>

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

      <div className="grid md:grid-cols-12 gap-4">
        <div className="md:col-span-5 p-3.5 rounded-2xl bg-[#fffaf0] border border-[#cfa977]">
          <div className="font-extrabold text-[#3b2314] mb-2">
            📦 清單 1：【原始資料】（固定取第 1 項）
          </div>
          <div className="flex flex-wrap items-center gap-2.5 min-h-[115px]">
            {rawList.map((n, idx) => (
              <PlayingCardView
                key={`r-${n}-${idx}`}
                num={n}
                highlight={idx === 0}
                dropSelector={idx === 0 ? '[data-drop-gap]' : undefined}
                onDropTo={idx === 0 ? (el) => handleInsertAt(Number(el.dataset.dropGap)) : undefined}
                badge={idx === 0 ? '👈 本回取出' : `第 ${idx + 1} 項`}
              />
            ))}
            {rawList.length === 0 && (
              <span className="text-[#8c6b48] italic">
                已全部取出 <code className="font-mono font-bold">[]</code>
              </span>
            )}
          </div>
        </div>

        <div className="md:col-span-7 p-3.5 rounded-2xl bg-[#eef7f0] border-2 border-emerald-500/40">
          <div className="font-extrabold text-[#166534] mb-2">
            {currentFirstCard !== null
              ? `✋ 清單 2：【已排序資料】（把「${currentFirstCard}」拖進正確的空隙）`
              : '🎉 清單 2：【已排序資料】（全部 5 張卡牌皆已插入排序完成！）'}
          </div>
          <div className="flex flex-wrap items-center gap-1.5 min-h-[115px]">
            {!isDone && (
              <button
                type="button"
                data-drop-gap={0}
                onClick={() => handleInsertAt(0)}
                className="px-2 py-4 rounded-lg bg-amber-500/20 hover:bg-amber-500 text-[#78350f] hover:text-slate-950 border border-dashed border-amber-400 font-extrabold text-[11px] transition cursor-pointer"
              >
                ➕ 插在最前
              </button>
            )}

            {sortedList.map((num, idx) => (
              <React.Fragment key={`ins-${num}-${idx}`}>
                <PlayingCardView num={num} badge={`第 ${idx + 1} 項`} />
                {!isDone && (
                  <button
                    type="button"
                    data-drop-gap={idx + 1}
                    onClick={() => handleInsertAt(idx + 1)}
                    className="px-2 py-4 rounded-lg bg-amber-500/20 hover:bg-amber-500 text-[#78350f] hover:text-slate-950 border border-dashed border-amber-400 font-extrabold text-[11px] transition cursor-pointer"
                  >
                    ➕ 插此處
                  </button>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {history.length > 0 && (
        <div className="p-2.5 rounded-xl bg-[#fffdf8] border border-[#dec39b] space-y-1 font-mono text-[11px] text-[#5c3d24]">
          {history.map((line) => (
            <div key={line}>{line}</div>
          ))}
        </div>
      )}

      {isDone && (
        <button
          type="button"
          onClick={() => onComplete({ score: calcScore(), wrongTags })}
          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#16a34a] to-[#15803d] text-white font-extrabold text-sm cursor-pointer"
        >
          <CheckCircle2 className="w-4 h-4 inline mr-1.5" />
          完成 M15 插入排序法實戰！
        </button>
      )}
    </div>
  );
};

// ==================== M16: 演算法機房：選擇排序拆解 (Scratch p.198-201) ====================
const M16Puzzle: React.FC<{ onComplete: (r: PuzzleCompletionPayload) => void }> = ({
  onComplete,
}) => {
  const { wrongTags, feedback, fail, ok, calcScore, setFeedback } = useAlgoTracker();
  const [initIdx, setInitIdx] = useState('');
  const [cmpOp, setCmpOp] = useState('');
  const [clearSorted, setClearSorted] = useState('');
  const [moveDeleteOrder, setMoveDeleteOrder] = useState('');
  const [traceFrames, setTraceFrames] = useState<AlgoTraceFrame[]>([]);
  const [verified, setVerified] = useState(false);

  const handleRun = () => {
    if (!initIdx || !cmpOp || !clearSorted || !moveDeleteOrder) {
      setFeedback({ type: 'err', text: '還有空格沒有放積木，程式不能執行。（這次不扣分）' });
      return;
    }
    const cfg = {
      init: Number(initIdx),
      less: cmpOp === 'lt',
      init2: (clearSorted === 'clear' ? 'clear' : 'delRaw') as 'clear' | 'delRaw',
      addFirst: moveDeleteOrder === 'addThenDel',
    };
    const result = runSelectionSort(cfg);
    setTraceFrames(traceSelectionSort(cfg));
    const seen = `程式真的跑了一次，已排序資料變成 ${showList(result.sorted)}，目標是 [1, 5, 7, 8, 10]。`;
    if (initIdx !== '1') {
      fail('Scratch 1-based 變數初值', 'Scratch 清單是從「第 1 項」開始起算！「資料位置」與「最小值位置」一開始都必須設為 1！（課本 p.198）', seen);
      return;
    }
    if (cmpOp !== 'lt') {
      fail('找最小值比較條件', '在「找出最小值位置」中，當 `原始資料的第(資料位置)項 < 原始資料的第(最小值位置)項`（找到更小的數）時，才更新最小值位置！（課本 p.198）', seen);
      return;
    }
    if (clearSorted !== 'clear') {
      fail('執行前清空已排序資料', '課本 p.201 步驟 7 虛線框考點：排序開始前要先「刪除 [已排序資料] 的全部項目」，避免前一次執行的舊資料殘留！', seen);
      return;
    }
    if (moveDeleteOrder !== 'addThenDel') {
      fail(
        '先添加至已排序再刪除原始資料',
        '順序超重要（課本 p.200–201）：必須「先將 原始資料第[最小值位置]項 添加到 已排序資料」，然後才「刪除 原始資料第[最小值位置]項」！如果先刪除，資料就不見了！',
        seen
      );
      return;
    }
    setVerified(true);
    ok('機房編譯成功！Scratch《選擇排序法》輸出：[1, 5, 7, 8, 10]！');
  };

  return (
    <div className="grid md:grid-cols-2 gap-4 text-xs">
      {feedback && (
        <div
          className={`md:col-span-2 p-2.5 rounded-xl font-bold border ${
            feedback.type === 'ok'
              ? 'bg-[#dcfce7] border-2 border-[#16a34a] text-[#14532d]'
              : 'bg-[#fee2e2] border-2 border-[#dc2626] text-[#7f1d1d]'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Subprogram: 找出最小值位置 (p.198) */}
      <div className="p-3.5 rounded-xl bg-[#fffaf0] border border-pink-500/40 space-y-2">
        <div className="px-2.5 py-1.5 rounded-t-xl scratch-myblock font-extrabold">
          定義 找出最小值位置（課本 p.198）
        </div>
        <div className="px-2.5 py-1.5 rounded scratch-variable font-bold flex items-center justify-between">
          <span>變數 [資料位置] 與 [最小值位置] 皆設為：</span>
          <BlockSlot
            value={initIdx}
            onChange={(e) => setInitIdx(e.target.value)}
            className="bg-white text-slate-900 rounded px-2 py-0.5 font-extrabold"
          >
            <option value="">-- 初值 --</option>
            <option value="0">0</option>
            <option value="1">1</option>
          </BlockSlot>
        </div>
        <div className="p-2 rounded scratch-control space-y-1.5">
          <div className="font-bold">重複 ( 清單 [原始資料] 的長度 ) 次</div>
          <div className="p-2 rounded scratch-operator space-y-1">
            <div className="font-bold text-white">如果：</div>
            <BlockSlot
              value={cmpOp}
              onChange={(e) => setCmpOp(e.target.value)}
              className="w-full bg-white text-slate-900 rounded px-1.5 py-1 font-extrabold"
            >
              <option value="">-- 選擇比較條件 --</option>
              <option value="lt">原始資料的第(資料位置)項 ＜ 原始資料的第(最小值位置)項</option>
              <option value="gt">原始資料的第(資料位置)項 ＞ 原始資料的第(最小值位置)項</option>
            </BlockSlot>
            <div className="px-2 py-1 rounded scratch-variable font-bold mt-1">
              那麼：變數 [最小值位置] 設為 ( 資料位置 )
            </div>
          </div>
          <div className="px-2 py-1 rounded scratch-variable font-bold">變數 [資料位置] 改變 1</div>
        </div>
      </div>

      {/* Main Script (p.201) */}
      <div className="p-3.5 rounded-xl bg-[#fffaf0] border border-amber-500/40 flex flex-col justify-between space-y-2">
        <div className="space-y-2">
          <div className="px-2.5 py-1.5 rounded-t-xl scratch-event font-extrabold">
            當角色被點擊（主程式，課本 p.201）
          </div>

          <div className="p-2 rounded border-2 border-dashed border-[#b45309] bg-[#fef3c7]/60">
            <div className="text-[11px] text-[#7c2d12] font-bold mb-1">虛線框初始化積木：</div>
            <BlockSlot
              value={clearSorted}
              onChange={(e) => setClearSorted(e.target.value)}
              className="w-full bg-white text-slate-900 rounded px-2 py-1 font-extrabold"
            >
              <option value="">-- 選擇清單初始化動作 --</option>
              <option value="clear">刪除 [已排序資料] 的全部項目</option>
              <option value="delRaw">刪除 [原始資料] 的全部項目</option>
            </BlockSlot>
          </div>

          <div className="p-2 rounded scratch-control space-y-1.5">
            <div className="font-bold">重複 ( 5 ) 次</div>
            <div className="px-2 py-1 rounded scratch-myblock font-extrabold">找出最小值位置</div>
            <div className="px-2 py-1 rounded scratch-looks font-bold">
              說出「目前從原始資料中找到的最小值是...」
            </div>
            <BlockSlot
              value={moveDeleteOrder}
              onChange={(e) => setMoveDeleteOrder(e.target.value)}
              className="w-full bg-white text-slate-900 rounded px-2 py-1 font-extrabold"
            >
              <option value="">-- 選擇搬移與刪除順序 --</option>
              <option value="delThenAdd">先刪除原始第[最小值位置]項 ➔ 再添加到已排序資料</option>
              <option value="addThenDel">先添加原始第[最小值位置]項到已排序 ➔ 再刪除原始該項</option>
            </BlockSlot>
          </div>
        </div>

        {!verified ? (
          <button
            type="button"
            onClick={handleRun}
            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold cursor-pointer"
          >
            <Play className="w-4 h-4 inline mr-1" />
            啟動機房選擇排序程式
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onComplete({ score: calcScore(), wrongTags })}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#16a34a] to-[#15803d] text-white font-extrabold text-sm cursor-pointer"
          >
            ✅ 完成 M16 機房積木拆解
          </button>
        )}
      </div>

      {traceFrames.length > 0 && (
        <div className="md:col-span-2">
          <StepTraceViewer title="選擇排序變數監視窗" frames={traceFrames} />
        </div>
      )}
    </div>
  );
};

// ==================== M17: 同樂會（一）：循序搜尋法 (p.204-207) ====================
const M17Puzzle: React.FC<{ onComplete: (r: PuzzleCompletionPayload) => void }> = ({
  onComplete,
}) => {
  const { wrongTags, feedback, fail, ok, calcScore, setFeedback } = useAlgoTracker();
  const deck = [8, 5, 10, 1, 7];
  const [phase, setPhase] = useState<1 | 2>(1); // Phase 1: search 10, Phase 2: search 9
  const [flippedCount, setFlippedCount] = useState(0);
  const [done, setDone] = useState(false);

  const target = phase === 1 ? 10 : 9;

  const handleFlipIndex = (idx: number) => {
    if (idx !== flippedCount) {
      fail('循序搜尋依序翻牌', `循序搜尋必須從第 1 張開始「依序逐一」比對！目前輪到翻開第 ${flippedCount + 1} 張牌喔！`);
      return;
    }
    if (phase === 1 && flippedCount >= 3) {
      fail(
        '循序搜尋找到即停',
        '第 3 張牌已經找到目標數字 10 了！循序搜尋一旦找到目標就會「立即停止搜尋」，不必再翻後面的牌！請點擊下方「找到目標停止」按鈕！'
      );
      return;
    }
    soundFX.play('cardPlace');
    const next = flippedCount + 1;
    setFlippedCount(next);
    const val = deck[idx];
    if (val === target) {
      setFeedback({
        type: 'ok',
        text: `第 ${next} 回合翻開「${val}」＝ 目標資料 ${target}！請點擊下方宣告結果！`,
      });
    } else {
      setFeedback({
        type: 'ok',
        text: `第 ${next} 回合翻開「${val}」≠ 目標資料 ${target}，繼續或宣告結果。`,
      });
    }
  };

  const handleDeclareFound = () => {
    if (phase === 1 && flippedCount === 3) {
      ok('第一輪正確！搜尋存在的「10」在第 3 回合找到即刻停止！現在進入第二輪：搜尋不存在的「9」！');
      setPhase(2);
      setFlippedCount(0);
    } else {
      fail('循序搜尋結果判定', phase === 1 ? '還沒翻到目標 10 喔！請從第 1 張依序翻牌比對！' : '牌堆裡並沒有數字 9 喔！');
    }
  };

  const handleDeclareNotFound = () => {
    if (phase === 2 && flippedCount === 5) {
      setDone(true);
      ok('完全正確！搜尋不存在的「9」必須把全部 5 張牌都比對完畢，才能確定「沒有符合的數字」！（課本 p.205–207）');
    } else if (phase === 2 && flippedCount < 5) {
      fail(
        '未比完全部資料不可提早放棄',
        `因為資料「未排序」，在全部 5 張牌翻完之前不能確定後面有沒有 9！請先把剩下第 ${flippedCount + 1}～5 張翻完！`
      );
    } else {
      fail('目標存在卻誤判不存在', '這組牌堆裡有數字 10 喔！請依序翻開第 3 張確認！');
    }
  };

  return (
    <div className="space-y-3.5 text-xs">
      <div className="p-3 rounded-xl bg-[#fffaf0] border border-amber-500/40 flex items-center justify-between">
        <span className="font-extrabold text-[#92400e] text-sm">
          🎁 第 {phase} / 2 輪實測：在未排序紙牌 <code className="font-mono font-bold text-[#92400e]">[8, 5, 10, 1, 7]</code> 搜尋目標數字【{target}】
        </span>
        <span className="text-[#7c2d12] font-mono">已比對次數：{flippedCount} 次</span>
      </div>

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

      <div className="p-4 rounded-2xl bg-[#fffaf0] border border-[#cfa977] flex flex-wrap items-center justify-center gap-4">
        {deck.map((val, idx) => {
          const isOpen = idx < flippedCount;
          return (
            <PlayingCardView
              key={`seq-${phase}-${idx}`}
              num={val}
              faceDown={!isOpen}
              highlight={isOpen && val === target}
              badge={`位置 ${idx + 1}`}
              onClick={!isOpen && !done ? () => handleFlipIndex(idx) : undefined}
            />
          );
        })}
      </div>

      {!done ? (
        <div className="grid sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleDeclareFound}
            className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold cursor-pointer"
          >
            🎯 找到目標【{target}】！立即停止搜尋
          </button>
          <button
            type="button"
            onClick={handleDeclareNotFound}
            className="py-2.5 rounded-xl bg-rose-700 hover:bg-rose-600 text-white font-extrabold cursor-pointer"
          >
            🚫 全部牌已比完：判定「沒有符合的數字」
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => onComplete({ score: calcScore(), wrongTags })}
          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#16a34a] to-[#15803d] text-white font-extrabold text-sm cursor-pointer"
        >
          ✅ 完成 M17 循序搜尋法實測
        </button>
      )}
    </div>
  );
};

// ==================== M18: 同樂會（二）：二元搜尋法 (1-based 13 items find 67) ====================
const TEXTBOOK_13 = [12, 13, 27, 34, 39, 42, 58, 60, 67, 71, 88, 92, 95];

const M18Puzzle: React.FC<{ onComplete: (r: PuzzleCompletionPayload) => void }> = ({
  onComplete,
}) => {
  const { wrongTags, feedback, fail, ok, calcScore } = useAlgoTracker();
  const [checkedSorted, setCheckedSorted] = useState(false);
  const [low, setLow] = useState(1); // 1-based!
  const [high, setHigh] = useState(13); // 1-based!
  const [round, setRound] = useState(1);
  const [logs, setLogs] = useState<string[]>([]);
  const [found, setFound] = useState(false);
  const [combo, setCombo] = useState(0);
  const [showLockSlash, setShowLockSlash] = useState(false);

  const target = 67;

  const handleClickIndex = (idx1Based: number) => {
    if (!checkedSorted) {
      fail('二元搜尋先決條件', '啟動折半雷達前，請先勾選上方前提：「確認資料已完成由小到大排序」！（未排序資料不可使用二元搜尋法，課本 p.208）');
      return;
    }
    if (found) return;

    const expectedMid = Math.floor((low + high) / 2);
    if (idx1Based !== expectedMid) {
      setCombo(0);
      fail(
        '1-based 二分位置無條件捨去計算',
        `計算有誤！目前範圍 [${low}, ${high}]，二分位置 = (${low} + ${high}) ÷ 2 = ${(
          (low + high) /
          2
        ).toFixed(1)}，無條件捨去小數應點擊「位置 ${expectedMid}」！（課本 p.209–211）`
      );
      return;
    }

    const nextCombo = combo + 1;
    setCombo(nextCombo);
    const val = TEXTBOOK_13[idx1Based - 1];
    if (val === target) {
      soundFX.playObjection();
      setShowLockSlash(true);
      setLogs((l) => [
        ...l,
        `第 ${round} 回合：範圍 [${low}..${high}] ➔ 二分位置 ${idx1Based}（數值 ${val} ＝ 67），精準鎖定目標！`,
      ]);
      setFound(true);
      ok('🎯 4 回合折半雷達鎖定成功！13 筆資料只比對 4 次就找到位置 9 的數字 67！');
    } else if (val < target) {
      soundFX.playCombo(nextCombo);
      const nextLow = idx1Based + 1;
      setLogs((l) => [
        ...l,
        `第 ${round} 回合：範圍 [${low}..${high}] ➔ 二分位置 ${idx1Based}（數值 ${val} ＜ 67）➔ 捨棄左半，新範圍 [${nextLow}..${high}]`,
      ]);
      setLow(nextLow);
      setRound((r) => r + 1);
      ok(`位置 ${idx1Based} 的值是 ${val}（小於 67），已自動將範圍縮減為右半部 [${nextLow} ～ ${high}]！請點擊下一回合的二分位置！`);
    } else {
      soundFX.playCombo(nextCombo);
      const nextHigh = idx1Based - 1;
      setLogs((l) => [
        ...l,
        `第 ${round} 回合：範圍 [${low}..${high}] ➔ 二分位置 ${idx1Based}（數值 ${val} ＞ 67）➔ 捨棄右半，新範圍 [${low}..${nextHigh}]`,
      ]);
      setHigh(nextHigh);
      setRound((r) => r + 1);
      ok(`位置 ${idx1Based} 的值是 ${val}（大於 67），已自動將範圍縮減為左半部 [${low} ～ ${nextHigh}]！請點擊下一回合的二分位置！`);
    }
  };

  return (
    <div className={`space-y-3.5 text-xs ${showLockSlash ? 'screen-shake' : ''}`}>
      {showLockSlash && (
        <DramaticSlashBanner
          title="🎯 目標鎖定 67！"
          subtitle="折半雷達 4 次比對精準命中位置 #9！"
          tone="emerald"
          onDone={() => setShowLockSlash(false)}
        />
      )}
      <div className="p-3 rounded-xl bg-[#fffaf0] border border-[#b88b58] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <label className="inline-flex items-center gap-2 font-extrabold text-[#92400e] cursor-pointer">
          <input
            type="checkbox"
            checked={checkedSorted}
            onChange={(e) => {
              soundFX.play('click');
              setCheckedSorted(e.target.checked);
            }}
            className="w-4 h-4 accent-amber-400"
          />
          <span>① 勾選前提：確認數列已完成「由小到大排序」</span>
        </label>
        <div className="flex items-center gap-2 font-mono text-[#7c2d12] font-bold">
          <ComboMeterBadge combo={combo} />
          <span>目標【67】｜範圍 [{low} ～ {high}]</span>
        </div>
      </div>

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

      {/* 13-Cell 1-Based Radar Grid */}
      <div className="p-3.5 rounded-2xl bg-[#fffdf8] border-2 border-[#cfa977]">
        <div className="text-[11px] text-[#5c3d24] mb-2.5 flex items-center gap-1.5">
          <Radar className="w-4 h-4 text-[#b45309]" />
          <span>
            ② 請心算 <code className="text-[#92400e]">二分位置 = ⌊({low} + {high}) ÷ 2⌋</code>（小數無條件捨去），直接點擊下方對應位置格：
          </span>
        </div>

        <div className="grid grid-cols-7 sm:grid-cols-13 gap-1.5">
          {TEXTBOOK_13.map((val, i) => {
            const idx1 = i + 1;
            const inRange = idx1 >= low && idx1 <= high;
            const isTargetFound = found && val === target;
            return (
              <button
                key={idx1}
                type="button"
                disabled={!inRange || found}
                onClick={() => handleClickIndex(idx1)}
                className={`p-2 rounded-xl border text-center transition ${
                  isTargetFound
                    ? 'bg-emerald-600 border-emerald-200 text-white scale-105 shadow-lg'
                    : inRange
                    ? 'bg-[#fff8e7] hover:bg-[#fde68a] border-2 border-[#b45309] text-[#2c1810] cursor-pointer'
                    : 'bg-[#eadbc0]/60 border-[#cbb28c] text-[#9c8265] opacity-35 cursor-not-allowed'
                }`}
              >
                <div className="text-[10px] font-mono text-[#7c2d12]">#{idx1}</div>
                <div className="text-sm font-black mt-0.5">{val}</div>
              </button>
            );
          })}
        </div>
      </div>

      {logs.length > 0 && (
        <div className="p-2.5 rounded-xl bg-[#fffaf0] border border-[#dec39b] font-mono text-[11px] text-[#5c3d24] space-y-1">
          {logs.map((l) => (
            <div key={l}>{l}</div>
          ))}
        </div>
      )}

      {found && (
        <button
          type="button"
          onClick={() => onComplete({ score: calcScore(), wrongTags })}
          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#16a34a] to-[#15803d] text-white font-extrabold text-sm cursor-pointer"
        >
          ✅ 完成 M18 二元搜尋雷達實戰
        </button>
      )}
    </div>
  );
};

// ==================== M19: 搜尋終端機：迴圈條件組裝 (p.219-220) ====================
const M19Puzzle: React.FC<{ onComplete: (r: PuzzleCompletionPayload) => void }> = ({
  onComplete,
}) => {
  const { wrongTags, feedback, fail, ok, calcScore, setFeedback } = useAlgoTracker();
  const [initPos, setInitPos] = useState('');
  const [logicGate, setLogicGate] = useState('');
  const [afterIfCond, setAfterIfCond] = useState('');
  const [traceFrames, setTraceFrames] = useState<AlgoTraceFrame[]>([]);
  const [traceTarget, setTraceTarget] = useState<77 | 99>(77);
  const [compiled, setCompiled] = useState(false);

  const handleCompile = () => {
    if (!initPos || !logicGate || !afterIfCond) {
      setFeedback({ type: 'err', text: '還有空格沒有放積木，程式不能執行。（這次不扣分）' });
      return;
    }
    const cfg = {
      init: Number(initPos),
      gate: logicGate as 'and' | 'or',
      notFoundWhen: afterIfCond as 'gtLen' | 'ltLen',
    };
    const hit = runLinearSearch(cfg, 77, 23);
    const miss = runLinearSearch(cfg, 99, null);
    setTraceFrames(traceLinearSearch(cfg, traceTarget));
    const seen = `程式真的跑了兩次。搜尋排在第 23 項的數字：「${hit.said}」；搜尋不存在的數字：「${miss.said}」。`;
    if (initPos !== '1') {
      fail('搜尋位置初始值', 'Scratch 清單從第 1 項開始比對，故變數「位置」一開始要設為 1！（課本 p.219）', `${seen}而且第一次比對的是「第 0 項」，那是空白資料，多做了一次白工。`);
      return;
    }
    if (logicGate !== 'or') {
      fail(
        '重複直到跳出邏輯運算「或」',
        '關鍵考點（課本 p.219）：「位置 > 原始資料長度（全部找完）」與「詢問的答案 = 第[位置]項（找到目標）」任一情況發生都要跳出迴圈，所以必須使用邏輯【或（OR）】！（若用「且」會無法跳出！）',
        seen
      );
      return;
    }
    if (afterIfCond !== 'gtLen') {
      fail(
        '迴圈外結果判斷條件',
        '課本 p.220 步驟 7：當跳出迴圈時，若 `<位置 > 清單[原始資料]的長度>` 代表從頭到尾都沒找到（位置加到 51），應說出「沒有符合的數字」；否則說出「找到了，位於第 [位置] 個數字」！',
        seen
      );
      return;
    }
    setCompiled(true);
    ok('50 筆資料循序搜尋終端機修復成功！已通過「存在數（位置 23）」與「不存在數（位置 51 > 50）」雙重測試！');
  };

  return (
    <div className="space-y-3 text-xs">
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

      <div className="p-4 rounded-xl bg-[#fffaf0] border border-[#b88b58] space-y-2">
        <div className="px-2.5 py-1.5 rounded-t-xl scratch-event font-extrabold">
          當 🚩 被點擊（50 筆未排序資料循序搜尋，課本 p.219–220）
        </div>
        <div className="px-2.5 py-1 rounded scratch-sensing font-bold">
          詢問「請從 1～100 輸入要搜尋的數字」並等待
        </div>
        <div className="px-2.5 py-1.5 rounded scratch-variable font-bold flex items-center gap-2">
          <span>變數 [位置] 設為</span>
          <BlockSlot
            value={initPos}
            onChange={(e) => setInitPos(e.target.value)}
            className="bg-white text-slate-900 rounded px-2 py-0.5 font-extrabold"
          >
            <option value="">-- 初值 --</option>
            <option value="0">0</option>
            <option value="1">1</option>
          </BlockSlot>
        </div>

        <div className="p-2.5 rounded scratch-control space-y-1.5">
          <div className="font-bold flex flex-wrap items-center gap-1.5">
            <span>重複直到：</span>
            <span className="px-2 py-0.5 rounded scratch-operator">
              (位置 ＞ 清單[原始資料]的長度)
            </span>
            <BlockSlot
              value={logicGate}
              onChange={(e) => setLogicGate(e.target.value)}
              className="bg-white text-slate-900 rounded px-2 py-0.5 font-black"
            >
              <option value="">-- 邏輯 --</option>
              <option value="and">且 (AND)</option>
              <option value="or">或 (OR)</option>
            </BlockSlot>
            <span className="px-2 py-0.5 rounded scratch-operator">
              (詢問的答案 ＝ 原始資料的第[位置]項)
            </span>
          </div>
          <div className="px-2 py-1 rounded scratch-looks font-bold">
            說出 (字串組合 "目前比對的數字是" (原始資料的第[位置]項))
          </div>
          <div className="px-2 py-1 rounded scratch-variable font-bold">變數 [位置] 改變 1</div>
        </div>

        <div className="p-2.5 rounded scratch-control space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 font-bold">
            <span>如果</span>
            <BlockSlot
              value={afterIfCond}
              onChange={(e) => setAfterIfCond(e.target.value)}
              className="bg-white text-slate-900 rounded px-2 py-0.5 font-extrabold"
            >
              <option value="">-- 選擇迴圈後判斷條件 --</option>
              <option value="gtLen">位置 ＞ 清單[原始資料]的長度</option>
              <option value="ltLen">位置 ＜ 清單[原始資料]的長度</option>
            </BlockSlot>
            <span>那麼：</span>
          </div>
          <div className="px-2 py-1 rounded scratch-looks font-bold">說出「沒有符合的數字」</div>
          <div className="font-bold">否則：</div>
          <div className="px-2 py-1 rounded scratch-looks font-bold">
            說出「找到了，位於第 (位置) 個數字」
          </div>
        </div>
      </div>

      {traceFrames.length > 0 && (
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-[11px] font-bold text-[#78350f]">
            <span>🔍 追蹤示範目標：</span>
            {([77, 99] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setTraceTarget(t);
                  if (initPos && logicGate && afterIfCond) {
                    setTraceFrames(
                      traceLinearSearch(
                        {
                          init: Number(initPos),
                          gate: logicGate as 'and' | 'or',
                          notFoundWhen: afterIfCond as 'gtLen' | 'ltLen',
                        },
                        t
                      )
                    );
                  }
                }}
                className={`px-2 py-0.5 rounded-md border cursor-pointer ${
                  traceTarget === t
                    ? 'bg-[#d97706] text-white border-[#92400e]'
                    : 'bg-white text-[#5c3d24] border-[#cfa977]'
                }`}
              >
                {t === 77 ? '找存在的 77' : '找不存在的 99'}
              </button>
            ))}
          </div>
          <StepTraceViewer title="循序搜尋變數監視窗" frames={traceFrames} />
        </div>
      )}

      {!compiled ? (
        <button
          type="button"
          onClick={handleCompile}
          className="w-full py-2.5 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white font-extrabold cursor-pointer"
        >
          修復並執行 50 筆資料搜尋終端機
        </button>
      ) : (
        <button
          type="button"
          onClick={() => onComplete({ score: calcScore(), wrongTags })}
          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#16a34a] to-[#15803d] text-white font-extrabold text-sm cursor-pointer"
        >
          ✅ 完成 M19 搜尋終端機任務
        </button>
      )}
    </div>
  );
};

// ==================== M20: 【期末主線驗收】守護真相核心 (三連戰) ====================
const M20BossPuzzle: React.FC<{ onComplete: (r: PuzzleCompletionPayload) => void }> = ({
  onComplete,
}) => {
  const { wrongTags, feedback, fail, ok, calcScore } = useAlgoTracker();
  const [wave, setWave] = useState<1 | 2 | 3>(1);

  // Wave 1 (L04)
  const [w1Param, setW1Param] = useState('');
  const [w1Bool, setW1Bool] = useState('');

  // Wave 2 (L05)
  const [w2Dis, setW2Dis] = useState('');
  const [w2Defame, setW2Defame] = useState('');
  const [w2Phone, setW2Phone] = useState('');

  // Wave 3 (L06)
  const [w3SortType, setW3SortType] = useState('');
  const [w3BinMid, setW3BinMid] = useState('');
  const [victory, setVictory] = useState(false);
  const [bossSlash, setBossSlash] = useState<{
    title: string;
    subtitle: string;
    tone: 'gold' | 'emerald' | 'crimson' | 'violet';
  } | null>(null);

  const checkWave1 = () => {
    if (w1Param !== 'paramSub' || w1Bool !== 'boolean') {
      fail(
        '期末核心防線一（L04）',
        '防線一提示：① 畫不同邊長圖形最佳解為建立「帶參數的副程式」；② 只有 true/false 兩狀態且占最少記憶體的是「布林值」！'
      );
      return;
    }
    soundFX.playObjection();
    setBossSlash({
      title: '⚡ 第一道防線啟動！',
      subtitle: 'L04 模組化參數護盾展開，迎戰資訊混沌！',
      tone: 'violet',
    });
    ok('🛡️ 第一道防線（L04 模組化防禦罩）啟動成功！迎戰第二波資訊混沌攻擊！');
    setWave(2);
  };

  const checkWave2 = () => {
    if (w2Dis !== 'mal' || w2Defame !== 'defame' || w2Phone.trim() !== '1953') {
      fail(
        '期末核心防線二（L05）',
        '防線二提示：① 符合部分事實但懷有惡意誇大公審屬於「惡意資訊 (mal-information)」；② 私下散布毀損名譽之具體事實觸犯「誹謗罪」；③ 教育部反霸凌專線為「1953」！'
      );
      return;
    }
    soundFX.playObjection();
    setBossSlash({
      title: '🛡️ 第二道防線啟動！',
      subtitle: 'L05 媒體識讀與 1953 護盾抵擋全數攻擊！',
      tone: 'emerald',
    });
    ok('🛡️ 第二道防線（L05 媒體識讀與法規護盾）啟動成功！進入最終演算法核心鎖定！');
    setWave(3);
  };

  const checkWave3 = () => {
    if (w3SortType !== 'selection' || w3BinMid !== '4') {
      fail(
        '期末核心防線三（L06）',
        '防線三提示：① 原始 [9, 3, 12, 5] 第 1 回合就把全域最小的 3 挑進已排序 [3]（原始剩 [9, 12, 5]），這是「選擇排序法」；② 已排序 8 筆資料範圍 [1, 8] 的第 1 次二分位置 = ⌊(1+8)÷2⌋ = ⌊4.5⌋ = 4！'
      );
      return;
    }
    soundFX.playObjection();
    setBossSlash({
      title: '🏆 真相核心全面淨化！',
      subtitle: '11602 首席校園數位偵探・三道演算法防線全數貫通！',
      tone: 'gold',
    });
    setVictory(true);
    ok('🏆 三道防線全數貫通！混沌病毒已徹底清除，恭喜榮獲 11602《首席校園數位偵探》最高榮譽！');
  };

  return (
    <div className={`space-y-3.5 text-xs ${bossSlash ? 'screen-shake' : ''}`}>
      {bossSlash && (
        <DramaticSlashBanner
          title={bossSlash.title}
          subtitle={bossSlash.subtitle}
          tone={bossSlash.tone}
          onDone={() => setBossSlash(null)}
        />
      )}
      {/* Truth Core 3-Shield Boss Visual Arena */}
      <TruthCoreBossVisual wave={wave} victory={victory} />

      {/* Boss Progress Bar */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { w: 1, title: '第一戰：L04 參數防禦罩' },
          { w: 2, title: '第二戰：L05 識讀法規盾' },
          { w: 3, title: '第三戰：L06 演算法核心' },
        ].map((item) => (
          <div
            key={item.w}
            className={`p-2 rounded-xl text-center font-extrabold border ${
              wave === item.w
                ? 'bg-[#fef3c7] border-[#d97706] text-[#2c1810]'
                : wave > item.w || victory
                ? 'bg-[#dcfce7] border-emerald-400 text-[#166534]'
                : 'bg-[#fffaf0] border-[#dec39b] text-[#8c6b48]'
            }`}
          >
            {wave > item.w || victory ? '✅ ' : ''}
            {item.title}
          </div>
        ))}
      </div>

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

      {wave === 1 && (
        <div className="p-4 rounded-2xl bg-[#fffaf0] border border-[#b88b58] space-y-3">
          <div className="font-extrabold text-[#7c2d12] text-sm">⚡ 第一戰：啟動模組化與參數防禦矩陣</div>
          <div>
            <label className="block text-[#3b2314] mb-1">
              1. 防禦罩需要連續繪製邊長 40、80、120、160 的四層能量方框，哪種程式設計最精簡好維護？
            </label>
            <BlockSlot
              value={w1Param}
              onChange={(e) => setW1Param(e.target.value)}
              className="w-full p-2 rounded-lg bg-[#fffdf8] border border-[#b45309] text-[#2c1810] font-bold"
            >
              <option value="">-- 請選擇 --</option>
              <option value="fourSubs">分別建立四個無參數副程式（方框40～方框160）</option>
              <option value="paramSub">建立單一帶參數副程式「畫方框(邊長)」，依序傳入不同邊長</option>
            </BlockSlot>
          </div>
          <div>
            <label className="block text-[#3b2314] mb-1">
              2. 防禦開關參數只有 <code className="font-mono font-bold text-[#92400e]">true</code>（開啟）與 <code className="font-mono font-bold text-[#92400e]">false</code>（關閉）兩種狀態，電腦使用最小記憶體儲存的型態稱為？
            </label>
            <BlockSlot
              value={w1Bool}
              onChange={(e) => setW1Bool(e.target.value)}
              className="w-full p-2 rounded-lg bg-[#fffdf8] border border-[#b45309] text-[#2c1810] font-bold"
            >
              <option value="">-- 請選擇 --</option>
              <option value="string">字串（String）</option>
              <option value="boolean">布林值（Boolean value）</option>
              <option value="float">浮點數（Float）</option>
            </BlockSlot>
          </div>
          <button
            type="button"
            onClick={checkWave1}
            className="w-full py-2.5 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white font-extrabold cursor-pointer"
          >
            啟動第一道防線 ➔
          </button>
        </div>
      )}

      {wave === 2 && (
        <div className="p-4 rounded-2xl bg-[#fffaf0] border border-emerald-500/40 space-y-3">
          <div className="font-extrabold text-[#166534] text-sm">🛡️ 第二戰：攔截資訊失序與網路霸凌攻擊</div>
          <div>
            <label className="block text-[#3b2314] mb-1">
              1. 攻擊者拿「確有其事的小誤會（部分事實）」卻懷著惡意大肆誇大渲染公審傷害他人，屬於哪類資訊失序？
            </label>
            <BlockSlot
              value={w2Dis}
              onChange={(e) => setW2Dis(e.target.value)}
              className="w-full p-2 rounded-lg bg-[#fffdf8] border border-emerald-400 text-[#2c1810] font-bold"
            >
              <option value="">-- 請選擇 --</option>
              <option value="mis">錯誤資訊 (mis-information)</option>
              <option value="dis">不實資訊 (dis-information)</option>
              <option value="mal">惡意資訊 (mal-information)</option>
            </BlockSlot>
          </div>
          <div>
            <label className="block text-[#3b2314] mb-1">
              2. 意圖散布於眾，私下傳訊捏造「某同學偷竊作弊」之具體事實毀損名譽，觸犯刑法何罪？
            </label>
            <BlockSlot
              value={w2Defame}
              onChange={(e) => setW2Defame(e.target.value)}
              className="w-full p-2 rounded-lg bg-[#fffdf8] border border-emerald-400 text-[#2c1810] font-bold"
            >
              <option value="">-- 請選擇 --</option>
              <option value="defame">誹謗罪（刑法第 310 條）</option>
              <option value="none">無罪（因為是私訊）</option>
            </BlockSlot>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#3b2314]">3. 遭遇校園霸凌除截圖存證告知師長外，可撥打教育部 24 小時專線：</span>
            <input
              type="text"
              maxLength={4}
              value={w2Phone}
              onChange={(e) => setW2Phone(e.target.value)}
              placeholder="4碼專線"
              className="w-28 px-3 py-1.5 rounded-lg bg-[#fffdf8] border border-amber-400 text-center font-black text-[#2c1810]"
            />
          </div>
          <button
            type="button"
            onClick={checkWave2}
            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold cursor-pointer"
          >
            啟動第二道防線 ➔
          </button>
        </div>
      )}

      {wave === 3 && (
        <div className="p-4 rounded-2xl bg-[#fffaf0] border border-[#8b5a2b] space-y-3">
          <div className="font-extrabold text-[#6b21a8] text-sm">🎯 最終戰：演算法排序與折半雷達掃除核心病毒</div>
          <div>
            <label className="block text-[#3b2314] mb-1">
              1. 病毒原始數列 <code className="font-mono font-bold text-[#92400e]">[9, 3, 12, 5]</code> 經過第 1 回合後，變為 <code className="font-mono font-bold">原始資料 [9, 12, 5]</code>、<code className="font-mono font-bold">已排序資料 [3]</code>，這是哪種排序法？
            </label>
            <BlockSlot
              value={w3SortType}
              onChange={(e) => setW3SortType(e.target.value)}
              className="w-full p-2 rounded-lg bg-[#fffdf8] border border-[#8b5a2b] text-[#2c1810] font-bold"
            >
              <option value="">-- 請選擇 --</option>
              <option value="selection">選擇排序法</option>
              <option value="insertion">插入排序法</option>
            </BlockSlot>
          </div>
          <div>
            <label className="block text-[#3b2314] mb-1">
              2. 將 8 筆特徵碼排序為 <code className="font-mono font-bold text-[#92400e]">[11, 24, 35, 48, 59, 63, 77, 90]</code>（位置 1～8），以二元搜尋法找 <code className="font-mono font-bold text-[#15803d]">63</code>，第 1 回合的「二分位置」應取第幾項？
            </label>
            <BlockSlot
              value={w3BinMid}
              onChange={(e) => setW3BinMid(e.target.value)}
              className="w-full p-2 rounded-lg bg-[#fffdf8] border border-[#8b5a2b] text-[#2c1810] font-bold"
            >
              <option value="">-- 計算 ⌊(1 + 8) ÷ 2⌋ --</option>
              <option value="4">第 4 項</option>
              <option value="5">第 5 項</option>
            </BlockSlot>
          </div>

          {!victory ? (
            <button
              type="button"
              onClick={checkWave3}
              className="w-full py-2.5 rounded-xl bg-[#8b5a2b] hover:bg-[#6b3e26] text-white font-extrabold cursor-pointer"
            >
              ⚡ 發射演算法光束淨化真相核心！
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onComplete({ score: calcScore(), wrongTags })}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#b45309] via-[#d97706] to-[#16a34a] text-white font-black text-sm shadow-xl cursor-pointer"
            >
              🏆 守護真相核心成功！領取期末總驗收證書（M20）
            </button>
          )}
        </div>
      )}
    </div>
  );
};

// ==================== ⭐ S04: 演算法推理王：排序逆推＆搜尋邊界 (找不存在的 40) ====================
const S04Puzzle: React.FC<{ onComplete: (r: PuzzleCompletionPayload) => void }> = ({
  onComplete,
}) => {
  const { wrongTags, feedback, fail, ok, calcScore } = useAlgoTracker();
  const [stage, setStage] = useState<1 | 2>(1);
  const [snapA, setSnapA] = useState('');
  const [snapB, setSnapB] = useState('');

  // Stage 2: Binary Search for non-existent 40 on TEXTBOOK_13!
  const [low, setLow] = useState(1);
  const [high, setHigh] = useState(13);
  const [exhausted, setExhausted] = useState(false);
  const [done, setDone] = useState(false);
  const [trace, setTrace] = useState<string[]>([]);

  const handleStage1 = () => {
    if (snapA !== 'insertion' || snapB !== 'selection') {
      fail(
        '雙清單排序中間回合逆推',
        '逆推秘訣：快照 A 原始剩後 3 張 `[10, 1, 7]`，已排序 `[5, 8]` 是前 2 張牌排好序（最小值 1 還在原始清單裡！），必為「插入排序法」；快照 B 已排序 `[1, 5]` 已把全體最小的兩張挑出來了，必為「選擇排序法」！'
      );
      return;
    }
    ok('排序逆推全對！進入第二關：在課本 13 筆數列親手推導二元搜尋「不存在數字 40」的 4 回合邊界！（p.212–213）');
    setStage(2);
  };

  const handleClickCell40 = (idx1: number) => {
    if (exhausted) return;
    const mid = Math.floor((low + high) / 2);
    if (idx1 !== mid) {
      fail('搜尋 40 二分位置計算', `目前範圍 [${low}, ${high}]，二分位置 = ⌊(${low}+${high})÷2⌋ = ${mid}！`);
      return;
    }
    const val = TEXTBOOK_13[idx1 - 1];
    soundFX.play('click');
    if (low === high) {
      // Round 4 at [6,6] -> val 42 > 40 -> exhausted!
      setTrace((t) => [...t, `範圍 [${low}..${high}] ➔ 二分位置 ${idx1}（值 ${val} ＞ 40），已無剩餘元素！`]);
      setExhausted(true);
      ok('位置 6 的值是 42（＞ 40），且範圍只剩最後 1 格已無左半可找！請點擊下方宣告「搜尋結果無此數字」！');
    } else if (val > 40) {
      const nh = idx1 - 1;
      setTrace((t) => [...t, `範圍 [${low}..${high}] ➔ 二分位置 ${idx1}（值 ${val} ＞ 40）➔ 往左縮減為 [${low}..${nh}]`]);
      setHigh(nh);
    } else {
      const nl = idx1 + 1;
      setTrace((t) => [...t, `範圍 [${low}..${high}] ➔ 二分位置 ${idx1}（值 ${val} ＜ 40）➔ 往右縮減為 [${nl}..${high}]`]);
      setLow(nl);
    }
  };

  return (
    <div className="space-y-3 text-xs">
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
        <div className="space-y-3">
          <div className="font-extrabold text-[#92400e]">
            🕵️ 第一關：已知初始數列皆為 <code className="font-mono">[8, 5, 10, 1, 7]</code>，請由「第 2 回合結束快照」逆推是哪一種排序法：
          </div>
          <div className="p-3 rounded-xl bg-[#fffaf0] border border-[#dec39b] space-y-2">
            <div>
              <strong>快照 A（第 2 回合後）</strong>：<code className="font-mono font-bold">原始資料 [10, 1, 7]</code> ｜ <code className="font-mono font-bold">已排序資料 [5, 8]</code>
            </div>
            <BlockSlot
              value={snapA}
              onChange={(e) => setSnapA(e.target.value)}
              className="w-full p-2 rounded bg-[#fffdf8] border border-amber-400 text-[#2c1810] font-bold"
            >
              <option value="">-- 判斷快照 A --</option>
              <option value="selection">選擇排序法</option>
              <option value="insertion">插入排序法</option>
            </BlockSlot>
          </div>

          <div className="p-3 rounded-xl bg-[#fffaf0] border border-[#dec39b] space-y-2">
            <div>
              <strong>快照 B（第 2 回合後）</strong>：<code className="font-mono font-bold">原始資料 [8, 10, 7]</code> ｜ <code className="font-mono font-bold">已排序資料 [1, 5]</code>
            </div>
            <BlockSlot
              value={snapB}
              onChange={(e) => setSnapB(e.target.value)}
              className="w-full p-2 rounded bg-[#fffdf8] border border-amber-400 text-[#2c1810] font-bold"
            >
              <option value="">-- 判斷快照 B --</option>
              <option value="selection">選擇排序法</option>
              <option value="insertion">插入排序法</option>
            </BlockSlot>
          </div>

          <button
            type="button"
            onClick={handleStage1}
            className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-extrabold cursor-pointer"
          >
            下一步：推導搜尋不存在數「40」之 4 回合邊界 ➔
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="p-2.5 rounded-lg bg-[#fffaf0] border border-amber-500/40 flex items-center justify-between">
            <span className="font-extrabold text-[#92400e]">
              🎯 搜尋不存在目標：【40】｜ 點擊每回合二分位置 <code className="font-mono">⌊({low}+{high})÷2⌋</code>
            </span>
            <span className="font-mono text-[#7c2d12]">範圍 [{low}..{high}]</span>
          </div>

          <div className="grid grid-cols-7 sm:grid-cols-13 gap-1.5">
            {TEXTBOOK_13.map((val, i) => {
              const idx1 = i + 1;
              const active = !exhausted && idx1 >= low && idx1 <= high;
              return (
                <button
                  key={idx1}
                  type="button"
                  disabled={!active}
                  onClick={() => handleClickCell40(idx1)}
                  className={`p-2 rounded-xl border text-center ${
                    active
                      ? 'bg-[#fff8e7] hover:bg-[#fde68a] border-2 border-[#b45309] text-[#2c1810] cursor-pointer'
                      : 'bg-[#eadbc0]/60 border-[#cbb28c] text-[#9c8265] opacity-35'
                  }`}
                >
                  <div className="text-[10px] font-mono text-[#92400e]">#{idx1}</div>
                  <div className="text-sm font-black">{val}</div>
                </button>
              );
            })}
          </div>

          {trace.length > 0 && (
            <div className="p-2 rounded-lg bg-[#fffdf8] border border-[#dec39b] font-mono text-[11px] text-[#5c3d24] space-y-0.5">
              {trace.map((t) => (
                <div key={t}>{t}</div>
              ))}
            </div>
          )}

          {exhausted && !done && (
            <button
              type="button"
              onClick={() => {
                setDone(true);
                ok('完美推導完畢！[1,13]→7 ➔ [1,6]→3 ➔ [4,6]→5 ➔ [6,6]→6(42>40)，確認無此數字！');
              }}
              className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold cursor-pointer"
            >
              🚫 已無剩餘元素：宣告「數列中無數字 40」
            </button>
          )}

          {done && (
            <button
              type="button"
              onClick={() => onComplete({ score: calcScore(), wrongTags })}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-extrabold text-sm cursor-pointer"
            >
              ⭐ 領取 S04 演算法推理王榮譽加分！
            </button>
          )}
        </div>
      )}
    </div>
  );
};

// ==================== ⭐ S05: Scratch 補充挑戰：插入排序雙迴圈 (p.228-229) ====================
const S05Puzzle: React.FC<{ onComplete: (r: PuzzleCompletionPayload) => void }> = ({
  onComplete,
}) => {
  const { wrongTags, feedback, fail, ok, calcScore, setFeedback } = useAlgoTracker();
  const [initPos, setInitPos] = useState('');
  const [innerLogic, setInnerLogic] = useState('');
  const [cmpCond, setCmpCond] = useState('');
  const [insertDelSeq, setInsertDelSeq] = useState('');
  const [traceFrames, setTraceFrames] = useState<AlgoTraceFrame[]>([]);
  const [done, setDone] = useState(false);

  const handleVerify = () => {
    if (!initPos || !innerLogic || !cmpCond || !insertDelSeq) {
      setFeedback({ type: 'err', text: '還有空格沒有放積木，程式不能執行。（這次不扣分）' });
      return;
    }
    const cfg = {
      init: Number(initPos),
      greater: cmpCond === 'sortedGtRaw1',
      gate: innerLogic as 'and' | 'or',
      insertFirst: insertDelSeq === 'insThenDel',
    };
    const run = runInsertionSort(cfg);
    setTraceFrames(traceInsertionSort(cfg));
    const seen = run.endless
      ? '程式真的跑了一次，內層迴圈一直停不下來（無窮迴圈）。'
      : `程式真的跑了一次，已排序資料變成 ${showList(run.sorted)}，目標是 [1, 5, 7, 8, 10]。`;
    if (initPos !== '1') {
      fail('插入位置初值', '每回合要從「已排序資料」的第 1 項開始往後比對，所以「變數 [插入位置] 設為 1」！（課本 p.228）', seen);
      return;
    }
    if (innerLogic !== 'or' || cmpCond !== 'sortedGtRaw1') {
      fail(
        '插入排序內層條件式迴圈',
        '請核對課本 p.228 積木：當 `<已排序資料的第[插入位置]項 > 原始資料的第 1 項>`（找到第一個比自己大的數）【或】`<插入位置 > 清單[已排序資料]的長度>`（已比到尾端）時，即跳出內層迴圈！',
        seen
      );
      return;
    }
    if (insertDelSeq !== 'insThenDel') {
      fail(
        '先插入再刪除原始資料第1項',
        '課本 p.228 關鍵順序：因為積木直接讀取 `原始資料的第 1 項` 來插入，必須先執行「插入 (原始資料的第 1 項) 到 [已排序資料] 的第 (插入位置) 項」，再執行「刪除 [原始資料] 的第 1 項」！',
        seen
      );
      return;
    }
    setDone(true);
    ok('Scratch 補充範例《插入排序法》雙層迴圈組裝完全正確！');
  };

  return (
    <div className="space-y-3 text-xs">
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

      <div className="p-4 rounded-xl bg-[#fffaf0] border border-amber-500/40 space-y-2">
        <div className="px-2.5 py-1.5 rounded-t-xl scratch-event font-extrabold">
          Scratch 補充範例：《插入排序法》雙層迴圈（課本 p.228–229）
        </div>
        <div className="p-2.5 rounded scratch-control space-y-2">
          <div className="font-bold">外層計次迴圈：重複 ( 清單[原始資料]的長度 ) 次</div>
          <div className="px-2 py-1 rounded scratch-variable font-bold flex items-center gap-2">
            <span>變數 [插入位置] 設為</span>
            <BlockSlot
              value={initPos}
              onChange={(e) => setInitPos(e.target.value)}
              className="bg-white text-slate-900 rounded px-2 py-0.5 font-extrabold"
            >
              <option value="">-- 初值 --</option>
              <option value="0">0</option>
              <option value="1">1</option>
            </BlockSlot>
          </div>

          <div className="p-2 rounded bg-amber-600/80 border border-amber-300 space-y-1.5">
            <div className="font-bold">內層條件式迴圈：重複直到</div>
            <div className="flex flex-wrap items-center gap-1.5">
              <BlockSlot
                value={cmpCond}
                onChange={(e) => setCmpCond(e.target.value)}
                className="bg-white text-slate-900 rounded px-2 py-0.5 font-extrabold"
              >
                <option value="">-- 選擇比大小條件 --</option>
                <option value="sortedGtRaw1">已排序資料的第[插入位置]項 ＞ 原始資料的第 1 項</option>
                <option value="sortedLtRaw1">已排序資料的第[插入位置]項 ＜ 原始資料的第 1 項</option>
              </BlockSlot>
              <BlockSlot
                value={innerLogic}
                onChange={(e) => setInnerLogic(e.target.value)}
                className="bg-white text-slate-900 rounded px-2 py-0.5 font-black"
              >
                <option value="">-- 邏輯 --</option>
                <option value="and">且</option>
                <option value="or">或</option>
              </BlockSlot>
              <span className="px-2 py-0.5 rounded scratch-operator">
                (插入位置 ＞ 清單[已排序資料]的長度)
              </span>
            </div>
            <div className="px-2 py-1 rounded scratch-variable font-bold">變數 [插入位置] 改變 1</div>
          </div>

          <div className="p-2 rounded scratch-list">
            <div className="font-bold mb-1">跳出內層迴圈後的清單搬移動作順序：</div>
            <BlockSlot
              value={insertDelSeq}
              onChange={(e) => setInsertDelSeq(e.target.value)}
              className="w-full bg-white text-slate-900 rounded px-2 py-1 font-extrabold"
            >
              <option value="">-- 選擇插入與刪除順序 --</option>
              <option value="insThenDel">
                ① 插入 (原始資料的第 1 項) 到 [已排序資料] 的第 (插入位置) 項 ➔ ② 刪除 [原始資料] 的第 1 項
              </option>
              <option value="delThenIns">
                ① 先刪除 [原始資料] 的第 1 項 ➔ ② 再插入 (原始資料的第 1 項) 到 [已排序資料]
              </option>
            </BlockSlot>
          </div>
        </div>
      </div>

      {traceFrames.length > 0 && (
        <StepTraceViewer title="插入排序變數監視窗" frames={traceFrames} />
      )}

      {!done ? (
        <button
          type="button"
          onClick={handleVerify}
          className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-extrabold cursor-pointer"
        >
          <Cpu className="w-4 h-4 inline mr-1.5" />
          編譯插入排序雙層迴圈
        </button>
      ) : (
        <button
          type="button"
          onClick={() => onComplete({ score: calcScore(), wrongTags })}
          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-extrabold text-sm cursor-pointer"
        >
          ⭐ 領取 S05 Scratch 補充挑戰加分！
        </button>
      )}
    </div>
  );
};

// ==================== ⭐ S06: App Inventor 補充挑戰：單步搜尋器 (p.230-237) ====================
const S06Puzzle: React.FC<{ onComplete: (r: PuzzleCompletionPayload) => void }> = ({
  onComplete,
}) => {
  const { wrongTags, feedback, fail, ok, calcScore } = useAlgoTracker();
  const [dupCond, setDupCond] = useState('');
  const [stepInc, setStepInc] = useState('');
  const [appReady, setAppReady] = useState(false);

  // Simulated App Inventor Phone State
  const [listData, setListData] = useState<number[]>([]);
  const [searchInput, setSearchInput] = useState('');
  const [stepIndex, setStepIndex] = useState(0);
  const [foundRecord, setFoundRecord] = useState('');
  const [resultText, setResultText] = useState('>>');
  const [foundSuccess, setFoundSuccess] = useState(false);

  const handleBuildBlocks = () => {
    if (dupCond !== 'contains' || stepInc !== 'plus1') {
      fail(
        'App Inventor 不重複抽數與單步執行積木',
        '請核對課本 p.234–235：① 產生不重複數列使用 `當滿足條件 [檢查清單(資料數列清單) 中是否包含指定對象(暫存數)]` 重抽亂數；② 按下【單步執行】每次讓 `搜尋的索引值 + 1` 做單次比對！'
      );
      return;
    }
    setAppReady(true);
    ok('App Inventor 積木編譯完成！現在請在右側手機按「產生數列」，填入其中一個數字並按「單步執行」找到它！');
  };

  const handleGenerateList = () => {
    soundFX.play('click');
    const arr: number[] = [];
    while (arr.length < 6) {
      const r = Math.floor(Math.random() * 90) + 10;
      if (!arr.includes(r)) arr.push(r);
    }
    setListData(arr);
    setStepIndex(0);
    setFoundRecord('');
    setResultText('>>');
    setSearchInput(String(arr[2])); // pre-fill 3rd item for handy 10-min class testing!
  };

  const handleSingleStep = () => {
    if (listData.length === 0) {
      setResultText('請先輸入資料列');
      return;
    }
    soundFX.play('click');
    if (stepIndex < listData.length) {
      const nextIdx = stepIndex + 1;
      setStepIndex(nextIdx);
      const item = listData[nextIdx - 1];
      if (String(item) === searchInput.trim()) {
        const msg = `[找到了]-索引值為:${nextIdx} 清單項為:${item}`;
        setResultText(msg);
        setFoundRecord(msg);
        setFoundSuccess(true);
        soundFX.play('confirm');
      } else {
        setResultText(`目前索引值為:${nextIdx} 清單項為:${item}`);
      }
    } else {
      setResultText(foundRecord !== '' ? foundRecord : '找不到資料');
    }
  };

  const handleResetApp = () => {
    soundFX.play('click');
    setListData([]);
    setStepIndex(0);
    setFoundRecord('');
    setSearchInput('');
    setResultText('>>');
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

        <div className="p-3.5 rounded-xl bg-[#fffaf0] border border-amber-500/40 space-y-2.5">
          <div className="font-extrabold text-[#92400e]">
            📱 App Inventor 程式設計階段積木組裝（課本 p.234–235）
          </div>

          <div className="p-2.5 rounded-lg bg-[#fef3c7]/85 border border-amber-500/30 space-y-1">
            <div className="font-bold text-[#78350f]">①【按鈕_產生數列.被點選】避免亂數重複的條件式迴圈：</div>
            <BlockSlot
              value={dupCond}
              onChange={(e) => setDupCond(e.target.value)}
              className="w-full p-1.5 rounded bg-[#fffdf8] border border-[#cfa977] text-[#2c1810] font-bold"
            >
              <option value="">-- 選擇「當滿足條件」判斷積木 --</option>
              <option value="contains">檢查清單 (全域 資料數列清單) 中是否包含指定對象 (全域 暫存數) ➔ 重抽 1～100</option>
              <option value="empty">檢查清單長度是否等於 0 ➔ 直接結束</option>
            </BlockSlot>
          </div>

          <div className="p-2.5 rounded-lg bg-[#eff6ff] border border-sky-500/30 space-y-1">
            <div className="font-bold text-[#1e3a8a]">②【按鈕_單步執行.被點選】每次手動按一下的索引變化：</div>
            <BlockSlot
              value={stepInc}
              onChange={(e) => setStepInc(e.target.value)}
              className="w-full p-1.5 rounded bg-[#fffdf8] border border-[#cfa977] text-[#2c1810] font-bold"
            >
              <option value="">-- 選擇「搜尋的索引值」更新方式 --</option>
              <option value="plus1">設置 全域 搜尋的索引值 為 (取得 搜尋的索引值 + 1)，執行單次比對</option>
              <option value="reset0">設置 全域 搜尋的索引值 為 0，執行單次比對</option>
            </BlockSlot>
          </div>

          <button
            type="button"
            onClick={handleBuildBlocks}
            className="w-full py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-extrabold cursor-pointer"
          >
            打包 APK 載入右側模擬手機
          </button>
        </div>
      </div>

      {/* Simulated Smartphone Screen1 (textbook p.232-233) */}
      <div className="md:col-span-5 p-3.5 rounded-2xl bg-[#fffdf8] border-2 border-[#cfa977] flex flex-col justify-between">
        <div className="space-y-2">
          <div className="flex items-center justify-between border-b border-[#dec39b] pb-1.5">
            <span className="font-extrabold text-[#7c2d12] flex items-center gap-1">
              <Smartphone className="w-4 h-4" /> Screen1（單步搜尋器）
            </span>
            <span className="text-[10px] text-[#7a5638]">索引: {stepIndex}</span>
          </div>

          {!appReady ? (
            <div className="py-10 text-center text-[#7a5638]">
              請先完成左側積木組裝，即可操作模擬手機！
            </div>
          ) : (
            <div className="space-y-2 bg-white text-slate-900 p-2.5 rounded-xl">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleGenerateList}
                  className="px-2.5 py-1 rounded bg-orange-400 hover:bg-orange-500 text-slate-950 font-extrabold cursor-pointer shrink-0"
                >
                  產生數列
                </button>
                <div className="flex-1 bg-orange-300 text-center font-bold py-1 rounded">
                  資料數列
                </div>
              </div>

              <div className="p-1.5 rounded bg-slate-100 font-mono font-extrabold text-rose-600 text-sm">
                {listData.length > 0 ? `(${listData.join(' ')})` : '>>'}
              </div>

              <div className="flex items-center gap-1 flex-wrap">
                <span className="font-bold text-[11px]">輸入要搜尋的數:</span>
                <input
                  type="number"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="w-16 px-1.5 py-0.5 border border-slate-400 rounded font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={handleSingleStep}
                  className="py-1.5 rounded bg-orange-400 hover:bg-orange-500 text-slate-950 font-extrabold cursor-pointer"
                >
                  單步執行 (+1)
                </button>
                <button
                  type="button"
                  onClick={handleResetApp}
                  className="py-1.5 rounded bg-rose-600 hover:bg-rose-500 text-white font-extrabold cursor-pointer"
                >
                  重置
                </button>
              </div>

              <div className="text-[11px] font-bold">
                搜尋結果：
                <span className="text-rose-600 font-mono ml-1">{resultText}</span>
              </div>
            </div>
          )}
        </div>

        {foundSuccess && (
          <button
            type="button"
            onClick={() => onComplete({ score: calcScore(), wrongTags })}
            className="w-full mt-3 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-extrabold text-sm cursor-pointer"
          >
            ⭐ 領取 S06 App Inventor 榮譽加分！
          </button>
        )}
      </div>
    </div>
  );
};

export const L06PuzzleRouter: React.FC<MissionPuzzleProps> = ({ missionId, onComplete }) => {
  switch (missionId) {
    case 'M13':
      return <M13Puzzle onComplete={onComplete} />;
    case 'M14':
      return <M14Puzzle onComplete={onComplete} />;
    case 'M15':
      return <M15Puzzle onComplete={onComplete} />;
    case 'M16':
      return <M16Puzzle onComplete={onComplete} />;
    case 'M17':
      return <M17Puzzle onComplete={onComplete} />;
    case 'M18':
      return <M18Puzzle onComplete={onComplete} />;
    case 'M19':
      return <M19Puzzle onComplete={onComplete} />;
    case 'M20':
      return <M20BossPuzzle onComplete={onComplete} />;
    case 'S04':
      return <S04Puzzle onComplete={onComplete} />;
    case 'S05':
      return <S05Puzzle onComplete={onComplete} />;
    case 'S06':
      return <S06Puzzle onComplete={onComplete} />;
    default:
      return null;
  }
};
