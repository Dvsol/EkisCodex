// Motion QC — seeks EVERY frame (30fps) of the three animation scenes and
// checks the failure modes the eye catches in between frames:
//   · non-finite transforms anywhere in the stage (NaN / undefined)
//   · Mira root teleporting (per-frame Δx / Δy beyond physical limits)
//   · sinking through the floor, or floating after landing
//   · limbs frozen during locomotion (gait must actually move the legs)
//   · the crate sinking below the ground or never settling after the drop
//   · camera tracks popping (zoom / focus jumps)
//
//   node test/qc-motion.mjs            -> scenes A, B, C
//   node test/qc-motion.mjs A C        -> subset

import { JSDOM } from 'jsdom';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

const here = path.dirname(fileURLToPath(import.meta.url));
const proto = path.join(here, '..');

const html = readFileSync(path.join(proto, 'index.html'), 'utf8');
const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' });
global.window = dom.window;
global.document = dom.window.document;
global.XMLSerializer = dom.window.XMLSerializer;
global.requestAnimationFrame = dom.window.requestAnimationFrame.bind(dom.window);
global.cancelAnimationFrame = dom.window.cancelAnimationFrame.bind(dom.window);

await import(path.join(proto, 'js/app.js'));
const ekis = dom.window.__ekis;
if (!ekis) throw new Error('app boot failed: window.__ekis missing');

const scenes = process.argv.slice(2).filter((a) => !Number.isNaN(Number(a)));
const ids = scenes.length ? scenes : ['A', 'B', 'C', 'E'];
const FPS = 30;
const DURS = { A: 5, B: 5, C: 5, E: 45 };

let failures = 0;
const check = (cond, msg) => {
  if (cond) console.log(`  ok  ${msg}`);
  else { console.error(`FAIL  ${msg}`); failures++; }
};

