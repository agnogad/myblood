/* MyBlood — Artery
 * A small, dependency-free WebGL silk/ink flow field.
 * Renders one fragment shader per canvas, pauses off-screen, honours reduced motion,
 * and degrades to a static CSS gradient if WebGL is unavailable.
 */
(function () {
  'use strict';

  var VERT = [
    'attribute vec2 a;',
    'void main(){ gl_Position = vec4(a, 0.0, 1.0); }'
  ].join('\n');

  var FRAG = [
    'precision highp float;',
    'uniform vec2 u_res; uniform float u_time; uniform vec2 u_mouse;',
    'uniform float u_pulse; uniform vec2 u_pulsePos; uniform float u_focus; uniform float u_intensity; uniform float u_seed;',
    'float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }',
    'float noise(vec2 p){',
    '  vec2 i = floor(p); vec2 f = fract(p);',
    '  vec2 u = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);',
    '}',
    'float fbm(vec2 p){',
    '  float v = 0.0; float a = 0.5; mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);',
    '  for (int i = 0; i < 5; i++) { v += a * noise(p); p = rot * p * 2.02 + 11.7; a *= 0.5; }',
    '  return v;',
    '}',
    'void main(){',
    '  vec2 uv = gl_FragCoord.xy / u_res;',
    '  vec2 p = (gl_FragCoord.xy - 0.5 * u_res) / max(u_res.y, 1.0);',
    '  float t = u_time * 0.052 + u_seed;',
    '  vec2 m = u_mouse * 0.34;',
    '  vec2 q = vec2(fbm(p * 1.45 + vec2(0.0, t * 1.25) + m), fbm(p * 1.45 + vec2(5.2, 1.3) - vec2(t * 0.95, t * 0.2) + m.yx));',
    '  vec2 r = vec2(fbm(p * 1.45 + 2.15 * q + vec2(1.7, 9.2) + vec2(t * 0.5, t * 0.75)), fbm(p * 1.45 + 2.15 * q + vec2(8.3, 2.8) - vec2(t * 0.62, t * 0.31)));',
    '  float f = fbm(p * 1.35 + 2.35 * r + vec2(t * 0.35, 0.0));',
    '  // silky striations running through the flow',
    '  float silk = sin((f * 9.5 + r.x * 5.5 - r.y * 2.2 + t * 2.6) * 3.14159265);',
    '  float body = f * 0.72 + silk * 0.10 + q.y * 0.22;',
    '  // frame the light: brighter toward u_focus (0 = left, 1 = right)',
    '  vec2 fp = vec2(mix(-0.85, 0.62, u_focus), 0.12);',
    '  float d = length((p - fp) * vec2(0.72, 1.05));',
    '  float rim = exp(-d * 1.55);',
    '  // pulse ripple: a soft ring that blooms and decays',
    '  vec2 pp = (u_pulsePos - 0.5 * u_res) / max(u_res.y, 1.0);',
    '  float pd = length(p - pp);',
    '  float ring = exp(-pow((pd - (1.0 - u_pulse) * 0.9) * 7.0, 2.0)) * u_pulse;',
    '  float bloom = exp(-pd * 2.4) * u_pulse;',
    '  float light = clamp(pow(body, 1.65) * 2.35 * (0.34 + 0.95 * rim) + ring * 0.55 + bloom * 0.42, 0.0, 2.2);',
    '  light *= u_intensity;',
    '  vec3 ink = vec3(0.027, 0.008, 0.012);',
    '  vec3 wine = vec3(0.168, 0.022, 0.038);',
    '  vec3 crimson = vec3(0.525, 0.055, 0.118);',
    '  vec3 arterial = vec3(0.875, 0.128, 0.215);',
    '  vec3 flare = vec3(1.0, 0.455, 0.365);',
    '  vec3 bone = vec3(1.0, 0.875, 0.80);',
    '  vec3 col = ink;',
    '  col = mix(col, wine, smoothstep(0.10, 0.42, light));',
    '  col = mix(col, crimson, smoothstep(0.36, 0.72, light));',
    '  col = mix(col, arterial, smoothstep(0.62, 0.98, light));',
    '  col = mix(col, flare, smoothstep(0.90, 1.28, light));',
    '  col = mix(col, bone, smoothstep(1.22, 1.72, light) * 0.78);',
    '  // thin caustic highlight lines inside the liquid',
    '  float vein = pow(max(silk, 0.0), 14.0) * smoothstep(0.18, 0.62, light);',
    '  col += vec3(1.0, 0.62, 0.52) * vein * 0.44;',
    '  // vignette + left copy legibility',
    '  float vig = smoothstep(1.25, 0.25, length(p * vec2(0.78, 1.0)));',
    '  col *= 0.58 + 0.42 * vig;',
    '  col *= mix(0.66, 1.0, smoothstep(-0.1, 0.62, uv.x));',
    '  // fine grain to keep gradients from banding',
    '  float g = hash(gl_FragCoord.xy + fract(u_time) * 17.0) - 0.5;',
    '  col += g * 0.022;',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n');

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function Artery(canvas, opts) {
    opts = opts || {};
    this.canvas = canvas;
    this.opts = Object.assign({ focus: 0.62, intensity: 1.0, seed: 0, fps: 40, cursor: 0.6 }, opts);
    this.mouse = [0, 0];
    this.target = [0, 0];
    this.pulse = 0;
    this.pulsePos = [0.72, 0.5];
    this.time = 4.0 + this.opts.seed * 13.0;
    this.visible = true;
    this.running = false;
    this.last = 0;
    this.acc = 0;
    this._init();
  }

  Artery.prototype._init = function () {
    var c = this.canvas;
    var gl = null;
    try {
      gl = c.getContext('webgl', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' }) ||
           c.getContext('experimental-webgl', { antialias: false, alpha: false });
    } catch (e) { gl = null; }
    if (!gl) { c.classList.add('no-gl'); return; }
    this.gl = gl;
    var compile = function (type, src) {
      var sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(sh)); return null; }
      return sh;
    };
    var vs = compile(gl.VERTEX_SHADER, VERT);
    var fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) { c.classList.add('no-gl'); this.gl = null; return; }
    var prog = gl.createProgram();
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { c.classList.add('no-gl'); this.gl = null; return; }
    this.prog = prog;
    gl.useProgram(prog);
    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, 'a');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    this.u = {};
    var names = ['u_res', 'u_time', 'u_mouse', 'u_pulse', 'u_pulsePos', 'u_focus', 'u_intensity', 'u_seed'];
    for (var i = 0; i < names.length; i++) this.u[names[i]] = gl.getUniformLocation(prog, names[i]);

    var self = this;
    this._resize = function () { self.resize(); self.draw(true); };
    window.addEventListener('resize', this._resize, { passive: true });
    if ('ResizeObserver' in window) {
      this._ro = new ResizeObserver(function () { self.resize(); self.draw(true); });
      this._ro.observe(c);
    }
    this.resize();
  };

  Artery.prototype.resize = function () {
    if (!this.gl) return;
    var c = this.canvas;
    var dpr = Math.min(window.devicePixelRatio || 1, this.opts.dpr || 1.5);
    var w = Math.max(1, Math.round(c.clientWidth * dpr));
    var h = Math.max(1, Math.round(c.clientHeight * dpr));
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    this.gl.viewport(0, 0, w, h);
  };

  Artery.prototype.pointer = function (clientX, clientY) {
    var r = this.canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    this.target[0] = ((clientX - r.left) / r.width - 0.5) * 2;
    this.target[1] = -((clientY - r.top) / r.height - 0.5) * 2;
  };

  Artery.prototype.beat = function (clientX, clientY) {
    var c = this.canvas;
    var r = c.getBoundingClientRect();
    var x = clientX != null ? (clientX - r.left) : r.width * 0.7;
    var y = clientY != null ? (clientY - r.top) : r.height * 0.5;
    var dpr = c.width / Math.max(r.width, 1);
    this.pulsePos[0] = x * dpr;
    this.pulsePos[1] = c.height - y * dpr;
    this.pulse = 1;
    this.draw(true);
  };

  Artery.prototype.draw = function (force) {
    var gl = this.gl;
    if (!gl) return;
    var w = this.canvas.width, h = this.canvas.height;
    gl.useProgram(this.prog);
    gl.uniform2f(this.u.u_res, w, h);
    gl.uniform1f(this.u.u_time, this.time);
    gl.uniform2f(this.u.u_mouse, this.mouse[0], this.mouse[1]);
    gl.uniform1f(this.u.u_pulse, this.pulse);
    gl.uniform2f(this.u.u_pulsePos, this.pulsePos[0], this.pulsePos[1]);
    gl.uniform1f(this.u.u_focus, this.opts.focus);
    gl.uniform1f(this.u.u_intensity, this.opts.intensity);
    gl.uniform1f(this.u.u_seed, this.opts.seed);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  Artery.prototype.start = function () {
    if (!this.gl || this.running) return;
    if (reduced) { this.resize(); this.draw(); return; }
    var self = this;
    this.running = true;
    this.last = performance.now();
    var frame = function (now) {
      if (!self.running) return;
      var dt = Math.min(0.1, (now - self.last) / 1000);
      self.last = now;
      // gentle spring toward pointer + decay pulse
      self.mouse[0] += (self.target[0] * self.opts.cursor - self.mouse[0]) * Math.min(1, dt * 2.2);
      self.mouse[1] += (self.target[1] * self.opts.cursor - self.mouse[1]) * Math.min(1, dt * 2.2);
      if (self.pulse > 0) self.pulse = Math.max(0, self.pulse - dt * 1.15);
      self.acc += dt;
      var step = 1 / self.opts.fps;
      if (self.acc >= step) {
        self.time += self.acc;
        self.acc = 0;
        if (self.visible) self.draw();
      }
      self._raf = requestAnimationFrame(frame);
    };
    this._raf = requestAnimationFrame(frame);
  };

  Artery.prototype.stop = function () {
    this.running = false;
    if (this._raf) cancelAnimationFrame(this._raf);
  };

  Artery.prototype.setVisible = function (v) {
    this.visible = v;
    if (v && !this.running) this.start();
    if (!v) this.stop();
  };

  window.MyBloodArtery = Artery;
})();
