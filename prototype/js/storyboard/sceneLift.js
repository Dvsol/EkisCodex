// TEST C — "The Heavy Crate" (5s): a character picks up a heavy object,
// struggles with its weight and drops it.
// Stages: approach → preparation (bend & grip) → strain lift (tremor) →
// slip & reset → heave to waist + stagger → release, drop, bounce →
// recovery (shake-out, exhale, nod).

import { Timeline } from '../engine/timeline.js';
import { cubicInOut, cubicOut, cubicIn, sineInOut, linear, quadIn, quadOut } from '../engine/easing.js';
import { osc, tremor, stepTimes, STRIDE, dropTrajectory, clamp } from '../engine/anim.js';

const CRATE_X = 1180;
const GROUND = 880;

export const SHOTS = [
  { id: 'C1', name: 'Approach', from: 0, to: 1.15,
    camera: 'Track right at waist height (focus follows, dutch −1.4°)',
    action: 'Mira walks up to the crate, reads its size, sets her feet' },
  { id: 'C2', name: 'Grip & Strain', from: 1.15, to: 1.7,
    camera: 'Push-in on the effort (zoom→1.14, focus drops to the load)',
    action: 'Bends over, grips — first pull: body tremors, crate lifts an inch, SLIPS back' },
  { id: 'C3', name: 'The Heave', from: 1.7, to: 2.45,
    camera: 'Tight on the struggle (zoom→1.2), dutch tilts −3° with the strain',
    action: 'Second pull: heave to the waist, stagger two heavy steps under the weight' },
  { id: 'C4', name: 'The Drop', from: 2.45, to: 3.45,
    camera: 'Pull WIDE fast for the impact (zoom→1.02), shake on every contact',
    action: 'She lets go — crate falls, bounces twice with squash and dust, she hops clear' },
  { id: 'C5', name: 'Recovery', from: 3.45, to: 5.0,
    camera: 'Slow PUSH-IN close for the reaction (zoom→1.42), dutch settles −1.2°',
    action: 'Shakes out her hands, exhales, hands on hips + determined nod' },
];

