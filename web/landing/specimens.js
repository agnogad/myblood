/* MyBlood — live specimens + design-system theatre
   Depends on: artery.js (not required), app.js (toast). No frameworks. */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* ---------------------------------------------------------------- helpers */
  function parseColor(str) {
    str = (str || '').trim();
    var m;
    if ((m = /^#([0-9a-f]{3})$/i.exec(str))) return [parseInt(m[1][0] + m[1][0], 16), parseInt(m[1][1] + m[1][1], 16), parseInt(m[1][2] + m[1][2], 16), 1];
    if ((m = /^#([0-9a-f]{6})$/i.exec(str))) return [parseInt(m[1].slice(0, 2), 16), parseInt(m[1].slice(2, 4), 16), parseInt(m[1].slice(4, 6), 16), 1];
    if ((m = /^rgba?\(([^)]+)\)$/i.exec(str))) {
      var p = m[1].split(/[,\s/]+/).filter(Boolean).map(parseFloat);
      return [p[0] || 0, p[1] || 0, p[2] || 0, p.length > 3 ? p[3] : 1];
    }
    if (str === 'transparent') return [0, 0, 0, 0];
    return [255, 255, 255, 1];
  }
  function withAlpha(str, a) { var c = parseColor(str); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function hexOf(str) { var c = parseColor(str); return '#' + c.slice(0, 3).map(function (v) { return Math.round(v).toString(16).padStart(2, '0'); }).join(''); }
  function cssVar(el, name) { return getComputedStyle(el).getPropertyValue(name).trim(); }
  function seedRand(seed) {
    var s = (seed * 2654435761) >>> 0 || 1;
    return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  }
  function fmtTime(sec) {
    sec = Math.max(0, Math.round(sec));
    var m = Math.floor(sec / 60), s = sec % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }
  function watch(root, enter, exit, threshold) {
    if (!hasIO) { enter(); return null; }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) enter(); else if (exit) exit(); });
    }, { threshold: threshold == null ? 0.12 : threshold });
    io.observe(root);
    return io;
  }
  function watchOnce(root, cb, threshold) {
    if (!hasIO) { cb(); return; }
    var io = new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { cb(); io.disconnect(); }
    }, { threshold: threshold == null ? 0.15 : threshold });
    io.observe(root);
  }
  // cubic-smoothed line through points (already positioned with moveTo on first point)
  function smoothPath(ctx, pts) {
    for (var i = 1; i < pts.length - 1; i++) {
      var xc = (pts[i][0] + pts[i + 1][0]) / 2, yc = (pts[i][1] + pts[i + 1][1]) / 2;
      ctx.quadraticCurveTo(pts[i][0], pts[i][1], xc, yc);
    }
    ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
  }

  /* ==========================================================================
     02 — THEATRE
     ========================================================================== */
  (function theatre() {
    var stage = $('#stage'); if (!stage) return;
    var tablist = $('.ds-list'), tabs = $$('.ds-item', tablist || document);
    var modeBtns = $$('.polarity .seg button');
    var STYLES = {
      material3: {
        name: 'Material 3', note: 'Tonal surfaces · pill actions', cap: 'Tonal surfaces · pill actions · 16 px radii',
        dark: { bg: '#140c0d', surface: '#221718', accent: '#ffb3b8', text: '#f0dedf', radius: 16, bw: 1 },
        light: { bg: '#fff8f7', surface: '#fceaea', accent: '#b31d3a', text: '#23191a', radius: 16, bw: 1 }
      },
      glass: {
        name: 'Liquid Glass', note: 'Frosted translucency · hairlines', cap: 'Translucent layers · hairline borders · 22 px radii',
        dark: { bg: '#0b0e14', surface: 'rgba(27,34,48,.72)', accent: '#7cc4ff', text: '#f3f6fc', radius: 22, bw: 1 },
        light: { bg: '#eef2f7', surface: 'rgba(255,255,255,.78)', accent: '#00335c', text: '#0f172a', radius: 22, bw: 1 }
      },
      fluent: {
        name: 'Fluent', note: 'Neutral chrome · 4–8 px radii', cap: 'Neutral chrome · azure accent · 4–8 px radii',
        dark: { bg: '#1c1c1e', surface: '#26262a', accent: '#60cdff', text: '#f5f5f7', radius: 8, bw: 1 },
        light: { bg: '#f3f3f5', surface: '#ffffff', accent: '#003266', text: '#18181b', radius: 8, bw: 1 }
      },
      monochrome: {
        name: 'Monochrome', note: 'Hairline contrast · editorial', cap: 'Ink on paper · hairline contrast · 5–9 px radii',
        dark: { bg: '#0a0a0a', surface: '#141414', accent: '#f5f5f5', text: '#fafafa', radius: 9, bw: 1 },
        light: { bg: '#fafafa', surface: '#ffffff', accent: '#111111', text: '#111111', radius: 9, bw: 1 }
      },
      brutalist: {
        name: 'Brutalist', note: 'Hard ink borders · offset shadow', cap: '2.5 px ink borders · acid yellow · 0 px radii',
        dark: { bg: '#0e0e10', surface: '#18181b', accent: '#ffe500', text: '#f4f4f5', radius: 0, bw: 2.5 },
        light: { bg: '#fffdf5', surface: '#ffffff', accent: '#b00020', text: '#111111', radius: 0, bw: 2.5 }
      }
    };
    var ORDER = ['material3', 'glass', 'fluent', 'monochrome', 'brutalist'];
    var state = { ds: 'material3', mode: 'dark' };

    function resolve(spec) {
      var bg = parseColor(spec.bg), surf = parseColor(spec.surface);
      if (surf[3] < 1) {
        var a = surf[3];
        surf = [surf[0] * a + bg[0] * (1 - a), surf[1] * a + bg[1] * (1 - a), surf[2] * a + bg[2] * (1 - a), 1];
      }
      return { bg: bg, surf: surf, accent: parseColor(spec.accent), text: parseColor(spec.text) };
    }
    function lum(c) {
      var a = c.slice(0, 3).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
      return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
    }
    function contrast(a, b) { var l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); }

    function updateReadout(animate) {
      var s = STYLES[state.ds][state.mode], r = resolve(s), ratio = contrast(r.text, r.surf);
      var set = function (id, text) { var el = $(id); if (el) el.textContent = text; };
      set('#tok-surface', hexOf(s.surface));
      set('#tok-accent', s.accent.toUpperCase());
      set('#tok-radius', s.radius + ' px');
      set('#tok-border', s.bw + ' px solid');
      var swS = $('#tok-surface-sw'), swA = $('#tok-accent-sw');
      if (swS) { swS.style.background = '#' + hexOf(s.surface).slice(1); swS.style.borderRadius = Math.max(0, Math.min(7, s.radius / 2)) + 'px'; }
      if (swA) swA.style.background = s.accent;
      var gradeEl = $('#tok-grade'), ratioEl = $('#tok-ratio');
      var label = ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : 'FAIL';
      if (gradeEl) { gradeEl.textContent = label; gradeEl.className = 'grade ' + (ratio >= 7 ? 'is-aaa' : ratio >= 4.5 ? 'is-aa' : 'is-fail'); }
      if (ratioEl) {
        if (animate && !reduce) {
          var t0 = performance.now(), from = parseFloat(ratioEl.getAttribute('data-v')) || ratio;
          ratioEl.setAttribute('data-v', ratio.toFixed(2));
          (function tick(now) {
            var p = Math.min(1, (now - t0) / 500), e = 1 - Math.pow(1 - p, 3);
            ratioEl.textContent = (from + (ratio - from) * e).toFixed(1) + ' : 1';
            if (p < 1) requestAnimationFrame(tick);
          })(t0);
        } else {
          ratioEl.setAttribute('data-v', ratio.toFixed(2));
          ratioEl.textContent = ratio.toFixed(1) + ' : 1';
        }
      }
      var capL = $('#stage-cap-l'), capR = $('#stage-cap-r');
      if (capL) capL.textContent = STYLES[state.ds].name + ' · ' + (state.mode === 'dark' ? 'Dark' : 'Light');
      if (capR) capR.textContent = STYLES[state.ds].note;
      var win = $('#stage-window'); if (win) win.setAttribute('aria-labelledby', 'tab-' + state.ds);
    }

    var toastT = 0;
    function stageToast(msg) {
      var t = $('#stage-toast'); if (!t) return;
      var sp = t.querySelector('span'); if (sp) sp.textContent = msg;
      t.classList.add('is-on');
      clearTimeout(toastT);
      toastT = setTimeout(function () { t.classList.remove('is-on'); }, 2300);
    }

    function animateRing(target) {
      var ring = $('#stage-ring'); if (!ring) return;
      ring.style.transition = 'none';
      ring.style.strokeDashoffset = '314.16';
      // force reflow then transition
      void ring.getBoundingClientRect();
      ring.style.transition = '';
      ring.style.strokeDashoffset = String(314.16 * (1 - target / 100));
    }

    function setStyle(ds, silent) {
      if (!STYLES[ds]) return;
      state.ds = ds;
      stage.setAttribute('data-ds', ds);
      tabs.forEach(function (t) {
        var on = t.getAttribute('data-ds') === ds;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      updateReadout(true);
      animateRing(98);
      if (!silent) stageToast(STYLES[ds].name + ' applied — same widget tree');
    }
    function setMode(mode, silent) {
      if (mode !== 'dark' && mode !== 'light') return;
      state.mode = mode;
      stage.setAttribute('data-mode', mode);
      modeBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.id === 'pol-' + mode)); });
      updateReadout(true);
      if (!silent) stageToast(STYLES[state.ds].name + (mode === 'dark' ? ' · Dark polarity' : ' · Light polarity'));
    }

    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { setStyle(t.getAttribute('data-ds')); });
      t.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = (i + 1) % tabs.length;
        else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') n = 0;
        else if (e.key === 'End') n = tabs.length - 1;
        if (n !== null) { e.preventDefault(); setStyle(tabs[n].getAttribute('data-ds')); tabs[n].focus(); }
      });
    });
    modeBtns.forEach(function (b) {
      b.addEventListener('click', function () { setMode(b.id === 'pol-dark' ? 'dark' : 'light'); });
    });

    // stage interactions
    var cycleBtn = $('#stage-cycle');
    if (cycleBtn) cycleBtn.addEventListener('click', function () {
      var next = ORDER[(ORDER.indexOf(state.ds) + 1) % ORDER.length];
      setStyle(next);
    });
    var ctaBtn = $('#stage-cta');
    if (ctaBtn) ctaBtn.addEventListener('click', function () {
      var label = ctaBtn.textContent;
      ctaBtn.textContent = 'Deployed ✓';
      ctaBtn.disabled = true;
      stageToast('Deploy started · ' + STYLES[state.ds].name + ' · ' + state.mode);
      setTimeout(function () { ctaBtn.textContent = label; ctaBtn.disabled = false; }, 1500);
    });
    var sw = $('#stage-switch');
    if (sw) sw.addEventListener('click', function () {
      var on = !sw.classList.contains('is-on');
      sw.classList.toggle('is-on', on); sw.setAttribute('aria-checked', String(on));
      stageToast('Notifications ' + (on ? 'enabled' : 'muted'));
    });
    $$('.chips-row .chip-toggle').forEach(function (chip) {
      chip.addEventListener('click', function () {
        $$('.chips-row .chip-toggle').forEach(function (c) { c.classList.toggle('is-on', c === chip); });
        stageToast('Mood · ' + chip.textContent);
      });
    });
    $$('.win-side .side-link').forEach(function (link) {
      link.addEventListener('click', function () {
        $$('.win-side .side-link').forEach(function (l) { l.classList.toggle('is-on', l === link); });
        var eyebrow = $('.win-eyebrow');
        if (eyebrow) eyebrow.textContent = 'Workspace / ' + link.textContent.trim();
      });
    });
    var range = $('#stage-range');
    function paintRange(inp) {
      var min = +inp.min, max = +inp.max, v = +inp.value;
      inp.style.setProperty('--fill', ((v - min) / (max - min) * 100).toFixed(1) + '%');
    }
    if (range) {
      paintRange(range);
      range.addEventListener('input', function () { paintRange(range); });
      range.addEventListener('change', function () { stageToast('Intensity · ' + range.value + '%'); });
    }

    // stage chart: animated canvas, token-driven colours
    var chart = $('#stage-chart'), raf = 0, last = 0, t0 = 0, visible = false;
    var rand = (function () { var r = seedRand(7), a = []; for (var i = 0; i < 32; i++) a.push(r()); return a; })();
    function draw(t) {
      if (!chart) return;
      var cw = chart.clientWidth, ch = chart.clientHeight; if (!cw || !ch) return;
      var dpr = Math.min(devicePixelRatio || 1, 2);
      if (chart.width !== Math.round(cw * dpr) || chart.height !== Math.round(ch * dpr)) { chart.width = Math.round(cw * dpr); chart.height = Math.round(ch * dpr); }
      var ctx = chart.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, cw, ch);
      var accent = cssVar(stage, '--ds-accent'), muted = cssVar(stage, '--ds-muted'), border = cssVar(stage, '--ds-border');
      var padT = 10, padB = 12, padX = 3, iw = cw - padX * 2, ih = ch - padT - padB;
      ctx.strokeStyle = withAlpha(border, 0.55); ctx.lineWidth = 1;
      for (var g = 0; g <= 3; g++) { var gy = Math.round(padT + ih * g / 3) + 0.5; ctx.beginPath(); ctx.moveTo(padX, gy); ctx.lineTo(cw - padX, gy); ctx.stroke(); }
      // baseline dashed series
      ctx.save(); ctx.setLineDash([4, 5]); ctx.strokeStyle = withAlpha(muted, 0.7); ctx.lineWidth = 1.3; ctx.beginPath();
      for (var b = 0; b < 30; b++) { var u = b / 29, v = 0.44 + Math.sin(u * 5.2 + t * 0.4 + 1.4) * 0.09 + u * 0.07; var bx = padX + u * iw, by = padT + ih * (1 - v); b ? ctx.lineTo(bx, by) : ctx.moveTo(bx, by); }
      ctx.stroke(); ctx.restore();
      // live series
      var N = 30, pts = [];
      for (var i = 0; i < N; i++) {
        var u2 = i / (N - 1), trend = 0.42 + u2 * 0.24, wave = Math.sin(u2 * 7.2 + t * 1.15) * 0.125 + Math.sin(u2 * 15.5 - t * 0.7) * 0.055 + Math.sin(u2 * 3.1 + t * 0.35) * 0.09, jit = (rand[i % rand.length] - 0.5) * 0.07;
        pts.push([padX + u2 * iw, padT + ih * (1 - clamp(trend + wave + jit, 0.08, 0.95))]);
      }
      var grad = ctx.createLinearGradient(0, padT, 0, ch);
      grad.addColorStop(0, withAlpha(accent, 0.34)); grad.addColorStop(1, withAlpha(accent, 0));
      ctx.beginPath(); ctx.moveTo(pts[0][0], ch); ctx.lineTo(pts[0][0], pts[0][1]); smoothPath(ctx, pts); ctx.lineTo(pts[N - 1][0], ch); ctx.closePath(); ctx.fillStyle = grad; ctx.fill();
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); smoothPath(ctx, pts); ctx.strokeStyle = accent; ctx.lineWidth = 2.2; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.save(); ctx.shadowColor = withAlpha(accent, 0.55); ctx.shadowBlur = 10; ctx.stroke(); ctx.restore();
      var lp = pts[N - 1];
      ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(lp[0] - 2.5, lp[1], 3.4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = withAlpha(accent, 0.28); ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(lp[0] - 2.5, lp[1], 5.5, 0, Math.PI * 2); ctx.stroke();
    }
    function stageLoop(ts) {
      raf = 0; if (!visible) return;
      if (!last) last = ts;
      t0 += Math.min(0.05, (ts - last) / 1000); last = ts;
      draw(t0);
      raf = requestAnimationFrame(stageLoop);
    }
    function startChart() { if (!chart) return; if (reduce) { draw(0.8); return; } if (!raf) { last = 0; raf = requestAnimationFrame(stageLoop); } }
    watch(stage, function () { visible = true; startChart(); animateRing(98); }, function () { visible = false; if (raf) { cancelAnimationFrame(raf); raf = 0; } }, 0.08);
    var ro = 'ResizeObserver' in window ? new ResizeObserver(function () { if (chart) { draw(t0); } }) : null;
    if (ro && chart) ro.observe(chart);

    // init
    state.ds = stage.getAttribute('data-ds') || 'material3';
    state.mode = stage.getAttribute('data-mode') || 'dark';
    tabs.forEach(function (t) {
      var on = t.getAttribute('data-ds') === state.ds;
      t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
    });
    modeBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.id === 'pol-' + state.mode)); });
    updateReadout(false);
    draw(0);
  })();

  /* ==========================================================================
     S.01 — MYBLOOD STUDIO
     ========================================================================== */
  (function studio() {
    var stage = $('#demo-studio'); if (!stage) return;
    var plate = stage.closest('.plate') || stage;
    var DS_NAMES = { material3: 'Material 3', glass: 'Liquid Glass', fluent: 'Fluent', monochrome: 'Monochrome', brutalist: 'Brutalist' };
    var ORDER = ['material3', 'glass', 'fluent', 'monochrome', 'brutalist'];
    var state = { ds: stage.getAttribute('data-ds') || 'glass', mode: stage.getAttribute('data-mode') || 'dark', grid: true };
    var styleBtns = $$('[data-st-ds]', stage);
    var toastEl = $('#st-toast'), toastT = 0;
    var chart = $('#st-chart'), ringFg = $('#st-ring-fg'), barsHost = $('#st-bars');
    var pal = $('#st-palette'), palBtn = $('#st-pal-btn'), palInput = $('#st-pal-input'), palList = $('#st-pal-list'), palCount = $('#st-pal-count');
    var swGrid = $('#st-grid-sw'), rowPreset = $('#st-row-preset');
    var visible = false, raf = 0, last = 0, tCur = 0, chartVisible = false;

    function toast(msg) {
      if (!toastEl) return;
      var sp = toastEl.querySelector('span'); if (sp) sp.textContent = msg;
      toastEl.classList.add('is-on');
      clearTimeout(toastT);
      toastT = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2200);
    }
    function setStyles() {
      styleBtns.forEach(function (b) {
        var on = b.getAttribute('data-st-ds') === state.ds;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', String(on));
      });
      if (rowPreset) rowPreset.textContent = DS_NAMES[state.ds];
    }
    function setDs(ds, silent) {
      if (!DS_NAMES[ds]) return;
      state.ds = ds; stage.setAttribute('data-ds', ds);
      setStyles(); drawChart(tCur); animateRing();
      if (!silent) toast('Skin → ' + DS_NAMES[ds] + ' · same ds_* tree');
    }
    function setMode(mode, silent) {
      state.mode = mode; stage.setAttribute('data-mode', mode); drawChart(tCur);
      if (!silent) toast((mode === 'dark' ? 'Dark' : 'Light') + ' polarity · tokens retuned');
    }
    styleBtns.forEach(function (b) { b.addEventListener('click', function () { setDs(b.getAttribute('data-st-ds')); }); });

    function animateRing() {
      if (!ringFg) return;
      ringFg.style.transition = 'none'; ringFg.style.strokeDashoffset = '314.16';
      void ringFg.getBoundingClientRect(); ringFg.style.transition = '';
      ringFg.style.strokeDashoffset = String(314.16 * 0.02);
    }
    if (swGrid) swGrid.addEventListener('click', function () {
      var on = !swGrid.classList.contains('is-on');
      state.grid = on;
      swGrid.classList.toggle('is-on', on); swGrid.setAttribute('aria-checked', String(on));
      drawChart(tCur); toast('Canvas grid ' + (on ? 'on' : 'off'));
    });

    /* ---- canvas chart ---- */
    function drawChart(t) {
      if (!chart) return;
      var cw = chart.clientWidth, ch = chart.clientHeight; if (!cw || !ch) return;
      var dpr = Math.min(devicePixelRatio || 1, 2);
      if (chart.width !== Math.round(cw * dpr) || chart.height !== Math.round(ch * dpr)) { chart.width = Math.round(cw * dpr); chart.height = Math.round(ch * dpr); }
      var ctx = chart.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, cw, ch);
      var accent = cssVar(stage, '--ds-accent'), muted = cssVar(stage, '--ds-muted'), border = cssVar(stage, '--ds-border');
      var padT = 10, padB = 10, padX = 3, iw = cw - padX * 2, ih = ch - padT - padB;
      if (state.grid) {
        ctx.strokeStyle = withAlpha(border, 0.5); ctx.lineWidth = 1;
        for (var g = 0; g <= 3; g++) { var gy = Math.round(padT + ih * g / 3) + 0.5; ctx.beginPath(); ctx.moveTo(padX, gy); ctx.lineTo(cw - padX, gy); ctx.stroke(); }
      }
      // baseline
      ctx.save(); ctx.setLineDash([4, 5]); ctx.strokeStyle = withAlpha(muted, 0.65); ctx.lineWidth = 1.3; ctx.beginPath();
      for (var b = 0; b < 28; b++) { var u = b / 27, v = 0.4 + Math.sin(u * 5.4 + t * 0.4 + 1.2) * 0.08 + u * 0.08; var bx = padX + u * iw, by = padT + ih * (1 - v); b ? ctx.lineTo(bx, by) : ctx.moveTo(bx, by); }
      ctx.stroke(); ctx.restore();
      // live
      var N = 30, pts = [];
      for (var i = 0; i < N; i++) {
        var u2 = i / (N - 1), v2 = 0.38 + u2 * 0.26 + Math.sin(u2 * 6.8 + t * 1.1) * 0.13 + Math.sin(u2 * 14.6 - t * 0.75) * 0.06 + Math.sin(u2 * 3 + t * 0.3) * 0.07;
        pts.push([padX + u2 * iw, padT + ih * (1 - clamp(v2, 0.06, 0.96))]);
      }
      var grad = ctx.createLinearGradient(0, padT, 0, ch);
      grad.addColorStop(0, withAlpha(accent, 0.36)); grad.addColorStop(1, withAlpha(accent, 0));
      ctx.beginPath(); ctx.moveTo(pts[0][0], ch); ctx.lineTo(pts[0][0], pts[0][1]); smoothPath(ctx, pts); ctx.lineTo(pts[N - 1][0], ch); ctx.closePath(); ctx.fillStyle = grad; ctx.fill();
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); smoothPath(ctx, pts); ctx.strokeStyle = accent; ctx.lineWidth = 2.2; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.save(); ctx.shadowColor = withAlpha(accent, 0.55); ctx.shadowBlur = 10; ctx.stroke(); ctx.restore();
      var lp = pts[N - 1];
      ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(lp[0] - 2.5, lp[1], 3.3, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = withAlpha(accent, 0.28); ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(lp[0] - 2.5, lp[1], 5.4, 0, Math.PI * 2); ctx.stroke();
    }

    /* ---- frame-budget bars ---- */
    var rnd = seedRand(42);
    var barCount = 22;
    if (barsHost) {
      var html = '';
      for (var i = 0; i < barCount; i++) html += '<i style="height:20%"></i>';
      barsHost.innerHTML = html;
    }
    function shuffleBars(force) {
      if (!barsHost) return;
      var els = $$('i', barsHost), vals = els.map(function () { return 20 + rnd() * 78; });
      // gentle drift around previous heights when animating
      els.forEach(function (el, idx) {
        var prev = parseFloat(el.style.height) || vals[idx];
        var next = force ? vals[idx] : clamp(prev + (vals[idx] - 50) * 0.28 + (rnd() - 0.5) * 14, 18, 100);
        el.style.height = next.toFixed(1) + '%';
        el.dataset.v = String(next);
      });
      // highlight the 3 tallest
      els.slice().sort(function (a, b) { return (+b.dataset.v) - (+a.dataset.v); }).slice(0, 3).forEach(function (el) { el.classList.add('is-hot'); });
      els.forEach(function (el) { if (els.slice().sort(function (a, b) { return (+b.dataset.v) - (+a.dataset.v); }).slice(0, 3).indexOf(el) < 0) el.classList.remove('is-hot'); });
    }

    function loop(ts) {
      raf = 0; if (!visible || !chartVisible) return;
      if (!last) last = ts;
      tCur += Math.min(0.05, (ts - last) / 1000); last = ts;
      drawChart(tCur);
      raf = requestAnimationFrame(loop);
    }
    function startChart() {
      if (reduce) { drawChart(0.9); return; }
      if (!raf && visible) { chartVisible = true; last = 0; raf = requestAnimationFrame(loop); }
    }
    watch(stage, function () { visible = true; animateRing(); shuffleBars(true); startChart(); drawChart(tCur); },
      function () { visible = false; chartVisible = false; if (raf) { cancelAnimationFrame(raf); raf = 0; } }, 0.1);
    if ('ResizeObserver' in window && chart) {
      new ResizeObserver(function () { drawChart(tCur); }).observe(chart);
    }
    if (!reduce) setInterval(function () { if (visible && document.visibilityState !== 'hidden') shuffleBars(false); }, 1500);

    /* ---- command palette ---- */
    function toggleGrid() {
      state.grid = !state.grid;
      if (swGrid) { swGrid.classList.toggle('is-on', state.grid); swGrid.setAttribute('aria-checked', String(state.grid)); }
      drawChart(tCur); toast('Canvas grid ' + (state.grid ? 'on' : 'off'));
    }
    var COMMANDS = [
      { ic: 'DS', label: 'Cycle design system', hint: 'next skin', run: function () { setDs(ORDER[(ORDER.indexOf(state.ds) + 1) % ORDER.length]); } },
      { ic: 'M3', label: 'Switch to Material 3', hint: 'tonal · pill', run: function () { setDs('material3'); } },
      { ic: 'GL', label: 'Switch to Liquid Glass', hint: 'frost · hairline', run: function () { setDs('glass'); } },
      { ic: 'FL', label: 'Switch to Fluent', hint: 'neutral · azure', run: function () { setDs('fluent'); } },
      { ic: 'MN', label: 'Switch to Monochrome', hint: 'hairline · ink', run: function () { setDs('monochrome'); } },
      { ic: 'BR', label: 'Switch to Brutalist', hint: '2.5 ink · acid', run: function () { setDs('brutalist'); } },
      { ic: 'PL', label: 'Flip polarity', hint: 'dark / light', run: function () { setMode(state.mode === 'dark' ? 'light' : 'dark'); } },
      { ic: 'GD', label: 'Toggle chart grid', hint: 'canvas', run: toggleGrid },
      { ic: 'TB', label: 'Send a toast', hint: 'ToastQueue', run: function () { toast('Toast queued — one at a time, newest wins'); } },
      { ic: 'BS', label: 'Reshuffle frame budget', hint: 'bars', run: function () { shuffleBars(true); } },
      { ic: 'ES', label: 'Close palette', hint: 'esc', run: function () { closePal(); } }
    ];
    var filtered = COMMANDS.slice(), sel = 0, palOpen = false, lastFocus = null;
    if (palBtn && pal) { palBtn.setAttribute('aria-haspopup', 'dialog'); palBtn.setAttribute('aria-expanded', 'false'); }
    if (palInput && palList) { palInput.setAttribute('role', 'combobox'); palInput.setAttribute('aria-expanded', 'true'); palInput.setAttribute('aria-controls', 'st-pal-list'); palInput.setAttribute('aria-autocomplete', 'list'); palList.setAttribute('role', 'listbox'); }
    function renderPal(q) {
      q = (q || '').trim().toLowerCase();
      filtered = COMMANDS.filter(function (c) { return !q || (c.label + ' ' + c.hint + ' ' + c.ic).toLowerCase().indexOf(q) >= 0; });
      sel = 0;
      if (!palList) return;
      if (!filtered.length) {
        palList.innerHTML = '<div class="st-pal-empty">No command matches “' + q.replace(/[<>&]/g, '') + '”</div>';
        if (palInput) palInput.removeAttribute('aria-activedescendant');
      } else {
        palList.innerHTML = filtered.map(function (c, i) {
          return '<button type="button" class="st-pal-item' + (i === 0 ? ' is-sel' : '') + '" id="st-pal-opt-' + i + '" role="option" aria-selected="' + (i === 0) + '" data-i="' + i + '" tabindex="-1"><span class="pi-ic">' + c.ic + '</span><b>' + c.label + '</b><small>' + c.hint + '</small></button>';
        }).join('');
        if (palInput) palInput.setAttribute('aria-activedescendant', 'st-pal-opt-0');
      }
      if (palCount) palCount.textContent = filtered.length + (filtered.length === 1 ? ' command' : ' commands');
    }
    function paintSel() {
      if (!palList) return;
      $$('.st-pal-item', palList).forEach(function (el, i) {
        el.classList.toggle('is-sel', i === sel);
        el.setAttribute('aria-selected', String(i === sel));
      });
      if (palInput && filtered.length) palInput.setAttribute('aria-activedescendant', 'st-pal-opt-' + sel);
      var cur = $('.st-pal-item.is-sel', palList);
      if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest' });
    }
    function openPal() {
      if (!pal || palOpen) return;
      lastFocus = document.activeElement;
      palOpen = true; pal.hidden = false;
      if (palBtn) palBtn.setAttribute('aria-expanded', 'true');
      if (palInput) palInput.value = '';
      renderPal('');
      setTimeout(function () { if (palInput) { palInput.focus(); palInput.select(); } }, 20);
    }
    function closePal(restore) {
      if (!pal || !palOpen) return;
      palOpen = false; pal.hidden = true;
      if (palBtn) palBtn.setAttribute('aria-expanded', 'false');
      if (restore !== false) { if (lastFocus && lastFocus.focus) lastFocus.focus(); else if (palBtn) palBtn.focus(); }
    }
    function runSel() {
      if (!filtered.length) return;
      var cmd = filtered[sel];
      closePal(false);
      if (palBtn) palBtn.focus();
      cmd.run();
    }
    if (palBtn) palBtn.addEventListener('click', function () { palOpen ? closePal() : openPal(); });
    if (palInput) {
      palInput.addEventListener('input', function () { renderPal(palInput.value); });
      palInput.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown') { e.preventDefault(); if (filtered.length) { sel = (sel + 1) % filtered.length; paintSel(); } }
        else if (e.key === 'ArrowUp') { e.preventDefault(); if (filtered.length) { sel = (sel - 1 + filtered.length) % filtered.length; paintSel(); } }
        else if (e.key === 'Enter') { e.preventDefault(); runSel(); }
        else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closePal(true); }
        else if (e.key === 'Tab') { e.preventDefault(); closePal(true); }
      });
    }
    if (palList) palList.addEventListener('click', function (e) {
      var it = e.target.closest('.st-pal-item'); if (!it) return;
      var idx = +it.getAttribute('data-i');
      if (!filtered[idx]) return;
      var cmd = filtered[idx]; closePal(false); if (palBtn) palBtn.focus(); cmd.run();
    });
    document.addEventListener('pointerdown', function (e) {
      if (!palOpen) return;
      if (pal.contains(e.target) || (palBtn && palBtn.contains(e.target))) return;
      closePal(false);
    });
    document.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && (e.key === 'k' || e.key === 'K')) {
        if (!visible) return;
        e.preventDefault();
        palOpen ? closePal(true) : openPal();
      }
    });

    // init
    setStyles(); if (swGrid) swGrid.setAttribute('aria-checked', String(state.grid));
    shuffleBars(true);
  })();

  /* ==========================================================================
     S.02 — PULSEWAVE
     ========================================================================== */
  (function pulsewave() {
    var root = $('#demo-pw'); if (!root) return;
    var plate = root.closest('.plate') || root;
    var TRACKS = [
      { title: 'Arterial Midnight', artist: 'MyBlood Synth Collective', album: 'Arterial EP', dur: 278, cls: 't-a', glyph: 'AM', seed: 11, genre: 'Synthwave', start: 132 },
      { title: 'Venous Drift', artist: 'The Capillary', album: 'Blue Vessel', dur: 214, cls: 't-b', glyph: 'VD', seed: 23, genre: 'Darkwave', start: 0 },
      { title: 'Plasma Bloom', artist: 'Nadia K.', album: 'Night Transfusion', dur: 246, cls: 't-c', glyph: 'PB', seed: 37, genre: 'Ambient', start: 0 },
      { title: 'Rose Quartz Pulse', artist: 'Lumen', album: 'Soft Signs', dur: 198, cls: 't-d', glyph: 'RQ', seed: 53, genre: 'Synthwave', start: 0 },
      { title: 'Capillary Glow', artist: 'Vesper Lane', album: 'After Hours', dur: 232, cls: 't-e', glyph: 'CG', seed: 71, genre: 'Ambient', start: 0 }
    ];
    var state = { idx: 0, time: TRACKS[0].start, playing: true, genre: 'All' };
    var elTitle = $('#pw-title'), elArtist = $('#pw-artist'), elAlbum = $('#pw-album'), elDur = $('#pw-dur'), elCur = $('#pw-cur'), elRem = $('#pw-rem');
    var btnPlay = $('#pw-play'), btnPrev = $('#pw-prev'), btnNext = $('#pw-next'), qHost = $('#pw-queue'), qCount = $('#pw-q-count'), eqHost = $('#pw-eq'), wave = $('#pw-wave'), discGlyph = $('.pw-disc i');
    var visible = false, raf = 0, lastTs = 0, tAnim = 0, acc = 0;
    var pal = {}, waveBars = [], W = 0, H = 0, rafW = 0;
    var genreBtns = $$('.pw-chips button'), themeBtns = $$('.pw-schemes [data-pw-theme]');

    function readPal() {
      pal = { accent: cssVar(root, '--pw-accent'), accent2: cssVar(root, '--pw-accent-2'), muted: cssVar(root, '--pw-muted'), text: cssVar(root, '--pw-text') };
    }
    function cur() { return TRACKS[state.idx]; }
    function updateNow() {
      var t = cur();
      if (elTitle) elTitle.textContent = t.title;
      if (elArtist) elArtist.textContent = t.artist;
      if (elAlbum) elAlbum.textContent = 'Now playing · ' + t.album;
      if (elDur) elDur.textContent = fmtTime(t.dur);
      if (discGlyph) discGlyph.textContent = t.glyph;
    }
    function applyPlaying() {
      root.classList.toggle('is-playing', state.playing);
      if (btnPlay) {
        btnPlay.setAttribute('aria-pressed', String(state.playing));
        btnPlay.setAttribute('aria-label', state.playing ? 'Pause' : 'Play');
      }
      if (state.playing && visible) startLoop(); else stopLoop();
      if (!raf) drawWave();
    }
    function updateTime(force) {
      var t = cur(), p = clamp(state.time / t.dur, 0, 1);
      if (elCur) elCur.textContent = fmtTime(state.time);
      if (elRem) elRem.textContent = '−' + fmtTime(t.dur - state.time);
      drawWave();
    }
    function renderQueue() {
      if (!qHost) return;
      var list = TRACKS.map(function (t, i) { return { t: t, i: i }; }).filter(function (o) {
        return o.i !== state.idx && (state.genre === 'All' || o.t.genre === state.genre);
      });
      if (qCount) qCount.textContent = list.length + (list.length === 1 ? ' track' : ' tracks');
      if (!list.length) { qHost.innerHTML = '<div class="pw-q-empty">Queue is empty in this mood.</div>'; return; }
      qHost.innerHTML = list.map(function (o, n) {
        var t = o.t;
        return '<button type="button" class="pw-q-item" data-idx="' + o.i + '" aria-label="Play ' + t.title + ' by ' + t.artist + '">' +
          '<span class="pw-q-no">' + String(n + 1).padStart(2, '0') + '</span>' +
          '<span class="pw-q-thumb ' + t.cls + '" aria-hidden="true">' + t.glyph + '</span>' +
          '<span class="pw-q-t"><b>' + t.title + '</b><small>' + t.artist + '</small></span>' +
          '<span class="pw-q-dur">' + fmtTime(t.dur) + '</span></button>';
      }).join('');
    }
    function selectTrack(idx, startAt) {
      if (idx < 0 || idx >= TRACKS.length) return;
      state.idx = idx; state.time = startAt || 0; state.playing = true;
      updateNow(); updateTime(); renderQueue(); applyPlaying(); drawWave();
    }
    function step(dir) {
      var n = (state.idx + dir + TRACKS.length) % TRACKS.length;
      selectTrack(n, 0);
    }
    if (btnPlay) btnPlay.addEventListener('click', function () { state.playing = !state.playing; applyPlaying(); });
    if (btnNext) btnNext.addEventListener('click', function () { step(1); });
    if (btnPrev) btnPrev.addEventListener('click', function () {
      if (state.time > 3) { state.time = 0; updateTime(); drawWave(); } else step(-1);
    });
    if (qHost) qHost.addEventListener('click', function (e) {
      var b = e.target.closest('.pw-q-item'); if (!b) return;
      selectTrack(+b.getAttribute('data-idx'), 0);
    });
    themeBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        var th = b.getAttribute('data-pw-theme');
        root.setAttribute('data-pw', th);
        themeBtns.forEach(function (x) { var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', String(on)); });
        readPal(); drawWave(); if (!state.playing || reduce) updateEq(true);
      });
    });
    genreBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        state.genre = b.textContent.trim();
        genreBtns.forEach(function (x) { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
        renderQueue();
      });
    });
    // keyboard when the stage itself holds focus
    root.addEventListener('keydown', function (e) {
      if (e.target !== root) return;
      if (e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); state.playing = !state.playing; applyPlaying(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    });

    /* ---- waveform ---- */
    function buildWave() {
      wave = wave || $('#pw-wave'); if (!wave) return;
      var r = wave.getBoundingClientRect(); if (!r.width) return;
      var dpr = Math.min(devicePixelRatio || 1, 2);
      W = Math.max(60, Math.round(r.width * dpr)); H = Math.max(24, Math.round(r.height * dpr));
      if (wave.width !== W || wave.height !== H) { wave.width = W; wave.height = H; }
      var t = cur(), rnd = seedRand(t.seed), n = W < 480 ? 46 : 68, arr = [];
      for (var i = 0; i < n; i++) {
        var u = i / (n - 1);
        var env = 0.36 + 0.64 * Math.pow(Math.sin(Math.PI * clamp(u * 0.96 + 0.02, 0, 1)), 0.55);
        var v = env * (0.34 + 0.5 * Math.abs(Math.sin(u * 21 + t.seed * 0.37)) + 0.22 * rnd());
        arr.push(clamp(v, 0.14, 1));
      }
      waveBars = arr; rafW = W;
    }
    function roundBar(ctx, x, y, w, h, r) {
      r = Math.min(r, w / 2, h / 2);
      ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r); ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
    }
    function drawWave() {
      if (!wave) return;
      if (waveBars.length && wave.width === W && wave.height === H) { /* ok */ } else buildWave();
      if (!waveBars.length) return;
      var ctx = wave.getContext('2d'); if (!ctx) return;
      var dpr = W / Math.max(1, wave.clientWidth || W / 1);
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
      var t = cur(), prog = clamp(state.time / t.dur, 0, 1), n = waveBars.length;
      var gap = Math.max(1.5, W / n * 0.34), bw = (W - gap * (n - 1)) / n, mid = H / 2;
      var playMod = state.playing && !reduce ? 1 : 0.78;
      for (var i = 0; i < n; i++) {
        var u = (i + 0.5) / n, mod = 1;
        if (state.playing && !reduce) mod = 0.86 + 0.14 * Math.sin(tAnim * 3.1 + i * 0.55 + t.seed);
        var h = Math.max(3 * dpr, waveBars[i] * H * 0.84 * (mod * 0.2 + playMod * 0.8));
        var x = i * (bw + gap), y = mid - h / 2;
        var played = u <= prog;
        ctx.fillStyle = played ? pal.accent : withAlpha(pal.muted, 0.38);
        roundBar(ctx, x, y, bw, h, bw * 0.45); ctx.fill();
      }
      // playhead
      var px = Math.round(prog * (W - 2 * dpr)) + dpr;
      ctx.fillStyle = withAlpha(pal.text, 0.85);
      ctx.fillRect(px - dpr, 0, 1.6 * dpr, H);
      ctx.beginPath(); ctx.arc(px, mid, 3 * dpr, 0, Math.PI * 2); ctx.fillStyle = pal.accent; ctx.fill();
      ctx.strokeStyle = withAlpha(pal.accent, 0.3); ctx.lineWidth = 3 * dpr; ctx.beginPath(); ctx.arc(px, mid, 5.4 * dpr, 0, Math.PI * 2); ctx.stroke();
    }
    if (wave) {
      wave.style.cursor = 'pointer';
      wave.addEventListener('click', function (e) {
        var r = wave.getBoundingClientRect(); if (!r.width) return;
        state.time = clamp((e.clientX - r.left) / r.width, 0, 1) * cur().dur;
        updateTime();
      });
    }

    /* ---- spectrum ---- */
    var eqBars = [];
    if (eqHost) {
      var eh = '';
      for (var q = 0; q < 30; q++) eh += '<i></i>';
      eqHost.innerHTML = eh; eqBars = $$('i', eqHost);
    }
    function updateEq(still) {
      if (!eqBars.length) return;
      for (var i = 0; i < eqBars.length; i++) {
        var u = i / (eqBars.length - 1);
        var shape = 0.34 + 0.66 * Math.pow(Math.sin(Math.PI * (0.12 + u * 0.8)), 1.15);
        var h;
        if (still || !state.playing || reduce) {
          h = 14 + 26 * shape * (0.5 + 0.5 * Math.sin(i * 1.7 + state.idx));
        } else {
          var wave1 = 0.5 + 0.5 * Math.sin(tAnim * (3.1 + u * 4.4) + i * 0.62);
          var wave2 = 0.5 + 0.5 * Math.sin(tAnim * 7.3 - i * 0.41 + 1.2);
          var pulse = 0.86 + 0.14 * Math.sin(tAnim * 2.6);
          h = 12 + 86 * shape * (0.26 + 0.52 * wave1 + 0.3 * wave2) * pulse;
        }
        eqBars[i].style.height = clamp(h, 8, 100).toFixed(1) + '%';
      }
    }

    function loop(ts) {
      raf = 0; if (!visible || !state.playing) return;
      if (!lastTs) lastTs = ts;
      var dt = Math.min(0.05, (ts - lastTs) / 1000); lastTs = ts;
      tAnim += dt; acc += dt;
      if (acc >= 1 / 30) {
        acc = 0; drawWave(); updateEq(false);
        // advance playback clock
        if (!reduce) {
          state.time += dt;
          var t = cur();
          if (state.time >= t.dur) { step(1); return; }
          var p = clamp(state.time / t.dur, 0, 1);
          if (elCur) elCur.textContent = fmtTime(state.time);
          if (elRem) elRem.textContent = '−' + fmtTime(t.dur - state.time);
        }
      }
      raf = requestAnimationFrame(loop);
    }
    function startLoop() { if (!visible || reduce) return; if (!raf) { lastTs = 0; acc = 0.05; raf = requestAnimationFrame(loop); } }
    function stopLoop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }

    watch(root, function () { visible = true; plate.classList.add('is-live'); buildWave(); readPal(); drawWave(); updateEq(true); if (state.playing) startLoop(); },
      function () { visible = false; plate.classList.remove('is-live'); stopLoop(); }, 0.08);
    if ('ResizeObserver' in window && wave) {
      new ResizeObserver(function () { buildWave(); drawWave(); }).observe(wave);
    }
    if (hasIO) {
      new IntersectionObserver(function (en) { if (en[0].isIntersecting && state.playing) startLoop(); }, { threshold: 0.06 }).observe(root);
    }

    // init
    readPal(); updateNow(); updateTime(); renderQueue(); buildWave(); drawWave(); updateEq(true); applyPlaying();
    themeBtns.forEach(function (x) { x.setAttribute('aria-pressed', String(x.classList.contains('is-on'))); });
    genreBtns.forEach(function (x) { x.setAttribute('aria-pressed', String(x.classList.contains('is-on'))); });
  })();

  /* ==========================================================================
     S.03 — M3 GALLERY (router · history · toast queue · TS client)
     ========================================================================== */
  (function gallery() {
    var root = $('#demo-gal'); if (!root) return;
    var THEMES = { crimson: 'Crimson', obsidian: 'Obsidian', rose: 'Rose' };
    var HISTORY = [], hidx = -1, state = { theme: 'crimson', deployed: 0 };
    var themeBtns = $$('[data-gal-theme]', root), swEls = $$('.switch', root), ckEls = $$('.check', root), rdEls = $$('.radio', root);
    var range = $('#gal-range'), rangeOut = $('#gal-range-out'), meter = $('#gal-meter');
    var toastHost = $('#gal-toasts'), backBtn = $('#gal-back'), fwdBtn = $('#gal-fwd');
    var deployBtn = $('#gal-deploy'), previewBtn = $('#gal-preview'), cancelBtn = $('#gal-cancel'), fab = $('#gal-fab'), copyBtn = $('#gal-copy');
    var deployT = 0;

    function galToast(msg) {
      if (!toastHost) return;
      while (toastHost.children.length >= 3) toastHost.removeChild(toastHost.firstElementChild);
      var el = document.createElement('div'); el.className = 'gal-toast'; el.setAttribute('role', 'status');
      var dot = document.createElement('i'); dot.setAttribute('aria-hidden', 'true');
      el.appendChild(dot); el.appendChild(document.createTextNode(msg));
      toastHost.appendChild(el);
      setTimeout(function () { el.classList.add('is-out'); }, 2500);
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 2900);
    }
    function snap() {
      return {
        theme: state.theme,
        sw: swEls.map(function (x) { return x.classList.contains('is-on'); }),
        ck: ckEls.map(function (x) { return x.classList.contains('is-on'); }),
        rd: rdEls.map(function (x) { return x.classList.contains('is-on'); }),
        vol: range ? +range.value : 72,
        deployed: state.deployed
      };
    }
    function apply(s) {
      state.theme = s.theme; state.deployed = s.deployed;
      root.setAttribute('data-gal-theme', s.theme);
      themeBtns.forEach(function (b) { var on = b.getAttribute('data-gal-theme') === s.theme; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
      swEls.forEach(function (x, i) { x.classList.toggle('is-on', !!s.sw[i]); x.setAttribute('aria-checked', String(!!s.sw[i])); });
      ckEls.forEach(function (x, i) { x.classList.toggle('is-on', !!s.ck[i]); x.setAttribute('aria-checked', String(!!s.ck[i])); });
      rdEls.forEach(function (x, i) { x.classList.toggle('is-on', !!s.rd[i]); x.setAttribute('aria-checked', String(!!s.rd[i])); });
      if (range) { range.value = String(s.vol); paintSlider(); }
      paintHistory();
      if (deployBtn) {
        deployBtn.textContent = s.deployed > 0 ? 'Deployed ×' + s.deployed : 'Deploy';
        deployBtn.disabled = false;
      }
    }
    function paintHistory() {
      if (backBtn) { var canB = hidx > 0; backBtn.classList.toggle('is-off', !canB); backBtn.setAttribute('aria-disabled', String(!canB)); }
      if (fwdBtn) { var canF = hidx < HISTORY.length - 1; fwdBtn.classList.toggle('is-off', !canF); fwdBtn.setAttribute('aria-disabled', String(!canF)); }
    }
    function commit() {
      HISTORY = HISTORY.slice(0, hidx + 1);
      HISTORY.push(snap()); hidx = HISTORY.length - 1;
      if (HISTORY.length > 60) { HISTORY.shift(); hidx--; }
      paintHistory();
    }
    function undo() {
      if (hidx <= 0) { galToast('Nothing to undo — history is at the start'); return false; }
      hidx--; apply(HISTORY[hidx]); galToast('Undo → ' + THEMES[state.theme] + (state.deployed ? ' · ' + state.deployed + ' deploy' + (state.deployed > 1 ? 's' : '') : '')); return true;
    }
    function redo() {
      if (hidx >= HISTORY.length - 1) { galToast('Nothing to redo — history is at the tip'); return false; }
      hidx++; apply(HISTORY[hidx]); galToast('Redo → ' + THEMES[state.theme]); return true;
    }
    function paintSlider() {
      if (!range) return;
      var v = +range.value;
      range.style.setProperty('--fill', v + '%');
      if (rangeOut) rangeOut.textContent = String(v);
      if (meter) meter.style.width = v + '%';
    }
    if (range) {
      paintSlider();
      range.addEventListener('input', paintSlider);
      range.addEventListener('change', function () { commit(); });
    }
    themeBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        var th = b.getAttribute('data-gal-theme');
        if (state.theme === th) { galToast(THEMES[th] + ' scheme already active'); return; }
        state.theme = th; apply(snap()); commit();
        galToast('Router → /themes/' + th + ' · ' + THEMES[th] + ' scheme');
      });
    });
    swEls.forEach(function (x) {
      x.addEventListener('click', function () {
        var on = !x.classList.contains('is-on');
        x.classList.toggle('is-on', on); x.setAttribute('aria-checked', String(on));
        commit(); galToast('Switch ' + (on ? 'on' : 'off') + ' · History #' + hidx);
      });
    });
    ckEls.forEach(function (x) {
      x.addEventListener('click', function () {
        var on = !x.classList.contains('is-on');
        x.classList.toggle('is-on', on); x.setAttribute('aria-checked', String(on));
        commit(); galToast('Checkbox ' + (on ? 'checked' : 'cleared') + ' · History #' + hidx);
      });
    });
    rdEls.forEach(function (x, i) {
      x.addEventListener('click', function () {
        rdEls.forEach(function (y, j) { y.classList.toggle('is-on', j === i); y.setAttribute('aria-checked', String(j === i)); });
        commit(); galToast('Radio option ' + (i + 1) + ' selected');
      });
    });
    if (backBtn) backBtn.addEventListener('click', undo);
    if (fwdBtn) fwdBtn.addEventListener('click', redo);
    if (deployBtn) deployBtn.addEventListener('click', function () {
      state.deployed++;
      var n = state.deployed, label = 'Deploy #' + n;
      deployBtn.textContent = 'Deploying…'; deployBtn.disabled = true;
      clearTimeout(deployT);
      deployT = setTimeout(function () {
        deployBtn.disabled = false; deployBtn.textContent = 'Deployed ×' + n;
        commit(); galToast(label + ' shipped → production · 0 errors');
      }, 700);
    });
    if (previewBtn) previewBtn.addEventListener('click', function () { galToast('Preview ready → router.push("/preview")'); });
    if (cancelBtn) cancelBtn.addEventListener('click', function () { galToast('Cancelled — dialog closed, focus returned'); });
    if (fab) fab.addEventListener('click', function () {
      swEls.forEach(function (x) { var on = !x.classList.contains('is-on'); x.classList.toggle('is-on', on); x.setAttribute('aria-checked', String(on)); });
      commit(); galToast('FAB · quick actions applied');
    });
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var code = $('#gal-code-text');
        if (!code) return;
        var text = code.textContent;
        var done = function () {
          copyBtn.classList.add('is-copied'); var sp = copyBtn.querySelector('span'); if (sp) sp.textContent = 'Copied';
          galToast('client.ts copied — typed invoke<T> + subscribe<T>');
          clearTimeout(copyBtn._t);
          copyBtn._t = setTimeout(function () { copyBtn.classList.remove('is-copied'); if (sp) sp.textContent = 'Copy'; }, 1900);
        };
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, function () { galToast('Press ⌘C / Ctrl+C to copy'); });
        else galToast('Clipboard blocked — select the snippet to copy');
      });
    }
    root.addEventListener('keydown', function (e) {
      if (!(e.metaKey || e.ctrlKey) || e.altKey) return;
      if (e.target.closest && e.target.closest('input')) return;
      var k = e.key.toLowerCase();
      if (k === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
      else if (k === 'y') { e.preventDefault(); redo(); }
    });

    // init
    HISTORY = [snap()]; hidx = 0; paintHistory();
    root.setAttribute('data-gal-theme', state.theme);
  })();

  /* ==========================================================================
     S.04 — CRIMSON PULSE (ECG + particles + PNG export)
     ========================================================================== */
  (function crimsonPulse() {
    var root = $('#demo-pulse'); if (!root) return;
    var plate = root.closest('.plate') || root;
    var cv = $('#pl-canvas'); if (!cv) return;
    var ctx = cv.getContext('2d');
    var toggleBtn = $('#pl-toggle'), exportBtn = $('#pl-export'), ampIn = $('#pl-amp'), rateIn = $('#pl-rate'), ampOut = $('#pl-amp-out'), rateOut = $('#pl-rate-out');
    var bpmEl = $('#pl-bpm'), rhythmEl = $('#pl-rhythm');
    var state = { bpm: 72, amp: 100, paused: false, t: 1.35, windowSec: 5.6 };
    var vw = 0, vh = 0, dpr = 1, raf = 0, visible = false, lastTs = 0;
    var particles = [], rnd = seedRand(99);
    function initParticles() {
      particles = [];
      var n = window.innerWidth < 700 ? 26 : 46;
      for (var i = 0; i < n; i++) {
        var big = rnd() < 0.16;
        particles.push({
          x: rnd(), y: rnd(),
          r: big ? 12 + rnd() * 22 : 1.8 + rnd() * 6.5,
          vy: 0.018 + rnd() * 0.045,
          drift: (rnd() - 0.5) * 0.02,
          ph: rnd() * Math.PI * 2,
          a: big ? 0.1 + rnd() * 0.12 : 0.22 + rnd() * 0.45,
          hot: rnd() < 0.25
        });
      }
    }
    function size() {
      var r = cv.getBoundingClientRect(); if (!r.width || !r.height) return false;
      dpr = Math.min(devicePixelRatio || 1, 2);
      vw = r.width; vh = r.height;
      var pw = Math.round(vw * dpr), ph = Math.round(vh * dpr);
      if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
      return true;
    }
    function g(c, m, s) { var d = (c - m) / s; return Math.exp(-d * d); }
    function ecg(ph) {
      return g(ph, 0.105, 0.03) * 0.14 - g(ph, 0.226, 0.011) * 0.17 + g(ph, 0.258, 0.0135) * 1.0 - g(ph, 0.292, 0.015) * 0.32 + g(ph, 0.5, 0.05) * 0.25;
    }
    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);
      // particles (blood cells drifting upward)
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        var px = (p.x + Math.sin(state.t * 0.45 + p.ph) * 0.012) * vw, py = (1.08 - p.y) * vh;
        var grd = ctx.createRadialGradient(px, py, 0, px, py, p.r);
        if (p.hot) { grd.addColorStop(0, 'rgba(255,120,110,' + (p.a + 0.12) + ')'); grd.addColorStop(0.55, 'rgba(255,59,82,' + (p.a * 0.5) + ')'); grd.addColorStop(1, 'rgba(255,59,82,0)'); }
        else { grd.addColorStop(0, 'rgba(168,20,42,' + (p.a + 0.16) + ')'); grd.addColorStop(0.6, 'rgba(120,12,30,' + (p.a * 0.5) + ')'); grd.addColorStop(1, 'rgba(120,12,30,0)'); }
        ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(px, py, p.r, 0, Math.PI * 2); ctx.fill();
      }
      var padX = 0, mid = vh * 0.56, amp = vh * 0.22 * (state.amp / 100);
      var n = Math.max(120, Math.floor(vw / 1.5));
      // fill under trace
      function path() {
        ctx.beginPath();
        for (var j = 0; j <= n; j++) {
          var f = j / n, tt = state.t - (1 - f) * state.windowSec;
          var ph = ((tt * state.bpm / 60) % 1 + 1) % 1;
          var x = padX + f * (vw - padX), y = mid - ecg(ph) * amp;
          if (j === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
      }
      path();
      ctx.lineTo(vw, mid); ctx.lineTo(0, mid); ctx.closePath();
      var fill = ctx.createLinearGradient(0, mid - amp, 0, mid + amp * 0.6);
      fill.addColorStop(0, 'rgba(255,59,82,0.20)'); fill.addColorStop(1, 'rgba(255,59,82,0)');
      ctx.fillStyle = fill; ctx.fill();
      path();
      var line = ctx.createLinearGradient(0, 0, vw, 0);
      line.addColorStop(0, 'rgba(255,59,82,0.06)'); line.addColorStop(0.55, 'rgba(255,74,94,0.85)'); line.addColorStop(0.9, '#ff3b52'); line.addColorStop(1, '#ffd5d8');
      ctx.save();
      ctx.shadowColor = 'rgba(255,59,82,0.85)'; ctx.shadowBlur = 16;
      ctx.strokeStyle = line; ctx.lineWidth = 2.2; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.stroke(); ctx.restore();
      // leading head
      var headPh = ((state.t * state.bpm / 60) % 1 + 1) % 1;
      var hx = vw - 4, hy = mid - ecg(headPh) * amp;
      ctx.save(); ctx.shadowColor = '#ff3b52'; ctx.shadowBlur = 18;
      ctx.fillStyle = '#fff0f1'; ctx.beginPath(); ctx.arc(hx, hy, 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = 'rgba(255,59,82,0.35)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(hx, hy, 10 + Math.sin(state.t * 5) * 2, 0, Math.PI * 2); ctx.stroke();
      // scan column
      var scan = ctx.createLinearGradient(vw - 42, 0, vw, 0); scan.addColorStop(0, 'rgba(255,59,82,0)'); scan.addColorStop(1, 'rgba(255,59,82,0.10)');
      ctx.fillStyle = scan; ctx.fillRect(vw - 42, 0, 42, vh);
      // small legend ticks bottom-left
      ctx.fillStyle = 'rgba(243,233,226,0.24)'; ctx.font = '500 9px "JetBrains Mono", monospace';
      ctx.fillText('II  ·  25 mm/s  ·  0.5–40 Hz', 16, vh - 14);
      ctx.textAlign = 'right';
      ctx.fillText(String(Math.round(state.t * state.bpm / 60 * 10) / 10).padStart(4, '0') + ' beats', vw - 16, vh - 14);
      ctx.textAlign = 'left';
    }
    function updateParticles(dt) {
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.y += p.vy * dt; p.x += (p.drift + Math.sin(state.t * 0.6 + p.ph) * 0.008) * dt;
        if (p.y > 1.14) { p.y = -0.14; p.x = rnd(); }
        if (p.x < -0.05) p.x = 1.05; if (p.x > 1.05) p.x = -0.05;
      }
    }
    function loop(ts) {
      raf = 0; if (!visible || state.paused) return;
      if (!lastTs) lastTs = ts;
      var dt = Math.min(0.05, (ts - lastTs) / 1000); lastTs = ts;
      state.t += dt; updateParticles(dt);
      draw(); raf = requestAnimationFrame(loop);
    }
    function start() { if (!visible || state.paused || reduce) return; if (!raf) { lastTs = 0; raf = requestAnimationFrame(loop); } }
    function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }
    function paintRange(inp) {
      var min = +inp.min, max = +inp.max, v = +inp.value;
      inp.style.setProperty('--fill', ((v - min) / (max - min) * 100).toFixed(1) + '%');
    }
    function paintControls() {
      if (ampIn) { ampIn.value = String(state.amp); paintRange(ampIn); }
      if (ampOut) ampOut.textContent = (state.amp / 100).toFixed(1) + ' mV';
      if (rateIn) { rateIn.value = String(state.bpm); paintRange(rateIn); }
      if (rateOut) rateOut.textContent = state.bpm + ' bpm';
      if (bpmEl) bpmEl.textContent = String(state.bpm);
      if (rhythmEl) rhythmEl.textContent = state.bpm < 60 ? 'BRADYCARDIA' : state.bpm > 100 ? 'TACHYCARDIA' : 'SINUS RHYTHM';
    }
    function applyPaused() {
      root.classList.toggle('is-paused', state.paused);
      if (toggleBtn) {
        toggleBtn.setAttribute('aria-pressed', String(!state.paused));
        var sp = toggleBtn.querySelector('span'); if (sp) sp.textContent = state.paused ? 'Resume' : 'Pause';
      }
      if (state.paused) { stop(); draw(); } else start();
    }
    if (toggleBtn) toggleBtn.addEventListener('click', function () { state.paused = !state.paused; applyPaused(); });
    if (ampIn) ampIn.addEventListener('input', function () { state.amp = +ampIn.value; paintControls(); draw(); });
    if (rateIn) rateIn.addEventListener('input', function () { state.bpm = +rateIn.value; paintControls(); draw(); });
    if (exportBtn) exportBtn.addEventListener('click', function () {
      try {
        if (!size()) return;
        var out = document.createElement('canvas'); out.width = cv.width; out.height = cv.height;
        var oc = out.getContext('2d');
        var bg = oc.createRadialGradient(out.width * 0.5, out.height * 0.34, 0, out.width * 0.5, out.height * 0.34, out.width * 0.75);
        bg.addColorStop(0, '#280912'); bg.addColorStop(0.5, '#140609'); bg.addColorStop(1, '#0c0406');
        oc.fillStyle = bg; oc.fillRect(0, 0, out.width, out.height);
        oc.drawImage(cv, 0, 0);
        oc.setTransform(dpr, 0, 0, dpr, 0, 0);
        oc.fillStyle = 'rgba(245,233,228,0.86)'; oc.font = '400 20px "Instrument Serif", serif';
        oc.fillText('Crimson Pulse', 16, 34);
        oc.fillStyle = 'rgba(199,167,162,0.8)'; oc.font = '500 9px "JetBrains Mono", monospace';
        oc.fillText('MYBLOOD · LIVE SPECIMEN · ' + state.bpm + ' BPM · ' + (state.amp / 100).toFixed(1) + ' mV', 16, 50);
        out.toBlob(function (blob) {
          if (!blob) { if (window.MyBloodToast) window.MyBloodToast('Export failed — canvas blocked'); return; }
          var url = URL.createObjectURL(blob), a = document.createElement('a');
          a.href = url; a.download = 'myblood-crimson-pulse.png'; document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
          if (window.MyBloodToast) window.MyBloodToast('Frame exported — myblood-crimson-pulse.png');
        }, 'image/png');
      } catch (err) { if (window.MyBloodToast) window.MyBloodToast('Export failed — canvas blocked'); }
    });
    root.addEventListener('keydown', function (e) {
      if (e.target !== root) return;
      if (e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); state.paused = !state.paused; applyPaused(); }
    });

    watch(root, function () {
      visible = true; plate.classList.add('is-live');
      if (size()) { draw(); }
      if (!state.paused && !reduce) start();
    }, function () {
      visible = false; plate.classList.remove('is-live'); stop();
    }, 0.08);
    if ('ResizeObserver' in window) {
      new ResizeObserver(function () { if (size()) draw(); }).observe(cv);
    }
    initParticles(); paintControls(); paintRange(ampIn || document.createElement('input')); paintRange(rateIn || document.createElement('input'));
    if (size()) draw();
    if (rateIn) paintRange(rateIn); if (ampIn) paintRange(ampIn);
    applyPaused();
  })();
})();
