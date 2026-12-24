// EkisCartoon prototype viewer — character sheets, environment browser and
// the cinematic scene-test player (scenes A / B / C + the original morning
// greeting) on top of the v2 engine.

import {
  buildMira, buildMiraHead, POSES, MIRA_META, MIRA_COLORS,
  walkPose, sneakPose, idleBreath, flailPose,
} from './characters/mira.js';
import { buildBolt, BOLT_META, BOLT_COLORS, boltHover } from './characters/bolt.js';
import { buildEmber, buildEmberHead, EMBER_META, EMBER_POSES } from './characters/ember.js';
import { SCENE as SCENE_BOW } from './storyboard/sceneBow.js';
import { mountRig } from './characters/rig.js';
import { buildBedroom, ENV_DEFS, ENV_META } from './environments/bedroom.js';
import { buildRooftop, ROOFTOP_DEFS } from './environments/rooftop.js';
import { applyCamera, sampleCamera, shotAt } from './engine/camera.js';
import { fxMarkup, driveFx } from './engine/fx.js';
import { buildScene as buildMorning, SHOTS as MORNING_SHOTS } from './storyboard/scene15.js';
import { SCENE as SCENE_A } from './storyboard/sceneA.js';
import { SCENE as SCENE_B } from './storyboard/sceneB.js';
import { SCENE as SCENE_C } from './storyboard/sceneC.js';
import { SCENE as SCENE_JUMP } from './storyboard/sceneJump.js';
import { SCENE as SCENE_DOOR } from './storyboard/sceneDoor.js';
import { SCENE as SCENE_LIFT } from './storyboard/sceneLift.js';
import { phaseWalkPose, applyFollowThrough, velAt, lerpPose } from './engine/anim.js';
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

// ============================================================ scene registry

const MORNING = {
  id: 'morning',
  label: 'Morning · original 15s',
  env: 'bedroom',
  duration: 15,
  SHOTS: MORNING_SHOTS,
  build() {
    return { tl: buildMorning() };
  },
  fx: [
    { type: 'ambientMotes', layer: 'fx-fg', params: { count: 20 }, from: 0, to: 15 },
  ],
};

const SCENES = {
  A: SCENE_JUMP,   // animation test A — jump / stumble / recover
  B: SCENE_DOOR,   // animation test B — door / discovery / reaction
  C: SCENE_LIFT,   // animation test C — heavy lift / drop
  r1: { ...SCENE_A, id: 'r1', label: 'R1 · The Toppling' },
  r2: { ...SCENE_B, id: 'r2', label: 'R2 · Closet Surprise' },
  r3: { ...SCENE_C, id: 'r3', label: 'R3 · Leap of Faith' },
  morning: MORNING,
  E: SCENE_BOW,
};
const SCENE_ORDER = ['A', 'B', 'C', 'r1', 'r2', 'r3', 'morning', 'E'];

