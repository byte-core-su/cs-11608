/* =====================================================================
   程式設計的星星：由學生存下來的積木程式現算
   ---------------------------------------------------------------------
   ★ 這個網站沒有批改伺服器，也不需要。學生過關時存的是「那一份程式」，不是星數；
     星數每次讀進度時才從程式算出來，所以沒有第二份資料會對不起來。
   ★ 兩種算法，同一條規則：
       學生頁：相信紀錄裡的「做完幾題」（只影響他自己看到的畫面，不必等判定跑完）
       教師後台：載入判定檔（shared/puzzlejudge.js 那一組），把每一份程式重新執行一次，
                 跑不過的不給星，並列在 bad 裡 —— 在瀏覽器主控台亂填「做完了」，後台看得出來。
     只要頁面有載入 PUZZLEJUDGE，並傳 { judge: PUZZLEJUDGE }，就用重新執行的算法。

   紀錄（學生自己寫的）放在 CONFIG.PUZZLE_AT 指的模組底下：modules.{PUZZLE_AT}.puzzle[關卡]
     n 做完幾題、s0/s1/s2 那一題的程式、h 基本題前半段的程式、v 題目版本、a0/a1/a2/ah 過關時間（毫秒）
   var d = PUZZLESTARS.apply(doc, { sid, judge })
     回傳一份新的進度文件，多了（或換掉）：
       modules.scratch.unitStars／stars／level／status      每一關幾顆星
       scratchVerified = { puzzle:{關卡:{p0..p3}}, gains:[…], bad:[{unit,part,code}] }   gains 給每週星數用
     ⚠️ 老師手動給的星（modules.scratch.teacherSet）優先；資料庫裡原本就有的 unitStars 取較大的（學生寫不動那一格）。
   ===================================================================== */
(function (global) {
  'use strict';
  var memo = {}, KEEP = 30000, size = 0;
  function cfg() { return global.CONFIG || {}; }
  function num(x) { x = Number(x); return isFinite(x) ? x : 0; }
  function parse(x) { try { return x ? JSON.parse(x) : null; } catch (e) { return null; } }
  function count(rec) { return Math.max(0, Math.min(3, Math.floor(num(rec && rec.n)))); }

  /** 重新執行一題（同一份程式只跑一次，教師後台每次畫面更新才不會重算全班） */
  function run(J, set, unit, sid, rec, part) {
    var s = part === 3 ? rec.h : rec['s' + part], k = [set, unit, sid, part, rec.v || 0, s].join('|');
    if (memo[k]) return memo[k];
    var p = parse(s), r = p ? J.check({ term: set, unit: unit, sid: sid, part: part, ver: num(rec.v), programs: p }) : { ok: false, code: 'nofile' };
    if (size++ > KEEP) { memo = {}; size = 0; }
    return (memo[k] = { ok: !!r.ok, code: r.code || '' });
  }

  /** 一關的紀錄 → 過了哪幾題 { p:{p0..p3}, bad:[{part,code}] } */
  function parts(unit, rec, o) {
    o = o || {}; rec = rec || {};
    var J = o.judge, set = String(o.set || cfg().PUZZLE_SET || cfg().TERM || ''), sid = num(o.sid), n = count(rec), p = {}, bad = [];
    function one(i) {
      if (!J) return true;
      var r = run(J, set, unit, sid, rec, i); if (!r.ok) bad.push({ unit: unit, part: i, code: r.code }); return r.ok;
    }
    if (rec.h && one(3)) p.p3 = { at: num(rec.ah) };
    for (var i = 0; i < n; i++) { if (i && !p.p0) break; if (one(i)) p['p' + i] = { at: num(rec['a' + i]) || Date.parse(rec.at) || 0 }; }
    return { p: p, bad: bad };
  }
  function starsOf(p, unit) {
    p = p || {}; var w = global.GRADING.puzzleWeights(unit);
    return p.p0 ? w[0] + (p.p1 ? num(w[1]) : 0) + (p.p2 ? num(w[2]) : 0) : p.p3 ? 1 : 0;
  }
  /** 每一題是什麼時候、多拿幾顆（每週星數用） */
  function gainsOf(unit, p) {
    var got = {}, was = 0, out = [];
    ['p3', 'p0', 'p1', 'p2'].forEach(function (k) {
      if (!p[k]) return; got[k] = p[k];
      var s = starsOf(got, unit); if (s > was) out.push({ unit: unit, kind: 'puzzle', part: Number(k.slice(1)), star: s, stars: s - was, at: p[k].at });
      was = Math.max(was, s);
    });
    return out;
  }

  function apply(doc, o) {
    doc = doc || {}; o = o || {};
    var C = cfg(), at = C.PUZZLE_AT; if (!at) return doc;
    var mods = doc.modules || {}, sc = mods.scratch || {}, all = (mods[at] || {}).puzzle || {}, set = sc.teacherSet || {};
    var stars = Object.assign({}, sc.unitStars || {}), puzzle = {}, gains = [], bad = [];
    (C.UNITS || []).forEach(function (u) {
      var id = u[0], r = all[id] ? parts(id, all[id], o) : { p: {}, bad: [] }, s = starsOf(r.p, id);
      puzzle[id] = r.p; bad = bad.concat(r.bad); gains = gains.concat(gainsOf(id, r.p));
      if (set[id] && sc.unitStars && sc.unitStars[id] != null) stars[id] = num(sc.unitStars[id]);
      else stars[id] = Math.max(num((sc.unitStars || {})[id]), s);
      if (!stars[id]) delete stars[id];
    });
    var G = global.GRADING, sum = 0, done = 0, n = (C.UNITS || []).length;
    (C.UNITS || []).forEach(function (u) { sum += Math.min(G.unitMax(u[0]), num(stars[u[0]])); if (G.unitCleared({ scratch: { unitStars: stars, play: sc.play } }, 'scratch', u[0])) done++; });
    var any = sum > 0 || Object.keys(all).length > 0 || Object.keys(sc.play || {}).length > 0;
    var sc2 = Object.assign({}, sc, { unitStars: stars, stars: sum, level: done, status: n && done >= n ? 'pass' : any ? 'in-progress' : (sc.status || 'todo') });
    return Object.assign({}, doc, { modules: Object.assign({}, mods, { scratch: sc2 }), scratchVerified: { puzzle: puzzle, unitStars: stars, stars: sum, done: done, gains: gains, bad: bad } });
  }
  global.PUZZLESTARS = Object.freeze({ apply: apply, parts: parts, starsOf: starsOf });
})(typeof window !== 'undefined' ? window : globalThis);
