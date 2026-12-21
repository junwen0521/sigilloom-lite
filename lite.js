// SigilLoom Lite v1.0.0 — Free browser edition UI (client-side only, zero external dependencies)
// Copyright (c) 2026 Zhang Jun Wen
(function () {
  'use strict';
  const E = window.SigilLoom;
  const PRO_URL = 'https://wuyoung.gumroad.com/';
  const SIZE = 256;                          // Lite renders and exports at 256x256 (resolution index 0)
  const FREE_STYLE = [0, 1, 4, 5, 12, 13];   // Arcane Star, Solar Sanctum, Frost Crystal, Flame Vortex, Alchemy Circle, Gravity Well
  const FREE_PAL = [0, 1, 2, 3];             // Arcane Violet, Solar Gold, Frost Cyan, Hellfire Crimson
  const FREE_PRESETS = [0, 2, 8, 10, 20, 21].map((idx) => ({ idx, name: E.PRESETS[idx][0], cfg: E.presetConfig(idx) }));
  const LOCK_TEXT = {
    colors: 'Custom primary, secondary and glow colors are part of the SigilLoom Full Version.',
    hd: '512×512 and 1024×1024 HD resolutions are part of the SigilLoom Full Version.',
    layers: 'The 6-layer PNG stack (layer_0_halo … layer_5_core) and layer config JSON export are part of the SigilLoom Full Version.',
    mask: 'The grayscale alpha mask PNG export (for tinting, dissolve shaders and decal blending) is part of the SigilLoom Full Version.',
    flipbook: 'Rotating flipbook sprite sheets (8-frame 8×1 and 16-frame 4×4) are part of the SigilLoom Full Version. Flipbook loops are near-seamless; real-time SigilLoomAuraRig layer rotation is perfectly seamless.',
    preset: 'Deterministic .sigilloom.json preset export (shared 1:1 with the Unity Editor plugin) is part of the SigilLoom Full Version.',
    unity: 'The Unity 2022.3 LTS+ / Unity 6 Editor plugin (Tools > SigilLoom) with the pixel-identical C# engine, automatic flipbook slicing and 1-Click Build Rotating Aura Prefab (SigilLoomAuraRig) is part of the SigilLoom Full Version.',
    style: 'This spell / faction style is part of the SigilLoom Full Version (16 styles).',
    palette: 'This VFX palette is part of the SigilLoom Full Version (12 palettes).',
    presetLocked: 'The other 18 built-in presets are part of the SigilLoom Full Version (24 presets).'
  };

  const $ = (id) => document.getElementById(id);
  const state = { cfg: null, name: '', bg: 'dark', playing: true, pulse: true, tAnim: 0, lastTs: 0, layers: null, comp: null, layerCanvas: [], renders: 0 };

  function liteCfg(src) {
    const c = E.sanitize(Object.assign({}, src, { res: 0 }));
    if (FREE_STYLE.indexOf(c.style) < 0) c.style = FREE_STYLE[0];
    if (FREE_PAL.indexOf(c.palette) < 0) {
      c.palette = FREE_PAL[0];
      const pc = E.PALETTE_COLORS[c.palette];
      c.primary = pc[0]; c.secondary = pc[1]; c.glowTint = pc[2];
    }
    c.res = 0;
    return c;
  }
  state.cfg = liteCfg(FREE_PRESETS[0].cfg);
  state.name = FREE_PRESETS[0].name;

  function setStatus(m) { $('status').textContent = m; }

  function bufCanvas(cv) {
    const oc = document.createElement('canvas');
    oc.width = cv.w; oc.height = cv.h;
    oc.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(cv.d), cv.w, cv.h), 0, 0);
    return oc;
  }

  function regenerate() {
    const t = performance.now();
    state.cfg = liteCfg(state.cfg);
    state.layers = E.renderLayers(state.cfg);
    state.comp = E.compositeFromLayers(state.layers, state.cfg);
    state.layerCanvas = state.layers.map(bufCanvas);
    state.renders++;
    state.renderMs = Math.round(performance.now() - t);
    syncUi();
    drawFrame();
  }

  function drawBackdrop(g, w, h) {
    if (state.bg === 'light') { g.fillStyle = '#e8e6df'; g.fillRect(0, 0, w, h); }
    else if (state.bg === 'black') { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); }
    else if (state.bg === 'checker') {
      const s = 16;
      for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) { g.fillStyle = ((x / s + y / s) % 2) ? '#3a3d4a' : '#2a2c36'; g.fillRect(x, y, s, s); }
    } else { g.fillStyle = '#0d0b14'; g.fillRect(0, 0, w, h); }
  }

  // Live preview: each layer is rotated in real time by its rotation speed (deg/s, positive = clockwise),
  // exactly like the SigilLoomAuraRig real-time rotation.
  function drawFrame() {
    if (!state.layers) return;
    const pv = $('preview'), g = pv.getContext('2d');
    const W = pv.width, H = pv.height;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    drawBackdrop(g, W, H);
    const cfg = state.cfg;
    const breathe = state.pulse ? 1 + 0.025 * Math.sin(state.tAnim * 2.2) : 1;
    const alphaPulse = state.pulse ? 0.9 + 0.1 * Math.sin(state.tAnim * 2.2) : 1;
    g.globalCompositeOperation = state.bg === 'black' ? 'lighter' : 'source-over';
    for (let i = 0; i < 6; i++) {
      if (!cfg.visible[i]) continue;
      const ang = cfg.rot[i] * state.tAnim * Math.PI / 180;
      const sc = (i === 0 ? 1 + (breathe - 1) * 1.5 : breathe);
      g.save();
      g.translate(W / 2, H / 2);
      g.rotate(ang);
      g.scale(sc, sc);
      g.globalAlpha = i === 0 ? alphaPulse : 1;
      g.imageSmoothingEnabled = true;
      g.drawImage(state.layerCanvas[i], -W / 2, -H / 2, W, H);
      g.restore();
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  }

  function frame(ts) {
    if (!state.lastTs) state.lastTs = ts;
    const dt = Math.min(0.1, (ts - state.lastTs) / 1000); state.lastTs = ts;
    if (state.playing) state.tAnim += dt;
    drawFrame();
    requestAnimationFrame(frame);
  }

  function syncUi() {
    const c = state.cfg;
    document.querySelectorAll('#styleGrid [data-style]').forEach((b) => b.classList.toggle('active', Number(b.dataset.style) === c.style && !b.classList.contains('locked')));
    document.querySelectorAll('#presetButtons [data-preset]').forEach((b) => b.classList.toggle('active', b.dataset.preset === state.name));
    document.querySelectorAll('#paletteButtons [data-pal]').forEach((b) => b.classList.toggle('active', Number(b.dataset.pal) === c.palette && !b.classList.contains('locked')));
    $('seedInput').value = String(c.seed);
    [['foldsRange', 'foldsV', c.folds], ['thickRange', 'thickV', c.thickness], ['densityRange', 'densityV', c.density], ['glowRange', 'glowV', c.glow]].forEach((t) => {
      $(t[0]).value = String(t[2]); $(t[1]).textContent = String(t[2]);
    });
    for (let i = 0; i < 6; i++) {
      $('vis' + i).checked = !!c.visible[i];
      $('dir' + i).textContent = c.rot[i] < 0 ? 'CCW' : (c.rot[i] > 0 ? 'CW' : 'still');
      $('rot' + i).textContent = String(c.rot[i]);
    }
    $('btnPlay').textContent = state.playing ? '⏸ Pause Rotation' : '▶ Play Rotation';
    $('frameInfo').textContent = (state.playing ? 'Live rotating preview' : 'Paused preview') + ' · 256×256 · ' + E.STYLES[c.style] + ' · ' + c.folds + ' folds · rendered in ' + state.renderMs + ' ms · t = ' + state.tAnim.toFixed(2) + ' s';
    const kv = $('sigilKv');
    kv.textContent = '';
    [['Name', state.name], ['Style', E.STYLES[c.style]], ['Palette', E.PALETTES[c.palette]], ['Folds', String(c.folds)], ['Thickness', String(c.thickness)], ['Density', String(c.density)], ['Glow', String(c.glow)], ['Resolution', '256×256'], ['Seed', String(c.seed)]].forEach((pair) => {
      const a = document.createElement('span'); a.textContent = pair[0];
      const b = document.createElement('span'); b.textContent = pair[1];
      kv.appendChild(a); kv.appendChild(b);
    });
  }

  function thumbCanvas(styleIdx) {
    const base = Object.assign({}, state.cfg, { style: styleIdx, folds: E.STYLE_DEFS[styleIdx][0], res: 0 });
    if (FREE_STYLE.indexOf(styleIdx) < 0 && FREE_PAL.indexOf(base.palette) < 0) base.palette = FREE_PAL[0];
    const comp = E.renderComposite(E.sanitize(base));
    const c = document.createElement('canvas');
    c.width = 52; c.height = 52;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(bufCanvas(comp), 0, 0, 52, 52);
    return c;
  }

  function buildLayerTable() {
    const lt = $('layerTable');
    for (let i = 0; i < 6; i++) {
      const tr = document.createElement('tr');
      const td0 = document.createElement('td');
      const cb = document.createElement('input'); cb.type = 'checkbox'; cb.id = 'vis' + i; cb.checked = true;
      cb.setAttribute('aria-label', 'Show layer ' + i);
      cb.addEventListener('change', () => { state.cfg.visible[i] = cb.checked; regenerate(); });
      td0.appendChild(cb);
      const td1 = document.createElement('td'); td1.textContent = 'L' + i + ' ' + E.LAYER_NAMES[i];
      const td2 = document.createElement('td'); td2.id = 'rot' + i;
      const td3 = document.createElement('td'); td3.id = 'dir' + i; td3.className = 'small';
      tr.appendChild(td0); tr.appendChild(td1); tr.appendChild(td2); tr.appendChild(td3);
      lt.appendChild(tr);
    }
  }

  function buildLists() {
    const ag = $('styleGrid');
    const jobs = [];
    E.STYLES.forEach((name, i) => {
      const b = document.createElement('button');
      const free = FREE_STYLE.indexOf(i) >= 0;
      b.dataset.style = String(i);
      b.title = free ? name : name + ' (Full Version)';
      const ph = document.createElement('canvas'); ph.width = 52; ph.height = 52; b.appendChild(ph);
      const s = document.createElement('span'); s.textContent = name; b.appendChild(s);
      if (free) {
        b.addEventListener('click', () => {
          state.cfg.style = i;
          state.cfg.folds = E.STYLE_DEFS[i][0];
          state.name = name;
          regenerate();
        });
      } else {
        b.className = 'locked'; b.dataset.lock = 'style';
        const l = document.createElement('span'); l.className = 'lk'; l.textContent = '🔒'; b.appendChild(l);
      }
      ag.appendChild(b);
      jobs.push(() => b.replaceChild(thumbCanvas(i), ph));
    });
    // Thumbnails are rendered one per frame so the live preview starts immediately.
    const runJob = () => { const j = jobs.shift(); if (j) { j(); setTimeout(runJob, 0); } else state.thumbsDone = true; };
    setTimeout(runJob, 0);

    const pb = $('presetButtons');
    FREE_PRESETS.forEach((pr) => {
      const b = document.createElement('button');
      const sw = document.createElement('span'); sw.className = 'sw'; sw.style.background = E.PALETTE_COLORS[pr.cfg.palette][0];
      b.appendChild(sw);
      const t = document.createElement('span'); t.textContent = pr.name; b.appendChild(t);
      b.dataset.preset = pr.name;
      b.addEventListener('click', () => {
        state.cfg = liteCfg(pr.cfg);
        state.name = pr.name;
        regenerate();
      });
      pb.appendChild(b);
    });
    const more = document.createElement('button');
    more.className = 'locked'; more.dataset.lock = 'presetLocked';
    more.innerHTML = '<span>+18 more presets</span> <span class="lock">🔒 PRO</span>';
    pb.appendChild(more);

    const pl = $('paletteButtons');
    E.PALETTES.forEach((name, i) => {
      const b = document.createElement('button');
      b.dataset.pal = String(i);
      const sw = document.createElement('span');
      sw.className = 'sw';
      sw.style.background = E.PALETTE_COLORS[i][0];
      b.appendChild(sw);
      const t = document.createElement('span');
      t.textContent = name;
      b.appendChild(t);
      if (FREE_PAL.indexOf(i) >= 0) {
        b.addEventListener('click', () => {
          state.cfg.palette = i;
          const pc = E.PALETTE_COLORS[i];
          state.cfg.primary = pc[0]; state.cfg.secondary = pc[1]; state.cfg.glowTint = pc[2];
          regenerate();
        });
      } else {
        b.className = 'locked'; b.dataset.lock = 'palette';
        const l = document.createElement('span'); l.className = 'lock'; l.textContent = '🔒'; b.appendChild(l);
      }
      pl.appendChild(b);
    });
  }

  function openModal(key) {
    $('modalText').textContent = LOCK_TEXT[key] || 'This feature is part of the SigilLoom Full Version.';
    $('modal').hidden = false;
  }
  function closeModal() { $('modal').hidden = true; }

  function slider(rangeId, key) {
    $(rangeId).addEventListener('input', (e) => {
      state.cfg[key] = Number(e.target.value);
      regenerate();
    });
  }

  function wire() {
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-lock]');
      if (b && b.classList.contains('locked')) { e.preventDefault(); openModal(b.dataset.lock); }
    });
    $('modalClose').addEventListener('click', closeModal);
    $('modal').addEventListener('click', (e) => { if (e.target === $('modal')) closeModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
    $('btnPlay').addEventListener('click', () => { state.playing = !state.playing; syncUi(); });
    $('chkPulse').addEventListener('change', (e) => { state.pulse = e.target.checked; });
    document.querySelectorAll('#bgSeg [data-bg]').forEach((b) => b.addEventListener('click', () => {
      state.bg = b.dataset.bg;
      document.querySelectorAll('#bgSeg [data-bg]').forEach((x) => x.classList.toggle('active', x === b));
      $('previewWrap').className = 'canvasWrap bg-' + state.bg;
      drawFrame();
    }));
    slider('foldsRange', 'folds');
    slider('thickRange', 'thickness');
    slider('densityRange', 'density');
    slider('glowRange', 'glow');
    $('seedInput').addEventListener('change', (e) => {
      const v = parseInt(e.target.value, 10);
      state.cfg.seed = isNaN(v) ? 1001 : (v & 0x7fffffff);
      regenerate();
    });
    $('btnRandom').addEventListener('click', () => {
      state.cfg.seed = (Math.floor(Math.random() * 2147483646) + 1) | 0;
      regenerate();
      setStatus('New seed ' + state.cfg.seed);
    });
    $('btnExportPng').addEventListener('click', () => {
      const comp = E.renderComposite(liteCfg(state.cfg));
      // Encode with the engine's own PNG encoder (lossless, pixel-identical to the Unity C# output).
      const blob = new Blob([E.encodePNG(comp)], { type: 'image/png' });
      {
        const a = document.createElement('a');
        const url = URL.createObjectURL(blob);
        a.href = url;
        a.download = ('SigilLoom_' + state.name + '_' + state.cfg.seed + '_256.png').replace(/[^A-Za-z0-9_.]+/g, '_');
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        setStatus('Exported ' + a.download + ' (256×256)');
      }
    });
  }

  buildLayerTable();
  buildLists();
  wire();
  regenerate();
  requestAnimationFrame(frame);
  window.__sigilLoomLite = { state, PRO_URL, FREE_STYLE, FREE_PAL, FREE_PRESETS, liteCfg };
})();