// ---- CAST registry: reusable characters (Phase 2) ------------------------
// A scene opts in with `character: 'ember'`; default is Mira (legacy scenes).
const CAST = {
  mira: {
    cls: 'mira', label: 'Mira', build: buildMira, buildHead: buildMiraHead,
    poses: POSES, meta: MIRA_META, idle: 'idle',
    exprBox: '-58 -228 116 142', poseBox: '-85 -236 170 262',
    palette: () => [
      ['Hair', MIRA_COLORS.hair], ['Hair shade', MIRA_COLORS.hairDark],
      ['Hair light', MIRA_COLORS.hairLight], ['Iris', MIRA_COLORS.iris],
      ['Jacket', MIRA_COLORS.jacket], ['Shorts', MIRA_COLORS.shorts],
      ['Sneakers', MIRA_COLORS.shoe], ['Skin', MIRA_COLORS.skin],
      ['Star clip', MIRA_COLORS.clip], ['Rim light', MIRA_COLORS.rim],
      ['Bolt body', BOLT_COLORS.body], ['Bolt screen', BOLT_COLORS.screen],
      ['Bolt LED', BOLT_COLORS.eye], ['Outline', MIRA_COLORS.outline],
    ],
  },
  ember: {
    cls: 'ember', label: 'Ember', build: buildEmber, buildHead: buildEmberHead,
    poses: EMBER_POSES, meta: EMBER_META, idle: 'stand',
    exprBox: '-64 -230 128 148', poseBox: '-85 -236 170 262',
    palette: () => EMBER_META.palette.map((p) => [p.key, p.hex]),
    exprFor: (pose) =>
      ['joy', 'proud', 'relief'].includes(pose) ? 'joy'
        : ['shock', 'flail', 'landDeep'].includes(pose) ? 'surprise'
          : ['crouch', 'reach', 'hold'].includes(pose) ? 'neutral'
            : 'neutral',
  },
};
let activeChar = 'mira';
const active = () => CAST[activeChar];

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
  const cast = active();

  // -- cast switcher (Mira / Ember) ------------------------------------
  const sw = $('#cast-switch');
  if (sw) {
    sw.innerHTML = Object.entries(CAST).map(([id, c]) =>
      `<button class="scene-btn ${id === activeChar ? 'active' : ''}" data-cast="${id}"><b>${c.label}</b> <span>${c.meta.role}</span></button>`
    ).join('');
    $$('#cast-switch .scene-btn').forEach((b) => b.addEventListener('click', () => {
      activeChar = b.dataset.cast;
      buildCharacterSheet();
    }));
  }

  // -- turnaround ------------------------------------------------------
  const views = [
    ['front', 'Front', 'neutral'],
    ['3q', 'Three-quarter', 'neutral'],
    ['side', 'Side', 'neutral'],
  ];
  $('#turnaround').innerHTML = views
    .map(([view, label, expr]) =>
      cardHTML('turnaround', label, cast.label,
        GROUND_SHADOW + cast.build({ view, expression: expr }),
        '-80 -234 160 256')
    )
    .join('');

  // -- expressions -----------------------------------------------------
  $('#expressions').innerHTML = cast.meta.expressions
    .map((expr) =>
      cardHTML('expr', expr, cast.label, cast.buildHead({ expression: expr }), cast.exprBox)
    )
    .join('');

  // -- poses -----------------------------------------------------------
  $('#poses').innerHTML = cast.meta.poses
    .map((pose) =>
      cardHTML('pose', pose, cast.label, GROUND_SHADOW + cast.build({ expression: 'neutral' }),
        cast.poseBox)
    )
    .join('');
  const exprFor = cast.exprFor || ((pose) =>
    ['wave', 'cheer'].includes(pose) ? 'happy' : 'neutral');
  $$('#poses .card').forEach((el, i) => {
    const rig = mountRig($('.' + cast.cls, el));
    const poseName = cast.meta.poses[i];
    rig.applyPose(cast.poses[poseName] || cast.poses[cast.idle]);
    rig.setExpression(exprFor(poseName));
  });

  // standing idle on the turnaround cards
  $$('#turnaround .card').forEach((el) => {
    const rig = mountRig($('.' + cast.cls, el));
    rig.applyPose(cast.poses[cast.idle]);
  });

  // -- palette ---------------------------------------------------------
  $('#palette').innerHTML = cast.palette()
    .map(([name, hex]) => `
      <div class="swatch">
        <div class="chip" style="background:${hex}"></div>
        <div class="name">${name}</div>
        <div class="hex">${hex.toUpperCase()}</div>
      </div>`)
    .join('');

  // -- Bolt ------------------------------------------------------------
  $('#bolt-sheet').innerHTML = BOLT_META.expressions
    .map((expr) =>
      cardHTML('boltcard expr', expr, 'Bolt', buildBolt({ expression: expr }), '-100 -112 200 198')
    )
    .join('');
}

// ============================================================ environment tab

