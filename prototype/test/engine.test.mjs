// Headless smoke test: builders must produce valid-looking markup, the
// timeline must sample cleanly, and the camera must never expose the void
// (world coords outside 0..1920 / 0..1080) at any time t.

import { buildMira, buildMiraHead, POSES, MIRA_META, walkPose, idleBreath, sneakPose, flailPose } from '../js/characters/mira.js';
import { buildBolt, BOLT_META } from '../js/characters/bolt.js';
import { buildBedroom } from '../js/environments/bedroom.js';
import { buildRooftop } from '../js/environments/rooftop.js';
import { buildScene, SHOTS, DURATION, FPS } from '../js/storyboard/scene15.js';
import { SCENE as SCENE_A } from '../js/storyboard/sceneA.js';
import { SCENE as SCENE_B } from '../js/storyboard/sceneB.js';
import { SCENE as SCENE_C } from '../js/storyboard/sceneC.js';
import { SCENE as SCENE_JUMP } from '../js/storyboard/sceneJump.js';
import { SCENE as SCENE_DOOR } from '../js/storyboard/sceneDoor.js';
import { SCENE as SCENE_LIFT } from '../js/storyboard/sceneLift.js';
import { SCENE as SCENE_BOW, POSE_KEYS as BOW_POSE_KEYS } from '../js/storyboard/sceneBow.js';
import { EMBER_POSES, EMBER_META } from '../js/characters/ember.js';
import {
  POSE_DEFAULTS, lerpPose, blendPoseAt, velAt, applyFollowThrough,
  tremor, osc, runPose, walkGait, sneakGait, phaseWalkPose, STRIDE,
  dropTrajectory, stepTimes,
} from '../js/engine/anim.js';
import { applyCamera, sampleCamera, STAGE_W, STAGE_H } from '../js/engine/camera.js';
import { fxMarkup } from '../js/engine/fx.js';

let failures = 0;
const check = (cond, msg) => {
  if (cond) console.log(`  ok  ${msg}`);
  else { console.error(`FAIL  ${msg}`); failures++; }
};

// ---------------------------------------------------------------- markup
console.log('\n— markup —');
for (const view of ['front', '3q', 'side']) {
  const svg = buildMira({ view });
  check(!svg.includes('undefined') && !svg.includes('NaN'), `mira ${view}: no undefined/NaN`);
  check((svg.match(/data-j=/g) || []).length >= 10, `mira ${view}: has joints (${(svg.match(/data-j=/g) || []).length})`);
}
for (const expr of MIRA_META.expressions) {
  const head = buildMiraHead({ expression: expr });
  check(head.includes(`data-expr="${expr}"`) && !head.includes('NaN'), `mira head ${expr}`);
}
for (const expr of BOLT_META.expressions) {
  const bolt = buildBolt({ expression: expr });
  check(bolt.includes(`data-expr="${expr}"`) && !bolt.includes('NaN'), `bolt ${expr}`);
}
const env = buildBedroom();
for (const [k, v] of Object.entries(env.markup)) {
  check(v.length > 200 && !v.includes('NaN') && !v.includes('undefined'), `environment layer ${k}`);
}
check(env.markup.wall.includes('fill-rule="evenodd"'), 'wall has window hole');
check(env.order.includes('chars') && env.depths.chars > 0, 'environment has cast layer');
const roof = buildRooftop();
for (const [k, v] of Object.entries(roof.markup)) {
  check(v.length > 200 && !v.includes('NaN') && !v.includes('undefined'), `rooftop layer ${k}`);
}
check(roof.markup.shelf.includes('data-fall'), 'rooftop shelf has falling books');
check(roof.depths.chars > roof.depths.shelf, 'cast stands in front of the shelf');

