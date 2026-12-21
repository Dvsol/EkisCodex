// SCENE C — "Leap of Faith" (5s): a dynamic action scene with exaggerated
// perspective and movement. Mira sprints the deck, launches over an AC unit
// in a huge arcing jump (camera whips, she swells toward the lens), lands hard,
// then holds her ground against a ripping rooftop gust.

import { Timeline } from '../engine/timeline.js';
import { cubicInOut, cubicOut, cubicIn, sineInOut } from '../engine/easing.js';

export const SHOTS = [
  { id: 'C1', name: 'Sprint', from: 0, to: 1.05,
    camera: 'Low tracking shot, dutch −2.5° (focusX 460→760, speed lines)',
    action: 'Mira sprints left→right across the deck, determined face' },
  { id: 'C2', name: 'Launch', from: 1.05, to: 1.78,
    camera: 'Crouch, whip-pan + push-in to 1.55×, dutch swings +3.4°',
    action: 'Deep crouch → soaring arc, motion trail, she swells toward the lens' },
  { id: 'C3', name: 'Landing', from: 1.78, to: 3.0,
    camera: 'Impact shake (amp 13), pull back to 1.0× on recovery',
    action: 'Hard landing — dust, chips, squash; she grins back at the gap' },
  { id: 'C4', name: 'Gust', from: 3.0, to: 5.0,
    camera: 'Handheld drift (shake 2.5) then slow push to 1.14×, dutch settles −1.6°',
    action: 'Wind rips across the roof — papers fly, she braces, then cheers' },
];

