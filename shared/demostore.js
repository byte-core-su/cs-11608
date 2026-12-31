/* =====================================================================
   測試模式（config.js 的 DEMO_MODE）的進度：存在這個分頁，不連資料庫
   ---------------------------------------------------------------------
   ★ 測試模式用的是「測試島民」（學號 1410101），他沒有真的帳號，寫不進 Firebase。
     以前的結果是：過關之後換一頁，星星就不見了，學習地圖永遠是空的。
     ⇒ 測試島民的進度改存在 sessionStorage：同一個分頁裡換頁都還在，關掉分頁就清空。
   ★ 用學號登入的學生完全不受影響（on() 是 false ⇒ 直接呼叫原本的 Firebase 函式）。
   用法（每一頁的 import 之後）
     const FS = DEMOSTORE.wrap({ doc, getDoc, setDoc, arrayUnion, onSnapshot });
     之後一律用 FS.getDoc、FS.setDoc…
   ===================================================================== */
(function (global) {
  'use strict';
  var SID = '1410101', KEY = 'demo-store', subs = [], tags = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  function term() { return (global.CONFIG || {}).TERM || ''; }
  function on() {
    if (!global.SITE || global.SITE.DEMO_MODE === false) return false;
    try { return global.sessionStorage.getItem('sid' + term()) === SID; } catch (e) { return false; }
  }
  function all() { try { return JSON.parse(global.sessionStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function save(o) { try { global.sessionStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { console.warn('測試模式的進度存不下', e); } }
  function clone(x) { return x === undefined ? undefined : JSON.parse(JSON.stringify(x)); }
  function plain(x) { return !!x && typeof x === 'object' && !Array.isArray(x) && Object.getPrototypeOf(x) === Object.prototype; }
  function read(path) {
    if (path === 'roster/' + SID) return { name: '測試島民', cls: '801', no: '01', hasCode: true };
    return all()[path];
  }
  function put(old, x) {
    var t = tags && x && typeof x === 'object' ? tags.get(x) : null;
    if (t && t.union) {
      var a = Array.isArray(old) ? old.slice() : [];
      t.union.forEach(function (v) { var s = JSON.stringify(v); if (!a.some(function (y) { return JSON.stringify(y) === s; })) a.push(clone(v)); });
      return a;
    }
    if (t && t.del) return undefined;
    if (!plain(x)) return x;
    var o = plain(old) ? Object.assign({}, old) : {};
    Object.keys(x).forEach(function (k) { var v = put(o[k], x[k]); if (v === undefined) delete o[k]; else o[k] = v; });
    return o;
  }
  /** mergeFields：只換掉指定的那幾格（整格換掉，不合併） */
  function fields(old, x, list) {
    var o = clone(old) || {};
    list.forEach(function (p) {
      var ks = String(p).split('.'), a = o, b = x;
      for (var i = 0; i < ks.length - 1; i++) { a = a[ks[i]] = plain(a[ks[i]]) ? a[ks[i]] : {}; b = (b || {})[ks[i]]; }
      a[ks[ks.length - 1]] = put(undefined, (b || {})[ks[ks.length - 1]]);
    });
    return o;
  }
  function snap(path) { var d = read(path), id = path.split('/').pop(); return { id: id, exists: function () { return d !== undefined; }, data: function () { return clone(d); } }; }

  function wrap(fb) {
    var w = Object.assign({}, fb);
    if (fb.arrayUnion) w.arrayUnion = function () { var s = fb.arrayUnion.apply(null, arguments); if (tags) tags.set(s, { union: [].slice.call(arguments) }); return s; };
    if (fb.deleteField) w.deleteField = function () { var s = fb.deleteField(); if (tags) tags.set(s, { del: true }); return s; };
    if (fb.getDoc) w.getDoc = function (ref) { return on() ? Promise.resolve(snap(ref.path)) : fb.getDoc(ref); };
    if (fb.setDoc) w.setDoc = function (ref, data, opt) {
      if (!on()) return fb.setDoc(ref, data, opt);
      var o = all(), old = o[ref.path];
      o[ref.path] = opt && opt.mergeFields ? fields(old, data, opt.mergeFields) : put(opt && opt.merge ? old : undefined, data);
      save(o);
      subs.forEach(function (s) { if (s.path === ref.path) setTimeout(function () { s.fn(snap(ref.path)); }, 0); });
      return Promise.resolve();
    };
    if (fb.onSnapshot) w.onSnapshot = function (ref, fn, err) {
      if (!on()) return fb.onSnapshot(ref, fn, err);
      var s = { path: ref.path, fn: fn }; subs.push(s); setTimeout(function () { fn(snap(ref.path)); }, 0);
      return function () { subs = subs.filter(function (x) { return x !== s; }); };
    };
    return w;
  }
  global.DEMOSTORE = Object.freeze({ SID: SID, on: on, wrap: wrap, clear: function () { try { global.sessionStorage.removeItem(KEY); } catch (e) {} } });
})(typeof window !== 'undefined' ? window : globalThis);