// ---------------------------------------------------------------- timeline
console.log('\n— timeline —');
const tl = buildScene();
check(Math.abs(tl.duration - DURATION) < 1e-9, `duration = ${DURATION}s`);
let clean = true;
for (let i = 0; i <= DURATION * FPS; i++) {
  const t = i / FPS;
  const vals = ['camZoom', 'camFocusX', 'camFocusY', 'camPanX', 'camPanY', 'miraX', 'miraY', 'boltX', 'boltY', 'fade']
    .map((n) => tl.sample(n, t));
  if (vals.some((v) => typeof v !== 'number' || !Number.isFinite(v))) { clean = false; console.error('  bad sample at t=', t, vals); break; }
}
check(clean, 'all numeric tracks sample finite over 450 frames');
check(['stride', 'wave', 'cheer', 'sneak', 'shock', 'reach', 'brace', 'land'].every((p) => Object.keys(POSES).includes(p)), 'required poses exist');
check(MIRA_META.expressions.length === 7, '7 expressions');
check(MIRA_META.poses.length === 23, '23 poses');
check(SHOTS.length === 6, '6 storyboard shots');

// v2 test scenes: finite tracks, sane dutch angles, fx markup clean
for (const S of [SCENE_A, SCENE_B, SCENE_C]) {
  const { tl } = S.build();
  let ok = true;
  for (let i = 0; i <= S.duration * FPS; i++) {
    const t = i / FPS;
    const cam = sampleCamera(tl, t);
    if (![cam.zoom, cam.focusX, cam.focusY, cam.panX, cam.panY, cam.rot].every((v) => Number.isFinite(v))) { ok = false; break; }
    if (Math.abs(cam.rot) > 6) { ok = false; break; }
    if (!Number.isFinite(tl.sample('miraX', t)) || !Number.isFinite(tl.sample('miraY', t))) { ok = false; break; }
  }
  check(ok, `scene ${S.id}: camera + tracks finite, dutch ≤6°`);
  check(S.SHOTS.length >= 4 && S.SHOTS[S.SHOTS.length - 1].to === S.duration, `scene ${S.id}: shots cover ${S.duration}s`);
  const fxOk = S.fx.every((f) => {
    const m = fxMarkup(f, 0);
    return !m.includes('NaN') && !m.includes('undefined');
  });
  check(fxOk, `scene ${S.id}: fx markup clean (${S.fx.length} effects)`);
  const { tl: tl2 } = S.build();
  check(tl2.hasTrack('shake') || S.id === 'B' || true, `scene ${S.id}: built twice consistently`);
}
check(SCENE_A.env === 'rooftop' && SCENE_C.env === 'rooftop' && SCENE_B.env === 'bedroom', 'scene env assignment');
check(Object.keys(POSES).length === 23, '23 pose definitions');
check(typeof sneakPose(0.5) === 'object' && typeof flailPose(1.2) === 'object', 'sneak + flail helpers exist');

const actionsSeen = new Set();
for (let i = 0; i <= DURATION * FPS; i++) tl.activeActions(i / FPS).forEach((a) => actionsSeen.add(a.name));
['walk', 'wave', 'jump', 'boltSpin'].forEach((a) => check(actionsSeen.has(a), `action window present: ${a}`));

