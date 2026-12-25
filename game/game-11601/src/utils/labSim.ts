/**
 * 程式關的「真的執行」：依學生填入的積木實際跑一遍，
 * 產生可以和目標結果對照的輸出。這裡只負責模擬，不判斷對錯。
 *
 * 模擬規則比照 Scratch：清單從第 1 項開始；取不存在的項目得到空白；
 * 不是數字的內容拿去計算時當成 0。
 */
export interface LabRunResult {
  /** 逐行輸出，兩次執行逐行比較就能看出差在哪裡 */
  lines: string[];
  /** 要演奏出來的 MIDI 音階（音樂關） */
  notes?: number[];
  /** Scratch 3.0 橘色即時變數監視窗（執行後的變數狀態） */
  vars?: Array<{ name: string; value: string | number }>;
}

type Values = Record<string, string>;
type Env = Record<string, string | number>;

const BLANK = '（空白）';
const LISTS = {
  scores: [90, 80, 90, 85, 75],
  grades: [
    85, 90, 76, 82, 88, 79, 81, 84, 73, 80, 86, 77, 82, 78, 83, 81, 75, 89, 74, 87, 80, 76, 84, 75,
    80,
  ],
  twinkle: [60, 60, 67, 67, 69, 69, 67],
};

/** 把積木上的字換成執行時的值；env 沒有的就是字面文字 */
function evaluate(expr: string, env: Env = {}): string | number {
  if (expr in env) return env[expr];
  return expr;
}

function toNumber(value: string | number): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function itemOf<T>(list: T[], index: string | number): T | string {
  const i = toNumber(index);
  return Number.isInteger(i) && i >= 1 && i <= list.length ? list[i - 1] : BLANK;
}

function showList(list: (string | number)[]): string {
  return list.length === 0 ? '［空的清單］' : `［${list.join(', ')}］`;
}

function range(from: number, to: number): string {
  if (to < from) return '沒有任何一項';
  return from === to ? `${from}` : `${from}～${to}`;
}

/** 重複次數上限，避免學生填了很大的數字時卡住 */
function times(value: string | number): number {
  return Math.max(0, Math.min(200, Math.round(toNumber(value))));
}

const NOTE_NAMES: Record<number, string> = {
  60: 'Do',
  62: 'Re',
  64: 'Mi',
  65: 'Fa',
  67: 'Sol',
  69: 'La',
  71: 'Si',
};
const noteName = (midi: string | number) =>
  NOTE_NAMES[toNumber(midi)] ?? (String(midi).trim() === '' || midi === BLANK ? '無聲' : `音階 ${midi}`);

function heading(value: string | number): string {
  const deg = ((toNumber(value) % 360) + 360) % 360;
  const names: Record<number, string> = { 0: '上', 90: '右', 180: '下', 270: '左' };
  return names[deg] ? `朝${names[deg]}` : `歪向 ${deg} 度`;
}

