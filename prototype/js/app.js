// EkisCartoon prototype viewer — assembles sheets, environment and the
// 15-second scene player on top of the engine.

import {
  buildMira, buildMiraHead, POSES, MIRA_META, MIRA_COLORS,
  walkPose, idleBreath,
} from './characters/mira.js';
import { buildBolt, BOLT_META, BOLT_COLORS, boltHover } from './characters/bolt.js';
import { mountRig } from './characters/rig.js';
import { buildBedroom, ENV_DEFS, LAYER_DEPTHS, ENV_META } from './environments/bedroom.js';
import { applyCamera, sampleCamera, shotAt } from './engine/camera.js';
import { buildScene, SHOTS, FPS, DURATION } from './storyboard/scene15.js';
import { cubicOut } from './engine/easing.js';

// ============================================================ helpers

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function cardHTML(cls, label, sub, inner, viewBox) {
  return `
    <div class="card ${cls}">
      <div class="card-stage"><svg viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg">${inner}</svg></div>
      <div class="card-label"><span>${label}</span><span class="sub">${sub}</span></div>
    </div>`;
}

const GROUND_SHADOW = '<ellipse cx="0" cy="7" rx="48" ry="10" fill="#000000" opacity="0.3"/>';

// ============================================================ tabs

function initTabs() {
  $$('.tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      $$('.tab').forEach((b) => b.classList.remove('active'));
      $$('.tab-panel').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      $(`#tab-${btn.dataset.tab}`).classList.add('active');
    });
  });
}

// ============================================================ character sheet

function buildCharacterSheet() {
  // -- turnaround ------------------------------------------------------
  const views = [
    ['front', 'Front', 'neutral'],
    ['3q', 'Three-quarter', 'neutral'],
    ['side', 'Side', 'neutral'],
  ];
  $('#turnaround').innerHTML = views
    .map(([view, label, expr]) =>
      cardHTML('turnaround', label, 'Mira',
        GROUND_SHADOW + buildMira({ view, expression: expr }),
        '-80 -234 160 256')
    )
    .join('');

  // -- expressions ----------------------------------------------------
  $('#expressions').innerHTML = MIRA_META.expressions
    .map((expr) =>
      cardHTML('expr', expr, 'Mira', buildMiraHead({ expression: expr }), '-58 -228 116 142')
    )
    .join('');

  // -- poses ----------------------------------------------------------
  $('#poses').innerHTML = MIRA_META.poses
    .map((pose) =>
      cardHTML('pose', pose, 'Mira', GROUND_SHADOW + buildMira({ expression: 'neutral' }),
        '-85 -236 170 262')
    )
    .join('');
  $$('#poses .card').forEach((el, i) => {
    const rig = mountRig($('.mira', el));
    rig.applyPose(POSES[MIRA_META.poses[i]]);
    rig.setExpression(i === 1 ? 'happy' : i === 4 ? 'neutral' : 'neutral');
  });

  // standing idle on the turnaround cards
  $$('#turnaround .card').forEach((el) => {
    const rig = mountRig($('.mira', el));
    rig.applyPose(POSES.idle);
  });

  // -- Bolt -----------------------------------------------------------
  $('#bolt-sheet').innerHTML = BOLT_META.expressions
    .map((expr) =>
      cardHTML('boltcard expr', expr, 'Bolt', buildBolt({ expression: expr }), '-100 -112 200 198')
    )
    .join('');

  // -- palette --------------------------------------------------------
  const swatches = [
    ['Hair', MIRA_COLORS.hair], ['Hair shade', MIRA_COLORS.hairDark],
    ['Iris', MIRA_COLORS.iris], ['Jacket', MIRA_COLORS.jacket],
    ['Shorts', MIRA_COLORS.shorts], ['Sneakers', MIRA_COLORS.shoe],
    ['Skin', MIRA_COLORS.skin], ['Star clip', MIRA_COLORS.clip],
    ['Bolt body', BOLT_COLORS.body], ['Bolt screen', BOLT_COLORS.screen],
    ['Bolt LED', BOLT_COLORS.eye], ['Outline', MIRA_COLORS.outline],
  ];
  $('#palette').innerHTML = swatches
    .map(([name, hex]) => `
      <div class="swatch">
        <div class="chip" style="background:${hex}"></div>
        <div class="name">${name}</div>
        <div class="hex">${hex.toUpperCase()}</div>
      </div>`)
    .join('');
}