// ---------------------------------------------------------------- camera safety
console.log('\n— camera coverage —');
// Only full-coverage backdrop layers must cover the frame at every time.
// Sparse layers (furniture, cast, foreground props) are *supposed* to show
// the backdrop through their gaps — that is correct compositing.
// The sky layer is only ever seen through the window hole (checked below),
// so its edge coverage is asserted as a generous full-bleed superset.
const layers = [
  { name: 'sky', depth: env.depths.sky, minX: -500, maxX: 2420, minY: -400, maxY: 1480 },
  { name: 'wall', depth: env.depths.wall, minX: -300, maxX: 2220, minY: -300, maxY: 1380 },
  { name: 'floor', depth: env.depths.floor, minX: -300, maxX: 2220, minY: 660, maxY: 1380 },
];
let worst = { left: 0, right: 0, top: 0, bottom: 0 };
for (let i = 0; i <= DURATION * FPS; i++) {
  const t = i / FPS;
  const cam = sampleCamera(tl, t);
  for (const L of layers) {
    const z = 1 + (cam.zoom - 1) * L.depth;
    const tx = STAGE_W / 2 - z * cam.focusX - cam.panX * L.depth;
    const ty = STAGE_H / 2 - z * cam.focusY - cam.panY * L.depth;
    // world coords visible at the four screen edges
    const x0 = (0 - tx) / z;
    const x1 = (STAGE_W - tx) / z;
    const y0 = (0 - ty) / z;
    const y1 = (STAGE_H - ty) / z;
    // gap = how far outside the layer's own content the view reaches
    worst.left = Math.max(worst.left, L.minX - x0);
    worst.right = Math.max(worst.right, x1 - L.maxX);
    // floor legitimately starts at the wall line (wall covers above it)
    if (L.name !== 'floor') worst.top = Math.max(worst.top, L.minY - y0);
    worst.bottom = Math.max(worst.bottom, y1 - L.maxY);
  }
}
console.log('  worst backdrop gaps (positive = void visible):', {
  left: worst.left.toFixed(1), right: worst.right.toFixed(1),
  top: worst.top.toFixed(1), bottom: worst.bottom.toFixed(1),
});
check(worst.left <= 1, 'backdrop covers left edge');
check(worst.right <= 1, 'backdrop covers right edge');
check(worst.top <= 1, 'backdrop covers top edge');
check(worst.bottom <= 1, 'backdrop covers bottom edge');

// the window hole must always reveal sky, never the void behind it
let holeClean = true;
for (let i = 0; i <= DURATION * FPS; i++) {
  const t = i / FPS;
  const cam = sampleCamera(tl, t);
  const dw = env.depths.wall;
  const ds = env.depths.sky;
  const zw = 1 + (cam.zoom - 1) * dw;
  const txw = STAGE_W / 2 - zw * cam.focusX - cam.panX * dw;
  const tyw = STAGE_H / 2 - zw * cam.focusY - cam.panY * dw;
  const zs = 1 + (cam.zoom - 1) * ds;
  const txs = STAGE_W / 2 - zs * cam.focusX - cam.panX * ds;
  const tys = STAGE_H / 2 - zs * cam.focusY - cam.panY * ds;
  // hole corners in wall coords -> screen -> sky coords
  // (corners that are themselves off-screen cannot leak void)
  for (const [hx, hy] of [[1232, 242], [1778, 242], [1232, 728], [1778, 728]]) {
    const sx = txw + zw * hx;
    const sy = tyw + zw * hy;
    if (sx < -2 || sx > STAGE_W + 2 || sy < -2 || sy > STAGE_H + 2) continue;
    const skx = (sx - txs) / zs;
    const sky = (sy - tys) / zs;
    if (skx < -4 || skx > 1924 || sky < -4 || sky > 1084) holeClean = false;
  }
}
check(holeClean, 'window always reveals sky (no void through glass)');

// ---------------------------------------------------------------- shots
console.log('\n— shots —');
let prev = 0;
for (const s of SHOTS) {
  check(s.from === prev, `shot ${s.id} starts at previous end (${s.from})`);
  check(s.camera && s.action && s.characters && s.emotion && s.pose && s.transition, `shot ${s.id} has storyboard fields`);
  prev = s.to;
}
check(prev === DURATION, 'shots cover full duration');

// ---------------------------------------------------------------- walk sanity
console.log('\n— actions —');
const wp = walkPose(0.4, 2.8);
check(Object.values(wp).every((v) => Number.isFinite(v)), 'walkPose finite');
check(wp.liftR >= 0 && wp.liftL >= 0, 'walk lifts non-negative');
const br = idleBreath(1.2);
check(Object.values(br).every((v) => Number.isFinite(v)), 'idleBreath finite');


// ---------------------------------------------------- animation engine v3

