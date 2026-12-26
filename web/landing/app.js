/* MyBlood — landing behaviour
   Preloader, cursor, nav, rail, reveals, counters, copy, editor tabs,
   hero ECG "vitals" HUD, live WCAG contrast matrix, WebGL artery wiring. */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ------------------------------------------------------------------ toast */
  var toastEl = $('#global-toast'), toastTimer = 0;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2200);
  }
  window.MyBloodToast = toast;

  /* -------------------------------------------------------------- preloader */
  function finishLoad() {
    document.body.classList.add('is-loaded');
    document.body.classList.remove('is-loading');
    var pre = $('#preloader');
    if (pre) { pre.classList.add('is-done'); pre.setAttribute('aria-hidden', 'true'); }
    setTimeout(function () { document.body.classList.remove('is-loading'); }, 1100);
  }
  (function preload() {
    var fill = $('#pre-fill'), count = $('#pre-count');
    if (reduce) { finishLoad(); return; }
    var start = performance.now(), dur = 900, done = false;
    function step(now) {
      if (done) return;
      var p = Math.min(1, (now - start) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      if (fill) fill.style.transform = 'scaleX(' + e.toFixed(3) + ')';
      if (count) count.textContent = String(Math.round(e * 100)).padStart(2, '0');
      if (p < 1) requestAnimationFrame(step);
      else { done = true; setTimeout(finishLoad, 140); }
    }
    requestAnimationFrame(step);
    setTimeout(function () { if (!done) { done = true; finishLoad(); } }, 2600);
  })();

  /* ---------------------------------------------------------- custom cursor */
  (function cursor() {
    var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var el = $('#cursor');
    if (!el || !fine || reduce) return;
    root.classList.add('has-cursor');
    var dot = $('.cursor-dot', el), ring = $('.cursor-ring', el);
    var tx = innerWidth / 2, ty = innerHeight / 2, rx = tx, ry = ty, raf = 0, seen = false;
    function tick() {
      rx += (tx - rx) * 0.2; ry += (ty - ry) * 0.2;
      ring.style.transform = 'translate3d(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px,0)';
      if (Math.abs(tx - rx) + Math.abs(ty - ry) > 0.3) raf = requestAnimationFrame(tick); else raf = 0;
    }
    addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      tx = e.clientX; ty = e.clientY; seen = true;
      el.style.opacity = '1';
      dot.style.transform = 'translate3d(' + tx + 'px,' + ty + 'px,0)';
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });
    document.addEventListener('mouseover', function (e) {
      var hot = e.target.closest && e.target.closest('a, button, [role="button"], input[type="range"], .pulse, label');
      root.classList.toggle('cur-hover', !!hot);
    });
    document.addEventListener('mousedown', function () { root.classList.add('cur-down'); });
    document.addEventListener('mouseup', function () { root.classList.remove('cur-down'); });
    document.addEventListener('mouseleave', function () { el.style.opacity = '0'; });
    document.addEventListener('mouseenter', function () { if (seen) el.style.opacity = '1'; });
  })();

  /* ----------------------------------------------------------- nav + menu */
  var nav = $('#nav'), burger = $('#nav-burger'), menu = $('#mobile-menu');
  var menuBehind = $$('#main, .footer, .rail');
  function setMenuBehind(inert) {
    menuBehind.forEach(function (el) { if (inert) el.setAttribute('inert', ''); else el.removeAttribute('inert'); });
  }
  function closeMenu(restore) {
    if (!menu || !menu.classList.contains('is-open')) return;
    menu.classList.remove('is-open');
    menu.setAttribute('aria-hidden', 'true');
    setMenuBehind(false);
    if (burger) { burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Open menu'); }
    document.body.style.overflow = '';
    if (restore && burger) burger.focus();
  }
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var open = !menu.classList.contains('is-open');
      menu.classList.toggle('is-open', open);
      menu.setAttribute('aria-hidden', String(!open));
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      document.body.style.overflow = open ? 'hidden' : '';
      setMenuBehind(open);
      if (open) { var a = $('a', menu); if (a) setTimeout(function () { a.focus(); }, 280); }
    });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(true); });
    addEventListener('resize', function () { if (innerWidth > 980) closeMenu(false); });
  }

  /* ------------------------------------------------- reveal + counters + map */
  function revealNow(el) { el.classList.add('is-in'); }
  var reveals = $$('[data-reveal]');
  if (reduce || !hasIO) {
    reveals.forEach(revealNow);
  } else {
    var groupCount = new Map();
    reveals.forEach(function (el) {
      var p = el.parentElement, n = groupCount.get(p) || 0;
      groupCount.set(p, n + 1);
      if (n > 0) el.style.setProperty('--d', Math.min(n, 5) * 80 + 'ms');
    });
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { revealNow(en.target); ro.unobserve(en.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -7% 0px' });
    reveals.forEach(function (el) { ro.observe(el); });
  }

  $$('.stat-row').forEach(function (row) {
    var nums = $$('[data-count]', row), played = false;
    function run() {
      if (played) return; played = true;
      nums.forEach(function (el) {
        var target = parseInt(el.getAttribute('data-count'), 10) || 0;
        if (reduce) { el.textContent = String(target); return; }
        var t0 = performance.now(), dur = 1350;
        (function step(now) {
          var p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 4);
          el.textContent = String(Math.round(target * e));
          if (p < 1) requestAnimationFrame(step);
        })(t0);
      });
    }
    if (!hasIO || reduce) { run(); return; }
    var io = new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { run(); io.disconnect(); }
    }, { threshold: 0.25 });
    io.observe(row);
  });

  /* ------------------------------------------------------------ rail + nav */
  var railFill = $('#rail-fill'), railPct = $('#rail-pct'), railLabel = $('#rail-label');
  var sections = $$('main section[id]');
  var navLinks = $$('.nav-links a[data-nav]');
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY || window.pageYOffset;
    if (nav) nav.classList.toggle('is-scrolled', y > 24);
    var max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    var prog = Math.min(1, Math.max(0, y / max));
    if (railFill) railFill.style.transform = 'scaleY(' + prog.toFixed(4) + ')';
    if (railPct) railPct.textContent = String(Math.round(prog * 100)).padStart(2, '0');
    // active section
    var mark = y + innerHeight * 0.34, active = null;
    for (var i = 0; i < sections.length; i++) {
      var s = sections[i];
      if (s.offsetTop <= mark) active = s;
    }
    if (!active) active = sections[0];
    if (active) {
      var id = active.id;
      if (railLabel && active.dataset.chapter) railLabel.textContent = active.dataset.chapter + ' — ' + (active.dataset.name || '');
      navLinks.forEach(function (a) {
        var on = a.getAttribute('href') === '#' + id;
        a.classList.toggle('is-active', on);
        if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    }
  }
  function requestScroll() { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }
  addEventListener('scroll', requestScroll, { passive: true });
  addEventListener('resize', requestScroll);
  onScroll();

  /* ------------------------------------------------------------- copy code */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
        document.body.appendChild(ta); ta.select();
        var ok = document.execCommand('copy'); document.body.removeChild(ta);
        ok ? resolve() : reject(new Error('copy failed'));
      } catch (err) { reject(err); }
    });
  }
  function flashCopied(btn, labelSel) {
    btn.classList.add('is-copied');
    var lab = labelSel ? $(labelSel, btn) : null;
    if (lab) lab.textContent = 'Copied';
    clearTimeout(btn._ct);
    btn._ct = setTimeout(function () {
      btn.classList.remove('is-copied');
      if (lab) lab.textContent = 'Copy';
    }, 1900);
  }
  $$('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var src = document.getElementById(btn.getAttribute('data-copy'));
      if (!src) return;
      copyText(src.textContent).then(function () {
        flashCopied(btn, '.cmd-copy-label');
        toast('Command copied to clipboard');
      }).catch(function () { toast('Press ⌘C / Ctrl+C to copy'); });
    });
  });

  /* ------------------------------------------------------------ code tabs */
  var edTabs = $$('.ed-tabs [role="tab"]');
  var ED_META = {
    ds: { path: 'examples/hello_ds/main.blood', meta: 'Blood · 0.0.20', a: 'Pure Blood · no runtime', b: 'native · WebGPU · canvas' },
    m3: { path: 'examples/hello_m3/main.blood', meta: 'Blood · 0.0.20', a: 'Material 3 · tonal roles', b: 'five schemes · dark + light' },
    ts: { path: 'bridge/client.ts — generated', meta: 'TypeScript · ES2022', a: 'Generated by Bridge.generate_ts_client', b: 'invoke<T> · subscribe<T>' }
  };
  function selectEd(key, focus) {
    edTabs.forEach(function (t) {
      var on = t.getAttribute('data-ed') === key;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    var m = ED_META[key] || ED_META.ds;
    ['ds', 'm3', 'ts'].forEach(function (k) { var p = document.getElementById('ed-' + k); if (p) p.hidden = k !== key; });
    if ($('#ed-path')) $('#ed-path').textContent = m.path;
    if ($('#ed-meta')) $('#ed-meta').textContent = m.meta;
    if ($('#ed-foot-a')) $('#ed-foot-a').textContent = m.a;
    if ($('#ed-foot-b')) $('#ed-foot-b').textContent = m.b;
  }
  edTabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectEd(t.getAttribute('data-ed')); });
    t.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight') n = (i + 1) % edTabs.length;
      else if (e.key === 'ArrowLeft') n = (i - 1 + edTabs.length) % edTabs.length;
      else if (e.key === 'Home') n = 0;
      else if (e.key === 'End') n = edTabs.length - 1;
      if (n !== null) { e.preventDefault(); selectEd(edTabs[n].getAttribute('data-ed'), true); }
    });
  });
  var edCopy = $('#ed-copy');
  if (edCopy) {
    edCopy.addEventListener('click', function () {
      var active = $('.ed-pre:not([hidden]) code');
      if (!active) return;
      copyText(active.textContent).then(function () {
        edCopy.classList.add('is-copied');
        edCopy.querySelector('span').textContent = 'Copied';
        toast('Snippet copied');
        clearTimeout(edCopy._ct);
        edCopy._ct = setTimeout(function () { edCopy.classList.remove('is-copied'); edCopy.querySelector('span').textContent = 'Copy'; }, 1900);
      }).catch(function () { toast('Press ⌘C / Ctrl+C to copy'); });
    });
  }

  /* -------------------------------------------------------- hero WebGL flow */
  var heroArtery = null, ctaArtery = null;
  if (window.MyBloodArtery) {
    var heroCanvas = $('#artery'), ctaCanvas = $('#artery-cta');
    if (heroCanvas) {
      heroArtery = new MyBloodArtery(heroCanvas, { focus: 0.62, intensity: 1.0, cursor: 0.6, fps: 40 });
      heroArtery.start();
    }
    if (ctaCanvas) {
      ctaArtery = new MyBloodArtery(ctaCanvas, { focus: 0.5, intensity: 0.9, seed: 2.3, cursor: 0.3, fps: 28 });
    }
    if (hasIO) {
      if (heroCanvas) {
        new IntersectionObserver(function (en) { heroArtery.setVisible(en[0].isIntersecting); }, { threshold: 0.02 }).observe(heroCanvas);
      }
      if (ctaCanvas) {
        ctaArtery.start();
        new IntersectionObserver(function (en) { ctaArtery.setVisible(en[0].isIntersecting); }, { threshold: 0.03 }).observe(ctaCanvas);
      }
    } else if (ctaArtery) ctaArtery.start();
    if (heroCanvas && heroArtery) {
      var hero = $('.hero');
      hero.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') heroArtery.pointer(e.clientX, e.clientY); }, { passive: true });
      hero.addEventListener('pointerdown', function (e) {
        if (e.target.closest('a, button, input, .pulse, .cmd, .mobile-menu')) return;
        heroArtery.beat(e.clientX, e.clientY);
      });
    }
  }

  /* ------------------------------------------------------------ hero pulse */
  (function heroPulse() {
    var wrap = $('#pulse-hud'), cv = $('#hero-ecg'), bpmEl = $('#hero-bpm'), rhythmEl = $('#hero-rhythm'), skinEl = $('#hero-skin'), pips = $$('#hero-pips i');
    if (!wrap || !cv) return;
    var ctx = cv.getContext('2d'), w = 0, h = 0, dpr = 1, raf = 0, active = false, last = 0;
    var BPM = 72, beatLen = 60 / BPM, tCur = 1.2, windowSec = 4.4, beatCount = 0, offset = 0.2;
    function g(c, m, s) { var d = (c - m) / s; return Math.exp(-d * d); }
    function ecg(phase) {
      return 0.13 * g(phase, 0.12, 0.032) - 0.16 * g(phase, 0.238, 0.013) + 1.0 * g(phase, 0.272, 0.015) - 0.3 * g(phase, 0.308, 0.017) + 0.24 * g(phase, 0.52, 0.052);
    }
    function size() {
      var r = cv.getBoundingClientRect(); if (!r.width) return false;
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = Math.max(40, Math.round(r.width * dpr)); h = Math.max(20, Math.round(r.height * dpr));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      return true;
    }
    function trace(timeAtRight) {
      ctx.clearRect(0, 0, w, h);
      var mid = h * 0.56, amp = h * 0.34, n = Math.max(80, Math.floor(w / 1.3));
      ctx.beginPath();
      for (var i = 0; i <= n; i++) {
        var f = i / n, t = timeAtRight - (1 - f) * windowSec;
        var ph = ((t / beatLen) % 1 + 1) % 1;
        var v = ecg(ph);
        var x = f * w, y = mid - v * amp;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      // faint baseline
      ctx.strokeStyle = 'rgba(243,233,226,0.12)'; ctx.lineWidth = Math.max(1, dpr * 0.7);
      ctx.beginPath(); ctx.moveTo(0, mid); ctx.lineTo(w, mid); ctx.stroke();
      // trace with glow
      var grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, 'rgba(255,59,82,0.05)'); grad.addColorStop(0.45, 'rgba(255,90,108,0.85)'); grad.addColorStop(1, '#ff8f9b');
      ctx.save();
      ctx.shadowColor = 'rgba(255,59,82,0.85)'; ctx.shadowBlur = 9 * dpr;
      ctx.strokeStyle = grad; ctx.lineWidth = Math.max(1.4, 1.7 * dpr); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.beginPath();
      for (var j = 0; j <= n; j++) {
        var f2 = j / n, t2 = timeAtRight - (1 - f2) * windowSec, ph2 = ((t2 / beatLen) % 1 + 1) % 1;
        var x2 = f2 * w, y2 = mid - ecg(ph2) * amp;
        if (j === 0) ctx.moveTo(x2, y2); else ctx.lineTo(x2, y2);
      }
      ctx.stroke(); ctx.restore();
      // head dot
      var headPh = ((timeAtRight / beatLen) % 1 + 1) % 1;
      ctx.fillStyle = '#ffe2e4'; ctx.shadowColor = '#ff3b52'; ctx.shadowBlur = 12 * dpr;
      ctx.beginPath(); ctx.arc(w - 3 * dpr, mid - ecg(headPh) * amp, 2.6 * dpr, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
    }
    function beat() {
      if (wrap._bt) return;
      wrap.classList.add('is-beating');
      wrap._bt = setTimeout(function () { wrap.classList.remove('is-beating'); wrap._bt = 0; }, 230);
    }
    function loop(ts) {
      raf = 0; if (!active) return;
      if (!last) last = ts;
      var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
      if (!size()) { raf = requestAnimationFrame(loop); return; }
      tCur += dt;
      var idx = Math.floor(tCur / beatLen);
      if (idx !== beatCount) { beatCount = idx; beat(); }
      trace(tCur);
      raf = requestAnimationFrame(loop);
    }
    function start() { if (active) return; active = true; last = 0; if (reduce) { size(); trace(tCur); return; } if (!raf) raf = requestAnimationFrame(loop); }
    function stop() { active = false; if (raf) { cancelAnimationFrame(raf); raf = 0; } }
    size(); trace(tCur);
    if (reduce) start(); else start();
    if (hasIO) {
      var hero = $('.hero');
      new IntersectionObserver(function (en) { en[0].isIntersecting ? start() : stop(); }, { threshold: 0.05 }).observe(hero || wrap);
    }
    addEventListener('resize', function () { size(); if (reduce || !active) trace(tCur); });
    function thump(clientX, clientY) {
      if (heroArtery) {
        if (clientX == null) { var c = $('#artery').getBoundingClientRect(); clientX = c.left + c.width * 0.72; clientY = c.top + c.height * 0.42; }
        heroArtery.beat(clientX, clientY);
      }
      beat();
      if (bpmEl) { bpmEl.textContent = String(74 + Math.floor(Math.random() * 7)); clearTimeout(wrap._bpmT); wrap._bpmT = setTimeout(function () { bpmEl.textContent = String(BPM); }, 1100); }
      if (rhythmEl) { rhythmEl.textContent = 'Triggered beat'; clearTimeout(wrap._rhyT); wrap._rhyT = setTimeout(function () { rhythmEl.textContent = 'Sinus rhythm'; }, 1500); }
    }
    wrap.addEventListener('click', function (e) { thump(e.clientX != null ? e.clientX : null, e.clientY != null ? e.clientY : null); });
    wrap.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); thump(); } });

    // skin rotation
    var skins = ['Material 3', 'Liquid Glass', 'Fluent', 'Monochrome', 'Brutalist'], skinIdx = 0;
    if (!reduce && skinEl) {
      setInterval(function () {
        if (document.hidden || !active) return;
        skinIdx = (skinIdx + 1) % skins.length;
        skinEl.classList.add('is-flip');
        setTimeout(function () {
          skinEl.textContent = skins[skinIdx];
          pips.forEach(function (p, i) { p.classList.toggle('is-on', i === skinIdx); });
          skinEl.classList.remove('is-flip');
        }, 260);
      }, 3400);
      pips.forEach(function (p, i) { p.classList.toggle('is-on', i === skinIdx); });
    }
  })();

  /* ------------------------------------------------- live contrast matrix */
  (function matrix() {
    var host = $('#matrix'); if (!host) return;
    var DIRS = [
      { id: 'material3', name: 'Material 3', note: 'tonal · pill · 16' },
      { id: 'glass', name: 'Liquid Glass', note: 'frost · hairline · 22' },
      { id: 'fluent', name: 'Fluent', note: 'neutral · azure · 8' },
      { id: 'monochrome', name: 'Monochrome', note: 'hairline · ink · 9' },
      { id: 'brutalist', name: 'Brutalist', note: 'hard ink · acid · 0' }
    ];
    function parseColor(str) {
      str = (str || '').trim();
      var m;
      if ((m = /^#([0-9a-f]{3})$/i.exec(str))) return [parseInt(m[1][0] + m[1][0], 16), parseInt(m[1][1] + m[1][1], 16), parseInt(m[1][2] + m[1][2], 16), 1];
      if ((m = /^#([0-9a-f]{6})$/i.exec(str))) return [parseInt(m[1].slice(0, 2), 16), parseInt(m[1].slice(2, 4), 16), parseInt(m[1].slice(4, 6), 16), 1];
      if ((m = /^rgba?\(([^)]+)\)$/i.exec(str))) {
        var p = m[1].split(/[,\s/]+/).filter(Boolean).map(parseFloat);
        return [p[0] || 0, p[1] || 0, p[2] || 0, p.length > 3 ? p[3] : 1];
      }
      return [0, 0, 0, 1];
    }
    function blend(fg, bg) {
      var a = fg[3];
      return [fg[0] * a + bg[0] * (1 - a), fg[1] * a + bg[1] * (1 - a), fg[2] * a + bg[2] * (1 - a), 1];
    }
    function hex(c) { return '#' + c.slice(0, 3).map(function (v) { return Math.round(v).toString(16).padStart(2, '0'); }).join(''); }
    function lum(c) {
      var a = c.slice(0, 3).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
      return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
    }
    function ratio(a, b) { var l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); }
    var probe = document.createElement('div');
    probe.setAttribute('aria-hidden', 'true');
    probe.style.cssText = 'position:absolute;left:-9999px;top:0;width:1px;height:1px;visibility:hidden;pointer-events:none';
    document.body.appendChild(probe);
    function readTokens(ds, mode) {
      probe.className = 'ds-scope'; probe.setAttribute('data-ds', ds); probe.setAttribute('data-mode', mode);
      var cs = getComputedStyle(probe), g = function (n) { return cs.getPropertyValue(n).trim(); };
      var bg = parseColor(g('--ds-bg')), rawSurf = parseColor(g('--ds-surface'));
      bg[3] = 1;
      var surf = rawSurf[3] < 1 ? blend(rawSurf, bg) : rawSurf;
      var text = parseColor(g('--ds-text')); text[3] = 1;
      var accent = parseColor(g('--ds-accent'));
      return { bg: bg, surf: surf, text: text, accent: accent, r: g('--ds-r2') || '0px', ratio: ratio(text, surf) };
    }
    var rows = DIRS.map(function (d) {
      var dark = readTokens(d.id, 'dark'), light = readTokens(d.id, 'light');
      function cell(t, mode) {
        var cr = t.ratio.toFixed(1), grade = t.ratio >= 7 ? ['AAA', 'is-aaa'] : t.ratio >= 4.5 ? ['AA', 'is-aa'] : ['FAIL', 'is-fail'];
        return '<div class="mx-cell" data-mode="' + mode + '">' +
          '<span class="mx-swatch" style="--mx-bg:' + hex(t.surf) + ';--mx-fg:' + hex(t.text) + ';--mx-accent:' + hex(t.accent) + ';--mx-r:' + t.r + '">Aa</span>' +
          '<span class="mx-val"><strong>' + cr + ' : 1</strong><small><i class="grade ' + grade[1] + '">' + grade[0] + '</i> text on surface</small></span></div>';
      }
      return '<div class="mx-row"><div class="mx-name"><b>' + d.name + '</b><small>' + d.note + '</small></div>' + cell(dark, 'Dark') + cell(light, 'Light') + '</div>';
    }).join('');
    host.innerHTML = '<div class="mx-head" aria-hidden="true"><span>Direction</span><span>Dark polarity</span><span>Light polarity</span></div>' + rows;
    probe.remove();
  })();
})();
