(() => {
  const THEMES = {
    crimson: {
      name: "Arterial",
      primary: "#C8102E",
      bright: "#FF2442",
      dark: "#6E0718",
      highlight: "#FFB4BF",
      borderHot: "rgba(158, 25, 45, 0.45)",
      ok: "#E06C75",
    },
    venous: {
      name: "Venous",
      primary: "#A31647",
      bright: "#E82A68",
      dark: "#520826",
      highlight: "#F8BBD0",
      borderHot: "rgba(142, 30, 76, 0.45)",
      ok: "#D66E96",
    },
    plasma: {
      name: "Plasma",
      primary: "#D9381E",
      bright: "#FF6A2B",
      dark: "#6E1B0C",
      highlight: "#FFD2A6",
      borderHot: "rgba(184, 74, 24, 0.45)",
      ok: "#F09B42",
    },
  };

  const THEME_ORDER = ["crimson", "venous", "plasma"];
  let themeKey = "crimson";
  const theme = () => THEMES[themeKey];

  // Port of pkg/myblood/motion.blood -> ecg_sample
  function ecgBump(phase, center, width, amp) {
    const d = (phase - center) / width;
    if (Math.abs(d) > 3.5) return 0;
    return amp / (1 + d * d * 1.45 + d * d * d * d * 0.35);
  }

  function ecgSample(phase) {
    const p = phase - Math.floor(phase);
    return (
      ecgBump(p, 0.16, 0.036, 0.16) +
      ecgBump(p, 0.27, 0.014, -0.18) +
      ecgBump(p, 0.30, 0.015, 1.0) +
      ecgBump(p, 0.335, 0.016, -0.34) +
      ecgBump(p, 0.52, 0.055, 0.26)
    );
  }

  // Port of pkg/myblood/motion.blood -> BloodPool
  class BloodPool {
    constructor(cap = 160) {
      this.cap = cap;
      this.drops = [];
      this.totalSplats = 0;
      this.accum = 0;
    }

    spawnDrip(w) {
      if (this.drops.length >= this.cap) return;
      const maxLife = 2.2 + Math.random() * 2.5;
      this.drops.push({
        x: 10 + Math.random() * Math.max(80, w - 20),
        y: 6 + Math.random() * 14,
        vx: (Math.random() - 0.5) * 16,
        vy: 30 + Math.random() * 80,
        r: 2 + Math.random() * 4.2,
        tail: 10 + Math.random() * 26,
        life: maxLife,
        maxLife,
        splash: false,
      });
    }

    emitSplat(cx, cy, count = 26) {
      this.totalSplats += 1;
      for (let i = 0; i < count; i++) {
        if (this.drops.length >= this.cap) this.drops.shift();
        const ang = Math.random() * Math.PI * 2;
        const spd = 85 + Math.random() * 290;
        const maxLife = 0.65 + Math.random() * 1.15;
        this.drops.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 95,
          r: 1.6 + Math.random() * 4.4,
          tail: 6 + Math.random() * 18,
          life: maxLife,
          maxLife,
          splash: true,
        });
      }
    }

    seedCurtain(w, h, count = 28) {
      for (let i = 0; i < count; i++) {
        this.spawnDrip(w);
        const d = this.drops[this.drops.length - 1];
        if (d) d.y = Math.random() * h;
      }
    }

    step(dt, w, h, gravity, viscosity, dripRate) {
      const clampedDt = Math.min(0.05, Math.max(0, dt));
      const visc = Math.min(2.5, Math.max(0.2, viscosity));
      const effG = gravity / (0.65 + visc * 0.55);
      const drag = Math.max(0.75, 1 - 0.35 * visc * clampedDt);

      this.accum += clampedDt * dripRate;
      while (this.accum >= 1) {
        this.spawnDrip(w);
        this.accum -= 1;
      }

      for (let i = this.drops.length - 1; i >= 0; i--) {
        const d = this.drops[i];
        d.vy += effG * clampedDt;
        d.vx *= drag;
        d.x += d.vx * clampedDt;
        d.y += d.vy * clampedDt;
        d.life -= clampedDt;
        if (d.y > h + 28 || d.x < -28 || d.x > w + 28 || d.life <= 0) {
          this.drops.splice(i, 1);
        }
      }
    }

    draw(ctx, t) {
      ctx.lineCap = "round";
      for (const d of this.drops) {
        const alpha = Math.max(0.18, Math.min(0.95, d.life / d.maxLife));
        ctx.strokeStyle = d.splash ? t.bright : t.primary;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = d.r * 1.45;
        const tx = d.splash ? d.x - d.vx * 0.032 : d.x - d.vx * 0.02;
        const ty = d.splash ? d.y - d.vy * 0.032 : d.y - d.tail;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(d.x, d.y);
        ctx.stroke();

        // wet specular glint on larger drops
        if (d.r > 3.6) {
          ctx.fillStyle = t.highlight;
          ctx.globalAlpha = alpha * 0.55;
          ctx.beginPath();
          ctx.arc(d.x - d.r * 0.25, d.y - d.r * 0.2, d.r * 0.28, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }
  }

  function drawBloodCurtain(ctx, w, tSec, t, count = 18, baseHeight = 6) {
    ctx.fillStyle = t.dark;
    ctx.fillRect(0, 0, w, baseHeight);
    const step = w / count;
    ctx.lineCap = "round";
    for (let i = 0; i < count; i++) {
      const x = step * (i + 0.5);
      const wobble = Math.sin(tSec * (1.2 + (i % 4) * 0.35) + i * 1.7);
      const baseLen = 14 + ((i * 29) % 36);
      const dripLen = baseLen + (wobble * 0.5 + 0.5) * 24;
      const width = 4.5 + ((i * 7) % 6);

      ctx.strokeStyle = t.primary;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(x, baseHeight - 2);
      ctx.lineTo(x, baseHeight + dripLen);
      ctx.stroke();

      ctx.strokeStyle = t.highlight;
      ctx.globalAlpha = 0.58;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x - width * 0.18, baseHeight + dripLen - 7);
      ctx.lineTo(x - width * 0.18, baseHeight + dripLen - 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  function drawEcgWave(ctx, x0, yMid, w, amp, phase, t) {
    const segs = 90;
    ctx.strokeStyle = t.borderHot;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x0, yMid);
    ctx.lineTo(x0 + w, yMid);
    ctx.stroke();

    ctx.lineCap = "round";
    let px = x0;
    let py = yMid - ecgSample(phase) * amp;
    for (let i = 1; i <= segs; i++) {
      const f = i / segs;
      const cx = x0 + f * w;
      const cy = yMid - ecgSample(phase + f * 1.95) * amp;
      ctx.strokeStyle = t.bright;
      ctx.globalAlpha = 0.22 + 0.78 * f;
      ctx.lineWidth = 2 + 1.5 * f;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(cx, cy);
      ctx.stroke();
      px = cx;
      py = cy;
    }
    ctx.globalAlpha = 1;

    ctx.fillStyle = t.highlight;
    ctx.beginPath();
    ctx.arc(px, py, 3.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Canvas references
  const curtainCanvas = document.getElementById("curtain-canvas");
  const curtainCtx = curtainCanvas.getContext("2d");

  const heroSection = document.querySelector(".hero");
  const heroCanvas = document.getElementById("hero-splat-canvas");
  const heroCtx = heroCanvas.getContext("2d");
  const heroPool = new BloodPool(140);

  const ecgDivider = document.getElementById("ecg-divider");
  const ecgCtx = ecgDivider.getContext("2d");

  const demoCanvas = document.getElementById("demo-canvas");
  const demoCtx = demoCanvas.getContext("2d");
  const demoPool = new BloodPool(160);

  function resize() {
    curtainCanvas.width = window.innerWidth;
    curtainCanvas.height = 92;
    heroCanvas.width = heroSection.clientWidth;
    heroCanvas.height = heroSection.clientHeight;
    ecgDivider.width = ecgDivider.clientWidth;
    ecgDivider.height = ecgDivider.clientHeight;
    const dRect = demoCanvas.getBoundingClientRect();
    if (dRect.width > 0) {
      demoCanvas.width = Math.round(dRect.width);
      demoCanvas.height = 290;
    }
  }
  window.addEventListener("resize", resize);
  resize();
  demoPool.seedCurtain(demoCanvas.width, demoCanvas.height, 28);
  demoPool.emitSplat(demoCanvas.width * 0.5, demoCanvas.height * 0.45, 22);

  // Demo state (matches demo/main.blood)
  const state = {
    bpm: 78,
    dripRate: 14,
    viscosity: 1.0,
    phase: 0,
    tSec: 0,
    paused: false,
  };

  // UI elements
  const kpiBpm = document.getElementById("kpi-bpm");
  const kpiDrops = document.getElementById("kpi-drops");
  const kpiSplats = document.getElementById("kpi-splats");
  const kpiVisc = document.getElementById("kpi-visc");
  const bpmBar = document.getElementById("bpm-bar");
  const dripBar = document.getElementById("drip-bar");
  const viscBar = document.getElementById("visc-bar");
  const dripLabel = document.getElementById("drip-label");
  const viscLabel = document.getElementById("visc-label");
  const modeBadge = document.getElementById("demo-mode-badge");
  const btnPause = document.getElementById("btn-pause");

  function syncHud() {
    kpiBpm.textContent = `${Math.round(state.bpm)} BPM`;
    kpiDrops.textContent = `${demoPool.drops.length}`;
    kpiSplats.textContent = `${demoPool.totalSplats}`;
    const vp = Math.round(state.viscosity * 100);
    kpiVisc.textContent = `${vp}%`;
    bpmBar.style.width = `${Math.max(4, Math.min(100, ((state.bpm - 40) / 140) * 100))}%`;
    dripBar.style.width = `${Math.max(4, Math.min(100, (state.dripRate / 40) * 100))}%`;
    viscBar.style.width = `${Math.max(4, Math.min(100, (state.viscosity / 2.2) * 100))}%`;
    dripLabel.textContent = `DRIP ${Math.round(state.dripRate)}/s`;
    viscLabel.textContent = `VISCOSITY ${vp}%`;
  }

  // Click to splat on hero and demo canvas
  heroSection.addEventListener("click", (e) => {
    if (e.target.closest("a, button, .install-bar")) return;
    const rect = heroCanvas.getBoundingClientRect();
    heroPool.emitSplat(e.clientX - rect.left, e.clientY - rect.top, 26);
  });

  demoCanvas.addEventListener("click", (e) => {
    const rect = demoCanvas.getBoundingClientRect();
    demoPool.emitSplat(e.clientX - rect.left, e.clientY - rect.top, 30);
    syncHud();
  });

  // Demo controls
  document.getElementById("btn-splat").addEventListener("click", () => {
    demoPool.emitSplat(demoCanvas.width * 0.5, demoCanvas.height * 0.48, 30);
    syncHud();
  });
  document.getElementById("btn-burst").addEventListener("click", () => {
    demoPool.emitSplat(demoCanvas.width * 0.25, demoCanvas.height * 0.45, 24);
    demoPool.emitSplat(demoCanvas.width * 0.5, demoCanvas.height * 0.35, 28);
    demoPool.emitSplat(demoCanvas.width * 0.75, demoCanvas.height * 0.52, 24);
    syncHud();
  });
  document.getElementById("btn-bpm-up").addEventListener("click", () => {
    state.bpm = Math.min(180, state.bpm + 10);
    syncHud();
  });
  document.getElementById("btn-bpm-down").addEventListener("click", () => {
    state.bpm = Math.max(40, state.bpm - 10);
    syncHud();
  });
  document.getElementById("btn-drip-up").addEventListener("click", () => {
    state.dripRate = Math.min(40, state.dripRate + 4);
    syncHud();
  });
  document.getElementById("btn-drip-down").addEventListener("click", () => {
    state.dripRate = Math.max(2, state.dripRate - 4);
    syncHud();
  });
  document.getElementById("btn-visc-up").addEventListener("click", () => {
    state.viscosity = Math.min(2.2, +(state.viscosity + 0.2).toFixed(1));
    syncHud();
  });
  document.getElementById("btn-visc-down").addEventListener("click", () => {
    state.viscosity = Math.max(0.2, +(state.viscosity - 0.2).toFixed(1));
    syncHud();
  });
  document.getElementById("btn-reset").addEventListener("click", () => {
    demoPool.drops = [];
    demoPool.totalSplats = 0;
    demoPool.seedCurtain(demoCanvas.width, demoCanvas.height, 24);
    syncHud();
  });
  btnPause.addEventListener("click", () => {
    state.paused = !state.paused;
    btnPause.textContent = state.paused ? "Resume" : "Pause";
  });
  document.getElementById("btn-theme").addEventListener("click", () => {
    const nextIdx = (THEME_ORDER.indexOf(themeKey) + 1) % THEME_ORDER.length;
    themeKey = THEME_ORDER[nextIdx];
    document.body.setAttribute("data-theme", themeKey);
    modeBadge.textContent = theme().name;
  });

  // Demo Tabs
  const tabBtns = document.querySelectorAll(".tab-btn");
  const panels = {
    monitor: document.getElementById("panel-monitor"),
    lab: document.getElementById("panel-lab"),
    bridge: document.getElementById("panel-bridge"),
  };
  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      tabBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const target = btn.getAttribute("data-tab");
      Object.entries(panels).forEach(([k, el]) => {
        el.classList.toggle("hidden", k !== target);
      });
    });
  });

  // Bridge TS Client output (exact match with pkg/myblood/bridge.blood)
  document.getElementById("bridge-output").textContent = `// Auto-generated by MyBlood Bridge (do not edit)
export async function invoke<T>(method: string, payload: unknown = {}): Promise<T> {
  const res = await fetch('/__myblood/rpc', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: Date.now(), method, payload: JSON.stringify(payload) }),
  })
  const data = await res.json()
  if (!data.ok) throw new Error(data.error || 'MyBlood RPC failed')
  return JSON.parse(data.result) as T
}

export const MyBloodDemo = {
  /** Current simulated heart rate */
  async getBpm(): Promise<number> {
    return invoke<number>('getBpm', {})
  },
  /** Spawn arterial blood burst */
  async triggerSplat(x: number, y: number): Promise<boolean> {
    return invoke<boolean>('triggerSplat', { x, y })
  },
  /** Switch active blood palette */
  async setTheme(mode: 'crimson' | 'venous' | 'plasma'): Promise<void> {
    return invoke<void>('setTheme', { mode })
  },
}`;

  // Code Showcase Tabs
  const SNIPPETS = {
    app: `pub fn main() -> u8 {
    let app = myblood.AppBuilder.new("MyBlood — Crimson Pulse Monitor")
        .size(1000.0, 620.0)
        .min_size(780.0, 520.0)
        .theme(.Crimson)
        .with_tray("MyBlood Pulse Monitor")
    provide { ui.WindowHost } {
        app.run(AppState.new(), draw, on)
    }
}`,
    motion: `/// Sample a realistic P-Q-R-S-T cardiac ECG waveform
pub fn ecg_sample(phase: f32) -> f32 {
    let p: f32 = phase - phase.floor()
    let wave_p: f32 = ecg_bump(p, 0.16, 0.036, 0.16)
    let wave_q: f32 = ecg_bump(p, 0.27, 0.014, -0.18)
    let wave_r: f32 = ecg_bump(p, 0.30, 0.015, 1.00)
    let wave_s: f32 = ecg_bump(p, 0.335, 0.016, -0.34)
    let wave_t: f32 = ecg_bump(p, 0.52, 0.055, 0.26)
    wave_p + wave_q + wave_r + wave_s + wave_t
}`,
    bridge: `let b = myblood.Bridge.new("MyBloodDemo")
b.register("getBpm", "", "number", "Current simulated heart rate")
b.register("triggerSplat", "x: number, y: number", "boolean", "Spawn arterial burst")
let ts_client = b.generate_ts_client()`,
  };
  const apiCodeBlock = document.getElementById("api-code-block");
  apiCodeBlock.textContent = SNIPPETS.app;
  document.querySelectorAll(".code-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".code-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      apiCodeBlock.textContent = SNIPPETS[tab.getAttribute("data-code")];
    });
  });

  // Copy buttons
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const target = document.getElementById(btn.getAttribute("data-copy"));
      if (!target) return;
      try {
        await navigator.clipboard.writeText(target.textContent);
        const orig = btn.textContent;
        btn.textContent = "Copied";
        setTimeout(() => (btn.textContent = orig), 1400);
      } catch {}
    });
  });

  // Main animation loop
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = theme();

    // Header curtain
    curtainCtx.clearRect(0, 0, curtainCanvas.width, curtainCanvas.height);
    drawBloodCurtain(curtainCtx, curtainCanvas.width, now / 1000, t, Math.max(12, Math.floor(curtainCanvas.width / 72)), 5);

    // Hero splatters
    heroPool.step(dt, heroCanvas.width, heroCanvas.height, 440, 0.9, 0);
    heroCtx.clearRect(0, 0, heroCanvas.width, heroCanvas.height);
    heroPool.draw(heroCtx, t);

    // ECG divider
    ecgCtx.clearRect(0, 0, ecgDivider.width, ecgDivider.height);
    drawEcgWave(ecgCtx, 0, ecgDivider.height * 0.56, ecgDivider.width, 22, (now / 1000) * 1.15, t);

    // Demo canvas
    if (!state.paused) {
      state.tSec += dt;
      state.phase += (state.bpm / 60) * dt;
      demoPool.step(dt, demoCanvas.width, demoCanvas.height, 420, state.viscosity, state.dripRate);
    }
    demoCtx.clearRect(0, 0, demoCanvas.width, demoCanvas.height);
    drawBloodCurtain(demoCtx, demoCanvas.width, state.tSec, t, 14, 8);
    demoPool.draw(demoCtx, t);
    drawEcgWave(demoCtx, 24, demoCanvas.height * 0.62, demoCanvas.width - 48, 52, state.phase, t);

    if (!state.paused) syncHud();
    requestAnimationFrame(frame);
  }
  syncHud();
  requestAnimationFrame(frame);
})();
