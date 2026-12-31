/**
 * 依照 Scratch 的規則，真的把學生拼出來的程式跑一次。
 * 重點：讀取「不存在的項目」會得到空白，而不是當機；比大小時空白會用文字方式比較。
 */
export type Cell = number | '';

const item = (list: Cell[], pos: number): Cell => (pos >= 1 && pos <= list.length ? list[pos - 1] : '');

function compare(a: Cell, b: Cell): number {
  if (a === '' || b === '') {
    const sa = String(a);
    const sb = String(b);
    return sa < sb ? -1 : sa > sb ? 1 : 0;
  }
  return a - b;
}

export const showList = (list: Cell[]): string =>
  `[${list.map((x) => (x === '' ? '空白' : String(x))).join(', ')}]`;

// ---------- 小貓畫筆 ----------
export interface TurtleSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  tone: 0 | 1;
}

export interface TurtleShape {
  repeat: number;
  turnLeft: number;
}

/** M02：主程式依序呼叫兩個副程式，中間移動 80 點。小貓的位置與方向會一路累積。 */
export function runShapes(shapes: { shape: TurtleShape; tone: 0 | 1 }[]): TurtleSegment[] {
  let x = 0;
  let y = 0;
  let heading = 0; // 0 度＝向右，左轉為正
  const out: TurtleSegment[] = [];
  const forward = (d: number) => {
    x += d * Math.cos((heading * Math.PI) / 180);
    y += d * Math.sin((heading * Math.PI) / 180);
  };
  shapes.forEach(({ shape, tone }, idx) => {
    for (let i = 0; i < shape.repeat; i++) {
      const x1 = x;
      const y1 = y;
      forward(50);
      out.push({ x1, y1, x2: x, y2: y, tone });
      heading += shape.turnLeft;
    }
    if (idx === 0) forward(80);
  });
  return out;
}

export function describeShape(name: string, shape: TurtleShape): string {
  const total = shape.repeat * shape.turnLeft;
  if (total === 360) return `「${name}」畫出了封閉的 ${shape.repeat} 邊形`;
  return `「${name}」轉了 ${shape.repeat} 次、共 ${total} 度，${total < 360 ? '線條沒有接回起點' : '線條轉過頭又疊在一起'}`;
}

/** M03：真的用小貓畫筆依序畫出 count 座邊長 side、每次移動 moveDist 的平行正方形 */
export function runParallelSquares(
  side: number,
  count: number,
  moveDist: number
): TurtleSegment[] {
  let x = 0;
  let y = 0;
  let heading = 0; // 0 = 向右，右轉為負
  const out: TurtleSegment[] = [];
  const forward = (d: number) => {
    x += d * Math.cos((heading * Math.PI) / 180);
    y += d * Math.sin((heading * Math.PI) / 180);
  };
  for (let c = 0; c < count; c++) {
    for (let s = 0; s < 4; s++) {
      const x1 = x;
      const y1 = y;
      forward(side);
      out.push({ x1, y1, x2: x, y2: y, tone: (c % 2) as 0 | 1 });
      heading -= 90;
    }
    forward(moveDist);
  }
  return out;
}

