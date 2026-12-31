/* =====================================================================
   上學期概念互動：十關、十種玩法
   ---------------------------------------------------------------------
   老師的四句話，一句都不能漏：
     「互動感覺與程式不相關」　　　　　　　　⇒ 玩的就是這一關程式的那個重點
     「互動裡面提到太多程式了,應該是轉化為概念,引導出程式」⇒ 玩的時候不出現程式的詞，最後才翻譯
     「每次題目應該要有變化,不能只有一種固定操作方式」　　⇒ 題目每次隨機；看結果判定，做法不只一種
     「怎麼每一關都一樣?」　　　　　　　　　　⇒ 十關十種玩法，不可以套同一個模板
   共用的只有外框：題目列、回合數、最後的「你做的事，程式怎麼說」（用學生自己做的動作產生）。
     locker 限步數整理　roll 放大鏡掃名單　song 轉音樂盒　sum 倒水　draw 轉盤
     deal 拉出牌陣　scope 接線　tank 射擊　clone 調號碼和間隔　ant 地圖搬運
   ⚠️ 要先載入 conceptlab.js。
   ⚠️ 連續拖曳（放大鏡、把手、牌陣、螞蟻…）用 grab()：途中只改樣式，不重畫被抓住的那個元素，不然拖曳會中斷。
   ===================================================================== */
