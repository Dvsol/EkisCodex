// Camera model (v2 — adds Dutch-angle rotation).
//
// The stage is authored in world coordinates (1920 x 1080). Each layer has a
// depth d (0 = infinitely far, 1 = character plane, >1 = foreground).
//
// Per layer:
//   z_d      = 1 + (zoom - 1) * d + |rot| * 0.014   (depth parallax + rotation overscan)
//   tx, ty   = C - z_d * F - pan * d
//   transform= translate(C) rotate(rot) translate(-C) translate(tx, ty) scale(z_d)
//
// rot is in degrees, applied about the stage centre (cinematic Dutch angle).
// The overscan term guarantees the backdrop still covers the frame while tilted.

export const STAGE_W = 1920;
export const STAGE_H = 1080;
export const CENTER_X = STAGE_W / 2;
export const CENTER_Y = STAGE_H / 2;

/** Sampled camera state (plus optional procedural shake offsets). */
export function sampleCamera(timeline, t) {
  const rot = timeline.hasTrack('camRot') ? timeline.sample('camRot', t) : 0;

  // Impact shake: the optional 'shake' track holds event keys {t, v: amp}.
  // Each key fires one decaying shake (0.45s, or key.dur) starting at key.t.
  let shakeX = 0;
  let shakeY = 0;
  let shakeRot = 0;
  if (timeline.hasTrack('shake')) {
    for (const k of timeline.tracks.shake.keys) {
      if (k.v <= 0) continue;
      const s = shakeAt(t, k.t, k.t + (k.dur ?? 0.45), k.v);
      shakeX += s.x;
      shakeY += s.y;
      shakeRot += s.rot;
    }
  }

  return {
    zoom: timeline.sample('camZoom', t),
    focusX: timeline.sample('camFocusX', t),
    focusY: timeline.sample('camFocusY', t),
    panX: timeline.sample('camPanX', t),
    panY: timeline.sample('camPanY', t),
    rot,
    shakeX,
    shakeY,
    shakeRot,
  };
}

/** Apply a camera state to a list of { el, depth } layers. */
export function applyCamera(layers, cam) {
  const rot = cam.rot + cam.shakeRot;
  const rotPart = rot
    ? `translate(${CENTER_X} ${CENTER_Y}) rotate(${rot.toFixed(3)}) translate(${-CENTER_X} ${-CENTER_Y}) `
    : '';
  const over = Math.abs(rot) * 0.014;
  for (const layer of layers) {
    const d = layer.depth;
    const z = 1 + (cam.zoom - 1) * d + over;
    const tx = CENTER_X - z * cam.focusX - (cam.panX + cam.shakeX) * d;
    const ty = CENTER_Y - z * cam.focusY - (cam.panY + cam.shakeY) * d;
    layer.el.setAttribute(
      'transform',
      `${rotPart}translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${z.toFixed(4)})`
    );
  }
}

/** Decaying shake envelope for impact moments. */
export function shakeAt(t, from, to, amp) {
  if (t < from || t >= to) return { x: 0, y: 0, rot: 0 };
  const u = (t - from) / (to - from);
  const env = amp * Math.pow(1 - u, 1.6);
  const s = (f, p) => Math.sin(t * f + p);
  return {
    x: env * (s(61, 0.4) * 0.7 + s(37, 2.1) * 0.3),
    y: env * (s(53, 1.7) * 0.7 + s(29, 0.2) * 0.3),
    rot: env * 0.06 * (s(47, 3.0) * 0.6 + s(23, 1.1) * 0.4),
  };
}

/** Which named camera move is active at time t (for HUD / shot list). */
export function cameraMoveAt(shots, t) {
  for (const s of shots) {
    if (t >= s.from && t < s.to) return s.camera;
  }
  return shots[shots.length - 1].camera;
}

export function shotAt(shots, t) {
  for (const s of shots) {
    if (t >= s.from && t < s.to) return s;
  }
  return shots[shots.length - 1];
}