// ============================================================ environment tab

const envState = { layers: [], chars: null };

function buildEnvironmentTab() {
  const env = buildBedroom();
  const stageHost = $('#env-stage');
  stageHost.innerHTML = `
    <svg class="stage" viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg">
      <defs>${ENV_DEFS}</defs>
      <g class="layer" data-layer="sky" data-depth="${LAYER_DEPTHS.sky}">${env.sky}</g>
      <g class="layer" data-layer="wall" data-depth="${LAYER_DEPTHS.wall}">${env.wall}</g>
      <g class="layer" data-layer="decor" data-depth="${LAYER_DEPTHS.decor}">${env.decor}</g>
      <g class="layer" data-layer="floor" data-depth="${LAYER_DEPTHS.floor}">${env.floor}</g>
      <g class="layer" data-layer="furniture" data-depth="${LAYER_DEPTHS.furniture}">${env.furniture}</g>
      <g class="layer" data-layer="chars" data-depth="${LAYER_DEPTHS.chars}">
        <g transform="translate(820 880) scale(1.9)">
          <g data-mira>${buildMira({ expression: 'happy' })}</g>
        </g>
        <g transform="translate(1180 440) scale(1.05)">
          <g data-bolt>${buildBolt({ expression: 'happy' })}</g>
        </g>
      </g>
      <g class="layer" data-layer="fg" data-depth="${LAYER_DEPTHS.fg}">${env.fg}</g>
      <rect width="1920" height="1080" fill="url(#vigGrad)" pointer-events="none"/>
    </svg>`;

  envState.layers = $$('.layer', stageHost).map((el) => ({ el, depth: parseFloat(el.dataset.depth) }));
  const miraRig = mountRig($('[data-mira] .mira', stageHost));
  miraRig.applyPose(POSES.idle);
  const boltRig = mountRig($('[data-bolt] .bolt', stageHost));
  boltRig.setExpression('happy');

  // layer toggles
  const layerNames = { sky: 'Sky (through window)', wall: 'Wall + window', decor: 'Wall decor', floor: 'Floor + rug', furniture: 'Furniture', chars: 'Cast (Mira + Bolt)', fg: 'Foreground + dust' };
  $('#env-layers').innerHTML = Object.entries(layerNames)
    .map(([key, label]) => `
      <label class="layer-item" data-for="${key}">
        <input type="checkbox" checked />
        <span>${label}</span>
        <span class="depth">${LAYER_DEPTHS[key].toFixed(2)}</span>
      </label>`)
    .join('');
  $$('#env-layers .layer-item').forEach((item) => {
    $('input', item).addEventListener('change', (e) => {
      const key = item.dataset.for;
      const layer = envState.layers.find((l) => l.el.dataset.layer === key);
      layer.el.style.display = e.target.checked ? '' : 'none';
      item.classList.toggle('off', !e.target.checked);
    });
  });

  // parallax pan (fixed zoom keeps every layer covering the frame)
  const applyEnvCam = () => {
    const pan = parseFloat($('#env-pan').value);
    applyCamera(envState.layers, { zoom: 1.15, focusX: 960, focusY: 540, panX: pan, panY: 0 });
  };
  $('#env-pan').addEventListener('input', applyEnvCam);
  $('#env-reset').addEventListener('click', () => { $('#env-pan').value = 0; applyEnvCam(); });
  applyEnvCam();
}

// ============================================================ scene tab

const scene = {
  tl: null,
  layers: [],
  miraRig: null,
  boltRig: null,
  fadeRect: null,
  motes: [],
  t: 0,
  playing: false,
  loop: true,
  lastTs: null,
  recording: false,
};

