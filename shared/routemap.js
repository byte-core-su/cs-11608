/* =====================================================================
   學習地圖的畫面（闖關基地的清單模式）
   ---------------------------------------------------------------------
   ★ 開不開放、完成了沒，全部由 shared/route.js 決定，這裡只畫。
   ROUTEMAP.tasks(rt, d, cfg, o) → 每一站的任務（給 next、board 共用）
   ROUTEMAP.next(rt, d, cfg, o)  → 建議下一關 { stage, icon, title, href } 或 null（島上的帶路也用這一支）
   ROUTEMAP.board(rt, d, cfg, o) → 地圖的 HTML
   ROUTEMAP.ext(o)               → 延伸挑戰的一張卡
     d＝ROUTE.fromProgress(…)
     o＝{ openNo 程式依序開放到第幾關, lead:{ done, href, title }, unitHref(id), secHref(id), thinkHref, secIcon,
          foot 地圖下面那行說明, links:[[文字, 網址, 開了沒]] }
   ===================================================================== */
(function (global) {
  'use strict';
  function E(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function tasks(rt, d, cfg, o) {
    var R = cfg.ROUTE, U = cfg.UNITS || [], NAMES = cfg.SECTION_NAMES || {};
    function unit(id) {
      var i = U.findIndex(function (u) { return u[0] === id; }), st = Number((d.unitStars || {})[id]) || 0, done = global.ROUTE.unitDone(id, d);
      return { done: done, open: rt.openAll || (!!rt.units[id] && (done || i + 1 <= (o.openNo == null ? Infinity : o.openNo))), icon: '🧩', title: '第 ' + (i + 1) + ' 關 ' + (U[i] || [id, id])[1], href: o.unitHref(id), star: st };
    }
    function sec(id) {
      var st = Number((d.secStars || {})[id]) || 0;
      return { done: st >= 1, open: rt.openAll || !!rt.sections[id], icon: o.secIcon || '⚖️', title: (/^\d-\d$/.test(id) ? id + ' ' : '') + (NAMES[id] || id), href: o.secHref(id), star: st };
    }
    function think(need, no) {
      var have = Math.min(d.thinking, need);
      return { done: d.thinking >= need, open: rt.openAll || rt.stage >= no, icon: '🧠', title: '運算思維 ' + (need < 10 ? '任選 ' + need + ' 題' : '做滿 ' + need + ' 題'), href: o.thinkHref, have: have, need: need };
    }
    var L = o.lead, out = R.stages.map(function (s, i) {
      var no = i + 1, pre = [];
      if (no === 1 && L) pre.push({ done: L.done, open: true, icon: '🔰', title: '前導 ' + L.title, href: L.href });
      if (s.thinking) pre.push(think(s.thinking, no));
      return { name: s.name, icon: s.icon, no: no, pre: pre.concat((s.sections || []).map(sec)), main: (s.units || []).map(unit).concat((s.extraSections || []).map(sec)) };
    });
    out.push({ name: R.final.name, icon: R.final.icon, no: out.length + 1, final: true, pre: [], main: (R.final.challenges || []).map(sec) });
    return out;
  }

  function next(rt, d, cfg, o) {
    var T = tasks(rt, d, cfg, o), from = rt.stagePass ? Math.min(rt.stage, T.length) - 1 : 0, order = T.slice(from).concat(T.slice(0, from));
    for (var i = 0; i < order.length; i++) {
      var s = order[i], x = s.pre.concat(s.main).filter(function (t) { return !t.done && t.open; })[0];
      if (x) return { stage: s.icon + ' ' + (s.final ? '' : 'Stage ' + s.no + ' ') + s.name, icon: x.icon, title: x.title + (x.need ? '（已完成 ' + x.have + ' 題）' : ''), href: x.href };
    }
    return null;
  }

  function row(t) {
    var st = t.done ? 'done' : t.open ? 'open' : 'lock', href = st !== 'lock' && t.href;
    var cls = st === 'done' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' + (href ? ' hover:bg-emerald-100 hover:border-emerald-400' : '')
      : st === 'open' ? 'bg-white border-indigo-300 text-indigo-800 hover:bg-indigo-50 hover:border-indigo-400 shadow-sm' : 'bg-slate-50 border-slate-200 text-slate-400';
    var extra = t.need ? '<span class="ml-auto pl-1 flex items-center gap-1 whitespace-nowrap"><span class="w-10 h-1.5 bg-slate-200 rounded-full overflow-hidden inline-block"><span class="block h-full bg-green-500" style="width:' + Math.round(t.have / t.need * 100) + '%"></span></span>' + t.have + '/' + t.need + '</span>'
      : t.star > 0 ? '<span class="ml-auto pl-1 text-amber-500 font-black whitespace-nowrap">⭐' + t.star + '</span>' : '';
    var inner = '<span class="flex-shrink-0">' + (st === 'done' ? '✅' : st === 'open' ? '▶️' : '🔒') + '</span><span class="flex-shrink-0">' + t.icon + '</span><span class="leading-snug">' + E(t.title) + '</span>' + extra;
    var box = 'flex items-center gap-1.5 text-xs font-bold rounded-lg border px-2 py-1.5 ';
    return href ? '<a href="' + E(href) + '"' + (st === 'done' ? ' title="已完成，點一下可以回去再看"' : '') + ' class="' + box + 'transition ' + cls + '">' + inner + '</a>' : '<div class="' + box + cls + '">' + inner + '</div>';
  }

  function board(rt, d, cfg, o) {
    var T = tasks(rt, d, cfg, o), NS = T.length - 1;
    var pins = T.map(function (s) {
      var got = s.final ? rt.final.done : !!rt.done[s.no], cur = (s.final ? rt.stage > NS : rt.stage === s.no) && !got, reached = s.final ? rt.final.open : (rt.openAll || rt.stage >= s.no), lock = !got && !cur && !reached;
      var list = s.pre.concat(s.main), nDone = list.filter(function (x) { return x.done; }).length, pct = list.length ? Math.round(nDone / list.length * 100) : 0;
      var group = function (title, arr) { return arr.length ? '<div class="mt-2"><div class="text-[10px] font-black text-slate-400 mb-1">' + title + '</div><div class="space-y-1">' + arr.map(row).join('') + '</div></div>' : ''; };
      return '<div class="relative rounded-2xl border-2 ' + (got ? 'bg-amber-50 border-amber-300' : cur ? 'bg-indigo-50/60 border-indigo-400 ring-2 ring-indigo-200' : 'bg-white border-slate-200') + ' p-3 pt-4 flex flex-col">' +
        (cur ? '<div class="absolute -top-3 right-3 bg-indigo-600 text-white text-[11px] font-black px-2 py-0.5 rounded-full shadow animate-bounce">📍 你在這裡</div>' : '') +
        '<div class="flex items-center gap-2"><div class="w-9 h-9 rounded-full border-2 ' + (got ? 'bg-amber-400 text-white border-amber-500' : cur ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-white text-slate-400 border-slate-300') + ' flex items-center justify-center font-black text-sm flex-shrink-0 shadow-sm">' + (s.final ? '★' : s.no) + '</div>' +
        '<div class="text-3xl ' + (lock ? 'grayscale opacity-50' : '') + '">' + (got ? '🎖️' : s.icon) + '</div><div class="min-w-0"><div class="text-[10px] font-black tracking-wide ' + (cur ? 'text-indigo-600' : got ? 'text-amber-700' : 'text-slate-400') + '">' + (s.final ? 'Final' : 'Stage ' + s.no) + '</div>' +
        '<div class="text-base font-black leading-tight ' + (lock ? 'text-slate-400' : 'text-slate-800') + '">' + E(s.name) + '</div></div></div>' +
        '<div class="mt-2 flex items-center gap-2"><div class="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden"><div class="h-full rounded-full ' + (got ? 'bg-amber-400' : 'bg-indigo-500') + '" style="width:' + pct + '%"></div></div><span class="text-[11px] font-black ' + (got ? 'text-amber-700' : 'text-slate-500') + '">' + (got ? '通關！' : nDone + '/' + list.length) + '</span></div>' +
        group('① 先做', s.pre) + group(s.final ? '整章挑戰' : s.pre.length ? '② 再做（寫程式）' : '程式關卡', s.main) + '</div>';
    }).join('');
    var nx = rt.next, tip = rt.openAll
      ? '<div class="mt-3 text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg px-3 py-2">🗺️ 全部關卡都開放，想從哪裡開始都可以；不知道做什麼，就照 Stage 1、2、3 的順序。</div>'
      : nx ? '<div class="mt-3 text-sm bg-white border border-slate-200 rounded-lg px-3 py-2"><span class="font-black text-slate-700">🔒 下一道門：' + E(nx.title) + '</span><span class="block text-slate-600 mt-1">還差：' + nx.missing.map(function (x) { return '<span class="inline-block bg-rose-50 text-rose-700 border border-rose-200 rounded-full px-2 py-0.5 text-xs font-bold mr-1 mb-1">' + E(x) + '</span>'; }).join('') + '</span></div>'
      : '<div class="mt-3 text-sm font-black text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 text-center">🏆 路線全部開放了！</div>';
    var nBadge = T.filter(function (s) { return s.final ? rt.final.done : !!rt.done[s.no]; }).length;
    return '<section class="mb-8 bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-5 pop"><div class="flex items-center justify-between mb-4 flex-wrap gap-2">' +
      '<h2 class="text-lg font-black text-slate-700">🗺️ 學習地圖 · 目前在 ' + (rt.stage > NS ? 'Final' : 'Stage ' + rt.stage) + (rt.stagePass ? '<span class="ml-2 text-[10px] font-bold text-sky-700 bg-sky-50 border border-sky-200 rounded-full px-2 py-0.5">老師已放行到 Stage ' + rt.stagePass + '</span>' : '') + '</h2>' +
      '<span class="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 rounded-full px-2.5 py-1">🎖️ 徽章 ' + nBadge + ' / ' + T.length + '</span></div>' +
      '<div class="relative"><div class="hidden lg:block absolute left-6 right-6 top-[34px] border-t-4 border-dashed border-slate-200" aria-hidden="true"></div><div class="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">' + pins + '</div></div>' +
      '<div class="mt-2 text-[11px] text-slate-400">✅ 完成（點了可以回去複習）　▶️ 開放中（點了直接去做）　🔒 還沒開　· ' + E(o.foot || '') + '</div>' +
      '<div class="mt-3 flex items-center gap-2 flex-wrap text-xs font-bold"><span class="text-slate-400">看全部：</span>' + (o.links || []).filter(function (l) { return l[2]; }).map(function (l) { return '<a href="' + E(l[1]) + '" class="px-2.5 py-1 rounded-full border border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100">' + E(l[0]) + '</a>'; }).join('') + '</div>' + tip + '</section>';
  }

  /** 延伸挑戰的一張卡：{ icon, tag, title, desc, badge, act, href（空＝點不進去）, bar:{ pct, text } } */
  function ext(o) {
    var on = !!o.href, act = '<span class="flex items-center gap-1.5 text-xs font-bold rounded-lg border px-2 py-1.5 ' + (on ? 'transition bg-white border-indigo-300 text-indigo-800 group-hover:bg-indigo-50 group-hover:border-indigo-400 shadow-sm' : 'bg-slate-50 border-slate-200 text-slate-500') + '"><span class="flex-shrink-0">' + (on ? '▶️' : '🔒') + '</span><span class="leading-snug">' + E(o.act) + '</span></span>';
    var inner = '<div class="flex items-center gap-3"><div class="text-3xl ' + (on ? '' : 'grayscale opacity-50') + '">' + o.icon + '</div><div class="min-w-0 flex-1"><div class="text-[10px] font-black tracking-wide ' + (on ? 'text-indigo-600' : 'text-slate-400') + '">' + E(o.tag) + '</div><h3 class="text-base font-black leading-tight ' + (on ? 'text-slate-800' : 'text-slate-500') + '">' + E(o.title) + '</h3></div>' +
      '<span class="flex-shrink-0 text-[11px] font-bold text-slate-500 bg-slate-50 border border-slate-200 rounded-full px-2 py-0.5">' + E(o.badge) + '</span></div><p class="mt-2 text-xs text-slate-500 leading-relaxed">' + E(o.desc) + '</p>' +
      (o.bar ? '<div class="mt-2 flex items-center gap-2"><div class="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden"><div class="h-full rounded-full bg-indigo-500" style="width:' + o.bar.pct + '%"></div></div><span class="text-[11px] font-black text-slate-500 whitespace-nowrap">' + E(o.bar.text) + '</span></div>' : '') + '<div class="mt-auto pt-3">' + act + '</div>';
    var box = 'rounded-2xl border-2 border-slate-200 bg-white p-4 flex flex-col';
    return on ? '<a href="' + E(o.href) + '" class="group ' + box + ' hover:border-indigo-400 transition">' + inner + '</a>' : '<div class="' + box + ' cursor-not-allowed select-none" aria-disabled="true" title="' + E(o.act) + '">' + inner + '</div>';
  }

  global.ROUTEMAP = { tasks: tasks, next: next, board: board, ext: ext };
})(typeof window !== 'undefined' ? window : this);
