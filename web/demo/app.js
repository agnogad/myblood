/* ==========================================================================
   MyBlood Live Lab — WebGPU (WGSL) fluid + Canvas 2D pixel fallback
   Four Material 3 tonal schemes · pointer stirring · pulse wave · tokens sheet
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reduce = !!(reduceQuery && reduceQuery.matches);
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var sstep = function (a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  /* ---------------------------------------------------------------- themes */
  var THEMES = [
    {
      id: 'crimson', name: 'Crimson', mode: 'dark',
      tokens: { bg: '#140c0d', surface: '#221718', high: '#2d2122', primary: '#ffb3b8', onPrimary: '#680018', container: '#920025', onContainer: '#ffdadc', text: '#f0dedf', muted: '#d7c1c2', outline: '#524344' },
      shader: { bg: [0.030, 0.010, 0.013], c1: [0.230, 0.030, 0.062], c2: [0.560, 0.000, 0.140], c3: [1.000, 0.360, 0.430] }
    },
    {
      id: 'venous', name: 'Venous', mode: 'dark',
      tokens: { bg: '#130d12', surface: '#20181f', high: '#2b222a', primary: '#f8b1ce', onPrimary: '#5a0a32', container: '#7b214a', onContainer: '#ffd8e7', text: '#ece0e7', muted: '#d4c2cb', outline: '#50434b' },
      shader: { bg: [0.032, 0.016, 0.040], c1: [0.160, 0.035, 0.150], c2: [0.470, 0.120, 0.290], c3: [0.970, 0.680, 0.800] }
    },
    {
      id: 'plasma', name: 'Plasma', mode: 'dark',
      tokens: { bg: '#150e0b', surface: '#231915', high: '#2e231e', primary: '#ffb49a', onPrimary: '#5f1600', container: '#852509', onContainer: '#ffdacd', text: '#f1dfd9', muted: '#d8c2b9', outline: '#57453d' },
      shader: { bg: [0.036, 0.018, 0.012], c1: [0.200, 0.048, 0.020], c2: [0.520, 0.140, 0.034], c3: [1.000, 0.670, 0.560] }
    },
    {
      id: 'rose', name: 'Rose', mode: 'light',
      tokens: { bg: '#fff8f7', surface: '#fceaea', high: '#f6e4e4', primary: '#b31d3a', onPrimary: '#ffffff', container: '#ffdadc', onContainer: '#3e0016', text: '#23191a', muted: '#524344', outline: '#d7c1c2' },
      shader: { bg: [0.975, 0.925, 0.915], c1: [0.990, 0.790, 0.810], c2: [0.880, 0.400, 0.480], c3: [0.600, 0.070, 0.170] }
    }
  ];
  var ROLES = [
    ['Primary', 'primary'], ['On primary', 'onPrimary'], ['Primary container', 'container'],
    ['On container', 'onContainer'], ['Surface', 'surface'], ['Surface high', 'high'],
    ['On surface', 'text'], ['Muted text', 'muted'], ['Outline', 'outline'], ['Background', 'bg']
  ];

  var TH = THEMES[0];
  var state = { theme: 0, paused: reduce, time: 1.8, pulse: 0 };
  var pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, energy: 0, target: 0 };

  /* ---------------------------------------------------------------- dom */
  var canvas = $('#lab-canvas');
  var metaTheme = $('meta[name="theme-color"]');
  var themeBtns = $$('.sw[data-pick]');
  var btnPulse = $('#btn-pulse'), btnPause = $('#btn-pause'), btnTokens = $('#btn-tokens');
  var hudFps = $('#hud-fps'), hudMs = $('#hud-ms'), hudRes = $('#hud-res'), hudPulse = $('#hud-pulse'), hudTheme = $('#hud-theme'), hudMode = $('#hud-mode');
  var fpsChip = $('#fps-chip-v'), backendChip = $('#backend-chip'), backendName = $('#backend-name');
  var sheet = $('#lab-sheet'), sheetRoles = $('#sheet-roles'), sheetTitle = $('#sheet-title'), sheetClose = $('#sheet-close');
  var toastEl = $('#lab-toast'), bootEl = $('#lab-boot');
  var sheetOpen = false, toastT = 0;

  /* ---------------------------------------------------------------- toast */
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2100);
  }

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

  /* ---------------------------------------------------------------- theme */
  function kebab(k) { return k.replace(/[A-Z]/g, function (m) { return '-' + m.toLowerCase(); }); }

  function buildRoles() {
    if (!sheetRoles) return;
    var t = TH.tokens;
    sheetRoles.innerHTML = ROLES.map(function (r) {
      var hex = t[r[1]].toUpperCase();
      return '<li><button type="button" class="sheet-role" data-hex="' + hex + '" data-role="' + r[0] + '">' +
        '<i style="--c:' + hex + '" aria-hidden="true"></i><b>' + r[0] + '</b><code>' + hex + '</code>' +
        '<small aria-hidden="true"><svg class="ic-copy"><use href="#i-copy"/></svg><svg class="ic-check"><use href="#i-check"/></svg></small></button></li>';
    }).join('');
  }
  if (sheetRoles) {
    sheetRoles.addEventListener('click', function (e) {
      var b = e.target.closest('.sheet-role'); if (!b) return;
      var hex = b.getAttribute('data-hex'), role = b.getAttribute('data-role');
      copyText(hex).then(function () {
        b.classList.add('is-copied');
        toast('Copied ' + hex + ' — ' + role.toLowerCase());
        clearTimeout(b._ct);
        b._ct = setTimeout(function () { b.classList.remove('is-copied'); }, 1400);
      }).catch(function () { toast('Clipboard blocked — hex is ' + hex); });
    });
  }

  function applyTheme(i, announce) {
    state.theme = (i + THEMES.length) % THEMES.length;
    TH = THEMES[state.theme];
    root.setAttribute('data-theme', TH.id);
    root.setAttribute('data-mode', TH.mode);
    var style = root.style, k;
    for (k in TH.tokens) if (Object.prototype.hasOwnProperty.call(TH.tokens, k)) style.setProperty('--' + kebab(k), TH.tokens[k]);
    if (metaTheme) metaTheme.setAttribute('content', TH.tokens.bg);
    themeBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-pick') === TH.id)); });
    if (hudTheme) hudTheme.textContent = TH.name;
    if (hudMode) hudMode.textContent = TH.mode;
    if (sheetTitle) sheetTitle.textContent = TH.name + ' · ' + (TH.mode === 'dark' ? 'Dark' : 'Light');
    if (canvas) canvas.setAttribute('aria-label', 'Live fluid artwork in the ' + TH.name + ' colour scheme (' + TH.mode + '): domain-warped currents that respond to the pointer and to pulses. Decorative — all controls are available as buttons and keyboard shortcuts.');
    buildRoles();
    try { history.replaceState(null, '', '#' + TH.id); } catch (err) { /* file:// */ }
    if (!running) drawStatic();
    if (announce) toast(TH.name + ' scheme · ' + TH.mode + ' polarity');
  }

  /* ---------------------------------------------------------------- sheet */
  function setSheet(open, restoreFocus) {
    if (!sheet) return;
    sheetOpen = open;
    sheet.hidden = !open;
    if (btnTokens) btnTokens.setAttribute('aria-expanded', String(open));
    if (open) {
      setTimeout(function () { if (sheetClose) sheetClose.focus(); }, 30);
    } else if (restoreFocus && btnTokens) btnTokens.focus();
  }

  /* ---------------------------------------------------------------- pointer */
  function setPointer(clientX, clientY, hard) {
    var x = clamp(clientX / Math.max(1, window.innerWidth), 0, 1);
    var y = clamp(clientY / Math.max(1, window.innerHeight), 0, 1);
    pointer.tx = x; pointer.ty = y; pointer.target = 1;
    if (hard) { pointer.x = x; pointer.y = y; pointer.energy = 1; }
  }
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    setPointer(e.clientX, e.clientY, false);
  }, { passive: true });

  function triggerPulse(clientX, clientY) {
    if (reduce) { toast('Reduced motion is on — showing a still frame'); return; }
    state.pulse = 1;
    if (clientX != null) setPointer(clientX, clientY, true);
    if (hudPulse) hudPulse.style.width = '100%';
    if (state.paused) drawStatic();
  }
  if (canvas) {
    canvas.addEventListener('pointerdown', function (e) {
      if (e.button != null && e.button !== 0) return;
      triggerPulse(e.clientX, e.clientY);
    });
  }

  /* ---------------------------------------------------------------- pause */
  function setPaused(p, announce) {
    if (reduce) return;
    state.paused = p;
    if (btnPause) {
      btnPause.setAttribute('aria-pressed', String(p));
      btnPause.setAttribute('aria-label', p ? 'Resume the animation' : 'Pause the animation');
      btnPause.title = p ? 'Resume (P)' : 'Pause (P)';
    }
    if (p) { stopLoop(); drawStatic(); } else { lastPaint = 0; startLoop(); }
    updateHud(true, true);
    if (announce) toast(p ? 'Paused — frame held' : 'Resumed');
  }
  if (btnPulse) btnPulse.addEventListener('click', function () { triggerPulse(); });
  if (btnPause) btnPause.addEventListener('click', function () { setPaused(!state.paused, true); });
  if (btnTokens) btnTokens.addEventListener('click', function () { setSheet(!sheetOpen, false); });
  if (sheetClose) sheetClose.addEventListener('click', function () { setSheet(false, true); });
  themeBtns.forEach(function (b) {
    b.addEventListener('click', function () { applyTheme(THEMES.findIndex(function (t) { return t.id === b.getAttribute('data-pick'); }), true); });
  });

  document.addEventListener('pointerdown', function (e) {
    if (!sheetOpen) return;
    if (sheet.contains(e.target) || (btnTokens && btnTokens.contains(e.target))) return;
    setSheet(false, false);
  });

  document.addEventListener('keydown', function (e) {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    var tag = (e.target && e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if (e.key === 'Escape') { if (sheetOpen) { e.preventDefault(); setSheet(false, true); } return; }
    var onControl = e.target && e.target.closest ? e.target.closest('button, a') : null;
    if (e.code === 'Space' || e.key === ' ') {
      if (onControl) return;
      e.preventDefault(); triggerPulse(); return;
    }
    var k = (e.key || '').toLowerCase();
    if (k === 'p') { e.preventDefault(); setPaused(!state.paused, true); }
    else if (k === 't') { e.preventDefault(); applyTheme(state.theme + 1, true); }
    else if (k === 'i') { e.preventDefault(); if (!sheetOpen) setSheet(true, false); else setSheet(false, true); }
    else if (e.key >= '1' && e.key <= '4') { e.preventDefault(); applyTheme(parseInt(e.key, 10) - 1, true); }
  });

  /* ==========================================================================
     RENDERER
     ========================================================================== */
  var WGSL = [
    'struct U {',
    '  time: f32, w: f32, h: f32, pulse: f32,',
    '  ptr: vec2<f32>, pulse_ptr: f32, speed: f32,',
    '  bg: vec4<f32>, c1: vec4<f32>, c2: vec4<f32>, c3: vec4<f32>,',
    '};',
    '@group(0) @binding(0) var<uniform> u: U;',
    'fn hash21(p: vec2<f32>) -> f32 {',
    '  return fract(sin(dot(p, vec2<f32>(127.1, 311.7))) * 43758.5453123);',
    '}',
    'fn vnoise(p: vec2<f32>) -> f32 {',
    '  let i = floor(p);',
    '  let f = fract(p);',
    '  let w = f * f * (3.0 - 2.0 * f);',
    '  let a = hash21(i);',
    '  let b = hash21(i + vec2<f32>(1.0, 0.0));',
    '  let c = hash21(i + vec2<f32>(0.0, 1.0));',
    '  let d = hash21(i + vec2<f32>(1.0, 1.0));',
    '  return mix(mix(a, b, w.x), mix(c, d, w.x), w.y);',
    '}',
    'fn fbm(p0: vec2<f32>) -> f32 {',
    '  var p = p0;',
    '  var amp = 0.5;',
    '  var sum = 0.0;',
    '  for (var i = 0; i < 5; i = i + 1) {',
    '    sum = sum + amp * vnoise(p);',
    '    p = p * vec2<f32>(2.03, 2.03) + vec2<f32>(17.3, 9.1);',
    '    amp = amp * 0.5;',
    '  }',
    '  return sum;',
    '}',
    '@vertex',
    'fn vs_main(@builtin(vertex_index) vi: u32) -> @builtin(position) vec4<f32> {',
    '  var pos = array<vec2<f32>, 3>(vec2<f32>(-1.0, -3.0), vec2<f32>(3.0, 1.0), vec2<f32>(-1.0, 1.0));',
    '  return vec4<f32>(pos[vi], 0.0, 1.0);',
    '}',
    '@fragment',
    'fn fs_main(@builtin(position) frag: vec4<f32>) -> @location(0) vec4<f32> {',
    '  let uv = frag.xy / vec2<f32>(max(u.w, 1.0), max(u.h, 1.0));',
    '  let aspect = u.w / max(u.h, 1.0);',
    '  let p = (uv - vec2<f32>(0.5, 0.5)) * vec2<f32>(aspect, 1.0);',
    '  let t = u.time * 0.11;',
    '  let pp = (u.ptr - vec2<f32>(0.5, 0.5)) * vec2<f32>(aspect, 1.0);',
    '  let dp = p - pp;',
    '  let pm = u.pulse_ptr * exp(-dot(dp, dp) * 7.0);',
    '  let flow = p + dp * pm * 0.55;',
    '  let q = vec2<f32>(',
    '    fbm(flow * 1.5 + vec2<f32>(0.0, t)),',
    '    fbm(flow * 1.5 + vec2<f32>(5.2 - t, 1.3))',
    '  );',
    '  let r = vec2<f32>(',
    '    fbm(flow * 2.1 + 2.2 * q + vec2<f32>(1.7 + t * 0.8, 9.2)),',
    '    fbm(flow * 2.1 + 2.2 * q + vec2<f32>(8.3, 2.8 - t * 0.6))',
    '  );',
    '  let f = fbm(flow * 1.3 + 1.9 * r);',
    '  let ridge = 1.0 - smoothstep(0.0, 0.085, abs(f - 0.52));',
    '  let ridge2 = 1.0 - smoothstep(0.0, 0.05, abs(r.x - 0.5));',
    '  let d = length(p);',
    '  let waveR = (1.0 - u.pulse) * 1.05;',
    '  let wd = (d - waveR) * 7.0;',
    '  let glow = pm * 0.9 + exp(-wd * wd) * u.pulse;',
    '  var col = mix(u.bg.rgb, u.c1.rgb, smoothstep(0.18, 0.72, f));',
    '  col = mix(col, u.c2.rgb, smoothstep(0.42, 0.9, f + 0.35 * (r.x - 0.45)) * 0.85);',
    '  col = mix(col, u.c3.rgb, clamp(ridge * 0.85 + ridge2 * 0.35, 0.0, 1.0) * 0.72);',
    '  col = mix(col, u.c3.rgb, clamp(glow * 0.55, 0.0, 1.0));',
    '  let vig = 1.0 - smoothstep(0.35, 1.05, d * 1.15);',
    '  col = mix(u.bg.rgb * 0.8, col, 0.35 + 0.65 * vig);',
    '  let n = hash21(frag.xy * 0.7 + vec2<f32>(floor(u.time * 3.1), 1.7));',
    '  col = col + vec3<f32>((n - 0.5) * 0.022);',
    '  return vec4<f32>(col, 1.0);',
    '}'
  ].join('\n');

  var backend = null;         // 'gpu' | '2d'
  var gpu = null;
  var ctx2d = null, low = null, lctx = null, lowImg = null, lowW = 0, lowH = 0;
  var qWidth = 144;           // adaptive pixel-fallback width
  var running = false, raf = 0, lastTs = 0, resizeRaf = 0;

  async function initGPU() {
    if (!navigator.gpu) return null;
    var adapter = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' });
    if (!adapter) return null;
    var device = await adapter.requestDevice();
    var module = device.createShaderModule({ code: WGSL });
    if (module.getCompilationInfo) {
      try {
        var info = await module.getCompilationInfo();
        if (info && info.messages && info.messages.some(function (m) { return m.type === 'error'; })) return null;
      } catch (err) { /* older impls */ }
    }
    device.pushErrorScope('validation');
    var pipeline = device.createRenderPipeline({
      layout: 'auto',
      vertex: { module: module, entryPoint: 'vs_main' },
      fragment: { module: module, entryPoint: 'fs_main', targets: [{ format: navigator.gpu.getPreferredCanvasFormat() }] },
      primitive: { topology: 'triangle-list' }
    });
    var uniformBuf = device.createBuffer({ size: 96, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
    var bindGroup = device.createBindGroup({ layout: pipeline.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer: uniformBuf } }] });
    var err = await device.popErrorScope();
    if (err) return null;
    var context = canvas.getContext('webgpu');
    if (!context) return null;
    var format = navigator.gpu.getPreferredCanvasFormat();
    context.configure({ device: device, format: format, alphaMode: 'opaque' });
    return { device: device, ctx: context, format: format, pipeline: pipeline, uniformBuf: uniformBuf, bindGroup: bindGroup, data: new Float32Array(24) };
  }

  function setup2D() {
    ctx2d = canvas.getContext('2d');
    low = low || document.createElement('canvas');
    setup2DBuffer();
  }
  function setup2DBuffer() {
    var aspect = Math.max(0.3, window.innerWidth / Math.max(1, window.innerHeight));
    lowW = Math.max(48, Math.round(qWidth));
    lowH = Math.max(36, Math.round(lowW / aspect));
    low.width = lowW; low.height = lowH;
    lctx = low.getContext('2d');
    lowImg = lctx.createImageData(lowW, lowH);
    if (ctx2d) { ctx2d.imageSmoothingEnabled = true; ctx2d.imageSmoothingQuality = 'high'; }
  }

  function resizeCanvas() {
    var cw = Math.max(1, window.innerWidth), ch = Math.max(1, window.innerHeight);
    if (backend === 'gpu' && gpu) {
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
      gpu.ctx.configure({ device: gpu.device, format: gpu.format, alphaMode: 'opaque' });
    } else if (backend === '2d') {
      canvas.width = cw; canvas.height = ch;
      setup2DBuffer();
    }
    if (!running && backend) draw();
    updateHud(true, true);
  }

  function drawGPU() {
    var W = canvas.width, H = canvas.height, sh = TH.shader, d = gpu.data;
    if (!W || !H) return;
    d[0] = state.time; d[1] = W; d[2] = H; d[3] = state.pulse;
    d[4] = pointer.x; d[5] = pointer.y; d[6] = pointer.energy; d[7] = 1;
    for (var i = 0; i < 3; i++) { d[8 + i] = sh.bg[i]; d[12 + i] = sh.c1[i]; d[16 + i] = sh.c2[i]; d[20 + i] = sh.c3[i]; }
    d[11] = 1; d[15] = 1; d[19] = 1; d[23] = 1;
    gpu.device.queue.writeBuffer(gpu.uniformBuf, 0, d);
    var enc = gpu.device.createCommandEncoder();
    var pass = enc.beginRenderPass({
      colorAttachments: [{
        view: gpu.ctx.getCurrentTexture().createView(), loadOp: 'clear', storeOp: 'store',
        clearValue: { r: sh.bg[0], g: sh.bg[1], b: sh.bg[2], a: 1 }
      }]
    });
    pass.setPipeline(gpu.pipeline); pass.setBindGroup(0, gpu.bindGroup); pass.draw(3); pass.end();
    gpu.device.queue.submit([enc.finish()]);
  }

  /* ---- Canvas 2D fallback: the same domain-warped field at low resolution ---- */
  function hash2(ix, iy, seed) {
    var h = Math.imul(ix | 0, 374761393) + Math.imul(iy | 0, 668265263) + seed;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vnoise(x, y, seed) {
    var ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    var ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    var a = hash2(ix, iy, seed), b = hash2(ix + 1, iy, seed), c = hash2(ix, iy + 1, seed), d = hash2(ix + 1, iy + 1, seed);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }
  function fbm2(x, y, seed) {
    var s = 0, a = 0.5;
    for (var i = 0; i < 4; i++) { s += a * vnoise(x, y, seed + i * 17); x = x * 2.03 + 17.3; y = y * 2.03 + 9.1; a *= 0.5; }
    return s;
  }
  function draw2D() {
    if (!ctx2d || !lowImg) return;
    var data = lowImg.data, W = lowW, H = lowH, o = 0, i, j;
    var t = state.time * 0.11, pulse = state.pulse, aspect = W / H;
    var sh = TH.shader;
    var bgR = sh.bg[0], bgG = sh.bg[1], bgB = sh.bg[2];
    var c1 = sh.c1, c2 = sh.c2, c3 = sh.c3;
    var ppx = (pointer.x - 0.5) * aspect, ppy = pointer.y - 0.5, pe = pointer.energy;
    var waveR = (1 - pulse) * 1.05;
    var grainSeed = (state.time * 31) | 0;
    for (j = 0; j < H; j++) {
      var ya = (j + 0.5) / H - 0.5;
      for (i = 0; i < W; i++) {
        var xa = ((i + 0.5) / W - 0.5) * aspect;
        var dpx = xa - ppx, dpy = ya - ppy;
        var pm = pe * Math.exp(-(dpx * dpx + dpy * dpy) * 7);
        var fx = xa + dpx * pm * 0.55, fy = ya + dpy * pm * 0.55;
        var q0 = fbm2(fx * 1.5, fy * 1.5 + t, 11);
        var q1 = fbm2(fx * 1.5 + 5.2 - t, fy * 1.5 + 1.3, 23);
        var r0 = fbm2(fx * 2.1 + 2.2 * q0 + 1.7 + t * 0.8, fy * 2.1 + 2.2 * q1 + 9.2, 37);
        var r1 = fbm2(fx * 2.1 + 2.2 * q0 + 8.3, fy * 2.1 + 2.2 * q1 + 2.8 - t * 0.6, 51);
        var f = fbm2(fx * 1.3 + 1.9 * r0, fy * 1.3 + 1.9 * r1, 67);
        var ridge = 1 - sstep(0, 0.085, Math.abs(f - 0.52));
        var ridge2 = 1 - sstep(0, 0.05, Math.abs(r0 - 0.5));
        var d = Math.sqrt(xa * xa + ya * ya);
        var wd = (d - waveR) * 7;
        var glow = pm * 0.9 + Math.exp(-wd * wd) * pulse;
        var m = sstep(0.18, 0.72, f);
        var cr = bgR + (c1[0] - bgR) * m, cg = bgG + (c1[1] - bgG) * m, cb = bgB + (c1[2] - bgB) * m;
        m = sstep(0.42, 0.9, f + 0.35 * (r0 - 0.45)) * 0.85;
        cr += (c2[0] - cr) * m; cg += (c2[1] - cg) * m; cb += (c2[2] - cb) * m;
        m = clamp(ridge * 0.85 + ridge2 * 0.35, 0, 1) * 0.72;
        cr += (c3[0] - cr) * m; cg += (c3[1] - cg) * m; cb += (c3[2] - cb) * m;
        m = clamp(glow * 0.55, 0, 1);
        cr += (c3[0] - cr) * m; cg += (c3[1] - cg) * m; cb += (c3[2] - cb) * m;
        var vig = 1 - sstep(0.35, 1.05, d * 1.15);
        m = 0.35 + 0.65 * vig;
        cr = bgR * 0.8 + (cr - bgR * 0.8) * m;
        cg = bgG * 0.8 + (cg - bgG * 0.8) * m;
        cb = bgB * 0.8 + (cb - bgB * 0.8) * m;
        var n = (hash2(i * 3 + grainSeed, j * 3, 5) - 0.5) * 0.022;
        data[o] = clamp(cr + n, 0, 1) * 255;
        data[o + 1] = clamp(cg + n, 0, 1) * 255;
        data[o + 2] = clamp(cb + n, 0, 1) * 255;
        data[o + 3] = 255;
        o += 4;
      }
    }
    lctx.putImageData(lowImg, 0, 0);
    ctx2d.imageSmoothingEnabled = true;
    ctx2d.drawImage(low, 0, 0, canvas.width, canvas.height);
  }

  function draw() {
    if (backend === 'gpu' && gpu) drawGPU();
    else if (backend === '2d') draw2D();
  }
  function drawStatic() { if (backend) draw(); }

  /* ---------------------------------------------------------------- loop */
  var lastPaint = 0, paintEma = 16.7, lastHud = 0, booted = false;

  function tick(ts) {
    raf = 0;
    if (!running) return;
    if (!lastTs) lastTs = ts;
    var raw = ts - lastTs; lastTs = ts;
    var dt = clamp(raw / 1000, 0, 0.05);
    if (!state.paused) {
      state.time += dt;
      state.pulse = Math.max(0, state.pulse - dt * 0.85);
      pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 5);
      pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 5);
      pointer.energy += (pointer.target - pointer.energy) * Math.min(1, dt * 3.2);
      if (pointer.target > 0) pointer.target = Math.max(0, pointer.target - dt * 1.6);
    }
    // CPU fallback paints at up to ~30 fps; the GPU path paints every frame
    var skip = backend === '2d' && raw < 28;
    if (!skip) {
      draw();
      if (lastPaint && raw < 500) paintEma = paintEma * 0.86 + raw * 0.14;
      else paintEma = 33;
      lastPaint = ts;
    }
    updateHud(false, false);
    if (running) raf = requestAnimationFrame(tick);
  }

  function startLoop() {
    if (running || reduce || !backend) return;
    running = true; lastTs = 0; lastPaint = 0; booted = true;
    raf = requestAnimationFrame(tick);
  }
  function stopLoop() {
    running = false;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
  }

  function updateHud(force, pausedState) {
    var now = performance.now();
    if (!force && now - lastHud < 240) return;
    lastHud = now;
    var active = running && !state.paused;
    var fps = 1000 / Math.max(1, paintEma);
    if (hudFps) hudFps.textContent = active ? String(Math.round(fps)) : '—';
    if (hudMs) hudMs.textContent = active ? paintEma.toFixed(1) : '—';
    if (fpsChip) fpsChip.textContent = active ? String(Math.round(fps)) : '—';
    if (hudRes) hudRes.textContent = backend === '2d' ? (lowW + '×' + lowH) : (canvas.width + '×' + canvas.height);
    if (hudPulse) hudPulse.style.width = Math.round(clamp(state.pulse, 0, 1) * 100) + '%';
    // adaptive resolution for the CPU fallback
    if (backend === '2d' && running && !state.paused && paintEma > 40 && qWidth > 88) {
      qWidth = Math.max(88, qWidth - 24);
      setup2DBuffer(); paintEma = 26; draw();
    }
  }

  /* ---------------------------------------------------------------- boot */
  async function boot() {
    var hash = (location.hash || '').replace('#', '').toLowerCase();
    var startIdx = 0;
    for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === hash) startIdx = i;
    state.theme = startIdx; TH = THEMES[startIdx];

    if (reduce) {
      state.paused = true;
      state.time = 1.8;
      if (btnPause) {
        btnPause.disabled = true;
        btnPause.setAttribute('aria-pressed', 'true');
        btnPause.setAttribute('aria-label', 'Animation paused because reduced motion is enabled');
        btnPause.title = 'Reduced motion — animation paused';
      }
    }

    // Renderer: WebGPU first, Canvas 2D fallback when unavailable
    if (canvas) {
      try { gpu = await initGPU(); } catch (err) { gpu = null; }
      if (gpu) {
        backend = 'gpu';
        if (backendName) backendName.textContent = 'WebGPU';
        if (backendChip) { backendChip.classList.remove('is-fallback'); backendChip.title = 'Rendering the WGSL fragment shader on the GPU'; }
      } else {
        backend = '2d';
        setup2D();
        if (backendName) backendName.textContent = 'Canvas 2D';
        if (backendChip) { backendChip.classList.add('is-fallback'); backendChip.title = 'WebGPU unavailable — rendering a low-resolution pixel field on the CPU'; }
      }
    }

    // DPR-aware sizing (before first theme apply so drawStatic has a buffer)
    var cw = Math.max(1, window.innerWidth), ch = Math.max(1, window.innerHeight);
    if (backend === 'gpu' && gpu) {
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
      gpu.ctx.configure({ device: gpu.device, format: gpu.format, alphaMode: 'opaque' });
    } else if (backend === '2d') {
      canvas.width = cw; canvas.height = ch;
      setup2DBuffer();
    }

    applyTheme(startIdx, false);
    drawStatic();
    updateHud(true, true);

    // reveal
    requestAnimationFrame(function () {
      if (bootEl) {
        bootEl.classList.add('is-done');
        setTimeout(function () { if (bootEl && bootEl.parentNode) bootEl.parentNode.removeChild(bootEl); }, 900);
      }
    });

    if (reduce) {
      if (hintReduce()) { /* hint only */ }
    } else {
      startLoop();
    }
  }
  function hintReduce() { return true; }

  window.addEventListener('resize', function () {
    if (resizeRaf) return;
    resizeRaf = requestAnimationFrame(function () { resizeRaf = 0; resizeCanvas(); });
  });

  document.addEventListener('visibilitychange', function () {
    if (!running) return;
    if (document.hidden) { if (raf) { cancelAnimationFrame(raf); raf = 0; } lastTs = 0; lastPaint = 0; }
    else if (!raf) { lastTs = 0; lastPaint = 0; raf = requestAnimationFrame(tick); }
  });

  if (reduceQuery && reduceQuery.addEventListener) {
    reduceQuery.addEventListener('change', function (e) {
      reduce = e.matches;
      if (reduce) { state.paused = true; stopLoop(); drawStatic(); if (btnPause) { btnPause.disabled = true; btnPause.setAttribute('aria-pressed', 'true'); } toast('Reduced motion on — still frame'); }
      else { state.paused = false; if (btnPause) { btnPause.disabled = false; btnPause.setAttribute('aria-pressed', 'false'); btnPause.setAttribute('aria-label', 'Pause the animation'); } startLoop(); toast('Animation resumed'); }
      updateHud(true, true);
    });
  }

  boot();
})();