function buildSceneStage() {
  const env = buildBedroom();
  const host = $('#scene-stage');
  const hud = $('#hud');
  host.insertAdjacentHTML('afterbegin', `
    <svg class="stage" viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg">
      <defs>${ENV_DEFS}</defs>
      <g class="layer" data-layer="sky" data-depth="${LAYER_DEPTHS.sky}">${env.sky}</g>
      <g class="layer" data-layer="wall" data-depth="${LAYER_DEPTHS.wall}">${env.wall}</g>
      <g class="layer" data-layer="decor" data-depth="${LAYER_DEPTHS.decor}">${env.decor}</g>
      <g class="layer" data-layer="floor" data-depth="${LAYER_DEPTHS.floor}">${env.floor}</g>
      <g class="layer" data-layer="furniture" data-depth="${LAYER_DEPTHS.furniture}">${env.furniture}</g>
      <g class="layer" data-layer="chars" data-depth="${LAYER_DEPTHS.chars}">
        ${buildMira({ expression: 'neutral' })}
        ${buildBolt({ expression: 'neutral' })}
      </g>
      <g class="layer" data-layer="fg" data-depth="${LAYER_DEPTHS.fg}">${env.fg}</g>
      <rect width="1920" height="1080" fill="url(#vigGrad)" pointer-events="none"/>
      <rect id="fade-rect" width="1920" height="1080" fill="#0d0a14" opacity="0" pointer-events="none"/>
    </svg>`);
  host.insertBefore(hud, null); // keep HUD as the last child

  scene.layers = $$('.layer', host).map((el) => ({ el, depth: parseFloat(el.dataset.depth) }));
  scene.miraRig = mountRig($('.mira', host));
  scene.boltRig = mountRig($('.bolt', host));
  scene.fadeRect = $('#fade-rect', host);
  scene.motes = $$('.mote', host);
}

function buildShotUI() {
  $('#shot-markers').innerHTML = SHOTS.map((s) => `
    <div class="marker" data-shot="${s.id}" style="flex:${s.to - s.from}">
      ${s.id} · ${((s.to - s.from)).toFixed(1)}s
    </div>`).join('');

  $('#shot-list').innerHTML = SHOTS.map((s) => `
    <div class="shot-item" data-shot="${s.id}">
      <div class="shot-head">
        <div class="shot-id">${s.id}</div>
        <div class="shot-name">${s.name}</div>
        <div class="shot-time">${s.from.toFixed(1)}–${s.to.toFixed(1)}s</div>
      </div>
      <div class="shot-camera">${s.camera}</div>
      <div class="shot-action">${s.action}</div>
    </div>`).join('');

  const seekShot = (id) => {
    const s = SHOTS.find((x) => x.id === id);
    scene.t = s.from + 0.001;
    renderScene(scene.t);
    syncScrubber();
  };
  $$('#shot-markers .marker, #shot-list .shot-item').forEach((el) => {
    el.addEventListener('click', () => seekShot(el.dataset.shot));
  });
}

function fmtTime(t) {
  const mm = String(Math.floor(t / 60)).padStart(2, '0');
  const ss = String(Math.floor(t % 60)).padStart(2, '0');
  const cs = String(Math.floor((t % 1) * 100)).padStart(2, '0');
  return `${mm}:${ss}.${cs}`;
}

function syncScrubber() {
  $('#scrubber').value = scene.t;
  $('#timecode').innerHTML = `${fmtTime(scene.t)} <span class="muted">/ 00:15.00</span>`;
}

function setActiveShot(t) {
  const shot = shotAt(SHOTS, t);
  $('#hud-shot').textContent = `${shot.id} · ${shot.name}`;
  $$('#shot-markers .marker').forEach((m) => m.classList.toggle('active', m.dataset.shot === shot.id));
  $$('#shot-list .shot-item').forEach((m) => m.classList.toggle('active', m.dataset.shot === shot.id));
  return shot;
}

// ---------------------------------------------------------------- render

