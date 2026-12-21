// SCENE B — "Closet Surprise" (5s): two characters interacting in a richly
// illustrated environment. Mira crosses her sunlit bedroom; the barricaded
// closet bursts open and Bolt springs out — shock, wave-back, a celebratory flip.

import { Timeline } from '../engine/timeline.js';
import { cubicInOut, cubicOut, cubicIn, sineInOut } from '../engine/easing.js';

export const SHOTS = [
  { id: 'B1', name: 'The Approach', from: 0, to: 1.2,
    camera: 'Gentle track right (focusX 560→640, zoom 0.98→1.0)',
    action: 'Mira strolls toward the closet — then the plank rattles' },
  { id: 'B2', name: 'The Pop-Out', from: 1.2, to: 2.1,
    camera: 'Whip to the closet + push-in (focusX→1300, zoom→1.14, shake)',
    action: 'Door bursts open — Bolt springs out with a squash-pop; Mira recoils' },
  { id: 'B3', name: 'Wave Back', from: 2.1, to: 3.6,
    camera: 'Drift left following Bolt (focusX 1150→1000)',
    action: 'Mira waves; sparkle burst; Bolt floats across the room, hovering' },
  { id: 'B4', name: 'The Flip', from: 3.6, to: 5.0,
    camera: 'Slow push-in (zoom→1.16) settling center',
    action: 'Bolt loops a mid-air flip with a heart emote; Mira cheers' },
];

