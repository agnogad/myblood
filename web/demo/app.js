const THEMES = [
  { name: "Crimson Dark", bg: "#140c0d", surface: "#221718", high: "#2d2122", primary: "#ffb3b8", container: "#920025", onPrimary: "#680018", text: "#f0dedf", muted: "#d7c1c2", outline: "#524344", c0: [0.078, 0.047, 0.051], c1: [0.784, 0.063, 0.180], c2: [1.000, 0.702, 0.722] },
  { name: "Venous Dark", bg: "#130d12", surface: "#20181f", high: "#2b222a", primary: "#f8b1ce", container: "#7b214a", onPrimary: "#5a0a32", text: "#ece0e7", muted: "#d4c2cb", outline: "#50434b", c0: [0.075, 0.051, 0.071], c1: [0.639, 0.086, 0.278], c2: [0.973, 0.694, 0.808] },
  { name: "Plasma Dark", bg: "#150e0b", surface: "#231915", high: "#2e231e", primary: "#ffb49a", container: "#852509", onPrimary: "#5f1600", text: "#f1dfd9", muted: "#d8c2b9", outline: "#53433d", c0: [0.082, 0.055, 0.043], c1: [0.851, 0.220, 0.118], c2: [1.000, 0.706, 0.604] },
  { name: "Rose Light", bg: "#fff8f7", surface: "#fceaea", high: "#f6e4e4", primary: "#b31d3a", container: "#ffdadc", onPrimary: "#ffffff", text: "#23191a", muted: "#524344", outline: "#d7c1c2", c0: [1.000, 0.973, 0.969], c1: [0.980, 0.780, 0.800], c2: [0.702, 0.114, 0.227] },
];

const WGSL_SHADER = `
struct Uniforms {
  time: f32, width: f32, height: f32, pulse: f32,
  c0: vec4<f32>, c1: vec4<f32>, c2: vec4<f32>
}
@group(0) @binding(0) var<uniform> u: Uniforms;
@vertex fn vs_main(@builtin(vertex_index) idx: u32) -> @builtin(position) vec4<f32> {
  var pos = array<vec2<f32>, 3>(vec2(-1.0, -3.0), vec2(3.0, 1.0), vec2(-1.0, 1.0));
  return vec4<f32>(pos[idx], 0.0, 1.0);
}
@fragment fn fs_main(@builtin(position) frag: vec4<f32>) -> @location(0) vec4<f32> {
  let uv = frag.xy / vec2<f32>(max(u.width, 1.0), max(u.height, 1.0));
  let w = 0.5 + 0.5 * sin(uv.x * 5.0 + u.time * 1.1 + sin(uv.y * 4.0 - u.time * 0.6));
  let mid = mix(u.c1.xyz, u.c2.xyz, uv.y * 0.45);
  let col = mix(u.c0.xyz, mid, clamp(w * (0.48 + u.pulse * 0.35), 0.0, 1.0));
  return vec4<f32>(col, 1.0);
}`;

let themeIdx = 0;
let paused = false;
let pulse = 0;
let timeSec = 0;
let lastTs = performance.now();

const canvas = document.getElementById("myblood-canvas");
const backendBadge = document.getElementById("backend-badge");
const statusEl = document.getElementById("status");
const themeBtn = document.getElementById("theme-btn");
const rippleBtn = document.getElementById("ripple-btn");
const pauseBtn = document.getElementById("pause-btn");

function applyTheme(t) {
  const r = document.documentElement.style;
  r.setProperty("--bg", t.bg);
  r.setProperty("--surface", t.surface);
  r.setProperty("--surface-high", t.high);
  r.setProperty("--primary", t.primary);
  r.setProperty("--primary-container", t.container);
  r.setProperty("--on-primary", t.onPrimary);
  r.setProperty("--text", t.text);
  r.setProperty("--muted", t.muted);
  r.setProperty("--outline", t.outline);
}

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
  canvas.height = Math.max(1, Math.floor(canvas.clientHeight * dpr));
}

