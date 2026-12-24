// SCENE A — "The Toppling" (5s): a character reacting dramatically to an
// unexpected event. Mira sneaks across the sunset rooftop, nudges a shelf,
// and a stack of books crashes down — shock, recoil, embarrassment.

import { Timeline } from '../engine/timeline.js';
import { cubicInOut, cubicOut, cubicIn, sineInOut } from '../engine/easing.js';

export const SHOTS = [
  { id: 'A1', name: 'The Approach', from: 0, to: 1.6,
    camera: 'Tracking push-in (zoom 1.10→1.18, pan follows her right)',
    action: 'Mira sneaks across the deck toward the shelf, arms curled, knees bobbing' },
  { id: 'A2', name: 'The Wobble', from: 1.6, to: 2.35,
    camera: 'Fast tighten onto the shelf + dutch tilt (zoom→1.32, rot→−2.8°)',
    action: 'She reaches for a book — the shelf tips, books slide, her grin freezes' },
  { id: 'A3', name: 'The Crash', from: 2.35, to: 3.15,
    camera: 'Impact shake (amp 10) then hold tight on the reaction',
    action: 'Books tumble and bounce; Mira recoils — blown-back pose, horrified face' },
  { id: 'A4', name: 'Aftermath', from: 3.15, to: 5.0,
    camera: 'Pull-out (zoom→1.05) as the dutch angle settles; wind rips through',
    action: 'She braces, sighs a tear, collects herself — a paper drifts past' },
];