const envState = { layers: [] };

const ENV_LAYER_LABELS = {
  sky: 'Sky (through window)',
  wall: 'Wall + window',
  decor: 'Wall decor',
  floor: 'Floor + rug',
  furniture: 'Furniture',
  beam: 'Sunbeam',
  'fx-mid': 'FX (mid)',
  chars: 'Cast (Mira + Bolt)',
  'fx-fg': 'FX (front)',
  fg: 'Foreground',
};

function buildEnvironmentTab() {
  const env = buildBedroom();
  const stageHost = $('#env-stage');
  const layerTags = env.order.map((name) => {
    if (name === 'chars') {
      return `<g class="layer" data-layer="chars" data-depth="${env.depths.chars}">
        <g transform="translate(820 880) scale(1.9)">
          <g data-mira>${buildMira({ expression: 'happy' })}</g>
        </g>
        <g transform="translate(1180 440) scale(1.05)">
          <g data-bolt>${buildBolt({ expression: 'happy' })}</g>
        </g>
      </g>`;
    }
    if (name === 'fx-mid' || name === 'fx-fg') return '';
    return `<g class="layer" data-layer="${name}" data-depth="${env.depths[name]}">${env.markup[name] ?? ''}</g>`;
  }).join('');
  stageHost.innerHTML = `
    <svg class="stage" viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg">
      <defs>${ENV_DEFS}</defs>
      ${layerTags}
      <rect width="1920" height="1080" fill="url(#vigGrad)" pointer-events="none"/>
    </svg>`;

  envState.layers = $$('.layer', stageHost).map((el) => ({ el, depth: parseFloat(el.dataset.depth) }));
  const miraRig = mountRig($('[data-mira] .mira', stageHost));
  miraRig.applyPose(POSES.idle);
  const boltRig = mountRig($('[data-bolt] .bolt', stageHost));
  boltRig.setExpression('happy');

  // layer toggles
  $('#env-layers').innerHTML = env.order
    .filter((k) => k !== 'fx-mid' && k !== 'fx-fg')
    .map((key) => `
      <label class="layer-item" data-for="${key}">
        <input type="checkbox" checked />
        <span>${ENV_LAYER_LABELS[key] ?? key}</span>
        <span class="depth">${env.depths[key].toFixed(2)}</span>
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
    applyCamera(envState.layers, { zoom: 1.15, focusX: 960, focusY: 540, panX: pan, panY: 0, rot: 0, shakeX: 0, shakeY: 0, shakeRot: 0 });
  };
  $('#env-pan').addEventListener('input', applyEnvCam);
  $('#env-reset').addEventListener('click', () => { $('#env-pan').value = 0; applyEnvCam(); });
  applyEnvCam();
}

// ============================================================ scene tab

const scene = {
  id: 'A',
  def: null,
  tl: null,
  stageSvg: null,
  layers: [],
  leadRig: null,
  boltRig: null,
  boltEl: null,
  fadeRect: null,
  fxEls: [],
  t: 0,
  duration: 5,
  playing: false,
  loop: true,
  lastTs: null,
  recording: false,
};

function buildSceneStage(def) {
  const env = def.env === 'rooftop' ? buildRooftop() : buildBedroom();
  const host = $('#scene-stage');
  // clear any previous stage (keep the HUD)
  const old = $('svg.stage', host);
  if (old) old.remove();

  const layerTags = env.order.map((name) => {
    let inner = env.markup[name] ?? '';
    if (name === 'chars') {
      inner = `
        ${active().build({ expression: 'neutral' })}
        ${env.chars.bolt ? buildBolt({ expression: 'neutral' }) : ''}`;
    }
    // scene-specific FX mounted inside their layer
    def.fx.forEach((f, i) => {
      if (f.layer === name) inner += fxMarkup(f, i);
    });
    if (def.extraLayers && def.extraLayers[name]) inner += def.extraLayers[name];
    return `<g class="layer" data-layer="${name}" data-depth="${env.depths[name]}">${inner}</g>`;
  }).join('');

  host.insertAdjacentHTML('afterbegin', `
    <svg class="stage" viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg">
      <defs>${def.env === 'rooftop' ? ROOFTOP_DEFS : ENV_DEFS}</defs>
      ${layerTags}
      <rect width="1920" height="1080" fill="url(#vigGrad)" pointer-events="none"/>
      <rect id="fade-rect" width="1920" height="1080" fill="#0d0a14" opacity="0" pointer-events="none"/>
    </svg>`);
  host.insertBefore($('#hud'), null); // keep HUD as the last child

  scene.stageSvg = $('svg.stage', host);
  scene.layers = $$('.layer', host).map((el) => ({ el, depth: parseFloat(el.dataset.depth) }));
  scene.leadRig = mountRig($('.' + active().cls, host));
  const bolt = $('.bolt', host);
  scene.boltRig = bolt ? mountRig(bolt) : null;
  scene.boltEl = bolt;
  scene.fadeRect = $('#fade-rect', host);
  scene.fxEls = def.fx.map((f, i) => ({
    ...f,
    el: scene.stageSvg.querySelector(`[data-fx-i="${i}"]`),
  })).filter((f) => f.el);
}

function buildShotUI() {
  const SHOTS = scene.def.SHOTS;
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
  $('#timecode').innerHTML = `${fmtTime(scene.t)} <span class="muted">/ ${fmtTime(scene.duration)}</span>`;
}

function setActiveShot(t) {
  const shot = shotAt(scene.def.SHOTS, t);
  $('#hud-shot').textContent = `${shot.id} · ${shot.name}`;
  $$('#shot-markers .marker').forEach((m) => m.classList.toggle('active', m.dataset.shot === shot.id));
  $$('#shot-list .shot-item').forEach((m) => m.classList.toggle('active', m.dataset.shot === shot.id));
  return shot;
}

// ---------------------------------------------------------------- render

// Blend between two POSES over `dur` seconds ending at `untilT`.
function samplePose(fromPose, toPose, untilT, t, dur, ease) {
  const u = Math.max(0, Math.min(1, dur > 0 ? (t - (untilT - dur)) / dur : 1));
  if (u <= 0) return { ...fromPose };
  if (u >= 1) return { ...toPose };
  const e = ease ? ease(u) : u;
  return lerpPose(fromPose, toPose, e); // fills missing keys from POSE_DEFAULTS
}

function renderScene(t) {
  const def = scene.def;
  const tl = scene.tl;

  // ---- camera
  const cam = sampleCamera(tl, t);
  applyCamera(scene.layers, cam);

  // ---- lead character (CAST: Mira by default, Ember for E scenes)
  if (scene.leadRig) {
    const cast = active();
    const expr = tl.stateAt('miraExpr', t) || 'neutral';

    // pose source: blended pose keys (new animation scenes) or state (legacy)
    let pose;
    let poseName = 'idle';
    if (def.poseKeys) {
      const keys = def.poseKeys;
      let idx = 0;
      while (idx + 1 < keys.length && t >= keys[idx + 1].t) idx++;
      if (idx === 0) pose = { ...(cast.poses[keys[0].name] || cast.poses[cast.idle]) };
      else {
        const prev = keys[idx - 1];
        const step = keys[idx];
        pose = samplePose(cast.poses[prev.name] || cast.poses[cast.idle], cast.poses[step.name] || cast.poses[cast.idle],
          step.t, t, step.blend ?? 0.18, step.ease);
      }
    } else {
      poseName = tl.stateAt('miraPose', t) || cast.idle;
      pose = { ...(cast.poses[poseName] || cast.poses[cast.idle]) };
    }

    const walk = tl.actionAt('walk', t);
    const sneak = tl.actionAt('sneakWalk', t);
    const wave = tl.actionAt('wave', t);
    const pointPulse = tl.actionAt('pointPulse', t);
    const jump = tl.actionAt('jump', t);
    const flail = tl.actionAt('flail', t);

    if (walk) Object.assign(pose, walkPose(t - walk.from, walk.freq));
    if (sneak) Object.assign(pose, sneakPose(t - sneak.from, sneak.freq));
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
    if (flail) Object.assign(pose, flailPose(t, flail.amp ?? 1));

    // distance-phased gait — feet plant, no sliding (phase follows x(t))
    const phaseWalk = tl.actionAt('phaseWalk', t);
    if (phaseWalk) Object.assign(pose, phaseWalkPose({ ...phaseWalk, x: tl.sample('miraX', t) }));

    // scene-authored continuous overlay (strain tremor, windmills, breathing)
    if (def.poseOverlay) def.poseOverlay(t, pose, { tl });

    // secondary motion: head / shoulders / torso lag behind velocity
    if (def.follow) {
      const vx = velAt((tt) => tl.sample('miraX', tt), t);
      const vy = velAt((tt) => tl.sample('miraY', tt), t);
      const f = applyFollowThrough(pose, vx);
      f.neck += Math.max(-8, Math.min(8, vy * 0.006));
      Object.assign(pose, f);
    }

    if (tl.hasTrack('miraLean')) pose.lean = (pose.lean || 0) + tl.sample('miraLean', t);
    if (!def.poseKeys && !walk && !sneak && !wave && !pointPulse && !jump && !flail && poseName === 'idle') {
      Object.assign(pose, idleBreath(t));
    }

    let sqX = 1, sqY = 1;
    if (tl.hasTrack('miraSquash')) {
      sqY = tl.sample('miraSquash', t);
      sqX = 1 + (1 - sqY) * 0.85;
    } else {
      const land = tl.actionAt('landSquash', t);
      if (land) {
        const u = (t - land.from) / (land.to - land.from);
        const k = Math.sin(Math.PI * Math.min(Math.max(u, 0), 1));
        sqX = 1 + 0.07 * k;
        sqY = 1 - 0.09 * k;
      }
    }

    const miraScale = tl.hasTrack('miraScale') ? tl.sample('miraScale', t) : 1;
    scene.leadRig.applyPose(pose);
    scene.leadRig.setExpression(expr);
    const canBlink = !['happy', 'joy', 'shocked', 'surprise', 'horrified'].includes(expr);
    scene.leadRig.setBlink(canBlink && t % 2.9 < 0.14);
    scene.leadRig.setRoot(tl.sample('miraX', t), tl.sample('miraY', t), cast.meta.scale * miraScale, {
      squashX: sqX, squashY: sqY,
    });
  }

  // ---- Bolt
  if (scene.boltRig) {
    const vis = tl.hasTrack('boltVis') ? tl.sample('boltVis', t) : 1;
    scene.boltEl.style.display = vis > 0.5 ? '' : 'none';
    const bob = tl.actionAt('boltBob', t) ? boltHover(t) : { x: 0, y: 0, tilt: 0 };
    const boltScale = tl.hasTrack('boltScale') ? tl.sample('boltScale', t) : 1;
    const boltTilt = tl.hasTrack('boltTilt') ? tl.sample('boltTilt', t) : 0;
    scene.boltRig.setRoot(
      tl.sample('boltX', t) + bob.x,
      tl.sample('boltY', t) + bob.y,
      BOLT_META.scale * boltScale,
      { rotate: bob.tilt + boltTilt }
    );
    const spin = tl.actionAt('boltSpin', t);
    scene.boltRig.setJoint('spin', spin ? 360 * cubicOut((t - spin.from) / (spin.to - spin.from)) : 0);
    scene.boltRig.setExpression(tl.stateAt('boltExpr', t) || 'neutral');
  }

  // ---- FX
  for (const f of scene.fxEls) driveFx(f.el, f, t);

  // ---- fade
  if (scene.fadeRect) {
    scene.fadeRect.setAttribute('opacity', (tl.hasTrack('fade') ? tl.sample('fade', t) : 0).toFixed(3));
  }

  // ---- scene-specific logic
  if (def.hook) def.hook(t, { stage: scene.stageSvg, tl, scene });

  // ---- HUD
  const shot = setActiveShot(t);
  $('#hud-camera').textContent = shot.camera;
  $('#hud-zoom').textContent = `zoom ${cam.zoom.toFixed(2)}× · rot ${(cam.rot + cam.shakeRot).toFixed(1)}°`;
  $('#hud-frame').textContent = `frame ${String(Math.min(Math.round(t * 30), Math.round(scene.duration * 30))).padStart(3, '0')} / ${Math.round(scene.duration * 30)}`;
}

// ---------------------------------------------------------------- scene loading

function loadScene(id, { keepTime = false } = {}) {
  const def = SCENES[id];
  if (!def) return;
  scene.id = id;
  scene.def = def;
  scene.duration = def.duration;
  scene.tl = def.build().tl;
  activeChar = def.character || 'mira';
  buildSceneStage(def);
  buildCharacterSheet();
  buildShotUI();

  $('#scrubber').max = def.duration;
  $('#scene-label').textContent = def.label;
  $$('#scene-switch .scene-btn').forEach((b) => b.classList.toggle('active', b.dataset.scene === id));

  if (!keepTime) scene.t = 0;
  renderScene(scene.t);
  syncScrubber();
}

// ---------------------------------------------------------------- player

function frameStep(dir) {
  const f = Math.round(scene.t * 30) + dir;
  scene.t = Math.min(Math.max(f, 0), Math.round(scene.duration * 30)) / 30;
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
      if (scene.t >= scene.duration) {
        if (scene.loop) scene.t %= scene.duration;
        else { scene.t = scene.duration; setPlaying(false); }
      }
      renderScene(scene.t);
      syncScrubber();
    }
    scene.lastTs = ts;
  }
  requestAnimationFrame(playerLoop);
}

function initPlayer() {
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

  $$('#scene-switch .scene-btn').forEach((b) => {
    b.addEventListener('click', () => { setPlaying(false); loadScene(b.dataset.scene); });
  });

  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'BUTTON') return;
    if (e.code === 'Space') { e.preventDefault(); setPlaying(!scene.playing); }
    else if (e.code === 'ArrowLeft') { e.preventDefault(); setPlaying(false); frameStep(-1); }
    else if (e.code === 'ArrowRight') { e.preventDefault(); setPlaying(false); frameStep(1); }
    else if (e.key === 'r' || e.key === 'R') { scene.t = 0; renderScene(0); syncScrubber(); }
    else if (e.key >= '1' && e.key <= '8') { setPlaying(false); loadScene(SCENE_ORDER[Number(e.key) - 1]); }
  });

  $('#btn-png').addEventListener('click', exportPNG);
  $('#btn-record').addEventListener('click', recordWebM);

  loadScene('A');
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
    a.download = `scene_${scene.id}_f${String(Math.round(scene.t * 30)).padStart(3, '0')}.png`;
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
  const stream = canvas.captureStream(30);
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 12_000_000 });
  const chunks = [];
  rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
  const stopped = new Promise((res) => { rec.onstop = res; });

  const total = Math.round(scene.duration * 30);
  const wasLoop = scene.loop;
  scene.loop = false;
  rec.start();
  const t0 = performance.now();

  try {
    for (let f = 0; f <= total; f++) {
      const st = f / 30;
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
    a.download = `scene-${scene.id}.webm`;
    a.href = URL.createObjectURL(blob);
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    hint.textContent = `Recording saved as scene-${scene.id}.webm`;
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
    setScene(id) { setPlaying(false); loadScene(id); },
    get duration() { return scene.duration; },
    get sceneId() { return scene.id; },
    scene,
    renderScene,
  };
}