export const SCENE = {
  id: 'B',
  label: 'B · Closet Surprise',
  env: 'bedroom',
  duration: 5,
  SHOTS,

  build() {
    const tl = new Timeline(5);

    // ---- camera --------------------------------------------------------
    tl.track('camZoom', [
      { t: 0, v: 0.98 },
      { t: 1.2, v: 1.0, ease: sineInOut },
      { t: 1.6, v: 1.14, ease: cubicOut },
      { t: 2.6, v: 1.1 },
      { t: 4.5, v: 1.16, ease: cubicInOut },
      { t: 5, v: 1.16 },
    ])
      .track('camFocusX', [
        { t: 0, v: 560 },
        { t: 1.0, v: 640, ease: sineInOut },
        { t: 1.6, v: 1330, ease: cubicOut }, // whip to the closet
        { t: 2.4, v: 1150, ease: cubicInOut },
        { t: 3.6, v: 1010, ease: sineInOut },
        { t: 4.6, v: 930, ease: cubicInOut },
        { t: 5, v: 930 },
      ])
      .track('camFocusY', [
        { t: 0, v: 560 },
        { t: 5, v: 585, ease: sineInOut },
      ])
      .track('camPanX', [
        { t: 0, v: -20 },
        { t: 1.2, v: -10, ease: sineInOut },
        { t: 2.2, v: 30, ease: cubicOut },
        { t: 4.6, v: 8, ease: cubicInOut },
        { t: 5, v: 8 },
      ])
      .track('camPanY', [{ t: 0, v: 0 }])
      .track('camRot', [
        { t: 0, v: 0 },
        { t: 1.45, v: -2.2, ease: cubicOut },
        { t: 2.3, v: 0.9 },
        { t: 3.4, v: 0, ease: cubicInOut },
        { t: 5, v: 0 },
      ])
      .track('shake', [{ t: 1.2, v: 5 }, { t: 1.52, v: 7, dur: 0.4 }]);

    // ---- Mira ----------------------------------------------------------
    tl.track('miraX', [
      { t: 0, v: 330 },
      { t: 0.9, v: 560, ease: cubicOut },
      { t: 5, v: 560 },
    ])
      .track('miraY', [
        { t: 0, v: 880 },
        { t: 1.66, v: 880 },
        { t: 1.76, v: 850, ease: cubicOut }, // startle hop
        { t: 1.9, v: 880, ease: cubicIn },
        { t: 5, v: 880 },
      ])
      .track('miraScale', [{ t: 0, v: 1 }, { t: 5, v: 1 }])
      .track('miraSquash', [
        { t: 0, v: 1 },
        { t: 1.9, v: 1 },
        { t: 1.99, v: 0.88, ease: cubicOut },
        { t: 2.16, v: 1, ease: cubicInOut },
        { t: 5, v: 1 },
      ])
      .track('fade', [
        { t: 0, v: 1 },
        { t: 0.3, v: 0, ease: cubicOut },
        { t: 4.65, v: 0 },
        { t: 5, v: 1, ease: cubicIn },
      ]);

    tl.state('miraPose', [
      { t: 0, v: 'stride' },
      { t: 0.95, v: 'point' },
      { t: 1.62, v: 'shock' },
      { t: 2.15, v: 'wave' },
      { t: 3.35, v: 'idle' },
      { t: 4.0, v: 'cheer' },
      { t: 4.72, v: 'idle' },
    ]).state('miraExpr', [
      { t: 0, v: 'neutral' },
      { t: 1.05, v: 'happy' },
      { t: 1.6, v: 'shocked' },
      { t: 2.12, v: 'happy' },
      { t: 4.66, v: 'neutral' },
    ]);

    tl.action({ name: 'walk', from: 0, to: 0.9, freq: 2.7 })
      .action({ name: 'wave', from: 2.15, to: 3.3, freq: 1.4 })
      .action({ name: 'flail', from: 1.66, to: 2.08, amp: 0.9 });

    // ---- Bolt ----------------------------------------------------------
    tl.track('boltVis', [
      { t: 0, v: 0 },
      { t: 1.47, v: 0 },
      { t: 1.5, v: 1 },
      { t: 5, v: 1 },
    ])
      .track('boltX', [
        { t: 0, v: 1745 },
        { t: 1.5, v: 1745 },
        { t: 2.05, v: 1318, ease: cubicOut },
        { t: 3.4, v: 1058, ease: sineInOut },
        { t: 5, v: 1038, ease: sineInOut },
      ])
      .track('boltY', [
        { t: 0, v: 872 },
        { t: 1.5, v: 872 },
        { t: 2.05, v: 854, ease: cubicOut },
        { t: 5, v: 864, ease: sineInOut },
      ])
      .track('boltScale', [{ t: 0, v: 1 }, { t: 5, v: 1 }]);

    tl.state('boltExpr', [
      { t: 0, v: 'neutral' },
      { t: 1.5, v: 'happy' },
    ])
      .action({ name: 'boltBob', from: 1.55, to: 5 })
      .action({ name: 'boltSpin', from: 3.85, to: 4.32 });

    return { tl };
  },

  fx: [
    { type: 'ambientMotes', layer: 'fx-fg', params: { count: 20 }, from: 0, to: 5 },
    { type: 'windStreaks', layer: 'fx-mid', params: { count: 5, color: '#fff3cf', opacity: 0.6 }, from: 1.5, to: 1.95 },
    { type: 'dustPuff', layer: 'fx-mid', params: { cx: 1706, cy: 806, seed: 13 }, from: 1.5, to: 2.15 },
    { type: 'sparkles', layer: 'fx-mid', params: { cx: 566, cy: 700, count: 8, seed: 5 }, from: 2.15, to: 2.9 },
    { type: 'sparkles', layer: 'fx-mid', params: { cx: 1060, cy: 790, count: 5, seed: 9 }, from: 3.95, to: 4.65 },
    { type: 'emotePop', layer: 'fx-mid', params: { cx: 1044, cy: 760, kind: 'heart', seed: 4 }, from: 4.05, to: 4.8 },
  ],

  // ---- per-frame scene logic ------------------------------------------
  hook(t, { stage }) {
    // closet door bursts open, then holds (the barricade plank swings with it)
    const plank = stage.querySelector('[data-plank]');
    const door = stage.querySelector('[data-door-leaf]');
    if (door) {
      let a = 0;
      if (t >= 1.18) {
        const open = Math.min(1, (t - 1.18) / 0.32);
        a = -36 * (1 - Math.pow(1 - open, 3)); // ease-out swing
        if (t > 1.5) a = -36 + 3 * Math.exp(-(t - 1.5) * 6) * Math.cos((t - 1.5) * 24); // settle wobble
        if (t > 4.6) a = -36;
      }
      if (t < 1.18) {
        door.removeAttribute('transform');
        if (plank) plank.setAttribute('transform', 'rotate(-8 1600 640)');
      } else {
        door.setAttribute('transform', `rotate(${a.toFixed(2)} 1630 652)`);
        if (plank) plank.setAttribute('transform', `rotate(-8 1600 640) rotate(${a.toFixed(2)} 1630 652)`);
      }
    }

    // light flooding out of the closet grows as the door opens
    const crack = stage.querySelector('[data-closet-crack]');
    if (crack) {
      const open = t < 1.18 ? 0 : Math.min(1, (t - 1.18) / 0.32);
      crack.setAttribute('opacity', (0.75 + 0.35 * open).toFixed(2));
    }

    // plant + lamp idle life
    const plant = stage.querySelector('[data-plant]');
    if (plant) plant.setAttribute('transform', `rotate(${(Math.sin(t * 1.5) * 1.4).toFixed(2)} 149 546)`);
    const glow = stage.querySelector('[data-lamp] ellipse:last-of-type');
    if (glow) glow.setAttribute('opacity', (0.45 + 0.08 * Math.sin(t * 3.1)).toFixed(2));
  },
};