function renderScene(t) {
  const tl = scene.tl;

  // camera
  const cam = sampleCamera(tl, t);
  applyCamera(scene.layers, cam);

  // ---- Mira
  const poseName = tl.stateAt('miraPose', t);
  const expr = tl.stateAt('miraExpr', t);
  const walk = tl.actionAt('walk', t);
  const wave = tl.actionAt('wave', t);
  const pointPulse = tl.actionAt('pointPulse', t);
  const jump = tl.actionAt('jump', t);

  const pose = { ...POSES[poseName] };
  if (walk) Object.assign(pose, walkPose(t - walk.from, walk.freq));
  if (wave) {
    const w = (t - wave.from) * wave.freq * Math.PI * 2;
    pose.shoulderR = -95 + 5 * Math.sin(w);
    pose.elbowR = -55 + 20 * Math.sin(2 * w);
    pose.neck = 5 + 2.5 * Math.sin(w * 0.5);
    pose.lean = -1 + 1.2 * Math.sin(w * 0.5);
  }
  if (pointPulse) {
    const w = (t - pointPulse.from) * pointPulse.freq * Math.PI * 2;
    pose.shoulderR = -76 + 5 * Math.sin(w);
    pose.neck = -3 + 2 * Math.sin(w);
  }
  if (jump) {
    pose.hipR = -12; pose.kneeR = -16;
    pose.hipL = 12; pose.kneeL = 16;
    pose.shoulderR = -105; pose.shoulderL = 105;
    pose.elbowR = -50; pose.elbowL = 50;
    pose.neck = -5;
  }
  if (!walk && !wave && !pointPulse && !jump && poseName === 'idle') {
    Object.assign(pose, idleBreath(t));
  }

  scene.miraRig.applyPose(pose);
  scene.miraRig.setExpression(expr);
  const canBlink = expr !== 'happy' && expr !== 'shocked';
  scene.miraRig.setBlink(canBlink && t % 2.9 < 0.14);

  let sqX = 1, sqY = 1;
  const land = tl.actionAt('landSquash', t);
  if (land) {
    const u = (t - land.from) / (land.to - land.from);
    const k = Math.sin(Math.PI * Math.min(Math.max(u, 0), 1));
    sqX = 1 + 0.07 * k;
    sqY = 1 - 0.09 * k;
  }
  scene.miraRig.setRoot(tl.sample('miraX', t), tl.sample('miraY', t), MIRA_META.scale, { squashX: sqX, squashY: sqY });

  // ---- Bolt
  const bob = tl.actionAt('boltBob', t) ? boltHover(t) : { x: 0, y: 0, tilt: 0 };
  scene.boltRig.setRoot(
    tl.sample('boltX', t) + bob.x,
    tl.sample('boltY', t) + bob.y,
    BOLT_META.scale,
    { rotate: bob.tilt }
  );
  const spin = tl.actionAt('boltSpin', t);
  scene.boltRig.setJoint('spin', spin ? 360 * cubicOut((t - spin.from) / (spin.to - spin.from)) : 0);
  scene.boltRig.setExpression(tl.stateAt('boltExpr', t));

  // ---- global
  scene.fadeRect.setAttribute('opacity', tl.sample('fade', t).toFixed(3));

  // drifting dust motes
  scene.motes.forEach((m, i) => {
    const dx = 7 * Math.sin(t * 0.55 + i * 1.31);
    const dy = 11 * Math.sin(t * 0.37 + i * 2.17);
    m.setAttribute('transform', `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`);
  });

  // ---- HUD
  const shot = setActiveShot(t);
  $('#hud-camera').textContent = shot.camera;
  $('#hud-zoom').textContent = `zoom ${cam.zoom.toFixed(2)}×`;
  $('#hud-frame').textContent = `frame ${String(Math.min(Math.round(t * FPS), DURATION * FPS)).padStart(3, '0')} / ${DURATION * FPS}`;
}

// ---------------------------------------------------------------- player

function frameStep(dir) {
  const f = Math.round(scene.t * FPS) + dir;
  scene.t = Math.min(Math.max(f, 0), DURATION * FPS) / FPS;
  renderScene(scene.t);
  syncScrubber();
}

function setPlaying(on) {
  scene.playing = on;
  scene.lastTs = null;
  $('#btn-play').textContent = on ? '❚❚ Pause' : '▶ Play';
}

function playerLoop(ts) {
  if (scene.playing && !scene.recording) {
    if (scene.lastTs != null) {
      const dt = Math.min((ts - scene.lastTs) / 1000, 0.1);
      scene.t += dt;
      if (scene.t >= DURATION) {
        if (scene.loop) scene.t %= DURATION;
        else { scene.t = DURATION; setPlaying(false); }
      }
      renderScene(scene.t);
      syncScrubber();
    }
    scene.lastTs = ts;
  }
  requestAnimationFrame(playerLoop);
}

