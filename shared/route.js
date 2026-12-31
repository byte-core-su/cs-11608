/* =====================================================================
   學習地圖的規則：現在走到哪一個 Stage、哪些關卡開放（上下學期共用）
   ---------------------------------------------------------------------
   ★ 路線的內容（每個 Stage 有哪幾關、運算思維要幾題、哪幾節閱讀）寫在 {學期}/config.js 的 ROUTE；
     這一支只負責判斷。闖關基地、關卡頁、閱讀測驗、運算思維、教師後台全部呼叫同一個 evaluate()。
   ★ 根目錄 config.js 的 UNLOCK_BY_ROUTE 沒打開 ⇒ 全部開放（openAll），地圖只是建議順序。
   ⚠️ 這是前端的鎖：擋得住一般操作，擋不住改程式的人。
      老師的放行（stage_pass_{學期}）存在名冊 roster/{學號}，只有老師寫得動。

   「完成」的定義：
     · 程式：2⭐ 以上（GATE.PASS_STARS）；不寫程式的關卡＝實作體驗做完
     · 閱讀：該小節（或整章挑戰）1⭐ 以上
     · 運算思維：完成題數（題號任選）
   ===================================================================== */
(function (global) {
  'use strict';

  function G() { return global.GRADING || null; }

  /** 這一關程式算不算完成 */
  function unitDone(id, d) {
    var g = G(), need = (g && g.GATE && g.GATE.PASS_STARS) || 2;
    var noUp = g && g.GATE && g.GATE.needsUpload ? !g.GATE.needsUpload(id) : false;
    if (noUp) return !!(d.play || {})[id] || (Number((d.unitStars || {})[id]) || 0) >= 4;
    return (Number((d.unitStars || {})[id]) || 0) >= need;
  }
  function secDone(id, d) { return (Number((d.secStars || {})[id]) || 0) >= 1; }

  function unitLabel(id, units) {
    for (var i = 0; i < (units || []).length; i++) {
      if (units[i][0] === id) return '程式第 ' + (i + 1) + ' 關';
    }
    return '程式 ' + id;
  }

  function evaluate(route, d, units) {
    if (!route || !route.stages || !route.stages.length) return null;
    d = d || {};
    var S = route.stages, pass = Number(d.stagePass) || 0;
    var out = { stage: 1, stageInfo: S[0], done: {}, final: { open: false, done: false },
                units: {}, assumeCleared: {}, thinkingMax: 0, sections: {},
                next: null, openAll: !!d.openAll, stagePass: pass };
    var thinkingCount = Number(d.thinking) || 0;
    var allUnits = [], allSecs = [];
    S.forEach(function (s) {
      allUnits = allUnits.concat(s.units || []);
      allSecs = allSecs.concat(s.sections || [], s.extraSections || []);
    });
    var challenges = (route.final && route.final.challenges) || [];

    if (out.openAll) {
      allUnits.forEach(function (u) { out.units[u] = true; });
      allSecs.concat(challenges).forEach(function (x) { out.sections[x] = true; });
      out.thinkingMax = Infinity;
      out.final.open = true;
    }

    var reached = true;          // 這個 Stage 的門開了沒
    for (var i = 0; i < S.length; i++) {
      var s = S[i], no = i + 1;
      // 老師放行到第 pass 個 Stage ⇒ 之前的 Stage 一律當作完成，這一個 Stage 的門打開
      var passed = no < pass, forced = no <= pass;
      if (!reached && !forced) break;
      out.stage = no; out.stageInfo = s;

      // ── 先做：運算思維上限、閱讀小節 ──
      if ((s.thinking || 0) > out.thinkingMax) out.thinkingMax = s.thinking;
      (s.sections || []).forEach(function (x) { out.sections[x] = true; });

      // ── 再做：程式（Stage 1 沒有「先做」，直接開）──
      var needT = s.thinking || 0;
      var preMissing = [];
      if (thinkingCount < needT) preMissing.push('運算思維再完成 ' + (needT - thinkingCount) + ' 題（目前 ' + thinkingCount + '／' + needT + '）');
      (s.sections || []).forEach(function (x) {
        if (!secDone(x, d)) preMissing.push('閱讀測驗 ' + x + ' 至少 1⭐');
      });
      var preOk = !preMissing.length || passed;
      if (preOk) {
        (s.units || []).forEach(function (u) { out.units[u] = true; });
        (s.extraSections || []).forEach(function (x) { out.sections[x] = true; });
      }

      // ── 這個 Stage 完成了沒 ──
      var unitMissing = (s.units || []).filter(function (u) { return !unitDone(u, d); });
      out.done[no] = preOk && !unitMissing.length;
      if (passed) {
        (s.units || []).forEach(function (u) { out.assumeCleared[u] = true; });
      }

      if (!preOk && !out.next) {
        out.next = { title: (s.icon || '') + ' Stage ' + no + ' 的程式關卡', missing: preMissing };
      } else if (preOk && unitMissing.length && !passed && !out.next) {
        var nxt = S[i + 1];
        out.next = { title: nxt ? ((nxt.icon || '') + ' Stage ' + (no + 1) + ' ' + nxt.name)
                                : ((route.final.icon || '') + ' ' + route.final.name),
                     missing: unitMissing.map(function (u) {
                       var g = G(), noUp = g && g.GATE && g.GATE.needsUpload && !g.GATE.needsUpload(u);
                       return unitLabel(u, units) + (noUp ? ' 完成實作體驗' : ' 達到 2⭐');
                     }) };
      }
      reached = out.done[no] || passed;
    }

    // ── Final：最後一個 Stage 完成，而且全部小節都 ≥1⭐ ──
    var lastDone = !!out.done[S.length] || pass > S.length;
    var secMissing = allSecs.filter(function (x) { return !secDone(x, d); });
    if (lastDone && (!secMissing.length || pass > S.length)) {
      out.final.open = true;
      out.stage = S.length + 1; out.stageInfo = route.final;
    } else if (lastDone && !out.next) {
      out.next = { title: (route.final.icon || '') + ' ' + route.final.name,
                   missing: secMissing.map(function (x) { return '閱讀測驗 ' + x + ' 至少 1⭐'; }) };
    }
    if (out.final.open) challenges.forEach(function (x) { out.sections[x] = true; });
    out.final.done = out.final.open && challenges.every(function (x) { return secDone(x, d); });
    if (out.openAll) out.next = null;
    return out;
  }

  /** 從 {學期}-progress 的文件（＋名冊）整理出 evaluate 要的資料 */
  function fromProgress(doc, roster, cfg) {
    var m = (doc && doc.modules) || {};
    var sc = m.scratch || {}, th = m.thinking || {}, et = m.ethics || {};
    var secStars = {};
    var eu = et.units || {};
    for (var k in eu) if (Object.prototype.hasOwnProperty.call(eu, k)) secStars[k] = Number((eu[k] || {}).star) || 0;
    var seen = {}, cnt = 0;
    var mark = function (id) { if (id != null && !seen[String(id)]) { seen[String(id)] = 1; cnt++; } };
    var tu = th.units || {};
    for (var t in tu) if (Object.prototype.hasOwnProperty.call(tu, t) && (Number((tu[t] || {}).star) || 0) > 0) mark(t);
    ((doc && doc.history) || []).forEach(function (h) {
      if (h && h.module === 'thinking') mark(h.challenge != null ? h.challenge : h.unit);
    });
    cnt = Math.max(cnt, Number(th.level) || 0);
    var g = G();
    return {
      unitStars: sc.unitStars || {}, play: sc.play || {},
      thinking: cnt, secStars: secStars,
      /* 名冊兩學期共用一份 ⇒ 上學期的放行記在別的欄位（config.js 的 ROUTE.passField），才不會帶到下學期 */
      stagePass: Number((roster || {})[(((cfg || global.CONFIG) || {}).ROUTE || {}).passField || 'stage_pass']) || 0,
      openAll: !!(g && g.openAll && g.openAll(cfg || global.CONFIG))
    };
  }

  /** 一步到位：給頁面用 */
  function forDoc(doc, roster, cfg) {
    cfg = cfg || global.CONFIG || {};
    if (!cfg.ROUTE) return null;
    return evaluate(cfg.ROUTE, fromProgress(doc, roster, cfg), cfg.UNITS);
  }

  /** 程式關卡：路線允許進到第幾關（1 起算；沒有路線或備課模式 ⇒ Infinity）。
      units 可以是 config 的 [[id,名稱]…]，也可以是頁面的 [{id,no}…]。
      ⚠️ 只是「路線」這一道門；「前一關要通關」那一道還是 GATE.openUpTo，頁面取兩者較小的。 */
  function unitCap(rt, units) {
    if (!rt || rt.openAll) return Infinity;
    var n = 0;
    for (var i = 0; i < (units || []).length; i++) {
      var id = units[i].id || units[i][0];
      if (rt.units[id]) n++; else break;
    }
    return n;
  }

  function taskCount(route, d) {
    if (!route || !route.stages) return { done: 0, total: 0 };
    d = d || {};
    var units = [], secs = [], thinkMax = 0;
    route.stages.forEach(function (s) {
      units = units.concat(s.units || []);
      secs = secs.concat(s.sections || [], s.extraSections || []);
      if ((s.thinking || 0) > thinkMax) thinkMax = s.thinking;
    });
    secs = secs.concat((route.final && route.final.challenges) || []);
    var done = units.filter(function (u) { return unitDone(u, d); }).length
             + Math.min(Number(d.thinking) || 0, thinkMax)
             + secs.filter(function (x) { return secDone(x, d); }).length;
    return { done: done, total: units.length + thinkMax + secs.length };
  }

  /** 給學生看的一句話：「🔒 📊 Stage 2 的程式關卡：還差 運算思維再完成 5 題、閱讀測驗 6-2 至少 1⭐」 */
  function lockText(rt) {
    if (!rt || !rt.next) return '';
    return '🔒 ' + rt.next.title + '：還差 ' + rt.next.missing.join('、');
  }

  global.ROUTE = { evaluate: evaluate, fromProgress: fromProgress, forDoc: forDoc, unitDone: unitDone,
                   unitCap: unitCap, lockText: lockText, taskCount: taskCount };
})(typeof window !== 'undefined' ? window : globalThis);
