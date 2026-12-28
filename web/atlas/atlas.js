/* MyBlood — Component Atlas
   Vanilla JS, no dependencies. Every workbench mirrors the transitions of its
   Blood module (date.blood, picker.blood + fuzzy.blood, color_picker.blood,
   number_field.blood) so the browser and the native UI agree. */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const DS = ['material3', 'glass', 'fluent', 'monochrome', 'brutalist'];
  const MODES = ['dark', 'light'];
  const DS_LABEL = { material3: 'Material 3', glass: 'Liquid Glass', fluent: 'Fluent', monochrome: 'Monochrome', brutalist: 'Brutalist' };
  const MODE_LABEL = { dark: 'Dark', light: 'Light' };

  /* ---------- shared toast + clipboard ---------- */
  const pageToast = $('#at-page-toast');
  let pageToastTimer = 0;
  function showToast(message) {
    if (!pageToast) return;
    pageToast.textContent = message;
    pageToast.classList.add('is-on');
    clearTimeout(pageToastTimer);
    pageToastTimer = setTimeout(() => pageToast.classList.remove('is-on'), 1900);
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) { /* fall through to execCommand */ }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (_) {
      return false;
    }
  }

  function flashCopied(btn) {
    if (!btn) return;
    btn.classList.add('is-copied');
    const use = $('use', btn);
    if (use) use.setAttribute('href', '#i-check');
    clearTimeout(btn._copyTimer);
    btn._copyTimer = setTimeout(() => {
      btn.classList.remove('is-copied');
      if (use) use.setAttribute('href', '#i-copy');
    }, 1500);
  }

  /* ---------- mobile menu ---------- */
  const burger = $('#nav-burger');
  const mobileMenu = $('#mobile-menu');
  let menuOpen = false;
  let menuReturnFocus = null;

  function menuFocusables() {
    if (!mobileMenu) return [];
    return $$('a[href], button:not([disabled])', mobileMenu).filter((el) => el.offsetParent !== null || el === document.activeElement);
  }
  function setMenu(open) {
    if (!burger || !mobileMenu) return;
    menuOpen = open;
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mobileMenu.classList.toggle('is-open', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('menu-open', open);
    if (open) {
      menuReturnFocus = document.activeElement;
      const first = menuFocusables()[0];
      if (first) first.focus({ preventScroll: true });
    } else {
      if (menuReturnFocus && typeof menuReturnFocus.focus === 'function') menuReturnFocus.focus({ preventScroll: true });
      menuReturnFocus = null;
    }
  }
  if (burger && mobileMenu) {
    burger.addEventListener('click', () => setMenu(!menuOpen));
    $$('a', mobileMenu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', (event) => {
      if (!menuOpen) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        setMenu(false);
        return;
      }
      if (event.key === 'Tab') {
        const items = menuFocusables();
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ---------- nav scroll state + active chapter ---------- */
  const nav = $('#nav');
  const navLinks = $$('.nav-links a[href^="#"]');
  const chapterIds = ['gallery', 'workbenches', 'matrix', 'a11y', 'api'];
  let navRaf = 0;
  function updateNav() {
    navRaf = 0;
    if (nav) nav.classList.toggle('is-scrolled', window.scrollY > 12);
    const probe = window.scrollY + (parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'), 10) || 78) + 130;
    let current = '';
    for (const id of chapterIds) {
      const el = document.getElementById(id);
      if (el && el.offsetTop <= probe) current = id;
    }
    navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${current}`));
  }
  function requestNavUpdate() {
    if (!navRaf) navRaf = requestAnimationFrame(updateNav);
  }
  window.addEventListener('scroll', requestNavUpdate, { passive: true });
  window.addEventListener('resize', () => {
    if (menuOpen && window.innerWidth > 980) setMenu(false);
    requestNavUpdate();
  }, { passive: true });

  /* ---------- copy buttons ---------- */
  $$('[data-copy-target]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const target = document.getElementById(btn.getAttribute('data-copy-target'));
      if (!target) return;
      const ok = await copyText(target.textContent || '');
      if (ok) {
        flashCopied(btn);
        const id = target.id.replace(/^snip-/, '');
        showToast(`Copied ${id} snippet`);
      } else {
        showToast('Copy unavailable — select the code manually');
      }
    });
  });

  /* ==========================================================================
     SKIN SWITCHER — every gallery stage + workbench follows one DS × mode
     ========================================================================== */
  const skin = { ds: 'material3', mode: 'dark' };
  const galleryState = { query: '', cat: 'all' };

  function skinTargets() {
    return $$('.at-stage[data-ds][data-mode], .at-bench[data-ds][data-mode]');
  }
  function applySkin() {
    skinTargets().forEach((el) => {
      el.dataset.ds = skin.ds;
      el.dataset.mode = skin.mode;
      const tag = $('[data-stage-tag]', el);
      if (tag) tag.textContent = `${DS_LABEL[skin.ds]} · ${MODE_LABEL[skin.mode]}`;
    });
    $$('[data-dsf]').forEach((b) => {
      const on = b.dataset.dsf === skin.ds;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    $$('[data-modef]').forEach((b) => {
      const on = b.dataset.modef === skin.mode;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    });
  }
  $$('[data-dsf]').forEach((b) => b.addEventListener('click', () => {
    if (DS.includes(b.dataset.dsf)) {
      skin.ds = b.dataset.dsf;
      applySkin();
    }
  }));
  $$('[data-modef]').forEach((b) => b.addEventListener('click', () => {
    if (MODES.includes(b.dataset.modef)) {
      skin.mode = b.dataset.modef;
      applySkin();
    }
  }));

  /* ==========================================================================
     GALLERY — filter, code toggles, specimen interactions
     ========================================================================== */
  const cards = $$('.at-card');
  const atlasSearch = $('#atlas-search');
  const atlasClear = $('#atlas-search-clear');
  const atlasCount = $('#atlas-count');
  const atlasEmpty = $('#atlas-empty');
  const atlasReset = $('#atlas-reset');

  function filterGallery() {
    const tokens = galleryState.query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let shown = 0;
    cards.forEach((card) => {
      const haystack = `${card.dataset.keywords || ''} ${card.textContent || ''}`.toLowerCase();
      const catOk = galleryState.cat === 'all' || card.dataset.cat === galleryState.cat;
      const queryOk = tokens.every((t) => haystack.includes(t));
      const visible = catOk && queryOk;
      card.hidden = !visible;
      if (visible) shown += 1;
    });
    if (atlasCount) atlasCount.textContent = `Showing ${shown} of ${cards.length} specimens`;
    if (atlasEmpty) atlasEmpty.hidden = shown !== 0;
    if (atlasClear) atlasClear.hidden = galleryState.query.length === 0;
    $$('.at-cat').forEach((b) => {
      const on = b.dataset.catf === galleryState.cat;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    });
  }
  if (atlasSearch) {
    atlasSearch.addEventListener('input', () => {
      galleryState.query = atlasSearch.value;
      filterGallery();
    });
    atlasSearch.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && atlasSearch.value) {
        e.preventDefault();
        atlasSearch.value = '';
        galleryState.query = '';
        filterGallery();
      }
    });
  }
  if (atlasClear) atlasClear.addEventListener('click', () => {
    if (atlasSearch) atlasSearch.value = '';
    galleryState.query = '';
    filterGallery();
    if (atlasSearch) atlasSearch.focus();
  });
  $$('.at-cat').forEach((b) => b.addEventListener('click', () => {
    galleryState.cat = b.dataset.catf || 'all';
    filterGallery();
  }));
  if (atlasReset) atlasReset.addEventListener('click', () => {
    galleryState.query = '';
    galleryState.cat = 'all';
    if (atlasSearch) atlasSearch.value = '';
    filterGallery();
    if (atlasSearch) atlasSearch.focus();
  });

  $$('.at-code-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.getAttribute('aria-controls') || '');
      if (!target) return;
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      target.hidden = !open;
    });
  });

  /* Data-say buttons and demo actions */
  $$('[data-say]').forEach((btn) => btn.addEventListener('click', () => {
    const stage = btn.closest('.at-stage');
    const status = stage && $('.at-inline-status', stage);
    if (status) status.textContent = btn.dataset.say;
  }));

  /* Chips */
  $$('[data-chip-group]').forEach((group) => {
    const stage = group.closest('.at-stage');
    const status = stage && $('.at-inline-status', stage);
    group.addEventListener('click', (event) => {
      const chip = event.target.closest('.chip');
      if (!chip || !group.contains(chip)) return;
      $$('.chip', group).forEach((c) => {
        const on = c === chip;
        c.classList.toggle('is-on', on);
        c.setAttribute('aria-pressed', String(on));
      });
      if (status) status.textContent = `${group.dataset.label || 'Selected'} · ${chip.dataset.label || chip.textContent.trim()}`;
    });
  });

  /* Switches */
  function syncSwitchStatus(stage) {
    if (!stage) return;
    const switches = $$('.switch[role="switch"]', stage);
    if (!switches.length) return;
    const status = $('.at-inline-status', stage);
    if (!status) return;
    const parts = switches.map((sw) => {
      const row = sw.closest('.at-switch-row');
      const label = row && $('b', row) ? $('b', row).textContent.trim() : (sw.getAttribute('aria-label') || 'Switch');
      return `${label} ${sw.getAttribute('aria-checked') === 'true' ? 'on' : 'off'}`;
    });
    status.textContent = parts.join(' · ');
  }
  $$('.at-stage .switch[role="switch"]').forEach((sw) => {
    sw.addEventListener('click', () => {
      const on = sw.getAttribute('aria-checked') !== 'true';
      sw.setAttribute('aria-checked', String(on));
      sw.classList.toggle('is-on', on);
      syncSwitchStatus(sw.closest('.at-stage'));
    });
  });

  /* Checkboxes & radios */
  function syncChoiceStatus(stage) {
    if (!stage) return;
    const status = $('.at-inline-status', stage);
    if (!status) return;
    const checks = $$('[data-check]', stage).filter((b) => b.getAttribute('aria-checked') === 'true').map((b) => b.dataset.label || b.textContent.trim());
    const radioGroup = $('[data-radio-group]', stage);
    const radio = radioGroup && $('[data-radio][aria-checked="true"]', radioGroup);
    const parts = [];
    parts.push(checks.length ? checks.join(', ') : 'No alerts');
    if (radioGroup) parts.push(`${radioGroup.dataset.label || 'Route'} ${radio ? (radio.dataset.label || radio.textContent.trim()) : 'None'}`);
    status.textContent = parts.join(' · ');
  }
  $$('[data-check]').forEach((btn) => btn.addEventListener('click', () => {
    const on = btn.getAttribute('aria-checked') !== 'true';
    btn.setAttribute('aria-checked', String(on));
    const box = $('.check', btn);
    if (box) box.classList.toggle('is-on', on);
    syncChoiceStatus(btn.closest('.at-stage'));
  }));

  function selectRadio(btn, focus) {
    const group = btn.closest('[data-radio-group]');
    if (!group) return;
    $$('[data-radio]', group).forEach((r) => {
      const on = r === btn;
      r.setAttribute('aria-checked', String(on));
      r.setAttribute('tabindex', on ? '0' : '-1');
      const dot = $('.radio', r);
      if (dot) dot.classList.toggle('is-on', on);
    });
    if (focus) btn.focus();
    syncChoiceStatus(group.closest('.at-stage'));
  }
  $$('[data-radio-group]').forEach((group) => {
    const radios = $$('[data-radio]', group);
    radios.forEach((r, i) => {
      r.setAttribute('tabindex', r.getAttribute('aria-checked') === 'true' ? '0' : '-1');
      r.addEventListener('click', () => selectRadio(r, false));
    });
    group.addEventListener('keydown', (event) => {
      const key = event.key;
      if (!['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End'].includes(key)) return;
      event.preventDefault();
      let idx = radios.indexOf(document.activeElement);
      if (idx < 0) idx = radios.findIndex((r) => r.getAttribute('aria-checked') === 'true');
      if (key === 'Home') idx = 0;
      else if (key === 'End') idx = radios.length - 1;
      else if (key === 'ArrowDown' || key === 'ArrowRight') idx = (idx + 1 + radios.length) % radios.length;
      else idx = (idx - 1 + radios.length) % radios.length;
      selectRadio(radios[idx], true);
    });
  });

  /* Segmented controls inside gallery (data-seg) */
  $$('[data-seg]').forEach((group) => {
    const stage = group.closest('.at-stage');
    const status = stage && $('.at-inline-status', stage);
    group.addEventListener('click', (event) => {
      const btn = event.target.closest('button');
      if (!btn || !group.contains(btn)) return;
      $$('button', group).forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', String(on));
      });
      if (status) status.textContent = `${group.dataset.label || 'Selected'} · ${btn.dataset.label || btn.textContent.trim()}`;
    });
  });

  /* Native range specimen */
  function paintRange(input) {
    const min = Number(input.min || 0), max = Number(input.max || 100), val = Number(input.value || 0);
    const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
    input.style.setProperty('--fill', `${clamp(pct, 0, 100)}%`);
    const outId = input.dataset.rangeOut;
    if (outId) {
      const out = document.getElementById(outId);
      if (out) out.textContent = `${Math.round(val)}%`;
      const stage = input.closest('.at-stage');
      const status = stage && $('.at-inline-status', stage);
      if (status) status.textContent = `Flow rate set to ${Math.round(val)}% · drag or use arrow keys`;
    }
  }
  $$('input.range').forEach((input) => {
    if (input.closest('#cp-channels')) return;
    paintRange(input);
    input.addEventListener('input', () => paintRange(input));
  });

  /* Sample text fields */
  const sampleName = $('#at-sample-name');
  if (sampleName) sampleName.addEventListener('input', () => {
    const stage = sampleName.closest('.at-stage');
    const status = stage && $('.at-inline-status', stage);
    if (status) status.textContent = sampleName.value.trim() ? `Study name · ${sampleName.value.trim()}` : 'Study name is empty';
  });
  const sampleSearch = $('#at-sample-search');
  if (sampleSearch) sampleSearch.addEventListener('input', () => {
    const stage = sampleSearch.closest('.at-stage');
    const status = stage && $('.at-inline-status', stage);
    const q = sampleSearch.value.trim();
    if (status) status.textContent = q ? `Searching archive for “${q}”` : 'Type to edit — values stay local to this specimen';
  });

  /* Rating */
  const RATING_WORDS = { 0: 'Unrated', 1: 'Needs review', 2: 'Warming', 3: 'Steady', 4: 'A cut above', 5: 'Transfusion-grade' };
  $$('[data-rating]').forEach((group) => {
    const buttons = $$('button', group);
    const stage = group.closest('.at-stage');
    const status = stage && $('.at-inline-status', stage);
    function paint(value) {
      group.dataset.rating = String(value);
      buttons.forEach((b, i) => {
        const n = i + 1;
        b.classList.toggle('is-on', n <= value);
        b.setAttribute('aria-pressed', String(n === value));
      });
      if (status) status.textContent = `${value} of 5 · ${RATING_WORDS[value] || 'Unrated'}`;
    }
    buttons.forEach((b, i) => b.addEventListener('click', () => paint(i + 1)));
    paint(Number(group.dataset.rating) || 0);
  });

  /* Password strength — exact password_strength_score from cui_kit.blood */
  const passInput = $('#at-pass');
  function passwordScore(pwd) {
    if (!pwd.length) return 0;
    let upper = false, lower = false, digit = false, sym = false;
    for (let i = 0; i < pwd.length; i++) {
      const code = pwd.charCodeAt(i);
      if (code >= 65 && code <= 90) upper = true;
      else if (code >= 97 && code <= 122) lower = true;
      else if (code >= 48 && code <= 57) digit = true;
      else if (!/\s/.test(pwd[i])) sym = true;
    }
    let score = 0;
    if (pwd.length >= 8) score += 1;
    if (upper && lower) score += 1;
    if (digit) score += 1;
    if (sym || pwd.length >= 12) score += 1;
    return score;
  }
  function passwordLabel(score) { return ['Empty', 'Weak', 'Fair', 'Good', 'Strong'][score] || 'Strong'; }
  function paintPassword() {
    if (!passInput) return;
    const score = passwordScore(passInput.value);
    const bars = $$('#pass-bars i');
    bars.forEach((bar, i) => bar.classList.toggle('is-on', i < score));
    const label = $('#pass-strength-label');
    if (label) label.textContent = `Strength · ${passwordLabel(score)} (${score}/4)`;
  }
  if (passInput) {
    passInput.addEventListener('input', paintPassword);
    paintPassword();
  }

  /* Progress demo */
  let progressValue = 64;
  const progBtn = $('#at-prog-btn');
  function paintProgress() {
    const bar = $('#at-prog');
    const val = $('#at-prog-val');
    if (bar) {
      const fill = $('i', bar);
      if (fill) fill.style.setProperty('--val', `${progressValue}%`);
      bar.setAttribute('aria-valuenow', String(progressValue));
    }
    if (val) val.textContent = `${progressValue}%`;
  }
  if (progBtn) progBtn.addEventListener('click', () => {
    progressValue = progressValue >= 100 ? 8 : Math.min(100, progressValue + 8);
    paintProgress();
  });

  /* Toast specimen */
  const toastDemo = $('#at-toast-demo');
  const toastText = $('#at-toast-text');
  let toastDemoTimer = 0;
  function fireDemoToast(message) {
    if (!toastDemo || !toastText) return;
    toastText.textContent = message;
    toastDemo.classList.add('is-on');
    clearTimeout(toastDemoTimer);
    toastDemoTimer = setTimeout(() => toastDemo.classList.remove('is-on'), 2600);
  }
  const toastBtn = $('#at-toast-btn');
  if (toastBtn) toastBtn.addEventListener('click', () => fireDemoToast('Pulse committed to the log'));
  const snackBtn = $('#at-snack-btn');
  if (snackBtn) snackBtn.addEventListener('click', () => fireDemoToast('Snackbar queued · export ready'));

  /* Menu item specimen */
  $$('[data-menu]').forEach((menu) => {
    const stage = menu.closest('.at-stage');
    const status = stage && $('.at-inline-status', stage);
    menu.addEventListener('click', (event) => {
      const item = event.target.closest('.at-menu-item');
      if (!item || !menu.contains(item) || item.disabled) return;
      $$('.at-menu-item', menu).forEach((m) => {
        const on = m === item;
        m.classList.toggle('is-on', on);
        m.setAttribute('aria-pressed', String(on));
      });
      if (status) status.textContent = `Action · ${item.dataset.label || item.textContent.trim()}`;
    });
  });

  /* Pagination specimen */
  const pager = { page: 1, total: 5 };
  function paintPager() {
    const pages = $('#at-pages');
    const prev = $('#at-page-prev');
    const next = $('#at-page-next');
    const status = $('#at-page-status');
    if (pages) {
      $$('.at-page', pages).forEach((b, i) => {
        const on = i + 1 === pager.page;
        b.classList.toggle('is-on', on);
        if (on) b.setAttribute('aria-current', 'page');
        else b.removeAttribute('aria-current');
      });
    }
    if (prev) prev.disabled = pager.page <= 1;
    if (next) next.disabled = pager.page >= pager.total;
    if (status) status.textContent = `Page ${pager.page} of ${pager.total}`;
  }
  const pagePrev = $('#at-page-prev');
  const pageNext = $('#at-page-next');
  if (pagePrev) pagePrev.addEventListener('click', () => { if (pager.page > 1) { pager.page -= 1; paintPager(); } });
  if (pageNext) pageNext.addEventListener('click', () => { if (pager.page < pager.total) { pager.page += 1; paintPager(); } });
  const atPages = $('#at-pages');
  if (atPages) atPages.addEventListener('click', (event) => {
    const btn = event.target.closest('.at-page');
    if (!btn) return;
    const idx = $$('.at-page', atPages).indexOf(btn);
    if (idx >= 0) { pager.page = idx + 1; paintPager(); }
  });
  paintPager();

  /* ==========================================================================
     WORKBENCH B.01 — Civil calendar (date.blood)
     ========================================================================== */
  function isLeapYear(y) { return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; }
  function daysInMonth(y, m) {
    if (m === 2) return isLeapYear(y) ? 29 : 28;
    return (m === 4 || m === 6 || m === 9 || m === 11) ? 30 : 31;
  }
  const floorDiv = (a, b) => Math.floor(a / b);
  const floorMod = (a, b) => a - floorDiv(a, b) * b;
  function toDays(d) {
    const yy = d.m <= 2 ? d.y - 1 : d.y;
    const era = floorDiv(yy, 400);
    const yoe = yy - era * 400;
    const mp = d.m > 2 ? d.m - 3 : d.m + 9;
    const doy = Math.floor((153 * mp + 2) / 5) + d.d - 1;
    const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
    return era * 146097 + doe - 719468;
  }
  function fromDays(z) {
    const zz = z + 719468;
    const era = floorDiv(zz, 146097);
    const doe = zz - era * 146097;
    const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
    const y = yoe + era * 400;
    const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
    const mp = Math.floor((5 * doy + 2) / 153);
    const d = doy - Math.floor((153 * mp + 2) / 5) + 1;
    const m = mp < 10 ? mp + 3 : mp - 9;
    const year = m <= 2 ? y + 1 : y;
    if (year < 1 || year > 9999) return null;
    return { y: year, m, d };
  }
  const addDays = (d, n) => fromDays(toDays(d) + n);
  function addMonths(d, delta) {
    const total = d.y * 12 + d.m - 1 + delta;
    const y = floorDiv(total, 12);
    const m = total - y * 12 + 1;
    if (y < 1 || y > 9999) return null;
    const maxDay = daysInMonth(y, m);
    return { y, m, d: Math.min(d.d, maxDay) };
  }
  const weekdayIndex = (d) => floorMod(toDays(d) + 3, 7);
  const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const sameDate = (a, b) => !!a && !!b && a.y === b.y && a.m === b.m && a.d === b.d;
  const pad2 = (n) => String(n).padStart(2, '0');
  const isoDate = (d) => `${String(d.y).padStart(4, '0')}-${pad2(d.m)}-${pad2(d.d)}`;
  function parseIsoDate(text) {
    const p = String(text).split('-').map(Number);
    return p.length === 3 ? { y: p[0], m: p[1], d: p[2] } : null;
  }
  function dayOfYear(d) { return toDays(d) - toDays({ y: d.y, m: 1, d: 1 }) + 1; }
  function rangeBetween(a, b) { return toDays(a) <= toDays(b) ? { first: a, last: b } : { first: b, last: a }; }
  function inRange(d, r) { return !!r && toDays(d) >= toDays(r.first) && toDays(d) <= toDays(r.last); }
  const rangeDays = (r) => toDays(r.last) - toDays(r.first) + 1;

  const calGrid = $('#cal-grid');
  const calState = (() => {
    const now = new Date();
    const today = { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() };
    if (today.y < 1) today.y = 1;
    if (today.y > 9999) today.y = 9999;
    return { mode: 'single', viewYear: today.y, viewMonth: today.m, focused: today, selected: today, anchor: null, hover: null, range: null, today };
  })();

  function calVisibleRange() {
    if (calState.mode !== 'range') return null;
    if (calState.anchor) {
      const end = calState.hover || calState.anchor;
      return rangeBetween(calState.anchor, end);
    }
    return calState.range;
  }
  function paintCalendarReadout() {
    const st = calState;
    const set = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; };
    const heading = $('#cal-month');
    if (heading) heading.textContent = `${MONTHS[st.viewMonth - 1]} ${st.viewYear}`;
    let selection = '—';
    if (st.mode === 'single') {
      selection = st.selected ? isoDate(st.selected) : '—';
    } else if (st.range) {
      selection = `${isoDate(st.range.first)} → ${isoDate(st.range.last)}`;
    } else if (st.anchor) {
      selection = `${isoDate(st.anchor)} → pick end`;
    }
    set('cal-selection', selection);
    const vr = calVisibleRange();
    let span = '—';
    if (st.mode === 'single') {
      if (st.selected) span = '1 day';
    } else if (vr) {
      const n = rangeDays(vr);
      span = `${n} ${n === 1 ? 'day' : 'days'}${st.anchor ? ' preview' : ''}`;
    }
    set('cal-span', span);
    set('cal-weekday', WEEKDAYS[weekdayIndex(st.focused)]);
    set('cal-doy', `${dayOfYear(st.focused)} / ${isLeapYear(st.focused.y) ? 366 : 365}`);
    set('cal-quarter', `Q${Math.floor((st.focused.m - 1) / 3) + 1}`);
    set('cal-anchor', st.anchor ? isoDate(st.anchor) : 'none');
    $$('#cal-mode button').forEach((b) => {
      const on = b.dataset.calMode === st.mode;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    });
  }
  function focusCalendarCell() {
    if (!calGrid) return;
    const target = $('[data-focus="true"]', calGrid);
    if (target) target.focus({ preventScroll: true });
  }
  function renderCalendar() {
    if (!calGrid) return;
    const st = calState;
    const first = { y: st.viewYear, m: st.viewMonth, d: 1 };
    const lead = weekdayIndex(first);
    const start = addDays(first, -lead);
    const vr = calVisibleRange();
    const focusDate = (() => {
      // Keep the roving tab stop inside the displayed six-week window.
      for (let i = 0; i < 42; i++) {
        const d = addDays(start, i);
        if (d && sameDate(d, st.focused)) return st.focused;
      }
      return first;
    })();
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 42; i++) {
      const d = addDays(start, i);
      if (!d) continue;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'at-cal-day';
      btn.dataset.date = isoDate(d);
      btn.textContent = String(d.d);
      if (d.m !== st.viewMonth) btn.classList.add('is-out');
      if (sameDate(d, st.today)) btn.classList.add('is-today');
      let pressed = false;
      if (st.mode === 'single') {
        if (sameDate(d, st.selected)) { btn.classList.add('is-sel'); pressed = true; }
      } else if (vr && inRange(d, vr)) {
        const isFirst = sameDate(d, vr.first);
        const isLast = sameDate(d, vr.last);
        if (isFirst || isLast) {
          btn.classList.add('is-edge');
          pressed = true;
        } else {
          btn.classList.add('is-in-range');
        }
        if (st.anchor && sameDate(d, st.anchor)) btn.classList.add('is-anchor');
        if (st.anchor && !sameDate(d, st.anchor) && isLast) btn.classList.add('is-hover');
      }
      if (sameDate(d, focusDate)) {
        btn.dataset.focus = 'true';
        btn.tabIndex = 0;
      } else {
        btn.tabIndex = -1;
      }
      btn.setAttribute('aria-pressed', String(pressed));
      btn.setAttribute('aria-label', `${MONTHS[d.m - 1]} ${d.d}, ${d.y}${sameDate(d, st.today) ? ' (today)' : ''}`);
      frag.appendChild(btn);
    }
    calGrid.replaceChildren(frag);
    paintCalendarReadout();
  }
  function chooseCalendarDate(d, focusAfter = true) {
    const st = calState;
    st.focused = d;
    st.viewYear = d.y;
    st.viewMonth = d.m;
    if (st.mode === 'single') {
      st.selected = d;
    } else if (st.anchor) {
      st.range = rangeBetween(st.anchor, d);
      st.anchor = null;
      st.hover = null;
    } else {
      st.anchor = d;
      st.range = null;
      st.hover = null;
    }
    renderCalendar();
    if (focusAfter) focusCalendarCell();
  }
  if (calGrid) {
    calGrid.addEventListener('click', (event) => {
      const btn = event.target.closest('.at-cal-day');
      if (!btn) return;
      const d = parseIsoDate(btn.dataset.date);
      if (d) chooseCalendarDate(d, true);
    });
    calGrid.addEventListener('pointerover', (event) => {
      if (calState.mode !== 'range' || !calState.anchor) return;
      const btn = event.target.closest('.at-cal-day');
      if (!btn) return;
      const d = parseIsoDate(btn.dataset.date);
      if (!d || sameDate(d, calState.hover)) return;
      calState.hover = d;
      renderCalendar();
    });
    calGrid.addEventListener('pointerleave', () => {
      if (calState.mode === 'range' && calState.anchor && calState.hover) {
        calState.hover = null;
        renderCalendar();
      }
    });
    calGrid.addEventListener('keydown', (event) => {
      const btn = event.target.closest('.at-cal-day');
      if (!btn) return;
      let d = parseIsoDate(btn.dataset.date);
      if (!d) return;
      let handled = true;
      switch (event.key) {
        case 'ArrowLeft': d = addDays(d, -1) || d; break;
        case 'ArrowRight': d = addDays(d, 1) || d; break;
        case 'ArrowUp': d = addDays(d, -7) || d; break;
        case 'ArrowDown': d = addDays(d, 7) || d; break;
        case 'Home': d = addDays(d, -weekdayIndex(d)) || d; break;
        case 'End': d = addDays(d, 6 - weekdayIndex(d)) || d; break;
        case 'PageUp': d = addMonths(d, -1) || d; break;
        case 'PageDown': d = addMonths(d, 1) || d; break;
        default: handled = false;
      }
      if (!handled) return;
      event.preventDefault();
      calState.focused = d;
      calState.viewYear = d.y;
      calState.viewMonth = d.m;
      renderCalendar();
      focusCalendarCell();
    });
  }
  const calModeGroup = $('#cal-mode');
  if (calModeGroup) calModeGroup.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-cal-mode]');
    if (!btn) return;
    const nextMode = btn.dataset.calMode;
    if (nextMode === calState.mode) return;
    calState.mode = nextMode;
    if (nextMode === 'single') {
      calState.anchor = null;
      calState.hover = null;
      calState.range = null;
      if (!calState.selected) calState.selected = calState.focused;
    } else {
      calState.selected = null;
      calState.anchor = null;
      calState.hover = null;
      calState.range = null;
    }
    renderCalendar();
  });
  const calPrev = $('#cal-prev');
  if (calPrev) calPrev.addEventListener('click', () => {
    const moved = addMonths({ y: calState.viewYear, m: calState.viewMonth, d: 1 }, -1);
    if (moved) { calState.viewYear = moved.y; calState.viewMonth = moved.m; renderCalendar(); }
  });
  const calNext = $('#cal-next');
  if (calNext) calNext.addEventListener('click', () => {
    const moved = addMonths({ y: calState.viewYear, m: calState.viewMonth, d: 1 }, 1);
    if (moved) { calState.viewYear = moved.y; calState.viewMonth = moved.m; renderCalendar(); }
  });
  const calToday = $('#cal-today');
  if (calToday) calToday.addEventListener('click', () => {
    const t = calState.today;
    calState.focused = t;
    calState.viewYear = t.y;
    calState.viewMonth = t.m;
    if (calState.mode === 'single') {
      calState.selected = t;
    } else {
      calState.anchor = null;
      calState.range = null;
      calState.hover = null;
    }
    renderCalendar();
    focusCalendarCell();
  });
  const calClear = $('#cal-clear');
  if (calClear) calClear.addEventListener('click', () => {
    calState.selected = null;
    calState.anchor = null;
    calState.range = null;
    calState.hover = null;
    renderCalendar();
  });
  renderCalendar();

  /* ==========================================================================
     WORKBENCH B.02 — Searchable picker (picker.blood + fuzzy.blood)
     ========================================================================== */
  const PICKER_OPTIONS = [
    { value: 'crimson', label: 'Crimson', keywords: 'artery blood red primary #C8102E', group: 'Brand' },
    { value: 'venous', label: 'Venous', keywords: 'deep wine burgundy #8E0C22', group: 'Brand' },
    { value: 'plasma', label: 'Plasma', keywords: 'yellow acid electric #FFE500', group: 'Brand' },
    { value: 'arterial', label: 'Arterial', keywords: 'bright pulse scarlet #FF3B52', group: 'Brand' },
    { value: 'ember', label: 'Ember', keywords: 'warm coral orange #FF8A68', group: 'Brand' },
    { value: 'bone', label: 'Bone', keywords: 'warm paper light text #F3E9E2', group: 'Neutral' },
    { value: 'ink', label: 'Ink', keywords: 'dark black background #070203', group: 'Neutral' },
    { value: 'muted', label: 'Muted', keywords: 'taupe gray secondary #A48C89', group: 'Neutral' },
    { value: 'surface', label: 'Surface', keywords: 'card elevated container panel', group: 'Token' },
    { value: 'outline', label: 'Outline', keywords: 'border hairline stroke edge', group: 'Token' },
    { value: 'pill', label: 'Pill', keywords: 'rounded capsule badge radius', group: 'Token' },
    { value: 'focus', label: 'Focus', keywords: 'ring accessibility keyboard outline', group: 'Token' },
    { value: 'radius', label: 'Radius', keywords: 'corner rounding curve', group: 'Token' },
    { value: 'density', label: 'Density', keywords: 'compact spacing layout rhythm', group: 'Token' },
    { value: 'legacy-wine', label: 'Legacy Wine', keywords: 'deprecated old wine', group: 'Archive', disabled: true },
  ];

  function fuzzyScore(query, candidate) {
    const q = String(query).toLowerCase();
    const c = String(candidate).toLowerCase();
    if (q.length === 0) return 1;
    if (q.length > c.length) return 0;
    let score = 0;
    let qi = 0;
    let streak = 0;
    for (let ci = 0; ci < c.length; ci++) {
      if (qi >= q.length) break;
      if (c[ci] === q[qi]) {
        score += 4;
        if (streak > 0) score += 8;
        if (ci === 0 || /[\s_\-\/\.:]/.test(c[ci - 1])) score += 12;
        streak += 1;
        qi += 1;
      } else {
        streak = 0;
      }
    }
    if (qi < q.length) return 0;
    if (c === q) score += 100;
    else if (c.startsWith(q)) score += 40;
    return score;
  }

  const picker = {
    options: PICKER_OPTIONS,
    selected: ['crimson'],
    query: '',
    visible: [],
    active: 0,
    open: false,
    mode: 'single',
  };
  const combo = $('#combo');
  const comboTrigger = $('#combo-trigger');
  const comboVal = $('#combo-val');
  const comboPop = $('#combo-pop');
  const comboInput = $('#combo-input');
  const comboList = $('#combo-list');
  const comboOpen = $('#pk-open');
  const comboQuery = $('#pk-query');
  const comboActive = $('#pk-active');
  const comboSelected = $('#pk-selected');
  const comboVisible = $('#pk-visible');
  const comboClear = $('#combo-clear');
  const comboMode = $('#pk-mode');
  const comboOptionByValue = new Map(PICKER_OPTIONS.map((o) => [o.value, o]));

  function pickerFirstEnabledFrom(start) {
    const n = picker.visible.length;
    if (!n) return 0;
    const begin = start < n ? start : 0;
    for (let step = 0; step < n; step++) {
      const i = (begin + step) % n;
      if (!picker.options[picker.visible[i]].disabled) return i;
    }
    return begin;
  }
  function pickerLastEnabled() {
    const n = picker.visible.length;
    if (!n) return 0;
    for (let i = n - 1; i >= 0; i--) {
      if (!picker.options[picker.visible[i]].disabled) return i;
    }
    return 0;
  }
  function rebuildPickerVisible() {
    const idxs = [];
    const scores = [];
    const searching = picker.query.length > 0;
    for (let i = 0; i < picker.options.length; i++) {
      const opt = picker.options[i];
      const score = !searching ? 1 : Math.max(fuzzyScore(picker.query, opt.label), fuzzyScore(picker.query, opt.keywords || ''));
      if (score > 0) {
        idxs.push(i);
        scores.push(score);
        let j = idxs.length - 1;
        while (j > 0 && scores[j - 1] < scores[j]) {
          [idxs[j - 1], idxs[j]] = [idxs[j], idxs[j - 1]];
          [scores[j - 1], scores[j]] = [scores[j], scores[j - 1]];
          j -= 1;
        }
      }
    }
    picker.visible = idxs;
  }
  function pickerMoveNext() {
    const n = picker.visible.length;
    if (!n) { picker.active = 0; return 0; }
    const base = picker.active < n ? picker.active : 0;
    for (let step = 1; step <= n; step++) {
      const i = (base + step) % n;
      if (!picker.options[picker.visible[i]].disabled) { picker.active = i; return i; }
    }
    picker.active = base;
    return base;
  }
  function pickerMovePrev() {
    const n = picker.visible.length;
    if (!n) { picker.active = 0; return 0; }
    const base = picker.active < n ? picker.active : 0;
    for (let step = 1; step <= n; step++) {
      const i = (base + n - (step % n)) % n;
      if (!picker.options[picker.visible[i]].disabled) { picker.active = i; return i; }
    }
    picker.active = base;
    return base;
  }
  function pickerSetQuery(text) {
    picker.query = String(text);
    rebuildPickerVisible();
    picker.active = pickerFirstEnabledFrom(0);
  }
  function pickerClose(returnFocus) {
    picker.open = false;
    picker.query = '';
    if (comboInput) comboInput.value = '';
    rebuildPickerVisible();
    picker.active = pickerFirstEnabledFrom(0);
    renderPicker();
    if (returnFocus && comboTrigger) comboTrigger.focus();
  }
  function pickerOpen() {
    picker.open = true;
    renderPicker();
    if (comboInput) comboInput.focus();
  }
  function pickerCommitActive() {
    if (!picker.open) return false;
    if (picker.active >= picker.visible.length) return false;
    const opt = picker.options[picker.visible[picker.active]];
    if (!opt || opt.disabled) return false;
    if (picker.mode === 'multiple') {
      const at = picker.selected.indexOf(opt.value);
      if (at >= 0) picker.selected.splice(at, 1);
      else picker.selected.push(opt.value);
      return true;
    }
    picker.selected = [opt.value];
    pickerClose(true);
    return false; // already rendered
  }
  function pickerSelectValue(value) {
    const allowed = picker.options.some((o) => o.value === value && !o.disabled);
    if (!allowed) return;
    picker.selected = [value];
    renderPicker();
  }
  function renderPicker() {
    if (!combo || !comboTrigger || !comboPop || !comboInput || !comboList) return;
    comboPop.hidden = !picker.open;
    comboTrigger.setAttribute('aria-expanded', String(picker.open));
    comboInput.setAttribute('aria-expanded', String(picker.open));
    comboInput.setAttribute('aria-multiselectable', String(picker.mode === 'multiple'));
    comboList.setAttribute('aria-multiselectable', String(picker.mode === 'multiple'));
    if (document.activeElement !== comboInput || comboInput.value !== picker.query) comboInput.value = picker.query;

    // Trigger text
    if (comboVal) {
      if (!picker.selected.length) {
        comboVal.textContent = 'Select a token…';
        comboVal.classList.add('is-placeholder');
      } else if (picker.mode === 'single') {
        const opt = comboOptionByValue.get(picker.selected[0]);
        comboVal.textContent = opt ? opt.label : picker.selected[0];
        comboVal.classList.remove('is-placeholder');
      } else {
        comboVal.textContent = `${picker.selected.length} selected`;
        comboVal.classList.remove('is-placeholder');
      }
    }
    // Removable chips in multiple mode
    const chipsEl = $('#combo-chips');
    if (chipsEl) {
      if (picker.mode === 'multiple' && picker.selected.length) {
        chipsEl.innerHTML = picker.selected.map((v) => {
          const opt = comboOptionByValue.get(v);
          const label = opt ? opt.label : v;
          return `<span class="at-combo-chip"><span>${esc(label)}</span><button type="button" data-remove-value="${esc(v)}" aria-label="Remove ${esc(label)}"><svg aria-hidden="true"><use href="#i-x"/></svg></button></span>`;
        }).join('');
      } else {
        chipsEl.replaceChildren();
      }
    }
    // Listbox options
    if (!picker.open) {
      comboList.replaceChildren();
      comboInput.removeAttribute('aria-activedescendant');
    } else {
      if (picker.active >= picker.visible.length) picker.active = pickerFirstEnabledFrom(0);
      const html = picker.visible.map((src, vi) => {
        const opt = picker.options[src];
        const isActive = vi === picker.active;
        const isSelected = picker.selected.includes(opt.value);
        const cls = `at-combo-opt${isActive ? ' is-active' : ''}${isSelected ? ' is-selected' : ''}${opt.disabled ? ' is-disabled' : ''}`;
        return `<li role="option" id="combo-opt-${src}" class="${cls}" data-vi="${vi}" data-value="${esc(opt.value)}" aria-selected="${isSelected}" aria-disabled="${!!opt.disabled}">` +
          `<span class="at-combo-opt-mark" aria-hidden="true">${isSelected ? '<svg><use href="#i-check"/></svg>' : ''}</span>` +
          `<span class="at-combo-opt-label">${esc(opt.label)}</span>` +
          (opt.group ? `<span class="at-combo-group">${esc(opt.group)}</span>` : '') +
          '</li>';
      }).join('');
      comboList.innerHTML = html || `<li class="at-combo-empty" role="presentation">No tokens match “${esc(picker.query)}”</li>`;
      const activeIdx = picker.visible[picker.active];
      const activeOption = activeIdx !== undefined ? picker.options[activeIdx] : null;
      if (activeOption && !activeOption.disabled) comboInput.setAttribute('aria-activedescendant', `combo-opt-${activeIdx}`);
      else comboInput.removeAttribute('aria-activedescendant');
      if (picker.active < picker.visible.length) {
        const activeEl = comboList.querySelector('.at-combo-opt.is-active');
        if (activeEl) {
          const lr = comboList.getBoundingClientRect(), ar = activeEl.getBoundingClientRect();
          if (ar.top < lr.top) comboList.scrollTop -= (lr.top - ar.top);
          else if (ar.bottom > lr.bottom) comboList.scrollTop += (ar.bottom - lr.bottom);
        }
      }
    }
    // Readouts
    if (comboOpen) comboOpen.textContent = String(picker.open);
    if (comboQuery) comboQuery.textContent = JSON.stringify(picker.query);
    if (comboVisible) comboVisible.textContent = `${picker.visible.length} / ${picker.options.length}`;
    if (comboActive) {
      const activeOpt = picker.visible[picker.active] !== undefined ? picker.options[picker.visible[picker.active]] : null;
      comboActive.textContent = activeOpt ? activeOpt.label : 'none';
    }
    if (comboSelected) comboSelected.textContent = `[${picker.selected.join(', ')}]`;
    if (comboMode) {
      $$('button', comboMode).forEach((b) => {
        const on = b.dataset.pkMode === picker.mode;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', String(on));
      });
    }
  }
  if (comboTrigger) comboTrigger.addEventListener('click', () => {
    if (picker.open) pickerClose(true);
    else pickerOpen();
  });
  if (comboInput) {
    comboInput.addEventListener('input', () => {
      if (!picker.open) picker.open = true;
      pickerSetQuery(comboInput.value);
      renderPicker();
    });
    comboInput.addEventListener('keydown', (event) => {
      const key = event.key;
      if (key === 'ArrowDown') {
        event.preventDefault();
        if (!picker.open) pickerOpen(); else { pickerMoveNext(); renderPicker(); }
      } else if (key === 'ArrowUp') {
        event.preventDefault();
        if (!picker.open) pickerOpen(); else { pickerMovePrev(); renderPicker(); }
      } else if (key === 'Home' && picker.open) {
        event.preventDefault();
        picker.active = pickerFirstEnabledFrom(0);
        renderPicker();
      } else if (key === 'End' && picker.open) {
        event.preventDefault();
        picker.active = pickerLastEnabled();
        renderPicker();
      } else if (key === 'Enter') {
        event.preventDefault();
        if (!picker.open) pickerOpen();
        else {
          const keepOpen = picker.mode === 'multiple';
          const changed = pickerCommitActive();
          if (keepOpen) {
            if (changed) renderPicker();
            comboInput.focus();
          }
        }
      } else if (key === 'Escape' && picker.open) {
        event.preventDefault();
        event.stopPropagation();
        pickerClose(true);
      } else if (key === 'Tab' && picker.open) {
        pickerClose(false);
      }
    });
  }
  if (comboList) {
    comboList.addEventListener('click', (event) => {
      const opt = event.target.closest('.at-combo-opt');
      if (!opt || opt.classList.contains('is-disabled')) return;
      const vi = Number(opt.dataset.vi);
      if (!Number.isInteger(vi) || vi < 0 || vi >= picker.visible.length) return;
      const source = picker.visible[vi];
      if (picker.options[source].disabled) return;
      picker.active = vi;
      if (picker.mode === 'multiple') {
        pickerCommitActive();
        renderPicker();
        if (comboInput) comboInput.focus();
      } else {
        pickerCommitActive();
      }
    });
  }
  const comboChips = $('#combo-chips');
  if (comboChips) comboChips.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-remove-value]');
    if (!btn) return;
    const value = btn.dataset.removeValue;
    picker.selected = picker.selected.filter((v) => v !== value);
    renderPicker();
    if (picker.open && comboInput) comboInput.focus();
    else if (comboTrigger) comboTrigger.focus();
  });
  if (comboClear) comboClear.addEventListener('click', () => {
    picker.selected = [];
    renderPicker();
    if (picker.open && comboInput) comboInput.focus();
    else if (comboTrigger) comboTrigger.focus();
  });
  if (comboMode) comboMode.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-pk-mode]');
    if (!btn) return;
    const mode = btn.dataset.pkMode;
    if (mode !== 'single' && mode !== 'multiple') return;
    if (mode === 'single' && picker.selected.length > 1) picker.selected = [picker.selected[0]];
    picker.mode = mode;
    renderPicker();
    if (picker.open && comboInput) comboInput.focus();
  });
  document.addEventListener('pointerdown', (event) => {
    if (picker.open && combo && !combo.contains(event.target)) pickerClose(false);
  }, true);
  rebuildPickerVisible();
  picker.active = pickerFirstEnabledFrom(0);
  renderPicker();

  /* ==========================================================================
     COLOUR MATHS — shared by Color Studio, WCAG table and Matrix
     Mirrors color.blood and color_picker.blood so the browser agrees with Blood.
     ========================================================================== */
  const clampUnit = (v) => (Number.isFinite(v) ? clamp(v, 0, 1) : 0);
  const remEuclid = (v, m) => ((v % m) + m) % m;
  const normalizeHue = (v) => (Number.isFinite(v) ? remEuclid(v, 360) : 0);

  function hsvToRgbColor(h, s, v, a) {
    const hh = normalizeHue(h);
    const ss = clampUnit(s);
    const vv = clampUnit(v);
    const chroma = vv * ss;
    const hp = hh / 60;
    const x = chroma * (1 - Math.abs(remEuclid(hp, 2) - 1));
    const m = vv - chroma;
    let r = 0, g = 0, b = 0;
    if (hp < 1) { r = chroma; g = x; }
    else if (hp < 2) { r = x; g = chroma; }
    else if (hp < 3) { g = chroma; b = x; }
    else if (hp < 4) { g = x; b = chroma; }
    else if (hp < 5) { r = x; b = chroma; }
    else { r = chroma; b = x; }
    return { r: clampUnit(r + m), g: clampUnit(g + m), b: clampUnit(b + m), a: clampUnit(a) };
  }

  function rgbToHsvColor(c) {
    const r = clampUnit(c.r), g = clampUnit(c.g), b = clampUnit(c.b);
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const d = maxC - minC;
    let h = 0;
    if (d > 0.000001) {
      if (maxC === r) h = 60 * remEuclid((g - b) / d, 6);
      else if (maxC === g) h = 60 * ((b - r) / d + 2);
      else h = 60 * ((r - g) / d + 4);
    }
    const s = maxC <= 0 ? 0 : d / maxC;
    return { h: normalizeHue(h), s: clampUnit(s), v: clampUnit(maxC), a: clampUnit(c.a) };
  }

  function rgbToHslColor(c) {
    const hsv = rgbToHsvColor(c);
    const l = hsv.v * (1 - hsv.s * 0.5);
    const denom = Math.min(l, 1 - l);
    const s = denom > 0.000001 ? (hsv.v - l) / denom : 0;
    return { h: hsv.h, s: clampUnit(s), l: clampUnit(l), a: hsv.a };
  }

  function stateFromHsb(h, s, b, a) {
    const ss = clampUnit(s);
    const vv = clampUnit(b);
    const l = vv * (1 - ss * 0.5);
    const denom = Math.min(l, 1 - l);
    const hslS = denom > 0.000001 ? clampUnit((vv - l) / denom) : ss;
    return { h: normalizeHue(h), s: ss, b: vv, hslS, hslL: clampUnit(l), a: clampUnit(a == null ? 1 : a) };
  }

  function stateFromHsl(h, s, l, a) {
    const ss = clampUnit(s);
    const ll = clampUnit(l);
    const vv = clampUnit(ll + ss * Math.min(ll, 1 - ll));
    const sat = vv > 0.000001 ? clampUnit(2 * (vv - ll) / vv) : ss;
    return { h: normalizeHue(h), s: sat, b: vv, hslS: ss, hslL: ll, a: clampUnit(a == null ? 1 : a) };
  }

  function stateFromRgb(r, g, b, a) {
    const c = { r: clampUnit(r), g: clampUnit(g), b: clampUnit(b), a: clampUnit(a == null ? 1 : a) };
    const hsv = rgbToHsvColor(c);
    const hsl = rgbToHslColor(c);
    return { h: hsv.h, s: hsv.s, b: hsv.v, hslS: hsl.s, hslL: hsl.l, a: c.a };
  }

  function colorStateToRgb(st) {
    return hsvToRgbColor(st.h, st.s, st.b, st.a);
  }

  function stateWithAlpha(st, a) {
    return { h: st.h, s: st.s, b: st.b, hslS: st.hslS, hslL: st.hslL, a: clampUnit(a) };
  }

  function hexNibble(code) {
    if (code >= 48 && code <= 57) return code - 48;
    if (code >= 65 && code <= 70) return code - 55;
    if (code >= 97 && code <= 102) return code - 87;
    return -1;
  }

  function parseHexColor(text) {
    const raw = String(text == null ? '' : text).trim();
    const start = raw.startsWith('#') ? 1 : 0;
    const body = raw.slice(start);
    const count = body.length;
    if (count !== 3 && count !== 4 && count !== 6 && count !== 8) return null;
    const digits = [];
    for (let i = 0; i < count; i++) {
      const n = hexNibble(body.charCodeAt(i));
      if (n < 0) return null;
      digits.push(n);
    }
    let r = 0, g = 0, b = 0, a = 255;
    if (count === 3 || count === 4) {
      r = digits[0] * 17; g = digits[1] * 17; b = digits[2] * 17;
      if (count === 4) a = digits[3] * 17;
    } else {
      r = digits[0] * 16 + digits[1];
      g = digits[2] * 16 + digits[3];
      b = digits[4] * 16 + digits[5];
      if (count === 8) a = digits[6] * 16 + digits[7];
    }
    return stateFromRgb(r / 255, g / 255, b / 255, a / 255);
  }

  function colorStateToHex(st) {
    const c = colorStateToRgb(st);
    const byte = (v) => clamp(Math.floor(clampUnit(v) * 255 + 0.5), 0, 255);
    const hx = (n) => n.toString(16).padStart(2, '0').toUpperCase();
    const ab = byte(c.a);
    return `#${hx(byte(c.r))}${hx(byte(c.g))}${hx(byte(c.b))}${ab < 255 ? hx(ab) : ''}`;
  }

  function colorStateBytes(st) {
    const c = colorStateToRgb(st);
    const byte = (v) => clamp(Math.floor(clampUnit(v) * 255 + 0.5), 0, 255);
    return { r: byte(c.r), g: byte(c.g), b: byte(c.b), a: byte(c.a) };
  }

  /* ---------- WCAG 2.1 contrast (gamma-corrected sRGB luminance) ---------- */
  function compositeOver(fg, bg) {
    const a = clampUnit(fg.a);
    const inv = 1 - a;
    return {
      r: clampUnit(clampUnit(fg.r) * a + clampUnit(bg.r) * inv),
      g: clampUnit(clampUnit(fg.g) * a + clampUnit(bg.g) * inv),
      b: clampUnit(clampUnit(fg.b) * a + clampUnit(bg.b) * inv),
      a: 1,
    };
  }

  function wcagLuminance(c) {
    const lin = (v) => {
      const x = clampUnit(v);
      return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
  }

  function wcagContrast(fg, bg) {
    if (!fg || !bg) return 0;
    let base = bg;
    if (base.a < 1) base = compositeOver(base, { r: 1, g: 1, b: 1, a: 1 });
    let top = fg;
    if (top.a < 1) top = compositeOver(top, base);
    const l1 = wcagLuminance(top);
    const l2 = wcagLuminance(base);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }

  function gradeForRatio(ratio) {
    if (!Number.isFinite(ratio)) return { label: '—', cls: 'is-fail' };
    if (ratio >= 7) return { label: 'AAA', cls: 'is-aaa' };
    if (ratio >= 4.5) return { label: 'AA', cls: 'is-aa' };
    return { label: 'Below', cls: 'is-fail' };
  }

  function parseCssToken(raw) {
    const text = String(raw == null ? '' : raw).trim();
    if (!text) return null;
    if (text.startsWith('#')) {
      const st = parseHexColor(text);
      return st ? colorStateToRgb(st) : null;
    }
    const m = text.match(/^rgba?\(([^)]+)\)$/i);
    if (!m) return null;
    const body = m[1].trim();
    let parts;
    let alphaText = null;
    if (body.includes(',')) {
      const chunks = body.split(',').map((p) => p.trim());
      parts = chunks.slice(0, 3);
      if (chunks.length > 3) alphaText = chunks[3];
    } else {
      const split = body.split('/');
      parts = split[0].trim().split(/\s+/);
      if (split.length > 1) alphaText = split[1].trim();
    }
    if (parts.length < 3) return null;
    const collect = [];
    for (let i = 0; i < 3; i++) {
      const p = parts[i];
      const pct = p.endsWith('%');
      const n = parseFloat(p);
      if (!Number.isFinite(n)) return null;
      collect.push(pct ? n / 100 : n / 255);
    }
    let a = 1;
    if (alphaText != null) {
      const pct = alphaText.endsWith('%');
      const n = parseFloat(alphaText);
      if (Number.isFinite(n)) a = pct ? n / 100 : n;
    }
    return { r: clampUnit(collect[0]), g: clampUnit(collect[1]), b: clampUnit(collect[2]), a: clampUnit(a) };
  }

  function cssColor(c) {
    const b = (v) => Math.round(clampUnit(v) * 255);
    return `rgb(${b(c.r)}, ${b(c.g)}, ${b(c.b)})`;
  }

  function setText(target, text) {
    const el = typeof target === 'string' ? document.getElementById(target) : target;
    if (el) el.textContent = text;
  }

  const prefersReducedMotion = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ==========================================================================
     WORKBENCH B.03 — Color Studio (color_picker.blood)
     ========================================================================== */
  const COLOR_CHANNELS = {
    hsb: [
      { kind: 'hue', label: 'H', name: 'Hue', max: 360 },
      { kind: 'hsb_s', label: 'S', name: 'Saturation', max: 100 },
      { kind: 'hsb_b', label: 'B', name: 'Brightness', max: 100 },
    ],
    hsl: [
      { kind: 'hue', label: 'H', name: 'Hue', max: 360 },
      { kind: 'hsl_s', label: 'S', name: 'Saturation', max: 100 },
      { kind: 'hsl_l', label: 'L', name: 'Lightness', max: 100 },
    ],
    rgb: [
      { kind: 'red', label: 'R', name: 'Red', max: 255 },
      { kind: 'green', label: 'G', name: 'Green', max: 255 },
      { kind: 'blue', label: 'B', name: 'Blue', max: 255 },
    ],
  };
  const COLOR_SPACE_LABEL = { hsb: 'HSB', hsl: 'HSL', rgb: 'RGB' };
  const COLOR_SPACE_ENUM = { hsb: '.Hsb', hsl: '.Hsl', rgb: '.Rgb' };
  const COLOR_SWATCHES = ['#C8102E', '#FF3B52', '#FF8A68', '#8E0C22', '#3A0913', '#F3E9E2', '#A48C89', '#FFE500'];

  const colorBench = $('#bench-color');
  if (colorBench) {
    let colorSpace = 'hsb';
    let colorState = parseHexColor('#C8102E') || stateFromHsb(350, 1, 0.784, 1);
    const cpPad = $('#cp-pad');
    const cpHue = $('#cp-hue');
    const cpHex = $('#cp-hex');
    const cpHexMsg = $('#cp-msg');
    const cpSwatches = $('#cp-swatches');
    const cpCopy = $('#cp-copy');
    const cpSpaceGroup = $('#cp-space');
    const cpPreview = $('#cp-preview');
    const INK = { r: 7 / 255, g: 2 / 255, b: 3 / 255, a: 1 };
    const BONE = { r: 243 / 255, g: 233 / 255, b: 226 / 255, a: 1 };
    const WHITE = { r: 1, g: 1, b: 1, a: 1 };

    function colorChannelUi(st, space, kind) {
      switch (kind) {
        case 'hue': return st.h;
        case 'hsb_s': return st.s * 100;
        case 'hsb_b': return st.b * 100;
        case 'hsl_s': return st.hslS * 100;
        case 'hsl_l': return st.hslL * 100;
        case 'red': return clampUnit(colorStateToRgb(st).r) * 255;
        case 'green': return clampUnit(colorStateToRgb(st).g) * 255;
        case 'blue': return clampUnit(colorStateToRgb(st).b) * 255;
        default: return 0;
      }
    }

    function setColorChannel(space, kind, rawValue) {
      const st = colorState;
      const x = Number.isFinite(rawValue) ? rawValue : 0;
      switch (kind) {
        case 'hue':
          colorState = { h: normalizeHue(x), s: st.s, b: st.b, hslS: st.hslS, hslL: st.hslL, a: st.a };
          break;
        case 'hsb_s':
          colorState = stateFromHsb(st.h, x / 100, st.b, st.a);
          break;
        case 'hsb_b':
          colorState = stateFromHsb(st.h, st.s, x / 100, st.a);
          break;
        case 'hsl_s':
          colorState = stateFromHsl(st.h, x / 100, st.hslL, st.a);
          break;
        case 'hsl_l':
          colorState = stateFromHsl(st.h, st.hslS, x / 100, st.a);
          break;
        case 'red':
        case 'green':
        case 'blue': {
          const base = colorStateToRgb(st);
          const target = clamp(x, 0, 255) / 255;
          const next = {
            r: kind === 'red' ? target : clampUnit(base.r),
            g: kind === 'green' ? target : clampUnit(base.g),
            b: kind === 'blue' ? target : clampUnit(base.b),
            a: 1,
          };
          const updated = stateFromRgb(next.r, next.g, next.b, 1);
          const kept = updated.s < 0.000001 ? stateFromHsb(st.h, 0, updated.b, 1) : updated;
          colorState = stateWithAlpha(kept, st.a);
          break;
        }
        default: break;
      }
    }

    function setColorMessage(text, isError) {
      if (cpHexMsg) {
        cpHexMsg.textContent = text;
        cpHexMsg.classList.toggle('is-error', !!isError);
      }
    }

    function setContrastReadout(ratioId, badgeId, ratio) {
      const rEl = document.getElementById(ratioId);
      const bEl = document.getElementById(badgeId);
      const g = gradeForRatio(ratio);
      if (rEl) {
        rEl.textContent = `${ratio.toFixed(2)}:1`;
        rEl.title = `WCAG contrast ${ratio.toFixed(2)}:1 (${g.label})`;
      }
      if (bEl) {
        bEl.textContent = g.label;
        bEl.className = `at-badge ${g.cls}`;
        bEl.title = `WCAG ${ratio.toFixed(2)}:1 · ${g.label}`;
      }
    }

    function paintColor(message, isError) {
      const rgb = colorStateToRgb(colorState);
      const bytes = colorStateBytes(colorState);
      const hex = colorStateToHex(colorState);
      const accent = { r: clampUnit(rgb.r), g: clampUnit(rgb.g), b: clampUnit(rgb.b), a: clampUnit(rgb.a) };
      const accentOnInk = accent.a < 1 ? compositeOver(accent, INK) : accent;
      const accentOnBone = accent.a < 1 ? compositeOver(accent, BONE) : accent;
      const rInk = wcagContrast(accentOnInk, INK);
      const rBone = wcagContrast(accentOnBone, BONE);
      const rWhite = wcagContrast(WHITE, accentOnBone);
      const rDark = wcagContrast(INK, accentOnBone);
      const bestText = rWhite >= rDark ? WHITE : INK;
      const bestTextHex = rWhite >= rDark ? '#FFFFFF' : '#070203';
      const rOn = Math.max(rWhite, rDark);

      // Expose the colour to the preview card and pad via custom properties.
      colorBench.style.setProperty('--cp-accent', hex);
      colorBench.style.setProperty('--cp-on-accent', bestTextHex);
      if (cpPad) {
        cpPad.style.setProperty('--cp-hue', String(colorState.h));
        cpPad.style.setProperty('--cp-s', String(clampUnit(colorState.s) * 100));
        cpPad.style.setProperty('--cp-b', String(clampUnit(colorState.b) * 100));
        cpPad.style.setProperty('--cp-now', hex);
      }
      if (cpHue) cpHue.style.setProperty('--cp-hue', String(colorState.h));
      if (cpHex) {
        cpHex.value = hex;
        cpHex.classList.remove('is-invalid');
        cpHex.removeAttribute('aria-invalid');
      }
      if (cpSwatches) {
        $$('.at-cp-brand', cpSwatches).forEach((b) => {
          b.setAttribute('aria-pressed', String((b.dataset.hex || '').toUpperCase() === hex));
        });
      }

      // Segmented space switch
      if (cpSpaceGroup) {
        $$('button[data-space]', cpSpaceGroup).forEach((b) => {
          const on = b.dataset.space === colorSpace;
          b.classList.toggle('is-on', on);
          b.setAttribute('aria-pressed', String(on));
        });
      }

      // Channel labels, sliders and numeric inputs
      const defs = COLOR_CHANNELS[colorSpace] || COLOR_CHANNELS.hsb;
      for (let i = 0; i < 3; i++) {
        const def = defs[i];
        const val = colorChannelUi(colorState, colorSpace, def.kind);
        const label = document.getElementById(`cp-l${i}`);
        const rng = document.getElementById(`cp-c${i}`);
        const num = document.getElementById(`cp-n${i}`);
        if (label) label.textContent = def.label;
        if (rng) {
          rng.min = '0';
          rng.max = String(def.max);
          rng.step = '1';
          rng.value = String(Math.round(val));
          rng.setAttribute('aria-label', `${def.name} slider`);
          rng.style.setProperty('--fill', `${clamp((val / def.max) * 100, 0, 100)}%`);
        }
        if (num) {
          num.min = '0';
          num.max = String(def.max);
          num.step = '1';
          num.value = String(Math.round(val));
          num.setAttribute('aria-label', `${def.name} value, 0 to ${def.max}`);
        }
      }
      if (cpHue) {
        const hv = normalizeHue(colorState.h);
        cpHue.value = String(Math.min(359, Math.round(hv) % 360));
      }

      // Readouts
      setText('cp-space-out', COLOR_SPACE_ENUM[colorSpace] || '.Hsb');
      setText('cp-rgb', `rgb(${bytes.r}, ${bytes.g}, ${bytes.b})`);
      setText('cp-hsb', `H ${Math.round(colorState.h)}° · S ${Math.round(clampUnit(colorState.s) * 100)}% · B ${Math.round(clampUnit(colorState.b) * 100)}%`);
      setText('cp-hsl', `H ${Math.round(colorState.h)}° · S ${Math.round(clampUnit(colorState.hslS) * 100)}% · L ${Math.round(clampUnit(colorState.hslL) * 100)}%`);

      // Contrast rows
      setContrastReadout('cp-cr-ink', 'cp-cb-ink', rInk);
      setContrastReadout('cp-cr-bone', 'cp-cb-bone', rBone);
      setContrastReadout('cp-cr-on', 'cp-cb-on', rOn);
      const onRow = document.getElementById('cp-cr-on');
      if (onRow) onRow.title = `Best text on accent: ${bestTextHex} (${rOn.toFixed(2)}:1)`;
      void bestText;

      setColorMessage(message || `Editing in ${COLOR_SPACE_LABEL[colorSpace]} · ${hex}`, isError);
    }

    // Swatches
    if (cpSwatches) {
      cpSwatches.innerHTML = COLOR_SWATCHES.map((h) =>
        `<button type="button" class="at-cp-brand" data-hex="${h}" style="--sw:${h}" aria-label="Use ${h}" aria-pressed="false" title="${h}"></button>`
      ).join('');
      cpSwatches.addEventListener('click', (event) => {
        const btn = event.target.closest('.at-cp-brand');
        if (!btn) return;
        const parsed = parseHexColor(btn.dataset.hex);
        if (!parsed) return;
        colorState = parsed;
        paintColor(`Swatch applied · ${COLOR_SWATCHES.includes(btn.dataset.hex) ? btn.dataset.hex : colorStateToHex(parsed)}`);
      });
    }

    // Space switch
    if (cpSpaceGroup) cpSpaceGroup.addEventListener('click', (event) => {
      const btn = event.target.closest('button[data-space]');
      if (!btn) return;
      const next = btn.dataset.space;
      if (!COLOR_SPACE_LABEL[next] || next === colorSpace) return;
      colorSpace = next;
      paintColor(`Editing in ${COLOR_SPACE_LABEL[colorSpace]} · ${colorStateToHex(colorState)}`);
    });

    // Hue slider
    if (cpHue) cpHue.addEventListener('input', () => {
      const v = Number(cpHue.value);
      if (!Number.isFinite(v)) return;
      setColorChannel(colorSpace, 'hue', v);
      paintColor(`Hue ${Math.round(normalizeHue(v))}° · ${colorStateToHex(colorState)}`);
    });

    // Channel sliders and numeric inputs
    for (let i = 0; i < 3; i++) {
      const rng = document.getElementById(`cp-c${i}`);
      const num = document.getElementById(`cp-n${i}`);
      if (rng) rng.addEventListener('input', () => {
        const def = (COLOR_CHANNELS[colorSpace] || [])[i];
        if (!def) return;
        const v = Number(rng.value);
        if (!Number.isFinite(v)) return;
        setColorChannel(colorSpace, def.kind, v);
        paintColor(`Editing in ${COLOR_SPACE_LABEL[colorSpace]} · ${colorStateToHex(colorState)}`);
      });
      if (num) {
        const commitChannelNumber = () => {
          const def = (COLOR_CHANNELS[colorSpace] || [])[i];
          if (!def) return;
          const raw = num.value.trim();
          const v = raw === '' ? NaN : Number(raw);
          if (!Number.isFinite(v)) {
            paintColor(`${def.name} needs a number from 0 to ${def.max}`, true);
            return;
          }
          setColorChannel(colorSpace, def.kind, v);
          paintColor(`Editing in ${COLOR_SPACE_LABEL[colorSpace]} · ${colorStateToHex(colorState)}`);
        };
        num.addEventListener('change', commitChannelNumber);
        num.addEventListener('keydown', (event) => {
          if (event.key === 'Enter') { event.preventDefault(); commitChannelNumber(); }
        });
      }
    }

    // Hex field
    if (cpHex) {
      cpHex.addEventListener('input', () => {
        cpHex.classList.remove('is-invalid');
        cpHex.removeAttribute('aria-invalid');
        setColorMessage('Press Enter to commit hex — #RGB, #RRGGBB or #RRGGBBAA', false);
      });
      cpHex.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          const parsed = parseHexColor(cpHex.value);
          if (parsed) {
            colorState = parsed;
            paintColor(`Hex committed · ${colorStateToHex(colorState)}`);
          } else {
            cpHex.classList.add('is-invalid');
            cpHex.setAttribute('aria-invalid', 'true');
            setColorMessage(`Invalid hex — keeping ${colorStateToHex(colorState)}`, true);
          }
        } else if (event.key === 'Escape') {
          event.preventDefault();
          paintColor(`Hex edit cancelled · ${colorStateToHex(colorState)}`);
          cpHex.focus({ preventScroll: true });
        }
      });
      const commitHexOnBlur = () => {
        if (cpHex.value.trim().toUpperCase() === colorStateToHex(colorState)) {
          if (cpHex.classList.contains('is-invalid')) paintColor(`Hex reverted · ${colorStateToHex(colorState)}`, true);
          return;
        }
        const parsed = parseHexColor(cpHex.value);
        if (parsed) {
          colorState = parsed;
          paintColor(`Hex committed · ${colorStateToHex(colorState)}`);
        } else {
          paintColor(`Invalid hex — reverted to ${colorStateToHex(colorState)}`, true);
          if (cpHex) { cpHex.classList.remove('is-invalid'); cpHex.removeAttribute('aria-invalid'); }
        }
      };
      cpHex.addEventListener('change', commitHexOnBlur);
      cpHex.addEventListener('blur', commitHexOnBlur);
    }

    // Copy hex
    if (cpCopy) cpCopy.addEventListener('click', async () => {
      const hex = colorStateToHex(colorState);
      const ok = await copyText(hex);
      if (ok) {
        flashCopied(cpCopy);
        showToast(`Copied ${hex}`);
      } else {
        showToast('Copy unavailable — select the hex field');
      }
    });

    // 2D pad (always edits HSB saturation/brightness, hue retained at neutrals)
    if (cpPad) {
      let padPointer = null;
      const paintPadPoint = (clientX, clientY) => {
        const rect = cpPad.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const x = clamp((clientX - rect.left) / rect.width, 0, 1);
        const y = clamp((clientY - rect.top) / rect.height, 0, 1);
        colorState = stateFromHsb(colorState.h, x, 1 - y, colorState.a);
        paintColor(`Pad · S ${Math.round(x * 100)}% · B ${Math.round((1 - y) * 100)}% · ${colorStateToHex(colorState)}`);
      };
      cpPad.addEventListener('pointerdown', (event) => {
        if (event.button !== 0 && event.pointerType === 'mouse') return;
        event.preventDefault();
        padPointer = event.pointerId;
        try { cpPad.setPointerCapture(event.pointerId); } catch (_) { /* ignore */ }
        cpPad.focus({ preventScroll: true });
        paintPadPoint(event.clientX, event.clientY);
      });
      cpPad.addEventListener('pointermove', (event) => {
        if (padPointer !== event.pointerId) return;
        event.preventDefault();
        paintPadPoint(event.clientX, event.clientY);
      });
      const endPad = (event) => {
        if (padPointer !== event.pointerId) return;
        padPointer = null;
        try { cpPad.releasePointerCapture(event.pointerId); } catch (_) { /* ignore */ }
      };
      cpPad.addEventListener('pointerup', endPad);
      cpPad.addEventListener('pointercancel', endPad);
      cpPad.addEventListener('keydown', (event) => {
        const step = event.shiftKey ? 0.05 : 0.01;
        let ds = 0, db = 0;
        if (event.key === 'ArrowLeft') ds = -step;
        else if (event.key === 'ArrowRight') ds = step;
        else if (event.key === 'ArrowUp') db = step;
        else if (event.key === 'ArrowDown') db = -step;
        else return;
        event.preventDefault();
        const ns = clamp(clampUnit(colorState.s) + ds, 0, 1);
        const nb = clamp(clampUnit(colorState.b) + db, 0, 1);
        colorState = stateFromHsb(colorState.h, ns, nb, colorState.a);
        paintColor(`Pad · S ${Math.round(ns * 100)}% · B ${Math.round(nb * 100)}% · ${colorStateToHex(colorState)}`);
      });
    }

    paintColor('Editing in HSB · press Enter to commit hex');
  }

  /* ==========================================================================
     WORKBENCH B.04 — Number field (number_field.blood)
     ========================================================================== */
  const numInput = $('#num-input');
  const numBox = $('.at-num-box');
  if (numInput && numBox) {
    const numDec = $('#num-dec');
    const numInc = $('#num-inc');
    const numMinEl = $('#num-min');
    const numMaxEl = $('#num-max');
    const numStepEl = $('#num-step');
    const numMsgEl = $('#num-msg');
    const num = { value: 60, draft: null, min: 0, max: 250, step: 5, last: '.Step { amount: 0 }', msg: 'Press Enter or blur to commit · Esc cancels', err: false };
    let numInvalid = false;
    let numShakeTimer = 0;

    function formatNum3(n) {
      if (!Number.isFinite(n)) return '0';
      const rounded = Math.round(n * 1000) / 1000;
      let s;
      if (Math.abs(rounded) >= 1e21) s = String(rounded);
      else s = rounded.toFixed(3).replace(/\.?0+$/, '');
      if (s === '' || s === '-' || s === '-0') s = '0';
      return s;
    }

    function isBloodFloat(text) {
      return /^[+-]?(?:(?:\d+(?:\.\d*)?)|(?:\.\d+))(?:[eE][+-]?\d+)?$/.test(text);
    }

    function snapNumber(raw) {
      if (!Number.isFinite(raw)) return raw > 0 ? num.max : num.min;
      const clamped = clamp(raw, num.min, num.max);
      const steps = Math.round((clamped - num.min) / num.step);
      return clamp(num.min + steps * num.step, num.min, num.max);
    }

    function numberDisplay() {
      return num.draft !== null ? String(num.draft) : formatNum3(num.value);
    }

    function shakeNumberBox() {
      numBox.classList.remove('is-shake');
      void numBox.offsetWidth;
      numBox.classList.add('is-shake');
      clearTimeout(numShakeTimer);
      numShakeTimer = setTimeout(() => numBox.classList.remove('is-shake'), 340);
    }

    function paintNumber(keepInput) {
      const display = numberDisplay();
      if (!keepInput || document.activeElement !== numInput) numInput.value = display;
      numInput.setAttribute('aria-valuenow', formatNum3(num.value));
      numInput.setAttribute('aria-valuemin', formatNum3(num.min));
      numInput.setAttribute('aria-valuemax', formatNum3(num.max));
      numInput.setAttribute('aria-valuetext', `${formatNum3(num.value)} millilitres per hour`);
      if (numInvalid) numInput.setAttribute('aria-invalid', 'true');
      else numInput.removeAttribute('aria-invalid');
      setText('num-value', formatNum3(num.value));
      setText('num-draft', num.draft !== null ? `"${num.draft}"` : '—');
      setText('num-editing', String(num.draft !== null));
      setText('num-edge', `${num.value <= num.min} / ${num.value >= num.max}`);
      setText('num-bounds', `${formatNum3(num.min)} – ${formatNum3(num.max)} · step ${formatNum3(num.step)}`);
      setText('num-last', num.last);
      if (numMsgEl) {
        numMsgEl.textContent = num.msg;
        numMsgEl.classList.toggle('is-error', !!num.err);
      }
    }

    function commitNumberDraft() {
      const had = num.draft !== null;
      let applied = true;
      if (had) {
        const raw = String(num.draft).trim();
        if (isBloodFloat(raw)) {
          const parsed = Number(raw);
          if (Number.isFinite(parsed)) num.value = snapNumber(parsed);
          else applied = false;
        } else {
          applied = false;
        }
        num.draft = null;
      }
      num.last = '.Commit';
      if (had) {
        num.msg = applied ? `Committed · value ${formatNum3(num.value)}` : `Could not parse draft — restored ${formatNum3(num.value)}`;
        num.err = !applied;
        numInvalid = !applied;
        if (!applied) shakeNumberBox();
      } else {
        num.msg = `Nothing to commit · value ${formatNum3(num.value)}`;
        num.err = false;
      }
      return applied;
    }

    function stepNumber(amount) {
      if (num.draft !== null) {
        const raw = String(num.draft).trim();
        if (isBloodFloat(raw)) {
          const parsed = Number(raw);
          if (Number.isFinite(parsed)) num.value = snapNumber(parsed);
        }
        num.draft = null;
      }
      num.value = snapNumber(num.value + num.step * amount);
      num.last = `.Step { amount: ${amount} }`;
      num.msg = `Step ${amount > 0 ? '+' : ''}${amount} × ${formatNum3(num.step)} → ${formatNum3(num.value)}`;
      num.err = false;
      numInvalid = false;
    }

    function applyNumBounds() {
      const readBound = (el, fallback) => {
        if (!el) return fallback;
        const raw = el.value.trim();
        if (raw === '') return fallback;
        const parsed = Number(raw);
        return Number.isFinite(parsed) ? parsed : fallback;
      };
      let lo = readBound(numMinEl, 0);
      let hi = readBound(numMaxEl, 1000000);
      if (lo > hi) { const t = lo; lo = hi; hi = t; }
      let step = readBound(numStepEl, 1);
      if (!Number.isFinite(step) || !(step > 0)) step = 1;
      num.min = lo;
      num.max = hi;
      num.step = step;
      num.draft = null;
      num.value = snapNumber(num.value);
      numInvalid = false;
      num.err = false;
      num.msg = `Bounds ${formatNum3(lo)} – ${formatNum3(hi)} · step ${formatNum3(step)} · value ${formatNum3(num.value)}`;
      if (numMinEl) numMinEl.value = formatNum3(lo);
      if (numMaxEl) numMaxEl.value = formatNum3(hi);
      if (numStepEl) numStepEl.value = formatNum3(step);
    }

    numInput.addEventListener('input', () => {
      num.draft = numInput.value;
      num.last = `.Edit { text: ${JSON.stringify(numInput.value)} }`;
      num.msg = 'Editing draft — Enter commits, Esc cancels';
      num.err = false;
      numInvalid = false;
      paintNumber(true);
    });
    numInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        commitNumberDraft();
        paintNumber(false);
      } else if (event.key === 'Escape') {
        event.preventDefault();
        num.draft = null;
        num.last = '.Cancel';
        num.msg = `Edit cancelled — kept ${formatNum3(num.value)}`;
        num.err = false;
        numInvalid = false;
        paintNumber(false);
      } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
        event.preventDefault();
        const amount = (event.shiftKey ? 5 : 1) * (event.key === 'ArrowUp' ? 1 : -1);
        stepNumber(amount);
        paintNumber(false);
      }
    });
    numInput.addEventListener('blur', () => {
      if (num.draft !== null) commitNumberDraft();
      paintNumber(false);
    });
    if (numDec) numDec.addEventListener('click', () => { stepNumber(-1); paintNumber(false); });
    if (numInc) numInc.addEventListener('click', () => { stepNumber(1); paintNumber(false); });
    [numMinEl, numMaxEl, numStepEl].forEach((el) => {
      if (el) el.addEventListener('change', () => { applyNumBounds(); paintNumber(false); });
    });

    paintNumber(false);
  }

  /* ==========================================================================
     MATRIX + ACCESSIBILITY — measured from live CSS tokens
     ========================================================================== */
  const contrastSystems = [];
  $$('.at-mx-cell').forEach((cell) => {
    const cs = getComputedStyle(cell);
    const rawBg = cs.getPropertyValue('--ds-bg').trim();
    const rawText = cs.getPropertyValue('--ds-text').trim();
    const rawMuted = cs.getPropertyValue('--ds-muted').trim();
    const rawAccent = cs.getPropertyValue('--ds-accent').trim();
    const rawOnAccent = cs.getPropertyValue('--ds-on-accent').trim();
    const rawSurface = cs.getPropertyValue('--ds-surface').trim();
    let bg = parseCssToken(rawBg);
    const text = parseCssToken(rawText);
    const muted = parseCssToken(rawMuted);
    const accent = parseCssToken(rawAccent);
    const onAccent = parseCssToken(rawOnAccent);
    const surfaceRaw = parseCssToken(rawSurface);
    if (!bg || !text || !muted || !accent || !onAccent || !surfaceRaw) return;
    if (bg.a < 1) bg = compositeOver(bg, { r: 1, g: 1, b: 1, a: 1 });
    const surface = surfaceRaw.a < 1 ? compositeOver(surfaceRaw, bg) : surfaceRaw;
    const ratioText = wcagContrast(text, bg);
    contrastSystems.push({
      ds: cell.dataset.ds,
      mode: cell.dataset.mode,
      bg, text, muted, accent, onAccent, surface,
      rawBg, rawText,
      ratioText,
    });
    const ratioEl = $('[data-mx-ratio]', cell);
    if (ratioEl) {
      ratioEl.textContent = `Text ${ratioText.toFixed(2)}:1 · ${gradeForRatio(ratioText).label}`;
      ratioEl.title = `Body text ${rawText} on ${rawBg} = ${ratioText.toFixed(2)}:1`;
    }
  });

  const a11yBody = $('#a11y-body');
  if (a11yBody && contrastSystems.length) {
    let rows = '';
    let total = 0, passAA = 0, passAAA = 0;
    const cellHtml = (ratio) => {
      const g = gradeForRatio(ratio);
      total += 1;
      if (ratio >= 4.5) passAA += 1;
      if (ratio >= 7) passAAA += 1;
      return `<td><span class="at-num-cell"><b>${ratio.toFixed(2)}:1</b><span class="at-badge ${g.cls}">${g.label}</span></span></td>`;
    };
    contrastSystems.forEach((entry) => {
      const ds = entry.ds;
      const mode = entry.mode;
      const rText = entry.ratioText;
      const rMuted = wcagContrast(entry.muted, entry.bg);
      const rAccent = wcagContrast(entry.accent, entry.surface);
      const rOn = wcagContrast(entry.onAccent, entry.accent);
      const swatch = `linear-gradient(135deg, ${cssColor(entry.bg)} 0 50%, ${cssColor(entry.accent)} 50% 100%)`;
      rows += `<tr>` +
        `<th scope="row"><span class="at-sys"><i style="background:${swatch}" aria-hidden="true"></i>${esc(DS_LABEL[ds] || ds)}</span></th>` +
        `<td><span class="at-mode-pill">${esc(MODE_LABEL[mode] || mode)}</span></td>` +
        cellHtml(rText) + cellHtml(rMuted) + cellHtml(rAccent) + cellHtml(rOn) +
        `</tr>`;
    });
    a11yBody.innerHTML = rows;
    setText('a11y-summary', `${total} pairs measured · ${passAA} meet AA · ${passAAA} reach AAA · ${total - passAA} below 4.5:1`);
  }

  /* ==========================================================================
     API EXPLORER — generated api.json
     ========================================================================== */
  const apiModsEl = $('#api-mods');
  const apiDetailEl = $('#api-detail');
  const apiStatsEl = $('#api-stats');
  const apiFilterEl = $('#api-filter');
  const apiFeaturedEl = $('#api-featured');
  if (apiModsEl && apiDetailEl && apiStatsEl) {
    let apiData = null;
    let apiSelected = null;
    let apiFiltered = [];
    let apiQuery = '';
    const FEATURED_NOTES = {
      date: 'Gregorian civil dates, month grids, calendar state and range picking.',
      picker: 'Generic fuzzy-searchable combobox state for single and multiple selection.',
      color_picker: 'HSB/HSL/RGB picker math, hex validation and brand swatches.',
      number_field: 'Numeric drafts, snapping, clamping, step events and cancel semantics.',
      color: 'sRGB colour maths, HSV/HSL/hex conversions, luminance and alpha helpers.',
    };

    const highlightSignature = (sig) => {
      const safe = esc(String(sig || ''));
      return safe.replace(/\b(pub|fn|mut|move|struct|enum|const|let)\b/g, '<span class="at-fn-kw">$1</span>');
    };

    const moduleMatches = (mod, q) => {
      const tokens = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
      if (!tokens.length) return true;
      const parts = [mod.name || '', mod.path || ''];
      (mod.functions || []).forEach((f) => parts.push(f.name || '', f.signature || ''));
      (mod.structs || []).forEach((s) => parts.push(s.name || ''));
      (mod.enums || []).forEach((e) => parts.push(e.name || ''));
      (mod.constants || []).forEach((c) => parts.push(typeof c === 'string' ? c : (c.name || '')));
      const hay = parts.join(' ').toLowerCase();
      return tokens.every((t) => hay.includes(t));
    };

    const renderApiList = () => {
      if (!apiData) return;
      if (!apiFiltered.length) {
        apiModsEl.innerHTML = '<li class="at-api-none">No modules match this filter.</li>';
        return;
      }
      apiModsEl.innerHTML = apiFiltered.map((mod) => {
        const on = mod.name === apiSelected;
        const count = (mod.functions || []).length;
        return `<li><button type="button" class="at-api-mod${on ? ' is-on' : ''}" data-module="${esc(mod.name)}" aria-pressed="${on}">` +
          `<span>${esc(mod.name)}</span><em>${count}</em></button></li>`;
      }).join('');
    };

    const renderApiDetail = (mod) => {
      const fns = Array.isArray(mod.functions) ? mod.functions : [];
      const structs = Array.isArray(mod.structs) ? mod.structs : [];
      const enums = Array.isArray(mod.enums) ? mod.enums : [];
      const consts = Array.isArray(mod.constants) ? mod.constants : [];
      const testMap = (apiData && apiData.testsByFile) || {};
      const tests = Number(testMap[`${mod.name}_tests.blood`] || 0);
      const tags = [`${fns.length} function${fns.length === 1 ? '' : 's'}`];
      if (structs.length) tags.push(`${structs.length} struct${structs.length === 1 ? '' : 's'}`);
      if (enums.length) tags.push(`${enums.length} enum${enums.length === 1 ? '' : 's'}`);
      if (consts.length) tags.push(`${consts.length} constant${consts.length === 1 ? '' : 's'}`);
      if (tests) tags.push(`${tests} tests`);
      const symbols = [];
      if (structs.length) symbols.push(`<span><b>Structs</b> ${structs.map((s) => esc(s.name)).join(' · ')}</span>`);
      if (enums.length) symbols.push(`<span><b>Enums</b> ${enums.map((e) => esc(e.name)).join(' · ')}</span>`);
      if (consts.length) symbols.push(`<span><b>Constants</b> ${consts.map((c) => esc(typeof c === 'string' ? c : (c && c.name) || '')).join(' · ')}</span>`);
      const fnHtml = fns.length
        ? fns.map((f, i) => `<div class="at-fn"><span class="at-fn-no">${String(f.line == null ? i + 1 : f.line).padStart(3, '0')}</span><div><code class="at-fn-code">${highlightSignature(f.signature)}</code></div></div>`).join('')
        : '<p class="at-api-note">No public functions are documented for this module.</p>';
      apiDetailEl.innerHTML = `<div class="at-mod-detail">` +
        `<div class="at-mod-head"><div><h3>${esc(mod.name)}</h3><span class="at-mod-path">${esc(mod.path || `pkg/myblood/${mod.name}.blood`)}</span></div>` +
        `<div class="at-mod-tags">${tags.map((t) => `<span class="pill">${esc(t)}</span>`).join('')}</div></div>` +
        (symbols.length ? `<div class="at-mod-symbols">${symbols.join('')}</div>` : '') +
        `<div class="at-fn-list" aria-label="Public functions">${fnHtml}</div>` +
        `<p class="at-api-note">Generated from source line numbers by <code>scripts/gen-docs.mjs</code>. See <code>llms.txt</code> for usage rules and <code>llms-full.txt</code> for the full reference.</p>` +
        `</div>`;
    };

    const renderApiFeatured = () => {
      if (!apiFeaturedEl || !apiData) return;
      const mods = apiData.modules || [];
      const byName = new Map(mods.map((m) => [m.name, m]));
      const ordered = (Array.isArray(apiData.featured) ? apiData.featured : []).map((n) => byName.get(n)).filter(Boolean);
      if (!ordered.length) {
        ordered.push.apply(ordered, mods.slice(0, 5));
      }
      apiFeaturedEl.innerHTML = ordered.map((mod, i) => {
        const fns = (mod.functions || []).length;
        const structs = (mod.structs || []).length;
        const enums = (mod.enums || []).length;
        const note = FEATURED_NOTES[mod.name] || 'Public module compiled straight from the package source.';
        return `<button type="button" class="at-feat-card" data-feat-module="${esc(mod.name)}">` +
          `<div class="at-feat-top"><span class="at-doc-k">Featured ${String(i + 1).padStart(2, '0')}</span><span class="at-feat-fns">${fns} fns</span></div>` +
          `<b>${esc(mod.name)}.blood</b><p>${esc(note)}</p>` +
          `<span class="at-feat-fns">${structs} structs · ${enums} enums · open in explorer →</span>` +
          `</button>`;
      }).join('');
    };

    const selectApiModule = (name, opts) => {
      if (!apiData) return;
      const mod = (apiData.modules || []).find((m) => m.name === name);
      if (!mod) return;
      const options = opts || {};
      if (options.clearFilter) {
        apiQuery = '';
        apiFiltered = apiData.modules.slice();
        if (apiFilterEl) apiFilterEl.value = '';
      }
      apiSelected = name;
      renderApiList();
      renderApiDetail(mod);
      if (options.reveal) {
        const explorer = $('.at-api');
        if (explorer) explorer.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
        const activeBtn = $('.at-api-mod.is-on', apiModsEl);
        if (activeBtn) activeBtn.focus({ preventScroll: true });
      }
    };

    const showApiUnavailable = (message) => {
      apiStatsEl.textContent = 'api.json unavailable';
      apiModsEl.replaceChildren();
      if (apiFeaturedEl) apiFeaturedEl.replaceChildren();
      apiDetailEl.innerHTML = `<div class="at-api-empty"><svg aria-hidden="true"><use href="#i-layers"/></svg>` +
        `<b>Catalog unavailable</b><span class="at-api-error">${esc(message)}</span></div>`;
    };

    if (apiFilterEl) {
      apiFilterEl.addEventListener('input', () => {
        apiQuery = apiFilterEl.value;
        if (!apiData) return;
        apiFiltered = apiData.modules.filter((m) => moduleMatches(m, apiQuery));
        renderApiList();
      });
      apiFilterEl.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && apiFilterEl.value) {
          event.preventDefault();
          apiFilterEl.value = '';
          apiQuery = '';
          if (apiData) {
            apiFiltered = apiData.modules.slice();
            renderApiList();
          }
        }
      });
    }

    apiModsEl.addEventListener('click', (event) => {
      const btn = event.target.closest('.at-api-mod[data-module]');
      if (!btn) return;
      selectApiModule(btn.dataset.module);
    });
    if (apiFeaturedEl) apiFeaturedEl.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-feat-module]');
      if (!btn || !apiData) return;
      selectApiModule(btn.dataset.featModule, { reveal: true, clearFilter: true });
    });

    if (location.protocol === 'file:') {
      showApiUnavailable('Open this page through the assembled site (./scripts/assemble-site.sh) so api.json can be fetched.');
    } else {
      fetch('../api.json', { cache: 'no-store' })
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json();
        })
        .then((data) => {
          if (!data || !Array.isArray(data.modules)) throw new Error('Malformed api.json');
          apiData = data;
          const counts = data.counts || {};
          const moduleCount = counts.modules != null ? counts.modules : data.modules.length;
          const fnCount = counts.publicFunctions != null ? counts.publicFunctions : data.modules.reduce((sum, m) => sum + ((m.functions || []).length), 0);
          const testCount = counts.tests != null ? counts.tests : 0;
          apiStatsEl.textContent = `${moduleCount} modules · ${fnCount} public functions · ${testCount} tests`;
          apiFiltered = data.modules.slice();
          renderApiFeatured();
          const initial = data.modules.some((m) => m.name === 'date') ? 'date' : (data.modules[0] && data.modules[0].name);
          if (initial) selectApiModule(initial);
          else {
            renderApiList();
            apiDetailEl.innerHTML = '<div class="at-api-empty"><svg aria-hidden="true"><use href="#i-layers"/></svg><b>No modules indexed</b><span>api.json contained no modules.</span></div>';
          }
        })
        .catch(() => {
          showApiUnavailable('Could not load api.json. Serve the assembled site so the generated catalog sits next to the atlas, or use the static links above.');
        });
    }
  }

  /* ==========================================================================
     B.06 — IDE WORKBENCH & LIVE CODE DIFF (ide_workbench.blood + diff_view.blood)
     ========================================================================== */
  const ideFilesEl = $('#ide-files');
  const ideFuzzyEl = $('#ide-fuzzy');
  const ideEditorEl = $('#ide-editor');
  const ideDiffEl = $('#ide-diff');
  const ideActiveEl = $('#ide-active');
  const ideStatsEl = $('#ide-stats');
  const ideDirtyEl = $('#ide-dirty');
  const ideHitsEl = $('#ide-hits');
  const ideSaveBtn = $('#ide-save');
  const ideResetBtn = $('#ide-reset');
  const ideModeWrap = $('#ide-diff-mode');

  if (ideFilesEl && ideEditorEl && ideDiffEl) {
    const ideBuffers = [
      {
        path: 'pkg/myblood/engine.blood',
        saved: 'namespace myblood\n\npub fn frame_budget_ms(hz: f32) -> f32 {\n    1000.0 / hz\n}',
        text: 'namespace myblood\n\npub fn frame_budget_ms(hz: f32) -> f32 {\n    let clamped = if hz < 30.0 { 30.0 } else { hz }\n    1000.0 / clamped\n}',
      },
      {
        path: 'pkg/myblood/dock.blood',
        saved: 'pub fn split_ratio(r: f32) -> f32 {\n    clamp_f32(r, 0.1, 0.9)\n}',
        text: 'pub fn split_ratio(r: f32) -> f32 {\n    clamp_f32(r, 0.1, 0.9)\n}',
      },
      {
        path: 'pkg/myblood/diff_view.blood',
        saved: 'pub fn diff_label(added: u64, removed: u64) -> str {\n    "+${added} / -${removed}"\n}',
        text: 'pub fn diff_label(added: u64, removed: u64) -> str {\n    "patch +${added} / -${removed}"\n}',
      },
      {
        path: 'pkg/myblood-mobile/widgets.blood',
        saved: 'pub fn ds_toast_tone(ok: bool) -> str {\n    if ok { "success" } else { "error" }\n}',
        text: 'pub fn ds_toast_tone(ok: bool) -> str {\n    if ok { "success" } else { "error" }\n}',
      },
    ];
    let ideActiveIdx = 0;
    let ideDiffMode = 'unified';

    const ideFuzzyScore = (q, target) => {
      const ql = q.trim().toLowerCase();
      if (!ql) return { score: 1, indices: [] };
      const tl = target.toLowerCase();
      let qi = 0, score = 0, streak = 0;
      const indices = [];
      for (let i = 0; i < tl.length && qi < ql.length; i++) {
        if (tl[i] === ql[qi]) {
          score += 4 + (streak ? 8 : 0) + (i === 0 || '/._-'.includes(tl[i - 1]) ? 12 : 0);
          indices.push(i);
          streak += 1;
          qi += 1;
        } else {
          streak = 0;
        }
      }
      return qi === ql.length ? { score, indices } : { score: 0, indices: [] };
    };

    const ideComputeDiff = (oldStr, newStr) => {
      const a = oldStr.length ? oldStr.split('\n') : [];
      const b = newStr.length ? newStr.split('\n') : [];
      const na = a.length, nb = b.length;
      const dp = Array.from({ length: na + 1 }, () => new Uint32Array(nb + 1));
      for (let i = na - 1; i >= 0; i--) {
        for (let j = nb - 1; j >= 0; j--) {
          dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
        }
      }
      const out = [];
      let i = 0, j = 0;
      while (i < na || j < nb) {
        if (i < na && j < nb && a[i] === b[j]) {
          out.push({ kind: 'eq', ol: i + 1, nl: j + 1, text: a[i] }); i++; j++;
        } else if (i < na && (j === nb || dp[i + 1][j] >= dp[i][j + 1])) {
          out.push({ kind: 'rem', ol: i + 1, nl: null, text: a[i] }); i++;
        } else {
          out.push({ kind: 'add', ol: null, nl: j + 1, text: b[j] }); j++;
        }
      }
      return out;
    };

    const ideHighlight = (text, indices) => {
      if (!indices.length) return esc(text);
      const set = new Set(indices);
      let html = '';
      for (let i = 0; i < text.length; i++) {
        const ch = esc(text[i]);
        html += set.has(i) ? `<mark>${ch}</mark>` : ch;
      }
      return html;
    };

    const renderIde = () => {
      const q = ideFuzzyEl ? ideFuzzyEl.value : '';
      const ranked = ideBuffers
        .map((buf, idx) => ({ buf, idx, m: ideFuzzyScore(q, buf.path) }))
        .filter((x) => x.m.score > 0)
        .sort((x, y) => y.m.score - x.m.score);

      ideFilesEl.innerHTML = ranked.map(({ buf, idx, m }) => {
        const dirty = buf.text !== buf.saved;
        return `<button type="button" class="at-ide-file${idx === ideActiveIdx ? ' is-active' : ''}" data-ide-idx="${idx}" role="option" aria-selected="${idx === ideActiveIdx}">` +
          `<span>${ideHighlight(buf.path, m.indices)}</span>` +
          `<span class="at-ide-git${dirty ? ' is-mod' : ''}">${dirty ? 'M' : 'OK'}</span>` +
          `</button>`;
      }).join('') || '<div class="at-ide-file">No matching files</div>';

      const cur = ideBuffers[ideActiveIdx];
      if (ideEditorEl.value !== cur.text) ideEditorEl.value = cur.text;
      const diff = ideComputeDiff(cur.saved, cur.text);
      let added = 0, removed = 0, hunks = 0, inHunk = false;
      for (const d of diff) {
        if (d.kind === 'add') { added++; if (!inHunk) { hunks++; inHunk = true; } }
        else if (d.kind === 'rem') { removed++; if (!inHunk) { hunks++; inHunk = true; } }
        else { inHunk = false; }
      }

      if (ideDiffMode === 'unified') {
        ideDiffEl.innerHTML = diff.map((d) => {
          const cls = d.kind === 'add' ? ' is-add' : d.kind === 'rem' ? ' is-rem' : '';
          const sig = d.kind === 'add' ? '+' : d.kind === 'rem' ? '-' : ' ';
          const ln = d.kind === 'rem' ? d.ol : d.nl;
          return `<div class="at-diff-row${cls}"><span class="ln">${ln || ''}</span><span class="sig">${sig}</span><span>${esc(d.text)}</span></div>`;
        }).join('');
      } else {
        const rows = [];
        for (let k = 0; k < diff.length;) {
          if (diff[k].kind === 'eq') {
            rows.push({ l: diff[k], r: diff[k] }); k++;
          } else {
            const rems = [], adds = [];
            while (k < diff.length && diff[k].kind !== 'eq') {
              (diff[k].kind === 'rem' ? rems : adds).push(diff[k]); k++;
            }
            const pairs = Math.max(rems.length, adds.length);
            for (let p = 0; p < pairs; p++) rows.push({ l: rems[p] || null, r: adds[p] || null });
          }
        }
        ideDiffEl.innerHTML = rows.map(({ l, r }) => {
          const lc = l && l.kind === 'rem' ? ' is-rem' : '';
          const rc = r && r.kind === 'add' ? ' is-add' : '';
          return `<div class="at-diff-split">` +
            `<div class="at-diff-cell${lc}"><span class="ln">${l ? l.ol : ''}</span><span>${l ? esc(l.text) : ''}</span></div>` +
            `<div class="at-diff-cell${rc}"><span class="ln">${r ? r.nl : ''}</span><span>${r ? esc(r.text) : ''}</span></div>` +
            `</div>`;
        }).join('');
      }

      const dirtyCount = ideBuffers.filter((b) => b.text !== b.saved).length;
      if (ideActiveEl) ideActiveEl.textContent = cur.path;
      if (ideStatsEl) ideStatsEl.textContent = `+${added} / -${removed} · ${hunks} hunk${hunks === 1 ? '' : 's'}`;
      if (ideDirtyEl) ideDirtyEl.textContent = String(dirtyCount);
      if (ideHitsEl) ideHitsEl.textContent = `${ranked.length} / ${ideBuffers.length}`;
    };

    ideFilesEl.addEventListener('click', (event) => {
      const btn = event.target.closest('button[data-ide-idx]');
      if (!btn) return;
      ideActiveIdx = Number(btn.dataset.ideIdx);
      renderIde();
    });
    if (ideFuzzyEl) ideFuzzyEl.addEventListener('input', renderIde);
    ideEditorEl.addEventListener('input', () => {
      ideBuffers[ideActiveIdx].text = ideEditorEl.value;
      renderIde();
    });
    if (ideSaveBtn) ideSaveBtn.addEventListener('click', () => {
      ideBuffers[ideActiveIdx].saved = ideBuffers[ideActiveIdx].text;
      renderIde();
    });
    if (ideResetBtn) ideResetBtn.addEventListener('click', () => {
      ideBuffers[ideActiveIdx].text = ideBuffers[ideActiveIdx].saved;
      renderIde();
    });
    if (ideModeWrap) ideModeWrap.addEventListener('click', (event) => {
      const btn = event.target.closest('button[data-ide-mode]');
      if (!btn) return;
      ideDiffMode = btn.dataset.ideMode;
      $$('button[data-ide-mode]', ideModeWrap).forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderIde();
    });
    renderIde();
  }

  /* ==========================================================================
     B.07 — SEED-TO-WCAG TOKEN GENERATOR (palette_gen.blood)
     ========================================================================== */
  const pgColorEl = $('#pg-color');
  const pgHexEl = $('#pg-hex');
  const pgRampEl = $('#pg-ramp');
  const pgPreviewEl = $('#pg-preview');
  const pgCardEl = $('#pg-card');
  const pgPresetsEl = $('#pg-presets');
  const pgPolarityEl = $('#pg-polarity');
  if (pgColorEl && pgRampEl && pgPreviewEl && pgCardEl) {
    let pgDark = true;
    const pgStops = [
      ['50', 0.65, 0.96], ['100', 0.72, 0.91], ['200', 0.80, 0.82],
      ['300', 0.88, 0.71], ['400', 0.95, 0.59], ['500', 1.00, 0.48],
      ['600', 0.96, 0.39], ['700', 0.90, 0.30], ['800', 0.82, 0.21],
      ['900', 0.74, 0.13], ['950', 0.65, 0.07],
    ];
    const pgHslToRgb = (h, s, l) => {
      const st = stateFromHsl(h, s, l, 1);
      return colorStateToRgb(st);
    };
    const pgRgbHex = (c) => '#' + [c.r, c.g, c.b].map((x) => Math.round(clampUnit(x) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
    const pgLum = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
    const pgRatio = (a, b) => {
      const l1 = pgLum(a), l2 = pgLum(b);
      return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    };
    const pgEnsureContrast = (fg, bg, minR) => {
      if (pgRatio(fg, bg) >= minR) return fg;
      const bgDark = pgLum(bg) < 0.4;
      const hsl = rgbToHslColor(fg);
      for (let step = 1; step < 20; step++) {
        const nextL = bgDark ? clampUnit(hsl.l + step * 0.045) : clampUnit(hsl.l - step * 0.045);
        const cand = pgHslToRgb(hsl.h, hsl.s, nextL);
        if (pgRatio(cand, bg) >= minR) return cand;
      }
      const w = { r: 0.98, g: 0.98, b: 0.98, a: 1 }, k = { r: 0.04, g: 0.04, b: 0.04, a: 1 };
      return pgRatio(w, bg) >= pgRatio(k, bg) ? w : k;
    };

    const renderPaletteGen = (hexStr) => {
      const parsed = parseHexColor(hexStr);
      if (!parsed) return;
      const cleanHex = pgRgbHex(parsed);
      pgColorEl.value = cleanHex.toLowerCase();
      if (pgHexEl && document.activeElement !== pgHexEl) pgHexEl.value = cleanHex;

      const hsl = rgbToHslColor(parsed);
      const baseS = clamp(hsl.s, 0.08, 0.92);
      const ramp = pgStops.map(([label, sf, l]) => ({ label, color: pgHslToRgb(hsl.h, baseS * sf, l) }));

      pgRampEl.innerHTML = ramp.map((stop) => {
        const hex = pgRgbHex(stop.color);
        const fg = pgLum(stop.color) < 0.45 ? '#f8f8f8' : '#111111';
        return `<div class="at-pg-stop" style="background:${hex};color:${fg}" title="t${stop.label} ${hex}">${stop.label}</div>`;
      }).join('');

      const ns = clamp(hsl.s * 0.16, 0.02, 0.14);
      const bg = pgHslToRgb(hsl.h, ns, pgDark ? 0.07 : 0.97);
      const surface = pgHslToRgb(hsl.h, ns, pgDark ? 0.12 : 0.93);
      const border = pgHslToRgb(hsl.h, ns * 1.4, pgDark ? 0.28 : 0.76);
      const accent = pgEnsureContrast(pgDark ? ramp[3].color : ramp[6].color, surface, 4.5);
      const w = { r: 0.98, g: 0.98, b: 0.98, a: 1 }, k = { r: 0.05, g: 0.05, b: 0.05, a: 1 };
      const onAccent = pgRatio(w, accent) >= pgRatio(k, accent) ? w : k;
      const text = pgEnsureContrast(pgHslToRgb(hsl.h, ns * 0.5, pgDark ? 0.94 : 0.10), surface, 7.0);
      const muted = pgEnsureContrast(pgHslToRgb(hsl.h, ns * 0.6, pgDark ? 0.68 : 0.38), surface, 4.5);

      pgPreviewEl.style.background = pgRgbHex(bg);
      pgCardEl.style.background = pgRgbHex(surface);
      pgCardEl.style.borderColor = pgRgbHex(border);
      pgCardEl.style.color = pgRgbHex(text);
      const pill = $('#pg-pill'), meta = $('#pg-meta'), copy = $('#pg-card-copy'), cta = $('#pg-cta'), ghost = $('#pg-ghost');
      if (pill) { pill.style.background = pgRgbHex(accent); pill.style.color = pgRgbHex(onAccent); }
      if (meta) { meta.style.color = pgRgbHex(muted); meta.textContent = `Seed ${cleanHex} · ${pgDark ? 'Dark' : 'Light'}`; }
      if (copy) copy.style.color = pgRgbHex(muted);
      if (cta) { cta.style.background = pgRgbHex(accent); cta.style.color = pgRgbHex(onAccent); }
      if (ghost) { ghost.style.borderColor = pgRgbHex(border); ghost.style.color = pgRgbHex(text); }

      const fmt = (r) => `${r.toFixed(1)}:1 · ${r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : 'Fail'}`;
      const rBg = $('#pg-r-bg'), rSurf = $('#pg-r-surf'), rAcc = $('#pg-r-acc'), rOn = $('#pg-r-onacc'), snip = $('#snip-pg');
      if (rBg) rBg.textContent = fmt(pgRatio(text, bg));
      if (rSurf) rSurf.textContent = fmt(pgRatio(text, surface));
      if (rAcc) rAcc.textContent = fmt(pgRatio(accent, surface));
      if (rOn) rOn.textContent = fmt(pgRatio(onAccent, accent));
      if (snip) snip.textContent = `let seed = myblood.color_from_hex("${cleanHex}")\nlet dt = myblood.generate_tokens_from_seed(.Material3, seed, ${pgDark})`;
    };

    pgColorEl.addEventListener('input', () => renderPaletteGen(pgColorEl.value));
    if (pgHexEl) pgHexEl.addEventListener('input', () => {
      if (parseHexColor(pgHexEl.value)) renderPaletteGen(pgHexEl.value);
    });
    if (pgPresetsEl) pgPresetsEl.addEventListener('click', (event) => {
      const btn = event.target.closest('button[data-pg-seed]');
      if (btn) renderPaletteGen(btn.dataset.pgSeed);
    });
    if (pgPolarityEl) pgPolarityEl.addEventListener('click', (event) => {
      const btn = event.target.closest('button[data-pg-dark]');
      if (!btn) return;
      pgDark = btn.dataset.pgDark === 'true';
      $$('button[data-pg-dark]', pgPolarityEl).forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderPaletteGen(pgColorEl.value);
    });
    renderPaletteGen('#2563EB');
  }

  /* ==========================================================================
     B.08 — FLAMEGRAPH PROFILER & REACTIVE FORMULA DAG
     ========================================================================== */
  const fgStageEl = $('#fg-stage');
  const fgSearchEl = $('#fg-search');
  const fgResetEl = $('#fg-reset');
  if (fgStageEl) {
    const fgSpans = [
      { id: 1, depth: 0, name: 'frame_tick', cat: 'engine', start: 0, dur: 8000, self: 1000, bg: '#475569' },
      { id: 2, depth: 1, name: 'layout_tree', cat: 'layout', start: 200, dur: 3000, self: 1200, bg: '#2563EB' },
      { id: 3, depth: 2, name: 'shape_glyphs', cat: 'text', start: 400, dur: 1800, self: 1800, bg: '#059669' },
      { id: 4, depth: 1, name: 'gpu_submit', cat: 'render', start: 3500, dur: 4000, self: 2600, bg: '#C8102E' },
      { id: 5, depth: 2, name: 'atlas_upload', cat: 'render', start: 3700, dur: 1400, self: 1400, bg: '#D97706' },
      { id: 6, depth: 3, name: 'sdf_raster', cat: 'text', start: 550, dur: 900, self: 900, bg: '#7C3AED' },
    ];
    let fgWin = [0, 8000];
    let fgSel = fgSpans[0];

    const renderFlamegraph = () => {
      const q = (fgSearchEl?.value || '').trim().toLowerCase();
      const [ws, we] = fgWin;
      const span = Math.max(1, we - ws);
      fgStageEl.innerHTML = '';
      fgSpans.forEach((sp) => {
        const se = sp.start + sp.dur;
        if (se <= ws || sp.start >= we) return;
        const vs = Math.max(sp.start, ws);
        const ve = Math.min(se, we);
        const leftPct = ((vs - ws) / span) * 100;
        const widthPct = ((ve - vs) / span) * 100;
        if (widthPct < 1.2) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'at-fg-bar';
        const match = q && (sp.name.toLowerCase().includes(q) || sp.cat.toLowerCase().includes(q));
        if (q) btn.classList.add(match ? 'is-match' : 'is-dim');
        btn.style.left = `calc(${leftPct.toFixed(2)}% + 8px)`;
        btn.style.width = `calc(${widthPct.toFixed(2)}% - 12px)`;
        btn.style.top = `${8 + sp.depth * 28}px`;
        btn.style.background = sp.bg;
        btn.textContent = `${sp.name} (${sp.dur}µs)`;
        btn.title = `${sp.name} [${sp.cat}] · total ${sp.dur}µs · self ${sp.self}µs`;
        btn.addEventListener('click', () => {
          fgWin = [sp.start, sp.start + sp.dur];
          fgSel = sp;
          renderFlamegraph();
        });
        fgStageEl.appendChild(btn);
      });
      const winEl = $('#fg-win'), selEl = $('#fg-sel'), hotEl = $('#fg-hot'), snipEl = $('#snip-fg');
      if (winEl) winEl.textContent = `${ws} – ${we} µs`;
      if (selEl) selEl.textContent = `${fgSel.name} (${fgSel.dur} µs, self ${fgSel.self} µs)`;
      if (hotEl) hotEl.textContent = 'gpu_submit · 2600 µs self';
      if (snipEl) snipEl.textContent = `let rects = fg.compute_layout(800.0, 22.0, ${ws}u64, ${we}u64, 1.0, "${q}")\nlet _ = sheet.set_cell("B3", "=IF(B1<=8.33, 120, 60)")`;
    };

    if (fgSearchEl) fgSearchEl.addEventListener('input', renderFlamegraph);
    if (fgResetEl) fgResetEl.addEventListener('click', () => {
      fgWin = [0, 8000];
      fgSel = fgSpans[0];
      renderFlamegraph();
    });
    renderFlamegraph();

    const ssInputs = $$('.at-ss-in');
    const evalMiniSheet = () => {
      const raw = {};
      ssInputs.forEach((inp) => { raw[inp.dataset.cell] = inp.value.trim(); });
      const vals = {};
      const numOf = (k) => {
        if (k in vals) return vals[k];
        const v = Number(raw[k]);
        return Number.isFinite(v) ? v : 0;
      };
      ['A1', 'A2', 'A3'].forEach((k) => { vals[k] = numOf(k); });
      const evalExpr = (expr) => {
        const s = expr.trim();
        if (!s.startsWith('=')) return Number(s) || 0;
        const body = s.slice(1).trim().toUpperCase();
        const rangeVals = (r) => {
          if (r === 'A1:A3') return [vals.A1, vals.A2, vals.A3];
          return r.split(',').map((x) => {
            const t = x.trim();
            return t in vals ? vals[t] : Number(t) || 0;
          });
        };
        let m = body.match(/^SUM\((.+)\)$/);
        if (m) return rangeVals(m[1]).reduce((a, b) => a + b, 0);
        m = body.match(/^AVG\((.+)\)$/);
        if (m) { const arr = rangeVals(m[1]); return arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0; }
        m = body.match(/^MIN\((.+)\)$/);
        if (m) return Math.min(...rangeVals(m[1]));
        m = body.match(/^MAX\((.+)\)$/);
        if (m) return Math.max(...rangeVals(m[1]));
        m = body.match(/^IF\(([^,]+),([^,]+),([^,]+)\)$/);
        if (m) {
          const cond = m[1].trim();
          const cm = cond.match(/^([A-Z]\d+)\s*(<=|>=|<|>|==)\s*([0-9.]+)$/);
          let ok = false;
          if (cm) {
            const lhs = numOf(cm[1]), rhs = Number(cm[3]);
            if (cm[2] === '<=') ok = lhs <= rhs;
            else if (cm[2] === '>=') ok = lhs >= rhs;
            else if (cm[2] === '<') ok = lhs < rhs;
            else if (cm[2] === '>') ok = lhs > rhs;
            else ok = Math.abs(lhs - rhs) < 1e-6;
          }
          const branch = (ok ? m[2] : m[3]).trim();
          return branch in vals ? vals[branch] : Number(branch) || 0;
        }
        return NaN;
      };
      ['B1', 'B2', 'B3'].forEach((k) => {
        const out = evalExpr(raw[k] || '');
        vals[k] = Number.isFinite(out) ? out : 0;
        const td = $(`.at-ss-val[data-out="${k}"]`);
        if (td) td.textContent = Number.isFinite(out) ? (k === 'B3' && (out === 120 || out === 60) ? `${out} Hz` : out.toFixed(2)) : '#PARSE!';
      });
    };
    ssInputs.forEach((inp) => inp.addEventListener('input', evalMiniSheet));
    evalMiniSheet();
  }

  /* ==========================================================================
     B.09 — CRITICAL-PATH GANTT & REACTIVE MULTI-SERIES CHART
     ========================================================================== */
  const gcGanttEl = $('#gc-gantt');
  const gcChartEl = $('#gc-chart');
  if (gcGanttEl && gcChartEl) {
    const gpuIn = $('#gc-gpu-days');
    const docsIn = $('#gc-docs-days');
    const gpuVal = $('#gc-gpu-val');
    const docsVal = $('#gc-docs-val');

    const renderGanttCpm = () => {
      const d1 = 4;
      const d2 = Number(gpuIn?.value || 6);
      const d3 = Number(docsIn?.value || 2);
      if (gpuVal) gpuVal.textContent = String(d2);
      if (docsVal) docsVal.textContent = String(d3);
      if (gpuIn) gpuIn.style.setProperty('--fill', `${((d2 - 1) / 9) * 100}%`);
      if (docsIn) docsIn.style.setProperty('--fill', `${((d3 - 1) / 9) * 100}%`);

      const total = d1 + Math.max(d2, d3);
      const t2Crit = d2 >= d3;
      const t3Crit = d3 >= d2;
      const docsSlack = Math.max(0, total - (d1 + d3));
      const rows = [
        { name: 'Design Tokens', es: 0, dur: d1, crit: true, mile: false },
        { name: 'GPU Renderer', es: d1, dur: d2, crit: t2Crit, mile: false },
        { name: 'Docs Draft', es: d1, dur: d3, crit: t3Crit, mile: false },
        { name: 'Release v2.4', es: total, dur: 0, crit: true, mile: true },
      ];
      const maxSpan = Math.max(12, total + 1);
      gcGanttEl.innerHTML = rows.map((r) => {
        const left = (r.es / maxSpan) * 100;
        const width = r.mile ? 4 : Math.max(6, (r.dur / maxSpan) * 100);
        const cls = `at-gantt-bar ${r.crit ? 'is-crit' : 'is-slack'}${r.mile ? ' is-mile' : ''}`;
        return `<div class="at-gantt-row"><span>${r.name}</span><div class="at-gantt-track"><div class="${cls}" style="left:${left.toFixed(1)}%;width:${width.toFixed(1)}%">${r.mile ? '' : `${r.dur}d`}</div></div></div>`;
      }).join('');

      const critCount = rows.filter((r) => r.crit).length;
      const totalEl = $('#gc-total'), critEl = $('#gc-crit'), slackEl = $('#gc-slack'), snipEl = $('#snip-gc');
      if (totalEl) totalEl.textContent = `${total.toFixed(1)} d`;
      if (critEl) critEl.textContent = `${critCount} / 4`;
      if (slackEl) slackEl.textContent = `${docsSlack.toFixed(1)} d`;
      if (snipEl) snipEl.textContent = `let sched = gs.compute_schedule() // total_days=${total.toFixed(1)}, critical=${critCount}\nlet lay = ce.compute_layout(640.0, 320.0, 48.0, 16.0, 16.0, 32.0)`;
    };

    if (gpuIn) gpuIn.addEventListener('input', renderGanttCpm);
    if (docsIn) docsIn.addEventListener('input', renderGanttCpm);
    renderGanttCpm();

    const fpsData = [116, 119, 120, 118, 120, 120, 119, 120];
    const drawData = [38, 42, 40, 48, 36, 39, 41, 35];
    const padL = 32, padR = 14, padT = 16, padB = 22, w = 360, h = 150;
    const pw = w - padL - padR, ph = h - padT - padB;
    const pts = fpsData.map((y, i) => ({
      i,
      fps: y,
      draws: drawData[i],
      px: padL + (i / (fpsData.length - 1)) * pw,
      py: padT + ph - (y / 140) * ph,
      by: padT + ph - (drawData[i] / 140) * ph,
    }));

    const lineD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.px.toFixed(1)} ${p.py.toFixed(1)}`).join(' ');
    const areaD = `${lineD} L ${pts[pts.length - 1].px.toFixed(1)} ${padT + ph} L ${pts[0].px.toFixed(1)} ${padT + ph} Z`;
    const barsSvg = pts.map((p) => `<rect x="${(p.px - 8).toFixed(1)}" y="${p.by.toFixed(1)}" width="16" height="${(padT + ph - p.by).toFixed(1)}" rx="2" fill="#2563EB" opacity="0.45" />`).join('');
    const dotsSvg = pts.map((p) => `<circle cx="${p.px.toFixed(1)}" cy="${p.py.toFixed(1)}" r="3.2" fill="#C8102E" />`).join('');
    const ticksSvg = [0, 70, 140].map((v) => {
      const ty = padT + ph - (v / 140) * ph;
      return `<line x1="${padL}" y1="${ty.toFixed(1)}" x2="${w - padR}" y2="${ty.toFixed(1)}" stroke="currentColor" opacity="0.14" /><text x="4" y="${(ty + 3).toFixed(1)}" font-size="9" fill="currentColor" opacity="0.65">${v}</text>`;
    }).join('');
    gcChartEl.innerHTML = `${ticksSvg}${barsSvg}<path d="${areaD}" fill="#C8102E" opacity="0.14" /><path d="${lineD}" fill="none" stroke="#C8102E" stroke-width="2" />${dotsSvg}<line id="gc-cross" x1="-10" y1="${padT}" x2="-10" y2="${padT + ph}" stroke="currentColor" stroke-dasharray="3 3" opacity="0.55" />`;

    const crossEl = $('#gc-cross');
    const tipEl = $('#gc-tip');
    gcChartEl.addEventListener('mousemove', (ev) => {
      const rect = gcChartEl.getBoundingClientRect();
      const mx = ((ev.clientX - rect.left) / Math.max(1, rect.width)) * w;
      let best = pts[0];
      let bestDist = Infinity;
      pts.forEach((p) => {
        const d = Math.abs(p.px - mx);
        if (d < bestDist) { bestDist = d; best = p; }
      });
      if (crossEl) { crossEl.setAttribute('x1', best.px.toFixed(1)); crossEl.setAttribute('x2', best.px.toFixed(1)); }
      if (tipEl) tipEl.textContent = `Frame t${best.i} · FPS: ${best.fps} Hz · DrawCalls: ${best.draws}`;
    });
  }

  /* ==========================================================================
     B.10 — INTERACTIVE VECTOR CANVAS, SMART SNAP GUIDES & LIVE SVG EXPORT
     ========================================================================== */
  const vcSvgEl = $('#vc-svg');
  if (vcSvgEl) {
    const initialShapes = () => ([
      { id: 1, kind: 'rect', name: 'Hero Card', x: 24, y: 36, w: 112, h: 64, fill: '#C8102E', rx: 10 },
      { id: 2, kind: 'ellipse', name: 'Pulse Orb', x: 174, y: 42, w: 68, h: 68, fill: '#2563EB', rx: 0 },
      { id: 3, kind: 'rect', name: 'Action Pill', x: 274, y: 52, w: 106, h: 40, fill: '#16A34A', rx: 20 },
      { id: 4, kind: 'rect', name: 'Footer Bar', x: 64, y: 132, w: 280, h: 36, fill: '#9333EA', rx: 8 },
    ]);
    let vcShapes = initialShapes();
    let vcNextId = 5;
    let vcSelected = new Set([1]);
    let vcGuides = [];
    let vcDrag = null;

    const vcCountEl = $('#vc-count');
    const vcSelEl = $('#vc-sel');
    const vcGuidesEl = $('#vc-guides');
    const vcOutEl = $('#vc-svg-out');
    const vcSnipEl = $('#snip-vc');

    const computeGuides = (activeId) => {
      const a = vcShapes.find((s) => s.id === activeId);
      if (!a) return [];
      const guides = [];
      const tol = 5;
      const aXs = [a.x, a.x + a.w / 2, a.x + a.w];
      const aYs = [a.y, a.y + a.h / 2, a.y + a.h];
      vcShapes.forEach((b) => {
        if (b.id === activeId) return;
        const bXs = [b.x, b.x + b.w / 2, b.x + b.w];
        const bYs = [b.y, b.y + b.h / 2, b.y + b.h];
        bXs.forEach((bx) => {
          if (aXs.some((ax) => Math.abs(ax - bx) <= tol)) guides.push({ axis: 'x', pos: bx });
        });
        bYs.forEach((by) => {
          if (aYs.some((ay) => Math.abs(ay - by) <= tol)) guides.push({ axis: 'y', pos: by });
        });
      });
      return guides.slice(0, 6);
    };

    const buildExportSvg = () => {
      const body = vcShapes.map((s) => {
        if (s.kind === 'ellipse') {
          const cx = (s.x + s.w / 2).toFixed(1);
          const cy = (s.y + s.h / 2).toFixed(1);
          return `  <ellipse cx="${cx}" cy="${cy}" rx="${(s.w / 2).toFixed(1)}" ry="${(s.h / 2).toFixed(1)}" fill="${s.fill}" />`;
        }
        return `  <rect x="${s.x.toFixed(1)}" y="${s.y.toFixed(1)}" width="${s.w.toFixed(1)}" height="${s.h.toFixed(1)}" rx="${s.rx}" fill="${s.fill}" />`;
      }).join('\n');
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 200">\n${body}\n</svg>`;
    };

    const renderVectorCanvas = () => {
      const gridLines = [];
      for (let gx = 40; gx < 420; gx += 40) gridLines.push(`<line x1="${gx}" y1="0" x2="${gx}" y2="200" stroke="currentColor" opacity="0.06" />`);
      for (let gy = 40; gy < 200; gy += 40) gridLines.push(`<line x1="0" y1="${gy}" x2="420" y2="${gy}" stroke="currentColor" opacity="0.06" />`);

      const shapesSvg = vcShapes.map((s) => {
        const isSel = vcSelected.has(s.id);
        const stroke = isSel ? ' stroke="#FFFFFF" stroke-width="2" stroke-dasharray="4 2"' : '';
        const el = s.kind === 'ellipse'
          ? `<ellipse class="at-vc-shape" data-vid="${s.id}" cx="${(s.x + s.w / 2).toFixed(1)}" cy="${(s.y + s.h / 2).toFixed(1)}" rx="${(s.w / 2).toFixed(1)}" ry="${(s.h / 2).toFixed(1)}" fill="${s.fill}" opacity="0.88"${stroke} />`
          : `<rect class="at-vc-shape" data-vid="${s.id}" x="${s.x.toFixed(1)}" y="${s.y.toFixed(1)}" width="${s.w.toFixed(1)}" height="${s.h.toFixed(1)}" rx="${s.rx}" fill="${s.fill}" opacity="0.88"${stroke} />`;
        const lbl = `<text x="${(s.x + s.w / 2).toFixed(1)}" y="${(s.y + s.h / 2 + 3.5).toFixed(1)}" text-anchor="middle" font-size="9.5" font-family="var(--mono)" fill="#FFFFFF" pointer-events="none">${s.name}</text>`;
        return `${el}${lbl}`;
      }).join('');

      const guidesSvg = vcGuides.map((g) => g.axis === 'x'
        ? `<line x1="${g.pos.toFixed(1)}" y1="0" x2="${g.pos.toFixed(1)}" y2="200" stroke="#FF3B52" stroke-width="1.2" stroke-dasharray="3 3" pointer-events="none" />`
        : `<line x1="0" y1="${g.pos.toFixed(1)}" x2="420" y2="${g.pos.toFixed(1)}" stroke="#FF3B52" stroke-width="1.2" stroke-dasharray="3 3" pointer-events="none" />`
      ).join('');

      vcSvgEl.innerHTML = `${gridLines.join('')}${shapesSvg}${guidesSvg}`;
      const selNames = vcShapes.filter((s) => vcSelected.has(s.id)).map((s) => s.name);
      if (vcCountEl) vcCountEl.textContent = String(vcShapes.length);
      if (vcSelEl) vcSelEl.textContent = selNames.length ? selNames.join(', ') : 'None';
      if (vcGuidesEl) vcGuidesEl.textContent = String(vcGuides.length);
      const markup = buildExportSvg();
      if (vcOutEl) vcOutEl.textContent = markup;
      if (vcSnipEl) vcSnipEl.textContent = `let guides = vc.compute_snap_guides(${vcSelected.values().next().value || 1}u64, 5.0) // ${vcGuides.length} active\nlet svg = vc.export_svg() // ${vcShapes.length} shapes · ${markup.length} bytes`;
    };

    const svgPoint = (ev) => {
      const rect = vcSvgEl.getBoundingClientRect();
      return {
        x: ((ev.clientX - rect.left) / Math.max(1, rect.width)) * 420,
        y: ((ev.clientY - rect.top) / Math.max(1, rect.height)) * 200,
      };
    };

    vcSvgEl.addEventListener('pointerdown', (ev) => {
      const target = ev.target.closest('[data-vid]');
      if (!target) { vcSelected.clear(); vcGuides = []; renderVectorCanvas(); return; }
      const id = Number(target.dataset.vid);
      if (ev.shiftKey) {
        if (vcSelected.has(id)) vcSelected.delete(id);
        else vcSelected.add(id);
      } else if (!vcSelected.has(id)) {
        vcSelected = new Set([id]);
      }
      const pt = svgPoint(ev);
      const sh = vcShapes.find((s) => s.id === id);
      if (sh) {
        vcDrag = { id, ox: pt.x - sh.x, oy: pt.y - sh.y };
        vcSvgEl.setPointerCapture?.(ev.pointerId);
      }
      vcGuides = computeGuides(id);
      renderVectorCanvas();
    });

    vcSvgEl.addEventListener('pointermove', (ev) => {
      if (!vcDrag) return;
      const sh = vcShapes.find((s) => s.id === vcDrag.id);
      if (!sh) return;
      const pt = svgPoint(ev);
      let nx = Math.max(4, Math.min(416 - sh.w, Math.round((pt.x - vcDrag.ox) / 2) * 2));
      let ny = Math.max(4, Math.min(196 - sh.h, Math.round((pt.y - vcDrag.oy) / 2) * 2));
      sh.x = nx;
      sh.y = ny;
      vcGuides = computeGuides(sh.id);
      renderVectorCanvas();
    });

    const stopDrag = () => { vcDrag = null; vcGuides = []; renderVectorCanvas(); };
    vcSvgEl.addEventListener('pointerup', stopDrag);
    vcSvgEl.addEventListener('pointercancel', stopDrag);

    $('#vc-add-rect')?.addEventListener('click', () => {
      const id = vcNextId++;
      vcShapes.push({ id, kind: 'rect', name: `Rect ${id}`, x: 24 + (id * 22) % 240, y: 20 + (id * 18) % 110, w: 84, h: 42, fill: '#EA580C', rx: 8 });
      vcSelected = new Set([id]);
      renderVectorCanvas();
    });
    $('#vc-add-ell')?.addEventListener('click', () => {
      const id = vcNextId++;
      vcShapes.push({ id, kind: 'ellipse', name: `Orb ${id}`, x: 40 + (id * 28) % 260, y: 24 + (id * 16) % 100, w: 54, h: 54, fill: '#0891B2', rx: 0 });
      vcSelected = new Set([id]);
      renderVectorCanvas();
    });
    $('#vc-align-y')?.addEventListener('click', () => {
      const targets = vcSelected.size > 1 ? vcShapes.filter((s) => vcSelected.has(s.id)) : vcShapes;
      if (!targets.length) return;
      const midY = targets.reduce((acc, s) => acc + s.y + s.h / 2, 0) / targets.length;
      targets.forEach((s) => { s.y = Math.max(4, Math.min(196 - s.h, midY - s.h / 2)); });
      renderVectorCanvas();
    });
    $('#vc-dist-x')?.addEventListener('click', () => {
      const targets = (vcSelected.size > 2 ? vcShapes.filter((s) => vcSelected.has(s.id)) : vcShapes.slice()).sort((a, b) => a.x - b.x);
      if (targets.length < 3) return;
      const left = targets[0].x;
      const right = targets[targets.length - 1].x + targets[targets.length - 1].w;
      const totalW = targets.reduce((acc, s) => acc + s.w, 0);
      const gap = (right - left - totalW) / (targets.length - 1);
      let cur = left;
      targets.forEach((s) => { s.x = Math.max(4, Math.min(416 - s.w, cur)); cur += s.w + gap; });
      renderVectorCanvas();
    });
    $('#vc-reset')?.addEventListener('click', () => {
      vcShapes = initialShapes();
      vcNextId = 5;
      vcSelected = new Set([1]);
      vcGuides = [];
      renderVectorCanvas();
    });

    renderVectorCanvas();
  }

  /* ==========================================================================
     B.11 — INTERACTIVE KANBAN WIP BOARD & CALENDAR COLLISION GRID
     ========================================================================== */
  const kcKanbanEl = $('#kc-kanban');
  const kcCalEl = $('#kc-cal');
  if (kcKanbanEl && kcCalEl) {
    const initialCards = () => ([
      { id: 1, title: 'Spatial hash culling', col: 0, pts: 5, prio: 'High' },
      { id: 2, title: 'OLAP Pivot P95', col: 1, pts: 5, prio: 'Urgent' },
      { id: 3, title: 'Print widow guard', col: 1, pts: 3, prio: 'High' },
      { id: 4, title: 'CLDR plural rules', col: 2, pts: 5, prio: 'Med' },
    ]);
    const initialEvents = () => ([
      { id: 1, title: 'Standup', start: 540, end: 585, color: '#0EA5E9' },
      { id: 2, title: 'Arch Review', start: 600, end: 720, color: '#C8102E' },
      { id: 3, title: 'Design Sync', start: 630, end: 705, color: '#2563EB' },
      { id: 4, title: 'Release QA', start: 810, end: 900, color: '#16A34A' },
    ]);
    let kbCards = initialCards();
    let calEvents = initialEvents();
    let nextEvId = 5;
    let wipMsg = 'Ready';
    let wipWarn = false;

    const renderKanban = () => {
      const cols = [
        { idx: 0, name: 'Backlog', wip: 0 },
        { idx: 1, name: 'Doing', wip: 2 },
        { idx: 2, name: 'Shipped', wip: 0 },
      ];
      kcKanbanEl.innerHTML = cols.map((col) => {
        const list = kbCards.filter((c) => c.col === col.idx);
        const over = col.wip > 0 && list.length >= col.wip && wipWarn;
        const head = `${col.name} ${col.wip ? `(${list.length}/${col.wip})` : `(${list.length})`}`;
        const cardsHtml = list.map((c) => `
          <div class="at-kb-card">
            <span>${c.title}</span>
            <div class="at-kb-card-meta">
              <span>${c.prio} · ${c.pts}pt</span>
              <span class="at-kb-btns">
                ${col.idx > 0 ? `<button type="button" data-kb-move="${c.id}" data-dir="-1" aria-label="Move ${c.title} left">←</button>` : ''}
                ${col.idx < 2 ? `<button type="button" data-kb-move="${c.id}" data-dir="1" aria-label="Move ${c.title} right">→</button>` : ''}
              </span>
            </div>
          </div>`).join('');
        return `<div class="at-kb-col${over ? ' is-over' : ''}"><div class="at-kb-col-h"><span>${head}</span></div>${cardsHtml}</div>`;
      }).join('');

      const totalPts = kbCards.reduce((a, c) => a + c.pts, 0);
      const donePts = kbCards.filter((c) => c.col === 2).reduce((a, c) => a + c.pts, 0);
      const doingCnt = kbCards.filter((c) => c.col === 1).length;
      const msgEl = $('#kc-wip-msg'), compEl = $('#kc-comp'), wipEl = $('#kc-wip'), statEl = $('#kc-stat');
      if (msgEl) msgEl.textContent = wipMsg;
      if (compEl) compEl.textContent = `${Math.round((donePts / Math.max(1, totalPts)) * 100)}%`;
      if (wipEl) wipEl.textContent = `${doingCnt} / 2`;
      if (statEl) statEl.textContent = wipWarn ? 'WIP Blocked' : 'Healthy';
    };

    kcKanbanEl.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-kb-move]');
      if (!btn) return;
      const cid = Number(btn.dataset.kbMove);
      const dir = Number(btn.dataset.dir);
      const card = kbCards.find((c) => c.id === cid);
      if (!card) return;
      const targetCol = card.col + dir;
      if (targetCol === 1 && kbCards.filter((c) => c.col === 1).length >= 2) {
        wipMsg = 'WipLimitExceeded (Doing max 2)';
        wipWarn = true;
      } else {
        card.col = targetCol;
        wipMsg = `Moved "${card.title}"`;
        wipWarn = false;
      }
      renderKanban();
    });

    const renderCalendar = () => {
      const dayStart = 540, dayEnd = 960;
      const span = dayEnd - dayStart;
      const sorted = calEvents.slice().sort((a, b) => a.start - b.start || (b.end - b.start) - (a.end - a.start));
      const placed = [];
      let maxCols = 1;
      let i = 0;
      while (i < sorted.length) {
        let j = i + 1;
        let maxEnd = sorted[i].end;
        while (j < sorted.length && sorted[j].start < maxEnd) {
          maxEnd = Math.max(maxEnd, sorted[j].end);
          j++;
        }
        const colEnds = [];
        const assigned = [];
        for (let k = i; k < j; k++) {
          let c = colEnds.findIndex((e) => e <= sorted[k].start);
          if (c === -1) { c = colEnds.length; colEnds.push(sorted[k].end); }
          else colEnds[c] = sorted[k].end;
          assigned.push(c);
        }
        const totalCols = colEnds.length;
        if (totalCols > maxCols) maxCols = totalCols;
        for (let k = i; k < j; k++) {
          placed.push({ ...sorted[k], col: assigned[k - i], cols: totalCols });
        }
        i = j;
      }

      // Free slots >= 30m
      let cursor = dayStart, freeSlots = 0;
      sorted.forEach((e) => {
        if (e.start - cursor >= 30) freeSlots++;
        if (e.end > cursor) cursor = e.end;
      });
      if (dayEnd - cursor >= 30) freeSlots++;

      const hoursHtml = [9, 10, 11, 12, 13, 14, 15].map((hr) => {
        const topPct = (((hr * 60) - dayStart) / span) * 100;
        return `<div class="at-cal-hour" style="top:${topPct.toFixed(1)}%">${String(hr).padStart(2, '0')}:00</div>`;
      }).join('');

      const evsHtml = placed.map((e) => {
        const topPct = ((e.start - dayStart) / span) * 100;
        const hPct = Math.max(10, ((e.end - e.start) / span) * 100);
        const wPct = (100 / e.cols);
        const leftPct = (e.col * wPct);
        return `<div class="at-cal-ev" style="top:${topPct.toFixed(1)}%;height:${hPct.toFixed(1)}%;left:calc(40px + ${(leftPct * 0.85).toFixed(1)}%);width:calc(${(wPct * 0.85).toFixed(1)}% - 4px);background:${e.color}">${e.title}</div>`;
      }).join('');

      kcCalEl.innerHTML = `${hoursHtml}${evsHtml}`;
      const cntEl = $('#kc-ev-cnt'), maxEl = $('#kc-max-col'), freeEl = $('#kc-free');
      if (cntEl) cntEl.textContent = String(placed.length);
      if (maxEl) maxEl.textContent = `${maxCols} cols`;
      if (freeEl) freeEl.textContent = String(freeSlots);
    };

    $('#kc-add-meet')?.addEventListener('click', () => {
      const palette = ['#9333EA', '#EA580C', '#0891B2', '#DB2777'];
      const id = nextEvId++;
      const start = 615 + ((id * 15) % 90);
      calEvents.push({ id, title: `Sync #${id}`, start, end: start + 75, color: palette[id % palette.length] });
      renderCalendar();
    });
    $('#kc-reset')?.addEventListener('click', () => {
      kbCards = initialCards();
      calEvents = initialEvents();
      nextEvId = 5;
      wipMsg = 'Ready';
      wipWarn = false;
      renderKanban();
      renderCalendar();
    });

    renderKanban();
    renderCalendar();
  }

  /* ==========================================================================
     B.12 — VISUAL WORKFLOW DAG & OLAP PIVOT TABLE
     ========================================================================== */
  const dpDagEl = $('#dp-dag');
  const dpPivotEl = $('#dp-pivot');
  if (dpDagEl && dpPivotEl) {
    const baseIn = $('#dp-base'), multIn = $('#dp-mult');
    const baseVal = $('#dp-base-val'), multVal = $('#dp-mult-val');

    const renderDag = () => {
      const base = Number(baseIn?.value || 60);
      const mult = Number(multIn?.value || 20) / 10;
      if (baseVal) baseVal.textContent = String(base);
      if (multVal) multVal.textContent = mult.toFixed(1);
      if (baseIn) baseIn.style.setProperty('--fill', `${((base - 30) / 90) * 100}%`);
      if (multIn) multIn.style.setProperty('--fill', `${((mult * 10 - 5) / 20) * 100}%`);

      const prod = base * mult;
      const clamped = Math.max(30, Math.min(120, prod));
      const slaPass = clamped >= 90;

      dpDagEl.innerHTML = `
        <div class="at-dag-col">
          <span class="at-dag-col-t">Layer 0 · Sources</span>
          <div class="at-dag-node"><small>ConstNum · Base FPS</small><strong>${base.toFixed(1)}</strong></div>
          <div class="at-dag-node"><small>ConstNum · Boost</small><strong>×${mult.toFixed(1)}</strong></div>
        </div>
        <div class="at-dag-col">
          <span class="at-dag-col-t">Layer 1 · Compute</span>
          <div class="at-dag-node"><small>Mul · Raw Target</small><strong>${prod.toFixed(1)} Hz</strong></div>
        </div>
        <div class="at-dag-col">
          <span class="at-dag-col-t">Layer 2 · Clamp &amp; Gate</span>
          <div class="at-dag-node"><small>Clamp [30..120]</small><strong>${clamped.toFixed(1)} Hz</strong></div>
          <div class="at-dag-node ${slaPass ? 'is-pass' : 'is-fail'}"><small>Threshold &gt;= 90</small><strong>${slaPass ? '1.0 · PASS' : '0.0 · WARN'}</strong></div>
        </div>`;

      const hzEl = $('#dp-hz'), slaEl = $('#dp-sla'), snipEl = $('#snip-dp');
      if (hzEl) hzEl.textContent = `${clamped.toFixed(1)} Hz`;
      if (slaEl) slaEl.textContent = slaPass ? 'PASS (>= 90)' : 'WARN (< 90)';
      if (snipEl) snipEl.textContent = `let rep = dag.evaluate() // clamped=${clamped.toFixed(1)}Hz, layers=3\nlet piv = pt.compute(.${currentAgg}, true) // cross-tab + drill-down`;
    };

    const pivotRecords = [
      { g: 'Desktop', sub: 'Linux', c: 'Q1', v: 120 },
      { g: 'Desktop', sub: 'Linux', c: 'Q2', v: 185 },
      { g: 'Desktop', sub: 'macOS', c: 'Q1', v: 150 },
      { g: 'Desktop', sub: 'macOS', c: 'Q2', v: 240 },
      { g: 'Mobile', sub: 'iOS', c: 'Q1', v: 95 },
      { g: 'Mobile', sub: 'Android', c: 'Q2', v: 130 },
    ];
    let currentAgg = 'Sum';
    let drillDesktop = false;

    const aggVals = (arr, kind) => {
      if (!arr.length) return 0;
      if (kind === 'Sum') return arr.reduce((a, b) => a + b, 0);
      if (kind === 'Avg') return arr.reduce((a, b) => a + b, 0) / arr.length;
      if (kind === 'Max') return Math.max(...arr);
      const s = arr.slice().sort((a, b) => a - b);
      const idx = Math.min(s.length - 1, Math.round(0.95 * (s.length - 1)));
      return s[idx];
    };

    const renderPivot = () => {
      const cols = ['Q1', 'Q2'];
      const groups = ['Desktop', 'Mobile'];
      const rows = [];
      groups.forEach((g) => {
        const gRecs = pivotRecords.filter((r) => r.g === g);
        rows.push({
          label: `<strong>${g}</strong>`,
          q1: aggVals(gRecs.filter((r) => r.c === 'Q1').map((r) => r.v), currentAgg),
          q2: aggVals(gRecs.filter((r) => r.c === 'Q2').map((r) => r.v), currentAgg),
          tot: aggVals(gRecs.map((r) => r.v), currentAgg),
        });
        if (g === 'Desktop' && drillDesktop) {
          ['Linux', 'macOS'].forEach((sub) => {
            const sRecs = gRecs.filter((r) => r.sub === sub);
            rows.push({
              label: `&nbsp;&nbsp;↳ ${sub}`,
              q1: aggVals(sRecs.filter((r) => r.c === 'Q1').map((r) => r.v), currentAgg),
              q2: aggVals(sRecs.filter((r) => r.c === 'Q2').map((r) => r.v), currentAgg),
              tot: aggVals(sRecs.map((r) => r.v), currentAgg),
            });
          });
        }
      });
      const grand = aggVals(pivotRecords.map((r) => r.v), currentAgg);
      dpPivotEl.innerHTML = `
        <thead><tr><th>Group (${currentAgg})</th>${cols.map((c) => `<th>${c}</th>`).join('')}<th>Total</th></tr></thead>
        <tbody>
          ${rows.map((r) => `<tr><td>${r.label}</td><td>${r.q1.toFixed(1)}</td><td>${r.q2.toFixed(1)}</td><td class="at-ss-val">${r.tot.toFixed(1)}</td></tr>`).join('')}
          <tr><td><strong>Grand Total</strong></td><td>${aggVals(pivotRecords.filter((r) => r.c === 'Q1').map((r) => r.v), currentAgg).toFixed(1)}</td><td>${aggVals(pivotRecords.filter((r) => r.c === 'Q2').map((r) => r.v), currentAgg).toFixed(1)}</td><td class="at-ss-val">${grand.toFixed(1)}</td></tr>
        </tbody>`;
    };

    $('#dp-aggs')?.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-agg]');
      if (!btn) return;
      currentAgg = btn.dataset.agg;
      $$('#dp-aggs [data-agg]').forEach((b) => b.classList.toggle('is-on', b.dataset.agg === currentAgg));
      renderPivot();
      renderDag();
    });
    $('#dp-drill')?.addEventListener('click', (ev) => {
      drillDesktop = !drillDesktop;
      ev.currentTarget.textContent = drillDesktop ? 'Collapse Desktop' : 'Drill Desktop';
      renderPivot();
    });
    if (baseIn) baseIn.addEventListener('input', renderDag);
    if (multIn) multIn.addEventListener('input', renderDag);
    renderPivot();
    renderDag();
  }

  /* ==========================================================================
     B.13 — BM25 FULL-TEXT SEARCH & KEYED VDOM RECONCILER
     ========================================================================== */
  const svHitsEl = $('#sv-hits');
  const svPatchesEl = $('#sv-patches');
  if (svHitsEl && svPatchesEl) {
    const corpus = [
      { id: 1, title: 'BM25 Full-Text Index', body: 'Native Blood BM25 ranking engine with prefix matching, stop-word filtering, and highlighted snippet extraction.' },
      { id: 2, title: 'Keyed VDOM Reconciler', body: 'Minimal tree diffing across desktop, WebView, and Blood Native views emitting Insert, Remove, Move, and UpdateText patches.' },
      { id: 3, title: 'Offline Sync Queue', body: 'Optimistic local mutations with idempotency deduplication, exponential backoff retries, and LastWriteWins conflict resolution.' },
      { id: 4, title: 'OLAP Pivot & P95 Engine', body: 'Cross-tab grouping, Sum/Avg/Max/P95 aggregation, drill-down rows, and Markdown export in zero-dependency Blood.' },
      { id: 5, title: 'Blood Native Mobile Kit', body: 'Five design systems rendered through native iOS and Android views with seed-to-WCAG palettes and FAB widgets.' },
    ];
    const stopWords = new Set(['a', 'an', 'the', 'and', 'or', 'of', 'to', 'in', 'is', 'on', 'for', 'with']);
    const tokenize = (s) => (s.toLowerCase().match(/[a-z0-9_]+/g) || []).filter((w) => w.length >= 2 && !stopWords.has(w));
    const indexed = corpus.map((d) => {
      const toks = [...tokenize(d.title), ...tokenize(d.title), ...tokenize(d.body)];
      return { ...d, toks, len: toks.length };
    });
    const avgdl = indexed.reduce((a, d) => a + d.len, 0) / indexed.length;
    const svQueryEl = $('#sv-query');
    const svCntEl = $('#sv-hit-cnt');

    const renderBm25 = () => {
      const q = (svQueryEl?.value || '').trim();
      const qterms = tokenize(q);
      if (!qterms.length) {
        svHitsEl.innerHTML = '<div class="at-bm25-hit"><span class="at-bm25-snip">Type keywords (e.g. bm25, offline, pivot, native)…</span></div>';
        if (svCntEl) svCntEl.textContent = '0';
        return;
      }
      const tfOf = (toks, qt) => toks.filter((t) => t === qt || (qt.length >= 3 && t.startsWith(qt))).length;
      const dfs = qterms.map((qt) => indexed.filter((d) => tfOf(d.toks, qt) > 0).length);
      const k1 = 1.5, b = 0.75;
      const scored = indexed.map((d) => {
        let score = 0;
        qterms.forEach((qt, idx) => {
          const tf = tfOf(d.toks, qt);
          if (tf > 0) {
            const df = dfs[idx];
            const idf = Math.log(((indexed.length - df + 0.5) / (df + 0.5)) + 1);
            score += idf * ((tf * (k1 + 1)) / (tf + k1 * (1 - b + b * (d.len / avgdl))));
          }
        });
        return { ...d, score };
      }).filter((d) => d.score > 0).sort((a, b2) => b2.score - a.score);

      if (svCntEl) svCntEl.textContent = String(scored.length);
      svHitsEl.innerHTML = scored.length ? scored.map((h) => {
        let snip = h.body;
        qterms.forEach((qt) => {
          const re = new RegExp(`(${qt}[a-z0-9_]*)`, 'ig');
          snip = snip.replace(re, '<mark>$1</mark>');
        });
        return `<div class="at-bm25-hit"><div class="at-bm25-top"><span>#${h.id} ${h.title}</span><span class="at-bm25-score">BM25 ${h.score.toFixed(2)}</span></div><div class="at-bm25-snip">${snip}</div></div>`;
      }).join('') : '<div class="at-bm25-hit"><span class="at-bm25-snip">No matching documents.</span></div>';
      updateSvSnip(q, scored.length);
    };

    const oldList = [
      { key: 'a', text: 'Alpha' },
      { key: 'b', text: 'Beta' },
      { key: 'c', text: 'Gamma' },
    ];
    let nextList = oldList.map((x) => ({ ...x }));
    const svNextEl = $('#sv-next-list');
    let lastPatchCount = 0;

    const updateSvSnip = (q, hitsLen) => {
      const snipEl = $('#snip-sv');
      if (snipEl) snipEl.textContent = `let hits = idx.search("${q}", 5u64) // ${hitsLen} BM25 ranked hits\nlet rep = reconcile_trees(old_tree, new_tree) // ${lastPatchCount} minimal patches`;
    };

    const renderVdom = () => {
      const patches = [];
      const nextKeys = new Set(nextList.map((n) => n.key));
      oldList.forEach((o) => {
        if (!nextKeys.has(o.key)) patches.push({ op: 'RemoveChild', detail: `key="${o.key}"` });
      });
      let lastOldIdx = -1;
      nextList.forEach((n, ni) => {
        const oi = oldList.findIndex((o) => o.key === n.key);
        if (oi === -1) {
          patches.push({ op: 'InsertChild', detail: `key="${n.key}" @ idx ${ni}` });
        } else {
          if (lastOldIdx >= 0 && oi < lastOldIdx) {
            patches.push({ op: 'MoveChild', detail: `key="${n.key}" (${oi} → ${ni})` });
          } else {
            lastOldIdx = oi;
          }
          if (oldList[oi].text !== n.text) {
            patches.push({ op: 'UpdateText', detail: `key="${n.key}" → "${n.text}"` });
          }
        }
      });
      lastPatchCount = patches.length;
      if (svNextEl) svNextEl.innerHTML = nextList.map((n) => `<span class="at-vdom-chip">${n.key}: ${n.text}</span>`).join('');
      svPatchesEl.innerHTML = patches.length
        ? patches.map((p) => `<li><span class="at-vdom-op">${p.op}</span><span>${p.detail}</span></li>`).join('')
        : '<li><span>0 patches — trees identical</span></li>';
      updateSvSnip((svQueryEl?.value || '').trim(), Number(svCntEl?.textContent || 0));
    };

    $('#sv-mut-rev')?.addEventListener('click', () => { nextList = nextList.slice().reverse(); renderVdom(); });
    $('#sv-mut-add')?.addEventListener('click', () => { if (!nextList.some((x) => x.key === 'd')) nextList.push({ key: 'd', text: 'Delta' }); renderVdom(); });
    $('#sv-mut-rm')?.addEventListener('click', () => { nextList = nextList.filter((x) => x.key !== 'b'); renderVdom(); });
    $('#sv-mut-txt')?.addEventListener('click', () => { const c = nextList.find((x) => x.key === 'c'); if (c) c.text = c.text === 'Gamma' ? 'Gamma v2' : 'Gamma'; renderVdom(); });
    $('#sv-mut-reset')?.addEventListener('click', () => { nextList = oldList.map((x) => ({ ...x })); renderVdom(); });
    if (svQueryEl) svQueryEl.addEventListener('input', renderBm25);
    renderVdom();
    renderBm25();
  }

  /* ==========================================================================
     B.14 — JSON VALUE, RFC 6901 POINTER & REGEX PIKE VM
     ========================================================================== */
  const jrJsonEl = $('#jr-json');
  if (jrJsonEl) {
    const jrPointerEl = $('#jr-pointer');
    const jrOutEl = $('#jr-json-out');
    const jrPointerOutEl = $('#jr-pointer-out');
    const jrRegexEl = $('#jr-regex');
    const jrSubjectEl = $('#jr-subject');
    const jrCountEl = $('#jr-regex-count');
    const jrRegexOutEl = $('#jr-regex-out');
    const jrMatchesEl = $('#jr-regex-matches');
    const jrSnipEl = $('#snip-jr');
    let jrPretty = true;
    let jrJsonSummary = 'parsed';
    let jrRegexSummary = '0 matches';
    let jrRegexPattern = '';

    const updateJrSnip = () => {
      if (!jrSnipEl) return;
      jrSnipEl.textContent = `let doc = parse_json_value(src) // ${jrJsonSummary}\nlet hit = Regex.compile(${JSON.stringify(jrRegexPattern)}).find(subject) // ${jrRegexSummary}`;
    };

    const resolveJsonPointer = (root, pointer) => {
      if (pointer === '') return { ok: true, value: root };
      if (!pointer.startsWith('/')) return { ok: false, error: 'Pointer must be empty or start with /' };
      let cur = root;
      for (const raw of pointer.slice(1).split('/')) {
        const token = raw.replace(/~1/g, '/').replace(/~0/g, '~');
        if (Array.isArray(cur)) {
          if (!/^(0|[1-9][0-9]*)$/.test(token)) return { ok: false, error: `Invalid array index "${token}"` };
          const idx = Number(token);
          if (idx >= cur.length) return { ok: false, error: `Index ${idx} out of range (length ${cur.length})` };
          cur = cur[idx];
        } else if (cur !== null && typeof cur === 'object') {
          if (!Object.prototype.hasOwnProperty.call(cur, token)) return { ok: false, error: `Missing key "${token}"` };
          cur = cur[token];
        } else {
          return { ok: false, error: `Cannot traverse primitive at "${token}"` };
        }
      }
      return { ok: true, value: cur };
    };

    const jsonKind = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v);

    const renderJson = () => {
      const src = jrJsonEl.value;
      let parsed;
      try {
        parsed = JSON.parse(src);
      } catch (err) {
        jrOutEl.innerHTML = `<span class="at-jr-bad">JSON error: ${esc(err.message)}</span>`;
        jrPointerOutEl.innerHTML = '<span class="at-jr-bad">Cannot resolve pointer</span>';
        jrJsonSummary = 'parse error';
        updateJrSnip();
        return;
      }
      jrOutEl.textContent = jrPretty ? JSON.stringify(parsed, null, 2) : JSON.stringify(parsed);
      const pointer = jrPointerEl ? jrPointerEl.value : '';
      const res = resolveJsonPointer(parsed, pointer);
      if (res.ok) {
        const kind = jsonKind(res.value);
        jrPointerOutEl.innerHTML = `<span class="at-jr-ok">${esc(kind)}</span><code>${esc(JSON.stringify(res.value))}</code>`;
        jrJsonSummary = `${jrPretty ? 'pretty' : 'compact'} output · pointer ${pointer || '(root)'} → ${kind}`;
      } else {
        jrPointerOutEl.innerHTML = `<span class="at-jr-bad">pointer error</span><code>${esc(res.error)}</code>`;
        jrJsonSummary = `${jrPretty ? 'pretty' : 'compact'} output · pointer error`;
      }
      updateJrSnip();
    };

    const renderRegex = () => {
      const pattern = jrRegexEl ? jrRegexEl.value : '';
      const subject = jrSubjectEl ? jrSubjectEl.value : '';
      const flagBits = [
        $('#jr-flag-i')?.checked ? 'i' : '',
        $('#jr-flag-m')?.checked ? 'm' : '',
        $('#jr-flag-s')?.checked ? 's' : '',
      ].join('');
      jrRegexPattern = pattern;
      let re;
      try {
        re = new RegExp(pattern, `g${flagBits}`);
      } catch (err) {
        jrCountEl.textContent = 'Compile error';
        jrRegexOutEl.innerHTML = `<span class="at-jr-bad">${esc(err.message)}</span>`;
        jrMatchesEl.innerHTML = '';
        jrRegexSummary = 'compile error';
        updateJrSnip();
        return;
      }
      let matches = [];
      try {
        for (const m of subject.matchAll(re)) {
          matches.push(m);
          if (matches.length >= 128) break;
        }
      } catch (err) {
        jrCountEl.textContent = 'Match error';
        jrRegexOutEl.innerHTML = `<span class="at-jr-bad">${esc(err.message)}</span>`;
        jrMatchesEl.innerHTML = '';
        jrRegexSummary = 'match error';
        updateJrSnip();
        return;
      }
      const flagsLabel = flagBits ? `flags ${flagBits}` : 'no flags';
      jrCountEl.textContent = `${matches.length} match${matches.length === 1 ? '' : 'es'} · ${flagsLabel}`;
      let marked = '';
      let last = 0;
      matches.forEach((m) => {
        marked += esc(subject.slice(last, m.index));
        if (m[0].length === 0) {
          marked += '<mark class="at-jr-zero" title="zero-length match">∅</mark>';
        } else {
          marked += `<mark>${esc(m[0])}</mark>`;
        }
        last = m.index + m[0].length;
      });
      marked += esc(subject.slice(last));
      jrRegexOutEl.innerHTML = marked || '<span class="at-jr-bad">(empty subject)</span>';
      jrMatchesEl.innerHTML = matches.length
        ? matches.map((m, i) => {
            const groups = m.slice(1).map((g, gi) => `<small>$${gi + 1}=${esc(g === undefined ? '∅' : JSON.stringify(g))}</small>`).join('');
            return `<li><b>#${i + 1}</b><span>[${m.index}..${m.index + m[0].length}]</span><code>${esc(JSON.stringify(m[0]))}</code>${groups}</li>`;
          }).join('')
        : '<li><span>No matches</span></li>';
      jrRegexSummary = `${matches.length} match${matches.length === 1 ? '' : 'es'}`;
      updateJrSnip();
    };

    const jrPointers = ['/service', '/version', '/meta/tags/1', '/meta/build/cores', '/meta/tags/2', '/meta/missing', '/meta/build', ''];
    let jrPointerIdx = 2;
    $('#jr-pointer-demo')?.addEventListener('click', () => {
      jrPointerIdx = (jrPointerIdx + 1) % jrPointers.length;
      if (jrPointerEl) jrPointerEl.value = jrPointers[jrPointerIdx];
      renderJson();
    });
    $('#jr-format')?.addEventListener('click', () => { jrPretty = true; renderJson(); });
    $('#jr-compact')?.addEventListener('click', () => { jrPretty = false; renderJson(); });
    jrJsonEl.addEventListener('input', renderJson);
    jrPointerEl?.addEventListener('input', renderJson);
    jrRegexEl?.addEventListener('input', renderRegex);
    jrSubjectEl?.addEventListener('input', renderRegex);
    ['#jr-flag-i', '#jr-flag-m', '#jr-flag-s'].forEach((sel) => $(sel)?.addEventListener('change', renderRegex));
    renderJson();
    renderRegex();
  }

  /* ==========================================================================
     B.15 — JSON SCHEMA, SEMVER RANGES & CRON PLANNER
     ========================================================================== */
  const sscSchemaEl = $('#ssc-schema');
  if (sscSchemaEl) {
    const sscInstanceEl = $('#ssc-instance');
    const sscSchemaStatusEl = $('#ssc-schema-status');
    const sscSchemaIssuesEl = $('#ssc-schema-issues');
    const sscVersionEl = $('#ssc-version');
    const sscRangeEl = $('#ssc-range');
    const sscSemverStatusEl = $('#ssc-semver-status');
    const sscSemverResultsEl = $('#ssc-semver-results');
    const sscCronEl = $('#ssc-cron');
    const sscCronDateEl = $('#ssc-cron-date');
    const sscCronTimeEl = $('#ssc-cron-time');
    const sscCronStatusEl = $('#ssc-cron-status');
    const sscCronResultsEl = $('#ssc-cron-results');
    const sscSnipEl = $('#snip-ssc');
    let sscSchemaSummary = '0 issues';
    let sscSemverSummary = 'satisfied';
    let sscCronSummary = '6 occurrences';

    const sscUpdateSnip = () => {
      if (!sscSnipEl) return;
      sscSnipEl.textContent = `let result = validate_json_schema(schema, instance) // ${sscSchemaSummary}\nlet next = parse_cron("${sscCronEl.value.replace(/"/g, '\\"')}").next_n(date, time, 6u64) // ${sscCronSummary}`;
    };

    /* ---------- JSON Schema subset validator ---------- */
    const sscDeepEqual = (a, b) => {
      if (a === b) return true;
      if (a === null || b === null || typeof a !== typeof b) return false;
      if (Array.isArray(a) || Array.isArray(b)) {
        if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
        return a.every((v, i) => sscDeepEqual(v, b[i]));
      }
      if (typeof a === 'object') {
        const ak = Object.keys(a);
        const bk = Object.keys(b);
        if (ak.length !== bk.length) return false;
        return ak.every((k) => Object.prototype.hasOwnProperty.call(b, k) && sscDeepEqual(a[k], b[k]));
      }
      return false;
    };
    const sscTypeMatches = (type, v) => {
      if (Array.isArray(type)) return type.some((t) => sscTypeMatches(t, v));
      if (type === 'null') return v === null;
      if (type === 'boolean') return typeof v === 'boolean';
      if (type === 'number') return typeof v === 'number' && Number.isFinite(v);
      if (type === 'integer') return typeof v === 'number' && Number.isFinite(v) && Math.floor(v) === v;
      if (type === 'string') return typeof v === 'string';
      if (type === 'array') return Array.isArray(v);
      if (type === 'object') return v !== null && typeof v === 'object' && !Array.isArray(v);
      return false;
    };
    const sscKind = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v);
    const sscChildPath = (path, token) => `${path}/${String(token).replace(/~/g, '~0').replace(/\//g, '~1')}`;
    const sscResolveRef = (root, ref) => {
      if (typeof ref !== 'string' || !ref.startsWith('#')) return { ok: false };
      const ptr = ref.slice(1);
      if (ptr === '') return { ok: true, value: root };
      if (!ptr.startsWith('/')) return { ok: false };
      let cur = root;
      for (const raw of ptr.slice(1).split('/')) {
        const token = raw.replace(/~1/g, '/').replace(/~0/g, '~');
        if (Array.isArray(cur)) {
          if (!/^(0|[1-9][0-9]*)$/.test(token) || Number(token) >= cur.length) return { ok: false };
          cur = cur[Number(token)];
        } else if (cur !== null && typeof cur === 'object' && Object.prototype.hasOwnProperty.call(cur, token)) {
          cur = cur[token];
        } else {
          return { ok: false };
        }
      }
      return { ok: true, value: cur };
    };
    const sscValidate = (schema, instance) => {
      const issues = [];
      const push = (path, keyword, message) => issues.push({ path, keyword, message });
      const rec = (sub, val, root, path, depth) => {
        if (depth > 64) { push(path, 'depth', 'schema recursion limit exceeded'); return; }
        if (typeof sub === 'boolean') {
          if (!sub) push(path, 'false', 'schema false rejects every value');
          return;
        }
        if (sub === null || typeof sub !== 'object' || Array.isArray(sub)) {
          push(path, 'schema', 'schema must be a boolean or object');
          return;
        }
        if (Object.prototype.hasOwnProperty.call(sub, '$ref')) {
          const ref = sub.$ref;
          if (typeof ref !== 'string') push(path, '$ref', '$ref must be a string');
          else if (!ref.startsWith('#')) push(path, '$ref', 'only local # references are supported');
          else {
            const res = sscResolveRef(root, ref);
            if (res.ok) rec(res.value, val, root, path, depth + 1);
            else push(path, '$ref', `unresolved local schema reference "${ref}"`);
          }
        }
        if (Object.prototype.hasOwnProperty.call(sub, 'type') && !sscTypeMatches(sub.type, val)) {
          push(path, 'type', `expected type ${JSON.stringify(sub.type)}, got ${sscKind(val)}`);
        }
        if (Object.prototype.hasOwnProperty.call(sub, 'enum')) {
          if (!Array.isArray(sub.enum)) push(path, 'enum', 'enum keyword must be an array');
          else if (!sub.enum.some((opt) => sscDeepEqual(val, opt))) push(path, 'enum', 'value is not one of the allowed enum values');
        }
        if (Object.prototype.hasOwnProperty.call(sub, 'const') && !sscDeepEqual(val, sub.const)) {
          push(path, 'const', 'value does not equal the required const');
        }
        if (typeof val === 'number') {
          if (typeof sub.minimum === 'number' && val < sub.minimum) push(path, 'minimum', `number ${val} is less than minimum ${sub.minimum}`);
          if (typeof sub.maximum === 'number' && val > sub.maximum) push(path, 'maximum', `number ${val} is greater than maximum ${sub.maximum}`);
          if (typeof sub.exclusiveMinimum === 'number' && val <= sub.exclusiveMinimum) push(path, 'exclusiveMinimum', `number ${val} must be greater than ${sub.exclusiveMinimum}`);
          if (typeof sub.exclusiveMaximum === 'number' && val >= sub.exclusiveMaximum) push(path, 'exclusiveMaximum', `number ${val} must be less than ${sub.exclusiveMaximum}`);
          if (typeof sub.multipleOf === 'number') {
            if (sub.multipleOf <= 0) push(path, 'multipleOf', 'multipleOf must be positive');
            else {
              const q = val / sub.multipleOf;
              const frac = q - Math.floor(q);
              if (Math.abs(frac) > 1e-6 && Math.abs(1 - frac) > 1e-6) push(path, 'multipleOf', `number ${val} is not a multiple of ${sub.multipleOf}`);
            }
          }
        }
        if (typeof val === 'string') {
          const len = [...val].length;
          if (typeof sub.minLength === 'number' && len < sub.minLength) push(path, 'minLength', `string length ${len} is less than ${sub.minLength}`);
          if (typeof sub.maxLength === 'number' && len > sub.maxLength) push(path, 'maxLength', `string length ${len} exceeds ${sub.maxLength}`);
          if (Object.prototype.hasOwnProperty.call(sub, 'pattern')) {
            if (typeof sub.pattern !== 'string') push(path, 'pattern', 'pattern keyword must be a string');
            else {
              try {
                if (!new RegExp(sub.pattern).test(val)) push(path, 'pattern', `string does not match pattern "${sub.pattern}"`);
              } catch (err) {
                push(path, 'pattern', `invalid regular expression pattern "${sub.pattern}"`);
              }
            }
          }
        }
        if (Array.isArray(val)) {
          if (typeof sub.minItems === 'number' && val.length < sub.minItems) push(path, 'minItems', `array has ${val.length} items, fewer than ${sub.minItems}`);
          if (typeof sub.maxItems === 'number' && val.length > sub.maxItems) push(path, 'maxItems', `array has ${val.length} items, more than ${sub.maxItems}`);
          if (sub.uniqueItems === true && val.length > 1) {
            let dup = false;
            for (let i = 0; i < val.length && !dup; i++) {
              for (let j = i + 1; j < val.length; j++) {
                if (sscDeepEqual(val[i], val[j])) { dup = true; break; }
              }
            }
            if (dup) push(path, 'uniqueItems', 'array items must be unique');
          }
          let prefixCount = 0;
          if (Object.prototype.hasOwnProperty.call(sub, 'prefixItems')) {
            if (!Array.isArray(sub.prefixItems)) push(path, 'prefixItems', 'prefixItems must be an array of schemas');
            else {
              prefixCount = sub.prefixItems.length;
              const limit = Math.min(val.length, prefixCount);
              for (let i = 0; i < limit; i++) rec(sub.prefixItems[i], val[i], root, `${path}/${i}`, depth + 1);
            }
          }
          if (Object.prototype.hasOwnProperty.call(sub, 'items')) {
            for (let i = prefixCount; i < val.length; i++) rec(sub.items, val[i], root, `${path}/${i}`, depth + 1);
          }
        }
        const isObj = val !== null && typeof val === 'object' && !Array.isArray(val);
        if (isObj) {
          const propMap = sub.properties && typeof sub.properties === 'object' && !Array.isArray(sub.properties) ? sub.properties : null;
          if (Object.prototype.hasOwnProperty.call(sub, 'properties') && !propMap) push(path, 'properties', 'properties must be an object');
          if (Object.prototype.hasOwnProperty.call(sub, 'required')) {
            if (!Array.isArray(sub.required)) push(path, 'required', 'required must be an array of property names');
            else {
              for (const key of sub.required) {
                if (typeof key === 'string' && !Object.prototype.hasOwnProperty.call(val, key)) {
                  push(sscChildPath(path, key), 'required', `required property "${key}" is missing`);
                }
              }
            }
          }
          if (propMap) {
            for (const key of Object.keys(propMap)) {
              if (Object.prototype.hasOwnProperty.call(val, key)) rec(propMap[key], val[key], root, sscChildPath(path, key), depth + 1);
            }
          }
          if (Object.prototype.hasOwnProperty.call(sub, 'additionalProperties')) {
            const ap = sub.additionalProperties;
            for (const key of Object.keys(val)) {
              if (propMap && Object.prototype.hasOwnProperty.call(propMap, key)) continue;
              const childPath = sscChildPath(path, key);
              if (typeof ap === 'boolean') {
                if (!ap) push(childPath, 'additionalProperties', `additional property "${key}" is not allowed`);
              } else if (ap && typeof ap === 'object') {
                rec(ap, val[key], root, childPath, depth + 1);
              } else {
                push(path, 'additionalProperties', 'additionalProperties must be a boolean or schema');
              }
            }
          }
          const count = Object.keys(val).length;
          if (typeof sub.minProperties === 'number' && count < sub.minProperties) push(path, 'minProperties', `object has ${count} properties, fewer than ${sub.minProperties}`);
          if (typeof sub.maxProperties === 'number' && count > sub.maxProperties) push(path, 'maxProperties', `object has ${count} properties, more than ${sub.maxProperties}`);
        }
        if (Object.prototype.hasOwnProperty.call(sub, 'allOf')) {
          if (!Array.isArray(sub.allOf)) push(path, 'allOf', 'allOf must be an array of schemas');
          else sub.allOf.forEach((branch) => rec(branch, val, root, path, depth + 1));
        }
        if (Object.prototype.hasOwnProperty.call(sub, 'anyOf')) {
          if (!Array.isArray(sub.anyOf)) push(path, 'anyOf', 'anyOf must be an array of schemas');
          else {
            const matched = sub.anyOf.some((branch) => {
              const before = issues.length;
              rec(branch, val, root, path, depth + 1);
              const ok = issues.length === before;
              if (!ok) issues.length = before;
              return ok;
            });
            if (!matched) push(path, 'anyOf', 'value does not match any schema in anyOf');
          }
        }
        if (Object.prototype.hasOwnProperty.call(sub, 'oneOf')) {
          if (!Array.isArray(sub.oneOf)) push(path, 'oneOf', 'oneOf must be an array of schemas');
          else {
            let matches = 0;
            sub.oneOf.forEach((branch) => {
              const before = issues.length;
              rec(branch, val, root, path, depth + 1);
              if (issues.length === before) matches += 1;
              else issues.length = before;
            });
            if (matches !== 1) push(path, 'oneOf', `value matched ${matches} schemas in oneOf, expected exactly 1`);
          }
        }
        if (Object.prototype.hasOwnProperty.call(sub, 'not')) {
          const before = issues.length;
          rec(sub.not, val, root, path, depth + 1);
          if (issues.length === before) push(path, 'not', 'value must not match the not schema');
          else issues.length = before;
        }
        if (Object.prototype.hasOwnProperty.call(sub, 'if')) {
          const before = issues.length;
          rec(sub.if, val, root, path, depth + 1);
          const cond = issues.length === before;
          if (!cond) issues.length = before;
          if (cond && Object.prototype.hasOwnProperty.call(sub, 'then')) rec(sub.then, val, root, path, depth + 1);
          if (!cond && Object.prototype.hasOwnProperty.call(sub, 'else')) rec(sub.else, val, root, path, depth + 1);
        }
      };
      rec(schema, instance, schema, '', 0);
      return { valid: issues.length === 0, issues };
    };

    const sscRenderSchema = () => {
      let schema;
      let instance;
      try {
        schema = JSON.parse(sscSchemaEl.value);
      } catch (err) {
        sscSchemaStatusEl.innerHTML = `<span class="at-jr-bad">schema JSON error</span> · ${esc(err.message)}`;
        sscSchemaIssuesEl.innerHTML = '<li><span>Fix the schema JSON to validate.</span></li>';
        sscSchemaSummary = 'schema parse error';
        sscUpdateSnip();
        return;
      }
      try {
        instance = JSON.parse(sscInstanceEl.value);
      } catch (err) {
        sscSchemaStatusEl.innerHTML = `<span class="at-jr-bad">instance JSON error</span> · ${esc(err.message)}`;
        sscSchemaIssuesEl.innerHTML = '<li><span>Fix the instance JSON to validate.</span></li>';
        sscSchemaSummary = 'instance parse error';
        sscUpdateSnip();
        return;
      }
      const result = sscValidate(schema, instance);
      sscSchemaStatusEl.innerHTML = result.valid
        ? '<span class="at-jr-ok">valid</span> · 0 issues'
        : `<span class="at-jr-bad">invalid</span> · ${result.issues.length} issue${result.issues.length === 1 ? '' : 's'}`;
      sscSchemaIssuesEl.innerHTML = result.valid
        ? '<li><span class="at-jr-ok">✓</span><span>instance conforms to schema</span></li>'
        : result.issues.slice(0, 24).map((issue) => `<li><b>${esc(issue.path || '(root)')}</b><small>[${esc(issue.keyword)}]</small><span>${esc(issue.message)}</span></li>`).join('');
      sscSchemaSummary = result.valid ? 'valid · 0 issues' : `${result.issues.length} issue(s)`;
      sscUpdateSnip();
    };

    /* ---------- SemVer parser, precedence and ranges ---------- */
    const sscParseIdentifiers = (text) => text.split('.').every((id) => id.length > 0 && /^[0-9A-Za-z-]+$/.test(id));
    const sscParseSemVer = (text) => {
      const s = String(text).trim();
      const m = /^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)(?:-([0-9A-Za-z.-]+))?(?:\+([0-9A-Za-z.-]+))?$/.exec(s);
      if (!m) return null;
      const nums = [Number(m[1]), Number(m[2]), Number(m[3])];
      if (nums.some((n) => !Number.isSafeInteger(n))) return null;
      const prerelease = m[4] || '';
      const build = m[5] || '';
      if (prerelease) {
        if (!sscParseIdentifiers(prerelease)) return null;
        for (const id of prerelease.split('.')) {
          if (/^[0-9]+$/.test(id) && id.length > 1 && id[0] === '0') return null;
        }
      }
      if (build && !sscParseIdentifiers(build)) return null;
      return { major: nums[0], minor: nums[1], patch: nums[2], prerelease, build };
    };
    const sscCompareIds = (a, b) => {
      const xa = a.split('.');
      const xb = b.split('.');
      const n = Math.min(xa.length, xb.length);
      for (let i = 0; i < n; i++) {
        const x = xa[i];
        const y = xb[i];
        const xn = /^[0-9]+$/.test(x);
        const yn = /^[0-9]+$/.test(y);
        if (xn && yn) {
          if (x.length !== y.length) return x.length < y.length ? -1 : 1;
          if (x !== y) return x < y ? -1 : 1;
        } else if (xn) return -1;
        else if (yn) return 1;
        else if (x !== y) return x < y ? -1 : 1;
      }
      return xa.length === xb.length ? 0 : xa.length < xb.length ? -1 : 1;
    };
    const sscCompare = (a, b) => {
      for (const key of ['major', 'minor', 'patch']) {
        if (a[key] !== b[key]) return a[key] < b[key] ? -1 : 1;
      }
      if (!a.prerelease && !b.prerelease) return 0;
      if (!a.prerelease) return 1;
      if (!b.prerelease) return -1;
      return sscCompareIds(a.prerelease, b.prerelease);
    };
    const sscVersionText = (v) => `${v.major}.${v.minor}.${v.patch}${v.prerelease ? `-${v.prerelease}` : ''}${v.build ? `+${v.build}` : ''}`;
    const sscParsePartial = (token, allowPartial) => {
      let s = token;
      let build = '';
      const plus = s.indexOf('+');
      if (plus >= 0) { build = s.slice(plus + 1); s = s.slice(0, plus); }
      let pre = '';
      const dash = s.indexOf('-');
      if (dash >= 0) { pre = s.slice(dash + 1); s = s.slice(0, dash); }
      if (!s) return null;
      if (pre && !sscParseIdentifiers(pre)) return null;
      if (pre.split('.').some((id) => /^[0-9]+$/.test(id) && id.length > 1 && id[0] === '0')) return null;
      if (build && !sscParseIdentifiers(build)) return null;
      const parts = s.split('.');
      if (parts.length < 1 || parts.length > 3) return null;
      const given = parts.length;
      if (given < 3 && (pre || build)) return null;
      if (!allowPartial && given < 3) return null;
      const parseNum = (t) => {
        if (!/^(0|[1-9][0-9]*)$/.test(t)) return null;
        const n = Number(t);
        return Number.isSafeInteger(n) ? n : null;
      };
      const isWild = (t) => t === 'x' || t === 'X' || t === '*';
      const major = parseNum(parts[0]);
      if (major === null) return null;
      let minor = 0;
      let patch = 0;
      let minorWild = false;
      let patchWild = false;
      if (given >= 2) {
        if (isWild(parts[1])) minorWild = true;
        else { minor = parseNum(parts[1]); if (minor === null) return null; }
      } else {
        minorWild = true;
      }
      if (given === 3) {
        if (minorWild) return null;
        if (isWild(parts[2])) patchWild = true;
        else { patch = parseNum(parts[2]); if (patch === null) return null; }
      } else {
        patchWild = true;
      }
      return { major, minor, patch, given, minorWild, patchWild, prerelease: pre, build };
    };
    const sscMakeVersion = (major, minor, patch, prerelease = '') => ({ major, minor, patch, prerelease, build: '' });
    const sscRangeParse = (text) => {
      const trimmed = String(text).trim();
      const groups = [];
      if (!trimmed) return { groups: [[]] };
      const alternatives = trimmed.split('||');
      const addComparator = (comps, op, version) => comps.push({ op, version });
      const addToken = (comps, rawToken) => {
        const token = rawToken.trim();
        if (!token) return true;
        let op = '';
        let rest = token;
        if (token.startsWith('>=')) { op = '>='; rest = token.slice(2); }
        else if (token.startsWith('<=')) { op = '<='; rest = token.slice(2); }
        else if (token.startsWith('^')) { op = '^'; rest = token.slice(1); }
        else if (token.startsWith('~')) { op = '~'; rest = token.slice(1); }
        else if (token.startsWith('>')) { op = '>'; rest = token.slice(1); }
        else if (token.startsWith('<')) { op = '<'; rest = token.slice(1); }
        else if (token.startsWith('=')) { op = '='; rest = token.slice(1); }
        rest = rest.trim();
        if (!rest) return false;
        if (rest === '*' || rest === 'x' || rest === 'X') return op === '' || op === '=';
        if (op === '') {
          const p = sscParsePartial(rest, true);
          if (!p) return false;
          if (p.minorWild && p.patchWild && p.given === 1) return true;
          const lower = sscMakeVersion(p.major, p.minorWild && p.given === 1 ? 0 : p.minor, p.patchWild ? 0 : p.patch, p.prerelease);
          if (!p.minorWild && !p.patchWild) { addComparator(comps, '=', lower); return true; }
          addComparator(comps, '>=', lower);
          const upper = (p.given === 1 || p.minorWild)
            ? sscMakeVersion(p.major + 1, 0, 0)
            : sscMakeVersion(p.major, p.minor + 1, 0);
          addComparator(comps, '<', upper);
          return true;
        }
        if (op === '^' || op === '~') {
          const p = sscParsePartial(rest, true);
          if (!p) return false;
          const lower = sscMakeVersion(p.major, p.minorWild && p.given === 1 ? 0 : p.minor, p.patchWild ? 0 : p.patch, p.prerelease);
          addComparator(comps, '>=', lower);
          let upper;
          if (op === '~') {
            upper = p.given === 1 ? sscMakeVersion(p.major + 1, 0, 0) : sscMakeVersion(p.major, p.minor + 1, 0);
          } else if (p.major > 0) upper = sscMakeVersion(p.major + 1, 0, 0);
          else if (p.given === 1) upper = sscMakeVersion(1, 0, 0);
          else if (p.minor > 0) upper = sscMakeVersion(0, p.minor + 1, 0);
          else if (p.given === 2) upper = sscMakeVersion(0, 1, 0);
          else if (p.patch > 0) upper = sscMakeVersion(0, 0, p.patch + 1);
          else upper = sscMakeVersion(0, 0, 1);
          addComparator(comps, '<', upper);
          return true;
        }
        const p = sscParsePartial(rest, true);
        if (!p || p.minorWild || p.patchWild) return false;
        const version = sscMakeVersion(p.major, p.minor, p.patch, p.prerelease);
        const map = { '>=': '>=', '<=': '<=', '>': '>', '<': '<', '=': '=' };
        addComparator(comps, map[op], version);
        return true;
      };
      for (const alt of alternatives) {
        const a = alt.trim();
        if (!a) throw new Error('empty semantic version range alternative');
        const tokens = a.split(/[\s,]+/).filter((t) => t.length > 0);
        const comps = [];
        let i = 0;
        while (i < tokens.length) {
          if (tokens[i] === '-') throw new Error('invalid semantic version comparator');
          if (i + 2 < tokens.length && tokens[i + 1] === '-') {
            if (!sscParsePartial(tokens[i], false) || !sscParsePartial(tokens[i + 2], false)) throw new Error('invalid semantic version comparator');
            if (!addToken(comps, `>=${tokens[i]}`) || !addToken(comps, `<=${tokens[i + 2]}`)) throw new Error('invalid semantic version comparator');
            i += 3;
          } else {
            if (!addToken(comps, tokens[i])) throw new Error('invalid semantic version comparator');
            i += 1;
          }
        }
        groups.push(comps);
      }
      return { groups };
    };
    const sscComparatorMatches = (c, v) => {
      const d = sscCompare(v, c.version);
      if (c.op === '=') return d === 0;
      if (c.op === '>') return d > 0;
      if (c.op === '>=') return d >= 0;
      if (c.op === '<') return d < 0;
      return d <= 0;
    };
    const sscRangeMatches = (range, v) => {
      for (const group of range.groups) {
        if (v.prerelease) {
          const allowed = group.some((c) => c.version.major === v.major && c.version.minor === v.minor && c.version.patch === v.patch && c.version.prerelease);
          if (!allowed) continue;
        }
        if (group.every((c) => sscComparatorMatches(c, v))) return true;
      }
      return false;
    };

    const sscRenderSemver = () => {
      const versionText = sscVersionEl.value;
      const rangeText = sscRangeEl.value;
      const v = sscParseSemVer(versionText);
      if (!v) {
        sscSemverStatusEl.innerHTML = `<span class="at-jr-bad">invalid version</span> · expected strict SemVer 2.0.0`;
        sscSemverResultsEl.innerHTML = '<li><span>Example: <code>1.4.2-beta.1+build.7</code></span></li>';
        sscSemverSummary = 'invalid version';
        sscUpdateSnip();
        return;
      }
      let range;
      try {
        range = sscRangeParse(rangeText);
      } catch (err) {
        sscSemverStatusEl.innerHTML = `<span class="at-jr-bad">invalid range</span> · ${esc(err.message)}`;
        sscSemverResultsEl.innerHTML = '<li><span>Example: <code>^1.2.0 || ~2.3.0</code></span></li>';
        sscSemverSummary = 'invalid range';
        sscUpdateSnip();
        return;
      }
      const satisfies = sscRangeMatches(range, v);
      sscSemverStatusEl.innerHTML = satisfies
        ? '<span class="at-ssc-yes">satisfies</span> · range accepted'
        : '<span class="at-ssc-no">does not satisfy</span> · comparator rejected';
      const candidates = ['0.4.7', '0.5.0', '1.0.0', '1.2.0', '1.4.2', '1.4.3-beta.1', '1.8.9', '2.0.0', '2.1.0', '3.0.0'];
      let best = null;
      const matching = [];
      for (const text of candidates) {
        const cv = sscParseSemVer(text);
        if (cv && sscRangeMatches(range, cv)) {
          matching.push(text);
          if (!best || sscCompare(cv, best) > 0) best = cv;
        }
      }
      const bump = (major, minor, patch) => sscVersionText(sscMakeVersion(major, minor, patch));
      const rows = [
        `<li><b>parsed</b><code>${v.major}.${v.minor}.${v.patch}</code>${v.prerelease ? `<small>pre ${esc(v.prerelease)}</small>` : '<small>release</small>'}${v.build ? `<small>build ${esc(v.build)}</small>` : ''}</li>`,
        `<li><b>bump</b><small>patch</small><code>${bump(v.major, v.minor, v.patch + 1)}</code><small>minor</small><code>${bump(v.major, v.minor + 1, 0)}</code><small>major</small><code>${bump(v.major + 1, 0, 0)}</code></li>`,
        `<li><b>max satisfying</b>${best ? `<code>${esc(sscVersionText(best))}</code>` : '<span class="at-ssc-no">none</span>'}<small>from ${matching.length} candidate${matching.length === 1 ? '' : 's'}</small></li>`,
        `<li><b>matches</b><span>${matching.length ? matching.map((m) => `<code>${esc(m)}</code>`).join(' ') : '<span class="at-ssc-no">∅</span>'}</span></li>`,
      ];
      sscSemverResultsEl.innerHTML = rows.join('');
      sscSemverSummary = `${satisfies ? 'satisfied' : 'rejected'} · max ${best ? sscVersionText(best) : 'none'}`;
      sscUpdateSnip();
    };

    /* ---------- Cron parser and next-occurrence planner ---------- */
    const sscCronMacros = {
      '@yearly': '0 0 1 1 *', '@annually': '0 0 1 1 *', '@monthly': '0 0 1 * *',
      '@weekly': '0 0 * * 0', '@daily': '0 0 * * *', '@midnight': '0 0 * * *', '@hourly': '0 * * * *',
    };
    const sscMonthNames = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
    const sscWeekdayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const sscCronLookup = (token, names, base) => {
      const t = token.toLowerCase();
      for (let i = 0; i < names.length; i++) {
        if (t === names[i] || t === names[i].slice(0, 3)) return base + i;
      }
      return null;
    };
    const sscCronAtom = (token, kind) => {
      if (!token) throw new Error('invalid cron field value');
      if (/^[0-9]+$/.test(token)) {
        const n = Number(token);
        if (!Number.isSafeInteger(n)) throw new Error("cron value is outside the field's allowed range");
        return n;
      }
      if (!/^[a-zA-Z]+$/.test(token)) throw new Error('invalid cron field value');
      if (kind === 1) {
        const m = sscCronLookup(token, sscMonthNames, 1);
        if (m !== null) return m;
        throw new Error('unknown month or weekday name in cron field');
      }
      if (kind === 2) {
        const d = sscCronLookup(token, sscWeekdayNames, 0);
        if (d !== null) return d;
        throw new Error('unknown month or weekday name in cron field');
      }
      throw new Error('invalid cron field value');
    };
    const sscCronParseField = (field, minv, maxv, kind) => {
      if (!field) throw new Error('invalid cron field value');
      const out = new Set();
      for (const item of field.split(',')) {
        if (!item) throw new Error('invalid cron field value');
        const slash = item.indexOf('/');
        const base = slash >= 0 ? item.slice(0, slash) : item;
        let step = 1;
        if (slash >= 0) {
          const stepText = item.slice(slash + 1);
          if (!/^[0-9]+$/.test(stepText)) throw new Error('cron step must be a positive integer');
          step = Number(stepText);
          if (!Number.isSafeInteger(step) || step <= 0) throw new Error('cron step must be a positive integer');
        }
        let start;
        let end;
        if (base === '*' || base === '?') { start = minv; end = maxv; }
        else {
          const dash = base.indexOf('-');
          if (dash === 0) throw new Error('invalid cron field value');
          if (dash > 0) {
            const left = sscCronAtom(base.slice(0, dash), kind);
            const rightText = base.slice(dash + 1);
            if (!rightText) throw new Error('invalid cron field value');
            const right = sscCronAtom(rightText, kind);
            if (left < minv || left > maxv || right < minv || right > maxv) throw new Error("cron value is outside the field's allowed range");
            if (left > right) throw new Error('cron range start is greater than range end');
            start = left; end = right;
          } else {
            const single = sscCronAtom(base, kind);
            if (single < minv || single > maxv) throw new Error("cron value is outside the field's allowed range");
            start = single; end = slash >= 0 ? maxv : single;
          }
        }
        for (let v = start; v <= end; v += step) {
          out.add(kind === 2 && v === 7 ? 0 : v);
        }
      }
      return out;
    };
    const sscParseCron = (text) => {
      let trimmed = String(text).trim();
      if (!trimmed) throw new Error('empty cron expression');
      if (trimmed.startsWith('@')) {
        const expanded = sscCronMacros[trimmed.toLowerCase()];
        if (!expanded) throw new Error('unknown cron macro');
        trimmed = expanded;
      }
      const fields = trimmed.split(/\s+/);
      if (fields.length !== 5) throw new Error('cron expression must contain 5 whitespace-separated fields');
      const minutes = sscCronParseField(fields[0], 0, 59, 0);
      const hours = sscCronParseField(fields[1], 0, 23, 0);
      const dom = sscCronParseField(fields[2], 1, 31, 0);
      const months = sscCronParseField(fields[3], 1, 12, 1);
      const dow = sscCronParseField(fields[4], 0, 7, 2);
      return {
        minutes, hours, days: dom, months, dows: dow,
        domRestricted: !(fields[2] === '*' || fields[2] === '?'),
        dowRestricted: !(fields[4] === '*' || fields[4] === '?'),
        canonical: fields.join(' '),
      };
    };
    const sscCronDayMatches = (sched, day) => {
      const domMatch = sched.days.has(day.getUTCDate());
      const dowMatch = sched.dows.has(day.getUTCDay());
      if (!sched.domRestricted && !sched.dowRestricted) return true;
      if (sched.domRestricted && sched.dowRestricted) return domMatch || dowMatch;
      return sched.domRestricted ? domMatch : dowMatch;
    };
    const sscCronNext = (sched, startMs) => {
      const cursor = new Date(startMs + 60000);
      const baseDay = Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth(), cursor.getUTCDate());
      const startHour = cursor.getUTCHours();
      const startMinute = cursor.getUTCMinutes();
      for (let offset = 0; offset < 366 * 12; offset++) {
        const day = new Date(baseDay + offset * 86400000);
        if (!sched.months.has(day.getUTCMonth() + 1)) continue;
        if (!sscCronDayMatches(sched, day)) continue;
        const hStart = offset === 0 ? startHour : 0;
        for (let hh = hStart; hh < 24; hh++) {
          if (!sched.hours.has(hh)) continue;
          const mStart = offset === 0 && hh === startHour ? startMinute : 0;
          for (let mm = mStart; mm < 60; mm++) {
            if (sched.minutes.has(mm)) {
              return Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), hh, mm);
            }
          }
        }
      }
      return null;
    };
    const sscPad = (n, width = 2) => String(n).padStart(width, '0');
    const sscFormatMs = (ms) => {
      const d = new Date(ms);
      return `${sscPad(d.getUTCFullYear(), 4)}-${sscPad(d.getUTCMonth() + 1)}-${sscPad(d.getUTCDate())} ${sscPad(d.getUTCHours())}:${sscPad(d.getUTCMinutes())}`;
    };

    const sscRenderCron = () => {
      let sched;
      try {
        sched = sscParseCron(sscCronEl.value);
      } catch (err) {
        sscCronStatusEl.innerHTML = `<span class="at-jr-bad">cron error</span> · ${esc(err.message)}`;
        sscCronResultsEl.innerHTML = '<li><span>Try <code>*/15 9-17 * * 1-5</code> or <code>@daily</code>.</span></li>';
        sscCronSummary = 'parse error';
        sscUpdateSnip();
        return;
      }
      const dm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(sscCronDateEl.value || '');
      const tm = /^(\d{2}):(\d{2})$/.exec(sscCronTimeEl.value || '');
      if (!dm || !tm) {
        sscCronStatusEl.innerHTML = '<span class="at-jr-bad">invalid start</span> · pick a date and HH:MM time';
        sscCronResultsEl.innerHTML = '<li><span>Start date/time required.</span></li>';
        sscCronSummary = 'invalid start';
        sscUpdateSnip();
        return;
      }
      const startMs = Date.UTC(Number(dm[1]), Number(dm[2]) - 1, Number(dm[3]), Number(tm[1]), Number(tm[2]));
      const occurrences = [];
      let cursor = startMs;
      for (let i = 0; i < 6; i++) {
        const next = sscCronNext(sched, cursor);
        if (next === null) break;
        occurrences.push(next);
        cursor = next;
      }
      sscCronStatusEl.innerHTML = `<span class="at-ssc-yes">${esc(sched.canonical)}</span> · ${occurrences.length} upcoming${occurrences.length < 6 ? ' (search capped at 12 years)' : ''}`;
      sscCronResultsEl.innerHTML = occurrences.length
        ? occurrences.map((ms, i) => `<li><b>#${i + 1}</b><code>${sscFormatMs(ms)}</code></li>`).join('')
        : '<li><span class="at-ssc-no">No occurrence within 12 years</span></li>';
      sscCronSummary = `${occurrences.length} occurrence${occurrences.length === 1 ? '' : 's'}`;
      sscUpdateSnip();
    };

    const sscSamples = [
      {
        schema: '{"type":"object","required":["id","name","tags"],"properties":{"id":{"type":"integer","minimum":1},"name":{"type":"string","minLength":2,"pattern":"^[A-Za-z]+$"},"tags":{"type":"array","items":{"type":"string"},"minItems":1,"uniqueItems":true},"score":{"type":"number","minimum":0,"maximum":100}},"additionalProperties":false}',
        instance: '{"id":7,"name":"Ada","tags":["ui","core","vm"],"score":99.5}',
        version: '1.4.2', range: '^1.2.0',
        cron: '*/15 9-17 * * 1-5', date: '2026-03-06', time: '10:07',
      },
      {
        schema: '{"type":"object","required":["id","email","role"],"properties":{"id":{"type":"integer","minimum":1},"email":{"type":"string","pattern":"^[^@]+@[^@]+\\\\.[a-z]{2,}$"},"role":{"enum":["admin","editor","viewer"]}},"additionalProperties":false}',
        instance: '{"id":0,"email":"not-an-email","role":"owner","extra":true}',
        version: '2.0.0-rc.1', range: '^1.5.0 || 2.x',
        cron: '0 0 13 * 5', date: '2026-01-01', time: '00:00',
      },
      {
        schema: '{"allOf":[{"type":"array","prefixItems":[{"type":"string"},{"type":"integer"}],"items":{"type":"boolean"},"minItems":2,"maxItems":4,"uniqueItems":true},{"not":{"const":[1,2]}}]}',
        instance: '["x",1,true,true,false]',
        version: '0.0.4', range: '^0.0.3',
        cron: '0 0 29 2 *', date: '2026-03-01', time: '00:00',
      },
      {
        schema: '{"$defs":{"point":{"type":"object","required":["x","y"],"properties":{"x":{"type":"number"},"y":{"type":"number"}}}},"type":"object","required":["origin","target"],"properties":{"origin":{"$ref":"#/$defs/point"},"target":{"$ref":"#/$defs/point"}}}',
        instance: '{"origin":{"x":0,"y":0},"target":{"x":3}}',
        version: '1.0.0-alpha.1+build.9', range: '>=1.0.0-alpha.1 <1.0.0',
        cron: '@monthly', date: '2026-06-15', time: '12:00',
      },
    ];
    let sscSampleIdx = 1;
    const sscRenderAll = () => {
      sscRenderSchema();
      sscRenderSemver();
      sscRenderCron();
    };
    $('#ssc-example')?.addEventListener('click', () => {
      const sample = sscSamples[sscSampleIdx % sscSamples.length];
      sscSampleIdx += 1;
      sscSchemaEl.value = sample.schema;
      sscInstanceEl.value = sample.instance;
      sscVersionEl.value = sample.version;
      sscRangeEl.value = sample.range;
      sscCronEl.value = sample.cron;
      sscCronDateEl.value = sample.date;
      sscCronTimeEl.value = sample.time;
      sscRenderAll();
    });
    [sscSchemaEl, sscInstanceEl].forEach((el) => el.addEventListener('input', sscRenderSchema));
    [sscVersionEl, sscRangeEl].forEach((el) => el.addEventListener('input', sscRenderSemver));
    [sscCronEl, sscCronDateEl, sscCronTimeEl].forEach((el) => el.addEventListener('input', sscRenderCron));
    // Start on sample 0 content rather than blank fields.
    if (!sscSchemaEl.value.trim()) {
      const sample = sscSamples[0];
      sscSchemaEl.value = sample.schema;
      sscInstanceEl.value = sample.instance;
    }
    sscRenderAll();
  }


  /* ======================================================================
     B.16 — CSV TABLE, TOML CONFIG & TEMPLATE RENDERER
     Mirrors pkg/myblood/csv.blood, toml.blood and template.blood.
     ====================================================================== */
  const dttCsvEl = $('#dtt-csv');
  if (dttCsvEl) {
    const dttTomlEl = $('#dtt-toml');
    const dttTplEl = $('#dtt-tpl');
    const dttCtxEl = $('#dtt-tpl-ctx');
    const dttPartialsEl = $('#dtt-tpl-partials');
    const dttCsvStatusEl = $('#dtt-csv-status');
    const dttCsvOutEl = $('#dtt-csv-out');
    const dttTomlStatusEl = $('#dtt-toml-status');
    const dttTomlOutEl = $('#dtt-toml-out');
    const dttTplStatusEl = $('#dtt-tpl-status');
    const dttTplOutEl = $('#dtt-tpl-out');
    const dttSnipEl = $('#snip-dtt');
    const dttHasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
    const dttSetOwn = (obj, key, value) => {
      Object.defineProperty(obj, key, { value, writable: true, enumerable: true, configurable: true });
    };

    /* ---------- RFC 4180 CSV parser + table conversion ---------- */
    const dttParseCsv = (text) => {
      let src = String(text);
      let pos = 0;
      if (src.charCodeAt(0) === 0xFEFF) pos = 1;
      const records = [];
      const fail = (message, extra) => {
        const error = new Error(message);
        error.csv = true;
        if (extra) Object.assign(error, extra);
        throw error;
      };
      while (pos < src.length) {
        const recordNo = records.length + 1;
        const fields = [];
        let recordDone = false;
        while (!recordDone) {
          const fieldNo = fields.length + 1;
          if (src[pos] === '"') {
            pos += 1;
            let field = '';
            let closed = false;
            while (pos < src.length && !closed) {
              const ch = src[pos];
              pos += 1;
              if (ch === '"') {
                if (src[pos] === '"') { field += '"'; pos += 1; }
                else closed = true;
              } else {
                field += ch;
              }
            }
            if (!closed) fail(`unterminated CSV quote in record ${recordNo}, field ${fieldNo}`, { record: recordNo, field: fieldNo });
            if (pos < src.length && src[pos] !== ',' && src[pos] !== '\n' && src[pos] !== '\r') {
              fail(`malformed CSV quote in record ${recordNo}, field ${fieldNo}`, { record: recordNo, field: fieldNo });
            }
            fields.push(field);
          } else {
            const start = pos;
            while (pos < src.length) {
              const ch = src[pos];
              if (ch === ',' || ch === '\n' || ch === '\r') break;
              if (ch === '"') fail(`malformed CSV quote in record ${recordNo}, field ${fieldNo}`, { record: recordNo, field: fieldNo });
              pos += 1;
            }
            fields.push(src.slice(start, pos));
          }
          if (src[pos] === ',') { pos += 1; continue; }
          if (src[pos] === '\r') {
            pos += 1;
            if (src[pos] === '\n') pos += 1;
          } else if (src[pos] === '\n') {
            pos += 1;
          }
          recordDone = true;
        }
        records.push(fields);
      }
      return records;
    };

    const dttCsvTable = (text) => {
      const records = dttParseCsv(text);
      if (records.length === 0) {
        const e = new Error('CSV table requires a header row'); e.csv = true; throw e;
      }
      const headers = records[0];
      if (headers.length === 0) {
        const e = new Error('CSV table requires a header row'); e.csv = true; throw e;
      }
      headers.forEach((header, i) => {
        if (header.length === 0) {
          const e = new Error(`empty CSV header at column ${i + 1}`); e.csv = true; throw e;
        }
        for (let prev = 0; prev < i; prev++) {
          if (headers[prev] === header) {
            const e = new Error(`duplicate CSV header at column ${i + 1}`); e.csv = true; throw e;
          }
        }
      });
      const rows = records.slice(1);
      rows.forEach((row, idx) => {
        if (row.length !== headers.length) {
          const e = new Error(`CSV row ${idx + 1} has ${row.length} field(s), expected ${headers.length}`); e.csv = true; throw e;
        }
      });
      return { headers, rows };
    };

    const dttRenderCsv = () => {
      try {
        const table = dttCsvTable(dttCsvEl.value);
        const objects = table.rows.map((row) => {
          const item = {};
          table.headers.forEach((header, i) => dttSetOwn(item, header, row[i]));
          return item;
        });
        dttCsvStatusEl.innerHTML = `<span class="at-jr-ok">ok</span> · ${table.headers.length} column(s) × ${table.rows.length} row(s) · ${objects.length} JSON object(s)`;
        const preview = JSON.stringify(objects, null, 2);
        dttCsvOutEl.textContent = preview.length > 6000 ? `${preview.slice(0, 6000)}\n…` : preview;
      } catch (err) {
        dttCsvStatusEl.innerHTML = `<span class="at-jr-bad">CSV error</span> · ${esc(err.message)}`;
        dttCsvOutEl.textContent = '';
      }
      dttUpdateSnip();
    };

    /* ---------- TOML 1.0 subset parser ---------- */
    const dttTomlError = (p, message, idx = p.i) => {
      const before = p.s.slice(0, Math.max(0, idx));
      const nl = before.lastIndexOf('\n');
      const line = before.split('\n').length;
      const column = idx - nl;
      const error = new Error(`line ${line}, column ${column}: ${message}`);
      error.toml = true;
      error.line = line;
      error.column = column;
      throw error;
    };
    const dttTomlConsume = (p, count = 1) => { p.i = Math.min(p.s.length, p.i + count); };
    const dttTomlSkipSpaces = (p) => {
      while (p.i < p.s.length && (p.s[p.i] === ' ' || p.s[p.i] === '\t')) p.i += 1;
    };
    const dttTomlSkipComment = (p) => {
      if (p.s[p.i] === '#') {
        while (p.i < p.s.length && p.s[p.i] !== '\n' && p.s[p.i] !== '\r') p.i += 1;
      }
    };
    const dttTomlSkipAll = (p) => {
      while (p.i < p.s.length) {
        const ch = p.s[p.i];
        if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') { p.i += 1; continue; }
        if (ch === '#') { dttTomlSkipComment(p); continue; }
        break;
      }
    };
    const dttTomlHex = (digits) => {
      if (/[^0-9a-fA-F]/.test(digits) || digits.length === 0) return null;
      return parseInt(digits, 16);
    };
    const dttTomlEscape = (p) => {
      if (p.i >= p.s.length) dttTomlError(p, 'unterminated escape sequence in TOML string');
      const ch = p.s[p.i];
      dttTomlConsume(p);
      if (ch === 'b') return '\b';
      if (ch === 't') return '\t';
      if (ch === 'n') return '\n';
      if (ch === 'f') return '\f';
      if (ch === 'r') return '\r';
      if (ch === '"') return '"';
      if (ch === '\\') return '\\';
      if (ch === 'u' || ch === 'U') {
        const n = ch === 'u' ? 4 : 8;
        const digits = p.s.slice(p.i, p.i + n);
        const code = dttTomlHex(digits);
        if (digits.length !== n || code === null || code > 0x10FFFF) {
          dttTomlError(p, 'invalid unicode escape in TOML string', p.i - 2);
        }
        try {
          const out = String.fromCodePoint(code);
          dttTomlConsume(p, n);
          return out;
        } catch (_) {
          dttTomlError(p, 'invalid unicode escape in TOML string', p.i - 2);
        }
      }
      dttTomlError(p, `invalid escape sequence '\\${ch}' in TOML string`, p.i - 2);
      return '';
    };
    const dttTomlBasicString = (p, multiline) => {
      if (multiline) {
        if (!p.s.startsWith('"""', p.i)) dttTomlError(p, 'expected multiline TOML string');
        dttTomlConsume(p, 3);
        if (p.s[p.i] === '\r') { p.i += 1; if (p.s[p.i] === '\n') p.i += 1; }
        else if (p.s[p.i] === '\n') p.i += 1;
      } else {
        dttTomlConsume(p);
      }
      let out = '';
      while (p.i < p.s.length) {
        const ch = p.s[p.i];
        if (ch === '"') {
          if (!multiline) { dttTomlConsume(p); return out; }
          let run = 0;
          while (p.s[p.i + run] === '"' && run < 5) run += 1;
          if (run >= 3) {
            out += '"'.repeat(run - 3);
            dttTomlConsume(p, run);
            return out;
          }
          out += '"'.repeat(run);
          dttTomlConsume(p, run);
          continue;
        }
        if (ch === '\\') {
          if (multiline) {
            let j = p.i + 1;
            while (p.s[j] === ' ' || p.s[j] === '\t') j += 1;
            if (p.s[j] === '\n' || p.s[j] === '\r') {
              p.i = j;
              if (p.s[p.i] === '\r') { p.i += 1; if (p.s[p.i] === '\n') p.i += 1; }
              else if (p.s[p.i] === '\n') p.i += 1;
              while (p.i < p.s.length && /[ \t\r\n]/.test(p.s[p.i])) p.i += 1;
              continue;
            }
          }
          dttTomlConsume(p);
          out += dttTomlEscape(p);
          continue;
        }
        if (!multiline && (ch === '\n' || ch === '\r')) {
          dttTomlError(p, 'unterminated TOML string');
        }
        out += ch;
        p.i += 1;
      }
      dttTomlError(p, 'unterminated TOML string', p.s.length);
      return '';
    };
    const dttTomlLiteralString = (p, multiline) => {
      if (multiline) {
        if (!p.s.startsWith("'''", p.i)) dttTomlError(p, 'expected multiline literal TOML string');
        dttTomlConsume(p, 3);
        if (p.s[p.i] === '\r') { p.i += 1; if (p.s[p.i] === '\n') p.i += 1; }
        else if (p.s[p.i] === '\n') p.i += 1;
      } else {
        dttTomlConsume(p);
      }
      let out = '';
      while (p.i < p.s.length) {
        const ch = p.s[p.i];
        if (ch === "'") {
          if (!multiline) { dttTomlConsume(p); return out; }
          let run = 0;
          while (p.s[p.i + run] === "'" && run < 5) run += 1;
          if (run >= 3) {
            out += "'".repeat(run - 3);
            dttTomlConsume(p, run);
            return out;
          }
          out += "'".repeat(run);
          dttTomlConsume(p, run);
          continue;
        }
        if (!multiline && (ch === '\n' || ch === '\r')) {
          dttTomlError(p, 'unterminated literal TOML string');
        }
        out += ch;
        p.i += 1;
      }
      dttTomlError(p, 'unterminated literal TOML string', p.s.length);
      return '';
    };
    const dttTomlKey = (p) => {
      const keys = [];
      while (true) {
        dttTomlSkipSpaces(p);
        if (p.i >= p.s.length) dttTomlError(p, 'expected TOML key');
        const ch = p.s[p.i];
        if (ch === '"') keys.push(dttTomlBasicString(p, false));
        else if (ch === "'") keys.push(dttTomlLiteralString(p, false));
        else {
          const start = p.i;
          while (p.i < p.s.length && /[A-Za-z0-9_-]/.test(p.s[p.i])) p.i += 1;
          if (p.i === start) dttTomlError(p, 'invalid TOML key');
          keys.push(p.s.slice(start, p.i));
        }
        dttTomlSkipSpaces(p);
        if (p.s[p.i] === '.') { p.i += 1; continue; }
        break;
      }
      return keys;
    };
    const dttTomlValue = (p) => {
      dttTomlSkipSpaces(p);
      if (p.i >= p.s.length) dttTomlError(p, 'expected TOML value');
      const ch = p.s[p.i];
      if (ch === '"') return dttTomlBasicString(p, p.s.startsWith('"""', p.i));
      if (ch === "'") return dttTomlLiteralString(p, p.s.startsWith("'''", p.i));
      if (ch === '[') {
        dttTomlConsume(p);
        const items = [];
        while (true) {
          dttTomlSkipAll(p);
          if (p.i >= p.s.length) dttTomlError(p, 'unterminated TOML array');
          if (p.s[p.i] === ']') { dttTomlConsume(p); return items; }
          items.push(dttTomlValue(p));
          dttTomlSkipAll(p);
          if (p.s[p.i] === ',') { dttTomlConsume(p); continue; }
          if (p.s[p.i] === ']') { dttTomlConsume(p); return items; }
          dttTomlError(p, "malformed TOML array: expected ',' or ']'");
        }
      }
      if (ch === '{') {
        dttTomlConsume(p);
        const table = {};
        dttTomlSkipSpaces(p);
        if (p.s[p.i] === '}') { dttTomlConsume(p); return table; }
        while (true) {
          dttTomlSkipSpaces(p);
          if (p.i >= p.s.length || p.s[p.i] === '\n' || p.s[p.i] === '\r') {
            dttTomlError(p, 'expected inline TOML table key');
          }
          const keys = dttTomlKey(p);
          dttTomlSkipSpaces(p);
          if (p.s[p.i] !== '=') dttTomlError(p, "expected '=' in inline TOML table");
          dttTomlConsume(p);
          dttTomlSkipSpaces(p);
          const value = dttTomlValue(p);
          let target = table;
          for (let k = 0; k < keys.length - 1; k++) {
            const part = keys[k];
            if (!dttHasOwn(target, part)) dttSetOwn(target, part, {});
            else if (typeof target[part] !== 'object' || target[part] === null || Array.isArray(target[part])) {
              dttTomlError(p, `cannot redefine TOML key '${part}' as a table`);
            }
            target = target[part];
          }
          const leaf = keys[keys.length - 1];
          if (dttHasOwn(target, leaf)) dttTomlError(p, `duplicate TOML key '${leaf}'`);
          dttSetOwn(target, leaf, value);
          dttTomlSkipSpaces(p);
          if (p.s[p.i] === ',') {
            dttTomlConsume(p);
            dttTomlSkipSpaces(p);
            if (p.s[p.i] === '}') dttTomlError(p, 'trailing comma is not allowed in a TOML inline table');
            continue;
          }
          if (p.s[p.i] === '}') { dttTomlConsume(p); return table; }
          dttTomlError(p, "expected ',' or '}' in TOML inline table");
        }
      }
      const start = p.i;
      while (p.i < p.s.length && !/[ \t\r\n,\]#}]/.test(p.s[p.i])) p.i += 1;
      if (p.i === start) dttTomlError(p, 'expected TOML value');
      const token = p.s.slice(start, p.i);
      if (token === 'true') return true;
      if (token === 'false') return false;
      if (/^[+-]?inf$/.test(token)) return token.startsWith('-') ? -Infinity : Infinity;
      if (/^[+-]?nan$/.test(token)) return NaN;
      if (/^\d{4}-\d{2}-\d{2}(?:[Tt]\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:[Zz]|[+-]\d{2}:\d{2})?)?$/.test(token) ||
          /^\d{2}:\d{2}:\d{2}(?:\.\d+)?$/.test(token)) {
        return token;
      }
      if (/^0x[0-9A-Fa-f](?:_?[0-9A-Fa-f])*$/.test(token)) return Number(token.replace(/_/g, ''));
      if (/^0o[0-7](?:_?[0-7])*$/.test(token)) return Number(token.replace(/_/g, ''));
      if (/^0b[01](?:_?[01])*$/.test(token)) return Number(token.replace(/_/g, ''));
      const cleanNum = token.replace(/_/g, '');
      if (/^[+-]?(?:0|[1-9](?:_?[0-9])*)$/.test(token) ||
          /^[+-]?(?:0|[1-9](?:_?[0-9])*)\.[0-9](?:_?[0-9])*(?:[eE][+-]?[0-9](?:_?[0-9])*)?$/.test(token) ||
          /^[+-]?(?:0|[1-9](?:_?[0-9])*)[eE][+-]?[0-9](?:_?[0-9])*$/.test(token)) {
        return Number(cleanNum);
      }
      dttTomlError(p, `invalid TOML value '${token}'`, start);
      return null;
    };
    const dttTomlFinishLine = (p) => {
      dttTomlSkipSpaces(p);
      dttTomlSkipComment(p);
      if (p.i >= p.s.length) return;
      if (p.s[p.i] === '\r') { p.i += 1; if (p.s[p.i] === '\n') p.i += 1; return; }
      if (p.s[p.i] === '\n') { p.i += 1; return; }
      dttTomlError(p, 'expected newline after TOML value');
    };
    const dttTomlAssign = (p, target, keys, value) => {
      let current = target;
      for (let k = 0; k < keys.length - 1; k++) {
        const part = keys[k];
        if (!dttHasOwn(current, part)) dttSetOwn(current, part, {});
        else if (Array.isArray(current[part])) {
          const arr = current[part];
          if (arr.length === 0 || typeof arr[arr.length - 1] !== 'object' || arr[arr.length - 1] === null) {
            dttTomlError(p, `cannot redefine TOML key '${part}'`);
          }
          current = arr[arr.length - 1];
          continue;
        } else if (typeof current[part] !== 'object' || current[part] === null) {
          dttTomlError(p, `not a table: '${part}'`);
        }
        current = current[part];
      }
      const leaf = keys[keys.length - 1];
      if (dttHasOwn(current, leaf)) dttTomlError(p, `duplicate TOML key '${leaf}'`);
      dttSetOwn(current, leaf, value);
    };
    const dttParseToml = (text) => {
      const p = { s: String(text), i: 0 };
      const root = {};
      let current = root;
      const explicitTables = new WeakSet();
      explicitTables.add(root);
      while (true) {
        dttTomlSkipAll(p);
        if (p.i >= p.s.length) break;
        if (p.s[p.i] === '[') {
          const headerStart = p.i;
          dttTomlConsume(p);
          const isArray = p.s[p.i] === '[';
          if (isArray) dttTomlConsume(p);
          const keys = dttTomlKey(p);
          dttTomlSkipSpaces(p);
          if (p.s[p.i] !== ']') dttTomlError(p, "expected ']' closing TOML table header");
          dttTomlConsume(p);
          if (isArray) {
            if (p.s[p.i] !== ']') dttTomlError(p, "expected ']]' closing TOML array-of-tables header");
            dttTomlConsume(p);
          }
          dttTomlFinishLine(p);
          let obj = root;
          for (let k = 0; k < keys.length; k++) {
            const part = keys[k];
            const last = k === keys.length - 1;
            if (last) {
              if (isArray) {
                if (!dttHasOwn(obj, part)) dttSetOwn(obj, part, []);
                if (!Array.isArray(obj[part])) dttTomlError(p, `cannot redefine TOML table '${part}' as an array of tables`, headerStart);
                const elem = {};
                explicitTables.add(elem);
                obj[part].push(elem);
                obj = elem;
              } else {
                if (!dttHasOwn(obj, part)) {
                  const next = {};
                  explicitTables.add(next);
                  dttSetOwn(obj, part, next);
                  obj = next;
                } else if (Array.isArray(obj[part])) {
                  dttTomlError(p, `cannot define TOML table '${part}' over an array of tables`, headerStart);
                } else if (typeof obj[part] !== 'object' || obj[part] === null) {
                  dttTomlError(p, `cannot redefine TOML key '${part}' as a table`, headerStart);
                } else {
                  if (explicitTables.has(obj[part])) {
                    dttTomlError(p, `duplicate TOML table '${part}'`, headerStart);
                  }
                  explicitTables.add(obj[part]);
                  obj = obj[part];
                }
              }
            } else {
              if (!dttHasOwn(obj, part)) dttSetOwn(obj, part, {});
              if (Array.isArray(obj[part])) {
                if (obj[part].length === 0) dttTomlError(p, `empty array of tables '${part}'`, headerStart);
                const elem = obj[part][obj[part].length - 1];
                if (typeof elem !== 'object' || elem === null) dttTomlError(p, `invalid array of tables '${part}'`, headerStart);
                obj = elem;
              } else if (typeof obj[part] === 'object' && obj[part] !== null) {
                obj = obj[part];
              } else {
                dttTomlError(p, `not a table: '${part}'`, headerStart);
              }
            }
          }
          current = obj;
        } else {
          const keys = dttTomlKey(p);
          dttTomlSkipSpaces(p);
          if (p.s[p.i] !== '=') dttTomlError(p, "expected '=' after TOML key");
          dttTomlConsume(p);
          const value = dttTomlValue(p);
          dttTomlAssign(p, current, keys, value);
          dttTomlFinishLine(p);
        }
      }
      return root;
    };
    const dttRenderToml = () => {
      try {
        const doc = dttParseToml(dttTomlEl.value);
        const keys = Object.keys(doc).length;
        dttTomlStatusEl.innerHTML = `<span class="at-jr-ok">ok</span> · parsed ${keys} root key(s) to JsonValue`;
        const preview = JSON.stringify(doc, null, 2);
        dttTomlOutEl.textContent = preview.length > 6000 ? `${preview.slice(0, 6000)}\n…` : preview;
      } catch (err) {
        dttTomlStatusEl.innerHTML = `<span class="at-jr-bad">TOML error</span> · ${esc(err.message)}`;
        dttTomlOutEl.textContent = '';
      }
      dttUpdateSnip();
    };

    /* ---------- Mustache-style template parser + renderer ---------- */
    const dttTplFail = (message) => {
      const error = new Error(message);
      error.template = true;
      throw error;
    };
    const dttParseTemplate = (source) => {
      const src = String(source);
      let pos = 0;
      const parseNodes = (stopName) => {
        const nodes = [];
        while (true) {
          const open = src.indexOf('{{', pos);
          if (open < 0) {
            if (pos < src.length) nodes.push({ type: 'text', text: src.slice(pos) });
            pos = src.length;
            return { nodes, closed: false };
          }
          if (open > pos) nodes.push({ type: 'text', text: src.slice(pos, open) });
          const triple = src.startsWith('{{{', open);
          const closeLen = triple ? 3 : 2;
          const close = triple ? src.indexOf('}}}', open + 3) : src.indexOf('}}', open + 2);
          if (close < 0) dttTplFail(`unclosed template tag at byte ${open}`);
          const rawTag = src.slice(open + closeLen, close);
          const tag = rawTag.trim();
          pos = close + closeLen;
          if (tag.length === 0) dttTplFail(`empty template tag at byte ${open}`);
          if (triple) { nodes.push({ type: 'var', path: tag, raw: true }); continue; }
          const first = tag[0];
          if (first === '!') continue;
          if (first === '#' || first === '^') {
            const name = tag.slice(1).trim();
            if (name.length === 0) dttTplFail(`empty template tag at byte ${open}`);
            const child = parseNodes(name);
            if (!child.closed) dttTplFail(`unclosed template section "${name}" at byte ${open}`);
            nodes.push({ type: 'section', path: name, inverted: first === '^', children: child.nodes });
            continue;
          }
          if (first === '/') {
            const name = tag.slice(1).trim();
            if (name.length === 0) dttTplFail(`empty template tag at byte ${open}`);
            if (stopName !== null && name === stopName) return { nodes, closed: true };
            dttTplFail(`unexpected closing template section "${name}" at byte ${open}`);
          }
          if (first === '&') {
            const name = tag.slice(1).trim();
            if (name.length === 0) dttTplFail(`empty template tag at byte ${open}`);
            nodes.push({ type: 'var', path: name, raw: true });
            continue;
          }
          if (first === '>') {
            const name = tag.slice(1).trim();
            if (name.length === 0) dttTplFail(`empty template tag at byte ${open}`);
            nodes.push({ type: 'partial', name });
            continue;
          }
          nodes.push({ type: 'var', path: tag, raw: false });
        }
      };
      return parseNodes(null).nodes;
    };
    const dttStepValue = (current, token) => {
      if (token.length === 0) return undefined;
      if (Array.isArray(current)) {
        if (!/^\d+$/.test(token)) return undefined;
        const index = Number(token);
        if (!Number.isSafeInteger(index) || index < 0 || index >= current.length) return undefined;
        return current[index];
      }
      if (typeof current === 'object' && current !== null && dttHasOwn(current, token)) {
        return current[token];
      }
      return undefined;
    };
    const dttLookup = (stack, path) => {
      if (path.length === 0) return undefined;
      if (path === '.') return stack[stack.length - 1];
      const parts = path.split('.');
      if (parts.length === 0 || parts[0].length === 0) return undefined;
      let found = false;
      let value;
      for (let i = stack.length - 1; i >= 0; i--) {
        const candidate = dttStepValue(stack[i], parts[0]);
        if (candidate !== undefined) { found = true; value = candidate; break; }
      }
      if (!found) return undefined;
      for (let i = 1; i < parts.length; i++) {
        if (parts[i].length === 0) return undefined;
        const next = dttStepValue(value, parts[i]);
        if (next === undefined) return undefined;
        value = next;
      }
      return value;
    };
    const dttTruthy = (value) => {
      if (value === undefined || value === null) return false;
      if (typeof value === 'boolean') return value;
      if (typeof value === 'string') return value.length > 0;
      if (Array.isArray(value)) return value.length > 0;
      return true;
    };
    const dttStringify = (value) => {
      if (value === null || value === undefined) return '';
      if (typeof value === 'string') return value;
      if (typeof value === 'boolean') return value ? 'true' : 'false';
      if (typeof value === 'number') return Number.isNaN(value) ? 'nan' : String(value);
      if (typeof value === 'object') return JSON.stringify(value);
      return String(value);
    };
    const dttEscapeHtml = (text) => String(text).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[ch]));
    const dttRenderNodes = (nodes, stack, partials, depth) => {
      if (depth > 64) dttTplFail('template nesting or partial recursion limit exceeded');
      let out = '';
      for (const node of nodes) {
        if (node.type === 'text') {
          out += node.text;
        } else if (node.type === 'var') {
          const value = dttLookup(stack, node.path);
          if (value !== undefined) {
            const text = dttStringify(value);
            out += node.raw ? text : dttEscapeHtml(text);
          }
        } else if (node.type === 'section') {
          const value = dttLookup(stack, node.path);
          const truthy = dttTruthy(value);
          if (node.inverted) {
            if (!truthy) out += dttRenderNodes(node.children, stack, partials, depth + 1);
          } else if (truthy) {
            if (Array.isArray(value)) {
              for (const item of value) {
                out += dttRenderNodes(node.children, stack.concat([item]), partials, depth + 1);
              }
            } else if (Array.isArray(node.children) && typeof value === 'object' && value !== null) {
              out += dttRenderNodes(node.children, stack.concat([value]), partials, depth + 1);
            } else if (typeof value === 'boolean') {
              out += dttRenderNodes(node.children, stack, partials, depth + 1);
            } else if (typeof value === 'string') {
              if (value.length > 0) out += dttRenderNodes(node.children, stack.concat([value]), partials, depth + 1);
            } else {
              out += dttRenderNodes(node.children, stack.concat([value]), partials, depth + 1);
            }
          }
        } else if (node.type === 'partial') {
          if (depth >= 48) dttTplFail('template nesting or partial recursion limit exceeded');
          if (!dttHasOwn(partials, node.name)) {
            dttTplFail(`unknown template partial "${node.name}"`);
          }
          const source = partials[node.name];
          if (typeof source !== 'string') {
            dttTplFail(`template partial "${node.name}" must be a string`);
          }
          const subNodes = dttParseTemplate(source);
          out += dttRenderNodes(subNodes, stack, partials, depth + 1);
        }
      }
      return out;
    };
    const dttRenderTemplate = (source, context, partials) => {
      const nodes = dttParseTemplate(source);
      const out = dttRenderNodes(nodes, [context], partials, 0);
      return { out, nodes: nodes.length };
    };
    const dttRenderTpl = () => {
      try {
        const context = dttCtxEl.value.trim().length === 0 ? {} : JSON.parse(dttCtxEl.value);
        const partials = dttPartialsEl.value.trim().length === 0 ? {} : JSON.parse(dttPartialsEl.value);
        if (typeof partials !== 'object' || partials === null || Array.isArray(partials)) {
          const e = new Error('partials JSON must be an object'); e.template = true; throw e;
        }
        const rendered = dttRenderTemplate(dttTplEl.value, context, partials);
        dttTplStatusEl.innerHTML = `<span class="at-jr-ok">ok</span> · ${rendered.out.length} byte(s) · ${rendered.nodes} top-level node(s) · HTML escaped`;
        dttTplOutEl.textContent = rendered.out;
      } catch (err) {
        const label = err && err.template ? 'template error' : err instanceof SyntaxError ? 'JSON error' : 'render error';
        dttTplStatusEl.innerHTML = `<span class="at-jr-bad">${label}</span> · ${esc(err.message)}`;
        dttTplOutEl.textContent = '';
      }
      dttUpdateSnip();
    };

    const dttUpdateSnip = () => {
      if (!dttSnipEl) return;
      const csvMsg = dttCsvEl.value.length > 0 ? `${dttCsvEl.value.split(/\r\n|\r|\n/).length} line(s)` : 'sample';
      const tomlMsg = dttTomlEl.value.length > 0 ? `${dttTomlEl.value.split(/\r\n|\r|\n/).length} line(s)` : 'sample';
      dttSnipEl.textContent = `let table = parse_csv_table(csv) // ${csvMsg}\nlet config = parse_toml(toml) // ${tomlMsg}\nlet html = render_template(template, context) // escaped + sections + partials`;
    };

    const dttSamples = [
      {
        csv: `id,name,role,note
1,Ada,admin,"R&D, ""lead"""
2,Grace,editor,"line1
line2"
3,Linus,kernel,plain
4,Élodie,design,"unicode 漢字"
5,Ken,ops,"quoted, comma"
`,
        toml: `title = "MyBlood service" # trailing comment
port = 8443
enabled = true
ratio = 0.75
tags = ["ui", "core", "gpu",]

[server]
host = "0.0.0.0"
limits = { max_conn = 1024, timeout = 30.5 }

[[routes]]
path = "/api"
method = "GET"

[[routes]]
path = "/health"
method = "GET"

[server.tls]
mode = "strict"
`,
        tpl: `<h1>{{title}}</h1>{{#user}}{{#admin}}<em>{{name}}</em>{{/admin}}{{/user}}<ul>{{#items}}<li>{{name}} x{{qty}} @ {{price}}</li>{{/items}}</ul>{{^notes}}<p>No notes</p>{{/notes}}<p>Total: {{total}}</p>`,
        ctx: `{"title":"MyBlood <UI>","user":{"name":"Ada","admin":true},"items":[{"name":"Button","qty":2,"price":4.5},{"name":"Dock","qty":1,"price":12}],"total":21,"notes":null}`,
        partials: `{}`,
      },
      {
        csv: `sku,title,price,in_stock
A-100,"Widget, large",19.99,true
B-200,"Gadget ""Pro""",49.5,false
C-300,Plain,4.25,true
`,
        toml: `name = 'literal\\path'
"quoted key" = "C:\\\\Users\\\\ada"
dotted.key = "value"
floats = [1e3, -2.5E-2, 3.141_5]
inline = { x = 1, y = 2, meta = { tag = "p" } }
release = 1979-05-27T07:32:00Z
day = 1979-05-27
clock = 07:32:00

[owner]
name = "Ada"

[database]
ports = [8000, 8001]

[[products]]
name = "Hammer"
sku = 738594937

[[products]]
name = "Nail"
sku = 284758393
color = "gray"
`,
        tpl: `<p>{{name}} — {{bio}}</p>{{#tags}}<span>{{.}}</span>{{/tags}}<div>{{{rawHtml}}}</div>{{! hidden comment }}`,
        ctx: `{"name":"Ada & Grace","bio":"<script>alert('x')</script>","tags":["ui","core","compiler"],"rawHtml":"<b>trusted</b>"}`,
        partials: `{}`,
      },
      {
        csv: `id,"display name",meta
1,Ada,lead
2,"Grace Hopper","compiler, navy"
3,"Linus
Torvalds",kernel
`,
        toml: `banner = """
Hello
  world"""
raw = '''
raw \\n stays
two'''
hex = 0xDEAD_beef
oct = 0o755
bin = 0b1010_0101
neg = -42
inf_val = inf

[a]
x = 1

[a.b]
y = 2

[[items]]
id = 1

[[items]]
id = 2
`,
        tpl: `<ul>{{#items}}{{> row}}{{/items}}</ul>{{^items}}<p>Empty</p>{{/items}}`,
        ctx: `{"items":[{"sku":"A1","tags":["ui","core"]},{"sku":"B2","tags":[]}]}`,
        partials: `{"row":"<li>{{sku}}{{#tags}}({{.}}){{/tags}}</li>"}`,
      },
    ];
    let dttSampleIdx = 0;
    const dttLoadSample = (idx) => {
      const sample = dttSamples[idx % dttSamples.length];
      dttCsvEl.value = sample.csv;
      dttTomlEl.value = sample.toml;
      dttTplEl.value = sample.tpl;
      dttCtxEl.value = sample.ctx;
      dttPartialsEl.value = sample.partials;
    };
    const dttRenderAll = () => {
      dttRenderCsv();
      dttRenderToml();
      dttRenderTpl();
    };
    $('#dtt-example')?.addEventListener('click', () => {
      dttLoadSample(dttSampleIdx);
      dttSampleIdx = (dttSampleIdx + 1) % dttSamples.length;
      dttRenderAll();
    });
    dttCsvEl.addEventListener('input', dttRenderCsv);
    dttTomlEl.addEventListener('input', dttRenderToml);
    [dttTplEl, dttCtxEl, dttPartialsEl].forEach((el) => el.addEventListener('input', dttRenderTpl));
    dttLoadSample(0);
    dttSampleIdx = 1;
    dttRenderAll();
  }
})();
