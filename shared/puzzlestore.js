/* =====================================================================
   積木拼圖的存檔與判定（上下學期共用）
   ---------------------------------------------------------------------
   學生自己的紀錄（**不是星星** —— 星星由 shared/puzzlestars.js 從這份紀錄現算）
     [關卡]＝{ n:做完幾題, s0/s1/s2:那一題的程式（JSON 字串）, l0/l1/l2:試了幾次、離開過幾次,
              a0/a1/a2:過關時間, v:題目的版本, at }
     放在 modules.{CONFIG.PUZZLE_AT}.puzzle（上學期 flowchart、下學期 scratch）。
     ★ 還沒過關的那一題，s 是草稿；過關時換成過關的那一份，之後不再改。n 只會往上加。
     ⚠️ 草稿最快 8 秒寫一次；離開這一頁、切到別的視窗時馬上寫。一份超過 20000 字就不存。
     ★ 做到一半下課：m0/m1/m2＝那一題的存檔點（最多 3 個，過關就清掉）；t＝這份草稿是什麼時候的。
        每次改動先同步寫一份在這台電腦（localStorage），雲端存好才刪 ⇒ 拖完馬上關掉、斷網都不會不見。
        打開時哪一份新就用哪一份；沒存進雲端的 20 秒後再試，下次打開也會補。
     ★ 基本題的「前半段」（下學期第 6～9 關）：做到就記 h＝那時候的程式、lh＝過程、ah＝時間，拿 1⭐；n 不動、不開下一關。
   過關時會把程式再重新執行一次（shared/puzzlejudge.js），對了才寫進去；教師後台打開時也會重新執行。
   var S = PUZZLESTORE.make({ term:題庫代號, sid（字串或函式）, map:()=>紀錄, write:async(關卡,欄位)=>成功嗎 })
     S.count(關卡)  S.saved(關卡, i)  S.marks(關卡, i)  S.draft(關卡, i, 存檔, 版本, 存檔點)  S.flush()
     S.onWrite＝草稿寫完雲端叫一次（成功嗎）
     S.half(關卡, 存檔, 過程, 版本) → 同 S.pass（基本題的前半段）；S.halfDone(關卡)
     S.pass(關卡, i, 存檔, 過程, 版本) → { saved, r }      r＝{ ok, code, msg, star, rec }
     S.opened(關卡)＝基本題真的做對了嗎（紀錄裡那一份程式現在重跑一次是對的）
     S.retry()＝把上次沒存進雲端的草稿補上去
   ===================================================================== */