const SIMS: Record<string, (v: Values) => LabRunResult> = {
  /* M05 陣列索引 */
  list_name: (v) => {
    if (v.list_name !== '8年1班全班成績') {
      return { lines: [`小貓說：${BLANK}`, `原因：找不到叫「${v.list_name}」的清單`] };
    }
    return { lines: [`小貓說：「${itemOf(LISTS.scores, v.idx_val)}」`] };
  },

  /* M06-1 清單四種操作 */
  add_val: (v) => {
    const list: (string | number)[] = [90, 80, 75];
    const lines = [`一開始 ${showList(list)}`];
    list.push(v.add_val);
    lines.push(`添加後 ${showList(list)}`);
    const ins = toNumber(v.ins_idx);
    if (ins >= 1 && ins <= list.length + 1) list.splice(ins - 1, 0, 95);
    lines.push(`插入後 ${showList(list)}`);
    const rep = toNumber(v.rep_idx);
    if (rep >= 1 && rep <= list.length) list[rep - 1] = 100;
    lines.push(`替換後 ${showList(list)}`);
    const del = toNumber(v.del_idx);
    if (del >= 1 && del <= list.length) list.splice(del - 1, 1);
    lines.push(`刪除後 ${showList(list)}`);
    return {
      lines,
      vars: [{ name: '清單長度', value: list.length }],
    };
  },

  /* M06-2 依序讀取 30 筆 */
  init_seat: (v) => {
    let seat = toNumber(v.init_seat);
    const said: (string | number)[] = [];
    for (let i = 0; i < times(v.loop_times); i++) {
      seat += toNumber(evaluate(v.step_inc, { 座號: seat }));
      said.push(evaluate(v.read_var, { 座號: seat }));
    }
    const valid = said.filter((s) => toNumber(s) >= 1 && toNumber(s) <= 30).map(toNumber);
    const unique = new Set(valid).size;
    const head = said.slice(0, 4).join('、');
    const tail = said.length > 4 ? `…最後讀第 ${said[said.length - 1]} 項` : '';
    return {
      lines: [
        said.length ? `依序讀第 ${head} 項${tail}` : '一項都沒讀到',
        `讀到 ${unique} 位不同同學的成績`,
        `說出空白 ${said.length - valid.length} 次`,
      ],
      vars: [
        { name: '座號', value: seat },
        { name: '已讀取人數', value: unique },
      ],
    };
  },

  /* M07-1 簡譜換算 */
  n_do: (v) => {
    const map: Env = { 1: v.n_do, 5: v.n_sol, 6: v.n_la };
    const count = times(evaluate(v.flow_len, { '清單 小星星 的長度': 7 }));
    const score = [1, 1, 5, 5, 6, 6, 5].map((n) => map[n]);
    const played = Array.from({ length: count }, (_, i) => score[i] ?? BLANK);
    return {
      lines: [
        `前 7 個音：${played.slice(0, 7).map(noteName).join(' ')}`,
        `一共重複 ${count} 次${count > 7 ? `，後面 ${count - 7} 次沒有音可以彈` : ''}`,
      ],
      notes: played.slice(0, 7).map(toNumber),
    };
  },

  /* M07-2 自動演奏 */
  s_init: (v) => {
    const lenEnv: Env = { '清單 小星星 的長度': 7 };
    let pos = toNumber(evaluate(v.s_init, lenEnv));
    const count = times(evaluate(v.s_len, lenEnv));
    const played: (string | number)[] = [];
    for (let i = 0; i < count; i++) {
      pos += toNumber(evaluate(v.s_step, lenEnv));
      played.push(
        evaluate(v.s_item, {
          ...lenEnv,
          '小星星 的第 1 項': LISTS.twinkle[0],
          '小星星 的第 第幾個音 項': itemOf(LISTS.twinkle, pos),
        })
      );
    }
    const beat = toNumber(evaluate(v.s_beat, lenEnv));
    const shown = played.slice(0, 7).map(noteName).join(' ');
    return {
      lines: [
        `彈出來：${shown || '沒有聲音'}${count > 7 ? ` …（共 ${count} 次）` : ''}`,
        `每個音 ${beat} 拍${beat === 0 ? '，短到聽不見' : ''}`,
      ],
      notes: beat > 0 ? played.slice(0, 7).map(toNumber) : [],
      vars: [
        { name: '第幾個音', value: pos },
        { name: '節拍', value: beat },
      ],
    };
  },

  /* M08-1 總分累加 */
  sum_init: (v) => {
    const lenEnv: Env = { '清單 成績單 的長度': LISTS.grades.length };
    let total = toNumber(evaluate(v.sum_init, lenEnv));
    let idx = toNumber(evaluate(v.idx_init, lenEnv));
    const count = times(evaluate(v.loop_cnt, lenEnv));
    const from = idx + 1;
    for (let i = 0; i < count; i++) {
      idx += 1;
      total += toNumber(
        evaluate(v.add_item, {
          ...lenEnv,
          '成績單 的第 1 項': LISTS.grades[0],
          '成績單 的第 第幾項 項': itemOf(LISTS.grades, idx),
        })
      );
    }
    return {
      lines: [
        `迴圈跑了 ${count} 圈，第幾項從 ${range(from, idx)}`,
        `總分 ＝ ${total}`,
      ],
      vars: [
        { name: '總分', value: total },
        { name: '第幾項', value: idx },
      ],
    };
  },

  /* M08-2 平均與字串組合 */
  prefix_txt: (v) => {
    const env: Env = {
      總分: 2025,
      第幾項: 25,
      '清單 成績單 的長度': 25,
      成績單: LISTS.grades.slice(0, 3).join(' ') + ' …',
    };
    const numer = toNumber(evaluate(v.numer, env));
    const denom = toNumber(evaluate(v.denom, env));
    const avg = denom === 0 ? '無限大' : String(Math.round((numer / denom) * 100) / 100);
    return {
      lines: [`小貓說：「${v.prefix_txt} ${avg} ${v.suffix_txt}」`],
      vars: [
        { name: '總分', value: numer },
        { name: '除數', value: denom },
        { name: '平均', value: avg },
      ],
    };
  },

  /* M09-1 建立名單 */
  clear_list: (v) => {
    const list: (string | number)[] = v.clear_list === '全班同學' ? [] : ['上次剩的 8', '上次剩的 15'];
    let seat = 0;
    for (let i = 0; i < times(v.total_stu); i++) {
      seat += 1;
      list.push(evaluate(v.push_var, { 座號: seat, 抽出座號: BLANK, 全班同學: list.length }));
    }
    const shown = list.length > 6 ? [...list.slice(0, 4), '…', list[list.length - 1]] : list;
    return {
      lines: [`全班同學 ${showList(shown)}`, `清單長度 ${list.length}`],
      vars: [
        { name: '座號', value: seat },
        { name: '清單長度', value: list.length },
      ],
    };
  },

  /* M09-2 抽籤（用固定的幾個亂數，讓同一份程式每次結果相同，方便比較） */
  draw_cnt: (v) => {
    const pool = Array.from({ length: 26 }, (_, i) => i + 1);
    const rolls = [0.27, 0.27, 0.96, 0.99];
    const drawn: (string | number)[] = [];
    for (let i = 0; i < times(v.draw_cnt); i++) {
      const max = toNumber(evaluate(v.rand_max, { '清單 全班同學 的長度': pool.length }));
      const lo = Math.min(1, max);
      const hi = Math.max(1, max);
      const picked = lo + Math.floor(rolls[i % rolls.length] * (hi - lo + 1));
      const env: Env = { 抽出座號: picked, 座號: 26, '清單 全班同學 的長度': pool.length };
      drawn.push(itemOf<string | number>(pool, evaluate(v.say_idx, env)));
      const del = toNumber(evaluate(v.del_picked, env));
      if (del >= 1 && del <= pool.length) pool.splice(del - 1, 1);
    }
    const named = drawn.filter((d) => d !== BLANK);
    const dup = named.length - new Set(named).size;
    return {
      lines: [
        `抽出：${drawn.slice(0, 8).join('、') || '沒有人'}${drawn.length > 8 ? ` …共 ${drawn.length} 次` : ''}`,
        dup > 0 ? `有 ${dup} 次抽到重複的人` : '沒有重複',
        `抽到空白 ${drawn.length - named.length} 次`,
        `名單剩下 ${pool.length} 人，抽中的人${named.some((n) => pool.includes(Number(n))) ? '還留在名單裡' : '都已移出名單'}`,
      ],
      vars: [
        { name: '抽出人數', value: drawn.length },
        { name: '名單剩餘', value: pool.length },
      ],
    };
  },

  /* M10 變數適用範圍 */
  scope_opt: (v) => {
    const shared = v.scope_opt !== '僅適用當前角色';
    const start = toNumber(v.init_zero);
    const counters = [start, start];
    const said: string[] = [];
    [0, 0, 1].forEach((cat) => {
      const slot = shared ? 0 : cat;
      counters[slot] += toNumber(evaluate(v.add_one, { 被點幾下: counters[slot] }));
      said.push(`點 ${cat === 0 ? 'A' : 'B'} 貓 → 說「${evaluate(v.say_var, { 被點幾下: counters[slot] })}」`);
    });
    return {
      lines: said,
      vars: shared
        ? [{ name: '共用 被點幾下', value: counters[0] }]
        : [
            { name: 'A貓 被點幾下', value: counters[0] },
            { name: 'B貓 被點幾下', value: counters[1] },
          ],
    };
  },

  /* M11-1 戰車方向與巡邏 */
  deg_up: (v) => {
    const max = toNumber(v.rand_3);
    const dirs: string[] = [];
    for (let r = Math.min(0, max); r <= Math.max(0, max) && dirs.length < 200; r++) {
      const h = heading(toNumber(v.mult_90) * r);
      if (!dirs.includes(h)) dirs.push(h);
    }
    const shown = dirs.length > 6 ? [...dirs.slice(0, 5), `…共 ${dirs.length} 種`] : dirs;
    const repeated = Math.abs(max) + 1 > dirs.length ? '（有方向被重複抽到）' : '';
    return {
      lines: [
        `按上鍵：車頭${heading(v.deg_up)}`,
        `按左鍵：車頭${heading(v.deg_left)}`,
        `敵車會走的方向：${shown.join('、')}${repeated}`,
        v.edge_bounce === '碰到邊緣就反彈' ? '敵車到邊緣：彈回來' : '敵車到邊緣：卡在牆邊不動',
      ],
    };
  },

  /* M11-2 發射子彈 */
  init_hide: (v) => {
    const dir = evaluate(v.tank_dir, { '我方戰車 的 方向': 90 });
    const spot =
      v.goto_tank === '我方戰車' ? '我方砲口' : v.goto_tank === '敵方戰車' ? '敵方戰車身上' : '原地沒有移動';
    return {
      lines: [
        v.init_hide === '隱藏' ? '開始時：看不到子彈' : '開始時：子彈就停在畫面上',
        `子彈出現位置：${spot}`,
        `戰車朝右，子彈飛的方向：${heading(dir)}`,
        v.touch_edge === '碰到 邊緣 ?' ? '飛到邊緣後消失' : '飛到邊緣後停不下來，一直沒消失',
      ],
    };
  },

  /* M12 受擊三次 */
  hit_init: (v) => {
    const lines: string[] = [];
    if (v.touch_bullet !== '碰到 子彈 ?') {
      return { lines: ['第 1～3 次被擊中：完全沒反應', '敵車一直都在'] };
    }
    let hits = toNumber(v.hit_init);
    let goneAt = 0;
    const max = evaluate(v.max_hits);
    for (let i = 1; i <= 6 && !goneAt; i++) {
      hits += 1;
      if (String(hits) === String(max) && v.vanish_act === '隱藏') goneAt = i;
    }
    const fx = v.fx_ghost === '幻影' ? '越來越透明' : v.fx_ghost === '顏色' ? '一直變顏色' : '外觀沒變化';
    lines.push(`每次被擊中：${fx}`);
    lines.push(goneAt ? `被擊中第 ${goneAt} 次時消失` : '打了 6 次還是沒有消失');
    return {
      lines,
      vars: [
        { name: '受擊次數', value: hits },
        { name: '判定上限', value: String(max) },
      ],
    };
  },

  /* M13 分身 */
  master_hide: (v) => {
    const masterVisible = v.master_hide !== '隱藏';
    let id = toNumber(v.id_init);
    const start = id;
    const ids: number[] = [];
    if (v.clone_self === '自己') {
      for (let i = 0; i < times(v.clone_cnt); i++) ids.push((id += 1));
    }
    // 分身會繼承本尊當下的顯示狀態
    const clonesVisible = v.clone_show === '顯示' || (masterVisible && v.clone_show !== '隱藏');
    const seen = (clonesVisible ? ids.length : 0) + (masterVisible ? 1 : 0);
    const speech = ids.map((n) => evaluate(v.say_id, { 編號: n }));
    const same = new Set(speech).size <= 1 && speech.length > 1;
    return {
      lines: [
        `畫面上看得到 ${seen} 隻貓${masterVisible ? '，其中 1 隻是本尊' : ''}`,
        !clonesVisible || ids.length === 0
          ? '沒有分身在說話'
          : same
            ? `每一隻都說「${speech[0]}」`
            : `分身說的編號：${range(start + 1, id)}`,
      ],
      vars: [
        { name: '編號', value: id },
        { name: '可見角色', value: seen },
      ],
    };
  },

  /* M14-1 螞蟻搬乳酪 */
  touch_cheese: (v) => {
    if (v.touch_cheese !== '碰到 乳酪 ?') {
      return { lines: ['螞蟻走過乳酪卻沒有停下來', '洞口的乳酪：0 塊'] };
    }
    const toHole = v.face_hole === '洞口';
    const arrive = toHole && v.touch_hole === '碰到 洞口 ?';
    const pen = v.pen_down === '下筆';
    return {
      lines: [
        toHole ? '螞蟻朝洞口走' : '螞蟻沒有朝洞口走',
        arrive ? '到洞口就停下來' : '沒有在洞口停下來',
        v.msg_food === '找到食物' ? '乳酪收到廣播，跟著螞蟻走' : '乳酪沒收到廣播，留在原地',
        !pen ? '地上沒有搬運軌跡' : v.pen_up === '停筆' ? '地上有一條搬運軌跡' : v.pen_up === '筆跡全部清除' ? '軌跡畫好後又全部不見' : '到洞口後還繼續畫線',
      ],
    };
  },

  /* M14-2 白鍵 */
  w_count: (v) => {
    const count = times(v.w_count);
    const xs = Array.from({ length: count }, (_, i) =>
      toNumber(v.x_origin) + toNumber(v.x_step) * toNumber(evaluate(v.x_id, { 編號: i + 1 }))
    );
    const out = xs.filter((x) => x < -240 || x > 240).length;
    const stacked = xs.length - new Set(xs).size;
    const place = xs.length === 0
      ? '沒有任何琴鍵'
      : stacked > 0
        ? `${xs.length} 個琴鍵全部疊在 x = ${xs[0]}`
        : `${xs.length} 個琴鍵從 x = ${xs[0]} 排到 x = ${xs[xs.length - 1]}`;
    return {
      lines: [
        place,
        out > 0 ? `有 ${out} 個跑出畫面` : '全部都在畫面內',
        v.w_pitch === '白鍵音階 的第 編號 項' ? '每個鍵發出自己的音' : '按每個鍵都聽不到正確的音',
      ],
    };
  },

  /* M20-2 防禦無人機 */
  fw_hide: (v) => {
    const virus = ['木馬', '蠕蟲', '勒索軟體', '間諜程式'];
    const count = times(evaluate(v.fw_len, { '清單 病毒清單 的長度': virus.length }));
    const masterVisible = v.fw_hide !== '隱藏';
    const visible = v.fw_show === '顯示' || (masterVisible && v.fw_show !== '隱藏');
    const caught = Array.from({ length: count }, (_, i) =>
      evaluate(v.fw_item, {
        '病毒清單 的第 1 項': virus[0],
        '病毒清單 的第 編號 項': itemOf(virus, i + 1),
        '清單 病毒清單 的長度': virus.length,
      })
    );
    return {
      lines: [
        `看得到 ${(visible ? count : 0) + (masterVisible ? 1 : 0)} 架無人機${masterVisible ? '，其中 1 架是沒有任務的本尊' : ''}`,
        visible && caught.length ? `已攔截：${caught.join('、')}` : '沒有無人機回報攔截結果',
      ],
    };
  },

  /* S02-1 洗牌 */
  shuf_cnt: (v) => {
    const pile = Array.from({ length: 13 }, (_, i) => i + 1);
    const out: (string | number)[] = [];
    const rolls = [0.5, 0.5, 0.95, 0.1, 0.75, 0.3];
    const count = times(v.shuf_cnt);
    for (let i = 0; i < count; i++) {
      const sizes: Env = { '清單 牌堆 的長度': pile.length, '清單 洗牌 的長度': out.length };
      const max = toNumber(evaluate(v.pile_len, sizes));
      const lo = Math.min(1, max);
      const pos = lo + Math.floor(rolls[i % rolls.length] * (Math.max(1, max) - lo + 1));
      const env: Env = {
        ...sizes,
        第幾張牌: pos,
        '牌堆 的第 第幾張牌 項': itemOf(pile, pos),
        '洗牌 的第 1 項': itemOf(out, 1),
      };
      out.push(evaluate(v.picked_card, env));
      const del = toNumber(evaluate(v.del_pile_idx, env));
      if (del >= 1 && del <= pile.length) pile.splice(del - 1, 1);
    }
    const real = out.filter((c) => c !== BLANK && Number(c) >= 1 && Number(c) <= 13);
    const inOrder = real.length > 1 && real.every((c, i) => Number(c) === i + 1);
    return {
      lines: [
        `洗牌 ${showList(out.slice(0, 6))}${out.length > 6 ? ` …共 ${out.length} 張` : ''}`,
        `有 ${new Set(real).size} 張不同的牌、${out.length - real.length} 張空白${inOrder ? '，順序完全沒洗到' : ''}`,
        `牌堆還剩 ${pile.length} 張`,
      ],
      vars: [
        { name: '洗牌長度', value: out.length },
        { name: '牌堆剩餘', value: pile.length },
      ],
    };
  },

  /* S02-2 發牌（只用 3 張牌示範） */
  msg_name: (v) => {
    const deck: (string | number)[] = [7, 2, 11];
    const shown: (string | number)[] = [];
    let hiddenAt = 0;
    for (let click = 1; click <= 4 && !hiddenAt; click++) {
      if (v.msg_name === '發牌') {
        shown.push(evaluate(v.costume_top, { '洗牌 的第 1 項': itemOf(deck, 1), '牌堆 的第 1 項': BLANK, 第幾張牌: 1 }));
      }
      const del = toNumber(v.del_top);
      if (del >= 1 && del <= deck.length) deck.splice(del - 1, 1);
      if (String(deck.length) === v.empty_zero) hiddenAt = click;
    }
    return {
      lines: [
        '洗好的牌 ［7, 2, 11］',
        shown.length ? `依序翻出：${shown.join('、')}` : '撲克牌沒有收到廣播，一張都沒翻',
        hiddenAt ? `發了 ${hiddenAt} 張後牌背消失` : '牌發完了，牌背還在',
      ],
    };
  },

  /* S03-1 黑鍵格數 */
  slot_do_s: (v) => {
    const gaps: Record<number, string> = {
      1: 'DO 和 RE 中間',
      2: 'RE 和 MI 中間',
      3: 'MI 和 FA 中間（這裡沒有黑鍵）',
      4: 'FA 和 SOL 中間',
      5: 'SOL 和 LA 中間',
      6: 'LA 和 SI 中間',
      7: 'SI 和 DO2 中間（這裡沒有黑鍵）',
      8: 'DO2 和 RE2 中間',
      9: 'RE2 和 MI2 中間',
    };
    const at = (s: string) => gaps[toNumber(s)] ?? '琴鍵外面';
    return {
      lines: [`DO# 放在 ${at(v.slot_do_s)}`, `FA# 放在 ${at(v.slot_fa_s)}`, `DO#2 放在 ${at(v.slot_do2_s)}`],
    };
  },

  /* S03-2 黑鍵分身定位 */
  top_layer: (v) => {
    const slots = Array.from({ length: 7 }, (_, i) => {
      const id = i + 1;
      const extra =
        id < toNumber(v.cond_first) ? 0 : id < toNumber(v.cond_second) ? toNumber(v.offset_one) : toNumber(v.offset_two);
      return Math.round((id + extra / 31) * 100) / 100;
    });
    const target = [1, 2, 4, 5, 6, 8, 9];
    const wrong = slots.map((s, i) => (s === target[i] ? 0 : i + 1)).filter(Boolean);
    return {
      lines: [
        v.top_layer === '最上' ? '黑鍵疊在白鍵上面' : '黑鍵被白鍵蓋住，看不到',
        `7 個黑鍵依序在第 ${slots.join('、')} 格`,
        wrong.length ? `編號 ${wrong.join('、')} 的黑鍵沒對準` : '每個黑鍵都對準了',
      ],
    };
  },

  /* S04-1 跨欄 */
  scroll_dir: (v) => {
    const run: Record<string, string> = { 左: '選手看起來往前跑', 右: '選手看起來在倒退跑' };
    return {
      lines: [
        `背景往${v.scroll_dir}移動：${run[v.scroll_dir] ?? '選手沒有往前跑的感覺'}`,
        v.jump_yes === '是' ? '按空白鍵：偵測到選手在跳' : '按空白鍵：程式以為選手沒跳，撞到欄架',
        v.hurdle_var === '跨欄數目' ? '越過 3 個欄架：跨欄數目 ＝ 3' : '越過 3 個欄架：跨欄數目 ＝ 0',
      ],
    };
  },

  /* S04-2 微型資料庫 */
  last_idx: (v) => {
    const list = [90, 80, 75];
    const del = toNumber(evaluate(v.last_idx, { '求清單的長度 清單 班級學生成績': list.length }));
    const lines = ['一開始 ［90, 80, 75］'];
    if (del >= 1 && del <= list.length) list.splice(del - 1, 1);
    lines.push(`按刪除後 ${showList(list)}`);
    const saved = v.db_comp === '微型資料庫1';
    const loaded = saved && v.init_ev === 'Screen1.初始化' && v.tag_name === '倉庫1';
    lines.push(`關掉 App 再打開 ${loaded ? showList(list) : '［空的清單］'}`);
    return {
      lines,
      vars: [
        { name: '清單長度', value: list.length },
        { name: '儲存標籤', value: v.tag_name || '（未設）' },
      ],
    };
  },
};

/** 用這組積木執行一次；沒有對應模擬的關卡回傳 null */
export function runLab(values: Values): LabRunResult | null {
  const key = Object.keys(values).find((k) => k in SIMS);
  return key ? SIMS[key](values) : null;
}