export const SCENE = {
  id: 'A',
  label: 'A · The Toppling',
  env: 'rooftop',
  duration: 5,
  SHOTS,

  build() {
    const tl = new Timeline(5);

    // ---- camera --------------------------------------------------------
    tl.track('camZoom', [
      { t: 0, v: 1.1 },
      { t: 1.5, v: 1.18, ease: sineInOut },
      { t: 2.0, v: 1.32, ease: cubicOut },
      { t: 2.5, v: 1.36 },
      { t: 3.3, v: 1.36 },
      { t: 4.6, v: 1.04, ease: cubicInOut },
      { t: 5, v: 1.04 },
    ])
      .track('camFocusX', [
        { t: 0, v: 520 },
        { t: 1.5, v: 660, ease: sineInOut },
        { t: 2.5, v: 545, ease: cubicOut },
        { t: 3.3, v: 600 },
        { t: 4.6, v: 880, ease: cubicInOut },
        { t: 5, v: 880 },
      ])
      .track('camFocusY', [
        { t: 0, v: 610 },
        { t: 2.5, v: 560, ease: cubicOut },
        { t: 5, v: 570 },
      ])
      .track('camPanX', [
        { t: 0, v: -70 },
        { t: 1.6, v: 10, ease: cubicOut },
        { t: 2.5, v: 0 },
        { t: 4.6, v: -14, ease: cubicInOut },
        { t: 5, v: -14 },
      ])
      .track('camPanY', [{ t: 0, v: 0 }])
      .track('camRot', [
        { t: 0, v: 0 },
        { t: 1.9, v: -2.8, ease: cubicOut },
        { t: 2.9, v: -1.4 },
        { t: 4.3, v: 0, ease: cubicInOut },
        { t: 5, v: 0 },
      ])
      .track('shake', [{ t: 2.0, v: 6 }, { t: 2.88, v: 11, dur: 0.5 }]);

    // ---- Mira ----------------------------------------------------------
    tl.track('miraX', [
      { t: 0, v: 230 },
      { t: 1.6, v: 640, ease: cubicOut },
      { t: 2.35, v: 640 },
      { t: 2.52, v: 706, ease: cubicOut }, // dodge right
      { t: 5, v: 706 },
    ])
      .track('miraY', [
        { t: 0, v: 880 },
        { t: 2.4, v: 880 },
        { t: 2.5, v: 846, ease: cubicOut }, // hop back
        { t: 2.64, v: 880, ease: cubicIn },
        { t: 5, v: 880 },
      ])
      .track('miraScale', [{ t: 0, v: 1 }, { t: 5, v: 1 }])
      .track('miraSquash', [
        { t: 0, v: 1 },
        { t: 2.64, v: 1 },
        { t: 2.72, v: 0.86, ease: cubicOut },
        { t: 2.92, v: 1, ease: cubicInOut },
        { t: 5, v: 1 },
      ])
      .track('fade', [
        { t: 0, v: 1 },
        { t: 0.3, v: 0, ease: cubicOut },
        { t: 4.6, v: 0 },
        { t: 5, v: 1, ease: cubicIn },
      ]);

    tl.state('miraPose', [
      { t: 0, v: 'sneak' },
      { t: 1.55, v: 'reach' },
      { t: 2.38, v: 'shock' },
      { t: 3.15, v: 'brace' },
      { t: 3.65, v: 'idle' },
    ]).state('miraExpr', [
      { t: 0, v: 'happy' },
      { t: 2.36, v: 'shocked' },
      { t: 2.72, v: 'horrified' },
      { t: 3.62, v: 'sad' },
      { t: 4.3, v: 'neutral' },
    ]);

    tl.action({ name: 'sneakWalk', from: 0, to: 1.6, freq: 1.7 })
      .action({ name: 'flail', from: 2.44, to: 2.92, amp: 1 });

    return { tl };
  },

  fx: [
    { type: 'ambientMotes', layer: 'fx-fg', params: { count: 16 }, from: 0, to: 5 },
    { type: 'windStreaks', layer: 'fx-mid', params: { count: 5, color: '#ffd9a0', opacity: 0.5 }, from: 0.25, to: 0.9 },
    { type: 'dustPuff', layer: 'fx-mid', params: { cx: 534, cy: 848, seed: 3 }, from: 2.82, to: 3.42 },
    { type: 'dustPuff', layer: 'fx-mid', params: { cx: 592, cy: 854, seed: 7 }, from: 2.87, to: 3.5 },
    { type: 'dustPuff', layer: 'fx-mid', params: { cx: 648, cy: 858, seed: 11 }, from: 2.93, to: 3.55 },
    { type: 'impactStar', layer: 'fx-mid', params: { cx: 556, cy: 828, scale: 1.15, seed: 5 }, from: 2.88, to: 3.38 },
    { type: 'windStreaks', layer: 'fx-mid', params: { count: 7, color: '#ffe6a8', opacity: 0.65 }, from: 4.1, to: 4.85 },
  ],

  // ---- per-frame scene logic ------------------------------------------
  hook(t, { stage }) {
    // shelf wobble — tips, shudders, settles
    const shelf = stage.querySelector('[data-shelf]');
    if (shelf) {
      const keys = [[1.95, 0], [2.1, -3], [2.3, 3.4], [2.5, -1.5], [2.7, 0]];
      let a = 0;
      if (t >= keys[0][0]) {
        a = keys[keys.length - 1][1];
        for (let i = 0; i < keys.length - 1; i++) {
          const [t0, a0] = keys[i];
          const [t1, a1] = keys[i + 1];
          if (t >= t0 && t < t1) { a = a0 + ((a1 - a0) * (t - t0)) / (t1 - t0); break; }
        }
        shelf.setAttribute('transform', `rotate(${a.toFixed(2)} 453 862)`);
      } else shelf.removeAttribute('transform');
    }

    // books leave the shelf and crash to the deck (spin about their own centre)
    stage.querySelectorAll('[data-book][data-fall]').forEach((book, i) => {
      const t0 = 2.36 + i * 0.07;
      const dur = 0.58;
      if (t < t0) { book.removeAttribute('transform'); return; }
      const u = Math.min(1, (t - t0) / dur);
      const dx = (140 + i * 46) * (u * u * 0.4 + u * 0.6); // arc-ish slide
      const dy = 400 * u * u;
      const dir = i % 2 === 0 ? -1 : 1;
      const rot = dir * (320 + 90 * i) * u;
      let sx = 1, sy = 1;
      if (u >= 1) {
        const k = Math.sin(Math.PI * Math.min(1, (t - (t0 + dur)) / 0.24));
        sx = 1 + 0.24 * k;
        sy = 1 - 0.3 * k;
      }
      const cx = book.dataset.cx;
      const cy = book.dataset.cy;
      book.setAttribute('transform',
        `translate(${dx.toFixed(1)} ${dy.toFixed(1)}) ` +
        `rotate(${rot.toFixed(1)} ${cx} ${cy}) ` +
        `translate(${cx} ${cy}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(${-cx} ${-cy})`);
    });

    // drifting clouds + living plant + puddle ripples
    stage.querySelectorAll('[data-cloud]').forEach((c, i) => {
      c.setAttribute('transform', `translate(${(Math.sin(t * 0.35 + i * 1.7) * 14).toFixed(1)} ${(Math.sin(t * 0.2 + i) * 4).toFixed(1)})`);
    });
    const plant = stage.querySelector('[data-plant]');
    if (plant) plant.setAttribute('transform', `rotate(${(Math.sin(t * 1.6) * 1.6).toFixed(2)} 518 606)`);
    stage.querySelectorAll('[data-ripple]').forEach((r, i) => {
      const base = i === 0 ? 34 : 22;
      const k = 1 + 0.3 * Math.sin(t * 2.2 + i * Math.PI);
      r.setAttribute('rx', (base * k).toFixed(1));
    });
    // beacon blink on the antenna
    const beacon = stage.querySelector('[data-antenna] circle:last-of-type');
    if (beacon) beacon.setAttribute('opacity', (0.25 + 0.6 * (Math.sin(t * 4) > 0 ? 1 : 0.2)).toFixed(2));
  },
};
