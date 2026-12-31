/* =====================================================================
   全站共用計分規則（單一來源）
   ---------------------------------------------------------------------
   ★ 學生頁與教師後台都呼叫這裡，不要在各頁自己寫死門檻。
   ★ 一學期 100 顆星：
        閱讀測驗 30  每一節／整章挑戰依最佳正確率給 1～3⭐（10 個）
        運算思維 20  每完成一題 2⭐（10 題）
        程式設計 50  拼流程圖是必經步驟、不另外給星；積木拼圖三題：
                     基本題 2⭐（＝通關）、變化題①② 依難度各 1 或 2⭐
     🧠 概念星（概念檢測，每關最多 3⭐）另外顯示，不算在 100 裡。
   ★ 程式的星數不是學生寫進去的，是由他存下來的程式現算（shared/puzzlestars.js）。
   ===================================================================== */
window.GRADING = {
  /** 閱讀測驗：依「單一章節最佳正確率(%)」給星。完成即至少 1 星 */
  ethicsStar: function (rate) {
    rate = Number(rate) || 0;
    if (rate >= 90) return 3;
    if (rate >= 75) return 2;
    return 1;
  },

  /* 積木拼圖每一關三題各給幾顆星（沒列出來的關卡用 PUZZLE_STARS）。
     下學期第 6～9 關的基本題分兩段：前半段 1⭐、做完再 1⭐，合計還是 2⭐。
     下學期第 5、10 關不寫程式：流程圖 2⭐＋實作體驗 2⭐。
     ⚠️ 和 shared/puzzlejudge.js 的 WEIGHTS、WEIGHTS_T1 是同一張表，要改兩邊一起改。 */
  PUZZLE_STARS: [2, 1, 1],
  PUZZLE_MAX: 4,
  PUZZLE_WEIGHTS: {
    '4-2-3': [2, 1, 2], '4-3-1': [2, 1, 2], '6-2-1': [2, 2, 2], '6-2-2': [2, 2, 2], '6-3-1': [2, 2, 2], '6-3-2': [2, 2, 2],
    '2-1-4': [2, 1, 2], '2-2-1': [2, 1, 2], '2-1-5': [2, 2, 2], '2-2-2': [2, 2, 2], '2-3-1': [2, 2, 2], '2-3-2': [2, 2, 2]
  },
  star100: function () { return true; },
  puzzleWeights: function (unitId) { return this.PUZZLE_WEIGHTS[unitId] || this.PUZZLE_STARS; },
  /** 這一關最多幾顆星 */
  unitMax: function (unitId) { return this.puzzleWeights(unitId).reduce(function (a, b) { return a + b; }, 0); },

  /** 運算思維：每完成一題 +2 星 */
  thinkingStars: function (completedCount) { return (Number(completedCount) || 0) * 2; },

  /* 流程圖不另外給星（留著這幾個名字，呼叫端才不用分兩種寫法） */
  FLOWCHART_PER_UNIT: 0,
  flowchartStars: function () { return 0; },

  /** 各模組的星數上限（進度條的分母） */
  moduleMax: function (units, unitIds) {
    var self = this, ids = unitIds || (((window.CONFIG || {}).UNITS) || []).map(function (u) { return u[0]; });
    return { flowchart: 0, scratch: ids.reduce(function (a, id) { return a + self.unitMax(id); }, 0) };
  },

  /* ===================================================================
     各模組的「目前星數」—— 全站唯一算法
     -------------------------------------------------------------------
       ethics   加總 units[章].star（沒有逐章資料才用匯總欄位 stars）
       thinking 完成題數 × 2（units、history、level 三個地方取多的，同一題只算一次）
       scratch  加總 unitStars[關]（由 PUZZLESTARS.apply 算好放進來的）
       concept  由 modules.scratch.quiz 現算（不算在 100 顆裡）
     =================================================================== */
  STAR_MODULES: ['ethics', 'thinking', 'scratch'],

  moduleStars: function (mods, key, history) {
    mods = mods || {};
    if (key === 'concept') return this.quizTotal((mods.scratch || {}).quiz).stars;
    if (key === 'flowchart') return 0;
    var d = mods[key] || {}, own = Object.prototype.hasOwnProperty, st = Number(d.stars) || 0, k, v, sum = 0, n = 0;
    if (key === 'ethics' && d.units && typeof d.units === 'object') {
      for (k in d.units) {
        if (!own.call(d.units, k)) continue;
        v = Math.min(3, Number(d.units[k] && d.units[k].star) || 0);
        if (v > 0) { sum += v; n++; }
      }
      if (n) st = sum;
      return Math.min(30, st);
    }
    if (key === 'thinking') return Math.min(20, this.thinkingStars(this.thinkingCount(d, history)) || st);
    if (key === 'scratch') {
      var max = this.moduleMax().scratch || 50;
      if (d.unitStars && typeof d.unitStars === 'object') {
        for (k in d.unitStars) {
          if (!own.call(d.unitStars, k)) continue;
          v = Math.min(this.unitMax(k), Number(d.unitStars[k]) || 0);
          if (v > 0) { sum += v; n++; }
        }
        if (n) st = sum;
      }
      return Math.min(max, st);
    }
    return st;
  },
  /** 運算思維完成幾題 */
  thinkingCount: function (d, history) {
    d = d || {};
    var seen = {}, cnt = 0, k;
    var mark = function (id) { if (id != null && !seen[String(id)]) { seen[String(id)] = 1; cnt++; } };
    (Array.isArray(history) ? history : []).forEach(function (h) {
      if (h && h.module === 'thinking') mark(h.challenge != null ? h.challenge : h.unit);
    });
    if (d.units && typeof d.units === 'object' && !Array.isArray(d.units)) {
      for (k in d.units) if ((Number(d.units[k] && d.units[k].star) || 0) > 0) mark(k);
    }
    return Math.max(cnt, Number(d.level) || 0);
  },

  /** 這一關算不算「通關」：閱讀 ≥1⭐、運算思維完成、程式 ≥2⭐（不寫程式的關看實作體驗） */
  unitCleared: function (mods, key, unitId, history) {
    if (key === 'scratch') {
      var m = (mods || {}).scratch || {};
      if (!this.GATE.needsUpload(unitId)) return this.GATE.played(unitId, m.play, m.unitStars);
      return (Number((m.unitStars || {})[unitId]) || 0) >= this.GATE.PASS_STARS;
    }
    if (key === 'flowchart') return ((((mods || {}).flowchart || {}).units) || []).map(String).indexOf(String(unitId)) >= 0;
    return this.unitStar(mods, key, unitId, history) > 0;
  },
  /** 某一科某一關拿了幾顆 */
  unitStar: function (mods, key, unitId, history) {
    var m = (mods || {})[key] || {};
    if (key === 'ethics') { var u = (m.units || {})[unitId]; return Math.min(3, Number(u && u.star) || 0); }
    if (key === 'thinking') {
      var hit = (Array.isArray(history) ? history : []).some(function (h) {
        return h && h.module === 'thinking' && String(h.challenge != null ? h.challenge : h.unit) === String(unitId);
      }) || (!Array.isArray(m.units) && (Number(((m.units || {})[unitId] || {}).star) || 0) > 0);
      return hit ? this.thinkingStars(1) : 0;
    }
    if (key === 'scratch') return Math.min(this.unitMax(unitId), Number((m.unitStars || {})[unitId]) || 0);
    if (key === 'concept') return this.quizStars(((mods || {}).scratch || {}).quiz, String(unitId));
    return 0;
  },
  /** 學生總星數（滿分 100；概念星不算在內）。keys：只算哪幾科 */
  totalStars: function (doc, keys) {
    var mods = (doc && doc.modules) || {}, self = this, hist = (doc && doc.history) || [];
    return (keys || this.STAR_MODULES).reduce(function (a, k) { return a + self.moduleStars(mods, k, hist); }, 0);
  },

  /* ── 🧠 概念星（概念檢測）─────────────────────────────
     五題開放式作答，講到幾題就給幾顆（本機關鍵字判定，shared/answer.js）。
     ⚠️ 不另外存：每次讀進度時從 modules.scratch.quiz 的分數現算，沒有第二份資料會對不起來。
     ⚠️ 可以一直重寫到過為止 —— 它是「成就」，不是「通行證」，依序開放不看它。 */
  QUIZ_PASS: 3,          // 五題講到幾題才能往下走（＝第 1 顆概念星）
  QUIZ_FULL: 4,          // 講到幾題才拿得到第 2 顆概念星（五題全講到＝3 顆）
  quizStars: function (quiz, unitId) {
    var q = (quiz || {})[unitId], n = q && typeof q.score === 'number' ? q.score : -1;
    if (n >= 5) return 3;
    if (n >= this.QUIZ_FULL) return 2;
    if (n >= this.QUIZ_PASS) return 1;
    return 0;
  },
  quizTotal: function (quiz) {
    var total = 0, done = 0, self = this;
    Object.keys(quiz || {}).forEach(function (k) { var s = self.quizStars(quiz, k); if (s > 0) { total += s; done++; } });
    return { stars: total, done: done };
  },

  /**
   * 拿來「算每週星數」的歷程（每週評分、成長曲線、即時看板、闖關基地的本週星數都用這一份）。
   * ★ 歷程是學生瀏覽器寫得進去的清單，所以：
   *     程式設計的得星一律用 PUZZLESTARS.apply 算出來的 scratchVerified.gains；
   *     其他科用 capHistory 夾在「現在實際的星數」以內。
   */
  statHistory: function (doc) {
    doc = doc || {};
    var CF = (typeof window !== 'undefined' && window.CONFIG) || {}, gains = (doc.scratchVerified || {}).gains || [];
    return this.capHistory(doc, CF).filter(function (h) { return !(h && h.module === 'scratch' && !h.kind); })
      .concat(gains.map(function (g) { return { module: 'scratch', unit: g.unit, kind: 'puzzle', at: Number(g.at) || 0, stars: Number(g.stars) || 0, got: g.star }; }));
  },
  /** 歷程的 stars 是「這一次比之前多拿幾顆」⇒ 同一關加起來一定等於現在的星數，多出來的不算（先到先算）。
      不刪任何一筆，只把多出來的改成 0，教師後台的明細照樣看得到。 */
  capHistory: function (doc, cfg) {
    var self = this, mods = (doc && doc.modules) || {}, R = (cfg && cfg.ROUTE) || {};
    var eth = {}, scr = {}, left = {};
    (R.stages || []).forEach(function (s) {
      (s.sections || []).concat(s.extraSections || []).forEach(function (x) { eth[x] = 1; });
    });
    (((R.final || {}).challenges) || []).forEach(function (x) { eth[x] = 1; });
    ((cfg && cfg.UNITS) || []).forEach(function (u) { scr[u[0]] = 1; });
    var star = function (m, u) { return Number((((mods[m] || {}).units || {})[u] || {}).star) || 0; };
    var limit = function (h, u) {
      if (h.module === 'ethics') return eth[u] ? Math.min(3, star('ethics', u)) : 0;
      if (h.module === 'thinking') return (/^([1-9]|10)$/.test(u) && (star('thinking', u) > 0 || !(mods.thinking || {}).units)) ? self.thinkingStars(1) : 0;
      if (h.module === 'scratch' && h.kind === 'quiz') return scr[u] ? self.quizStars((mods.scratch || {}).quiz, u) : 0;
      return 0;
    };
    return (Array.isArray(doc && doc.history) ? doc.history : [])
      .map(function (h, i) { return { h: h, i: i }; })
      .sort(function (a, b) { return ((Number(a.h && a.h.at) || 0) - (Number(b.h && b.h.at) || 0)) || (a.i - b.i); })
      .map(function (x) {
        var h = x.h;
        if (!h || typeof h !== 'object') return null;
        var u = String(h.unit != null ? h.unit : (h.challenge != null ? h.challenge : (h.chapter || '')));
        var k = h.module + '|' + (h.kind || '') + '|' + u;
        if (left[k] == null) left[k] = limit(h, u);
        var want = Math.max(0, Number(h.stars) || 0), give = Math.min(want, left[k]);
        left[k] -= give;
        return give === h.stars ? h : Object.assign({}, h, { stars: give });
      })
      .filter(Boolean);
  },

  scratchTotal: function (unitStars) {
    var total = 0, done = 0;
    for (var k in (unitStars || {})) { var s = Number(unitStars[k]) || 0; if (s > 0) { total += s; done++; } }
    return { stars: total, done: done };
  },

  /** 全部關卡是不是直接開放（config.js 的 UNLOCK_BY_ROUTE 沒打開 ⇒ 全部開放） */
  openAll: function (cfg) { return ((cfg || window.CONFIG) || {}).UNLOCK_BY_ROUTE !== true; },

  /* ===================================================================
     依序開放（UNLOCK_BY_ROUTE 打開時才有作用）
       第 N 關通關（程式 ≥ 2⭐；不寫程式的關看「實作體驗」做完沒）才開第 N+1 關。
       每一個 Stage 的門由 shared/route.js 決定；老師可以在教師後台放行。
     =================================================================== */
  GATE: {
    PASS_STARS: 2,
    PLAY_FULL: 4,
    /** 這一關有沒有積木程式要寫（{學期}/config.js 的 NO_UPLOAD 列出不寫程式的關卡） */
    needsUpload: function (unitId) {
      return (((typeof window !== 'undefined' && window.CONFIG) || {}).NO_UPLOAD || []).indexOf(String(unitId)) < 0;
    },
    played: function (unitId, playDone, unitStars) {
      return !!(playDone || {})[unitId] || (Number((unitStars || {})[unitId]) || 0) >= this.PLAY_FULL;
    },
    /** flowDone 傳 null ＝ 只看程式星數。unlocked＝老師放行的關卡（通行證，不給星） */
    cleared: function (unitId, flowDone, unitStars, playDone, unlocked) {
      if ((unlocked || {})[unitId]) return true;
      if (!this.needsUpload(unitId)) return this.played(unitId, playDone, unitStars);
      return (flowDone == null || !!flowDone[unitId]) && (Number((unitStars || {})[unitId]) || 0) >= this.PASS_STARS;
    },
    /** 目前最多可以進到第幾關（1 起算；0＝一關都不能進） */
    openUpTo: function (units, leadDone, flowDone, unitStars, playDone, unlocked) {
      if (!leadDone) return 0;
      units = units || [];
      for (var i = 0; i < units.length; i++) {
        if (!this.cleared(units[i].id, flowDone, unitStars, playDone, unlocked)) return i + 1;
      }
      return units.length;
    },

    isOpen: function (no, units, leadDone, flowDone, unitStars, playDone, unlocked) {
      return Number(no) <= this.openUpTo(units, leadDone, flowDone, unitStars, playDone, unlocked);
    },
    /** 進不去的原因（要講「還缺什麼」，不是只說被鎖住）。可以進去就回空字串 */
    reason: function (no, units, leadDone, flowDone, unitStars, playDone, unlocked) {
      if (!leadDone) return '要先完成前導教材「Scratch 清單學習機」，才能開始闖關。';
      if (this.isOpen(no, units, leadDone, flowDone, unitStars, playDone, unlocked)) return '';
      var open = this.openUpTo(units, leadDone, flowDone, unitStars, playDone, unlocked), u = units[open - 1] || {};
      var flow = flowDone == null || !!flowDone[u.id], stars = Number((unitStars || {})[u.id]) || 0;
      var lack = !this.needsUpload(u.id) ? '把最後的「實作體驗」做完'
        : !flow ? '拼出正確的流程圖' : '積木拼圖的基本題做對（' + this.PASS_STARS + '⭐，目前 ' + stars + '⭐）';
      return '關卡要照順序闖。請先完成第 ' + open + ' 關「' + (u.title || u.name || '') + '」：' + lack + '。';
    }
  }
};

(function () {
  /* 🔒 載入完就凍結，window 上這個名字也不能再指向別的東西 —— 擋的是在 Console 把計分函式換掉。
     只擋「網頁載入之後」才動手的；同一頁載入兩次時保留第一份。 */
  function __lockGlobal(g, name, obj) {
    (function freeze(o) {
      if (!o || (typeof o !== 'object' && typeof o !== 'function') || Object.isFrozen(o)) return;
      Object.freeze(o);
      Object.getOwnPropertyNames(o).forEach(function (k) {
        var d = Object.getOwnPropertyDescriptor(o, k);
        if (d && 'value' in d) freeze(d.value);
      });
    })(obj);
    try {
      Object.defineProperty(g, name, { value: obj, writable: false, configurable: false, enumerable: true });
    } catch (e) { /* 已經鎖過：保留第一份 */ }
  }
  __lockGlobal(window, 'GRADING', window.GRADING);
})();