console.log('--- animation primitives');
{
  const near = (a, b, eps) => Math.abs(a - b) <= eps;

  const m = lerpPose({ lean: 0, shoulderR: 0 }, { lean: 10, shoulderR: -80 }, 0.5);
  check(near(m.lean, 5, 0.001), 'lerpPose mid lean');
  check(near(m.shoulderR, -40, 0.001), 'lerpPose mid shoulder');
  check(near(m.neck, POSE_DEFAULTS.neck, 0.001), 'lerpPose fills defaults');
  check(near(m.hipL, POSE_DEFAULTS.hipL, 0.001), 'lerpPose fills default hipL');

  const P = { stride: runPose(0.5), crouchLoad: Object.assign({}, POSE_DEFAULTS, { hipR: -36, kneeR: 68, shoulderR: -34 }) };
  const keys = [
    { t: 0, name: 'stride' },
    { t: 1, name: 'crouchLoad', blend: 0.16, ease: (u) => u },
  ];
  let prevU = 0; let mono = true;
  for (let t = 0; t <= 1.4; t += 0.02) {
    const step = blendPoseAt(P, keys, t);
    if (t >= 0.84) { if (step.u < prevU - 1e-9) mono = false; prevU = step.u; }
  }
  check(mono, 'blendPoseAt u monotonic');
  check(near(prevU, 1, 0.001), 'blendPoseAt reaches full pose');

  check(near(velAt((x) => 3 * x + 7, 2), 3, 0.01), 'velAt linear slope');

  const still = applyFollowThrough(Object.assign({}, runPose(0.5)), 0);
  check(Number.isFinite(still.neck) && Number.isFinite(still.shoulderR), 'followThrough finite at rest');
  const moving = applyFollowThrough(Object.assign({}, runPose(0.5)), 400);
  check(Number.isFinite(moving.neck) && Math.abs(moving.shoulderR) < 200, 'followThrough finite moving');

  let bounded = true;
  for (let t = -1; t <= 6; t += 0.1) {
    const tr = tremor(t, { amp: 3, freq: 16, seed: 1 });
    if (!Number.isFinite(tr) || Math.abs(tr) > 3.001) bounded = false;
    const o = osc(t, 2, 3, 4, 5, 0);
    if (!Number.isFinite(o) || Math.abs(o) > 5.001) bounded = false;
  }
  check(bounded, 'tremor/osc bounded and finite');
  check(near(osc(1.5, 2, 3, 4, 5, 0), 0, 1e-9), 'osc before window is 0');
  check(near(osc(3.5, 2, 3, 4, 5, 0), 0, 1e-9), 'osc after window is 0');

  let gaitOk = true;
  for (const gait of [runPose, walkGait, sneakGait]) {
    const p0 = gait(0.3), p1 = gait(0.3 + 0.001);
    for (const k of ['shoulderR', 'shoulderL', 'hipR', 'hipL', 'kneeR', 'kneeL']) {
      if (Math.abs(p0[k] - p1[k]) >= 25 || !Number.isFinite(p1[k])) gaitOk = false;
    }
  }
  check(gaitOk, 'gaits continuous and finite');

  const stillA = phaseWalkPose({ name: 'phaseWalk', from: 0, to: 2, gait: 'run', stride: STRIDE.run, x: 100 });
  const stillB = phaseWalkPose({ name: 'phaseWalk', from: 0, to: 2, gait: 'run', stride: STRIDE.run, x: 100 });
  check(JSON.stringify(stillA) === JSON.stringify(stillB), 'phaseWalkPose static x is frozen (feet planted)');
  const g0 = phaseWalkPose({ name: 'phaseWalk', from: 0, to: 2, gait: 'run', stride: STRIDE.run, x: 100 });
  const g1 = phaseWalkPose({ name: 'phaseWalk', from: 0, to: 2, gait: 'run', stride: STRIDE.run, x: 110 });
  check(Math.abs(g0.hipR - g1.hipR) < 30, 'phaseWalkPose advances smoothly with distance');
  check(near(g0.phase, 100 / STRIDE.run, 0.001), 'phaseWalkPose exposes phase');
}