async function initWebGPU() {
  if (!navigator.gpu) return null;
  const adapter = await navigator.gpu.requestAdapter();
  if (!adapter) return null;
  const device = await adapter.requestDevice();
  const context = canvas.getContext("webgpu");
  const format = navigator.gpu.getPreferredCanvasFormat();
  context.configure({ device, format, alphaMode: "opaque" });

  const module = device.createShaderModule({ code: WGSL_SHADER });
  const pipeline = device.createRenderPipeline({
    layout: "auto",
    vertex: { module, entryPoint: "vs_main" },
    fragment: { module, entryPoint: "fs_main", targets: [{ format }] },
    primitive: { topology: "triangle-list" },
  });
  const uniformBuf = device.createBuffer({ size: 64, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
  const bindGroup = device.createBindGroup({
    layout: pipeline.getBindGroupLayout(0),
    entries: [{ binding: 0, resource: { buffer: uniformBuf } }],
  });
  return { device, context, pipeline, uniformBuf, bindGroup };
}

function renderCanvas2D(ctx, t) {
  const w = canvas.width;
  const h = canvas.height;
  ctx.fillStyle = t.bg;
  ctx.fillRect(0, 0, w, h);
  for (let b = 0; b < 3; b++) {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, b % 2 === 0 ? t.primary : t.container);
    grad.addColorStop(1, "transparent");
    ctx.strokeStyle = grad;
    ctx.globalAlpha = 0.25 + pulse * 0.25;
    ctx.lineWidth = 48 + b * 24;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 28) {
      const y = h * (0.3 + b * 0.2) + Math.sin(x * 0.004 + timeSec * (0.8 + b * 0.2) + b) * (h * 0.14);
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

applyTheme(THEMES[themeIdx]);
resizeCanvas();
window.addEventListener("resize", resizeCanvas);
themeBtn.onclick = () => { themeIdx = (themeIdx + 1) % THEMES.length; applyTheme(THEMES[themeIdx]); };
rippleBtn.onclick = () => { pulse = 1; };
pauseBtn.onclick = () => { paused = !paused; pauseBtn.textContent = paused ? "Resume" : "Pause"; };

let gpu = null;
try { gpu = await initWebGPU(); } catch { gpu = null; }
const ctx2d = gpu ? null : canvas.getContext("2d");

backendBadge.textContent = gpu ? "WebGPU Active" : "Canvas 2D Fallback";
statusEl.textContent = gpu
  ? "Running live WGSL fragment shader via navigator.gpu"
  : "WebGPU unavailable in this browser; running smooth Canvas 2D fallback.";

const uniformData = new Float32Array(16);

function frame(now) {
  const dt = Math.max(0, Math.min((now - lastTs) / 1000, 0.05));
  lastTs = now;
  if (!paused) timeSec += dt;
  pulse = Math.max(0, pulse - dt * 1.4);
  const t = THEMES[themeIdx];

  if (gpu) {
    uniformData[0] = timeSec;
    uniformData[1] = canvas.width;
    uniformData[2] = canvas.height;
    uniformData[3] = pulse;
    uniformData[4] = t.c0[0]; uniformData[5] = t.c0[1]; uniformData[6] = t.c0[2]; uniformData[7] = 1;
    uniformData[8] = t.c1[0]; uniformData[9] = t.c1[1]; uniformData[10] = t.c1[2]; uniformData[11] = 1;
    uniformData[12] = t.c2[0]; uniformData[13] = t.c2[1]; uniformData[14] = t.c2[2]; uniformData[15] = 1;
    gpu.device.queue.writeBuffer(gpu.uniformBuf, 0, uniformData);
    const enc = gpu.device.createCommandEncoder();
    const pass = enc.beginRenderPass({
      colorAttachments: [{ view: gpu.context.getCurrentTexture().createView(), loadOp: "clear", storeOp: "store", clearValue: { r: t.c0[0], g: t.c0[1], b: t.c0[2], a: 1 } }],
    });
    pass.setPipeline(gpu.pipeline);
    pass.setBindGroup(0, gpu.bindGroup);
    pass.draw(3);
    pass.end();
    gpu.device.queue.submit([enc.finish()]);
  } else if (ctx2d) {
    renderCanvas2D(ctx2d, t);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
