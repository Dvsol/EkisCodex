// TEST B — "The Closet Door" (5s): a character opens a door, discovers
// something unexpected and physically reacts.
// Stages: approach → contact (hand on handle, turn) → pull-open →
// discovery (Bolt rockets out) → physical reaction (startle, stagger) →
// recovery (relief, mock-scold).

import { Timeline } from '../engine/timeline.js';
import { cubicInOut, cubicOut, cubicIn, sineInOut, linear, quadIn, quadOut } from '../engine/easing.js';
import { osc, tremor, stepTimes, STRIDE, clamp } from '../engine/anim.js';

export const SHOTS = [
  { id: 'B1', name: 'Approach', from: 0, to: 1.18,
    camera: 'Gentle track right (focus follows her walk, dutch −1°)',
    action: 'Mira walks to the barricaded closet, eyes on the handle' },
  { id: 'B2', name: 'Contact', from: 1.18, to: 1.44,
    camera: 'Push-in onto the hand + handle (zoom→1.16, focus on the grip)',
    action: 'Arm raises, hand lands on the lever, fingers turn it — the latch gives' },
  { id: 'B3', name: 'The Pull', from: 1.44, to: 2.0,
    camera: 'Holds tight, tiny unlatch shake, dutch deepens',
    action: 'She steps back pulling — door + barricade plank swing with her hand' },
  { id: 'B4', name: 'Startle', from: 2.0, to: 2.7,
    camera: 'WHIP left following Bolt, pull wide, impact shake, dutch snaps +2.6°',
    action: 'Bolt whooshes past her head — she recoils, staggers two steps back, arms fly up' },
  { id: 'B5', name: 'Aftermath', from: 2.7, to: 5.0,
    camera: 'Re-frame two-shot, then slow PUSH-IN close for the mock-scold (zoom→1.34)',
    action: 'Relief (hand on chest), then hands on hips + shaking fist at a hovering, pleased Bolt' },
];