(function (global) {
  'use strict';
  var C = global.CONCEPTLAB, rnd = C._rnd, esc = C._esc;
  function pick(a) { return a[rnd(0, a.length - 1)]; }
  function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function range(a, b) { var o = []; for (; a <= b; a++) o.push(a); return o; }
  var CAT = { control: '#ffab19', data: '#ff8c1a', list: '#ff661a', looks: '#9966ff', sound: '#cf63cf', sense: '#5cb1d6' };
  var CSS = [
    '.g-ti{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:18px;font-weight:900;color:#9a3412;margin-bottom:8px}.g-ti span{font-size:14px;color:#64748b}',
    '.g-hp{font-style:normal;margin-right:12px;letter-spacing:1px}',
    '.g-go{background:#fff7ed;border:2px solid #fdba74;border-radius:12px;padding:9px 14px;font-size:16px;font-weight:800;color:#7c2d12;line-height:1.75;margin-bottom:10px}.g-go b{color:#c2410c}',
    '.g-st{position:relative;border:3px solid #fb923c;border-radius:14px;background:#fff;padding:26px 14px 14px;min-height:150px;overflow:hidden;box-shadow:0 4px 14px rgba(234,88,12,.14)}.g-st::before{content:"👇 在這裡操作";position:absolute;left:0;top:0;background:#fb923c;color:#fff;font-size:12.5px;font-weight:900;padding:2px 13px 3px;border-radius:0 0 11px 0}',
    '.g-m{margin:0 0 10px;border-radius:10px;padding:9px 13px;font-size:15px;font-weight:700;line-height:1.6;min-height:42px;box-sizing:border-box;background:#eff6ff;color:#1e3a8a}.g-m.good{background:#dcfce7;color:#166534}.g-m.bad{background:#fee2e2;color:#991b1b}',
    '.g-b{display:flex;gap:9px;flex-wrap:wrap;align-items:center;margin-top:10px}.g-btn{border:0;border-radius:11px;background:#16a34a;color:#fff;font:inherit;font-size:16px;font-weight:900;padding:9px 18px;cursor:pointer}.g-btn.w{background:#fff;color:#475569;border:2px solid #cbd5e1;font-size:14px;padding:7px 14px}.g-btn:disabled{background:#cbd5e1;color:#fff;cursor:not-allowed}',
    '.g-n{display:inline-flex;align-items:center;gap:7px;font-weight:900;font-size:15px;color:#334155}.g-n button{width:38px;height:38px;border-radius:50%;border:2px solid #fb923c;background:#fff;color:#9a3412;font:inherit;font-size:19px;font-weight:900;cursor:pointer}.g-n b{min-width:42px;text-align:center;font-size:20px;color:#c2410c}',
    '.g-r{display:flex;gap:9px;flex-wrap:wrap;align-items:center}',
    '.g-i{min-width:72px;border:2px solid #cbd5e1;border-radius:11px;background:#fff;text-align:center;padding:6px 9px;font-size:17px;font-weight:900;color:#1e293b;line-height:1.45}.g-i small{display:block;font-size:11.5px;color:#64748b;font-weight:800}',
    '.g-t{cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none}.g-t.held{outline:4px solid #facc15}.g-ab{position:absolute;touch-action:none;user-select:none;-webkit-user-select:none}',
    '.g-sum{margin-top:12px;background:#eef2ff;border:1px solid #c7d2fe;border-radius:14px;padding:13px 16px}.g-sum h4{margin:0 0 8px;font-size:16px;font-weight:900;color:#3730a3}',
    '.g-pair{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:7px;font-size:15px;font-weight:800;color:#334155}.g-pair span{background:#fff;border:1.5px solid #c7d2fe;border-radius:9px;padding:6px 11px}.g-pair em{font-style:normal;color:#fff;border-radius:7px;padding:7px 12px;box-shadow:inset 0 -2px 0 rgba(0,0,0,.14)}.g-pair i{font-style:normal;background:#fff;color:#334155;border-radius:999px;padding:1px 9px;margin:0 2px}',
    /* 各關 */
    '.lk-goal{display:flex;gap:7px;flex-wrap:wrap;align-items:center;background:#f1f5f9;border-radius:10px;padding:7px 11px;margin-bottom:11px;font-size:14.5px;color:#475569}.lk-goal span{background:#fff;border:1.5px solid #cbd5e1;border-radius:8px;padding:3px 9px;font-weight:800;color:#1e293b}.lk-goal small{color:#94a3b8;margin-right:5px;font-weight:900}',
    '.lk-h{font-size:16px;font-weight:900;margin-bottom:7px}.lk-h span{font-size:12.5px;font-weight:700;opacity:.8;margin-left:9px}',
    '.lk-box{background:linear-gradient(#0369a1,#075985);border-radius:14px;padding:11px 12px 13px;color:#fff;box-shadow:inset 0 0 0 4px #0c4a6e,0 3px 0 #0c4a6e}.lk{display:flex;flex-wrap:wrap;align-items:stretch;row-gap:8px}',
    '.lk .gap{width:30px;min-height:84px;display:flex;align-items:center;justify-content:center;font-size:19px;font-weight:900;color:#7dd3fc;border-radius:9px;cursor:pointer}.lk .gap.end{width:auto;flex:1;min-width:86px;border:2.5px dashed #7dd3fc;margin-left:8px;font-size:13.5px}.lk .gap.over{background:#fde047;color:#713f12;outline:0}',
    '.lk-i{position:relative;min-width:76px;border:3px solid #fff;border-radius:11px;background:#fff;box-shadow:0 3px 6px rgba(0,0,0,.25);text-align:center;padding:4px 8px 6px;font-size:15px;font-weight:900;color:#1e293b;line-height:1.35;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none}.lk-i small{display:block;font-size:11.5px;color:#64748b;font-weight:800}.lk-i em{display:block;font-style:normal;font-size:28px;line-height:1.25}.lk-i.held{outline:4px solid #facc15}',
    '.lk .lk-i.over{outline:0;border-color:#f97316;background:#ffedd5}.lk .lk-i.over::after{content:"換掉它";position:absolute;left:50%;top:-13px;transform:translateX(-50%);background:#ea580c;color:#fff;border-radius:999px;padding:1px 10px;font-size:12.5px;white-space:nowrap}',
    '.lk .lk-i.new{border-color:#22c55e;background:#dcfce7;animation:lkn .45s}@keyframes lkn{0%{transform:scale(1.25)}100%{transform:none}}',
    '.lk-bag{margin-top:11px;border:3px dashed #d97706;background:#fffbeb;border-radius:14px;padding:9px 12px 12px;color:#92400e;min-height:118px}.lk-bag.over{background:#fde68a;outline:0}',
    '.lk-how{display:flex;gap:7px;flex-wrap:wrap;margin-top:10px}.lk-how span{background:#fff;border:1.5px solid #cbd5e1;border-radius:999px;padding:3px 12px;font-size:13.5px;font-weight:700;color:#475569}.lk-how b{color:#c2410c}',
    '.rl{position:relative;display:flex;flex-direction:column;gap:5px;max-width:330px}.rl div{height:40px;border-radius:9px;background:#334155;color:#334155;font-size:19px;font-weight:900;padding:5px 14px 0 60px;position:relative}.rl div.on{background:#fff;color:#1e293b;box-shadow:inset 0 0 0 2px #2563eb}.rl div.seen::after{content:"✕";position:absolute;right:14px;color:#94a3b8}.rl div i{position:absolute;left:14px;font-style:normal;font-size:13px;top:9px;color:#94a3b8}.rl div span{position:static}.rl .len{left:270px;font-size:44px;cursor:grab;z-index:3;line-height:1}',
    '.sg2{display:flex;gap:5px;flex-wrap:wrap;margin-bottom:12px}.sg2 div{width:46px;border:2px solid #cbd5e1;border-radius:9px;background:#fff;text-align:center;font-weight:900;font-size:16px;padding:7px 0;color:#94a3b8}.sg2 div.p{background:#dcfce7;border-color:#16a34a;color:#166534}.sg2 div.n{border-color:#ea580c;box-shadow:0 0 0 3px #fed7aa;color:#1e293b}.sg2 div.x{background:#fee2e2;border-color:#dc2626;color:#991b1b}',
    '.g-t.crank,.knob{cursor:grab;touch-action:none}'
  ].join('');

  /** 連續拖曳：el 上按住就一直叫 move(x, y, 事件)（x、y 是相對 box 的位置） */
  function grab(el, box, f) {
    var on = false;
    function at(e) { var r = box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, r]; }
    el.addEventListener('pointerdown', function (e) { on = true; try { el.setPointerCapture(e.pointerId); } catch (x) { /* 沒關係 */ } e.preventDefault(); e.stopPropagation(); var p = at(e); if (f.down) f.down(p[0], p[1], p[2]); });
    el.addEventListener('pointermove', function (e) { if (!on) return; var p = at(e); f.move(p[0], p[1], p[2]); });
    function end() { if (!on) return; on = false; if (f.up) f.up(); }
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  }
  function blk(t) { return esc(t).replace(/\(([^()]*)\)/g, '<i>$1</i>'); }
  function step(id, t, v) { return '<span class="g-n">' + t + '<button type="button" data-n="' + id + ':-1" aria-label="' + t + '少一點">−</button><b>' + v + '</b><button type="button" data-n="' + id + ':1" aria-label="' + t + '多一點">＋</button></span>'; }
  var AC = null;
  function beep(n) { try { AC = AC || new (global.AudioContext || global.webkitAudioContext)(); var o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = 261.6 * Math.pow(2, [0, 2, 4, 5, 7, 9, 11][n - 1] / 12); g.gain.setValueAtTime(0.12, AC.currentTime); g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + 0.35); o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + 0.36); } catch (e) { /* 沒有聲音也能玩 */ } }

  /**
   * 外框。def：{ icon name title rounds rule  make(k)→題目  play(api) }
   *   play(a)：a.q 題目、a.st 舞台、a.go(字) 換題目列、a.msg(類,字)、a.bar(html)＋a.on(名,函式) 按鈕、
   *            a.win(字) 這一回合過了、a.miss(字) 做錯一次、a.timer(函式,毫秒)、a.did(鍵,[你做的,分類,積木]) 記下來最後翻譯
   *   回傳 { drop, key, auto(){…} }；auto 只給測試用（照正確的做法操作一次）
   */
  function game(def) {
    return function (host, opts, ui) {
      var doc = global.document;
      if (!doc.getElementById('g-style')) { var st = doc.createElement('style'); st.id = 'g-style'; st.textContent = CSS; doc.head.appendChild(st); }
      var body = host.querySelector('.cl-body'), k = Math.max(0, Math.min(def.rounds - 1, Number(opts.from) || 0)), wrong = 0, did = {}, cur = null, timers = [], passed = false, last = '', a = null, acts = {}, fails = 0, hpNow = function () { return 3; };
      function badge() { return wrong <= 1 ? 3 : wrong <= 4 ? 2 : 1; }
      function clear() { timers.forEach(clearInterval); timers = []; }
      var carry = 0;
      function round() {
        clear(); acts = {};
        /* 第 1 題用這一關原本的玩法；第 2、3 題換操作方式（def.more，在 conceptlab3.js） */
        var m = (def.more || {})[k] || def, q, n = 0; do { q = m === def ? def.make(def.one ? 0 : k || rnd(0, 2)) : m.make(k); } while (JSON.stringify(q) === last && ++n < 20); last = JSON.stringify(q);
        body.innerHTML = '<div class="g-ti">' + (m.title || def.title) + '<span><i class="g-hp"></i>第 ' + (k + 1) + '／' + def.rounds + ' 題</span></div><div class="g-go"></div><div class="g-m"></div><div class="g-st"></div><div class="g-b"></div>';
        var over = false, full = m.lives || 3, hp = carry ? Math.min(carry, full) : full; carry = 0;
        function hearts() { body.querySelector('.g-hp').textContent = '❤️'.repeat(hp) + '🤍'.repeat(full - hp); }
        hpNow = function () { return hp; };
        hearts();
        function lock() {
          over = true; clear(); fails++; var n = Math.min(15, fails * 5), tick = opts.fast ? 20 : 1000, b = body.querySelector('.g-b'); acts = { go: round };
          function show() { b.innerHTML = '<button type="button" class="g-btn" data-act="go"' + (n > 0 ? ' disabled' : '') + '>' + (n > 0 ? '先看上面的說明……' + n + ' 秒' : '換一題，再試一次 →') + '</button>'; }
          show(); var t = setInterval(function () { if (host.isConnected === false) { clearInterval(t); return; } n--; show(); if (n <= 0) clearInterval(t); }, tick); timers.push(t);
        }
        a = { q: q, k: k, st: body.querySelector('.g-st'), opts: opts, held: function () { return ui && ui.held(); }, grab: grab,
          go: function (t) { body.querySelector('.g-go').innerHTML = t; },
          msg: function (c, t) { if (over) return; var m = body.querySelector('.g-m'); m.className = 'g-m ' + c; m.innerHTML = t; },
          bar: function (h) { if (over) return; var b = body.querySelector('.g-b'); if (b._h !== h) { b._h = h; b.innerHTML = h; } },
          on: function (n, f) { acts[n] = f; }, over: function () { return over; }, act: function (n) { if (acts[n]) acts[n](); },
          timer: function (f, ms) { var t = setInterval(function () { if (host.isConnected === false) { clearInterval(t); return; } f(); }, ms); timers.push(t); return function () { clearInterval(t); }; },
          did: function (key, v) { did[key] = v; },
          miss: function (t) { if (over) return; wrong++; hp--; hearts(); a.msg('bad', '❌ ' + t + (hp > 0 ? '' : '<br><b>愛心用完了</b>，等一下換一題新的。')); if (hp <= 0) lock(); },
          win: function (t) { if (over) return; a.msg('good', '✅ ' + t); over = true; clear(); body.querySelector('.g-b').innerHTML = '<button type="button" class="g-btn" data-act="go">' + (k + 1 < def.rounds ? '下一題 →' : '看看程式怎麼說 →') + '</button>'; acts = { go: next }; if (opts.onWin) opts.onWin(k, def.rounds, badge()); } };
        cur = m.play(a) || {};
      }
      function next() { k++; if (k < def.rounds) { round(); return; } finish(); }
      function finish() {
        clear(); acts = { go: function () { if (passed) return; passed = true; if (opts.onPass) opts.onPass(badge()); }, more: function () { k = 0; round(); } }; cur = null;
        body.innerHTML = '<div class="g-ti">' + def.title + '</div><div class="g-sum cl-sum"><h4>你剛才做的事，程式這樣說</h4>' + Object.keys(did).map(function (x) { var d = did[x]; return '<div class="g-pair"><span>' + d[0] + '</span>→<em style="background:' + CAT[d[1]] + '">' + blk(d[2]) + '</em></div>'; }).join('') +
          '<div style="font-size:15px;line-height:1.85;margin-top:9px">📋 ' + def.rule + '</div></div><div class="g-b"><button type="button" class="g-btn" data-act="go" data-next="1">' + (opts.endText || '下一步 →') + '</button><button type="button" class="g-btn w" data-act="more">🔄 再玩一次（換題目）</button></div>';
        C._showSum(host);
      }
      body.addEventListener('click', function (e) {
        var b = e.target.closest('[data-act]'), n = e.target.closest('[data-n]');
        if (b && !b.disabled && acts[b.dataset.act]) acts[b.dataset.act]();
        else if (n && acts.num) { var x = n.dataset.n.split(':'); acts.num(x[0], Number(x[1])); }
      });
      /* 鍵盤（螞蟻那一關用方向鍵、空白鍵）；離開這一頁就自己拿掉 */
      function key(e) { if (host.isConnected === false) { doc.removeEventListener('keydown', key); return; } if (!cur || !cur.key || a.over() || /INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || '')) return; if (e.key === ' ' && e.target.closest && e.target.closest('button')) return; if (cur.key(e)) e.preventDefault(); }
      doc.addEventListener('keydown', key);
      /* 切到別的視窗（查 AI、拍畫面）⇒ 題目先收起來，回來換一題；愛心**不會**補滿，不然切來切去就能一直重試 */
      C._away(host, function () { if (k < def.rounds && a && !a.over()) { carry = Math.max(1, hpNow()); round(); a.msg('', '你剛剛離開了這個畫面，換一題新的。'); } });
      round();
      return { render: function () { if (cur && cur.paint) cur.paint(); }, drop: function (t, g) { if (cur && cur.drop && !a.over()) cur.drop(t, g); },
        _auto: function () { return cur && cur.auto && cur.auto(); }, _act: function (n) { if (acts[n]) acts[n](); }, _state: function () { return { k: k, wrong: wrong, did: did, q: a.q, over: a.over(), fails: fails, hp: body.querySelector('.g-hp') ? body.querySelector('.g-hp').textContent : '', passed: passed, end: k >= def.rounds }; } };
    };
  }

  var D = {};
  var THINGS = ['📚 課本', '🍱 便當', '🧥 外套', '🏀 籃球', '☂️ 雨傘', '👟 球鞋', '🥤 水壺', '🎧 耳機'];

  /* ═══ 1 置物櫃：限步數，把櫃子變成指定的樣子（插入會往後推、拿走會往前補） ═══ */
  /** 最少步數的做法：[ ['del',第幾格] | ['ins',第幾格,東西] | ['rep',第幾格,東西] ]（從後面做到前面，前面的格數才不會跑掉） */
  function plan(from, to) {
    var n = from.length, m = to.length, L = [], i, j, o = [];
    for (i = 0; i <= n; i++) { L.push([]); for (j = 0; j <= m; j++) L[i][j] = !i ? j : !j ? i : Math.min(L[i - 1][j - 1] + (from[i - 1] === to[j - 1] ? 0 : 1), L[i - 1][j] + 1, L[i][j - 1] + 1); }
    for (i = n, j = m; i || j;) {
      if (i && j && from[i - 1] === to[j - 1] && L[i][j] === L[i - 1][j - 1]) { i--; j--; }
      else if (i && j && L[i][j] === L[i - 1][j - 1] + 1) { o.push(['rep', i - 1, to[j - 1]]); i--; j--; }
      else if (i && L[i][j] === L[i - 1][j] + 1) { o.push(['del', i - 1]); i--; }
      else { o.push(['ins', i, to[j - 1]]); j--; }
    }
    return o;
  }
  D.locker = {
    icon: '🗄️', name: '限步數整理櫃子', title: '🗄️ 整理置物櫃', rounds: 3, one: 1, rule: '<b>插隊</b>，後面的會往後推；<b>拿走</b>一個，後面的會往前補；<b>換掉</b>一格，其他的都不動。',
    make: function (k) {
      var t, from, bag, to, ops, c;
      do {
        t = mix(THINGS); from = t.slice(0, k > 1 ? 4 : 3); bag = t.slice(5, k ? 8 : 7); to = from.slice(); var free = bag.slice();
        ([['rep', 'del'], ['rep', 'ins'], ['rep', 'ins', 'del']][k]).forEach(function (w) { var at = rnd(0, to.length - (w === 'ins' ? 0 : 1)); if (w === 'ins') to.splice(at, 0, free.shift()); else if (w === 'del') to.splice(at, 1); else to[at] = free.shift(); });
        ops = plan(from, to); c = function (w) { return ops.filter(function (x) { return x[0] === w; }).length; };
      } while (ops.length !== (k > 1 ? 3 : 2) || c('rep') < 1 || (k ? c('ins') < 1 : c('del') < 1));
      return { from: from, to: to, bag: bag, n: ops.length };
    },
    play: function (a) {
      var q = a.q, s, bag, used, log, hot = '';
      function nm(x) { return x.split(' ')[1]; }
      function reset() { s = q.from.slice(); bag = q.bag.slice(); used = 0; log = []; }
      function item(x, tag, more) { var p = x.split(' '); return '<div class="lk-i' + (a.held() === x ? ' held' : '') + (hot === x ? ' new' : '') + (more || '') + '" data-tok="' + x + '">' + (tag ? '<small>' + tag + '</small>' : '') + '<em>' + p[0] + '</em>' + p[1] + '</div>'; }
      function gap(i, end) { return '<div class="gap cl-tgt' + (end ? ' end' : '') + '" data-tgt="g' + i + '">' + (end ? '放最後面' : '＋') + '</div>'; }
      function paint() {
        a.go('把櫃子整理成 🎯 的樣子，<b>最多動 ' + q.n + ' 次</b>。');
        a.st.innerHTML = '<div class="lk-goal"><b>🎯 目標</b>' + q.to.map(function (x, i) { return '<span><small>' + (i + 1) + '</small>' + x + '</span>'; }).join('') + '</div>' +
          '<div class="lk-box"><div class="lk-h">🗄️ 你的櫃子<span>用拖的來整理</span></div><div class="lk">' + s.map(function (x, i) { return gap(i) + item(x, '第 ' + (i + 1) + ' 格', ' cl-tgt" data-tgt="r' + i); }).join('') + gap(s.length, 1) + '</div></div>' +
          '<div class="lk-bag cl-tgt" data-tgt="out"><div class="lk-h">🧺 籃子<span>要用的從這裡拿，不要的丟回來</span></div><div class="g-r">' + bag.map(function (x) { return item(x); }).join('') + '</div></div>' +
          '<div class="lk-how"><span>拖到 <b>＋</b>：插隊</span><span>拖到<b>東西上面</b>：換掉</span><span>拖到<b>籃子</b>：拿走</span></div>';
        a.bar('<button type="button" class="g-btn' + (used >= q.n ? '' : ' w') + '" data-act="re">↺ 重新來</button><b>已經動 ' + used + '／' + q.n + ' 次</b>');
      }
      function out(t) { var i = s.indexOf(t); s.splice(i, 1); used++; log.push(['拿走第 ' + (i + 1) + ' 格', 'list', '刪除 置物櫃 的第 (' + (i + 1) + ') 項']); return i; }
      function put(t, p) { var n = nm(t), end = p === s.length; s.splice(p, 0, t); used++; log.push(end ? ['把' + n + '放在最後面', 'list', '添加 (' + n + ') 到 置物櫃'] : [n + '插隊到第 ' + (p + 1) + ' 格', 'list', '插入 (' + n + ') 到 置物櫃 的第 (' + (p + 1) + ') 項']); return end; }
      function rep(t, p) { s[p] = t; used++; log.push(['把第 ' + (p + 1) + ' 格換成' + nm(t), 'list', '替換 置物櫃 的第 (' + (p + 1) + ') 項為 (' + nm(t) + ')']); }
      function drop(t, g) {
        var i = s.indexOf(t), k = g[0], p = Number(g.slice(1)), n = nm(t), m = '', two = i >= 0 && k !== 'o';
        if ((k === 'o' && i < 0) || (k === 'r' && p === i) || (k === 'g' && i >= 0 && (p === i || p === i + 1))) { paint(); return; }      // 放回原位，不算
        if (used >= q.n) { a.msg('bad', '次數用完了。按 <b>↺ 重新來</b>，再試一次。'); paint(); return; }
        if (two && used + 2 > q.n) { a.msg('bad', '在櫃子裡搬位置要動 <b>2 次</b>，只剩 1 次了。試試看用籃子裡的東西。'); paint(); return; }
        if (k === 'o') { out(t); bag.push(t); m = i < s.length ? '拿走' + n + '，後面的<b>往前補</b>。' : '拿走' + n + '。'; }
        else if (k === 'r' && i >= 0) { var o = s[p]; rep(t, p); rep(o, i); m = n + '和' + nm(o) + '對調，兩格都換了，算 <b>2 次</b>。'; }
        else if (k === 'r') { var old = s[p]; bag.splice(bag.indexOf(t), 1, old); rep(t, p); m = '✔ 第 ' + (p + 1) + ' 格的' + nm(old) + '<b>換成' + n + '</b>了，' + nm(old) + '回到籃子。其他的都不動。'; }
        else if (i >= 0) { out(t); if (p > i) p--; put(t, p); m = '先拿走' + n + '，再放到第 ' + (p + 1) + ' 格，算 <b>2 次</b>。'; }
        else { bag.splice(bag.indexOf(t), 1); m = put(t, p) ? '放在最後面，其他的不用動。' : n + '插到第 ' + (p + 1) + ' 格，後面的<b>往後推</b>。'; }
        a.msg('', m); hot = k === 'o' ? '' : t; paint(); hot = '';
        if (s.join() === q.to.join()) { log.forEach(function (l) { a.did(l[2].slice(0, 2), l); }); a.win('整理好了，動了 ' + used + ' 次。'); return; }
        if (used >= q.n) a.miss(m.replace('✔ ', '') + '<br>次數用完了，和目標還不一樣。按 <b>↺ 重新來</b>，找找看有沒有<b>一次就能做好</b>的方法。');
      }
      a.on('re', function () { reset(); a.msg('', '放回原來的樣子了。'); paint(); });
      a.msg('', '和目標比一比：哪裡多了、哪裡少了、哪裡不一樣？'); reset(); paint();
      return { paint: paint, drop: drop, auto: function () { plan(s, q.to).forEach(function (o) { if (!a.over()) drop(o[0] === 'del' ? s[o[1]] : o[2], o[0] === 'del' ? 'out' : (o[0] === 'rep' ? 'r' : 'g') + o[1]); }); } };
    }
  };

  /* ═══ 2 集合點名：放大鏡一個一個掃，找到就停；像的名字不算 ═══ */
  var NEAR = [['小宇', '小宇軒', '小雨', '小字'], ['小恩', '小思', '小恩恩', '小因'], ['大明', '太明', '大朋', '大明明'], ['子晴', '子睛', '子情', '子晴晴'], ['安安', '安女', '安安安', '宋安']];
  D.roll = {
    icon: '👥', name: '放大鏡掃名單', title: '👥 名單裡有這個人嗎？', rounds: 3, rule: '電腦也是這樣找：從第 1 個開始<b>一個一個比</b>，要<b>一模一樣</b>才算。<b>有</b>和<b>沒有</b>，要做不同的事。',
    make: function (k) { var g = pick(NEAR), has = k === 1 ? false : k === 0 ? true : Math.random() < 0.5, l = mix(g.slice(1).concat(mix(['阿傑', '美玲', '志豪', '佳佳']).slice(0, 3))); if (has) l.splice(rnd(2, 5), 0, g[0]); return { who: g[0], l: l, at: has ? l.indexOf(g[0]) + 1 : 0 }; },
    play: function (a) {
      var q = a.q, top = -1, seen = {};
      a.go('老師要找 <b style="font-size:1.25em">' + q.who + '</b>。拖 🔍 掃過名單，再回答。');
      a.st.innerHTML = '<div class="rl">' + q.l.map(function (x, i) { return '<div data-i="' + i + '"><i>' + (i + 1) + '</i><span></span></div>'; }).join('') + '<span class="g-ab len" style="top:-6px">🔍</span></div>';
      var box = a.st.querySelector('.rl'), len = a.st.querySelector('.len'), d = box.querySelectorAll('div');
      function look(y) { var i = Math.max(0, Math.min(q.l.length - 1, Math.floor(y / 45))); len.style.top = (i * 45 - 4) + 'px'; if (i === top) return; top = i; seen[i] = 1; [].forEach.call(d, function (e, j) { e.classList.toggle('on', j === i); e.classList.toggle('seen', !!seen[j] && j !== i && q.l[j] !== q.who); e.querySelector('span').textContent = j === i ? q.l[j] : ''; });      /* 沒照到的名字不寫進網頁，按 F12 也看不到 */ a.msg('', '第 ' + (i + 1) + ' 個：<b>' + q.l[i] + '</b>'); }
      grab(len, box, { down: function (x, y) { look(y); }, move: function (x, y) { look(y); } });
      [].forEach.call(d, function (e) { e.style.cursor = 'pointer'; e.onclick = function () { look(Number(e.dataset.i) * 45 + 5); }; });
      a.bar('<button type="button" class="g-btn" data-act="yes">✋ 就是這一個</button><button type="button" class="g-btn w" data-act="no">🙅 名單裡沒有</button>');
      a.on('yes', function () {
        if (top < 0) { a.msg('', '先用 🔍 找一找。'); return; } if (q.l[top] !== q.who) { a.miss('「' + q.l[top] + '」和「' + q.who + '」<b>不是同一個人</b>，看仔細一點。'); return; }
        a.did('yes', ['找到了，回答在第 ' + q.at + ' 個', 'looks', '說出 (' + q.who + ') 在 名單 裡的項目編號']); a.did('if', ['先看有沒有這個人', 'control', '如果 名單 包含 (' + q.who + ')？ 那麼 … 否則 …']); a.win('在第 ' + q.at + ' 個，後面的就<b>不用再看了</b>。');
      });
      a.on('no', function () {
        var n = Object.keys(seen).length; if (n < q.l.length && !q.at) { a.miss('才看了 ' + n + ' 個，還<b>不能確定</b>沒有。'); return; } if (q.at) { a.miss('再找一次，名單裡有「' + q.who + '」。'); return; }
        a.did('no', ['沒有這個人', 'looks', '說出 (不在名單裡)']); a.win('全部 ' + n + ' 個都看過，才能說<b>沒有</b>。長得像也不算。');
      });
      a.msg('', '名單先蓋著，🔍 照到的才看得見。');
      return { auto: function () { if (q.at) { look((q.at - 1) * 45 + 5); } else q.l.forEach(function (_, i) { look(i * 45 + 5); }); return q.at ? 'yes' : 'no'; } };
    }
  };

  /* ═══ 3 小星星：轉音樂盒。轉一圈＝彈一個音、手指走一格；要剛好轉完 ═══ */
  D.song = {
    icon: '🎵', name: '轉音樂盒', title: '🎵 轉動音樂盒', rounds: 3, rule: '每轉一圈，做的事<b>都一樣</b>：彈一個音、手指走一格。所以只要說「重複幾次」，次數就是<b>有幾個音</b>。',
    make: function (k) { var n = [rnd(4, 6), rnd(6, 9), rnd(7, 11)][k], a = []; for (var i = 0; i < n; i++) a.push(rnd(1, 7)); return { a: a, from: k === 2 ? rnd(3, 5) : 1 }; },
    play: function (a) {
      var q = a.q, n = q.a.length, turn = 0, i = q.from - 1, ang = 0, prev = null, need = n - q.from + 1;
      a.go(q.from > 1 ? '前面彈過了，手指停在<b>第 ' + q.from + ' 個音</b>。把剩下的彈完，<b>剛好停住</b>。' : '拖著把手<b>轉圈</b>，把整首歌彈完，<b>剛好停住</b>。');
      a.st.innerHTML = '<div class="sg2">' + q.a.map(function (x) { return '<div>' + x + '</div>'; }).join('') + '<div style="border-style:dashed">　</div><div style="border-style:dashed">　</div></div><svg width="190" height="190" viewBox="-95 -95 190 190" style="display:block;margin:0 auto;max-width:100%"><circle r="86" fill="#fff7ed" stroke="#fdba74" stroke-width="5"/><circle r="9" fill="#9a3412"/><g class="arm"><line x1="0" y1="0" x2="0" y2="-62" stroke="#9a3412" stroke-width="9" stroke-linecap="round"/><circle class="crank" cy="-62" r="21" fill="#ea580c" stroke="#fff" stroke-width="4"/></g><text class="cnt" y="38" text-anchor="middle" font-size="19" font-weight="900" fill="#9a3412"></text></svg>';
      var d = a.st.querySelectorAll('.sg2 div'), svg = a.st.querySelector('svg'), arm = a.st.querySelector('.arm'), h = a.st.querySelector('.crank');
      function paint() { [].forEach.call(d, function (e, j) { e.className = j >= q.from - 1 && j < i ? (j < n ? 'p' : 'x') : j === i ? 'n' : ''; }); a.st.querySelector('.cnt').textContent = '轉了 ' + turn + ' 圈'; arm.setAttribute('transform', 'rotate(' + ang + ')'); }
      function full() { turn++; if (i < n) { beep(q.a[i]); a.msg('', '彈出 <b>' + q.a[i] + '</b>，手指走一格。'); } else a.msg('bad', '後面沒有音了，<b>沒有聲音</b>。'); i = Math.min(i + 1, n + 2); }
      function move(x, y, r) { var c = Math.atan2(x - r.width / 2, r.height / 2 - y) * 180 / Math.PI; if (prev != null) { var dl = c - prev; if (dl > 180) dl -= 360; if (dl < -180) dl += 360; var o = Math.floor(ang / 360); ang = Math.max(turn * 360, ang + dl); if (Math.floor(ang / 360) > o && ang >= (turn + 1) * 360) full(); } prev = c; paint(); }
      grab(h, svg, { down: function (x, y, r) { prev = null; move(x, y, r); }, move: move });
      a.bar('<button type="button" class="g-btn" data-act="ok">✋ 停在這裡</button><button type="button" class="g-btn w" data-act="one">幫我轉一圈</button><button type="button" class="g-btn w" data-act="re">↺ 重新來</button>');
      function re() { turn = 0; ang = 0; i = q.from - 1; paint(); }
      a.on('one', function () { ang = (turn + 1) * 360; full(); paint(); }); a.on('re', function () { re(); a.msg('', '手指回到第 ' + q.from + ' 個音。'); });
      a.on('ok', function () {
        if (turn === need) { a.did('rep', ['轉了 ' + need + ' 圈', 'control', q.from > 1 ? '重複 (' + need + ') 次' : '重複 (清單 音階 的長度) 次']); a.did('play', ['彈手指指著的音', 'sound', '演奏音階 (音階 的第 編號 項) (0.5) 拍']); a.did('inc', ['手指走一格', 'data', '變數 (編號) 改變 (1)']); a.win('剛好 ' + need + ' 圈，一個音都沒漏。'); return; }
        a.miss(turn < need ? '還有音沒有彈到。' : '轉過頭了，最後 ' + (turn - need) + ' 圈沒有聲音。重新來。'); if (turn > need) re();
      });
      a.msg('', '順時針轉一圈，看看會發生什麼。'); paint();
      return { auto: function () { for (var z = turn; z < need; z++) a.act('one'); return 'ok'; }, need: need };
    }
  };

  /* ═══ 4 計算成績：倒水。桶子裡可能有上次剩的水；看結果，不管先後順序 ═══ */
  D.sum = {
    icon: '🧮', name: '倒水算總量', title: '🧮 水桶加總', rounds: 3, rule: '加總之前，桶子要<b>先清空一次</b>；之後<b>每一杯都倒進去</b>。先倒哪一杯都可以，但是不能漏掉，也不能倒兩次。',
    make: function (k) { var n = [3, 3, 4][k], a = []; while (a.length < n) { var v = rnd(1, 5) * 5; if (a.indexOf(v) < 0) a.push(v); } return { a: a, old: k ? rnd(1, 4) * 5 + (k > 1 ? 5 : 0) : rnd(2, 4) * 5 }; },
    play: function (a) {
      var q = a.q, w = q.old, sum = q.a.reduce(function (x, y) { return x + y; }, 0), cup = q.a.map(function () { return 1; });
      a.go('這 ' + q.a.length + ' 杯水一共有多少？把水<b>拖進水桶</b>，用刻度量出來。');
      function paint() {
        a.st.innerHTML = '<div style="display:flex;gap:26px;flex-wrap:wrap;align-items:flex-end"><div class="g-r" style="align-items:flex-end">' + q.a.map(function (v, i) { return '<div class="g-t' + (cup[i] ? '' : ' off') + (a.held() === 'c' + i ? ' held' : '') + '" data-tok="c' + i + '" style="width:62px;text-align:center;border-radius:10px"><div style="position:relative;height:84px;border:4px solid #94a3b8;border-top:0;border-radius:0 0 12px 12px;background:#fff;overflow:hidden"><div style="position:absolute;left:0;right:0;bottom:0;height:' + (cup[i] ? v * 3 : 0) + 'px;background:#38bdf8"></div></div><b>' + (cup[i] ? v : '空的') + '</b></div>'; }).join('') + '</div>' +
          '<div style="text-align:center"><div class="cl-tgt" data-tgt="tub" style="position:relative;width:150px;height:208px;border:6px solid #475569;border-top:0;border-radius:0 0 20px 20px;background:#fff;overflow:hidden"><div style="position:absolute;left:0;right:0;bottom:0;height:' + w * 2 + 'px;background:linear-gradient(#7dd3fc,#0ea5e9);transition:height .4s"></div>' + range(1, 9).map(function (t) { return '<div style="position:absolute;right:0;bottom:' + t * 20 + 'px;width:' + (t % 5 ? 14 : 26) + 'px;border-top:2px solid #475569;font-size:11px;font-weight:900;line-height:1;padding-top:1px">' + (t % 5 ? '' : t * 10) + '</div>'; }).join('') + '<b style="position:absolute;left:0;right:0;bottom:8px;font-size:24px;color:#0c4a6e">' + w + '</b></div><b>🪣 水桶</b></div></div>';
        a.bar('<button type="button" class="g-btn w" data-act="out">🚰 把水桶倒掉</button><button type="button" class="g-btn w" data-act="re">↺ 杯子裝回來</button><button type="button" class="g-btn" data-act="ok">📏 量好了</button>');
      }
      function drop(t, g) { var i = Number(t[1]); if (g !== 'tub' || !cup[i]) { paint(); return; } cup[i] = 0; w += q.a[i]; a.msg('', (w - q.a[i]) + ' ＋ ' + q.a[i] + ' ＝ <b>' + w + '</b>'); paint(); }
      a.on('out', function () { w = 0; a.msg('', '水桶空了。'); paint(); }); a.on('re', function () { cup = cup.map(function () { return 1; }); a.msg('', '杯子又裝滿了。水桶裡的水<b>還在</b>。'); paint(); });
      a.on('ok', function () {
        if (w === sum && cup.every(function (x) { return !x; })) { a.did('zero', ['先把水桶倒掉', 'data', '變數 (總分) 設為 (0)']); a.did('rep', ['每一杯都做一次', 'control', '重複 (清單 成績 的長度) 次']); a.did('add', ['倒進水桶', 'data', '變數 (總分) 改變 (成績 的第 編號 項)']); a.win(q.a.join(' ＋ ') + ' ＝ <b>' + sum + '</b>'); return; }
        a.miss(cup.some(function (x) { return x; }) ? '還有杯子沒倒進去。' : w > sum ? '量出來 ' + w + '，比真的<b>多</b>。水桶裡是不是有<b>別的水</b>？' : '量出來 ' + w + '，比真的<b>少</b>。有水被倒掉了。');
      });
      a.msg('', '量好了再按 📏。'); paint();
      return { paint: paint, drop: drop, auto: function () { a.act('out'); q.a.forEach(function (_, i) { drop('c' + i, 'tub'); }); return 'ok'; } };
    }
  };

  /* ═══ 5 抽號碼：轉盤抽的是「第幾個」；人變少，轉盤的格數要自己調 ═══ */
  D.draw = {
    icon: '🔢', name: '轉盤抽人', title: '🔢 抽籤', rounds: 3, rule: '轉盤抽到的是<b>第幾個</b>，不是幾號。抽走一個人，後面會往前補，轉盤的格數也要<b>跟著變少</b>，才不會抽到空的。',
    make: function (k) { return { l: mix(range(1, 30)).slice(0, k ? 6 : 5).sort(function (x, y) { return x - y; }), want: 3, extra: k ? 2 : 0 }; },
    play: function (a) {
      var q = a.q, l = q.l.slice(), n = l.length + q.extra, hit = 0, out = [], ang = 0, spin = false;
      a.go('抽出 <b>' + q.want + ' 個人</b>。轉動轉盤，再點<b>抽到的那個人</b>。' + (q.extra ? '注意轉盤有幾格。' : ''));
      function pt(t, r) { t = (t - 90) * Math.PI / 180; return (Math.cos(t) * r).toFixed(1) + ',' + (Math.sin(t) * r).toFixed(1); }
      function wheel() { var w = 360 / n; return range(1, n).map(function (i) { return (n === 1 ? '<circle r="84" fill="#fde68a"/>' : '<path d="M0,0 L' + pt((i - 1) * w, 84) + ' A84,84 0 ' + (w > 180 ? 1 : 0) + ' 1 ' + pt(i * w, 84) + ' Z" fill="' + ['#fde68a', '#bae6fd', '#fecdd3', '#bbf7d0'][(i === n && n % 4 === 1 ? 2 : i) % 4] + '" stroke="#fff" stroke-width="2"/>') + '<text transform="rotate(' + (i - 0.5) * w + ') translate(0,-58)" text-anchor="middle" font-size="19" font-weight="900" fill="#1e293b">' + i + '</text>'; }).join(''); }
      function paint() {
        a.st.innerHTML = '<div style="display:flex;gap:18px;flex-wrap:wrap;align-items:center"><div style="text-align:center"><div style="font-size:22px;line-height:.8">▼</div><svg class="knob" width="184" height="184" viewBox="-92 -92 184 184"><g class="wh" transform="rotate(' + ang + ')">' + wheel() + '</g><circle r="17" fill="#1e293b"/></svg></div><div style="flex:1;min-width:230px"><b>🚶 排隊的人（' + l.length + ' 個）</b><div class="g-r" style="margin:6px 0 12px">' + l.map(function (x, i) { return '<button type="button" class="g-i" data-act="m' + i + '" style="cursor:pointer;font-family:inherit">🧍<br>' + x + ' 號</button>'; }).join('') + '</div><b>🎉 抽到的人</b>　' + (out.map(function (x) { return x + ' 號'; }).join('、') || '還沒有') + '</div></div>';
        a.bar('<button type="button" class="g-btn" data-act="spin"' + (hit || spin ? ' disabled' : '') + '>🎡 轉！</button>' + step('n', '轉盤格數', n));
        a.st.querySelector('.knob').onclick = go;
      }
      function go() {
        if (hit || spin || a.over()) return; spin = true; var r = rnd(1, n), w = 360 / n, to = 360 * 4 - (r - 0.5) * w, from = ang % 360, t = 0, stop, N = a.opts.fast ? 2 : 26, g = a.st.querySelector('.wh');
        stop = a.timer(function () { t++; ang = from + (to - from) * (1 - Math.pow(1 - t / N, 3)); g.setAttribute('transform', 'rotate(' + ang + ')'); if (t < N) return; stop(); spin = false; hit = r;
          if (r > l.length) { hit = 0; a.miss('抽到第 ' + r + ' 個，可是只有 ' + l.length + ' 個人，<b>抽到空的</b>。轉盤要改幾格？'); } else a.msg('', '抽到 <b>第 ' + r + ' 個</b>！點那個人，請他出來。'); paint(); }, 45);
      }
      function take(i) {
        if (!hit) { a.msg('', '先轉轉盤。'); return; } if (i !== hit - 1) { a.miss('抽到的是<b>第 ' + hit + ' 個</b>，從前面開始數。' + (l[i] === hit ? '不是 ' + hit + ' 號。' : '')); return; }
        a.did('r', ['轉轉盤', 'data', '變數 (抽到) 設為 (隨機取數 1 到 清單 座號 的長度)']); a.did('s', ['說出第 ' + hit + ' 個是誰', 'looks', '說出 (座號 的第 抽到 項)']); a.did('d', ['請他離開隊伍', 'list', '刪除 座號 的第 (抽到) 項']);
        out.push(l.splice(i, 1)[0]); hit = 0; a.msg('', '他離開了，後面的人<b>往前補</b>。現在剩 ' + l.length + ' 個人。'); paint(); if (out.length === q.want) { a.win('抽出 ' + out.map(function (x) { return x + ' 號'; }).join('、') + '，沒有人被抽到兩次。'); }
      }
      range(0, 7).forEach(function (i) { a.on('m' + i, function () { take(i); }); }); a.on('spin', go);
      a.on('num', function (_, d) { if (hit || spin) return; n = Math.max(2, Math.min(9, n + d)); a.msg('', '轉盤改成 ' + n + ' 格。'); paint(); });
      a.msg('', '按「轉！」，或直接點轉盤。'); paint();
      return { auto: function () { if (hit) { take(hit - 1); return null; } if (!spin && n !== l.length) { n = l.length; paint(); } if (!spin) go(); return 'wait'; } };
    }
  };

  /* ═══ 6 撲克發牌：拉出牌陣（幾種花色×幾個數字），再預測第幾張在哪裡 ═══ */
  var SU = ['♠', '♥', '♦', '♣'], NU = ['A', '2', '3', '4', '5', '6', '7', '8'];
  D.deal = {
    icon: '🃏', name: '拉出牌陣', title: '🃏 做一副小牌', rounds: 3, rule: '一種花色的數字<b>全部做完</b>，才換下一種花色，數字又從 A 開始。一共幾張，就是<b>花色 × 數字</b>。',
    make: function (k) { var r = rnd(2, 4), c = rnd(3, 7), n = rnd(c + 1, r * c - 1); return { r: r, c: c, n: n }; },
    play: function (a) {
      var q = a.q, r = 1, c = 1, W = 46, H = 46, phase = 1, shown = 0;
      a.go('要做 <b>' + q.r + ' 種花色</b>，每種 <b>' + q.c + ' 張</b>。拖右下角的 🟠，拉出剛好的大小。');
      function paint() {
        a.st.innerHTML = '<div class="grid" style="position:relative;width:' + (W * 8 + 30) + 'px;max-width:100%;height:' + (H * 4 + 26) + 'px;touch-action:none">' + range(0, 3).map(function (i) { return range(0, 7).map(function (j) { var on = i < r && j < c, no = i * c + j + 1, up = phase === 2 && on && no <= shown; return '<div data-act="c' + i + '_' + j + '" style="position:absolute;left:' + j * W + 'px;top:' + i * H + 'px;width:' + (W - 5) + 'px;height:' + (H - 5) + 'px;border-radius:7px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:16px;' + (on ? 'background:' + (up || phase === 1 ? '#fff' : '#c7d2fe') + ';border:2px solid #6366f1;color:' + (i % 3 ? '#dc2626' : '#1e293b') + (phase === 2 ? ';cursor:pointer' : '') : 'border:1.5px dashed #e2e8f0') + '">' + (on && (up || phase === 1) ? SU[i] + NU[j] : '') + '</div>'; }).join(''); }).join('') +
          (phase === 1 ? '<div class="hd g-ab" style="left:' + (c * W - 17) + 'px;top:' + (r * H - 17) + 'px;width:30px;height:30px;border-radius:50%;background:#ea580c;border:4px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35);cursor:grab;z-index:3"></div>' : '') + '</div>';
        a.bar(phase === 1 ? '<button type="button" class="g-btn" data-act="ok">這樣就對了</button><span>現在：' + r + ' 種花色，每種 ' + c + ' 張</span>' : '<b>點一張牌回答</b>');
        var h = a.st.querySelector('.hd'), g = a.st.querySelector('.grid');
        if (h) grab(h, g, { move: function (x, y) { var c2 = Math.max(1, Math.min(8, Math.round(x / W))), r2 = Math.max(1, Math.min(4, Math.round(y / H))); if (c2 !== c || r2 !== r) { c = c2; r = r2; size(g, h); } }, up: paint });
      }
      /* 拖的途中：把手不能重畫，只換格子的樣子 */
      function size(g, h) { h.style.left = (c * W - 17) + 'px'; h.style.top = (r * H - 17) + 'px'; [].forEach.call(g.children, function (e, z) { if (e === h) return; var i = Math.floor(z / 8), j = z % 8, on = i < r && j < c; e.style.border = on ? '2px solid #6366f1' : '1.5px dashed #e2e8f0'; e.style.background = on ? '#fff' : ''; e.style.color = i % 3 ? '#dc2626' : '#1e293b'; e.textContent = on ? SU[i] + NU[j] : ''; }); a.msg('', r + ' 種花色 × ' + c + ' 張 ＝ <b>' + r * c + '</b> 張'); }
      a.on('ok', function () { if (r !== q.r || c !== q.c) { a.miss('要 ' + q.r + ' 種花色、每種 ' + q.c + ' 張。現在是 ' + r + ' 種、每種 ' + c + ' 張。'); return; } phase = 2; shown = rnd(1, 2); a.go('機器人從 ♠A 開始，<b>一張一張</b>往下做。第 <b>' + q.n + '</b> 張會是哪一張？點它的位置。'); a.msg('', '先不要急，想想一種花色做完以後會怎樣。'); paint(); });
      range(0, 3).forEach(function (i) { range(0, 7).forEach(function (j) { a.on('c' + i + '_' + j, function () {
        if (phase !== 2 || i >= r || j >= c || a.over()) return; var no = i * c + j + 1; if (no !== q.n) { shown = Math.max(shown, Math.min(q.n - 1, c)); paint(); a.miss('那是第 ' + no + ' 張。看看前面翻開的牌，是照什麼順序做的？'); return; }
        shown = r * c; paint(); a.did('o', ['每種花色都做一輪', 'control', '重複 (清單 花色 的長度) 次']); a.did('i', ['一輪裡面，每個數字都做一張', 'control', '重複 (清單 數字 的長度) 次']); a.did('a', ['做出 ' + SU[i] + NU[j], 'list', '添加 (花色＋數字) 到 牌堆']); a.win('第 ' + q.n + ' 張是 <b>' + SU[i] + NU[j] + '</b>。全部 ' + r + ' × ' + c + ' ＝ ' + r * c + ' 張。');
      }); }); });
      a.msg('', '往右拉是數字，往下拉是花色。'); paint();
      return { auto: function () { if (phase === 1) { r = q.r; c = q.c; return 'ok'; } return 'c' + Math.floor((q.n - 1) / c) + '_' + (q.n - 1) % c; } };
    }
  };

  /* ═══ 7 動物點點名：接線。線接到哪個計數器，點牠就記在哪裡 ═══ */
  D.scope = {
    icon: '🐾', name: '接線計數', title: '🐾 接線計數器', rounds: 3, rule: '接在<b>同一個</b>計數器，數字就會加在一起；接<b>不同的</b>，就各算各的。要先想好這個數字是<b>自己的</b>，還是<b>大家的</b>。',
    make: function (k) {
      var p = mix(['🐶', '🐰', '🐢', '🐻']).slice(0, 3), t = k === 0 ? 'own' : k === 1 ? 'all' : 'mix', g = t === 'own' ? [0, 1, 2] : t === 'all' ? [0, 0, 0] : mix([0, 0, 1]);
      return { p: p, t: t, g: g };
    },
    play: function (a) {
      var q = a.q, w = [null, null, null], n = [0, 0, 0], taps = [0, 0, 0], X = [70, 190, 310], same = q.p.filter(function (_, i) { return q.g[i] === 0; }), one = q.p.filter(function (_, i) { return q.g[i] === 1; });
      a.go(q.t === 'own' ? '想知道<b>每一隻各來幾次</b>。從動物拉線，接到計數器。' : q.t === 'all' ? '想知道<b>全部一共來幾次</b>。從動物拉線，接到計數器。' : '想知道 ' + same.join('、') + ' <b>加起來</b>幾次，還有 ' + one[0] + ' <b>自己</b>幾次。');
      a.st.innerHTML = '<svg viewBox="0 0 380 236" style="width:100%;max-width:560px;display:block;margin:0 auto;touch-action:none"><g class="wr"></g>' + X.map(function (x, i) { return '<g class="ct" data-c="' + i + '"><rect x="' + (x - 42) + '" y="164" width="84" height="58" rx="12" fill="#0f172a"/><text class="v" x="' + x + '" y="204" text-anchor="middle" font-size="30" font-weight="900" fill="#fde047">0</text></g>'; }).join('') + X.map(function (x, i) { return '<g class="pet" data-p="' + i + '" style="cursor:pointer"><circle cx="' + x + '" cy="42" r="34" fill="#fff" stroke="#cbd5e1" stroke-width="3"/><text x="' + x + '" y="55" text-anchor="middle" font-size="36">' + q.p[i] + '</text></g><circle class="plug" data-p="' + i + '" cx="' + x + '" cy="88" r="13" fill="#ea580c" stroke="#fff" stroke-width="4" style="cursor:grab;touch-action:none"/>'; }).join('') + '</svg>';
      var svg = a.st.querySelector('svg'), wr = a.st.querySelector('.wr'), COL = ['#ea580c', '#2563eb', '#16a34a'];
      function wires(i, x, y) { wr.innerHTML = X.map(function (px, k) { var tx, ty; if (k === i) { tx = x; ty = y; } else if (w[k] != null) { tx = X[w[k]] + (k - 1) * 14; ty = 164; } else return ''; return '<path d="M' + px + ',92 C' + px + ',130 ' + tx + ',' + (ty - 36) + ' ' + tx + ',' + ty + '" fill="none" stroke="' + COL[k] + '" stroke-width="7" stroke-linecap="round"/>'; }).join(''); }
      function val() { [].forEach.call(a.st.querySelectorAll('.v'), function (e, i) { e.textContent = n[i]; }); }
      function plug(i, c) { w[i] = c; n = [0, 0, 0]; taps = [0, 0, 0]; wires(-1); val(); a.msg('', w.indexOf(null) < 0 ? '都接好了。<b>點一點動物</b>試試看，再按檢查。' : '還有動物沒接。'); }
      function tap(i) { if (a.over()) return; if (w[i] == null) { a.msg('', q.p[i] + ' 還沒接線，記不到。'); return; } n[w[i]]++; taps[i]++; val(); a.msg('', q.p[i] + ' 來了，牠接的計數器加 1。'); }
      [].forEach.call(a.st.querySelectorAll('.plug'), function (e) { var i = Number(e.dataset.p); grab(e, svg, { move: function (x, y, r) { var s = 380 / r.width; e._at = [x * s, y * s]; wires(i, x * s, y * s); }, up: function () { var t = e._at; e._at = null; if (!t) return; var c = t[1] > 130 ? X.map(function (x) { return Math.abs(x - t[0]); }) : null; plug(i, c ? c.indexOf(Math.min.apply(null, c)) : null); } }); });
      [].forEach.call(a.st.querySelectorAll('.pet'), function (e) { e.onclick = function () { tap(Number(e.dataset.p)); }; });
      a.bar('<button type="button" class="g-btn" data-act="ok">檢查接線</button>');
      a.on('ok', function () {
        if (w.indexOf(null) >= 0) { a.msg('', '三隻都要接線。'); return; } if (taps.some(function (x) { return !x; })) { a.msg('', '每一隻都<b>點一下</b>，看看數字對不對。'); return; }
        var ok = true, bad = ''; for (var i = 0; i < 3; i++) for (var j = i + 1; j < 3; j++) { var s = q.g[i] === q.g[j]; if ((w[i] === w[j]) !== s) { ok = false; bad = s ? q.p[i] + ' 和 ' + q.p[j] + ' 要<b>加在一起</b>，現在卻分開記。' : q.p[i] + ' 和 ' + q.p[j] + ' 的次數<b>混在一起</b>了，分不出誰來幾次。'; } }
        if (!ok) { a.miss(bad); return; } if (q.t !== 'all') a.did('own', ['自己的數字，接自己的計數器', 'data', '變數 (我的次數)：僅適用當前角色']); if (q.t !== 'own') a.did('all', ['大家的數字，接同一個計數器', 'data', '變數 (總次數)：適用於所有角色']); a.did('inc', ['來一次，就加 1', 'data', '變數 (次數) 改變 (1)']); a.win('接對了！');
      });
      a.msg('', '從 🟠 拉線到下面的計數器。接錯了可以重拉。');
      return { auto: function () { q.g.forEach(function (g, i) { plug(i, g); }); q.g.forEach(function (_, i) { tap(i); }); return 'ok'; } };
    }
  };

  /* ═══ 8 戰車王：射擊。子彈的「消失」排在哪裡，決定打中有沒有用 ═══ */
  var JOB = { hp: '💔 敵機少一顆心', sc: '🏆 加 1 分', bye: '👋 子彈消失' };
  D.tank = {
    icon: '🎯', name: '射擊除錯', title: '🎯 打敵機', rounds: 3, rule: '子彈一<b>消失</b>，排在後面的事就<b>沒有人做</b>。所以該做的先做完，消失放<b>最後</b>。',
    make: function (k) { return { hp: rnd(2, 4), o: k ? pick([['hp', 'bye', 'sc'], ['sc', 'bye', 'hp']]) : pick([['bye', 'hp', 'sc'], ['bye', 'sc', 'hp']]), v: pick([3, 4, 5]) * (Math.random() < 0.5 ? 1 : -1) }; },
    play: function (a) {
      var q = a.q, o = q.o.slice(), hp = q.hp, sc = 0, tx = 190, ex = rnd(80, 300), v = q.v, bu = null, boom = 0;
      a.go('打掉敵機的 <b>' + q.hp + ' 顆心</b>，而且要拿到 <b>' + q.hp + ' 分</b>。打中了卻沒反應，就看看子彈的工作單。');
      a.st.innerHTML = '<div style="display:flex;gap:16px;flex-wrap:wrap"><svg viewBox="0 0 380 232" style="flex:2;min-width:250px;max-width:480px;background:#0f172a;border-radius:12px;touch-action:none"><text class="en" y="44" text-anchor="middle" font-size="36">🛸</text><text class="bl" text-anchor="middle" font-size="22" opacity="0">🚀</text><g class="tk g-t" style="cursor:grab"><rect x="-46" y="184" width="92" height="46" fill="transparent"/><rect x="-27" y="202" width="54" height="19" rx="7" fill="#22c55e"/><rect x="-5" y="186" width="10" height="20" rx="3" fill="#86efac"/></g><text class="hd" x="12" y="226" font-size="15" font-weight="900" fill="#fff"></text></svg><div class="jobs" style="flex:1;min-width:190px"></div></div>';
      var svg = a.st.querySelector('svg'), E = a.st.querySelector('.en'), Bl = a.st.querySelector('.bl'), K = a.st.querySelector('.tk'), Hd = a.st.querySelector('.hd');
      function jobs() { a.st.querySelector('.jobs').innerHTML = '<b>📋 打中以後，子彈照順序做</b>' + o.map(function (j, i) { return '<div class="g-i g-t cl-tgt' + (a.held() === j ? ' held' : '') + '" data-tok="' + j + '" data-tgt="' + i + '" style="text-align:left;margin-top:7px;font-size:15px;' + (j === 'bye' ? 'border-color:#ea580c' : '') + '">' + (i + 1) + '. ' + JOB[j] + '</div>'; }).join('') + '<div style="font-size:12.5px;color:#64748b;font-weight:700;margin-top:7px">可以拖曳換順序</div>'; }
      function show() { E.setAttribute('x', ex); E.textContent = boom > 0 ? '💥' : '🛸'; K.setAttribute('transform', 'translate(' + tx + ',0)'); Bl.setAttribute('opacity', bu ? 1 : 0); if (bu) { Bl.setAttribute('x', bu[0]); Bl.setAttribute('y', bu[1]); } Hd.textContent = '❤️ ' + hp + '　🏆 ' + sc; }
      function hit() { boom = 6; bu = null; var not = []; var gone = false; o.forEach(function (j) { if (gone) { not.push(JOB[j]); return; } if (j === 'hp') hp--; if (j === 'sc') sc++; if (j === 'bye') gone = true; }); if (not.length) { a.msg('bad', '打中了！可是子彈先消失，<b>' + not.join('、') + '</b> 沒有做到。'); hp = q.hp; sc = 0; } else a.msg('', '打中！少一顆心，加 1 分。'); if (hp <= 0) { show(); a.did('hp', ['敵機少一顆心', 'data', '變數 (敵機血量) 改變 (-1)']); a.did('sc', ['加 1 分', 'data', '變數 (分數) 改變 (1)']); a.did('bye', ['最後，子彈消失', 'control', '分身刪除']); a.win('敵機被打下來了，拿到 ' + sc + ' 分！'); } }
      function fire() { if (!bu && !a.over()) { bu = [tx, 190]; } }
      a.timer(function () { ex += v; if (ex < 34 || ex > 346) { v = -v; ex += v * 2; } if (boom > 0) boom--; if (bu) { bu[1] -= 15; if (bu[1] < 48 && Math.abs(bu[0] - ex) < 34) hit(); else if (bu[1] < -10) { bu = null; a.msg('', '沒打中，再瞄準一次。'); } } show(); }, 40);
      grab(K, svg, { move: function (x, y, r) { tx = Math.max(30, Math.min(350, x * 380 / r.width)); show(); } });
      a.bar('<button type="button" class="g-btn w" data-act="l">◀</button><button type="button" class="g-btn w" data-act="r">▶</button><button type="button" class="g-btn" data-act="fire">🚀 發射</button>');
      a.on('l', function () { tx = Math.max(30, tx - 40); }); a.on('r', function () { tx = Math.min(350, tx + 40); }); a.on('fire', fire);
      a.msg('', '拖著戰車瞄準，再按發射。'); jobs(); show();
      return { paint: jobs, drop: function (t, g) { if (o.indexOf(t) < 0) return; var i = Number(g), f = o.indexOf(t); o.splice(f, 1); o.splice(i, 0, t); hp = q.hp; sc = 0; a.msg('', '工作單改好了，再打一次看看。'); jobs(); show(); }, auto: function () { if (o[2] !== 'bye') { this.drop('bye', '2'); return 'wait'; } tx = Math.max(30, Math.min(350, ex + v * 10)); if (!bu) fire(); return 'wait'; } };
    }
  };

  /* ═══ 9 分身：調「開始的號碼」「每次加多少」「先加還是先印」，讓機器人站到指定的格子 ═══ */
  D.clone = {
    icon: '🤖', name: '讓分身站好', title: '🤖 影印機器人', rounds: 3, rule: '每一個分身都帶走<b>印出來那一刻</b>的號碼，之後就不會變。所以「先改號碼再印」和「先印再改」，結果不一樣。',
    make: function (k) { var b = k ? pick([2, 3]) : pick([1, 2]), s = rnd(1, 3), n = k > 1 ? 4 : 3, first = k === 0 ? 'cp' : k === 1 ? 'inc' : pick(['cp', 'inc']); if (s + b * (n - 1) > 12) b = 2; return { t: range(0, n - 1).map(function (i) { return s + b * i; }), n: n, first: first }; },
    play: function (a) {
      var q = a.q, s = q.first === 'inc' ? 5 : 0, b = 1, stop = null, out = [];
      a.go('讓 ' + q.n + ' 個機器人站到 <b>🚩 ' + q.t.join('、') + ' 號</b>格子。機器人會走到<b>和身上號碼一樣</b>的格子。');
      function paint(now) {
        a.st.innerHTML = '<div style="overflow-x:auto"><div style="display:grid;grid-template-columns:repeat(14,minmax(38px,1fr));gap:4px;min-width:560px">' + range(0, 13).map(function (i) { var c = out.filter(function (x) { return x === i; }).length, w = q.t.indexOf(i) >= 0; return '<div style="height:92px;border-radius:9px;text-align:center;font-weight:900;border:2px solid ' + (w ? '#ea580c' : '#e2e8f0') + ';background:' + (c && w ? '#dcfce7' : c ? '#fee2e2' : w ? '#fff7ed' : '#fff') + '"><div style="height:24px">' + (w ? '🚩' : '') + '</div><div style="font-size:27px;height:36px">' + (c ? '🤖' : '') + '</div>' + i + (c > 1 ? '×' + c : '') + '</div>'; }).join('') + '</div></div>' +
          '<div class="g-r" style="margin-top:12px"><div class="g-i" style="border-color:#2563eb">🤖 本尊<small>身上的號碼</small><span style="font-size:24px">' + (now == null ? s : now) + '</span></div><div style="font-size:14.5px;font-weight:800;line-height:2">每一輪都照這個順序（一共 ' + q.n + ' 輪）：<br>' + (q.first === 'inc' ? '<b>① 改號碼</b>　→　<b>② 印一個</b>' : '<b>① 印一個</b>　→　<b>② 改號碼</b>') + '</div></div>';
        a.bar(step('s', '開始的號碼', s) + step('b', '每次加', b) + '<button type="button" class="g-btn" data-act="ok"' + (stop ? ' disabled' : '') + '>🖨️ 開始印</button>');
      }
      function run() {
        if (stop) return; out = []; var n = s, k = 0, half = 0; stop = function () {}; paint(n);
        var end = a.timer(function () {
          if (k >= q.n) { end(); stop = null; paint(n); var g = out.slice().sort(function (x, y) { return x - y; });
            if (g.join() === q.t.join()) { a.did('set', ['開始的號碼是 ' + s, 'data', '變數 (編號) 設為 (' + s + ')']); var i = ['每次加 ' + b, 'data', '變數 (編號) 改變 (' + b + ')'], c = ['印一個機器人', 'control', '建立 (自己) 的分身']; if (q.first === 'inc') { a.did('1', i); a.did('2', c); } else { a.did('1', c); a.did('2', i); } a.win('全部站對了！第一個印出來的是 ' + out[0] + ' 號。'); }
            else a.miss('印出來的是 ' + out.join('、') + ' 號。要的是 ' + q.t.join('、') + ' 號。' + (out[1] - out[0] !== q.t[1] - q.t[0] ? '看看<b>間隔</b>。' : '間隔對了，看看<b>第一個</b>是幾號。')); return; }
          var inc = (q.first === 'inc') === !half; if (inc) { n += b; a.msg('', '本尊改成 <b>' + n + '</b> 號。' + (out.length ? '印好的不會變。' : '')); } else { out.push(n); a.msg('', '印出 <b>' + n + ' 號</b>。'); } half = 1 - half; if (!half) k++; paint(n);
        }, a.opts.fast || 480);
      }
      a.on('ok', run); a.on('num', function (id, d) { if (stop) return; out = []; if (id === 's') s = Math.max(-3, Math.min(9, s + d)); else b = Math.max(0, Math.min(5, b + d)); paint(); });
      a.msg('', '調好兩個數字，再按開始印。注意機器<b>先做哪一件</b>。'); paint();
      return { auto: function () { if (stop) return 'wait'; b = q.t[1] - q.t[0]; s = q.first === 'inc' ? q.t[0] - b : q.t[0]; return 'ok'; } };
    }
  };

  /* ═══ 10 螞蟻搬乳酪：自己帶路、自己翻牌子；牌子對了才加分 ═══ */
  D.ant = {
    icon: '🐜', name: '地圖搬運', title: '🐜 帶螞蟻搬乳酪', rounds: 3, one: 1, rule: '牌子（狀態）幫螞蟻<b>記住剛才發生過什麼</b>。回到家<b>而且</b>牌子是「搬運中」才加分，加完要翻回來。',
    make: function (k) { var c = []; while (c.length < 2 + k) { var p = [rnd(120, 440), rnd(30, 190)]; if (c.every(function (x) { return Math.hypot(x[0] - p[0], x[1] - p[1]) > 74; })) c.push(p); } return { c: c }; },
    play: function (a) {
      var q = a.q, left = q.c.map(function () { return 1; }), x = 60, y = 160, tag = 0, has = -1, sc = 0, near = '', H = [44, 190], ghost = 0;
      a.go('把 <b>' + q.c.length + ' 塊乳酪</b>搬回家，一次一塊。計分的裁判<b>看不到乳酪</b>，只看螞蟻的<b>牌子</b>，所以牌子要翻對。');
      a.st.innerHTML = '<svg viewBox="0 0 480 236" style="width:100%;max-width:640px;display:block;margin:0 auto;background:#d9f99d;border-radius:12px;touch-action:none"><circle cx="44" cy="190" r="36" fill="#a16207"/><circle cx="44" cy="190" r="22" fill="#422006"/><text x="44" y="146" text-anchor="middle" font-size="14" font-weight="900" fill="#422006">家</text>' + q.c.map(function (c, i) { return '<text class="ch" data-i="' + i + '" x="' + c[0] + '" y="' + (c[1] + 12) + '" text-anchor="middle" font-size="32">🧀</text>'; }).join('') + '<g class="an" style="cursor:grab"><circle r="30" fill="rgba(255,255,255,.55)" stroke="#ea580c" stroke-width="2.5" stroke-dasharray="5 4"/><text y="11" text-anchor="middle" font-size="30">🐜</text><text class="cy" x="19" y="-7" text-anchor="middle" font-size="20"></text></g></svg>';
      var svg = a.st.querySelector('svg'), A = a.st.querySelector('.an');
      function bar() { a.bar('<button type="button" class="g-btn" data-act="tag" style="background:' + (tag ? '#ca8a04' : '#0284c7') + '">🔄 牌子：' + (tag ? '搬運中' : '找乳酪') + '</button><b>🏆 ' + sc + '／' + q.c.length + ' 分</b><span style="font-size:13px;color:#64748b;font-weight:700">拖著螞蟻走，或用方向鍵；空白鍵翻牌子</span>'); }
      function show() { A.setAttribute('transform', 'translate(' + x + ',' + y + ')'); a.st.querySelector('.cy').textContent = has >= 0 ? '🧀' : ''; [].forEach.call(a.st.querySelectorAll('.ch'), function (e, i) { e.setAttribute('opacity', left[i] ? 1 : 0); }); bar(); }
      function go(nx, ny) {
        if (a.over()) return; x = Math.max(16, Math.min(464, nx)); y = Math.max(20, Math.min(216, ny));
        var home = Math.hypot(x - H[0], y - H[1]) < 38, at = -1; q.c.forEach(function (c, i) { if (left[i] && Math.hypot(x - c[0], y - c[1]) < 32) at = i; });
        var now = home ? 'home' : at >= 0 ? 'c' + at : '';
        if (now !== near) { near = now;
          if (at >= 0) { if (has >= 0) a.msg('', '一次只能搬一塊，先送回家。'); else { has = at; left[at] = 0; a.msg('', '搬到乳酪了！<b>牌子</b>現在對嗎？'); } }
          else if (home) back(); }
        show();
      }
      function back() {
        if (has >= 0 && tag) { sc++; has = -1; ghost = 1; a.msg('', '裁判看到「搬運中」，<b>加 1 分</b>。乳酪放下來了，牌子還對嗎？'); if (sc >= q.c.length) fin(); }
        else if (has >= 0) { a.miss('牌子寫「找乳酪」，裁判以為你是<b>空手</b>回來，沒有加分。乳酪放回原來的地方了。'); left[has] = 1; has = -1; }
        else if (tag) { a.miss('空手回家，牌子卻寫「搬運中」，裁判會<b>多給分</b>，這一次不算。牌子要翻回來。'); }
        else a.msg('', '空手回家，不加分。');
      }
      function fin() { a.did('on', ['碰到乳酪，牌子翻成「搬運中」', 'data', '變數 (狀態) 設為 (搬運中)']); a.did('if', ['回到家，而且牌子是「搬運中」', 'control', '如果 碰到 (蟻穴)？ 且 (狀態 = 搬運中) 那麼']); a.did('pt', ['加 1 分', 'data', '變數 (分數) 改變 (1)']); a.did('off', ['牌子翻回「找乳酪」', 'data', '變數 (狀態) 設為 (找乳酪)']); show(); a.win('全部搬回家了，每一分都是真的！'); }
      function flip() { if (a.over()) return; tag = 1 - tag; if (tag && has < 0) a.msg('', '牌子是「搬運中」，可是牠現在<b>沒有搬東西</b>。'); else a.msg('', '牌子翻成「' + (tag ? '搬運中' : '找乳酪') + '」。'); bar(); }
      /* 放下乳酪以後還沒翻回來，就去碰下一塊 ⇒ 牌子早就是「搬運中」，記不出是哪一次 */
      var go0 = go; go = function (nx, ny) { var h = has; go0(nx, ny); if (h < 0 && has >= 0 && tag && ghost) { a.miss('上一塊放下以後，牌子<b>忘了翻回來</b>。這樣分不出有沒有搬到新的。乳酪先放回去。'); left[has] = 1; has = -1; near = 'c'; show(); } if (!tag) ghost = 0; };
      grab(A, svg, { move: function (px, py, r) { var s = 480 / r.width; go(px * s, py * s); } });
      a.on('tag', flip); a.msg('', '先帶螞蟻去找乳酪。'); show();
      return { key: function (e) { var d = { ArrowLeft: [-14, 0], ArrowRight: [14, 0], ArrowUp: [0, -14], ArrowDown: [0, 14] }[e.key]; if (d) { go(x + d[0], y + d[1]); return true; } if (e.key === ' ') { flip(); return true; } },
        auto: function () { q.c.forEach(function (c) { go(240, 118); go(c[0], c[1]); flip(); go(H[0], H[1]); if (!a.over()) flip(); }); } };
    }
  };

  ['locker', 'roll', 'song', 'sum', 'draw', 'deal', 'scope', 'tank', 'clone', 'ant'].forEach(function (k) {
    C.register(k, game(D[k]), { rounds: D[k].rounds, icon: D[k].icon, name: D[k].name, rule: D[k].rule.replace(/<[^>]+>/g, '') });
  });
  C._D = D; C._game = game; C._plan = plan;
  C._h = { rnd: rnd, pick: pick, mix: mix, range: range, step: step, beep: beep, SU: SU, NU: NU, THINGS: THINGS, NEAR: NEAR };
})(typeof window !== 'undefined' ? window : this);
