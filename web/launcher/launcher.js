(() => {
  'use strict';

  const ICONS = {
    grass: () => `<svg viewBox="0 0 64 64"><rect width="64" height="64" rx="10" fill="#6f4b30"/>
      <rect width="64" height="22" fill="#4f9a33"/><rect x="8" y="20" width="12" height="8" fill="#4f9a33"/>
      <rect x="28" y="20" width="10" height="10" fill="#4f9a33"/><rect x="48" y="20" width="10" height="7" fill="#4f9a33"/>
      <rect x="14" y="34" width="8" height="8" fill="#583a24"/><rect x="40" y="42" width="10" height="8" fill="#583a24"/>
      <rect x="6" y="48" width="8" height="8" fill="#825b3b"/><rect x="30" y="10" width="8" height="6" fill="#67b944"/>
      <path d="M12 0v13a3 3 0 0 0 6 0V0h18v8a2.5 2.5 0 0 0 5 0V0Z" fill="#c8102e" opacity="0.58"/></svg>`,
    dirt: () => `<svg viewBox="0 0 64 64"><rect width="64" height="64" rx="10" fill="#7c5439"/>
      <rect x="8" y="10" width="8" height="8" fill="#5d3c27"/><rect x="26" y="18" width="10" height="8" fill="#94684a"/>
      <rect x="44" y="12" width="8" height="8" fill="#5d3c27"/><rect x="14" y="36" width="10" height="10" fill="#5d3c27"/>
      <rect x="38" y="38" width="10" height="8" fill="#94684a"/><rect x="26" y="50" width="8" height="8" fill="#5d3c27"/>
      <path d="M44 0v10a2.5 2.5 0 0 0 5 0V0Z" fill="#c8102e" opacity="0.5"/></svg>`,
    fabric: () => `<svg viewBox="0 0 64 64"><defs><linearGradient id="g-fab" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9cf4ff"/><stop offset="1" stop-color="#1cb5e0"/></linearGradient></defs>
      <rect width="64" height="64" rx="11" fill="url(#g-fab)"/>
      <rect x="5" y="5" width="54" height="54" rx="8" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="2"/>
      <path d="M16 0v11a2.5 2.5 0 0 0 5 0V0Z" fill="#c8102e" opacity="0.45"/></svg>`,
    quilt: () => `<svg viewBox="0 0 64 64"><defs><linearGradient id="g-qlt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff078"/><stop offset="1" stop-color="#d8960c"/></linearGradient></defs>
      <rect width="64" height="64" rx="11" fill="url(#g-qlt)"/>
      <rect x="5" y="5" width="54" height="54" rx="8" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="2"/></svg>`,
    neoforge: () => `<svg viewBox="0 0 64 64"><rect width="64" height="64" rx="11" fill="#e6e7ec"/>
      <g stroke="#b6b9c4" stroke-width="3"><line x1="6" y1="16" x2="58" y2="16"/><line x1="6" y1="26" x2="58" y2="26"/><line x1="6" y1="36" x2="58" y2="36"/><line x1="6" y1="46" x2="58" y2="46"/><line x1="6" y1="54" x2="58" y2="54"/></g>
      <path d="M38 0v12a2.5 2.5 0 0 0 5 0V0Z" fill="#c8102e" opacity="0.6"/></svg>`,
    tnt: () => `<svg viewBox="0 0 64 64"><rect width="64" height="64" rx="10" fill="#c81e28"/>
      <rect y="20" width="64" height="24" fill="#f3eeee"/>
      <text x="32" y="38" text-anchor="middle" font-family="JetBrains Mono,monospace" font-weight="800" font-size="18" fill="#18080a">TNT</text>
      <line x1="16" y1="0" x2="16" y2="20" stroke="#8c1018" stroke-width="3"/><line x1="48" y1="0" x2="48" y2="20" stroke="#8c1018" stroke-width="3"/>
      <line x1="16" y1="44" x2="16" y2="64" stroke="#8c1018" stroke-width="3"/><line x1="48" y1="44" x2="48" y2="64" stroke="#8c1018" stroke-width="3"/></svg>`,
    cobblemon: () => `<svg viewBox="0 0 64 64"><rect width="64" height="64" rx="11" fill="#181216"/>
      <path d="M32 10 52 21v22L32 54 12 43V21Z" fill="#22171d" stroke="#f5ecee" stroke-width="2.5"/>
      <path d="M12 21 32 10 52 21v10H12Z" fill="#d91432"/>
      <rect x="12" y="29" width="40" height="5" fill="#12090c"/>
      <circle cx="32" cy="31.5" r="7" fill="#f5ecee" stroke="#12090c" stroke-width="3"/></svg>`,
    bettermc: () => `<svg viewBox="0 0 64 64"><defs><linearGradient id="g-bmc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#19334d"/><stop offset="1" stop-color="#0b111c"/></linearGradient></defs>
      <rect width="64" height="64" rx="10" fill="url(#g-bmc)"/>
      <circle cx="32" cy="24" r="16" fill="#25d4c2" opacity="0.22"/>
      <text x="32" y="30" text-anchor="middle" font-family="Instrument Sans,sans-serif" font-weight="800" font-size="9" fill="#9ef6ff">BETTER</text>
      <text x="32" y="42" text-anchor="middle" font-family="Instrument Sans,sans-serif" font-weight="800" font-size="9.5" fill="#ff5470">MINECRAFT</text></svg>`,
    createplus: () => `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" fill="#205b9c" stroke="#d5e5f7" stroke-width="2.5"/>
      <circle cx="32" cy="32" r="18" fill="none" stroke="#eab308" stroke-width="5" stroke-dasharray="7 4"/>
      <path d="M21 43 43 21" stroke="#f59e0b" stroke-width="6" stroke-linecap="round"/>
      <circle cx="47" cy="47" r="9" fill="#d91432"/><path d="M47 43v8M43 47h8" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    avenue: (large) => `<svg viewBox="0 0 64 64"><defs><linearGradient id="g-av" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3344f"/><stop offset="1" stop-color="#9e0e25"/></linearGradient></defs>
      <rect width="64" height="64" rx="11" fill="url(#g-av)"/>
      <g stroke="#e6d6d8" stroke-width="5.2">
        <line x1="0" y1="22" x2="64" y2="22"/>
        <line x1="0" y1="43" x2="64" y2="43"/>
        <line x1="32" y1="0" x2="32" y2="22"/>
        <line x1="15" y1="22" x2="15" y2="43"/>
        <line x1="49" y1="22" x2="49" y2="43"/>
        <line x1="32" y1="43" x2="32" y2="64"/>
      </g>
      <!-- Glossy blood drips oozing over brick mortar -->
      <path d="M10 0v${large ? 20 : 14}a3 3 0 0 0 6 0V0h28v${large ? 15 : 10}a2.6 2.6 0 0 0 5.2 0V0Z" fill="#7a0718" opacity="0.88"/>
      <path d="M12 0v${large ? 18 : 12}a1.6 1.6 0 0 0 3.2 0V0Z" fill="#ff3b57" opacity="0.72"/></svg>`,
    rlcraft: () => `<svg viewBox="0 0 64 64"><defs><linearGradient id="g-rl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7c3a4c"/><stop offset="0.55" stop-color="#e68a4d"/><stop offset="1" stop-color="#2a1619"/></linearGradient></defs>
      <rect width="64" height="64" rx="10" fill="url(#g-rl)"/>
      <text x="32" y="22" text-anchor="middle" font-family="JetBrains Mono,monospace" font-weight="800" font-size="11" fill="#fff3e6">RLCRAFT</text>
      <path d="M6 52 24 38 38 48 52 34 62 52Z" fill="#1e0c10"/></svg>`,
    bta: () => `<svg viewBox="0 0 64 64"><rect width="64" height="64" rx="11" fill="#160a0e"/>
      <polygon points="32,6 56,19 56,45 32,58 8,45 8,19" fill="#3a0d1c" stroke="#ff2e4d" stroke-width="2.5"/>
      <text x="32" y="37" text-anchor="middle" font-family="JetBrains Mono,monospace" font-weight="800" font-size="16" fill="#fff">BTA!</text></svg>`,
    fo: () => `<svg viewBox="0 0 64 64"><rect width="64" height="64" rx="11" fill="#d8cbb8"/>
      <text x="32" y="40" text-anchor="middle" font-family="JetBrains Mono,monospace" font-weight="800" font-size="24" fill="#231618">FO</text>
      <path d="M46 0v12a2.5 2.5 0 0 0 5 0V0Z" fill="#c8102e" opacity="0.65"/></svg>`,
  };

  const AVATAR_SVG = `<svg viewBox="0 0 64 64">
    <rect x="10" y="6" width="44" height="44" rx="7" fill="#4f8b2f" stroke="#1b090d" stroke-width="2.5"/>
    <rect x="14" y="10" width="12" height="8" fill="#67ad3f"/><rect x="38" y="10" width="12" height="8" fill="#396920"/>
    <rect x="16" y="22" width="11" height="8" fill="#14090c"/><rect x="37" y="22" width="11" height="8" fill="#14090c"/>
    <rect x="19" y="24" width="5" height="4" fill="#ff3b52"/><rect x="40" y="24" width="5" height="4" fill="#ff3b52"/>
    <rect x="26" y="30" width="12" height="10" fill="#14090c"/>
    <rect x="10" y="40" width="44" height="10" fill="#c8102e"/>
    <rect x="24" y="44" width="16" height="8" fill="#ff2e4d" rx="2"/>
  </svg>`;

  const GROUPS = [
    { key: 'ungrouped', title: 'Ungrouped' },
    { key: 'modpacks', title: 'Modpacks' },
    { key: 'vanilla_like', title: 'Vanilla-like' },
  ];

  let instances = [
    { id: 1, name: 'Vanilla 26.4', group: 'ungrouped', icon: 'grass', ver: 'Minecraft 26.4', last: '9/11/26 18:10', dur: '42min 11s', tot: '42min 11s', all: '18h 04min' },
    { id: 2, name: '26.4.1-rc-1', group: 'ungrouped', icon: 'dirt', ver: 'Minecraft 26.4.1-rc-1', last: '9/12/26 11:02', dur: '9min 14s', tot: '9min 14s', all: '2h 15min' },
    { id: 3, name: 'Fabric 26.3', group: 'ungrouped', icon: 'fabric', ver: 'Minecraft 26.3', last: '9/10/26 22:30', dur: '31min 05s', tot: '31min 05s', all: '41h 18min' },
    { id: 4, name: 'Quilt 1.18.2', group: 'ungrouped', icon: 'quilt', ver: 'Minecraft 1.18.2', last: '8/29/26 14:44', dur: '19min 20s', tot: '19min 20s', all: '9h 50min' },
    { id: 5, name: 'NeoForge 1.21.1', group: 'ungrouped', icon: 'neoforge', ver: 'Minecraft 1.21.1', last: '9/08/26 19:15', dur: '54min 00s', tot: '54min 00s', all: '27h 12min' },
    { id: 6, name: 'Forge 1.12.2', group: 'ungrouped', icon: 'tnt', ver: 'Minecraft 1.12.2', last: '7/19/26 23:05', dur: '1h 12min', tot: '1h 12min', all: '64h 08min' },
    { id: 7, name: 'Cobblemon', group: 'modpacks', icon: 'cobblemon', ver: 'Minecraft 1.21.1', last: '9/05/26 16:40', dur: '48min 22s', tot: '48min 22s', all: '33h 41min' },
    { id: 8, name: 'Better MC', group: 'modpacks', icon: 'bettermc', ver: 'Minecraft 1.20.1', last: '9/09/26 21:18', dur: '26min 33s', tot: '26min 33s', all: '22h 09min' },
    { id: 9, name: 'Create+', group: 'modpacks', icon: 'createplus', ver: 'Minecraft 1.20.1', last: '9/07/26 17:50', dur: '39min 12s', tot: '39min 12s', all: '51h 27min' },
    { id: 10, name: 'Avenue', group: 'modpacks', icon: 'avenue', ver: 'Minecraft 1.20.1', last: '9/12/26 20:54', dur: '12min 2s', tot: '12min 41s', all: '16h 39min' },
    { id: 11, name: 'RLCraft', group: 'modpacks', icon: 'rlcraft', ver: 'Minecraft 1.12.2', last: '8/22/26 01:12', dur: '18min 45s', tot: '18min 45s', all: '19h 55min' },
    { id: 12, name: 'Better Than Adventure!', group: 'modpacks', icon: 'bta', ver: 'Minecraft b1.7.3', last: '9/01/26 15:20', dur: '24min 10s', tot: '24min 10s', all: '14h 02min' },
    { id: 13, name: 'Fabulously Optimized', group: 'vanilla_like', icon: 'fo', ver: 'Minecraft 1.21.4', last: '9/11/26 20:05', dur: '15min 30s', tot: '15min 30s', all: '29h 11min' },
  ];

  const accounts = ['kdcMC', 'CrimsonDev', 'BloodCraft'];
  let accountIdx = 0;
  let selectedId = 10;
  let runningId = 0;
  let nextId = 14;
  const collapsed = new Set();

  const groupsRoot = document.getElementById('groups-root');
  const heroIcon = document.getElementById('hero-icon');
  const heroTitle = document.getElementById('hero-title');
  const heroStatus = document.getElementById('hero-status');
  const btnPlay = document.getElementById('btn-play');
  const playIco = document.getElementById('play-ico');
  const toastBar = document.getElementById('toast-bar');
  const avatarEl = document.getElementById('mc-avatar');
  if (avatarEl) avatarEl.innerHTML = AVATAR_SVG;

  let toastTimer = null;
  function showToast(msg) {
    if (!toastBar) return;
    toastBar.textContent = msg;
    toastBar.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastBar.classList.remove('is-show'), 2200);
  }

  function currentInst() {
    return instances.find((i) => i.id === selectedId) || instances[0];
  }

  function renderInspector() {
    const inst = currentInst();
    if (!inst) return;
    const iconFn = ICONS[inst.icon] || ICONS.avenue;
    if (heroIcon) heroIcon.innerHTML = iconFn(true);
    if (heroTitle) heroTitle.textContent = inst.name;
    const isRun = runningId === inst.id;
    if (heroStatus) heroStatus.hidden = !isRun;
    if (btnPlay) btnPlay.classList.toggle('is-running', isRun);
    if (playIco) {
      playIco.innerHTML = isRun
        ? '<rect x="6" y="6" width="12" height="12" rx="2.5"/>'
        : '<path d="M8.2 5.4c0-1.1 1.2-1.8 2.2-1.2l9.4 6.1c.9.6.9 1.9 0 2.5l-9.4 6.1c-1 .6-2.2-.1-2.2-1.2V5.4Z"/>';
    }
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('meta-ver', inst.ver);
    set('meta-last', `Last played: ${inst.last}`);
    set('meta-dur', `for ${inst.dur}`);
    set('meta-tot', `Total played: ${inst.tot}`);
    set('meta-all', `Total playtime: ${inst.all}`);
  }

  function renderGroups() {
    if (!groupsRoot) return;
    groupsRoot.innerHTML = GROUPS.map((g) => {
      const list = instances.filter((it) => it.group === g.key);
      const isCol = collapsed.has(g.key);
      const cards = list.map((it) => {
        const iconFn = ICONS[it.icon] || ICONS.avenue;
        return `<button type="button" class="inst-card${it.id === selectedId ? ' is-selected' : ''}" data-inst-id="${it.id}">
          <span class="inst-icon">${iconFn(false)}</span>
          <span class="inst-name">${it.name}</span>
        </button>`;
      }).join('');
      return `<section class="group-sec${isCol ? ' is-collapsed' : ''}" data-group="${g.key}">
        <button type="button" class="group-hdr" data-toggle-group="${g.key}">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m4 6 4 4 4-4"/></svg>
          <span>${g.title}</span>
          <span class="group-rule"></span>
        </button>
        <div class="inst-grid">${cards}</div>
      </section>`;
    }).join('');
  }

  /* ========================================================================
     LIVE MYBLOOD BLOODPOOL + DRIPPING MENISCUS CANVAS
     ======================================================================== */
  const fxCanvas = document.getElementById('blood-fx');
  const winEl = document.getElementById('launcher-win');
  const ctx = fxCanvas ? fxCanvas.getContext('2d') : null;
  let intensity = 'arterial';
  const drops = [
    { x: 142, y: 84, vx: 0, vy: 58, r: 2.6, life: 1.8, maxLife: 2.2 },
    { x: 468, y: 118, vx: 0, vy: 74, r: 3.0, life: 1.5, maxLife: 2.2 },
    { x: 865, y: 92, vx: 0, vy: 64, r: 2.8, life: 1.7, maxLife: 2.2 },
  ];
  const strands = Array.from({ length: 18 }, (_, i) => ({
    xFrac: (i + 0.45) / 18,
    baseLen: 8 + ((i * 19) % 20),
    speed: 0.9 + (i % 4) * 0.3,
    w: 3.2 + (i % 4) * 1.1,
    phase: i * 1.37,
  }));

  function resizeFx() {
    if (!fxCanvas || !winEl) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = winEl.getBoundingClientRect();
    fxCanvas.width = Math.round(rect.width * dpr);
    fxCanvas.height = Math.round(rect.height * dpr);
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeFx();
  window.addEventListener('resize', resizeFx);

  function burstBlood(x, y, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 40 + Math.random() * 140;
      drops.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 45,
        r: 2.2 + Math.random() * 3.4,
        life: 0.7 + Math.random() * 0.9,
        maxLife: 1.5,
      });
    }
  }

  let lastTs = performance.now();
  function tickBlood(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    if (ctx && winEl) {
      const w = winEl.clientWidth;
      const h = winEl.clientHeight;
      ctx.clearRect(0, 0, w, h);

      const scale = intensity === 'subtle' ? 0.52 : intensity === 'flood' ? 1.65 : 1.0;
      const tSec = now / 1000;

      // Top viscous blood meniscus + dripping strands (mirrors myblood.draw_blood_curtain)
      const grad = ctx.createLinearGradient(0, 0, 0, 14 * scale);
      grad.addColorStop(0, 'rgba(150, 9, 32, 0.92)');
      grad.addColorStop(1, 'rgba(217, 20, 50, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, 12 * scale);

      strands.forEach((st) => {
        const x = st.xFrac * w;
        const len = (st.baseLen + (Math.sin(tSec * st.speed + st.phase) * 0.5 + 0.5) * 18) * scale;
        ctx.strokeStyle = 'rgba(195, 14, 42, 0.85)';
        ctx.lineWidth = st.w * (intensity === 'flood' ? 1.2 : 1.0);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, len);
        ctx.stroke();

        // Wet specular highlight at tip
        ctx.strokeStyle = 'rgba(255, 165, 178, 0.55)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(x - st.w * 0.2, Math.max(2, len - 6));
        ctx.lineTo(x - st.w * 0.2, Math.max(3, len - 1.5));
        ctx.stroke();

        // Ambient falling droplet spawn
        const spawnProb = intensity === 'subtle' ? 0.0025 : intensity === 'flood' ? 0.018 : 0.007;
        if (drops.length < 90 && Math.random() < spawnProb) {
          drops.push({ x, y: len, vx: (Math.random() - 0.5) * 8, vy: 22 + Math.random() * 35, r: 2.4 + Math.random() * 2.2, life: 2.2, maxLife: 2.2 });
        }
      });

      // Step falling droplets (mirrors myblood.BloodPool)
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.vy += 320 * dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.life -= dt;
        if (d.life <= 0 || d.y > h + 16) {
          drops.splice(i, 1);
          continue;
        }
        const alpha = Math.max(0, Math.min(1, d.life / d.maxLife));
        ctx.strokeStyle = `rgba(226, 20, 52, ${(0.88 * alpha).toFixed(2)})`;
        ctx.lineWidth = d.r * 1.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(d.x - d.vx * 0.025, d.y - Math.min(14, d.vy * 0.035));
        ctx.lineTo(d.x, d.y);
        ctx.stroke();
      }
    }
    requestAnimationFrame(tickBlood);
  }
  requestAnimationFrame(tickBlood);

  /* ========================================================================
     INTERACTIONS
     ======================================================================== */
  groupsRoot?.addEventListener('click', (ev) => {
    const hdr = ev.target.closest('[data-toggle-group]');
    if (hdr) {
      const k = hdr.dataset.toggleGroup;
      if (collapsed.has(k)) collapsed.delete(k);
      else collapsed.add(k);
      renderGroups();
      return;
    }
    const card = ev.target.closest('[data-inst-id]');
    if (card) {
      selectedId = Number(card.dataset.instId);
      renderGroups();
      renderInspector();
      const rect = winEl.getBoundingClientRect();
      burstBlood(ev.clientX - rect.left, ev.clientY - rect.top, 8);
    }
  });

  btnPlay?.addEventListener('click', (ev) => {
    const inst = currentInst();
    if (!inst) return;
    const rect = winEl.getBoundingClientRect();
    burstBlood(ev.clientX - rect.left, ev.clientY - rect.top, 22);
    if (runningId === inst.id) {
      runningId = 0;
      showToast(`Stopped ${inst.name}`);
    } else {
      runningId = inst.id;
      showToast(`Launching ${inst.name} (${inst.ver})...`);
    }
    renderInspector();
  });

  document.getElementById('btn-kill')?.addEventListener('click', (ev) => {
    const rect = winEl.getBoundingClientRect();
    burstBlood(ev.clientX - rect.left, ev.clientY - rect.top, 14);
    if (runningId) {
      runningId = 0;
      renderInspector();
      showToast('Process killed');
    } else {
      showToast('No active process');
    }
  });

  document.getElementById('btn-add')?.addEventListener('click', (ev) => {
    const id = nextId++;
    instances.push({
      id, name: `Crimson #${id}`, group: 'modpacks', icon: 'avenue',
      ver: 'Minecraft 26.4', last: 'Never', dur: '0m', tot: '0m', all: '0h 0min',
    });
    selectedId = id;
    collapsed.delete('modpacks');
    renderGroups();
    renderInspector();
    const rect = winEl.getBoundingClientRect();
    burstBlood(ev.clientX - rect.left, ev.clientY - rect.top, 18);
    showToast(`Added Crimson #${id}`);
  });

  document.getElementById('btn-dup')?.addEventListener('click', () => {
    const inst = currentInst();
    if (!inst) return;
    const id = nextId++;
    instances.push({ ...inst, id, name: `${inst.name} Copy`, last: 'Never', dur: '0m' });
    selectedId = id;
    renderGroups();
    renderInspector();
    showToast(`Duplicated ${inst.name}`);
  });

  document.getElementById('btn-del')?.addEventListener('click', (ev) => {
    if (instances.length <= 1) return;
    const inst = currentInst();
    const rect = winEl.getBoundingClientRect();
    burstBlood(ev.clientX - rect.left, ev.clientY - rect.top, 28);
    instances = instances.filter((i) => i.id !== selectedId);
    selectedId = instances[0].id;
    if (runningId === inst.id) runningId = 0;
    renderGroups();
    renderInspector();
    showToast(`Deleted ${inst.name}`);
  });

  document.getElementById('btn-account')?.addEventListener('click', () => {
    accountIdx = (accountIdx + 1) % accounts.length;
    const el = document.getElementById('account-name');
    if (el) el.textContent = accounts[accountIdx];
    showToast(`Active account: ${accounts[accountIdx]}`);
  });

  document.getElementById('btn-cat')?.addEventListener('click', (ev) => {
    const rect = winEl.getBoundingClientRect();
    burstBlood(ev.clientX - rect.left, ev.clientY - rect.top, 16);
    showToast('MyBlood Crimson Mascot purrs');
  });

  document.querySelectorAll('[data-toast]').forEach((btn) => {
    btn.addEventListener('click', () => showToast(btn.dataset.toast));
  });

  document.querySelectorAll('[data-intensity-set]').forEach((btn) => {
    btn.addEventListener('click', () => {
      intensity = btn.dataset.intensitySet;
      document.body.dataset.intensity = intensity;
      document.querySelectorAll('[data-intensity-set]').forEach((b) => b.classList.toggle('is-on', b === btn));
      showToast(`Blood intensity: ${intensity}`);
    });
  });

  renderGroups();
  renderInspector();
})();