export const SCENE = {
  id: 'C',
  label: 'C · Leap of Faith',
  env: 'rooftop',
  duration: 5,
  SHOTS,

  build() {
    const tl = new Timeline(5);

    // ---- camera --------------------------------------------------------
    tl.track('camZoom', [
      { t: 0, v: 1.2 },
      { t: 1.0, v: 1.2, ease: sineInOut },
      { t: 1.15, v: 1.32, ease: cubicOut }, // anticipation push
      { t: 1.42, v: 1.44, ease: cubicOut }, // peak — exaggerated perspective
      { t: 2.35, v: 1.0, ease: cubicInOut }, // pull-out on landing
      { t: 3.9, v: 1.06, ease: sineInOut },
      { t: 4.6, v: 1.14, ease: cubicInOut },
      { t: 5, v: 1.14 },
    ])
      .track('camFocusX', [
        { t: 0, v: 460 },
        { t: 1.0, v: 760, ease: cubicOut },
        { t: 1.45, v: 1120, ease: cubicOut }, // whip with her
        { t: 2.4, v: 1090, ease: sineInOut },
        { t: 3.0, v: 980, ease: cubicInOut },
        { t: 4.4, v: 1080, ease: sineInOut },
        { t: 5, v: 1080 },
      ])
      .track('camFocusY', [
        { t: 0, v: 630 },
        { t: 1.42, v: 495, ease: cubicOut }, // tilt up at the apex
        { t: 2.4, v: 575, ease: cubicInOut },
        { t: 5, v: 560 },
      ])
      .track('camPanX', [
        { t: 0, v: -80 },
        { t: 1.0, v: 0, ease: cubicOut },
        { t: 1.45, v: 24, ease: cubicOut },
        { t: 3.0, v: -24, ease: cubicInOut },
        { t: 5, v: -6 },
      ])
      .track('camPanY', [{ t: 0, v: 0 }])
      .track('camRot', [
        { t: 0, v: -2.5 },
        { t: 1.0, v: -3.2, ease: sineInOut },
        { t: 1.42, v: 3.4, ease: cubicOut }, // whip across the arc
        { t: 2.3, v: 0, ease: cubicInOut },
        { t: 4.6, v: -1.6, ease: cubicInOut },
        { t: 5, v: -1.6 },
      ])
      .track('shake', [
        { t: 1.0, v: 7, dur: 0.4 },
        { t: 1.76, v: 13, dur: 0.55 },
        { t: 3.0, v: 2.5, dur: 0.55 },
      ]);

    // ---- Mira ----------------------------------------------------------
    tl.track('miraX', [
      { t: 0, v: 140 },
      { t: 1.0, v: 740, ease: cubicOut },
      { t: 1.15, v: 772 }, // crouch shifts her forward
      { t: 1.78, v: 1180, ease: cubicOut }, // flight
      { t: 5, v: 1180 },
    ])
      .track('miraY', [
        { t: 0, v: 880 },
        { t: 1.15, v: 880 },
        { t: 1.42, v: 706, ease: cubicOut }, // apex
        { t: 1.78, v: 880, ease: cubicIn },
        { t: 5, v: 880 },
      ])
      .track('miraScale', [
        { t: 0, v: 1 },
        { t: 1.15, v: 1 },
        { t: 1.42, v: 1.26, ease: cubicOut }, // swells toward the lens
        { t: 1.9, v: 1, ease: cubicInOut },
        { t: 5, v: 1 },
      ])
      .track('miraLean', [
        { t: 0, v: 0 },
        { t: 1.15, v: -10, ease: cubicOut },
        { t: 1.42, v: -4 },
        { t: 1.8, v: 7, ease: cubicOut },
        { t: 2.15, v: 0, ease: cubicInOut },
        { t: 3.05, v: 4, ease: sineInOut }, // lean into the gust
        { t: 3.7, v: 1, ease: sineInOut },
        { t: 4.0, v: 0, ease: cubicInOut },
        { t: 5, v: 0 },
      ])
      .track('miraSquash', [
        { t: 0, v: 1 },
        { t: 1.1, v: 0.84, ease: cubicOut }, // load
        { t: 1.16, v: 1.07, ease: cubicOut }, // stretch
        { t: 1.4, v: 1 },
        { t: 1.78, v: 1 },
        { t: 1.87, v: 0.83, ease: cubicOut }, // land squash
        { t: 2.08, v: 1, ease: cubicInOut },
        { t: 5, v: 1 },
      ])
      .track('fade', [
        { t: 0, v: 1 },
        { t: 0.32, v: 0, ease: cubicOut },
        { t: 4.62, v: 0 },
        { t: 5, v: 1, ease: cubicIn },
      ]);

    tl.state('miraPose', [
      { t: 0, v: 'stride' },
      { t: 1.0, v: 'land' },
      { t: 1.35, v: 'cheer' },
      { t: 1.78, v: 'land' },
      { t: 2.3, v: 'idle' },
      { t: 2.55, v: 'point' },
      { t: 3.1, v: 'brace' },
      { t: 3.95, v: 'cheer' },
      { t: 4.74, v: 'idle' },
    ]).state('miraExpr', [
      { t: 0, v: 'determined' },
      { t: 2.42, v: 'happy' },
      { t: 3.05, v: 'determined' },
      { t: 3.9, v: 'happy' },
      { t: 4.8, v: 'happy' },
    ]);

    tl.action({ name: 'walk', from: 0, to: 1.0, freq: 3.6 })
      .action({ name: 'pointPulse', from: 2.6, to: 3.05, freq: 1.6 });

    return { tl };
  },

  fx: [
    { type: 'ambientMotes', layer: 'fx-fg', params: { count: 14 }, from: 0, to: 5 },
    { type: 'speedBurst', layer: 'fx-mid', params: { count: 10, seed: 2 }, from: 0.15, to: 1.05 },
    { type: 'speedBurst', layer: 'fx-mid', params: { count: 8, seed: 6 }, from: 1.15, to: 1.75 },
    { type: 'motionArc', layer: 'fx-mid', params: { from: [772, 866], apex: [978, 682], to: [1180, 866] }, from: 1.14, to: 2.1 },
    { type: 'dustPuff', layer: 'fx-mid', params: { cx: 738, cy: 868, seed: 4 }, from: 1.07, to: 1.7 },
    { type: 'dustPuff', layer: 'fx-mid', params: { cx: 1168, cy: 866, seed: 8 }, from: 1.78, to: 2.5 },
    { type: 'dustPuff', layer: 'fx-mid', params: { cx: 1218, cy: 872, seed: 12 }, from: 1.84, to: 2.55 },
    { type: 'impactStar', layer: 'fx-mid', params: { cx: 1236, cy: 832, scale: 1.3, seed: 7 }, from: 1.79, to: 2.32 },
    { type: 'debris', layer: 'fx-mid', params: { cx: 1178, cy: 866, count: 5, seed: 3 }, from: 1.79, to: 2.45 },
    { type: 'windStreaks', layer: 'fx-mid', params: { count: 9, color: '#ffe6a8', opacity: 0.75 }, from: 3.0, to: 3.8 },
    { type: 'sparkles', layer: 'fx-mid', params: { cx: 1184, cy: 660, count: 6, seed: 11 }, from: 3.98, to: 4.65 },
  ],

  extraLayers: {
    // two loose papers that the gust rips across the deck
    'fx-mid': `
      <g data-paper="0" opacity="0">
        <rect x="-24" y="-16" width="48" height="32" rx="3" fill="#fff8ee" stroke="${'#2b1b3d'}" stroke-width="3"/>
        <path d="M -16 -6 L 14 -6 M -16 2 L 8 2 M -16 10 L 16 10" stroke="#8a8fb0" stroke-width="2.5"/>
      </g>
      <g data-paper="1" opacity="0">
        <rect x="-18" y="-13" width="36" height="26" rx="3" fill="#ffd98f" stroke="#2b1b3d" stroke-width="3"/>
        <path d="M -10 -3 L 10 -3 M -10 5 L 6 5" stroke="#c98a5f" stroke-width="2.5"/>
      </g>`,
  },

  // ---- per-frame scene logic ------------------------------------------
  hook(t, { stage }) {
    // clouds + plant + ripples (same life as scene A)
    stage.querySelectorAll('[data-cloud]').forEach((c, i) => {
      c.setAttribute('transform', `translate${''}(${(Math.sin(t * 0.4 + i * 1.7) * 16).toFixed(1)} ${(Math.sin(t * 0.22 + i) * 5).toFixed(1)})`);
    });
    const plant = stage.querySelector('[data-plant]');
    if (plant) plant.setAttribute('transform', `rotate(${(Math.sin(t * 1.7) * 1.7).toFixed(2)} 518 606)`);
    stage.querySelectorAll('[data-ripple]').forEach((r, i) => {
      const base = i === 0 ? 34 : 22;
      const gust = t > 3.0 && t < 3.8 ? 0.5 : 0.2;
      const k = 1 + gust * Math.sin(t * (t > 3.0 && t < 3.8 ? 5 : 2.2) + i * Math.PI);
      r.setAttribute('rx', (base * k).toFixed(1));
    });
    const beacon = stage.querySelector('[data-antenna] circle:last-of-type');
    if (beacon) beacon.setAttribute('opacity', (0.25 + 0.6 * (Math.sin(t * 4) > 0 ? 1 : 0.2)).toFixed(2));

    // papers ripped through the gust (3.05 → 4.1)
    stage.querySelectorAll('[data-paper]').forEach((p, i) => {
      const t0 = 3.05 + i * 0.28;
      const dur = 1.0;
      if (t < t0 || t > t0 + dur + 0.4) { p.setAttribute('opacity', '0'); return; }
      const u = Math.min(1, (t - t0) / dur);
      const x = 1560 - (900 + i * 260) * u;
      const y = 900 - i * 70 - 130 * Math.sin(u * Math.PI) - 60 * u;
      const rot = (i ? -1 : 1) * (u * 540 + Math.sin(t * 14) * 18);
      p.setAttribute('opacity', (u < 0.9 ? 1 : (1 - u) * 10).toFixed(2));
      p.setAttribute('transform', `translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${rot.toFixed(0)})`);
    });
  },
};