(function (global) {
  'use strict';
  var GAP = 8000, MAX = 20000, AGAIN = 20000, KEEP = 14 * 864e5;
  function make(o) {
    var J = o.judge || global.PUZZLEJUDGE, wait = null, last = 0, memo = {};
    function sid() { return typeof o.sid === 'function' ? o.sid() : o.sid; }
    function rec(u) { return (o.map() || {})[u] || {}; }
    function ver(u) { return global.PUZZLESTARS.parts(u, rec(u), { set: o.term, sid: sid() }).p; }
    function count(u) { return Math.min(3, Number(rec(u).n) || 0); }
    function parse(x) { try { return x ? JSON.parse(x) : null; } catch (e) { return null; } }
    /* 這台電腦上的備份：key 有學號，同一台電腦換人用也不會拿錯 */
    var box = null; try { box = global.localStorage || null; } catch (e) {}
    function key(u, i) { return 'pz|' + o.term + '|' + sid() + '|' + u + '|' + i; }
    function put(u, i, x) { try { if (box) box.setItem(key(u, i), JSON.stringify(x)); } catch (e) {} }
    function del(u, i, upto) { try { var x = box && parse(box.getItem(key(u, i))); if (x && (upto == null || x.t <= upto)) box.removeItem(key(u, i)); } catch (e) {} }
    /** 這台電腦有比雲端新的草稿嗎（同一個版本、那一題還沒過關） */
    function local(u, i) {
      if (i < count(u) || !sid()) return null; var x = null; try { x = box && parse(box.getItem(key(u, i))); } catch (e) {}
      return x && x.s && Number(x.v) === (Number(rec(u).v) || 0) && x.t > (Number(rec(u).t) || 0) ? x : null;
    }
    (function sweep() { try { for (var k = box ? box.length - 1 : -1; k >= 0; k--) { var n = box.key(k); if (/^pz\|/.test(n) && !((parse(box.getItem(n)) || {}).t > Date.now() - KEEP)) box.removeItem(n); } } catch (e) {} })();
    function saved(u, i) { var x = local(u, i); return parse(x ? x.s : rec(u)['s' + i]); }
    function marks(u, i) { if (i < count(u)) return []; var x = local(u, i), m = parse(x ? x.m : rec(u)['m' + i]); return Array.isArray(m) ? m : []; }
    function flush() {
      if (!wait) return; clearTimeout(wait.t); var w = wait; wait = null; last = Date.now();
      Promise.resolve(o.write(w.u, w.part)).catch(function () { return false; }).then(function (ok) {
        if (ok) [0, 1, 2].forEach(function (i) { if (w.part['s' + i] != null) del(w.u, i, w.part.t); });
        else if (!wait || wait.u === w.u) { if (wait) clearTimeout(wait.t); wait = { u: w.u, part: Object.assign({}, w.part, wait ? wait.part : {}), t: setTimeout(flush, AGAIN) }; }   // 沒存進去 ⇒ 過一下再試
        if (api.onWrite) api.onWrite(!!ok, w.u);
      });
    }
    function draft(u, i, state, v, ms) {
      if (i < count(u)) return;                                                   // 過關的那一份不再改
      var s = JSON.stringify(state); if (s.length > MAX) return;
      if (wait && wait.u !== u) flush(); if (wait) clearTimeout(wait.t);
      var now = Date.now(), part = Object.assign({}, wait ? wait.part : {}, { v: Number(v) || 0, t: now }); part['s' + i] = s;
      var m = ms ? pack(ms) : null; if (m != null) part['m' + i] = m;
      put(u, i, { v: Number(v) || 0, t: now, s: s, m: m || '' });
      wait = { u: u, part: part, t: setTimeout(flush, Math.max(0, GAP - (Date.now() - last))) };
    }
    function pack(ms) { ms = ms.slice(-3); var x = JSON.stringify(ms); while (x.length > MAX && ms.length) { ms.shift(); x = JSON.stringify(ms); } return ms.length ? x : ''; }
    /** 重新執行一次；對了就回「加上這一題之後，這一關幾顆星」 */
    function one(u, i, state, v) {
      var r = J.check({ term: o.term, sid: sid(), unit: u, part: i, ver: Number(v) || 0, programs: J.programsOf(state) });
      if (!r.ok) return { ok: false, code: r.code || 'wrong', msg: r.msg || '' };
      var p = Object.assign({}, ver(u)); p['p' + i] = p['p' + i] || { at: Date.now() };
      return { ok: true, code: 'ok', msg: '', star: global.PUZZLESTARS.starsOf(p, u), rec: p };
    }
    function logOf(log) { log = log || {}; return { tries: log.tries || 0, runs: log.runs || 0, secs: log.secs || 0, away: log.away || 0 }; }
    /* 前半段：基本題過了就不必再送（整題 2⭐ 已經含前半段那 1⭐） */
    function halfDone(u) { return !!rec(u).h || count(u) > 0; }
    async function half(u, state, log, v) {
      var s = JSON.stringify(state); if (s.length > MAX) return { saved: false, r: {} };
      var r = one(u, 3, state, v); if (!r.ok) return { saved: true, r: r };
      return { saved: await o.write(u, { h: s, lh: logOf(log), ah: Date.now(), v: Number(v) || 0 }), r: r };
    }
    async function pass(u, i, state, log, v) {
      if (wait) { clearTimeout(wait.t); wait = null; }
      var r = one(u, i, state, v); if (!r.ok) return { saved: true, r: r };                              // 重跑沒過 ⇒ 不寫「做完了」
      if (JSON.stringify(state).length > MAX * 2) return { saved: true, r: { ok: false, code: 'long', msg: '積木太多了存不下，先把沒用到的積木刪掉。' } };
      var s = JSON.stringify(state), part = { n: Math.max(count(u), i + 1), v: Number(v) || 0, at: new Date().toISOString() };
      if (i >= count(u)) part['a' + i] = Date.now(); part['l' + i] = logOf(log); part['s' + i] = s; part['m' + i] = '';
      if (i >= count(u)) put(u, i, { v: part.v, t: Date.now(), s: s, m: '' });            // 沒存成功的話，下次打開還在，再按一次檢查就好
      var ok = await o.write(u, part); if (ok) del(u, i);
      return { saved: ok, r: r };
    }
    /* ★ 只看 n 的話，主控台寫一個 n:1 就能開下一關 ⇒ 把存著的程式現在重跑一次 */
    function opened(u) {
      if (count(u) < 1) return false;
      var key = u + '|' + rec(u).v + '|' + (rec(u).s0 || '').length;
      if (memo[key] == null) memo[key] = J.check({ term: o.term, sid: sid(), unit: u, part: 0, ver: rec(u).v, programs: saved(u, 0) }).ok;
      return memo[key];
    }
    var busy = null;                                                                  // 登入狀態回報兩次時，不要同一筆補兩遍
    function retry() { if (!busy) busy = retryAll().finally(function () { busy = null; }); return busy; }
    async function retryAll() {
      var out = [], m = o.map() || {};
      for (var a in m) for (var b = count(a); b < 3; b++) { var x = local(a, b); if (x) { var p = { t: x.t }; p['s' + b] = x.s; p['m' + b] = x.m || ''; if (await o.write(a, p)) del(a, b, x.t); } }      // 上次沒存進雲端的草稿
      return out;
    }
    var api = { onWrite: null, count: count, saved: saved, marks: marks, draft: draft, flush: flush, pass: pass, half: half, halfDone: halfDone, opened: opened, retry: retry, record: rec };
    return api;
  }
  /** 結果 → 給學生看的一句話 */
  function tell(x) {
    var r = x.r || {};
    if (!r.ok) return ['err', '⚠️ 重新執行這份程式時沒有通過：' + (r.msg || '請再檢查一次')];
    if (!x.saved) return ['err', '⚠️ 進度沒存進去（可能是網路問題），先不要關掉這一頁。'];
    return ['ok', '✅ 過關，這一關目前 ' + r.star + '⭐'];
  }
  global.PUZZLESTORE = { make: make, tell: tell, GAP: GAP, MAX: MAX };
})(typeof window !== 'undefined' ? window : this);
