// Headless smoke test: builders must produce valid-looking markup, the
// timeline must sample cleanly, and the camera must never expose the void
// (world coords outside 0..1920 / 0..1080) at any time t.

import { buildMira, buildMiraHead, POSES, MIRA_META, walkPose, idleBreath } from '../js/characters/mira.js';
import { buildBolt, BOLT_META } from '../js/characters/bolt.js';
import { buildBedroom } from '../js/environments/bedroom.js';
import { buildScene, SHOTS, DURATION, FPS } from '../js/storyboard/scene15.js';
import { applyCamera, sampleCamera, STAGE_W, STAGE_H } from '../js/engine/camera.js';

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
for (const [k, v] of Object.entries(env)) {
  check(v.length > 200 && !v.includes('NaN') && !v.includes('undefined'), `environment layer ${k}`);
}
check(env.wall.includes('fill-rule="evenodd"'), 'wall has window hole');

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
check(['stride', 'wave', 'cheer'].every((p) => Object.keys(POSES).includes(p)), 'required poses exist');
check(MIRA_META.expressions.length === 5, '5 expressions');
check(MIRA_META.poses.length === 5, '5 poses');
check(SHOTS.length === 6, '6 storyboard shots');

const actionsSeen = new Set();
for (let i = 0; i <= DURATION * FPS; i++) tl.activeActions(i / FPS).forEach((a) => actionsSeen.add(a.name));
['walk', 'wave', 'jump', 'boltSpin'].forEach((a) => check(actionsSeen.has(a), `action window present: ${a}`));

// ---------------------------------------------------------------- camera safety
console.log('\n— camera coverage —');
// Only full-coverage backdrop layers must cover the frame at every time.
// Sparse layers (furniture, cast, foreground props) are *supposed* to show
// the backdrop through their gaps — that is correct compositing.
const layers = [
  { name: 'sky', depth: 0.15, minX: -500, maxX: 2420, minY: -400, maxY: 1480 },
  { name: 'wall', depth: 0.45, minX: -300, maxX: 2220, minY: -300, maxY: 1380 },
  { name: 'floor', depth: 0.9, minX: -300, maxX: 2220, minY: 660, maxY: 1380 },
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
  const zw = 1 + (cam.zoom - 1) * 0.45;
  const txw = STAGE_W / 2 - zw * cam.focusX - cam.panX * 0.45;
  const tyw = STAGE_H / 2 - zw * cam.focusY - cam.panY * 0.45;
  const zs = 1 + (cam.zoom - 1) * 0.15;
  const txs = STAGE_W / 2 - zs * cam.focusX - cam.panX * 0.15;
  const tys = STAGE_H / 2 - zs * cam.focusY - cam.panY * 0.15;
  // hole corners in wall coords -> screen -> sky coords
  for (const [hx, hy] of [[1160, 150], [1560, 150], [1160, 480], [1560, 480]]) {
    const sx = txw + zw * hx;
    const sy = tyw + zw * hy;
    const skx = (sx - txs) / zs;
    const sky = (sy - tys) / zs;
    if (skx < -500 || skx > 2420 || sky < -400 || sky > 1480) holeClean = false;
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

console.log(failures === 0 ? '\nALL TESTS PASSED' : `\n${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