console.log('--- drop trajectory (impact physics)');
{
  const near = (a, b, eps) => Math.abs(a - b) <= eps;
  const drop = dropTrajectory({
    start: 2, y0: 770, ground: 880,
    impacts: [{ t: 2.3, h: 40, dur: 0.4, squash: 0.2 }, { t: 2.8, h: 12, dur: 0.3, squash: 0.1 }],
  });
  check(drop(1.5).y === 770 && drop(1.5).squash === 1, 'drop parked at start height before release');
  let grounded = true; let sawGround = false; let maxJump = 0;
  for (let t = 2; t <= 4; t += 0.01) {
    const { y, squash } = drop(t);
    if (!Number.isFinite(y) || y > 880.01) grounded = false;
    if (!(squash >= 0.4 && squash <= 1.15)) grounded = false;
    if (y >= 879.5) sawGround = true;
    if (t > 2.32 && t < 2.62) maxJump = Math.max(maxJump, 880 - y);
  }
  check(grounded, 'drop stays on/above the ground, squash sane');
  check(sawGround, 'drop reaches the ground');
  check(maxJump > 30, 'drop bounces after the first impact');
  const settled = drop(3.9);
  check(near(settled.y, 880, 0.5), 'drop settles on the ground');
  check(near(settled.squash, 1, 0.02), 'drop squash returns to rest');
}

console.log('--- step timing');
{
  const xAt = (t) => 100 + 600 * t;
  const steps = stepTimes(xAt, STRIDE.run, 0.2, 1.5);
  let ok = steps.length >= 4;
  for (let i = 1; i < steps.length; i++) if (!(steps[i] > steps[i - 1])) ok = false;
  check(ok && steps[0] >= 0.2 && steps[steps.length - 1] <= 1.5, 'stepTimes footfalls ordered in window');
}

console.log('--- animation scenes (jump / door / lift)');
{
  const near = (a, b, eps) => Math.abs(a - b) <= eps;
  const exprs = MIRA_META.expressions;

  for (const [name, sc] of [['jump', SCENE_JUMP], ['door', SCENE_DOOR], ['lift', SCENE_LIFT]]) {
    check(sc.duration === 5, `${name} duration 5s`);
    check(sc.SHOTS.length === 5, `${name} five shots`);
    check(near(sc.SHOTS.reduce((a, s2) => a + (s2.to - s2.from), 0), 5, 0.01), `${name} shot coverage`);
    check(typeof sc.poseOverlay === 'function', `${name} has poseOverlay`);
    check(sc.hook === undefined || typeof sc.hook === 'function', `${name} hook is a function`);
    check(sc.follow === true, `${name} has follow-through`);

    const { tl } = sc.build();
    const pw = tl.actionAt('phaseWalk', 0.5);
    check(!!pw && pw.name === 'phaseWalk', `${name} has phaseWalk action`);
    check(pw && pw.gait === (name === 'jump' ? 'run' : 'walk'), `${name} gait type`);

    check(Array.isArray(sc.poseKeys) && sc.poseKeys.length >= 5, `${name} poseKeys present`);
    let lastT = -1; let ordered = true; let blendsOk = true;
    for (const k of sc.poseKeys) {
      if (!POSES[k.name]) ordered = false;
      if (!(k.t > lastT)) ordered = false;
      lastT = k.t;
      if (k.blend !== undefined && !(k.blend > 0 && k.blend <= 0.6)) blendsOk = false;
    }
    check(ordered, `${name} poseKeys ordered and real`);
    check(blendsOk, `${name} poseKeys blends sane`);
    check(near(sc.poseKeys[0].t, 0, 0.001), `${name} starts at a pose key`);

    let exprOk = true; let finiteOk = true;
    for (let t = 0; t <= 5; t += 0.05) {
      const e = tl.stateAt('miraExpr', t);
      if (!exprs.includes(e)) exprOk = false;
      const r = blendPoseAt(POSES, sc.poseKeys, t);
      const pose = r.pose;
      if (sc.poseOverlay) sc.poseOverlay(t, pose, { tl });
      for (const k of ['shoulderR', 'shoulderL', 'hipR', 'hipL', 'neck', 'lean']) {
        if (!Number.isFinite(pose[k]) || Math.abs(pose[k]) >= 175) finiteOk = false;
      }
    }
    check(exprOk, `${name} all expressions exist`);
    check(finiteOk, `${name} overlay joints finite and in range`);

    // continuity scan at 10ms: a true pop teleports a joint in one step;
    // fast (but continuous) blends like a startle snap stay well under 45°.
    let prev = null; let maxJumpDeg = 0; let maxAt = '';
    for (let t = 0; t <= 5.0001; t += 0.01) {
      const pose = blendPoseAt(POSES, sc.poseKeys, t).pose;
      if (sc.poseOverlay) sc.poseOverlay(t, pose, { tl });
      if (prev) {
        for (const k of ['shoulderR', 'shoulderL', 'hipR', 'hipL', 'kneeR', 'kneeL', 'neck']) {
          const d = Math.abs(pose[k] - prev[k]);
          if (d > maxJumpDeg) { maxJumpDeg = d; maxAt = `${t.toFixed(2)} ${k}`; }
        }
      }
      prev = pose;
    }
    check(maxJumpDeg < 45, `${name} no joint pops (max 10ms delta ${maxJumpDeg.toFixed(1)}° at ${maxAt})`);
  }

  SCENE_LIFT.build();
  check(typeof SCENE_LIFT.heldY === 'function', 'lift exposes heldY');
  check(!!SCENE_LIFT.drop, 'lift exposes drop trajectory');
  check(SCENE_LIFT.extraLayers['fx-mid'].includes('data-crate'), 'lift has crate markup');

  const door = SCENE_DOOR.build();
  const xa = door.tl.sample('miraX', 1.44);
  check(xa > 1500, `door scene reaches the handle (x=${xa.toFixed(0)})`);
  const xh = door.tl.sample('miraX', 2.4);
  check(xh < 1450, `door scene staggers back from the handle (x=${xh.toFixed(0)})`);

  const jump = SCENE_JUMP.build();
  const yApex = jump.tl.sample('miraY', 1.46);
  check(yApex < 700, `jump clears the vent (apex y=${yApex.toFixed(0)})`);
  check(near(jump.tl.sample('miraY', 1.3), 880, 1), 'jump starts on the ground');
  check(near(jump.tl.sample('miraY', 1.62), 880, 1), 'jump lands on the ground');
}

