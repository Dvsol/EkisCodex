// Camera model.
//
// The stage is authored in world coordinates (1920 x 1080). Each layer has a
// depth d (0 = infinitely far, 1 = character plane, >1 = foreground).
//
// Screen position of a world point p on a layer with depth d:
//
//   screen = z_d * p + C - z_d * F - pan * d
//
// where z_d = 1 + (zoom - 1) * d   (near layers zoom more => depth parallax)
//       F   = focus point (world coords the camera aims at)
//       C   = stage centre (960, 540)
//       pan = camera pan offset in world units
//
// Implemented as the SVG transform: translate(Tx, Ty) scale(z_d)
// with Tx = C.x - z_d * F.x - pan.x * d, Ty likewise.

export const STAGE_W = 1920;
export const STAGE_H = 1080;
export const CENTER_X = STAGE_W / 2;
export const CENTER_Y = STAGE_H / 2;

/** Sampled camera state. */
export function sampleCamera(timeline, t) {
  return {
    zoom: timeline.sample('camZoom', t),
    focusX: timeline.sample('camFocusX', t),
    focusY: timeline.sample('camFocusY', t),
    panX: timeline.sample('camPanX', t),
    panY: timeline.sample('camPanY', t),
  };
}

/** Apply a camera state to a list of { el, depth } layers. */
export function applyCamera(layers, cam) {
  for (const layer of layers) {
    const d = layer.depth;
    const z = 1 + (cam.zoom - 1) * d;
    const tx = CENTER_X - z * cam.focusX - cam.panX * d;
    const ty = CENTER_Y - z * cam.focusY - cam.panY * d;
    layer.el.setAttribute('transform', `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${z.toFixed(4)})`);
  }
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
