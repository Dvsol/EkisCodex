// Animation primitives (revision 2) — everything needed to make puppet
// movement feel alive: pose blending, distance-phased gaits (no foot slide),
// follow-through lag, tremor/oscillation, step detection and drop physics.
//
// All functions are pure and time-based so headless rendering stays
// deterministic frame to frame.

import { cubicInOut, cubicOut, cubicIn, sineInOut } from './easing.js';

// ---------------------------------------------------------------- poses

export const POSE_DEFAULTS = {
  lean: 0, neck: 0, neckSX: 1, neckSY: 1,
  liftR: 0, liftL: 0, hipR: 0, hipL: 0, kneeR: 0, kneeL: 0,
  shoulderR: 0, shoulderL: 0, elbowR: 0, elbowL: 0,
};

/** Linear blend between two pose objects (missing keys use defaults). */
export function lerpPose(a, b, u) {
  const keys = new Set([...Object.keys(POSE_DEFAULTS), ...Object.keys(a), ...Object.keys(b)]);
  const out = {};
  for (const k of keys) {
    const av = a[k] ?? POSE_DEFAULTS[k] ?? 0;
    const bv = b[k] ?? POSE_DEFAULTS[k] ?? 0;
    out[k] = u <= 0 ? av : u >= 1 ? bv : av + (bv - av) * u;
  }
  return out;
}

/**
 * Blended pose state from pose keys:
 *   [{ t, name, blend?, ease? }, ...]
 * Transitions interpolate from the previous pose over `blend` seconds so
 * nothing ever snaps between poses.
 */
export function blendPoseAt(POSES, keys, t) {
  if (!keys || !keys.length) return null;
  let i = 0;
  while (i < keys.length - 1 && keys[i + 1].t <= t) i++;
  const cur = keys[i];
  const prev = keys[i - 1];
  const base = POSES[cur.name];
  if (!base) throw new Error(`Unknown pose: ${cur.name}`);
  if (!prev) return { name: cur.name, pose: { ...base } };
  const blend = cur.blend ?? 0.18;
  const u = blend <= 0 ? 1 : Math.min(1, Math.max(0, (t - cur.t) / blend));
  const e = (cur.ease || cubicInOut)(u);
  return {
    name: u >= 1 ? cur.name : `${prev.name}→${cur.name}`,
    pose: lerpPose(POSES[prev.name] || POSE_DEFAULTS, base, e),
    u,
  };
}

// ---------------------------------------------------------------- velocity / lag