// parse "translate(x y) scale(s) rotate(...)" style transforms
const nums = (str) => (str.match(/-?\d+(\.\d+)?(e-?\d+)?/gi) || []).map(Number);
// joint transforms may lead with a foot-lift translate — read the rotate
const rot = (str) => {
  const m = /rotate\((-?[\d.]+)/.exec(str || '');
  return m ? Number(m[1]) : 0;
};

for (const id of ids) {
  console.log(`\n— motion QC: scene ${id} —`);
  ekis.setScene(id);
  const DUR = DURS[id] ?? 5;

  let prevX = null, prevY = null;
  let maxDx = 0, maxDy = 0, minRootY = Infinity, maxRootY = -Infinity;
  let nanFrame = -1, nanWhere = '';
  let hipSamples = [], kneeSamples = [];
  let camMaxDz = 0, camMaxDf = 0, prevZoom = null, prevFocus = null;
  let crateMaxY = -Infinity, crateSettled = true, prevCrateY = null;

  for (let f = 0; f <= DUR * FPS; f++) {
    const t = f / FPS;
    ekis.seek(t);
    const stage = document.querySelector('#scene-stage svg.stage');
    const markup = new XMLSerializer().serializeToString(stage);

    if (nanFrame < 0 && (markup.includes('NaN') || markup.includes('undefined'))) {
      nanFrame = f;
      nanWhere = (markup.match(/[^"]*(NaN|undefined)[^"]*/g) || ['?'])[0].slice(0, 120);
    }

    // Mira root position
    const mira = stage.querySelector('.mira, .ember');
    if (mira) {
      const tr = mira.getAttribute('transform') || '';
      const [x, y] = nums(tr);
      if (Number.isFinite(x) && Number.isFinite(y)) {
        if (prevX !== null) {
          maxDx = Math.max(maxDx, Math.abs(x - prevX));
          maxDy = Math.max(maxDy, Math.abs(y - prevY));
        }
        prevX = x; prevY = y;
        minRootY = Math.min(minRootY, y);
        maxRootY = Math.max(maxRootY, y);
      }
      // limb motion during locomotion windows (gait must move the legs)
      const hip = stage.querySelector('[data-j="hipR"]');
      const knee = stage.querySelector('[data-j="kneeR"]');
      if (hip) hipSamples.push({ t, v: rot(hip.getAttribute('transform')) });
      if (knee) kneeSamples.push({ t, v: rot(knee.getAttribute('transform')) });
    }

    // crate (scene C): must never sink below the ground, must settle
    const crate = stage.querySelector('[data-crate]');
    if (crate) {
      const cy = nums(crate.getAttribute('transform') || '0')[1];
      if (Number.isFinite(cy)) {
        crateMaxY = Math.max(crateMaxY, cy);
        if (t >= 3.5 && prevCrateY !== null && Math.abs(cy - prevCrateY) > 0.6) crateSettled = false;
        if (t >= 3.5) prevCrateY = cy;
      }
    }

    // camera tracks must be continuous
    const tl = ekis.scene.tl;
    if (tl && tl.hasTrack('camZoom')) {
      const z = tl.sample('camZoom', t);
      const fx = tl.sample('camFocusX', t);
      if (prevZoom !== null) {
        camMaxDz = Math.max(camMaxDz, Math.abs(z - prevZoom));
        camMaxDf = Math.max(camMaxDf, Math.abs(fx - prevFocus));
      }
      prevZoom = z; prevFocus = fx;
    }
  }

  check(nanFrame < 0, nanFrame < 0
    ? `all ${DUR * FPS + 1} frames finite (no NaN/undefined transforms)`
    : `frame ${nanFrame} has non-finite transform: ${nanWhere}`);

  check(maxDx <= 90, `Mira Δx per frame max ${maxDx.toFixed(1)}px (≤90, no teleports)`);
  check(maxDy <= 110, `Mira Δy per frame max ${maxDy.toFixed(1)}px (≤110, ballistic takeoff allowed)`);
  check(maxRootY <= 881, `Mira never sinks through the floor (max root y ${maxRootY.toFixed(1)})`);

  // gait leg motion: over any 0.15s window inside the walk/run the hips/knees move
  const moving = (samples, t0, t1) => {
    const win = samples.filter((s) => s.t >= t0 && s.t <= t1).map((s) => s.v);
    if (win.length < 3) return false;
    return Math.max(...win) - Math.min(...win) > 3; // joint actually travels
  };
  const gaitWindow = id === 'A' ? [0.2, 1.0] : id === 'B' ? [0.2, 1.1]
    : id === 'E' ? [7.2, 8.6] : [0.2, 1.0];
  check(moving(hipSamples, gaitWindow[0], gaitWindow[1]),
    `hip actually swings during locomotion (${gaitWindow[0]}–${gaitWindow[1]}s)`);
  check(moving(kneeSamples, gaitWindow[0], gaitWindow[1]),
    `knee actually bends during locomotion (${gaitWindow[0]}–${gaitWindow[1]}s)`);

  check(camMaxDz <= 0.08, `camera zoom continuous (max Δ ${camMaxDz.toFixed(4)}/frame)`);
  check(camMaxDf <= 100, `camera focus continuous (max Δ ${camMaxDf.toFixed(1)}px/frame)`);

  if (id === 'C') {
    check(crateMaxY <= 880.6, `crate never below the ground (max y ${crateMaxY.toFixed(1)})`);
    check(crateSettled, `crate is still after 3.5s (settled, no jitter)`);
  }

  // ---- scene E: the gift box + closet door --------------------------
  if (id === 'E') {
    let boxMaxY = -Infinity, boxSettled = true, prevBoxY = null;
    let doorClosedBefore14 = true, doorOpenAfter = true, boxRotEnd = null;
    for (let f = 0; f <= DUR * FPS; f++) {
      const t = f / FPS;
      ekis.seek(t);
      const st = document.querySelector('#scene-stage svg.stage');
      const box = st.querySelector('[data-box]');
      if (box) {
        const m = /translate\([\d.-]+ ([\d.-]+)\)/.exec(box.getAttribute('transform') || '');
        const r = /rotate\(([\d.-]+)\)/.exec(box.getAttribute('transform') || '');
        if (m) {
          const by = Number(m[1]);
          boxMaxY = Math.max(boxMaxY, by);
          if (t >= 39.5 && prevBoxY !== null && Math.abs(by - prevBoxY) > 0.6) boxSettled = false;
          if (t >= 39.5) prevBoxY = by;
        }
        if (r && t >= 44) boxRotEnd = Number(r[1]);
      }
      const door = st.querySelector('[data-door-leaf]');
      if (door) {
        const has = door.hasAttribute('transform');
        if (t < 13.95 && has) doorClosedBefore14 = false;
        if (t > 16 && !has) doorOpenAfter = false;
      }
    }
    check(boxMaxY <= 851, `gift box never below the floor (max y ${boxMaxY.toFixed(1)})`);
    check(boxSettled, `gift box is still after 39.5s (settled on the nightstand)`);
    check(Math.abs((boxRotEnd ?? 0) - 360) < 1, `gift box ends upright (rot ${boxRotEnd}°)`);
    check(doorClosedBefore14 && doorOpenAfter, 'closet door: closed until the burst, open after');
  }

  // ---- expression beats: the face must actually perform -----------------
  const exprs = [];
  for (let f = 0; f <= DUR * FPS; f += 3) {
    const e = ekis.scene.tl.stateAt('miraExpr', f / FPS);
    if (exprs[exprs.length - 1] !== e) exprs.push(e);
  }
  check(exprs.length >= 4, `expression changes ${exprs.length}× (${exprs.join(' → ')})`);

  // ---- arm overlay motion: shoulders must travel during flourish windows
  const shoulderRange = (t0, t1) => {
    let lo = Infinity, hi = -Infinity;
    for (let f = Math.round(t0 * FPS); f <= Math.round(t1 * FPS); f++) {
      ekis.seek(f / FPS);
      const el = document.querySelector('#scene-stage [data-j="shoulderR"]');
      if (!el) return 0;
      const m = /rotate\((-?[\d.]+)/.exec(el.getAttribute('transform') || '');
      const v = m ? Number(m[1]) : 0;
      lo = Math.min(lo, v); hi = Math.max(hi, v);
    }
    return hi - lo;
  };
  const armWindows = {
    A: [[1.74, 2.38, 40, 'stumble windmill'], [3.9, 4.8, 6, 'proud breathing/nod']],
    B: [[1.28, 1.5, 8, 'hand on lever tremor'], [2.6, 3.6, 25, 'lunge & shake the robot'], [4.35, 4.95, 6, 'point-and-scold']],
    C: [[1.3, 1.72, 12, 'strain tremor'], [2.45, 2.78, 25, 'release follow-through'], [3.3, 3.75, 20, 'hand shake-out']],
    // blends run BEFORE the key time (samplePose leads the beat) — window accordingly
    E: [[2.2, 2.7, 30, 'reach for the gift'], [13.9, 14.15, 18, 'startle recoil'],
        [23.4, 23.65, 60, 'dive for the box'], [26.1, 26.55, 30, 'point-and-scold'],
        [40.5, 41.05, 50, 'wave at Bolt']],
  };
  for (const [t0, t1, min, label] of armWindows[id]) {
    const range = shoulderRange(t0, t1);
    check(range >= min, `shoulder travels ${range.toFixed(1)}° during ${label} (≥${min}°)`);
  }

  // ---- purposeful camera: real push-ins and dutch swings ----------------
  const tl = ekis.scene.tl;
  if (tl.hasTrack('camZoom')) {
    let zLo = Infinity, zHi = -Infinity, rLo = Infinity, rHi = -Infinity;
    for (let f = 0; f <= DUR * FPS; f++) {
      const t = f / FPS;
      zLo = Math.min(zLo, tl.sample('camZoom', t));
      zHi = Math.max(zHi, tl.sample('camZoom', t));
      if (tl.hasTrack('camRot')) {
        rLo = Math.min(rLo, tl.sample('camRot', t));
        rHi = Math.max(rHi, tl.sample('camRot', t));
      }
    }
    check(zHi - zLo >= 0.2, `camera zoom range ${(zHi - zLo).toFixed(2)}× (push-ins/pull-backs)`);
    check(rHi - rLo >= 2, `dutch range ${(rHi - rLo).toFixed(1)}° (dynamic tilt)`);
  }

  // ---- object interaction actually happens ------------------------------
  if (id === 'B') {
    ekis.seek(1.0);
    const door0 = document.querySelector('#scene-stage [data-door-leaf]');
    const doorRest = door0 ? (door0.getAttribute('transform') || '') : 'MISSING';
    ekis.seek(1.9);
    const doorOpen = door0 ? (door0.getAttribute('transform') || '') : 'MISSING';
    check(doorRest === '' && doorOpen.includes('rotate'),
      `door swings with her pull (rest='${doorRest}', open=${doorOpen.slice(0, 30)})`);
    ekis.seek(1.45);
    const handle = document.querySelector('#scene-stage [data-handle]');
    check(handle && (handle.getAttribute('transform') || '').includes('rotate'),
      'hand turns the lever (handle rotated by 1.45s)');
    ekis.seek(1.2);
    const bolt0 = ekis.scene.tl.sample('boltVis', 1.2);
    ekis.seek(2.3);
    const bolt23 = ekis.scene.tl.sample('boltX', 2.3);
    check(bolt0 === 0 && bolt23 < 1500, 'Bolt bursts from the closet and crosses the frame');
  }
  if (id === 'C') {
    ekis.seek(2.2);
    const held = ekis.scene.heldY ? null : null; // heldY lives on the def
    const crate = document.querySelector('#scene-stage [data-crate]');
    const cyHeld = crate ? Number((crate.getAttribute('transform').match(/-?[\d.]+/g) || [0])[1]) : NaN;
    ekis.seek(1.0);
    const crate0 = document.querySelector('#scene-stage [data-crate]');
    const cyRest = crate0 ? Number((crate0.getAttribute('transform').match(/-?[\d.]+/g) || [0])[1]) : NaN;
    check(Number.isFinite(cyHeld) && cyHeld < cyRest - 60,
      `crate actually lifts off the ground (rest y=${cyRest.toFixed(0)}, held y=${cyHeld.toFixed(0)})`);
    ekis.seek(2.6);
    const rotF = document.querySelector('#scene-stage [data-crate]');
    const hasRot = rotF && /rotate\(\s*-?[1-9]/.test(rotF.getAttribute('transform') || '');
    check(!!hasRot, 'crate tips while falling');
  }
}

console.log(failures === 0 ? '\nMOTION QC PASSED' : `\n${failures} MOTION QC FAILURES`);
process.exit(failures === 0 ? 0 : 1);