function initPlayer() {
  scene.tl = buildScene();
  buildSceneStage();
  buildShotUI();

  $('#btn-play').addEventListener('click', () => setPlaying(!scene.playing));
  $('#btn-restart').addEventListener('click', () => { scene.t = 0; renderScene(0); syncScrubber(); setPlaying(true); });
  $('#btn-back').addEventListener('click', () => { setPlaying(false); frameStep(-1); });
  $('#btn-fwd').addEventListener('click', () => { setPlaying(false); frameStep(1); });
  $('#chk-loop').addEventListener('change', (e) => { scene.loop = e.target.checked; });
  $('#scrubber').addEventListener('input', (e) => {
    setPlaying(false);
    scene.t = parseFloat(e.target.value);
    renderScene(scene.t);
    syncScrubber();
  });
  $('#btn-hud').addEventListener('click', () => $('#hud').classList.toggle('hidden'));

  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'BUTTON') return;
    if (e.code === 'Space') { e.preventDefault(); setPlaying(!scene.playing); }
    else if (e.code === 'ArrowLeft') { e.preventDefault(); setPlaying(false); frameStep(-1); }
    else if (e.code === 'ArrowRight') { e.preventDefault(); setPlaying(false); frameStep(1); }
    else if (e.key === 'r' || e.key === 'R') { scene.t = 0; renderScene(0); syncScrubber(); }
  });

  $('#btn-png').addEventListener('click', exportPNG);
  $('#btn-record').addEventListener('click', recordWebM);

  renderScene(0);
  syncScrubber();
  requestAnimationFrame(playerLoop);
}

// ---------------------------------------------------------------- export

function currentStageSVG() {
  return $('#scene-stage svg.stage');
}

function exportPNG() {
  const svg = currentStageSVG();
  const data = new XMLSerializer().serializeToString(svg);
  const blob = new Blob([data], { type: 'image/svg+xml;charset=utf-8' });
  const img = new Image();
  const url = URL.createObjectURL(blob);
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1920; canvas.height = 1080;
    canvas.getContext('2d').drawImage(img, 0, 0, 1920, 1080);
    URL.revokeObjectURL(url);
    const a = document.createElement('a');
    a.download = `frame_${String(Math.round(scene.t * FPS)).padStart(3, '0')}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
  };
  img.onerror = () => { URL.revokeObjectURL(url); $('#export-hint').textContent = 'PNG export failed in this browser.'; };
  img.src = url;
}

async function svgToDrawable(svg) {
  const data = new XMLSerializer().serializeToString(svg);
  const blob = new Blob([data], { type: 'image/svg+xml;charset=utf-8' });
  try {
    return await createImageBitmap(blob);
  } catch {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = (e) => { URL.revokeObjectURL(url); reject(e); };
      img.src = url;
    });
  }
}

async function recordWebM() {
  if (scene.recording) return;
  const hint = $('#export-hint');
  const types = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  const mime = types.find((t) => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
  if (!mime) { hint.textContent = 'WebM recording is not supported in this browser.'; return; }

  scene.recording = true;
  setPlaying(false);
  const btn = $('#btn-record');
  btn.disabled = true;

  const canvas = document.createElement('canvas');
  canvas.width = 1920; canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  const stream = canvas.captureStream(FPS);
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 12_000_000 });
  const chunks = [];
  rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
  const stopped = new Promise((res) => { rec.onstop = res; });

  const total = Math.round(DURATION * FPS);
  const wasLoop = scene.loop;
  scene.loop = false;
  rec.start();
  const t0 = performance.now();

  try {
    for (let f = 0; f <= total; f++) {
      const st = f / FPS;
      scene.t = st;
      renderScene(st);
      syncScrubber();
      const drawable = await svgToDrawable(currentStageSVG());
      ctx.drawImage(drawable, 0, 0, 1920, 1080);
      if (drawable.close) drawable.close();
      hint.textContent = `Recording… frame ${f} / ${total}`;
      const wait = t0 + st * 1000 - performance.now();
      if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    }
    rec.stop();
    await stopped;
    const blob = new Blob(chunks, { type: 'video/webm' });
    const a = document.createElement('a');
    a.download = 'morning-greeting-15s.webm';
    a.href = URL.createObjectURL(blob);
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    hint.textContent = 'Recording saved as morning-greeting-15s.webm';
  } catch (err) {
    hint.textContent = `Recording failed: ${err.message}`;
    try { rec.stop(); } catch { /* noop */ }
  } finally {
    scene.recording = false;
    scene.loop = wasLoop;
    btn.disabled = false;
  }
}

// ============================================================ boot

initTabs();
buildCharacterSheet();
buildEnvironmentTab();
initPlayer();

// Debug hook: lets headless tests / render scripts drive the scene player.
if (typeof window !== 'undefined') {
  window.__ekis = {
    seek(t) { scene.t = t; renderScene(t); syncScrubber(); },
    scene,
    renderScene,
  };
}
