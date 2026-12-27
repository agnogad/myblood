(() => {
  'use strict';

  /* ========================================================================
     HIGH-CRAFT PROCEDURAL ICON RENDERERS (PIXEL-ACCURATE MINECRAFT BLOCKS + ART)
     ======================================================================== */
  function hash2(x, y, seed) {
    let h = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0;
    h = ((h ^ (h >> 13)) * 1274126177) | 0;
    return ((h ^ (h >> 16)) >>> 0) / 4294967295;
  }

  function makePixelBlock(kind, size) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const g = c.getContext('2d');
    const cells = 16;
    const step = size / cells;

    if (kind === 'grass' || kind === 'dirt') {
      const dirtPal = ['#7d5539', '#6e492f', '#895e40', '#5f3d26', '#94684a', '#754e33'];
      const grassPal = ['#55a034', '#498e2b', '#62b03e', '#3f7d24', '#6ec047'];
      const fringe = [5, 4, 6, 5, 3, 5, 7, 5, 4, 6, 5, 4, 6, 7, 5, 4];
      for (let y = 0; y < cells; y++) {
        for (let x = 0; x < cells; x++) {
          const r = hash2(x, y, kind === 'grass' ? 11 : 29);
          let col;
          if (kind === 'grass' && y < fringe[x]) {
            col = grassPal[Math.floor(r * grassPal.length)];
          } else {
            col = dirtPal[Math.floor(r * dirtPal.length)];
            // Occasional tiny stone speck in dirt
            if (r > 0.91) col = '#8c837c';
          }
          g.fillStyle = col;
          g.fillRect(Math.floor(x * step), Math.floor(y * step), Math.ceil(step), Math.ceil(step));
        }
      }
      // Subtle top bevel sheen + bottom depth
      const topG = g.createLinearGradient(0, 0, 0, size);
      topG.addColorStop(0, 'rgba(255,255,255,0.18)');
      topG.addColorStop(0.22, 'rgba(255,255,255,0)');
      topG.addColorStop(0.75, 'rgba(0,0,0,0)');
      topG.addColorStop(1, 'rgba(0,0,0,0.28)');
      g.fillStyle = topG;
      g.fillRect(0, 0, size, size);
      return c;
    }

    if (kind === 'tnt') {
      const redPal = ['#cc2929', '#b81d1d', '#d83838', '#a11515'];
      for (let y = 0; y < cells; y++) {
        for (let x = 0; x < cells; x++) {
          const r = hash2(x, y, 71);
          if (y >= 5 && y <= 10) {
            g.fillStyle = (y === 5 || y === 10) ? '#d9d6d6' : '#f2efef';
          } else {
            const stripe = (x % 4 === 0) ? '#991212' : redPal[Math.floor(r * redPal.length)];
            g.fillStyle = stripe;
          }
          g.fillRect(Math.floor(x * step), Math.floor(y * step), Math.ceil(step), Math.ceil(step));
        }
      }
      g.fillStyle = '#151213';
      g.font = `900 ${Math.round(size * 0.30)}px "JetBrains Mono", monospace`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('TNT', size / 2, size * 0.52);
      const shade = g.createLinearGradient(0, 0, 0, size);
      shade.addColorStop(0, 'rgba(255,255,255,0.16)');
      shade.addColorStop(0.3, 'rgba(255,255,255,0)');
      shade.addColorStop(1, 'rgba(0,0,0,0.25)');
      g.fillStyle = shade;
      g.fillRect(0, 0, size, size);
      return c;
    }

    return null;
  }

  const SVG_ICONS = {
    fabric: () => `<svg viewBox="0 0 96 96">
      <defs>
        <linearGradient id="fab-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8bf7ff"/><stop offset="0.45" stop-color="#3cd7f3"/><stop offset="1" stop-color="#0fa2c4"/></linearGradient>
        <radialGradient id="fab-hi" cx="28%" cy="22%" r="65%"><stop offset="0" stop-color="rgba(255,255,255,0.65)"/><stop offset="1" stop-color="rgba(255,255,255,0)"/></radialGradient>
      </defs>
      <rect width="96" height="96" fill="url(#fab-bg)"/>
      <rect x="6" y="6" width="84" height="84" rx="12" fill="url(#fab-hi)" stroke="rgba(255,255,255,0.42)" stroke-width="3"/>
    </svg>`,

    quilt: () => `<svg viewBox="0 0 96 96">
      <defs>
        <linearGradient id="qlt-bg" x1="0.1" y1="0" x2="0.9" y2="1"><stop offset="0" stop-color="#fff48f"/><stop offset="0.45" stop-color="#f7ca2c"/><stop offset="1" stop-color="#c9890b"/></linearGradient>
        <radialGradient id="qlt-hi" cx="28%" cy="22%" r="68%"><stop offset="0" stop-color="rgba(255,255,245,0.7)"/><stop offset="1" stop-color="rgba(255,255,255,0)"/></radialGradient>
      </defs>
      <rect width="96" height="96" fill="url(#qlt-bg)"/>
      <rect x="6" y="6" width="84" height="84" rx="12" fill="url(#qlt-hi)" stroke="rgba(255,245,190,0.5)" stroke-width="3"/>
    </svg>`,

    neoforge: () => `<svg viewBox="0 0 96 96">
      <defs>
        <linearGradient id="nf-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f5f7"/><stop offset="1" stop-color="#cdd0d8"/></linearGradient>
      </defs>
      <rect width="96" height="96" fill="url(#nf-bg)"/>
      <g fill="#aeb2bd" opacity="0.55">
        <rect x="10" y="16" width="76" height="6" rx="3"/>
        <rect x="10" y="30" width="76" height="6" rx="3"/>
        <rect x="10" y="44" width="76" height="6" rx="3"/>
        <rect x="10" y="58" width="76" height="6" rx="3"/>
        <rect x="10" y="72" width="76" height="6" rx="3"/>
      </g>
      <g fill="rgba(255,255,255,0.7)">
        <rect x="10" y="14" width="76" height="2" rx="1"/>
        <rect x="10" y="28" width="76" height="2" rx="1"/>
        <rect x="10" y="42" width="76" height="2" rx="1"/>
        <rect x="10" y="56" width="76" height="2" rx="1"/>
        <rect x="10" y="70" width="76" height="2" rx="1"/>
      </g>
    </svg>`,

    cobblemon: () => `<svg viewBox="0 0 96 96">
      <rect width="96" height="96" fill="#18171a"/>
      <polygon points="48,14 78,31 78,65 48,82 18,65 18,31" fill="#232128"/>
      <polygon points="48,14 78,31 48,48 18,31" fill="#e12d44"/>
      <polygon points="18,31 48,48 48,82 18,65" fill="#1b1a20"/>
      <polygon points="78,31 48,48 48,82 78,65" fill="#e9e7ec"/>
      <path d="M18 46h60" stroke="#161419" stroke-width="6.5"/>
      <circle cx="48" cy="46" r="11" fill="#f5f3f6" stroke="#161419" stroke-width="5"/>
      <circle cx="48" cy="46" r="4.2" fill="#d91636"/>
    </svg>`,

    bettermc: () => `<svg viewBox="0 0 96 96">
      <defs>
        <linearGradient id="bmc-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#173852"/><stop offset="0.6" stop-color="#111d30"/><stop offset="1" stop-color="#0a0d16"/></linearGradient>
        <radialGradient id="bmc-glow" cx="50%" cy="38%" r="48%"><stop offset="0" stop-color="rgba(56,238,220,0.45)"/><stop offset="1" stop-color="rgba(56,238,220,0)"/></radialGradient>
      </defs>
      <rect width="96" height="96" fill="url(#bmc-bg)"/>
      <rect width="96" height="96" fill="url(#bmc-glow)"/>
      <path d="M0 72 22 58 46 68 72 52 96 68V96H0Z" fill="#0d1722"/>
      <text x="48" y="42" text-anchor="middle" font-family="Instrument Sans,sans-serif" font-weight="800" font-size="13.5" letter-spacing="0.4" fill="#c7fbff">BETTER</text>
      <text x="48" y="59" text-anchor="middle" font-family="Instrument Sans,sans-serif" font-weight="900" font-size="13" fill="#b47cff" stroke="#12091d" stroke-width="0.6">MINECRAFT</text>
    </svg>`,

    createplus: () => `<svg viewBox="0 0 96 96">
      <defs>
        <radialGradient id="cr-bg" cx="35%" cy="28%" r="72%"><stop offset="0" stop-color="#4e9ce6"/><stop offset="1" stop-color="#1c4a82"/></radialGradient>
      </defs>
      <rect width="96" height="96" fill="#1d1b1c"/>
      <circle cx="48" cy="48" r="42" fill="url(#cr-bg)" stroke="#dde9f8" stroke-width="3.5"/>
      <circle cx="48" cy="48" r="24" fill="none" stroke="#d99726" stroke-width="7.5" stroke-dasharray="9 5.2"/>
      <circle cx="48" cy="48" r="14" fill="#23578f" stroke="#f5c249" stroke-width="3.5"/>
      <path d="M31 65 65 31" stroke="#f5b83d" stroke-width="8.5" stroke-linecap="round"/>
      <path d="M31 65 65 31" stroke="#ffe194" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="72" cy="72" r="13" fill="#e11d3f" stroke="#1d1b1c" stroke-width="3"/>
      <path d="M72 66v12M66 72h12" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
    </svg>`,

    avenue: () => `<svg viewBox="0 0 96 96">
      <defs>
        <linearGradient id="av-brick" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#e3374f"/>
          <stop offset="55%" stop-color="#c61b34"/>
          <stop offset="100%" stop-color="#9b0e23"/>
        </linearGradient>
        <linearGradient id="av-mortar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f2e6e8"/>
          <stop offset="100%" stop-color="#d5c6c9"/>
        </linearGradient>
      </defs>
      <rect width="96" height="96" fill="url(#av-brick)"/>
      <!-- Subtle brick depth bevels -->
      <rect x="0" y="0" width="96" height="32" fill="rgba(255,255,255,0.08)"/>
      <rect x="0" y="64" width="96" height="32" fill="rgba(0,0,0,0.14)"/>
      <!-- Crisp classic mortar lines matching the reference Avenue brick -->
      <g fill="url(#av-mortar)">
        <rect x="0" y="29" width="96" height="8"/>
        <rect x="0" y="61" width="96" height="8"/>
        <rect x="44" y="0" width="8" height="30"/>
        <rect x="19" y="36" width="8" height="26"/>
        <rect x="69" y="36" width="8" height="26"/>
        <rect x="44" y="68" width="8" height="28"/>
      </g>
      <!-- Soft inner top glass highlight -->
      <rect x="0" y="0" width="96" height="96" fill="none" stroke="rgba(255,210,218,0.22)" stroke-width="3"/>
    </svg>`,

    rlcraft: () => `<svg viewBox="0 0 96 96">
      <defs>
        <linearGradient id="rl-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#456585"/><stop offset="0.52" stop-color="#e39d66"/><stop offset="1" stop-color="#5e342b"/></linearGradient>
      </defs>
      <rect width="96" height="96" fill="url(#rl-sky)"/>
      <circle cx="48" cy="54" r="14" fill="#ffe4a8" opacity="0.82"/>
      <path d="M0 78 24 58 46 70 72 52 96 72V96H0Z" fill="#2b1918"/>
      <text x="48" y="27" text-anchor="middle" font-family="JetBrains Mono,monospace" font-weight="900" font-size="16" fill="#fff4e6" stroke="#2a1210" stroke-width="1">RLCRAFT</text>
    </svg>`,

    bta: () => `<svg viewBox="0 0 96 96">
      <rect width="96" height="96" fill="#1d1b1c"/>
      <polygon points="48,10 82,29 82,67 48,86 14,67 14,29" fill="#351020" stroke="#e11d3f" stroke-width="4"/>
      <polygon points="48,18 75,33 75,63 48,78 21,63 21,33" fill="#240b15"/>
      <text x="48" y="55" text-anchor="middle" font-family="JetBrains Mono,monospace" font-weight="900" font-size="22" fill="#f7eef0">BTA!</text>
    </svg>`,

    fo: () => `<svg viewBox="0 0 96 96">
      <defs>
        <linearGradient id="fo-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ded1bc"/><stop offset="1" stop-color="#c3b49b"/></linearGradient>
      </defs>
      <rect width="96" height="96" fill="url(#fo-bg)"/>
      <text x="48" y="59" text-anchor="middle" font-family="JetBrains Mono,monospace" font-weight="800" font-size="36" fill="#231c19">FO</text>
    </svg>`,
  };

  function mountIcon(container, kind, size) {
    container.innerHTML = '';
    const px = makePixelBlock(kind, size * 2);
    if (px) {
      container.appendChild(px);
    } else {
      const fn = SVG_ICONS[kind] || SVG_ICONS.avenue;
      container.innerHTML = fn();
    }
  }

  /* ========================================================================
     3D ISOMETRIC MINECRAFT CHARACTER AVATAR (matches reference kdcMC bust)
     ======================================================================== */
  function drawMcAvatar(canvas) {
    if (!canvas) return;
    const g = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    g.clearRect(0, 0, w, h);

    // Torso (dark tactical jacket + crimson scarf)
    g.fillStyle = '#252629';
    g.beginPath();
    g.roundRect(38, 88, 68, 42, 10);
    g.fill();
    g.fillStyle = '#18181b';
    g.fillRect(38, 88, 18, 42);

    // Crimson scarf across chest (blood signature)
    g.fillStyle = '#c81432';
    g.beginPath();
    g.roundRect(46, 84, 52, 16, 4);
    g.fill();
    g.fillStyle = '#ff3654';
    g.fillRect(62, 92, 18, 22);

    // 3D Head — left shaded side face
    g.fillStyle = '#3c6e24';
    g.beginPath();
    g.moveTo(36, 30);
    g.lineTo(54, 22);
    g.lineTo(54, 82);
    g.lineTo(36, 74);
    g.closePath();
    g.fill();

    // 3D Head — top illuminated face
    g.fillStyle = '#6ec442';
    g.beginPath();
    g.moveTo(36, 30);
    g.lineTo(54, 22);
    g.lineTo(106, 28);
    g.lineTo(88, 38);
    g.closePath();
    g.fill();

    // 3D Head — front face with subtle pixel texture
    const fx = 50, fy = 32, fw = 54, fh = 54;
    const px = fw / 8;
    const greens = ['#57a632', '#4c962b', '#62b53b', '#448725'];
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        g.fillStyle = greens[Math.floor(hash2(x, y, 42) * greens.length)];
        g.fillRect(Math.floor(fx + x * px), Math.floor(fy + y * px), Math.ceil(px), Math.ceil(px));
      }
    }
    // Cool visor sunglasses / eyes with subtle crimson glint
    g.fillStyle = '#151417';
    g.fillRect(fx + px * 1, fy + px * 2.5, px * 2.4, px * 1.9);
    g.fillRect(fx + px * 4.6, fy + px * 2.5, px * 2.4, px * 1.9);
    g.fillStyle = '#2d2b31';
    g.fillRect(fx + px * 3.2, fy + px * 2.8, px * 1.6, px * 0.8);
    g.fillStyle = '#ff3b58';
    g.fillRect(fx + px * 1.6, fy + px * 3.1, px * 0.9, px * 0.7);
    g.fillRect(fx + px * 5.2, fy + px * 3.1, px * 0.9, px * 0.7);
    // Mouth shadow
    g.fillStyle = '#1d3612';
    g.fillRect(fx + px * 2.6, fy + px * 5.2, px * 2.8, px * 1.4);
  }
  drawMcAvatar(document.getElementById('mc-avatar'));

  /* ========================================================================
     DATA & UI STATE
     ======================================================================== */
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
    if (heroIcon) mountIcon(heroIcon, inst.icon, 100);
    if (heroTitle) heroTitle.textContent = inst.name;
    const isRun = runningId === inst.id;
    if (heroStatus) heroStatus.hidden = !isRun;
    if (btnPlay) btnPlay.classList.toggle('is-running', isRun);
    if (playIco) {
      playIco.innerHTML = isRun
        ? '<rect x="6" y="6" width="12" height="12" rx="2.5"/>'
        : '<path d="M8.4 5.9c0-1.15 1.25-1.85 2.22-1.24l8.85 5.65c.88.56.88 1.84 0 2.4l-8.85 5.65c-.97.62-2.22-.08-2.22-1.23V5.9Z"/>';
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
    groupsRoot.innerHTML = '';
    GROUPS.forEach((g) => {
      const list = instances.filter((it) => it.group === g.key);
      const sec = document.createElement('section');
      sec.className = `group-sec${collapsed.has(g.key) ? ' is-collapsed' : ''}`;
      sec.dataset.group = g.key;

      const hdr = document.createElement('button');
      hdr.type = 'button';
      hdr.className = 'group-hdr';
      hdr.dataset.toggleGroup = g.key;
      hdr.innerHTML = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m4.5 6.2 3.5 3.6 3.5-3.6"/></svg><span>${g.title}</span><span class="group-rule"></span>`;
      sec.appendChild(hdr);

      const grid = document.createElement('div');
      grid.className = 'inst-grid';
      list.forEach((it) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = `inst-card${it.id === selectedId ? ' is-selected' : ''}`;
        card.dataset.instId = String(it.id);

        const ic = document.createElement('span');
        ic.className = 'inst-icon';
        mountIcon(ic, it.icon, 52);

        const nm = document.createElement('span');
        nm.className = 'inst-name';
        nm.textContent = it.name;

        card.appendChild(ic);
        card.appendChild(nm);
        grid.appendChild(card);
      });
      sec.appendChild(grid);
      groupsRoot.appendChild(sec);
    });
  }

  /* ========================================================================
     AMBIENT LIQUID-BLOOD VEIN AURORA (behind the frosted window, cinematic!)
     ======================================================================== */
  const bgCanvas = document.getElementById('bg-veins');
  const bgCtx = bgCanvas ? bgCanvas.getContext('2d') : null;
  function resizeBg() {
    if (!bgCanvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    bgCanvas.width = Math.round(window.innerWidth * dpr);
    bgCanvas.height = Math.round(window.innerHeight * dpr);
    if (bgCtx) bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawAmbientVeins(1.4);
  }
  window.addEventListener('resize', resizeBg);

  function drawAmbientVeins(t) {
    if (!bgCtx || !bgCanvas) return;
    const w = window.innerWidth, h = window.innerHeight;
    bgCtx.clearRect(0, 0, w, h);

    // Realistic backlit branching arterial & capillary vessel network (drawn statically — 0% idle CPU/GPU)
    function drawVessel(x0, y0, angle, len, width, depth) {
      if (depth <= 0 || len < 14 || width < 0.7) return;
      const steps = 6;
      const pts = [[x0, y0]];
      let cx = x0, cy = y0, ang = angle;
      for (let s = 1; s <= steps; s++) {
        ang += Math.sin(s * 1.15 + depth * 2.1 + t) * 0.16;
        cx += Math.cos(ang) * (len / steps);
        cy += Math.sin(ang) * (len / steps);
        pts.push([cx, cy]);
      }

      const trace = () => {
        bgCtx.beginPath();
        bgCtx.moveTo(pts[0][0], pts[0][1]);
        for (let k = 1; k < pts.length; k++) bgCtx.lineTo(pts[k][0], pts[k][1]);
      };

      // Subsurface scatter maroon halo
      bgCtx.lineCap = 'round';
      bgCtx.lineJoin = 'round';
      trace();
      bgCtx.strokeStyle = 'rgba(138, 8, 30, 0.24)';
      bgCtx.lineWidth = width * 2.9;
      bgCtx.stroke();

      // Deep coagulated arterial core
      trace();
      bgCtx.strokeStyle = depth >= 3 ? 'rgba(196, 16, 46, 0.44)' : 'rgba(162, 12, 36, 0.34)';
      bgCtx.lineWidth = width;
      bgCtx.stroke();

      // Wet ruby inner highlight
      if (width > 2.2) {
        trace();
        bgCtx.strokeStyle = 'rgba(255, 118, 138, 0.22)';
        bgCtx.lineWidth = Math.max(0.8, width * 0.26);
        bgCtx.stroke();
      }

      // Organic bifurcation into finer capillaries
      const mid = pts[Math.floor(pts.length * 0.55)];
      drawVessel(mid[0], mid[1], ang + 0.42, len * 0.68, width * 0.60, depth - 1);
      drawVessel(cx, cy, ang - 0.28, len * 0.76, width * 0.66, depth - 1);
      if (depth >= 3) {
        drawVessel(cx, cy, ang + 0.34, len * 0.64, width * 0.54, depth - 1);
      }
    }

    // Major arterial trunks flowing cleanly behind the right frosted inspector
    drawVessel(w * 0.94, -10, Math.PI * 0.58, h * 0.36, 9.5, 4);
    drawVessel(w * 0.78, h + 12, -Math.PI * 0.44, h * 0.34, 8.2, 4);
    drawVessel(w * 0.64, -12, Math.PI * 0.52, h * 0.28, 5.5, 3);
  }
  resizeBg();

  /* ========================================================================
     INTERACTIVE MICRO-DROPLET BURST ENGINE (only triggers on actions — clean idle!)
     ======================================================================== */
  const fxCanvas = document.getElementById('blood-fx');
  const winEl = document.getElementById('launcher-win');
  const ctx = fxCanvas ? fxCanvas.getContext('2d') : null;
  const particles = [];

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

  let rafId = 0;
  let lastTs = 0;

  function emitCrimsonBurst(x, y, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 45 + Math.random() * 175;
      const maxL = 0.65 + Math.random() * 0.75;
      particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 52,
        r: 1.8 + Math.random() * 3.4,
        life: maxL,
        maxLife: maxL,
        dark: Math.random() > 0.45,
      });
    }
    if (!rafId) {
      lastTs = performance.now();
      rafId = requestAnimationFrame(loop);
    }
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;

    if (ctx && winEl) {
      const w = winEl.clientWidth, h = winEl.clientHeight;
      ctx.clearRect(0, 0, w, h);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        // Viscous blood gravity + slight air drag
        p.vx *= (1 - 1.15 * dt);
        p.vy += 460 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0 || p.y > h + 24) { particles.splice(i, 1); continue; }
        const a = Math.max(0, Math.min(1, p.life / p.maxLife));
        const speed = Math.hypot(p.vx, p.vy);
        const angle = Math.atan2(p.vy, p.vx);
        const stretch = Math.min(2.2, 1.0 + speed * 0.0045);

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(angle);
        ctx.scale(stretch, 1 / Math.sqrt(stretch));

        // Realistic wet arterial/venous droplet with translucent ruby edge & specular glint
        ctx.fillStyle = p.dark
          ? `rgba(118, 6, 24, ${(0.92 * a).toFixed(2)})`
          : `rgba(198, 16, 44, ${(0.88 * a).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(0, 0, p.r, 0, Math.PI * 2);
        ctx.fill();

        // Wet specular reflection highlight on each droplet
        ctx.fillStyle = `rgba(255, 212, 220, ${(0.52 * a).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(-p.r * 0.28, -p.r * 0.28, Math.max(0.65, p.r * 0.30), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    if (particles.length > 0) {
      rafId = requestAnimationFrame(loop);
    } else {
      rafId = 0;
    }
  }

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
      const rect = winEl.getBoundingClientRect();
      emitCrimsonBurst(ev.clientX - rect.left, ev.clientY - rect.top, 8);
      renderGroups();
      renderInspector();
    }
  });

  btnPlay?.addEventListener('click', (ev) => {
    const inst = currentInst();
    if (!inst) return;
    const rect = winEl.getBoundingClientRect();
    emitCrimsonBurst(ev.clientX - rect.left, ev.clientY - rect.top, 20);
    if (runningId === inst.id) {
      runningId = 0;
      showToast(`Stopped ${inst.name}`);
    } else {
      runningId = inst.id;
      showToast(`Launching ${inst.name} (${inst.ver})`);
    }
    renderInspector();
  });

  document.getElementById('btn-kill')?.addEventListener('click', (ev) => {
    if (runningId) {
      const rect = winEl.getBoundingClientRect();
      emitCrimsonBurst(ev.clientX - rect.left, ev.clientY - rect.top, 12);
      runningId = 0;
      renderInspector();
      showToast('Instance stopped');
    } else {
      showToast('No active instance');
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
    emitCrimsonBurst(ev.clientX - rect.left, ev.clientY - rect.top, 14);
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
    emitCrimsonBurst(ev.clientX - rect.left, ev.clientY - rect.top, 24);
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
    showToast(`Account: ${accounts[accountIdx]}`);
  });

  document.getElementById('btn-cat')?.addEventListener('click', () => {
    const next = document.body.dataset.blood === 'veins' ? 'arterial' : 'veins';
    document.body.dataset.blood = next;
    document.querySelectorAll('[data-blood-mode]').forEach((b) => b.classList.toggle('is-on', b.dataset.bloodMode === next));
    showToast(`Atmosphere: ${next}`);
  });

  document.querySelectorAll('[data-toast]').forEach((btn) => {
    btn.addEventListener('click', () => showToast(btn.dataset.toast));
  });

  document.querySelectorAll('[data-blood-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const m = btn.dataset.bloodMode;
      document.body.dataset.blood = m;
      document.querySelectorAll('[data-blood-mode]').forEach((b) => b.classList.toggle('is-on', b === btn));
    });
  });

  renderGroups();
  renderInspector();
})();