export const SCENE = {
  id: 'B',
  label: 'B · The Closet Door',
  env: 'bedroom',
  duration: 5,
  SHOTS,
  follow: true,

  build() {
    const tl = new Timeline(5);

    // ---- camera --------------------------------------------------------
    tl.track('camZoom', [
      { t: 0, v: 1.0 },
      { t: 1.18, v: 1.06, ease: sineInOut },
      { t: 1.44, v: 1.16, ease: cubicOut },     // push-in on the hand
      { t: 1.95, v: 1.13 },
      { t: 2.4, v: 1.0, ease: cubicOut },       // wide for the action
      { t: 3.3, v: 1.06, ease: sineInOut },
      { t: 4.4, v: 1.34, ease: cubicInOut },    // close-up emotional
      { t: 5, v: 1.34 },
    ])
      .track('camFocusX', [
        { t: 0, v: 1000 },
        { t: 1.3, v: 1530, ease: cubicOut },    // arrive at the handle
        { t: 1.9, v: 1510 },
        { t: 2.4, v: 1265, ease: cubicOut },    // whip left with Bolt
        { t: 3.3, v: 1330, ease: cubicInOut },
        { t: 4.4, v: 1425, ease: cubicInOut },
        { t: 5, v: 1425 },
      ])
      .track('camFocusY', [
        { t: 0, v: 665 },
        { t: 1.44, v: 645, ease: cubicOut },
        { t: 2.4, v: 625, ease: cubicInOut },
        { t: 5, v: 635 },
      ])
      .track('camPanX', [
        { t: 0, v: -10 },
        { t: 1.3, v: 12, ease: cubicOut },
        { t: 2.4, v: -32, ease: cubicOut },
        { t: 4.4, v: 0, ease: cubicInOut },
        { t: 5, v: 0 },
      ])
      .track('camPanY', [{ t: 0, v: 0 }])
      .track('camRot', [
        { t: 0, v: -1 },
        { t: 1.44, v: -2.2, ease: cubicOut },
        { t: 2.1, v: 2.6, ease: cubicOut },     // startle snap
        { t: 2.8, v: 0.5, ease: cubicInOut },
        { t: 3.6, v: 0, ease: cubicInOut },
        { t: 4.4, v: -1.2, ease: cubicInOut },
        { t: 5, v: -1.2 },
      ])
      .track('shake', [
        { t: 1.44, v: 2.5, dur: 0.3 },
        { t: 2.06, v: 7, dur: 0.45 },
      ]);

    // ---- Mira ----------------------------------------------------------
    tl.track('miraX', [
      { t: 0, v: 1258 },
      { t: 0.2, v: 1286, ease: quadIn },        // accelerate (velocity-matched)
      { t: 1.03, v: 1519, ease: linear },       // cruise
      { t: 1.31, v: 1558, ease: quadOut },      // arrive at the handle, stop
      { t: 1.44, v: 1560 },
      { t: 1.78, v: 1494, ease: cubicOut },     // step back, pulling
      { t: 2.06, v: 1494 },
      { t: 2.18, v: 1450, ease: cubicOut },     // stagger step 1
      { t: 2.35, v: 1400, ease: cubicOut },     // stagger step 2
      { t: 2.52, v: 1396, ease: sineInOut },
      { t: 5, v: 1396 },
    ])
      .track('miraY', [
        { t: 0, v: 880 },
        { t: 2.06, v: 880 },
        { t: 2.13, v: 864, ease: cubicOut },    // startle hop 1
        { t: 2.2, v: 880, ease: cubicIn },
        { t: 2.27, v: 862, ease: cubicOut },    // startle hop 2
        { t: 2.35, v: 880, ease: cubicIn },
        { t: 5, v: 880 },
      ])
      .track('miraScale', [{ t: 0, v: 1 }, { t: 5, v: 1 }])
      .track('miraSquash', [
        { t: 0, v: 1 },
        { t: 1.3, v: 1 },
        { t: 2.06, v: 1 },
        { t: 2.15, v: 0.94, ease: cubicOut },   // startle compressions
        { t: 2.23, v: 1, ease: cubicInOut },
        { t: 2.31, v: 0.95, ease: cubicOut },
        { t: 2.4, v: 1, ease: cubicInOut },
        { t: 2.62, v: 1 },
        { t: 2.72, v: 0.97, ease: sineInOut },  // relief exhale dip
        { t: 2.9, v: 1, ease: sineInOut },
        { t: 5, v: 1 },
      ])
      .track('miraLean', [
        { t: 0, v: 0 },
        { t: 1.44, v: 0 },
        { t: 1.78, v: -3, ease: cubicOut },     // leaning back with the pull
        { t: 2.06, v: -13, ease: cubicOut },    // recoils from the whoosh
        { t: 2.4, v: -8 },
        { t: 2.7, v: -4, ease: cubicInOut },
        { t: 3.1, v: 0, ease: cubicInOut },
        { t: 5, v: 0 },
      ])
      .track('fade', [
        { t: 0, v: 1 },
        { t: 0.26, v: 0, ease: cubicOut },
        { t: 4.6, v: 0 },
        { t: 5, v: 1, ease: cubicIn },
      ]);

    this.poseKeys = [
      { t: 0, name: 'stride' },
      { t: 1.16, name: 'reachHandle', blend: 0.2, ease: cubicOut },
      { t: 1.5, name: 'reachPull', blend: 0.3, ease: cubicInOut },
      { t: 2.06, name: 'shock', blend: 0.14, ease: cubicOut },   // startle snap
      { t: 2.42, name: 'brace', blend: 0.24, ease: cubicOut },    // arms lower gradually
      { t: 2.95, name: 'relief', blend: 0.38, ease: cubicInOut },
      { t: 3.9, name: 'proud', blend: 0.3, ease: cubicInOut },
    ];

    tl.state('miraExpr', [
      { t: 0, v: 'neutral' },
      { t: 0.7, v: 'determined' },
      { t: 1.9, v: 'neutral' },
      { t: 2.1, v: 'shocked' },
      { t: 2.62, v: 'horrified' },
      { t: 3.05, v: 'happy' },
      { t: 3.95, v: 'angry' },                 // mock-scold
      { t: 4.7, v: 'happy' },
    ]);

    tl.action({ name: 'phaseWalk', from: 0, to: 1.25, gait: 'walk', stride: STRIDE.walk });

    // ---- Bolt -----------------------------------------------------------
    tl.track('boltVis', [
      { t: 0, v: 0 },
      { t: 1.95, v: 0 },
      { t: 1.98, v: 1 },
      { t: 5, v: 1 },
    ])
      .track('boltX', [
        { t: 0, v: 1745 },
        { t: 1.98, v: 1745 },
        { t: 2.1, v: 1420, ease: cubicOut },    // whoosh past her head
        { t: 2.45, v: 1155, ease: cubicOut },
        { t: 3.3, v: 1130, ease: sineInOut },
        { t: 5, v: 1140 },
      ])
      .track('boltY', [
        { t: 0, v: 860 },
        { t: 1.98, v: 860 },
        { t: 2.1, v: 585, ease: cubicOut },     // rockets upward past her face
        { t: 2.45, v: 570, ease: cubicInOut },
        { t: 5, v: 580, ease: sineInOut },
      ])
      .track('boltScale', [
        { t: 0, v: 1 },
        { t: 1.98, v: 1 },
        { t: 2.08, v: 1.16, ease: cubicOut },   // swells near the lens
        { t: 2.4, v: 1, ease: cubicInOut },
        { t: 5, v: 1 },
      ])
      .state('boltExpr', [
        { t: 0, v: 'neutral' },
        { t: 1.98, v: 'happy' },
        { t: 3.4, v: 'happy' },
      ])
      .action({ name: 'boltBob', from: 2.5, to: 5 })
      .action({ name: 'boltSpin', from: 1.98, to: 2.45 });

    // ---- footfall dust on the approach + stagger steps -------------------
    const xAt = (t) => tl.sample('miraX', t);
    const contacts = stepTimes(xAt, STRIDE.walk, 0.1, 1.22);
    this.fx = [
      { type: 'ambientMotes', layer: 'fx-fg', params: { count: 20 }, from: 0, to: 5 },
      ...contacts.map((ct, i) => ({
        type: 'dustPuff', layer: 'fx-mid',
        params: { cx: Math.round(xAt(ct) + (i % 2 ? 14 : -14)), cy: 874, count: 4, seed: 5 + i * 4 },
        from: ct, to: ct + 0.3,
      })),
      { type: 'dustPuff', layer: 'fx-mid', params: { cx: 1672, cy: 668, count: 3, seed: 44 }, from: 1.44, to: 1.75 },
      { type: 'dustPuff', layer: 'fx-mid', params: { cx: 1706, cy: 818, count: 8, seed: 51 }, from: 1.96, to: 2.55 },
      { type: 'windStreaks', layer: 'fx-mid', params: { count: 6, color: '#fff3cf', opacity: 0.7 }, from: 1.98, to: 2.42 },
      { type: 'dustPuff', layer: 'fx-mid', params: { cx: 1466, cy: 874, count: 4, seed: 61 }, from: 2.13, to: 2.45 },
      { type: 'dustPuff', layer: 'fx-mid', params: { cx: 1414, cy: 876, count: 4, seed: 65 }, from: 2.3, to: 2.6 },
      { type: 'emotePop', layer: 'fx-mid', params: { cx: 1300, cy: 660, kind: 'heart', seed: 4 }, from: 3.2, to: 3.95 },
      { type: 'sparkles', layer: 'fx-mid', params: { cx: 1408, cy: 700, count: 6, seed: 12 }, from: 4.05, to: 4.7 },
    ];

    return { tl };
  },

  // ---- continuous pose overlay -----------------------------------------
  poseOverlay(t, pose) {
    // hand stays on the lever — effort tremor (additive; poses carry position)
    if (t >= 1.28 && t < 1.5) {
      pose.shoulderR += tremor(t, { amp: 3.5, freq: 18, seed: 1 });
      pose.elbowR += tremor(t, { amp: 2, freq: 18, seed: 4 }) * 0.5;
    }
    if (t >= 1.5 && t < 2.06) {
      pose.shoulderR += tremor(t, { amp: 2, freq: 12, seed: 1 });
      pose.neck += tremor(t, { amp: 1.2, freq: 12, seed: 2 });
    }
    // head whips to track Bolt after the whoosh (follow-through)
    if (t >= 2.1 && t < 2.95) {
      const keys = [[2.1, -8], [2.38, -17], [2.62, -9], [2.9, -2]];
      let v = keys[keys.length - 1][1];
      for (let i = 0; i < keys.length - 1; i++) {
        const [t0, v0] = keys[i];
        const [t1, v1] = keys[i + 1];
        if (t >= t0 && t < t1) { v = v0 + ((v1 - v0) * (t - t0)) / (t1 - t0); break; }
      }
      pose.neck = v;
    }
    // relief breathing (hand on chest)
    if (t >= 3.0 && t < 3.85) {
      pose.shoulderR += 1.8 * Math.sin(t * 3.1);
      pose.neck += 1.2 * Math.sin(t * 2.2);
    }
    // angry mock-scold: shaking fist (additive flourish over the proud pose)
    if (t >= 3.95 && t < 4.55) {
      const env = Math.sqrt(Math.sin(Math.PI * ((t - 3.95) / 0.6)));
      pose.shoulderR += (-50 + 14 * osc(t, 3.95, 4.55, 3.1, 1, 0)) * env;
      pose.elbowR += (-4 + 10 * osc(t, 3.95, 4.55, 3.1, 1, 0.7)) * env;
      pose.neck += 3 * osc(t, 3.95, 4.55, 3.1, 1, 1.4) * env;
    }
    // settle tremor right after the stagger
    if (t >= 2.42 && t < 2.85) {
      pose.shoulderR += tremor(t, { amp: 2.2, freq: 12, seed: 4 });
      pose.shoulderL -= tremor(t, { amp: 2.2, freq: 12, seed: 7 });
    }
  },

  // ---- door physics: handle turn + pull-coupled swing --------------------
  hook(t, { stage, tl }) {
    const xa = tl.sample('miraX', t);

    // lever turn (hand contact) — rotates about the knob
    const handle = stage.querySelector('[data-handle]');
    if (handle) {
      let a = 0;
      if (t >= 1.3 && t < 1.46) a = -38 * cubicOut((t - 1.3) / 0.16);
      else if (t >= 1.46) a = -38;
      handle.setAttribute('transform', a ? `rotate(${a.toFixed(1)} 1666 654)` : '');
    }

    // door swing is COUPLED to her pull: her step-back opens it
    const door = stage.querySelector('[data-door-leaf]');
    const plank = stage.querySelector('[data-plank]');
    let a = 0;
    if (t >= 1.44) {
      const pull = clamp((1560 - xa) / 66, 0, 1);
      a = -44 * cubicOut(pull);
      if (t < 1.62) a += 2.2 * Math.sin((t - 1.44) * 42) * Math.exp(-(t - 1.44) * 9); // latch shudder
    }
    if (door) {
      if (a) door.setAttribute('transform', `rotate(${a.toFixed(2)} 1630 652)`);
      else door.removeAttribute('transform');
    }
    if (plank) {
      plank.setAttribute('transform', a
        ? `rotate(-8 1600 640) rotate(${a.toFixed(2)} 1630 652)`
        : 'rotate(-8 1600 640)');
    }

    // light flooding out grows with the opening
    const crack = stage.querySelector('[data-closet-crack]');
    if (crack) {
      const open = t < 1.44 ? 0 : Math.min(1, Math.abs(a) / 44);
      crack.setAttribute('opacity', (0.75 + 0.45 * open).toFixed(2));
    }

    // idle life
    const plant = stage.querySelector('[data-plant]');
    if (plant) plant.setAttribute('transform', `rotate(${(Math.sin(t * 1.5) * 1.4).toFixed(2)} 149 546)`);
    const glow = stage.querySelector('[data-lamp] ellipse:last-of-type');
    if (glow) glow.setAttribute('opacity', (0.45 + 0.08 * Math.sin(t * 3.1)).toFixed(2));
  },
};
