/* =====================================================================
   上學期概念互動「動手試一次」：共用外殼
   ---------------------------------------------------------------------
   十關的內容在 conceptlab2.js；這裡只有：樣式、拖曳、掛載。
   ⚠️ 拖曳的放置目標一律用幾何量（getBoundingClientRect），不用 elementFromPoint —— blocks.js 的教訓。
   ===================================================================== */
(function (global) {
  'use strict';

  var CSS = [
    '.cl{font-family:"Noto Sans TC",system-ui,sans-serif;color:#1e293b;text-align:left}',
    '.cl-tip{background:#fff7ed;border:2px solid #fdba74;border-radius:12px;padding:11px 14px;margin-bottom:11px}',
    '.cl-tip .ph{font-size:15px;font-weight:900;color:#9a3412}',
    '.cl-tip .sub{font-size:13px;color:#7c2d12;line-height:1.8;margin-top:3px}',
    '.cl-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '.cl-ghost{position:fixed!important;z-index:9999;pointer-events:none;transform:translate(-50%,-50%) rotate(-2deg);box-shadow:0 8px 18px rgba(0,0,0,.25);margin:0!important}',
    '.cl-tgt.over{outline:3px dashed #f97316;outline-offset:2px}',
    '.cl-msg{font-size:13.5px;line-height:1.85;padding:9px 12px;border-radius:9px;margin-top:10px;min-height:20px}',
    '.cl-msg.good{background:#dcfce7;color:#166534}.cl-msg.bad{background:#fee2e2;color:#991b1b}.cl-msg.info{background:#eff6ff;color:#1e3a8a}',
    '.cl-sum{margin-top:12px;background:#eef2ff;border:1px solid #c7d2fe;border-radius:12px;padding:11px 14px;font-size:14px;line-height:1.9}',
    '.cl-next{background:#7c3aed;color:#fff;border:0;border-radius:10px;padding:9px 18px;font-size:14.5px;font-weight:800;cursor:pointer;font-family:inherit;margin-top:8px}',
    '.cl-btn{background:#16a34a;color:#fff;border:0;border-radius:9px;padding:7px 15px;font-size:13.5px;font-weight:800;cursor:pointer;font-family:inherit}',
    '.cl-dots{display:flex;gap:6px;margin-bottom:11px}.cl-dots i{flex:1;height:6px;border-radius:3px;background:#e2e8f0}.cl-dots i.on{background:#fb923c}.cl-dots i.ok{background:#10b981}',
    '.cl-big .cl-tip{font-size:14.5px;padding:14px 17px}',
    '.cl-big .cl-tip .ph{font-size:16.5px}',
    '.cl-big .cl-msg{font-size:15px;padding:12px 15px}'
  ].join('');

  function ensureStyle() {
    if (typeof document === 'undefined' || document.getElementById('cl-style')) return;
    var s = document.createElement('style');
    s.id = 'cl-style';
    s.textContent = CSS;
    document.head.appendChild(s);
  }
  function esc(t) {
    return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function showSum(host) {
    var e = host.querySelector('.cl-sum');
    if (!e || host._sumShown) return;
    host._sumShown = true;
    try { e.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (er) {}
  }
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }

  /* ── 共用的拖曳：按住 [data-tok] 拖到 [data-tgt] 放開；或點一下、再點目標 ──
     事件掛在 host 上（委派），畫面重畫之後照樣有效。 */
  function dragify(host, api) {
    var held = null, drag = null, pend = null;
    function tgtAt(x, y) {
      var list = host.querySelectorAll('[data-tgt]');
      for (var i = 0; i < list.length; i++) {
        var r = list[i].getBoundingClientRect();
        if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return list[i];
      }
      return null;
    }
    function clearOver() { [].forEach.call(host.querySelectorAll('.cl-tgt.over'), function (e) { e.classList.remove('over'); }); }
    host.addEventListener('pointerdown', function (e) {
      var t = e.target.closest('[data-tok]');
      /* 手上已經拿著一張，又點到「放在目標裡面的另一張」⇒ 是要放進那一格，不是換拿那一張 */
      if (t && held && held !== t.dataset.tok && t.closest('[data-tgt]')) t = null;
      if (t && !t.classList.contains('off')) {
        drag = { tok: t.dataset.tok, x: e.clientX, y: e.clientY, el: t, ghost: null };
        try { host.setPointerCapture(e.pointerId); } catch (er) {}
        e.preventDefault();
        return;
      }
      /* 手上拿著一張（點一下拿起來的），這一下點在目標上 ⇒ 放開時放下去 */
      var g = held && e.target.closest('[data-tgt]');
      pend = g ? g.dataset.tgt : null;
    });
    host.addEventListener('pointermove', function (e) {
      if (!drag) return;
      if (!drag.ghost && Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 5) {
        drag.ghost = drag.el.cloneNode(true);
        drag.ghost.classList.add('cl-ghost');
        document.body.appendChild(drag.ghost);
      }
      if (drag.ghost) {
        drag.ghost.style.left = e.clientX + 'px';
        drag.ghost.style.top = e.clientY + 'px';
        clearOver();
        var g = tgtAt(e.clientX, e.clientY);
        if (g) g.classList.add('over');
      }
    });
    /* ⚠️ 點一下的退路不用 click 事件：拿起來的那一下會重畫畫面（卡片換成「拿著」的樣子），
          被換掉的元素不一定還收得到 click —— 放下也就跟著失靈。全部在 pointerup 判。 */
    host.addEventListener('pointerup', function (e) {
      if (drag) {
        var d = drag; drag = null;
        clearOver();
        if (d.ghost) {
          d.ghost.remove();
          var g = tgtAt(e.clientX, e.clientY);
          if (g) { held = null; api.drop(d.tok, g.dataset.tgt); }
          return;
        }
        held = (held === d.tok) ? null : d.tok;     // 沒移動＝點一下：拿起來／再點一次放回
        api.hold(held);
        return;
      }
      if (pend && held) { var h = held, t = pend; held = null; pend = null; api.drop(h, t); }
      pend = null;
    });
    host.addEventListener('pointercancel', function () { if (drag && drag.ghost) drag.ghost.remove(); drag = null; pend = null; clearOver(); });
    return { held: function () { return held; }, clear: function () { held = null; } };
  }

  var KINDS = {}, INFO = {};
  function mount(host, opts) {
    opts = opts || {};
    ensureStyle();
    var fn = KINDS[opts.kind];
    if (!host || !fn) return null;
    host.className = 'cl' + (opts.big ? ' cl-big' : '');
    host.innerHTML = '<div class="cl-body"></div>';
    var lab = null;
    var ui = dragify(host, {
      drop: function (tok, tgt) { if (lab) lab.drop(tok, tgt); },
      hold: function () { if (lab) lab.render(); }
    });
    lab = fn(host, opts, ui);
    return lab;
  }
  function away(host, back) { return global.AWAYGUARD ? global.AWAYGUARD.watch(host, { back: back }) : null; }
  /** 每一關的內容在 conceptlab2.js 用這支登記 */
  function register(kind, fn, info) { KINDS[kind] = fn; INFO[kind] = info; global.CONCEPTLAB.KINDS.push(kind); }

  global.CONCEPTLAB = { mount: mount, KINDS: [], INFO: INFO, register: register, _away: away, _rnd: rnd, _esc: esc, _showSum: showSum };
})(typeof window !== 'undefined' ? window : this);
