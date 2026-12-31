/* =====================================================================
   上學期概念互動：每一關的第 2、3 題換一種操作
   ---------------------------------------------------------------------
   ⇒ 每一關三題、三種操作，同一個重點換三個角度：
        第 1 題（conceptlab2.js）自己動手做
        第 2、3 題（這裡）換成下指令、反應、當裁判、預測結果、找線索…
   每一種：make()→題目　play(a)→接到外框（a 的用法見 conceptlab2.js 的 game()）
   lives＝幾顆愛心（不寫＝3）：二選一、猜答案的給 1～2 顆，亂點才不會過。
   ⚠️ 要先載入 conceptlab.js、conceptlab2.js。玩的時候一樣不出現程式的詞（測試會檢查）。
   ===================================================================== */
(function (global) {
  'use strict';
  var C = global.CONCEPTLAB, H = C._h, D = C._D, rnd = H.rnd, pick = H.pick, mix = H.mix, range = H.range, step = H.step;
  function btn(id, t, w, st) { return '<button type="button" class="g-btn' + (w ? ' w' : '') + '" data-act="' + id + '"' + (st ? ' style="' + st + '"' : '') + '>' + t + '</button>'; }
  function box(t, tag, st, a) { return '<div class="g-i"' + (a || '') + (st ? ' style="' + st + '"' : '') + '>' + (tag ? '<small>' + tag + '</small>' : '') + t + '</div>'; }
  function row(h, st) { return '<div class="g-r"' + (st ? ' style="' + st + '"' : '') + '>' + h + '</div>'; }
  function key(id, t, on, st) { return '<button type="button" class="g-i" data-act="' + id + '" style="cursor:pointer;font-family:inherit;' + (on ? 'border-color:#ea580c;background:#ffedd5;box-shadow:0 0 0 3px #fed7aa;' : '') + (st || '') + '">' + t + '</button>'; }
  function nm(x) { return x.split(' ')[1]; }
  function lab(t) { return '<div style="font-size:14.5px;font-weight:900;color:#475569;margin:11px 0 6px">' + t + '</div>'; }
  var RED = 'border-color:#dc2626;background:#fee2e2;', GREEN = 'border-color:#16a34a;background:#dcfce7;';

  /* ═══ 1 置物櫃 ═══ */
  var LOCK_DID = { ins: function (i, x) { return [nm(x) + '插隊到第 ' + (i + 1) + ' 格', 'list', '插入 (' + nm(x) + ') 到 置物櫃 的第 (' + (i + 1) + ') 項']; }, rep: function (i, x) { return ['把第 ' + (i + 1) + ' 格換成' + nm(x), 'list', '替換 置物櫃 的第 (' + (i + 1) + ') 項為 (' + nm(x) + ')']; }, del: function (i) { return ['拿走第 ' + (i + 1) + ' 格', 'list', '刪除 置物櫃 的第 (' + (i + 1) + ') 項']; } };
  function lockDo(s, o) { var t = s.slice(); if (o[0] === 'del') t.splice(o[1], 1); else if (o[0] === 'ins') t.splice(o[1], 0, o[2]); else t[o[1]] = o[2]; return t; }
  function lockRow(s) { return row(s.map(function (x, i) { return box(x, '第 ' + (i + 1) + ' 格'); }).join('') || box('空的')); }
  D.locker.more = {
    /* 遙控器：手碰不到櫃子，要說清楚「做什麼、第幾格、哪個東西」 */
    1: { title: '🎮 遙控置物櫃', make: function () { return D.locker.make(1); }, play: function (a) {
      var q = a.q, s, bag, used, act = 'ins', pos = 1, it = 0;
      function re() { s = q.from.slice(); bag = q.bag.slice(); used = 0; it = 0; }
      function paint() {
        var mx = act === 'ins' ? s.length + 1 : Math.max(1, s.length); pos = Math.min(pos, mx);
        a.st.innerHTML = lab('🎯 目標') + lockRow(q.to) + lab('🗄️ 櫃子（手伸不進去）') + lockRow(s) + '<div style="background:#1e293b;border-radius:14px;padding:12px 14px;margin-top:12px;color:#fff"><b>🎮 遙控器</b>' +
          row(key('w_ins', '插隊', act === 'ins') + key('w_rep', '換掉', act === 'rep') + key('w_del', '拿走', act === 'del'), 'margin:8px 0') + '<div style="background:#fff;border-radius:10px;padding:7px 11px;display:inline-block">' + step('p', '第幾格', pos) + '</div>' +
          (act === 'del' ? '' : row(bag.map(function (x, i) { return key('b' + i, x, i === it); }).join(''), 'margin-top:9px')) + '</div>';
        a.bar(btn('ok', '📡 送出指令') + btn('re', '↺ 重新來', 1) + '<b>已經用 ' + used + '／' + q.n + ' 個指令</b>');
      }
      ['ins', 'rep', 'del'].forEach(function (w) { a.on('w_' + w, function () { act = w; paint(); }); }); range(0, 3).forEach(function (i) { a.on('b' + i, function () { it = i; paint(); }); });
      a.on('num', function (_, d) { pos = Math.max(1, Math.min(act === 'ins' ? s.length + 1 : s.length, pos + d)); paint(); }); a.on('re', function () { re(); a.msg('', '櫃子放回原來的樣子了。'); paint(); });
      a.on('ok', function () {
        if (used >= q.n) { a.msg('bad', '指令用完了。按 <b>↺ 重新來</b>。'); return; } var x = bag[it], o = [act, pos - 1, x]; if (act !== 'del') { if (act === 'rep') bag.splice(it, 1, s[pos - 1]); else bag.splice(it, 1); } else bag.push(s[pos - 1]);
        s = lockDo(s, o); used++; it = Math.min(it, bag.length - 1); var d = LOCK_DID[act](pos - 1, x || ''); a.did(d[2].slice(0, 2), d); a.msg('', '執行：<b>' + d[0] + '</b>'); paint();
        if (s.join() === q.to.join()) a.win('用 ' + used + ' 個指令就整理好了。'); else if (used >= q.n) a.miss('執行：' + d[0] + '。指令用完了，和目標不一樣。按 <b>↺ 重新來</b>。');
      });
      re(); a.go('這次手伸不進櫃子，只能<b>下指令</b>。最多 <b>' + q.n + ' 個</b>指令，整理成目標的樣子。'); a.msg('', '選好動作、第幾格、東西，再按送出。'); paint();
    } },
    /* 預測：先看完步驟，自己把最後的樣子排出來 */
    2: { title: '🔮 猜猜最後的樣子', lives: 2, make: function () {
      var t = mix(H.THINGS), from = t.slice(0, 3), bag = t.slice(3, 5), s = from, ops = []; mix(['ins', 'rep', 'del']).forEach(function (w) { var o = [w, rnd(0, w === 'ins' ? s.length : s.length - 1)]; if (w !== 'del') o.push(bag.shift()); ops.push(o); s = lockDo(s, o); });
      return { from: from, ops: ops, ans: s, pool: mix(t.slice(0, 5)) };
    }, play: function (a) {
      var q = a.q, my = [];
      function paint() {
        a.st.innerHTML = lab('🗄️ 一開始') + lockRow(q.from) + lab('📋 接著做三件事') + q.ops.map(function (o, i) { return '<div style="font-size:16px;font-weight:800;line-height:1.9">' + (i + 1) + '. ' + LOCK_DID[o[0]](o[1], o[2] || '')[0] + '</div>'; }).join('') +
          lab('🔮 最後會變成（點下面的東西，照順序放）') + row(range(0, q.ans.length - 1).map(function (i) { return box(my[i] || '？', '第 ' + (i + 1) + ' 格', my[i] ? '' : 'border-style:dashed;color:#94a3b8'); }).join('')) + '<div style="height:10px"></div>' + row(q.pool.map(function (x, i) { return key('t' + i, x, false, my.indexOf(x) >= 0 ? 'opacity:.3;' : ''); }).join(''));
        a.bar(btn('ok', '檢查') + btn('re', '↺ 清掉重排', 1));
      }
      range(0, 4).forEach(function (i) { a.on('t' + i, function () { var x = q.pool[i]; if (my.indexOf(x) < 0 && my.length < q.ans.length) { my.push(x); paint(); } }); }); a.on('re', function () { my = []; paint(); });
      a.on('ok', function () { if (my.length < q.ans.length) { a.msg('', '還有格子是空的。'); return; } if (my.join() === q.ans.join()) { q.ops.forEach(function (o) { var d = LOCK_DID[o[0]](o[1], o[2] || ''); a.did(d[2].slice(0, 2), d); }); a.win('猜對了，最後就是這樣！'); return; }
        var s = q.from, i = my.findIndex(function (x, j) { return x !== q.ans[j]; }); a.miss('第 ' + (i + 1) + ' 格不對。做完第 1 件事以後，櫃子是「' + lockDo(s, q.ops[0]).map(nm).join('、') + '」，再接著往下想。'); my = []; paint(); });
      a.go('不用動手，<b>用想的</b>：三件事照順序做完，櫃子會變成什麼樣子？'); a.msg('', '每做一件事，第幾格是什麼都可能會變。'); paint();
    } }
  };

  /* ═══ 2 集合點名 ═══ */
  D.roll.more = {
    /* 輸送帶：一個一個經過，看到就按 */
    1: { title: '🎞️ 名字輸送帶', make: function () { var g = pick(H.NEAR), has = Math.random() < 0.65, l = mix(g.slice(1).concat(mix(['阿傑', '美玲', '志豪', '佳佳']).slice(0, 3))); if (has) l.splice(rnd(1, 5), 0, g[0]); return { who: g[0], l: l, at: has ? l.indexOf(g[0]) + 1 : 0 }; }, play: function (a) {
      var q = a.q, i = -1, t = 0, on = false, D0 = a.opts.fast ? 4 : 26;
      a.go('名字會<b>一個一個</b>經過窗口。看到 <b style="font-size:1.25em">' + q.who + '</b> 就按 ✋；全部過完都沒有，按 🙅。');
      function paint() { a.st.innerHTML = '<div style="background:#334155;border-radius:14px;padding:18px;text-align:center;color:#fff"><div style="background:#fff;color:#1e293b;border-radius:12px;display:inline-block;min-width:220px;padding:12px 20px;font-size:34px;font-weight:900">' + (i < 0 ? '準備' : i >= q.l.length ? '沒有了' : q.l[i]) + '</div><div style="margin-top:9px;font-weight:800">' + (i < 0 || i >= q.l.length ? '&nbsp;' : '第 ' + (i + 1) + ' 個') + '</div><div style="height:8px;background:#475569;border-radius:4px;margin-top:9px;overflow:hidden"><div class="pg" style="height:8px;width:0;background:#facc15"></div></div></div>'; }
      function start() { i = 0; t = 0; on = true; paint(); a.msg('', '開始了，注意看。'); }
      a.timer(function () { if (!on) return; t++; var g = a.st.querySelector('.pg'); if (g) g.style.width = Math.min(100, t / D0 * 100) + '%'; if (t < D0) return; t = 0; i++; if (i >= q.l.length) { on = false; a.msg('', '全部看完了。有看到嗎？'); } paint(); }, 50);
      a.bar(btn('go', '▶ 開始') + btn('yes', '✋ 就是他') + btn('no', '🙅 沒有這個人', 1)); a.on('go', start);
      a.on('yes', function () { if (!on) { a.msg('', '先按開始。'); return; } if (q.l[i] !== q.who) { a.miss('那是「' + q.l[i] + '」，不是「' + q.who + '」。'); return; } on = false; a.did('if', ['每一個都和要找的名字比一比', 'control', '如果 名單 包含 (' + q.who + ')？ 那麼 … 否則 …']); a.did('yes', ['找到了，在第 ' + q.at + ' 個', 'looks', '說出 (' + q.who + ') 在 名單 裡的項目編號']); a.win('在第 ' + q.at + ' 個。找到了，後面的就不用再比。'); });
      a.on('no', function () { if (i < q.l.length) { a.msg('', '還沒全部看完，<b>不能確定</b>沒有。'); return; } if (q.at) { a.miss('有喔，剛剛跑過去了。再放一次。'); start(); return; } a.did('if', ['每一個都和要找的名字比一比', 'control', '如果 名單 包含 (' + q.who + ')？ 那麼 … 否則 …']); a.did('no', ['全部看完都沒有', 'looks', '說出 (不在名單裡)']); a.win('全部比完都沒有，才能說<b>沒有</b>。'); });
      a.msg('', '按 ▶ 開始。'); paint();
    } },
    /* 當門口的服務員：每個人只能走其中一邊 */
    2: { title: '🚪 門口的服務員', lives: 2, make: function () { var g = pick(H.NEAR), h = pick(H.NEAR.filter(function (x) { return x !== g; })), l = mix([g[0], h[0], h[1], '阿傑', '美玲']), v = mix([g[0], g[1], g[2], h[1], h[2], '美玲', '志豪']); return { l: l, v: v, ok: v.map(function (x) { return l.indexOf(x) >= 0 ? 1 : 0; }) }; }, play: function (a) {
      var q = a.q, i = 0;
      function paint() { a.st.innerHTML = lab('📋 名單') + row(q.l.map(function (x) { return box(x); }).join('')) + '<div style="text-align:center;margin:15px 0"><div class="lk-i g-t' + (a.held() === 'p' ? ' held' : '') + '" data-tok="p" style="display:inline-block;min-width:130px;border-color:#ea580c;font-size:22px"><em>🙋</em>' + (q.v[i] || '') + '</div></div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px"><div class="cl-tgt" data-tgt="in" style="border:3px dashed #16a34a;background:#f0fdf4;border-radius:14px;padding:20px 10px;text-align:center;font-weight:900;color:#166534">🚪 請進<br><small>名單裡有</small></div><div class="cl-tgt" data-tgt="out" style="border:3px dashed #dc2626;background:#fef2f2;border-radius:14px;padding:20px 10px;text-align:center;font-weight:900;color:#991b1b">🙅 請去登記<br><small>名單裡沒有</small></div></div>'; a.bar('<b>第 ' + Math.min(7, i + 1) + '／7 個人</b>'); }
      a.go('你是門口的服務員。把來的人拖到<b>對的那一邊</b>。'); a.msg('', '名字要<b>一模一樣</b>才算。'); paint();
      return { paint: paint, drop: function (t, g) { var yes = g === 'in' ? 1 : 0, x = q.v[i]; if (yes !== q.ok[i]) { a.miss('再看一次名單，' + (yes ? '沒有「' + x + '」。' : '有「' + x + '」。')); paint(); return; } a.did(yes ? 'yes' : 'no', yes ? ['名單裡有：請進', 'control', '如果 名單 包含 (' + x + ')？ 那麼 …'] : ['名單裡沒有：去登記', 'control', '… 否則 …']); i++; a.msg('', x + (yes ? '在名單裡，請進。' : '不在名單裡，去登記。')); if (i >= 7) { paint(); a.win('七個人都走對了。每個人<b>只會走其中一邊</b>。'); } else paint(); } };
    } }
  };

  /* ═══ 3 小星星 ═══ */
  function notes(q, i, from, to) { return '<div class="sg2">' + q.a.map(function (x, j) { return '<div class="' + (j < i ? 'p' : j === i ? 'n' : '') + '" style="' + (from != null && j >= from && j <= to ? 'border-color:#7c3aed;background:#f5f3ff;color:#4c1d95' : '') + '">' + x + '</div>'; }).join('') + '</div>'; }
  D.song.more = {
    /* 自己看譜彈鋼琴 */
    1: { title: '🎹 看譜彈琴', make: function () { return { a: range(1, rnd(6, 8)).map(function () { return rnd(1, 7); }) }; }, play: function (a) {
      var q = a.q, i = 0, hit = 0;
      function paint() { a.st.innerHTML = notes(q, i) + '<div style="display:flex;gap:3px;background:#1e293b;border-radius:12px;padding:12px 8px 8px;max-width:520px">' + ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'].map(function (n, k) { return '<button type="button" data-act="k' + (k + 1) + '" style="flex:1;height:128px;border:0;border-radius:0 0 8px 8px;background:' + (hit === k + 1 ? '#fde047' : '#fff') + ';cursor:pointer;font:inherit;font-weight:900;font-size:19px;color:#1e293b;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;padding-bottom:8px">' + (k + 1) + '<span style="font-size:11.5px;color:#64748b">' + n + '</span></button>'; }).join('') + '</div>'; a.bar('<b>彈了 ' + i + '／' + q.a.length + ' 個音</b>'); }
      range(1, 7).forEach(function (k) { a.on('k' + k, function () { hit = k; if (k !== q.a[i]) { paint(); a.miss('你按 ' + k + '，可是手指指的音是 <b>' + q.a[i] + '</b>。'); return; } H.beep(k); i++; paint(); a.msg('', '彈出 ' + k + '，看下一個音。'); if (i >= q.a.length) { a.did('play', ['彈手指指著的音', 'sound', '演奏音階 (音階 的第 編號 項) (0.5) 拍']); a.did('inc', ['看下一個音', 'data', '變數 (編號) 改變 (1)']); a.win('整首歌彈完了！你一直在做同樣的兩件事：<b>彈一個音、看下一個</b>，一共做了 ' + i + ' 次。'); } }); });
      a.go('這次換你彈。<b>看著譜</b>，照順序按琴鍵。'); a.msg('', '橘色框是現在要彈的音。'); paint();
    } },
    /* 設定機器人：從第幾個開始、彈幾次 */
    2: { title: '🤖 教機器人彈一段', make: function () { var n = rnd(8, 10), f = rnd(1, 3), t = rnd(f + 3, n - 2); return { a: range(1, n).map(function () { return rnd(1, 7); }), f: f, t: t }; }, play: function (a) {
      var q = a.q, s = 0, c = 1, run = null;
      function paint(i) { a.st.innerHTML = lab('🎼 紫色的那一段要彈出來') + '<div class="sg2">' + q.a.map(function (x, j) { var on = j >= q.f && j <= q.t; return '<div class="cl-tgt ' + (run && j >= s && j < i ? 'p' : '') + '" data-tgt="' + j + '" style="position:relative;height:74px;' + (on ? 'border-color:#7c3aed;background:#f5f3ff;color:#4c1d95;' : '') + '">' + x + (j === s ? '<span class="g-t' + (a.held() === 'f' ? ' held' : '') + '" data-tok="f" style="position:absolute;left:0;right:0;bottom:2px;font-size:28px;line-height:1.2">👆</span>' : '') + '</div>'; }).join('') + '</div>'; a.bar(step('c', '彈幾次', c) + btn('ok', '▶ 讓機器人彈')); }
      function go() { if (run) return; run = 1; var i = s, n = 0; a.msg('', '機器人開始彈……'); var stop = a.timer(function () { if (n >= c) { stop(); run = null; paint(i); if (s === q.f && c === q.t - q.f + 1) { a.did('set', ['手指放在第 ' + (s + 1) + ' 個', 'data', '變數 (編號) 設為 (' + (s + 1) + ')']); a.did('rep', ['彈 ' + c + ' 次', 'control', '重複 (' + c + ') 次']); a.win('從第 ' + (s + 1) + ' 個開始，彈 ' + c + ' 次，剛剛好。'); } else a.miss(s !== q.f ? '<b>開始的位置</b>不對。把手指 👆 拖到紫色的第一個。' : c < q.t - q.f + 1 ? '紫色的還沒彈完，次數<b>太少</b>。' : '彈到紫色外面了，次數<b>太多</b>。'); return; } if (q.a[i]) H.beep(q.a[i]); i++; n++; paint(i); }, a.opts.fast || 330); }
      a.on('ok', go); a.on('num', function (_, d) { if (run) return; c = Math.max(1, Math.min(10, c + d)); paint(); });
      a.go('教機器人彈<b>中間那一段</b>：把手指 👆 拖到開始的位置，再設定彈幾次。'); a.msg('', '數數看，紫色的有幾個音？'); paint();
      return { paint: paint, drop: function (t, g) { if (run) return; s = Number(g); paint(); } };
    } }
  };

  /* ═══ 4 計算成績 ═══ */
  D.sum.more = {
    /* 計算機：上面還留著別人的數字 */
    1: { title: '🧮 借來的計算機', make: function () { return { a: mix(range(3, 9)).slice(0, 3).map(function (x) { return x * 10 + pick([0, 5]); }), old: rnd(11, 39) * 10 }; }, play: function (a) {
      var q = a.q, tot = q.old, en = '', sum = q.a.reduce(function (x, y) { return x + y; }, 0);
      function paint() { a.st.innerHTML = '<div style="display:flex;gap:22px;flex-wrap:wrap;align-items:flex-start"><div>' + lab('📝 三張成績（點一下就輸入）') + q.a.map(function (x, i) { return '<div style="margin-bottom:8px">' + key('s' + i, x + ' 分', false, 'min-width:110px;') + '</div>'; }).join('') + '</div><div style="background:#334155;border-radius:16px;padding:14px;width:236px"><div style="background:#d9f99d;border-radius:9px;text-align:right;font-size:32px;font-weight:900;padding:5px 12px;color:#1a2e05">' + (en || tot) + '</div><div style="font-size:12.5px;font-weight:700;color:#cbd5e1;text-align:right;height:20px">' + (en ? '總分 ' + tot : '') + '</div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px">' +
        ['7', '8', '9', 'C', '4', '5', '6', '＋', '1', '2', '3', '＝', '0'].map(function (k) { return '<button type="button" data-act="q' + k + '" style="border:0;border-radius:9px;height:42px;font:inherit;font-size:18px;font-weight:900;cursor:pointer;background:' + (k === 'C' ? '#fca5a5' : /[＋＝]/.test(k) ? '#fdba74' : '#fff') + ';color:#1e293b">' + k + '</button>'; }).join('') + '</div></div></div>'; }
      '0123456789'.split('').forEach(function (k) { a.on('q' + k, function () { if (en.length < 3) en = String(Number(en + k)); paint(); }); });
      q.a.forEach(function (x, i) { a.on('s' + i, function () { en = String(x); paint(); }); });
      a.on('qC', function () { tot = 0; en = ''; a.msg('', '全部清成 0。'); paint(); });
      function add() { if (en) { a.msg('', tot + ' ＋ ' + en + ' ＝ <b>' + (tot + Number(en)) + '</b>'); tot += Number(en); en = ''; } }
      a.on('q＋', function () { add(); paint(); });
      a.on('q＝', function () { add(); paint(); if (tot === sum) { a.did('zero', ['先按 C，清成 0', 'data', '變數 (總分) 設為 (0)']); a.did('add', ['一張一張加上去', 'data', '變數 (總分) 改變 (成績 的第 編號 項)']); a.win(q.a.join(' ＋ ') + ' ＝ <b>' + sum + '</b>'); return; } a.miss('算出來是 ' + tot + '，' + (tot === sum + q.old ? '連<b>上一個人留下的 ' + q.old + '</b> 都加進去了。' : '不對喔。按 C 重新加一次。')); });
      a.go('用計算機算出三張成績的<b>總分</b>，最後按 ＝。'); a.msg('', '計算機是跟別人借的，先看一下上面的數字。'); a.bar(''); paint();
    } },
    /* 平均：高的分給低的，搬到一樣高 */
    2: { title: '⚖️ 分到一樣多', make: function () { var n = rnd(3, 4), v = rnd(3, 5), h; do { h = range(1, n).map(function () { return rnd(1, 8); }); h[n - 1] = v * n - h.slice(0, n - 1).reduce(function (x, y) { return x + y; }, 0); } while (h[n - 1] < 1 || h[n - 1] > 8 || h.every(function (x) { return x === v; }) || h.reduce(function (s, x) { return s + Math.abs(x - v); }, 0) > 12); return { h: h, v: v }; }, play: function (a) {
      var q = a.q, h = q.h.slice(), mv = 0, sum = h.reduce(function (x, y) { return x + y; }, 0);
      function paint() { a.st.innerHTML = '<div style="display:flex;gap:14px;align-items:flex-end;min-height:236px">' + h.map(function (x, i) { return '<div class="cl-tgt" data-tgt="c' + i + '" style="width:84px;height:232px;border-radius:10px;background:#f1f5f9;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;padding:4px">' + range(1, x).map(function (k) { var top = k === 1; return '<div ' + (top ? 'class="g-t' + (a.held() === 'b' + i ? ' held' : '') + '" data-tok="b' + i + '"' : '') + ' style="width:70px;height:20px;margin-top:4px;border-radius:5px;background:' + (top ? '#ea580c' : '#fdba74') + '"></div>'; }).join('') + '<b style="margin-top:4px">' + x + '</b></div>'; }).join('') + '</div>'; a.bar(btn('re', '↺ 重新來', 1) + '<b>搬了 ' + mv + ' 次　一共 ' + sum + ' 塊</b>'); }
      a.on('re', function () { h = q.h.slice(); mv = 0; paint(); }); a.go('每個人的磚塊不一樣多。把最上面那塊（深橘色）拖給別人，讓大家變成<b>一樣多</b>。'); a.msg('', '高的分給低的。'); paint();
      return { paint: paint, drop: function (t, g) { var i = Number(t[1]), j = Number(g[1]); if (i === j || !h[i]) { paint(); return; } h[i]--; h[j]++; mv++; paint(); a.msg('', '現在是 ' + h.join('、')); if (h.every(function (x) { return x === q.v; })) { a.did('avg', ['全部加起來，平分給 ' + h.length + ' 個人', 'looks', '說出 (總分 ÷ 清單 成績 的長度)']); a.win('大家都是 <b>' + q.v + '</b> 塊。一共 ' + sum + ' 塊，平分給 ' + h.length + ' 個人，這就是<b>平均</b>。'); } } };
    } }
  };

  /* ═══ 5 抽號碼 ═══ */
  function line(k) { return { l: mix(range(1, 30)).slice(0, k).sort(function (x, y) { return x - y; }) }; }
  D.draw.more = {
    /* 籤已經抽好：把人拖上台 */
    1: { title: '🎤 請人上台', lives: 2, make: function () { var q = line(6), r = rnd(2, 4); q.d = [r, r, rnd(1, 4)]; return q; }, play: function (a) {
      var q = a.q, l = q.l.slice(), i = 0, out = [];
      function paint() { a.st.innerHTML = row(q.d.map(function (x, k) { return box('第 ' + x + ' 個', '第 ' + (k + 1) + ' 張籤', k === i ? 'border-color:#ea580c;box-shadow:0 0 0 3px #fed7aa' : k < i ? 'opacity:.4' : ''); }).join('')) + lab('🚶 隊伍（左邊是第 1 個）') + row(l.map(function (x, k) { return '<div class="lk-i' + (a.held() === 'p' + k ? ' held' : '') + '" data-tok="p' + k + '" style="border-color:#0ea5e9;min-width:58px;padding:4px 5px 6px"><em>🧍</em>' + x + ' 號</div>'; }).join('')) + '<div class="cl-tgt" data-tgt="mic" style="margin-top:14px;border:3px dashed #7c3aed;background:#f5f3ff;border-radius:14px;padding:16px;text-align:center;font-weight:900;color:#5b21b6">🎤 請上台　' + (out.map(function (x) { return x + ' 號'; }).join('、') || '拖到這裡') + '</div>'; a.bar(''); }
      a.go('籤抽好了。照籤上寫的，把人<b>一個一個</b>拖上台。'); a.msg('', '每上台一個，隊伍就會往前補。'); paint();
      return { paint: paint, drop: function (t) { var k = Number(t[1]); if (k !== q.d[i] - 1) { a.miss('籤上寫<b>第 ' + q.d[i] + ' 個</b>，現在從左邊數過來是誰？'); paint(); return; } out.push(l.splice(k, 1)[0]); i++; a.msg('', '第 ' + q.d[i - 1] + ' 個是 ' + out[out.length - 1] + ' 號。他離開後，後面的往前補。'); paint(); if (i >= 3) { a.did('s', ['第 ' + q.d[2] + ' 個是誰', 'looks', '說出 (座號 的第 抽到 項)']); a.did('d', ['他離開隊伍', 'list', '刪除 座號 的第 (抽到) 項']); a.win('前兩張籤都寫第 ' + q.d[0] + ' 個，上台的卻是<b>不同的人</b>。'); } } };
    } },
    /* 預測：隊伍不會動給你看，自己想 */
    2: { title: '🔮 誰會被抽到', lives: 2, make: function () { var q = line(6); q.d = [rnd(1, 4), rnd(1, 4), rnd(1, 3)]; var l = q.l.slice(); q.ans = q.d.map(function (x) { return l.splice(x - 1, 1)[0]; }); return q; }, play: function (a) {
      var q = a.q, my = [];
      function paint() { a.st.innerHTML = lab('🎫 三張籤') + row(q.d.map(function (x, k) { return box('第 ' + x + ' 個', '第 ' + (k + 1) + ' 張'); }).join('')) + lab('🚶 一開始的隊伍') + row(q.l.map(function (x, k) { var o = my.indexOf(x); return key('m' + k, '🧍<br>' + x + ' 號' + (o >= 0 ? '<small>你選的第 ' + (o + 1) + ' 個</small>' : ''), o >= 0); }).join('')); a.bar(btn('re', '↺ 重選', 1) + '<b>選了 ' + my.length + '／3 個</b>'); }
      range(0, 5).forEach(function (k) { a.on('m' + k, function () { var x = q.l[k], i = my.length; if (my.indexOf(x) >= 0) return; my.push(x); paint(); if (x !== q.ans[i]) { a.miss('第 ' + (i + 1) + ' 張籤不是他。' + (i ? '前面已經有人離開，<b>後面的往前補了</b>，再數一次。' : '從左邊數過來第 ' + q.d[0] + ' 個。')); my.pop(); paint(); return; } a.msg('', '對，' + x + ' 號離開了。'); if (my.length === 3) { a.did('s', ['抽到第幾個，就是誰', 'looks', '說出 (座號 的第 抽到 項)']); a.did('d', ['離開以後，後面往前補', 'list', '刪除 座號 的第 (抽到) 項']); a.win('抽到的是 ' + q.ans.map(function (x) { return x + ' 號'; }).join('、') + '。'); } }); });
      a.on('re', function () { my = []; paint(); }); a.go('這次隊伍<b>不會動給你看</b>。照三張籤的順序，點出會被抽到的人。'); a.msg('', '抽到的人會離開，後面的往前補。'); paint();
    } }
  };

  /* ═══ 6 撲克發牌 ═══ */
  D.deal.more = {
    /* 印牌機：自己按按鈕，把每一種都印出來 */
    1: { title: '🖨️ 印牌機', make: function () { return { r: 2, c: rnd(3, 5), su: mix(H.SU).slice(0, 2) }; }, play: function (a) {
      var q = a.q, i = 0, j = 0, o = [];
      function paint() { a.st.innerHTML = '<div style="display:flex;gap:26px;flex-wrap:wrap"><div>' + lab('花色') + row(range(0, q.r - 1).map(function (k) { return box(q.su[k], '', (k === i ? 'border-color:#ea580c;box-shadow:0 0 0 3px #fed7aa;' : '') + 'font-size:24px;color:' + (/♥|♦/.test(q.su[k]) ? '#dc2626' : '#1e293b')); }).join('') + (i >= q.r ? box('沒了', '', RED) : '')) + '</div><div>' + lab('數字') + row(range(0, q.c - 1).map(function (k) { return box(H.NU[k], '', (k === j ? 'border-color:#ea580c;box-shadow:0 0 0 3px #fed7aa;' : '') + 'font-size:24px'); }).join('') + (j >= q.c ? box('沒了', '', RED) : '')) + '</div></div>' + lab('🃏 印好的牌（' + o.length + '／' + q.r * q.c + '）') + row(o.map(function (x) { return box(x, '', GREEN + 'min-width:46px;color:' + (/♥|♦/.test(x) ? '#dc2626' : '#1e293b')); }).join('') || box('還沒有', '', 'color:#94a3b8;border-style:dashed')); a.bar(btn('pr', '🖨️ 印一張') + btn('nj', '下一個數字', 1) + btn('rj', '數字回到 A', 1) + btn('ni', '下一種花色', 1) + btn('re', '↺ 重新來', 1)); }
      a.on('pr', function () { if (i >= q.r || j >= q.c) { a.miss((i >= q.r ? '花色' : '數字') + '已經<b>用完了</b>，印出來會缺一半。'); return; } var x = q.su[i] + H.NU[j]; if (o.indexOf(x) >= 0) { a.miss(x + ' 印過了。'); return; } o.push(x); a.msg('', '印出 ' + x + '。'); paint(); if (o.length === q.r * q.c) { a.did('in', ['每個數字都印一張', 'control', '重複 (清單 數字 的長度) 次']); a.did('a', ['換花色時，數字回到 A', 'data', '變數 (數字編號) 設為 (1)']); a.did('ni', ['下一種花色', 'data', '變數 (花色編號) 改變 (1)']); a.win(q.r + ' 種花色 × ' + q.c + ' 個數字，' + o.length + ' 張都印好了！'); } });
      a.on('nj', function () { j = Math.min(q.c, j + 1); paint(); }); a.on('rj', function () { j = 0; paint(); }); a.on('ni', function () { i = Math.min(q.r, i + 1); a.msg('', i < q.r ? '換成 ' + q.su[i] + '。<b>數字現在在哪裡？</b>' : '花色用完了。'); paint(); }); a.on('re', function () { i = j = 0; o = []; paint(); });
      a.go('按按鈕操作印牌機，把 <b>' + q.r + ' 種花色、每種 ' + q.c + ' 張</b>全部印出來。'); a.msg('', '橘色框是現在的花色和數字。'); paint();
    } },
    /* 找出少了哪兩張：照順序找才不會漏 */
    2: { title: '🔎 少了哪兩張', make: function () { var r = rnd(3, 4), c = rnd(4, 5), all = []; range(0, r - 1).forEach(function (i) { range(0, c - 1).forEach(function (j) { all.push([i, j]); }); }); all = mix(all); return { r: r, c: c, miss: all.slice(0, 2), deck: all.slice(2) }; }, play: function (a) {
      var q = a.q, got = [];
      function paint() { a.st.innerHTML = lab('🃏 桌上的牌（' + q.deck.length + ' 張）') + row(q.deck.map(function (x) { return box(H.SU[x[0]] + H.NU[x[1]], '', 'min-width:42px;padding:4px 7px;font-size:15px;color:' + (x[0] % 3 ? '#dc2626' : '#1e293b')); }).join('')) + lab('🔎 少的是哪兩張？點出來') + '<div style="display:grid;grid-template-columns:repeat(' + q.c + ',52px);gap:5px">' + range(0, q.r - 1).map(function (i) { return range(0, q.c - 1).map(function (j) { var g = got.indexOf(i + '_' + j) >= 0; return '<button type="button" data-act="c' + i + '_' + j + '" style="height:38px;border-radius:8px;border:2px solid ' + (g ? '#16a34a' : '#c7d2fe') + ';background:' + (g ? '#dcfce7' : '#eef2ff') + ';font:inherit;font-weight:900;cursor:pointer;color:' + (i % 3 ? '#dc2626' : '#1e293b') + '">' + H.SU[i] + H.NU[j] + '</button>'; }).join(''); }).join('') + '</div>'; a.bar('<b>找到 ' + got.length + '／2 張</b>'); }
      range(0, 3).forEach(function (i) { range(0, 4).forEach(function (j) { a.on('c' + i + '_' + j, function () { var k = i + '_' + j; if (got.indexOf(k) >= 0) return; if (!q.miss.some(function (m) { return m[0] === i && m[1] === j; })) { a.miss(H.SU[i] + H.NU[j] + ' 在桌上，沒有少。'); return; } got.push(k); a.msg('', '對，少了 ' + H.SU[i] + H.NU[j] + '。'); paint(); if (got.length === 2) { a.did('o', ['一種花色一種花色找', 'control', '重複 (清單 花色 的長度) 次']); a.did('i', ['每種花色，從 A 開始一個一個看', 'control', '重複 (清單 數字 的長度) 次']); a.win('應該有 ' + q.r + ' × ' + q.c + ' ＝ ' + q.r * q.c + ' 張。一種花色看完再看下一種，就不會漏掉。'); } }); }); });
      a.go('一副 <b>' + q.r + ' 種花色、每種 ' + q.c + ' 張</b>的牌，洗亂以後少了 2 張。'); a.msg('', '怎麼找才不會漏掉？'); paint();
    } }
  };

  /* ═══ 7 動物點點名 ═══ */
  var PETS = ['🐶', '🐰', '🐢', '🐻'];
  D.scope.more = {
    /* 自己當計數員 */
    1: { title: '📋 當計數員', lives: 2, make: function () { var p = mix(PETS).slice(0, 2), s; do { s = range(1, 5).map(function () { return rnd(0, 1); }); } while (s.indexOf(0) < 0 || s.indexOf(1) < 0); return { p: p, s: s }; }, play: function (a) {
      var q = a.q, i = 0, n = [0, 0, 0], done = [0, 0];
      function ct(k, t, c) { return '<button type="button" data-act="n' + k + '" style="border:0;border-radius:14px;background:' + c + ';color:#fff;font:inherit;font-weight:900;padding:11px 16px;cursor:pointer;min-width:118px">' + t + '<div style="font-size:36px;line-height:1.2;color:#fde047">' + n[k] + '</div><small>點一下 ＋1</small></button>'; }
      function paint() { a.st.innerHTML = '<div style="text-align:center;margin-bottom:14px"><div style="display:inline-block;background:#fef3c7;border-radius:50%;width:96px;height:96px;font-size:58px;line-height:96px">' + (q.p[q.s[i]] || '✓') + '</div><div style="font-weight:900">' + (i < 5 ? '來了！' : '') + '</div></div>' + row(ct(0, q.p[0] + ' 自己的', '#0f172a') + ct(1, q.p[1] + ' 自己的', '#0f172a') + ct(2, '📋 大家的', '#7c3aed'), 'justify-content:center'); a.bar('<b>第 ' + Math.min(5, i + 1) + '／5 隻</b>'); }
      range(0, 2).forEach(function (k) { a.on('n' + k, function () { if (i >= 5) return; var own = q.s[i]; if (k < 2 && k !== own) { a.miss('來的是 ' + q.p[own] + '，' + q.p[k] + ' 自己的次數不能動。'); return; } var w = k === 2 ? 1 : 0; if (done[w]) { a.miss('這一隻已經加過了，一隻只加一次。'); return; } done[w] = 1; n[k]++; if (done[0] && done[1]) { i++; done = [0, 0]; } a.msg('', done[0] || done[1] ? '還有一個計數器也要加。' : '記好了，換下一隻。'); paint(); if (i >= 5) { a.did('own', ['牠自己的 ＋1', 'data', '變數 (我的次數) 改變 (1)']); a.did('all', ['大家的 ＋1', 'data', '變數 (總次數) 改變 (1)']); a.win(q.p[0] + ' ' + n[0] + ' 次、' + q.p[1] + ' ' + n[1] + ' 次，大家一共 ' + n[2] + ' 次。'); } }); });
      a.go('換你當計數員。動物一隻一隻來，每來一隻，要點<b>兩個</b>計數器。'); a.msg('', '牠自己的，還有大家的。'); paint();
    } },
    /* 偵探：線藏起來了，點點看誰和誰共用 */
    2: { title: '🕵️ 誰和誰共用', lives: 1, make: function () { return { p: mix(PETS).slice(0, 3), t: mix(['01', '02', '12', 'all', 'none']).slice(0, 2) }; }, play: function (a) {
      var q = a.q, n, sh, last, r = 0, G = { all: [0, 0, 0], none: [0, 1, 2], '01': [0, 0, 1], '02': [0, 1, 0], '12': [0, 1, 1] };
      function re() { n = [0, 0, 0]; sh = ['', '', '']; last = -1; }
      function paint() { a.st.innerHTML = '<div style="display:flex;gap:16px;flex-wrap:wrap;justify-content:center">' + q.p.map(function (x, i) { return '<div style="text-align:center"><div style="min-height:44px;margin-bottom:5px"><span style="display:inline-block;background:' + (sh[i] === '' ? 'transparent' : last === i ? '#fde047' : '#e2e8f0') + ';border-radius:12px;padding:5px 16px;font-size:22px;font-weight:900">' + (sh[i] === '' ? '&nbsp;' : sh[i]) + '</span></div><button type="button" data-act="p' + i + '" style="border:3px solid #0ea5e9;background:#fff;border-radius:50%;width:92px;height:92px;font-size:50px;cursor:pointer;line-height:1">' + x + '</button></div>'; }).join('') + '</div>'; a.bar('<b>你的推理：</b>' + btn('g01', q.p[0] + q.p[1] + ' 共用', 1) + btn('g02', q.p[0] + q.p[2] + ' 共用', 1) + btn('g12', q.p[1] + q.p[2] + ' 共用', 1) + btn('gall', '三隻共用', 1) + btn('gnone', '各用各的', 1) + btn('re', '↺ 歸零', 1) + '<b>第 ' + (r + 1) + '／2 次</b>'); }
      range(0, 2).forEach(function (i) { a.on('p' + i, function () { var c = G[q.t[r]][i]; n[c]++; sh[i] = n[c]; last = i; paint(); a.msg('', q.p[i] + ' 說：<b>' + n[c] + '</b>'); }); }); a.on('re', function () { re(); a.msg('', '計數器都變回 0 了。'); paint(); });
      ['01', '02', '12', 'all', 'none'].forEach(function (t) { a.on('g' + t, function () { if (sh.some(function (x) { return x === ''; })) { a.msg('', '線索還不夠。<b>每一隻都點過</b>，再推理。'); return; } if (t !== q.t[r]) { a.miss('不是這樣。按 ↺ 歸零，先點一隻，再點另一隻：如果是<b>各記各的</b>，牠應該說 1。'); return; } if (t !== 'none') a.did('all', ['共用一個計數器', 'data', '變數 (總次數)：適用於所有角色']); if (t !== 'all') a.did('own', ['自己用一個計數器', 'data', '變數 (我的次數)：僅適用當前角色']); if (!r) { r = 1; re(); paint(); a.msg('', '✔ 推理正確！線<b>重新接過</b>了，再推理一次。'); return; } a.win('兩次都推理正確！' + (t === 'none' ? '每一隻都是從 1 開始數。' : '點別隻，牠說的數字也會跟著變大，就是<b>共用</b>。')); }); });
      a.go('線被藏起來了。<b>點點看</b>動物說幾，找出誰和誰用<b>同一個</b>計數器。'); a.msg('', '點一隻，牠會說出計數器上的數字。'); re(); paint();
    } }
  };

  /* ═══ 8 戰車王 ═══ */
  D.tank.more = {
    /* 換你當敵機：一直注意，被碰到才扣，一顆只扣一次 */
    1: { title: '🛸 換你當敵機', lives: 4, make: function () { return { hp: 3, gap: range(1, 12).map(function () { return rnd(14, 40); }), side: range(1, 12).map(function () { return Math.random() < 0.3 ? 1 : 0; }) }; }, play: function (a) {
      var q = a.q, hp = q.hp, y = 0, k = 0, wait = 22, on = false, used = false, gone = true;
      a.st.innerHTML = '<div style="position:relative;height:216px;background:#0f172a;border-radius:12px;overflow:hidden"><div class="me" style="position:absolute;left:50%;top:14px;transform:translateX(-50%);font-size:52px;line-height:1">🛸</div><div class="bl" style="position:absolute;left:50%;transform:translateX(-50%);font-size:26px;line-height:1;opacity:0">🚀</div><div class="hh" style="position:absolute;left:12px;bottom:9px;font-size:20px"></div></div>';
      var B = a.st.querySelector('.bl'), M = a.st.querySelector('.me'), HH = a.st.querySelector('.hh');
      function show() { HH.textContent = hp > 0 ? '❤️'.repeat(hp) : '血量 0'; } show();
      a.timer(function () {
        if (gone) return; if (wait > 0) { wait--; if (!wait) { y = 216; used = false; } return; }
        y -= 6; var side = q.side[k % 12]; B.style.opacity = 1; B.style.top = y + 'px'; B.style.left = side ? '78%' : '50%'; var t = !side && y < 62 && y > -34; if (t !== on) { on = t; M.textContent = t ? '💥' : '🛸'; if (!t && !used && hp > 0) a.miss('剛剛那一顆打中你，<b>漏掉了</b>。要一直注意。'); }
        if (y < -40) { B.style.opacity = 0; k++; wait = q.gap[k % 12]; }
      }, 45);
      a.bar(btn('go', '▶ 開始') + btn('hit', '💔 扣 1 點血') + btn('bye', '👋 我消失', 1));
      a.on('go', function () { if (!gone) return; gone = false; a.msg('', '子彈來了！有些不會打中你。'); });
      a.on('hit', function () { if (gone) { a.msg('', '先按 ▶ 開始。'); return; } if (!on) { a.miss('現在沒有被打中，不能扣。'); return; } if (used) { a.miss('同一顆子彈<b>只能扣一次</b>。'); return; } if (hp <= 0) { a.msg('', '已經沒有血了，該做什麼？'); return; } used = true; hp--; show(); a.msg('', hp ? '扣 1 點，剩 ' + hp + ' 點。繼續注意！' : '血量是 0 了！'); });
      a.on('bye', function () { if (gone) return; if (hp > 0) { a.miss('還有 ' + hp + ' 點血，不能消失。'); return; } gone = true; M.style.opacity = 0.15; a.did('ev', ['一直注意有沒有被打中', 'control', '重複無限次']); a.did('if', ['被打中，扣 1 點', 'data', '變數 (敵機血量) 改變 (-1)']); a.did('w', ['同一顆不要重複扣', 'control', '等待 (0.5) 秒']); a.did('bye', ['沒有血了，消失', 'control', '分身刪除']); a.win('你一直注意，每一顆只扣一次，血用完才消失。'); });
      a.go('換你<b>當敵機</b>，有 3 點血。被子彈<b>碰到</b>就扣 1 點，血用完就消失。'); a.msg('', '準備好了，按 ▶ 開始。');
    } },
    /* 每輛各記各的血量：預測誰會消失 */
    2: { title: '🔮 哪幾輛會消失', lives: 1, make: function () { var hp = [rnd(1, 3), rnd(1, 3), rnd(1, 3), rnd(1, 3)], s, dead; do { s = range(1, 8).map(function () { return rnd(0, 3); }); dead = hp.map(function (h, i) { return s.filter(function (x) { return x === i; }).length >= h ? 1 : 0; }); } while (dead.indexOf(0) < 0 || dead.indexOf(1) < 0); return { hp: hp, s: s, dead: dead }; }, play: function (a) {
      var q = a.q, my = [0, 0, 0, 0], N = ['甲', '乙', '丙', '丁'];
      function paint() { a.st.innerHTML = lab('🛸 四輛敵機（各有各的血量）') + row(q.hp.map(function (h, i) { return key('e' + i, '<span style="font-size:30px">' + (my[i] ? '💨' : '🛸') + '</span><br>' + N[i] + '　' + '❤️'.repeat(h) + '<small>' + (my[i] ? '會消失' : '還在') + '</small>', my[i], 'min-width:104px;'); }).join('')) + lab('🚀 子彈依序打中') + row(q.s.map(function (x) { return box(N[x], '', 'min-width:44px'); }).join('')); a.bar(btn('ok', '檢查')); }
      range(0, 3).forEach(function (i) { a.on('e' + i, function () { my[i] = 1 - my[i]; paint(); }); });
      a.on('ok', function () { var w = range(0, 3).filter(function (i) { return my[i] !== q.dead[i]; }); if (w.length) { a.miss(N[w[0]] + '再算一次：它有 ' + q.hp[w[0]] + ' 點血，被打中幾次？'); return; } a.did('own', ['每輛記自己的血量', 'data', '變數 (敵機血量)：僅適用當前角色']); a.did('if', ['自己的血量用完', 'control', '如果 (敵機血量 = 0) 那麼']); a.did('bye', ['自己消失', 'control', '分身刪除']); a.win('每一輛<b>只算自己</b>被打中幾次。'); });
      a.go('打完 8 發以後，<b>哪幾輛會消失</b>？點一下選起來。'); a.msg('', '每輛的血量不一樣，要分開算。'); paint();
    } }
  };

  /* ═══ 9 分身 ═══ */
  function strip(want, sel, act) { return '<div style="overflow-x:auto"><div style="display:grid;grid-template-columns:repeat(13,minmax(40px,1fr));gap:4px;min-width:560px">' + range(0, 12).map(function (i) { var w = want.indexOf(i) >= 0, s = sel.indexOf(i) >= 0; return '<' + (act ? 'button type="button" data-act="c' + i + '"' : 'div') + ' style="height:84px;border-radius:9px;font:inherit;font-weight:900;text-align:center;border:2px solid ' + (w ? '#ea580c' : s ? '#2563eb' : '#e2e8f0') + ';background:' + (s ? '#dbeafe' : w ? '#fff7ed' : '#fff') + (act ? ';cursor:pointer' : '') + '"><div style="height:21px">' + (w ? '🚩' : '') + '</div><div style="font-size:25px;height:33px">' + (s ? '🤖' : '') + '</div>' + i + '</' + (act ? 'button' : 'div') + '>'; }).join('') + '</div></div>'; }
  D.clone.more = {
    /* 自己按：改號碼、影印 */
    1: { title: '🖨️ 自己按影印機', make: function () { var t = [rnd(1, 3)]; t.push(t[0] + rnd(1, 3)); t.push(t[1] + rnd(1, 3)); if (Math.random() < 0.5) t.push(t[2] + rnd(1, 2)); return { t: t }; }, play: function (a) {
      var q = a.q, n = 0, o = [];
      function paint() { a.st.innerHTML = strip(q.t, o) + '<div class="g-r" style="margin-top:12px">' + box('<span style="font-size:32px">🤖</span><br><span style="font-size:24px">' + n + ' 號</span>', '本尊', 'border-color:#2563eb') + '</div>'; a.bar(btn('inc', '號碼 ＋1', 1) + btn('cp', '🖨️ 影印一個') + btn('re', '↺ 重新來', 1)); }
      a.on('inc', function () { n = Math.min(12, n + 1); a.msg('', '本尊變成 <b>' + n + '</b> 號。' + (o.length ? '印好的' + o.join('、') + ' 號<b>都沒變</b>。' : '')); paint(); });
      a.on('cp', function () { if (o.indexOf(n) >= 0) { a.miss(n + ' 號印過了，會有兩個站在同一格。'); return; } if (q.t.indexOf(n) < 0) { a.miss('現在是 ' + n + ' 號，那一格沒有 🚩。'); return; } o.push(n); a.msg('', '印出 <b>' + n + ' 號</b>，走到 ' + n + ' 號格。'); paint(); if (o.length === q.t.length) { a.did('i', ['號碼 ＋1', 'data', '變數 (編號) 改變 (1)']); a.did('c', ['影印一個', 'control', '建立 (自己) 的分身']); a.win('都站好了。印出來的號碼，就是<b>按下影印那一刻</b>的號碼。'); } else if (q.t.some(function (x) { return x < n && o.indexOf(x) < 0; })) a.msg('', '前面有 🚩 沒印到，按 ↺ 重新來。'); });
      a.on('re', function () { n = 0; o = []; a.msg('', '本尊回到 0 號。'); paint(); }); a.go('自己操作影印機，讓機器人站到每一個 <b>🚩</b>。'); a.msg('', '機器人會走到和身上號碼一樣的格子。'); paint();
    } },
    /* 預測會站在哪裡 */
    2: { title: '🔮 猜機器人站哪裡', lives: 2, make: function () { var n = pick([3, 4]), b = rnd(1, n > 3 ? 2 : 3), s = rnd(0, n > 3 ? 4 : 3), f = pick(['inc', 'cp']), x = s, o = []; range(1, n).forEach(function () { if (f === 'inc') x += b; o.push(x); if (f === 'cp') x += b; }); return { s: s, b: b, f: f, n: n, ans: o }; }, play: function (a) {
      var q = a.q, my = [];
      function paint() { a.st.innerHTML = '<div style="font-size:16.5px;font-weight:800;line-height:2;margin-bottom:10px">本尊一開始是 <b style="color:#c2410c">' + q.s + ' 號</b>。下面兩件事，照順序做 <b style="color:#c2410c">' + q.n + ' 輪</b>：<br>' + (q.f === 'inc' ? '① 號碼加 ' + q.b + '　② 影印一個' : '① 影印一個　② 號碼加 ' + q.b) + '</div>' + strip([], my, true); a.bar(btn('ok', '檢查') + '<b>選了 ' + my.length + '／' + q.n + ' 格</b>'); }
      range(0, 12).forEach(function (i) { a.on('c' + i, function () { var k = my.indexOf(i); if (k >= 0) my.splice(k, 1); else if (my.length < q.n) my.push(i); paint(); }); });
      a.on('ok', function () { if (my.length < q.n) { a.msg('', '要選 ' + q.n + ' 格。'); return; } if (my.slice().sort(function (x, y) { return x - y; }).join() !== q.ans.join()) { a.miss('第一輪：' + (q.f === 'inc' ? '<b>先加</b>，再影印' : '<b>先影印</b>，再加') + '。所以第一個機器人是幾號？'); return; } var i = ['號碼加 ' + q.b, 'data', '變數 (編號) 改變 (' + q.b + ')'], c = ['影印一個', 'control', '建立 (自己) 的分身']; a.did('set', ['一開始是 ' + q.s + ' 號', 'data', '變數 (編號) 設為 (' + q.s + ')']); a.did(q.f === 'inc' ? 'i' : 'c', q.f === 'inc' ? i : c); a.did(q.f === 'inc' ? 'c' : 'i', q.f === 'inc' ? c : i); a.win('機器人是 ' + q.ans.join('、') + ' 號。' + (q.f === 'inc' ? '先加再印，第一個就不是 ' + q.s + ' 號。' : '先印再加，第一個還是 ' + q.s + ' 號。')); });
      a.go('影印機要開始了。先猜猜看，<b>' + q.n + ' 個機器人會站在哪幾格</b>？'); a.msg('', '注意先做哪一件事。'); paint();
    } }
  };

  /* ═══ 10 螞蟻搬乳酪 ═══ */
  var HM = '🕳️', CH = '🧀', GR = '🌿';
  function trip(n, min) { var p, c, s, h; do { p = [GR]; while (p.length < n) p.push(pick([HM, CH, GR].filter(function (x) { return x !== p[p.length - 1]; }))); c = 0; s = 0; h = 0; p.forEach(function (x) { if (x === CH) c = 1; else if (x === HM) { h++; if (c) { s++; c = 0; } } }); } while (s < min || h === s); return { p: p, s: s }; }
  D.ant.more = {
    /* 當裁判：螞蟻自己走，該加分的時候按 */
    1: { title: '🏆 當裁判', make: function () { return trip(9, 2); }, play: function (a) {
      var q = a.q, i = -1, t = 0, on = false, c = 0, sc = 0, hit = false, due = false, T = a.opts.fast ? 6 : 34, bad = false;
      function paint() { a.st.innerHTML = '<div style="display:flex;gap:14px;justify-content:center;margin-bottom:12px">' + [HM, GR, CH].map(function (x) { var h = i >= 0 && q.p[i] === x; return '<div style="width:112px;height:104px;border-radius:14px;border:3px solid ' + (h ? '#ea580c' : '#cbd5e1') + ';background:' + (h ? '#fff7ed' : '#f8fafc') + ';text-align:center;font-size:34px;line-height:1.35">' + x + '<div style="font-size:30px;line-height:1.2">' + (h ? '🐜' : '&nbsp;') + '</div></div>'; }).join('') + '</div><div style="text-align:center;font-size:19px;font-weight:900">牌子：<span style="background:' + (c ? '#fde68a' : '#e2e8f0') + ';border-radius:9px;padding:4px 14px">' + (c ? '🧀 搬運中' : '🔍 找乳酪') + '</span>　🏆 ' + sc + '</div>'; }
      function start() { i = -1; t = T; on = true; c = sc = 0; hit = due = bad = false; a.msg('', '螞蟻出發了！'); paint(); }
      function close() { if (due && !hit) { bad = true; a.miss('剛剛回到家，而且牌子是「搬運中」，<b>漏掉 1 分</b>。'); } }
      a.timer(function () { if (!on) return; if (++t < T) return; t = 0; close(); if (due) c = 0; i++; hit = false; due = false; if (i >= q.p.length) { on = false; i = q.p.length - 1; paint(); if (!bad && sc === q.s) { a.did('if', ['回到家，而且牌子是「搬運中」', 'control', '如果 碰到 (蟻穴)？ 且 (狀態 = 搬運中) 那麼']); a.did('pt', ['加 1 分', 'data', '變數 (分數) 改變 (1)']); a.win('一共 ' + sc + ' 分，判得很準！兩件事<b>都成立</b>才加分。'); } else a.msg('bad', '這一趟有判錯的，按 ▶ 再看一次。'); return; } if (q.p[i] === CH) c = 1; due = q.p[i] === HM && !!c; paint(); }, 50);
      a.bar(btn('go', '▶ 開始') + btn('pt', '🏆 加 1 分')); a.on('go', start);
      a.on('pt', function () { if (!on) { a.msg('', '先按開始。'); return; } if (hit) { a.msg('', '這一次已經加過了。'); return; } if (!due) { bad = true; a.miss(q.p[i] !== HM ? '牠還沒回到家。' : '牠回家了，可是牌子是「找乳酪」，是<b>空手</b>回來的。'); return; } hit = true; sc++; a.msg('', '加 1 分！'); paint(); });
      a.go('這次你當<b>裁判</b>。螞蟻會自己走，該加分的時候按 🏆。'); a.msg('', '看兩件事：在不在家、牌子寫什麼。按 ▶ 開始。'); paint();
    } },
    /* 行程表：每一站離開的時候，牌子該是什麼 */
    2: { title: '📋 螞蟻的行程表', make: function () { return trip(8, 1); }, play: function (a) {
      var q = a.q, n = q.p.length, my = range(1, n).map(function () { return 0; }), sc = 0, want = [], c = 0; q.p.forEach(function (x) { if (x === CH) c = 1; else if (x === HM) c = 0; want.push(c); });
      function paint(w) { a.st.innerHTML = '<div style="display:flex;gap:8px;flex-wrap:wrap">' + q.p.map(function (x, i) { return '<div style="text-align:center;width:88px"><div style="font-size:34px;line-height:1.3">' + x + '</div><div style="font-size:12px;font-weight:800;color:#64748b">第 ' + (i + 1) + ' 站</div>' + '<button type="button" data-act="f' + i + '" style="margin-top:5px;width:88px;border-radius:10px;border:2.5px solid ' + (w === i ? '#dc2626' : my[i] ? '#ca8a04' : '#94a3b8') + ';background:' + (my[i] ? '#fde68a' : '#f1f5f9') + ';font:inherit;font-size:14px;font-weight:900;padding:8px 2px;cursor:pointer">' + (my[i] ? '搬運中' : '找乳酪') + '</button></div>'; }).join('') + '</div>'; a.bar(step('s', '最後幾分', sc) + btn('ok', '檢查')); }
      range(0, n - 1).forEach(function (i) { a.on('f' + i, function () { my[i] = 1 - my[i]; paint(); }); }); a.on('num', function (_, d) { sc = Math.max(0, Math.min(6, sc + d)); paint(); });
      a.on('ok', function () { var i = my.findIndex(function (x, j) { return x !== want[j]; }); if (i >= 0) { paint(i); a.miss('第 ' + (i + 1) + ' 站不對。' + (q.p[i] === GR ? '經過草地，牌子<b>不會變</b>，和前一站一樣。' : q.p[i] === CH ? '碰到乳酪了，牌子要改嗎？' : '回到家放下乳酪，牌子要改嗎？')); return; } if (sc !== q.s) { a.miss('牌子都對了，分數再算一次：回到家<b>而且</b>有搬乳酪，才加 1 分。'); return; } a.did('on', ['碰到乳酪', 'data', '變數 (狀態) 設為 (搬運中)']); a.did('off', ['搬回家以後', 'data', '變數 (狀態) 設為 (找乳酪)']); a.did('pt', ['真的搬回來才加分', 'data', '變數 (分數) 改變 (1)']); a.win('每一站都對，一共 ' + sc + ' 分。'); });
      a.go('這是螞蟻的<b>行程表</b>。每一站<b>離開的時候</b>，牌子應該是什麼？點一下可以翻面。'); a.msg('', '最後再算算看一共幾分。'); paint();
    } }
  };
})(typeof window !== 'undefined' ? window : this);
