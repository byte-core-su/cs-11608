/* =====================================================================
   闖關排行賽的題庫：從章節測驗的題庫檔抽出來
   ---------------------------------------------------------------------
   ★ 排行賽的對錯由 Apps Script 判，所以它要有自己的一份題庫 ——
     不能讓學生的瀏覽器告訴它「這一題是什麼、答案是什麼」。
     老師在教師後台「🏆 排行賽」按「匯入題庫」：老師的瀏覽器用這一支
     把題庫檔裡的題目抽出來，送給 Apps Script 存進 {TERM}-grader/arena_bank。
     ⇒ 改了題目，回後台再按一次「匯入題庫」就好，不必跑任何指令。
   ★ 抽法（gas/arena.test.js 會檢查）：
     · 同一題會出現在小節與整章挑戰 ⇒ 用 QSTAT.id 合併成一題（和題目分析頁同一把鑰匙）
     · units ＝ 參賽資格要通關的章節：每一章的小節，接著那一章的整章挑戰
     · 逐段閱讀啟用了（config.js 的 READ_MODE_FROM 到了）⇒ 抽 content/*.read.js 那一套，
       和學生平常做的是同一批題目；還沒啟用就抽原本那一套
   ⚠️ 內容和題庫檔一樣（題目、選項、答案雜湊），沒有多洩漏任何東西。
   用法：ARENABANK.build(window.QUIZ_CONTENT, window.QSTAT, term, ARENABANK.readOf(window.QUIZ_READ, CONFIG)) → { module, term, count, units, items }
   ===================================================================== */
(function (global) {
  'use strict';
  /** 逐段閱讀啟用了就回傳那一套題庫，還沒啟用回 null */
  function readOf(READ, cfg, today) {
    var from = String((cfg || {}).READ_MODE_FROM || '');
    if (!from || !READ || !READ.sections) return null;
    var d = today || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') >= from ? READ : null;
  }
  function build(C, QSTAT, term, read) {
    var byId = {}, order = [];
    (function walk(o) {
      if (!o || typeof o !== 'object') return;
      if (Array.isArray(o)) { o.forEach(walk); return; }
      if (typeof o.q === 'string' && Array.isArray(o.options)) {
        var id = QSTAT.id(o.q);
        if (id && !byId[id] && o.a) { byId[id] = { id: id, q: o.q, options: o.options.slice(), a: o.a }; order.push(id); }
        return;
      }
      Object.keys(o).forEach(function (k) { walk(o[k]); });
    })(read ? Object.keys(read.sections).map(function (k) { return read.sections[k].paras.map(function (p) { return p.qs; }); }) : (C || {}).chapters);
    var items = order.sort().map(function (k) { return byId[k]; });
    var units = [];
    ((C || {}).chapters || []).forEach(function (ch) {
      (ch.sections || []).forEach(function (s) { units.push(s.id); });
      if (ch.challenge) units.push(ch.challenge.id);
    });
    return { module: (C || {}).moduleId || 'ethics', term: String(term || ''), count: items.length, units: units, items: items };
  }
  global.ARENABANK = { build: build, readOf: readOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = global.ARENABANK;
})(typeof window !== 'undefined' ? window : this);