export const SCENE = {
  id: 'C',
  label: 'C · The Heavy Crate',
  env: 'rooftop',
  duration: 5,
  SHOTS,
  follow: true,

  extraLayers: {
    'fx-mid': `
      <g data-crate-shadow transform="translate(1180 884)">
        <ellipse rx="86" ry="13" fill="#2b1b3d" opacity="0.3"/>
      </g>
      <g data-crate transform="translate(1180 880)">
        <rect x="-85" y="-140" width="170" height="140" rx="7" fill="#8a5a44" stroke="#2b1b3d" stroke-width="5"/>
        <rect x="-74" y="-130" width="148" height="120" rx="5" fill="#a06a4d" stroke="#2b1b3d" stroke-width="3.5"/>
        <path d="M -74 -84 L 74 -84 M -74 -40 L 74 -40" stroke="#7a4a36" stroke-width="4"/>
        <rect x="-85" y="-58" width="170" height="16" fill="#7a4a36" stroke="#2b1b3d" stroke-width="3"/>
        <rect x="-56" y="-118" width="30" height="14" rx="6" fill="#5f3b2c" stroke="#2b1b3d" stroke-width="3"/>
        <rect x="26" y="-118" width="30" height="14" rx="6" fill="#5f3b2c" stroke="#2b1b3d" stroke-width="3"/>
        <path d="M -70 -130 L -20 -130" stroke="#d09a70" stroke-width="4" opacity="0.7"/>
      </g>
      <ellipse data-pebble cx="1300" cy="874" rx="7" ry="5" fill="#6f4a8f" stroke="#2b1b3d" stroke-width="2.5"/>
      <ellipse data-pebble cx="1332" cy="878" rx="5" ry="4" fill="#8a5fb0" stroke="#2b1b3d" stroke-width="2.5"/>
      <ellipse data-pebble cx="1236" cy="876" rx="6" ry="4.5" fill="#6f4a8f" stroke="#2b1b3d" stroke-width="2.5"/>`,
  },

  build() {
    const tl = new Timeline(5);

    // ---- camera --------------------------------------------------------
    tl.track('camZoom', [
      { t: 0, v: 1.04 },
      { t: 1.15, v: 1.12, ease: sineInOut },    // push toward the effort
      { t: 1.7, v: 1.14 },
      { t: 2.2, v: 1.2, ease: cubicOut },       // tight on the strain
      { t: 2.5, v: 1.02, ease: cubicOut },      // WIDE for the drop
      { t: 3.5, v: 1.06, ease: sineInOut },
      { t: 4.4, v: 1.42, ease: cubicInOut },    // close-up emotional
      { t: 5, v: 1.42 },
    ])
      .track('camFocusX', [
        { t: 0, v: 960 },
        { t: 1.15, v: 1150, ease: cubicOut },
        { t: 2.2, v: 1175 },
        { t: 2.5, v: 1235, ease: cubicOut },
        { t: 3.1, v: 1270, ease: sineInOut },
        { t: 4.4, v: 1330, ease: cubicInOut },
        { t: 5, v: 1330 },
      ])
      .track('camFocusY', [
        { t: 0, v: 665 },
        { t: 1.7, v: 700, ease: cubicOut },     // drop to the load
        { t: 2.5, v: 645, ease: cubicInOut },
        { t: 5, v: 640 },
      ])
      .track('camPanX', [
        { t: 0, v: -25 },
        { t: 1.15, v: 10, ease: cubicOut },
        { t: 2.5, v: 28, ease: cubicOut },
        { t: 3.2, v: 0, ease: cubicInOut },
        { t: 5, v: 0 },
      ])
      .track('camPanY', [{ t: 0, v: 0 }])
      .track('camRot', [
        { t: 0, v: -1.4 },
        { t: 1.3, v: -2.4, ease: cubicOut },
        { t: 2.2, v: -3, ease: sineInOut },     // strain tilt
        { t: 2.5, v: 2.2, ease: cubicOut },     // drop swing
        { t: 3.1, v: 0.5, ease: cubicInOut },
        { t: 4.4, v: -1.2, ease: cubicInOut },
        { t: 5, v: -1.2 },
      ])
      .track('shake', [
        { t: 1.58, v: 5, dur: 0.35 },
        { t: 2.2, v: 2.5, dur: 0.3 },
        { t: 2.73, v: 10, dur: 0.5 },
        { t: 3.15, v: 3.5, dur: 0.3 },
      ]);

    // ---- Mira ----------------------------------------------------------
    tl.track('miraX', [
      { t: 0, v: 890 },
      { t: 0.2, v: 920, ease: quadIn },         // accelerate
      { t: 0.75, v: 1105, ease: linear },       // cruise
      { t: 1.05, v: 1156, ease: quadOut },      // arrive
      { t: 1.11, v: 1145, ease: cubicOut },     // scuff step — setting the feet
      { t: 1.17, v: 1153, ease: cubicOut },     // scuff step
      { t: 1.24, v: 1150, ease: cubicInOut },   // stance settled
      { t: 2.15, v: 1150 },
      { t: 2.27, v: 1196, ease: cubicOut },     // heavy step 1
      { t: 2.33, v: 1196 },
      { t: 2.45, v: 1226, ease: cubicOut },     // heavy step 2
      { t: 2.73, v: 1226 },
      { t: 2.84, v: 1282, ease: cubicOut },     // hop clear 1
      { t: 2.9, v: 1282 },
      { t: 3.0, v: 1330, ease: cubicOut },      // hop clear 2
      { t: 5, v: 1330 },
    ])
      .track('miraY', [
        { t: 0, v: 880 },
        { t: 2.73, v: 880 },
        { t: 2.8, v: 856, ease: cubicOut },     // hop
        { t: 2.88, v: 880, ease: cubicIn },
        { t: 2.93, v: 862, ease: cubicOut },
        { t: 3.0, v: 880, ease: cubicIn },
        { t: 5, v: 880 },
      ])
      .track('miraScale', [{ t: 0, v: 1 }, { t: 5, v: 1 }])
      .track('miraSquash', [
        { t: 0, v: 1 },
        { t: 1.2, v: 1 },
        { t: 1.34, v: 0.92, ease: cubicOut },   // loading the grip
        { t: 1.48, v: 1.02, ease: cubicOut },   // first pull strain
        { t: 1.6, v: 0.97, ease: cubicOut },    // slip thud
        { t: 1.68, v: 1, ease: cubicInOut },
        { t: 1.78, v: 0.93, ease: cubicOut },   // second load
        { t: 1.95, v: 1.03, ease: cubicOut },
        { t: 2.08, v: 1, ease: cubicInOut },
        { t: 2.2, v: 0.97, ease: sineInOut },   // stagger dips
        { t: 2.3, v: 1, ease: sineInOut },
        { t: 2.4, v: 0.97, ease: sineInOut },
        { t: 2.5, v: 1, ease: sineInOut },
        { t: 2.73, v: 1 },
        { t: 2.82, v: 0.9, ease: cubicOut },    // hop landing
        { t: 2.95, v: 1.03, ease: cubicOut },
        { t: 3.05, v: 1, ease: cubicInOut },
        { t: 5, v: 1 },
      ])
      .track('miraLean', [
        { t: 0, v: 0 },
        { t: 2.15, v: 0 },
        { t: 2.27, v: -5, ease: cubicOut },
        { t: 2.38, v: 6, ease: sineInOut },
        { t: 2.5, v: -4, ease: sineInOut },
        { t: 2.66, v: 0, ease: cubicInOut },
        { t: 2.84, v: -8, ease: cubicOut },     // recoil from the drop
        { t: 3.05, v: 4, ease: sineInOut },
        { t: 3.3, v: 0, ease: cubicInOut },
        { t: 5, v: 0 },
      ])
      ;

    this.poseKeys = [
      { t: 0, name: 'stride' },
      { t: 1.04, name: 'braceWide', blend: 0.14, ease: cubicOut },    // feet set, balance wide
      { t: 1.2, name: 'crouchReach', blend: 0.2, ease: cubicOut },    // bend & grip
      { t: 1.75, name: 'heave', blend: 0.2, ease: cubicOut },         // second pull
      { t: 2.08, name: 'holdHeavy', blend: 0.26, ease: cubicInOut },  // waist hold
      { t: 2.45, name: 'shock', blend: 0.13, ease: cubicOut },        // release snap
      { t: 2.78, name: 'brace', blend: 0.28, ease: cubicOut },        // hop back
      { t: 3.3, name: 'relief', blend: 0.4, ease: cubicInOut },       // exhale
      { t: 4.0, name: 'proud', blend: 0.3, ease: cubicInOut },
    ];

    tl.state('miraExpr', [
      { t: 0, v: 'neutral' },
      { t: 0.6, v: 'determined' },
      { t: 1.58, v: 'shocked' },                // the slip
      { t: 1.72, v: 'determined' },
      { t: 2.45, v: 'shocked' },                // release
      { t: 2.7, v: 'horrified' },
      { t: 3.4, v: 'sad' },                     // wobbly exhale
      { t: 3.9, v: 'happy' },
      { t: 4.6, v: 'determined' },
    ]);

    tl.action({ name: 'phaseWalk', from: 0, to: 1.05, gait: 'walk', stride: STRIDE.walk });
    tl.action({ name: 'phaseWalk', from: 1.05, to: 1.34, gait: 'walk', stride: STRIDE.walk, legsOnly: true });
    // heavy steps under the load plant their feet (arms keep carrying)
    tl.action({ name: 'phaseWalk', from: 2.12, to: 2.52, gait: 'walk', stride: STRIDE.walk, legsOnly: true });

    // ---- crate physics --------------------------------------------------
    this.heldY = (t) => {
      if (t < 1.32) return 0;
      if (t < 1.45) return Math.max(0, 36 * quadIn((t - 1.32) / 0.13)) + tremor(t, { amp: 2.2, freq: 15, seed: 3 });
      if (t < 1.58) return Math.max(0, 36 * (1 - Math.pow((t - 1.45) / 0.13, 2)));   // slip
      if (t < 1.75) return 0;
      if (t < 2.05) return Math.max(0, 58 * cubicInOut((t - 1.75) / 0.3)) + tremor(t, { amp: 2.6, freq: 15, seed: 3 });
      if (t < 2.24) return Math.max(0, 58 + 52 * cubicOut((t - 2.05) / 0.19)) + tremor(t, { amp: 2.2, freq: 17, seed: 5 });
      if (t < 2.45) return Math.max(0, 110 + tremor(t, { amp: 3, freq: 16, seed: 5 }));
      return null; // released — bounce physics takes over
    };
    this.drop = dropTrajectory({
      start: 2.45, y0: GROUND - 110, ground: GROUND,
      impacts: [
        { t: 2.73, h: 46, dur: 0.42, squash: 0.18 },
        { t: 3.15, h: 14, dur: 0.3, squash: 0.1 },
      ],
    });

    const xAt = (t) => tl.sample('miraX', t);
    const contacts = stepTimes(xAt, STRIDE.walk, 0.1, 1.02);
    this.fx = [
      { type: 'ambientMotes', layer: 'fx-fg', params: { count: 14 }, from: 0, to: 5 },
      ...contacts.map((ct, i) => ({
        type: 'dustPuff', layer: 'fx-mid',
        params: { cx: Math.round(xAt(ct) + (i % 2 ? 14 : -14)), cy: 874, count: 4, seed: 5 + i * 4 },
        from: ct, to: ct + 0.3,
      })),
      { type: 'dustPuff', layer: 'fx-mid', params: { cx: 1147, cy: 876, count: 3, seed: 71 }, from: 1.1, to: 1.34 },    // foot set
      { type: 'dustPuff', layer: 'fx-mid', params: { cx: 1155, cy: 876, count: 3, seed: 75 }, from: 1.16, to: 1.4 },    // foot set
      { type: 'dustPuff', layer: 'fx-mid', params: { cx: 1180, cy: 874, count: 6, seed: 21 }, from: 1.58, to: 2.0 },   // slip thud
      { type: 'dustPuff', layer: 'fx-mid', params: { cx: 1214, cy: 874, count: 4, seed: 31 }, from: 2.2, to: 2.5 },    // step 1
      { type: 'dustPuff', layer: 'fx-mid', params: { cx: 1244, cy: 876, count: 4, seed: 35 }, from: 2.36, to: 2.62 },  // step 2
      { type: 'dustPuff', layer: 'fx-mid', params: { cx: 1262, cy: 872, count: 10, seed: 41 }, from: 2.73, to: 3.35 }, // drop impact
      { type: 'impactStar', layer: 'fx-mid', params: { cx: 1310, cy: 826, scale: 1.1, seed: 7 }, from: 2.74, to: 3.24 },
      { type: 'debris', layer: 'fx-mid', params: { cx: 1262, cy: 868, count: 6, seed: 3 }, from: 2.74, to: 3.4 },
      { type: 'dustPuff', layer: 'fx-mid', params: { cx: 1272, cy: 876, count: 5, seed: 51 }, from: 3.15, to: 3.5 },   // bounce 2
      { type: 'windStreaks', layer: 'fx-mid', params: { count: 5, color: '#ffe6a8', opacity: 0.55 }, from: 3.7, to: 4.4 },
      { type: 'sparkles', layer: 'fx-mid', params: { cx: 1336, cy: 660, count: 5, seed: 9 }, from: 4.2, to: 4.75 },
    ];

    return { tl };
  },

  // ---- continuous pose overlay (ALL additive — no joint pops) -----------
  poseOverlay(t, pose) {
    // first pull: arms strain downward over the bent pose + body tremor
    if (t >= 1.3 && t < 1.72) {
      const pull = clamp((t - 1.32) / 0.13, 0, 1);
      const tr = tremor(t, { amp: 3, freq: 16, seed: 1 });
      pose.shoulderR += -6 * pull + tr;
      pose.shoulderL += 6 * pull - tr;
      pose.elbowR += -8 * pull + tr * 0.5;
      pose.elbowL += 8 * pull - tr * 0.5;
      pose.neck += tr * 0.5;
      // slip recoil: shoulders snap as the weight drops away
      if (t >= 1.58) {
        const kick = Math.sin(Math.PI * clamp((t - 1.58) / 0.14, 0, 1));
        pose.shoulderR += -24 * kick;
        pose.shoulderL += 24 * kick;
        pose.elbowR += -30 * kick;
        pose.elbowL += 30 * kick;
        pose.neck += -6 * kick;
      }
    }
    // second pull: effort tremor over the heave blend
    if (t >= 1.75 && t < 2.08) {
      const tr = tremor(t, { amp: 3.2, freq: 16, seed: 2 });
      const u = (t - 1.75) / 0.33;
      pose.shoulderR += tr - 6 * u;
      pose.shoulderL += -tr + 6 * u;
      pose.elbowR += tr * 0.6;
      pose.elbowL += -tr * 0.6;
      pose.neck += tr * 0.4;
    }
    // waist hold: carrying tremor only (pose holds the arms)
    if (t >= 2.08 && t < 2.45) {
      const tr = tremor(t, { amp: 3.6, freq: 15, seed: 3 });
      pose.shoulderR += tr;
      pose.shoulderL += -tr;
      pose.elbowR += tr * 0.7;
      pose.elbowL += -tr * 0.7;
      pose.neck += tr * 0.4;
    }
    // release follow-through: arms flare up as the weight leaves
    if (t >= 2.45 && t < 2.78) {
      const u = clamp((t - 2.45) / 0.33, 0, 1);
      const kick = Math.sin(Math.PI * Math.min(1, u * 1.4));
      pose.shoulderR += -40 * kick;
      pose.shoulderL += 40 * kick;
      pose.elbowR += -26 * kick;
      pose.elbowL += 26 * kick;
    }
    // shake-out after the scare
    if (t >= 3.3 && t < 3.75) {
      const env = Math.sqrt(Math.sin(Math.PI * ((t - 3.3) / 0.45)));
      pose.shoulderR += 26 * osc(t, 3.3, 3.75, 4.6, 1, 0) * env;
      pose.elbowR += 22 * osc(t, 3.3, 3.75, 4.6, 1, 0.5) * env;
      pose.shoulderL += -14 * osc(t, 3.3, 3.75, 4.6, 1, Math.PI) * env;
    }
    // determined nod at the end
    if (t >= 4.55) pose.neck += osc(t, 4.55, 4.9, 1.6, 7);
    // breathing in the close-up
    if (t >= 3.9) {
      const b = Math.sin(t * 2.7);
      pose.shoulderR += 1.5 * b;
      pose.shoulderL += -1.5 * b;
    }
  },

  // ---- crate + micro props ----------------------------------------------
  hook(t, { stage, tl }) {
    const crate = stage.querySelector('[data-crate]');
    const shadow = stage.querySelector('[data-crate-shadow]');
    if (crate) {
      const held = this.heldY(t);
      let yOff = 0;
      let rot = 0;
      let squash = 1;
      if (held !== null) {
        yOff = held;
        if (t >= 1.75 && t < 2.45) rot = -3 + tremor(t, { amp: 1.6, freq: 14, seed: 8 });
        if (t >= 1.45 && t < 1.58) rot = 2 * ((t - 1.45) / 0.13);
      } else {
        const d = this.drop(t);
        yOff = GROUND - d.y;
        squash = d.squash;
        if (t < 2.73) rot = 7 * clamp((t - 2.45) / 0.28, 0, 1);
        else if (t < 3.15) rot = -4 + 6 * clamp((t - 2.73) / 0.42, 0, 1);
        else if (t < 3.45) rot = 2 - 2 * clamp((t - 3.15) / 0.3, 0, 1);
        else rot = 0;
      }
      const sx = 1 + (1 - squash) * 1.2;
      let x = CRATE_X;
      if (t >= 2.15 && t < 2.45) x = CRATE_X + 46 * clamp((t - 2.15) / 0.3, 0, 1);
      else if (t >= 2.45) x = CRATE_X + 46 + 26 * clamp((t - 2.45) / 0.7, 0, 1);
      crate.setAttribute('transform',
        `translate(${x.toFixed(1)} ${(GROUND - yOff).toFixed(1)}) ` +
        `rotate(${rot.toFixed(2)} 0 0) scale(${sx.toFixed(3)} ${(2 - sx).toFixed(3)})`);
      if (shadow) {
        shadow.setAttribute('transform', `translate(${x.toFixed(1)} 884)`);
        shadow.setAttribute('opacity', Math.max(0.06, 0.3 - (yOff / 110) * 0.24).toFixed(3));
        shadow.setAttribute('transform', `translate(${x.toFixed(1)} 884) scale(${(1 + yOff / 260).toFixed(3)} 1)`);
      }
    }

    // small pebbles next to the crate jump on the big impact
    stage.querySelectorAll('[data-pebble]').forEach((pb, i) => {
      if (t < 2.74 || t > 3.1) { pb.removeAttribute('transform'); return; }
      const u = (t - 2.74) / 0.36;
      const dir = i % 2 ? 1 : -1;
      const dx = dir * (30 + i * 14) * u;
      const dy = -34 * Math.sin(Math.PI * u) - 6 * u;
      pb.setAttribute('transform', `translate(${dx.toFixed(1)} ${dy.toFixed(1)}) rotate(${(dir * 260 * u).toFixed(0)})`);
    });

    // clouds / plant / ripples idle life
    stage.querySelectorAll('[data-cloud]').forEach((c, i) => {
      c.setAttribute('transform', `translate(${(Math.sin(t * 0.4 + i * 1.7) * 15).toFixed(1)} ${(Math.sin(t * 0.22 + i) * 4).toFixed(1)})`);
    });
    const plant = stage.querySelector('[data-plant]');
    if (plant) plant.setAttribute('transform', `rotate(${(Math.sin(t * 1.6) * 1.6).toFixed(2)} 518 606)`);
    stage.querySelectorAll('[data-ripple]').forEach((r, i) => {
      const base = i === 0 ? 34 : 22;
      const k = 1 + 0.3 * Math.sin(t * 2.2 + i * Math.PI);
      r.setAttribute('rx', (base * k).toFixed(1));
    });
    const beacon = stage.querySelector('[data-antenna] circle:last-of-type');
    if (beacon) beacon.setAttribute('opacity', (0.25 + 0.6 * (Math.sin(t * 4) > 0 ? 1 : 0.2)).toFixed(2));
  },
};