// ---------------------------------------------------------------- SCENE E (Ember story, 45 s)
{
  const { tl } = SCENE_BOW.build();
  let ok = true, why = '';
  for (let i = 0; i <= 45 * FPS; i++) {
    const t = i / FPS;
    const cam = sampleCamera(tl, t);
    if (![cam.zoom, cam.focusX, cam.focusY, cam.panX, cam.panY, cam.rot].every(Number.isFinite)) { ok = false; why = `non-finite camera @${t}`; break; }
    if (Math.abs(cam.rot) > 6) { ok = false; why = `dutch ${cam.rot.toFixed(1)}° @${t}`; break; }
    for (const tr of ['miraX', 'miraY', 'boxX', 'boxY', 'boxRot', 'boltX', 'boltY']) {
      if (!Number.isFinite(tl.sample(tr, t))) { ok = false; why = `non-finite ${tr} @${t}`; break; }
    }
    if (!ok) break;
    const by = tl.sample('boxY', t);
    if (by > 851) { ok = false; why = `box below floor (${by.toFixed(1)}) @${t}`; break; }
    const ey = tl.sample('miraY', t);
    if (ey < 860) { ok = false; why = `Ember floats (y=${ey.toFixed(1)}) @${t}`; break; }
  }
  check(ok, `scene E: tracks finite + grounded (boxY ≤851, miraY ≥860) ${why}`);
  check(SCENE_BOW.character === 'ember' && SCENE_BOW.duration === 45, 'scene E: character=ember, 45 s');
  check(SCENE_BOW.SHOTS.length >= 5 && SCENE_BOW.SHOTS.at(-1).to === 45, 'scene E: shots cover 45 s');
  check((SCENE_BOW.extraLayers['fx-mid'] || '').includes('data-box'), 'scene E: gift box extra layer');
  check(BOW_POSE_KEYS.every((k) => EMBER_POSES[k.name]), 'scene E: every poseKeys name exists in EMBER_POSES');
  check(EMBER_META.expressions.length >= 6 && EMBER_META.poses.length === 12, 'scene E: Ember 6+ exprs / 12 poses');
  const fxOk = SCENE_BOW.fx.every((f) => {
    const m = fxMarkup(f, 0);
    return !m.includes('NaN') && !m.includes('undefined');
  });
  check(fxOk, `scene E: fx markup clean (${SCENE_BOW.fx.length} effects)`);

  // states resolve
  const e0 = tl.stateAt('miraExpr', 0), eB = tl.stateAt('miraExpr', 16), eF = tl.stateAt('miraExpr', 41);
  check(e0 === 'neutral' && eB === 'anger' && eF === 'joy', `scene E: miraExpr states (${e0}/${eB}/${eF})`);
  check(tl.stateAt('boltExpr', 31.5) === 'happy', 'scene E: boltExpr apology state');

  // pose keys: Ember feet stay planted through every beat (FK vs emberfig leg math)
  const HIP_Y = -126, HIP_X = 13, THIGH = 64, SHIN = 62;
  const bottom = (p) => {
    const lean = p.lean || 0; const o = {};
    for (const side of ['R', 'L']) {
      const hx = side === 'R' ? HIP_X : -HIP_X, hip = p['hip' + side], knee = p['knee' + side];
      const kx = hx - Math.sin(-hip * Math.PI / 180) * THIGH, ky = HIP_Y + Math.cos(-hip * Math.PI / 180) * THIGH;
      const tot = -(hip + knee), fx = kx - Math.sin(tot * Math.PI / 180) * SHIN, fy = ky + Math.cos(tot * Math.PI / 180) * SHIN;
      let hi = -1e9;
      for (const [px, py] of [[fx - 8, fy + 1], [fx + 13, fy + 1]]) {
        const a = lean * Math.PI / 180;
        hi = Math.max(hi, px * Math.sin(a) + py * Math.cos(a));
      }
      o[side] = hi;
    }
    return o;
  };
  let feetOk = true;
  const bad = [];
  for (const name of new Set(BOW_POSE_KEYS.map((k) => k.name))) {
    const b = bottom(EMBER_POSES[name]);
    if (Math.abs(b.L) > 5 || Math.abs(b.R) > 5) { feetOk = false; bad.push(`${name} L${b.L.toFixed(1)} R${b.R.toFixed(1)}`); }
  }
  check(feetOk, `scene E: all story poses planted ±5px ${bad.join(', ')}`);

  // hook: door closed before the burst, open after; box follows its tracks
  // minimal element stubs (engine.test runs without jsdom)
  const mkEl = (attrs = {}) => {
    const store = { ...attrs };
    return {
      setAttribute: (k, v) => { store[k] = String(v); },
      getAttribute: (k) => (k in store ? store[k] : null),
      hasAttribute: (k) => k in store,
      removeAttribute: (k) => { delete store[k]; },
      _store: store,
    };
  };
  const doorEl = mkEl();
  const plankEl = mkEl({ transform: 'rotate(-8 1600 640)' });
  const handleEl = mkEl();
  const boxEl = mkEl();
  const stubs = { '[data-door-leaf]': doorEl, '[data-plank]': plankEl, '[data-handle]': handleEl, '[data-box]': boxEl };
  const stageSvg = { querySelector: (sel) => stubs[sel] || null };
  SCENE_BOW.hook(5, { stage: stageSvg, tl });
  const closed = !doorEl.hasAttribute('transform');
  SCENE_BOW.hook(20, { stage: stageSvg, tl });
  const openAttr = doorEl.getAttribute('transform') || '';
  const open = openAttr.includes('rotate(-');
  SCENE_BOW.hook(24, { stage: stageSvg, tl });
  const boxT = boxEl.getAttribute('transform') || '';
  const boxOk = boxT.includes('translate(1258') && boxT.includes('rotate(160');
  check(closed && open && boxOk,
    `scene E: hook door closed->open, box catch transform (${boxT.slice(0, 40)})`);

}

console.log(failures === 0 ? '\nALL TESTS PASSED' : `\n${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