/** Backward-difference velocity of a scalar function (stable at t = 0). */
export function velAt(fn, t, dt = 0.1) {
  const t0 = Math.max(0, t - dt);
  const d = t - t0 || dt;
  return (fn(t) - fn(t0)) / d;
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/**
 * Follow-through: head/shoulders/torso lag behind body velocity.
 * Returns additive deltas for a pose object (mutates it).
 */
export function applyFollowThrough(pose, vx, { head = 0.008, arm = 0.007, lean = 0.003 } = {}) {
  pose.neck = (pose.neck || 0) + clamp(-vx * head, -5, 5);
  pose.lean = (pose.lean || 0) + clamp(-vx * lean, -2.5, 2.5);
  const a = clamp(vx * arm, -6, 6);
  pose.shoulderR = (pose.shoulderR || 0) + a;
  pose.shoulderL = (pose.shoulderL || 0) + a;
  return pose;
}

// ---------------------------------------------------------------- oscillation

/** Two-frequency tremor for strain / shaking (deterministic). */
export function tremor(t, { amp = 2, freq = 16, seed = 0 } = {}) {
  return amp * (Math.sin(t * freq + seed) * 0.6 + Math.sin(t * freq * 1.67 + seed * 2.3) * 0.4);
}

/** Windowed sine with smooth fade in/out — for shakes, pumps, windmills. */
export function osc(t, from, to, freq, amp, phase = 0) {
  if (t < from || t > to) return 0;
  const u = (t - from) / (to - from);
  const env = Math.sqrt(Math.sin(Math.PI * u));
  return amp * env * Math.sin(u * freq * Math.PI * 2 * (to - from) + phase);
}

// ---------------------------------------------------------------- gaits
// Gait phases are driven by DISTANCE TRAVELLED (cycles = Δx / stride),
// so planted feet stay planted — no sliding when the character accelerates
// or slows down.

/** Sprint cycle (phase in full cycles: 1 cycle = 2 steps). */
export function runPose(phase) {
  const p = phase * Math.PI * 2;
  const sR = Math.sin(p);
  const sL = Math.sin(p + Math.PI);
  return {
    shoulderR: -14 + 48 * sL,
    elbowR: -62 + 12 * sR,
    shoulderL: 14 - 48 * sR,
    elbowL: 62 - 12 * sL,
    hipR: 38 * sR,
    kneeR: -8 - 40 * Math.max(0, sR),
    hipL: 38 * sL,
    kneeL: -8 - 40 * Math.max(0, sL),
    liftR: 22 * Math.max(0, sR),
    liftL: 22 * Math.max(0, sL),
    neck: 2 * Math.sin(2 * p),
  };
}

/** Relaxed walk cycle (phase in full cycles). */
export function walkGait(phase) {
  const p = phase * Math.PI * 2;
  const sR = Math.sin(p);
  const sL = Math.sin(p + Math.PI);
  return {
    shoulderR: -7 + 14 * sL,
    elbowR: -8,
    shoulderL: 7 + 14 * sR,
    elbowL: 8,
    hipR: 18 * sR,
    kneeR: 16 * Math.max(0, sR),
    hipL: 18 * sL,
    kneeL: 16 * Math.max(0, sL),
    liftR: 8 * Math.max(0, sR),
    liftL: 8 * Math.max(0, sL),
    neck: 1.5 * Math.sin(2 * p),
  };
}

/** Cautious sneak cycle (phase in full cycles). */
export function sneakGait(phase) {
  const p = phase * Math.PI * 2;
  const sR = Math.sin(p);
  const sL = Math.sin(p + Math.PI);
  return {
    shoulderR: -34 + 7 * Math.sin(2 * p),
    elbowR: -52,
    shoulderL: 30 - 7 * Math.sin(2 * p),
    elbowL: 50,
    hipR: 12 * sR,
    kneeR: -22 - 8 * Math.max(0, sR),
    hipL: 12 * sL,
    kneeL: -20 - 8 * Math.max(0, sL),
    liftR: 6 * Math.max(0, sR),
    liftL: 6 * Math.max(0, sL),
    neck: 3 * Math.sin(p),
  };
}

/** World-space stride (px per full cycle: 2 steps) for each gait. */
export const STRIDE = { run: 214, walk: 116, sneak: 66 };

// Convert a {from, gait, stride, x} action into a gait pose whose cycle is
// driven by DISTANCE TRAVELLED (phase = dx / stride), so planted feet stay
// planted — no sliding — and stopping x freezes the cycle mid-stance.
export function gaitPose(action) {
  const gait = action.gait || 'walk';
  const stride = action.stride || STRIDE[gait] || 116;
  const x = Number.isFinite(action.x) ? action.x : 0;
  const from = Number.isFinite(action.from) ? action.from : 0;
  const cyc = (x - from) / stride;
  const base = gait === 'run' ? runPose(cyc) : gait === 'sneak' ? sneakGait(cyc) : walkGait(cyc);
  if (action.legsOnly) {
    // keep the arms of the blended pose (carrying, windmilling, reaching)
    const legs = {};
    for (const k of ['hipR', 'hipL', 'kneeR', 'kneeL', 'liftR', 'liftL']) legs[k] = base[k];
    return Object.assign(legs, { phase: cyc, gait });
  }
  return Object.assign({}, base, { phase: cyc, gait });
}

export function phaseWalkPose(action) {
  return gaitPose(action);
}

/**
 * Footfall contact times for a character moving along x between t0..t1.
 * xAt: fn(t) -> world x. Returns sorted times (one per step contact).
 */
export function stepTimes(xAt, stride, t0, t1, { hz = 240, offset = 0 } = {}) {
  const out = [];
  const dt = 1 / hz;
  const x0 = xAt(t0) + offset;
  let nextK = 1;
  for (let t = t0; t <= t1 + 1e-9; t += dt) {
    const dist = xAt(t) - x0;
    while (dist >= nextK * (stride / 2)) {
      out.push(t);
      nextK++;
      if (out.length > 40) return out;
    }
  }
  return out;
}

// ---------------------------------------------------------------- drop physics

/**
 * Drop with bounces. Options:
 *   start: fall start time
 *   y0:    starting y (bottom of object)
 *   ground:y of rest surface
 *   impacts: [{ t, h, dur, squash }] chained bounces — impact i ends at
 *            impacts[i+1].t (or start+dur of last)
 * Returns { y, squash, spinning? } — squash pulses below 1 at contacts.
 */
export function dropTrajectory({ start, y0, ground, impacts = [] }) {
  return (t) => {
    let y = y0;
    let squash = 1;

    if (t < start) return { y: y0, squash: 1 };

    // initial fall
    const first = impacts[0];
    const land0 = first ? first.t : start + 0.5;
    if (t < land0) {
      const u = Math.min(1, (t - start) / Math.max(0.01, land0 - start));
      y = y0 + (ground - y0) * u * u; // gravity: accelerate toward the ground
      return { y, squash: 1 };
    }

    // bounce chain
    for (let i = 0; i < impacts.length; i++) {
      const im = impacts[i];
      const end = im.dur ? im.t + im.dur : (impacts[i + 1] ? impacts[i + 1].t : im.t + 0.3);
      if (t < end) {
        // clamp: between bounces the object rests ON the ground (u<0 would
        // push it below); inside the window it follows the parabola.
        const u = Math.max(0, Math.min(1, (t - im.t) / Math.max(0.01, end - im.t)));
        y = ground - im.h * 4 * u * (1 - u); // parabola up and back down
        break;
      }
      if (i === impacts.length - 1) y = ground; // settled
    }

    // contact squash pulses
    for (const im of impacts) {
      const w = 0.17;
      if (t >= im.t && t <= im.t + w) {
        const v = (t - im.t) / w;
        const s = im.squash ?? 0.16;
        squash = Math.min(squash, 1 - s * Math.sin(Math.PI * v));
      }
    }
    return { y, squash };
  };
}

/** Inverse: squash pulse helper for characters landing (returns sy). */
export function landPulse(t, at, { depth = 0.16, w = 0.22 } = {}) {
  if (t < at || t > at + w) return 1;
  const v = (t - at) / w;
  return 1 - depth * Math.sin(Math.PI * v);
}

export { clamp, cubicInOut, cubicOut, cubicIn, sineInOut };