/** S01：依學生選的重複次數與外角公式，真的用小貓畫筆畫出正 N 邊形軌跡 */
export function runPolygonProgram(
  sides: number,
  repeatMode: 'fixed4' | 'sidesParam' | '',
  angleMode: 'fixed90' | '180divSides' | '360divSides' | ''
): { segments: TurtleSegment[]; closed: boolean; summary: string } {
  const reps = repeatMode === 'fixed4' ? 4 : sides;
  const turnRight =
    angleMode === 'fixed90'
      ? 90
      : angleMode === '180divSides'
      ? 180 / sides
      : 360 / sides;
  // 邊長依邊數縮放，讓圖形完整落在視窗內
  const stepLen = Math.max(24, Math.min(62, 260 / sides));
  let x = 0;
  let y = 0;
  let heading = 0;
  const rawPts: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
  for (let i = 0; i < reps; i++) {
    const x1 = x;
    const y1 = y;
    x += stepLen * Math.cos((heading * Math.PI) / 180);
    y += stepLen * Math.sin((heading * Math.PI) / 180);
    rawPts.push({ x1, y1, x2: x, y2: y });
    heading += turnRight;
  }
  // 置中到 (110, 85)
  const xs = rawPts.flatMap((p) => [p.x1, p.x2]);
  const ys = rawPts.flatMap((p) => [p.y1, p.y2]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const span = Math.max(1, Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  const scale = Math.min(1, 118 / span);
  const segments: TurtleSegment[] = rawPts.map((p, idx) => ({
    x1: 110 + (p.x1 - cx) * scale,
    y1: 85 + (p.y1 - cy) * scale,
    x2: 110 + (p.x2 - cx) * scale,
    y2: 85 + (p.y2 - cy) * scale,
    tone: (idx % 2) as 0 | 1,
  }));
  const totalAngle = Math.round(reps * turnRight);
  const closed = Math.abs(totalAngle - 360) < 1 && reps === sides;
  const summary = closed
    ? `畫出封閉的正 ${sides} 邊形（重複 ${reps} 次，每次轉 ${turnRight.toFixed(1)}°）`
    : `重複 ${reps} 次、每次轉 ${turnRight.toFixed(1)}°（共 ${totalAngle}°），${
        totalAngle < 360 ? '線條沒有接回起點' : '邊數或角度與正 ' + sides + ' 邊形不符'
      }`;
  return { segments, closed, summary };
}

/** M13：模擬臺鐵訂票流程圖（先遇到第 1 班車票售完，再重選第 2 班成功） */
export interface FlowchartStep {
  nodeId: 'start' | 'select' | 'diamond' | 'no' | 'yes' | 'end';
  label: string;
  tone: 'info' | 'warn' | 'ok' | 'err';
}

export function runTraFlowchart(
  diamondText: string,
  noBranchTarget: string,
  yesStep: string
): { ok: boolean; steps: FlowchartStep[] } {
  const steps: FlowchartStep[] = [
    { nodeId: 'start', label: '① 開始出發', tone: 'info' },
    { nodeId: 'select', label: '② 選擇臺鐵 10:00 自強號班次', tone: 'info' },
  ];
  if (diamondText !== 'ticketOk') {
    steps.push({
      nodeId: 'diamond',
      label: '③ 菱形判斷「已經抵達高雄？」— 還沒買票就問是否抵達，流程卡住！',
      tone: 'err',
    });
    return { ok: false, steps };
  }
  steps.push({
    nodeId: 'diamond',
    label: '③ 判斷「車票訂購成功？」➔ 結果：否（10:00 班次售完）',
    tone: 'warn',
  });
  if (noBranchTarget !== 'reselect') {
    steps.push({
      nodeId: 'no',
      label: '④ 【否】走錯方向：直接跳去結束，阿顯被迫放棄搭車！',
      tone: 'err',
    });
    steps.push({ nodeId: 'end', label: '⑤ 異常結束（沒買到票）', tone: 'err' });
    return { ok: false, steps };
  }
  steps.push({
    nodeId: 'no',
    label: '④ 【否】拉回「選擇臺鐵班次」重新挑選！',
    tone: 'warn',
  });
  steps.push({ nodeId: 'select', label: '⑤ 改選臺鐵 10:30 自強號班次', tone: 'info' });
  steps.push({
    nodeId: 'diamond',
    label: '⑥ 判斷「車票訂購成功？」➔ 結果：是（訂票成功！）',
    tone: 'ok',
  });
  if (yesStep !== 'pickup') {
    steps.push({
      nodeId: 'yes',
      label: '⑦ 【是】卻執行「退票重訂」➔ 剛買好的票又被退掉了！',
      tone: 'err',
    });
    return { ok: false, steps };
  }
  steps.push({
    nodeId: 'yes',
    label: '⑦ 【是】領取車票 ➔ 持票搭車前往高雄衛武營！',
    tone: 'ok',
  });
  steps.push({ nodeId: 'end', label: '⑧ 順利結束（成功抵達！）', tone: 'ok' });
  return { ok: true, steps };
}

// ---------- 單步追蹤與 Scratch 變數監視資料結構 ----------
export interface AlgoTraceFrame {
  stepNo: number;
  action: string;
  vars: Array<{ name: string; value: string | number }>;
  raw?: Cell[];
  sorted?: Cell[];
  highlightRawIdx?: number; // 1-based
  highlightSortedIdx?: number; // 1-based
  status?: 'running' | 'hit' | 'done' | 'error';
}

export function traceSelectionSort(cfg: {
  init: number;
  less: boolean;
  init2: 'clear' | 'delRaw';
  addFirst: boolean;
}): AlgoTraceFrame[] {
  const raw: Cell[] = cfg.init2 === 'delRaw' ? [] : [8, 5, 10, 1, 7];
  const sorted: Cell[] = cfg.init2 === 'clear' ? [] : [2, 4, 6];
  const frames: AlgoTraceFrame[] = [
    {
      stepNo: 0,
      action:
        cfg.init2 === 'clear'
          ? '初始化：清空［已排序資料］，準備排序 5 筆原始資料'
          : '⚠️ 錯誤初始化：誤刪［原始資料］，且［已排序資料］仍留著舊資料！',
      vars: [
        { name: '回合', value: 0 },
        { name: '資料位置', value: cfg.init },
        { name: '最小值位置', value: cfg.init },
      ],
      raw: [...raw],
      sorted: [...sorted],
      status: cfg.init2 === 'clear' ? 'running' : 'error',
    },
  ];
  let stepNo = 1;
  for (let round = 1; round <= 5; round++) {
    let pos = cfg.init;
    let best = cfg.init;
    const len = raw.length;
    for (let i = 0; i < len; i++) {
      const valPos = item(raw, pos);
      const valBest = item(raw, best);
      const c = compare(valPos, valBest);
      const better = cfg.less ? c < 0 : c > 0;
      if (better) best = pos;
      frames.push({
        stepNo: stepNo++,
        action: `第 ${round} 回合：比對第 ${pos} 項 (${valPos === '' ? '空白' : valPos}) 與目前候選第 ${best} 項 (${item(raw, best) === '' ? '空白' : item(raw, best)})${better ? ' ➔ 更新最小值位置！' : ''}`,
        vars: [
          { name: '回合', value: round },
          { name: '資料位置', value: pos },
          { name: '最小值位置', value: best },
        ],
        raw: [...raw],
        sorted: [...sorted],
        highlightRawIdx: pos,
        status: 'running',
      });
      pos += 1;
    }
    const pickedBefore = item(raw, best);
    const removeBest = () => {
      if (best >= 1 && best <= raw.length) raw.splice(best - 1, 1);
    };
    if (cfg.addFirst) {
      sorted.push(item(raw, best));
      removeBest();
    } else {
      removeBest();
      sorted.push(item(raw, best));
    }
    frames.push({
      stepNo: stepNo++,
      action: cfg.addFirst
        ? `第 ${round} 回合搬移：先添加第 ${best} 項 (${pickedBefore === '' ? '空白' : pickedBefore}) 到已排序，再刪除原始該項`
        : `⚠️ 第 ${round} 回合順序錯：先刪了第 ${best} 項 (${pickedBefore === '' ? '空白' : pickedBefore})，再讀第 ${best} 項變成拿錯下一張牌！`,
      vars: [
        { name: '回合', value: round },
        { name: '資料位置', value: pos },
        { name: '最小值位置', value: best },
      ],
      raw: [...raw],
      sorted: [...sorted],
      highlightSortedIdx: sorted.length,
      status: cfg.addFirst ? 'hit' : 'error',
    });
  }
  const okSorted = JSON.stringify(sorted) === JSON.stringify([1, 5, 7, 8, 10]);
  frames.push({
    stepNo: stepNo++,
    action: okSorted
      ? '✅ 排序完成！已排序資料為 [1, 5, 7, 8, 10]'
      : `❌ 排序結束，結果為 ${showList(sorted)}（目標應為 [1, 5, 7, 8, 10]）`,
    vars: [
      { name: '回合', value: 5 },
      { name: '已排序長度', value: sorted.length },
      { name: '原始剩餘', value: raw.length },
    ],
    raw: [...raw],
    sorted: [...sorted],
    status: okSorted ? 'done' : 'error',
  });
  return frames;
}

export function traceLinearSearch(
  cfg: { init: number; gate: 'and' | 'or'; notFoundWhen: 'gtLen' | 'ltLen' },
  target: number
): AlgoTraceFrame[] {
  const sample: Cell[] = [14, 32, 5, 77, 41, 88, 19, 63];
  const length = sample.length;
  let pos = cfg.init;
  let stepNo = 1;
  const frames: AlgoTraceFrame[] = [
    {
      stepNo: 0,
      action: `示範清單（8 筆）開始搜尋目標【${target}】，變數［位置］設為 ${pos}`,
      vars: [
        { name: '詢問的答案', value: target },
        { name: '位置', value: pos },
        { name: '清單長度', value: length },
      ],
      raw: [...sample],
      status: 'running',
    },
  ];
  let guard = 0;
  for (;;) {
    const cur = item(sample, pos);
    const past = pos > length;
    const hit = cur === target;
    const shouldStop = cfg.gate === 'or' ? past || hit : past && hit;
    frames.push({
      stepNo: stepNo++,
      action: shouldStop
        ? hit
          ? `位置 ${pos} 的數值 ${cur} ＝ ${target} ➔ 跳出迴圈！`
          : `位置 ${pos} ＞ 清單長度 ${length} ➔ 全部找完，跳出迴圈！`
        : `比對第 ${pos} 項 (${cur === '' ? '空白' : cur}) ≠ ${target}，位置改變 1`,
      vars: [
        { name: '詢問的答案', value: target },
        { name: '位置', value: pos },
        { name: '第[位置]項', value: cur === '' ? '空白' : cur },
      ],
      raw: [...sample],
      highlightRawIdx: pos,
      status: shouldStop ? (hit ? 'hit' : 'running') : 'running',
    });
    if (shouldStop) break;
    pos += 1;
    guard += 1;
    if (guard >= 16) {
      frames.push({
        stepNo: stepNo++,
        action: '💥 偵測到無窮迴圈！「且 (AND)」不可能同時大於長度又等於目標，程式永遠停不下來！',
        vars: [
          { name: '詢問的答案', value: target },
          { name: '位置', value: `${pos}...` },
          { name: '狀態', value: '無窮迴圈' },
        ],
        raw: [...sample],
        status: 'error',
      });
      return frames;
    }
  }
  const notFound = cfg.notFoundWhen === 'gtLen' ? pos > length : pos < length;
  const said = notFound ? '沒有符合的數字' : `找到了，位於第 ${pos} 個數字`;
  const expectedNotFound = !sample.includes(target);
  const verdictOk = notFound === expectedNotFound && cfg.init === 1;
  frames.push({
    stepNo: stepNo++,
    action: `${verdictOk ? '✅' : '⚠️'} 迴圈結束後判定結果 ➔ 小貓說：「${said}」`,
    vars: [
      { name: '詢問的答案', value: target },
      { name: '位置', value: pos },
      { name: '輸出', value: said },
    ],
    raw: [...sample],
    highlightRawIdx: !notFound ? pos : undefined,
    status: verdictOk ? 'done' : 'error',
  });
  return frames;
}

export function traceInsertionSort(cfg: {
  init: number;
  greater: boolean;
  gate: 'and' | 'or';
  insertFirst: boolean;
}): AlgoTraceFrame[] {
  const raw: Cell[] = [8, 5, 10, 1, 7];
  const sorted: Cell[] = [];
  const frames: AlgoTraceFrame[] = [
    {
      stepNo: 0,
      action: '開始插入排序：依序取出［原始資料］第 1 項，尋找在［已排序資料］中的插入位置',
      vars: [
        { name: '回合', value: 0 },
        { name: '插入位置', value: cfg.init },
        { name: '待插牌', value: 8 },
      ],
      raw: [...raw],
      sorted: [...sorted],
      status: 'running',
    },
  ];
  let stepNo = 1;
  const rounds = raw.length;
  for (let r = 1; r <= rounds; r++) {
    let pos = cfg.init;
    const card = item(raw, 1);
    let guard = 0;
    for (;;) {
      const sVal = item(sorted, pos);
      const c = compare(sVal, card);
      const cond = cfg.greater ? c > 0 : c < 0;
      const past = pos > sorted.length;
      const stop = cfg.gate === 'or' ? cond || past : cond && past;
      frames.push({
        stepNo: stepNo++,
        action: stop
          ? past
            ? `第 ${r} 回合：插入位置 ${pos} 已超出已排序長度 (${sorted.length}) ➔ 準備插在尾端！`
            : `第 ${r} 回合：已排序第 ${pos} 項 (${sVal === '' ? '空白' : sVal}) 符合條件 ➔ 決定插在第 ${pos} 格！`
          : `第 ${r} 回合：比對已排序第 ${pos} 項 (${sVal === '' ? '空白' : sVal}) 與待插牌 ${card}，插入位置 + 1`,
        vars: [
          { name: '回合', value: r },
          { name: '待插牌', value: card === '' ? '空白' : card },
          { name: '插入位置', value: pos },
        ],
        raw: [...raw],
        sorted: [...sorted],
        highlightRawIdx: 1,
        highlightSortedIdx: pos,
        status: 'running',
      });
      if (stop) break;
      pos += 1;
      guard += 1;
      if (guard >= 14) {
        frames.push({
          stepNo: stepNo++,
          action: '💥 內層迴圈停不下來（無窮迴圈）！檢查「且/或」與「＞/＜」條件。',
          vars: [
            { name: '回合', value: r },
            { name: '插入位置', value: `${pos}...` },
            { name: '狀態', value: '無窮迴圈' },
          ],
          raw: [...raw],
          sorted: [...sorted],
          status: 'error',
        });
        return frames;
      }
    }
    const insert = () => {
      if (pos >= 1 && pos <= sorted.length + 1) sorted.splice(pos - 1, 0, item(raw, 1));
    };
    if (cfg.insertFirst) {
      insert();
      raw.shift();
    } else {
      raw.shift();
      insert();
    }
    frames.push({
      stepNo: stepNo++,
      action: cfg.insertFirst
        ? `第 ${r} 回合完成：將 ${card} 插入已排序第 ${pos} 項，再刪除原始資料第 1 項`
        : `⚠️ 第 ${r} 回合順序錯：先刪除了原始資料第 1 項 (${card})，導致插入了下一張牌！`,
      vars: [
        { name: '回合', value: r },
        { name: '插入位置', value: pos },
        { name: '已排序長度', value: sorted.length },
      ],
      raw: [...raw],
      sorted: [...sorted],
      highlightSortedIdx: pos,
      status: cfg.insertFirst ? 'hit' : 'error',
    });
  }
  const okSorted = JSON.stringify(sorted) === JSON.stringify([1, 5, 7, 8, 10]);
  frames.push({
    stepNo: stepNo++,
    action: okSorted
      ? '✅ 插入排序完成！已排序資料為 [1, 5, 7, 8, 10]'
      : `❌ 排序結束，結果為 ${showList(sorted)}（目標應為 [1, 5, 7, 8, 10]）`,
    vars: [
      { name: '回合', value: 5 },
      { name: '已排序長度', value: sorted.length },
      { name: '原始剩餘', value: raw.length },
    ],
    raw: [...raw],
    sorted: [...sorted],
    status: okSorted ? 'done' : 'error',
  });
  return frames;
}

// ---------- M16 選擇排序 ----------
export function runSelectionSort(cfg: { init: number; less: boolean; init2: 'clear' | 'delRaw'; addFirst: boolean }): {
  raw: Cell[];
  sorted: Cell[];
} {
  const raw: Cell[] = cfg.init2 === 'delRaw' ? [] : [8, 5, 10, 1, 7];
  // 已排序資料裡留有上一次執行的結果，沒有清空就會混在一起
  const sorted: Cell[] = cfg.init2 === 'clear' ? [] : [2, 4, 6];
  for (let round = 0; round < 5; round++) {
    let pos = cfg.init;
    let best = cfg.init;
    const len = raw.length;
    for (let i = 0; i < len; i++) {
      const c = compare(item(raw, pos), item(raw, best));
      if (cfg.less ? c < 0 : c > 0) best = pos;
      pos += 1;
    }
    const removeBest = () => {
      if (best >= 1 && best <= raw.length) raw.splice(best - 1, 1);
    };
    if (cfg.addFirst) {
      sorted.push(item(raw, best));
      removeBest();
    } else {
      removeBest();
      sorted.push(item(raw, best));
    }
  }
  return { raw, sorted };
}

// ---------- M19 循序搜尋 ----------
export function runLinearSearch(
  cfg: { init: number; gate: 'and' | 'or'; notFoundWhen: 'gtLen' | 'ltLen' },
  target: number,
  targetPos: number | null,
  length = 50
): { said: string; compared: number } {
  const valueAt = (pos: number): Cell => (pos < 1 || pos > length ? '' : pos === targetPos ? target : 0);
  let pos = cfg.init;
  let compared = 0;
  for (;;) {
    const past = pos > length;
    const hit = valueAt(pos) === target;
    if (cfg.gate === 'or' ? past || hit : past && hit) break;
    compared += 1;
    pos += 1;
    if (compared > 5000) return { said: '停不下來（無窮迴圈）', compared };
  }
  const notFound = cfg.notFoundWhen === 'gtLen' ? pos > length : pos < length;
  return { said: notFound ? '沒有符合的數字' : `找到了，位於第 ${pos} 個數字`, compared };
}

// ---------- S05 插入排序 ----------
export function runInsertionSort(cfg: {
  init: number;
  greater: boolean;
  gate: 'and' | 'or';
  insertFirst: boolean;
}): { raw: Cell[]; sorted: Cell[]; endless: boolean } {
  const raw: Cell[] = [8, 5, 10, 1, 7];
  const sorted: Cell[] = [];
  const rounds = raw.length;
  for (let r = 0; r < rounds; r++) {
    let pos = cfg.init;
    let guard = 0;
    for (;;) {
      const c = compare(item(sorted, pos), item(raw, 1));
      const cond = cfg.greater ? c > 0 : c < 0;
      const past = pos > sorted.length;
      if (cfg.gate === 'or' ? cond || past : cond && past) break;
      pos += 1;
      guard += 1;
      if (guard > 5000) return { raw, sorted, endless: true };
    }
    const insert = () => {
      // Scratch：插入位置不在 1～長度+1 之間時，這塊積木不會有作用
      if (pos >= 1 && pos <= sorted.length + 1) sorted.splice(pos - 1, 0, item(raw, 1));
    };
    if (cfg.insertFirst) {
      insert();
      raw.shift();
    } else {
      raw.shift();
      insert();
    }
  }
  return { raw, sorted, endless: false };
}
