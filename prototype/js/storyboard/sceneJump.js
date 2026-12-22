// TEST A — "Over the Vent" (5s): jump over an obstacle, land, stumble,
// regain balance. Full five-stage choreography:
//   preparation (sprint) → anticipation (crouch load) → main action (arc)
//   → impact (landing compress) → recovery (stumble, catch, proud beat).

import { Timeline } from '../engine/timeline.js';
import { cubicInOut, cubicOut, cubicIn, sineInOut, linear, quadIn, quadOut } from '../engine/easing.js';
import { osc, tremor, stepTimes, STRIDE } from '../engine/anim.js';

export const SHOTS = [
  { id: 'A1', name: 'Sprint', from: 0, to: 1.05,
    camera: 'Low tracking shot — camera pans with her (focus follows, dutch −1.6°)',
    action: 'Mira sprints toward the AC unit: distance-phased run cycle, arms pumping, footfall dust' },
  { id: 'A2', name: 'Anticipation', from: 1.05, to: 1.3,
    camera: 'Push-in onto the load-up (zoom→1.28), dutch deepens to −2.6°',
    action: 'She decelerates, drops into a deep crouch, arms swing back, eyes locked on the landing' },
  { id: 'A3', name: 'The Jump', from: 1.3, to: 1.62,
    camera: 'Whip-pan with her + pull WIDER to show obstacle and landing (zoom→1.06)',
    action: 'Push-off stretch → airborne arc over the vent with motion trail, body stretched' },
  { id: 'A4', name: 'Stumble', from: 1.62, to: 2.38,
    camera: 'Tracking with impact shake, dutch swings +2.4° then settles',
    action: 'Hard landing compression, momentum carries her into scrambling steps, arms windmill' },
  { id: 'A5', name: 'Recovery', from: 2.38, to: 5.0,
    camera: 'Balance-swing settle, then slow PUSH-IN close for the emotional beat (zoom→1.52)',
    action: 'Catches herself wide, overshoots back, hands on hips, proud exhale + determined nod' },
];

export const SCENE = {
  id: 'A',
  label: 'A · Over the Vent',
  env: 'rooftop',
  duration: 5,
  SHOTS,
  follow: true, // head/shoulders/torso lag behind body velocity

  build() {
    const tl = new Timeline(5);

    // ---- camera --------------------------------------------------------
    tl.track('camZoom', [
      { t: 0, v: 1.1 },
      { t: 1.02, v: 1.16, ease: sineInOut },
      { t: 1.3, v: 1.28, ease: cubicOut },      // push-in on anticipation
      { t: 1.64, v: 1.06, ease: cubicOut },     // wide for the environmental action
      { t: 2.4, v: 1.02, ease: cubicInOut },
      { t: 3.05, v: 1.04, ease: sineInOut },
      { t: 4.3, v: 1.52, ease: cubicInOut },    // close-up on the reaction
      { t: 5, v: 1.5 },
    ])
      .track('camFocusX', [
        { t: 0, v: 260 },
        { t: 1.06, v: 670, ease: cubicOut },
        { t: 1.46, v: 945, ease: sineInOut },
        { t: 1.74, v: 1230, ease: cubicOut },
        { t: 2.4, v: 1338, ease: cubicInOut },
        { t: 3.05, v: 1345 },
        { t: 5, v: 1345 },
      ])
      .track('camFocusY', [
        { t: 0, v: 655 },
        { t: 1.46, v: 600, ease: cubicOut },    // tilt up at the apex
        { t: 2.4, v: 640, ease: cubicInOut },
        { t: 5, v: 635 },
      ])
      .track('camPanX', [
        { t: 0, v: -40 },
        { t: 1.06, v: 15, ease: cubicOut },
        { t: 1.64, v: 28, ease: cubicOut },
        { t: 2.4, v: 0, ease: cubicInOut },
        { t: 5, v: 0 },
      ])
      .track('camPanY', [{ t: 0, v: 0 }])
      .track('camRot', [
        { t: 0, v: -1.6 },
        { t: 1.3, v: -2.6, ease: cubicOut },
        { t: 1.64, v: 2.4, ease: cubicOut },    // swing across the jump
        { t: 2.4, v: 0.8, ease: cubicInOut },
        { t: 3.2, v: 0, ease: cubicInOut },
        { t: 4.3, v: -1.4, ease: cubicInOut },
        { t: 5, v: -1.4 },
      ])
      .track('shake', [
        { t: 1.62, v: 9, dur: 0.42 },
        { t: 1.8, v: 3.5, dur: 0.34 },
        { t: 2.05, v: 3, dur: 0.3 },
      ]);

    // ---- Mira ----------------------------------------------------------
    tl.track('miraX', [
      { t: 0, v: 120 },
      { t: 0.34, v: 238, ease: quadIn },        // accelerate (velocity-matched)
      { t: 0.86, v: 598, ease: linear },        // cruise
      { t: 1.06, v: 667, ease: quadOut },       // decelerate — feet plant at the takeoff spot
      { t: 1.3, v: 667 },                       // loaded: NO foot movement before push-off
      { t: 1.46, v: 941, ease: linear },        // flight (constant horizontal)
      { t: 1.62, v: 1215, ease: linear },
      { t: 1.76, v: 1252, ease: cubicOut },     // stumble step 1
      { t: 1.97, v: 1288, ease: cubicOut },     // stumble step 2
      { t: 2.16, v: 1322, ease: cubicOut },     // stumble step 3
      { t: 2.38, v: 1338, ease: cubicOut },     // plant
      { t: 2.6, v: 1345, ease: sineInOut },     // settle
      { t: 5, v: 1345 },
    ])
      .track('miraY', [
        { t: 0, v: 880 },
        { t: 1.3, v: 880 },
        { t: 1.46, v: 648, ease: quadOut },     // rise: decelerating (gravity)
        { t: 1.62, v: 880, ease: quadIn },      // fall: accelerating (gravity)
        { t: 5, v: 880 },
      ])
      .track('miraScale', [
        { t: 0, v: 1 },
        { t: 1.3, v: 1 },
        { t: 1.46, v: 1.06, ease: cubicOut },
        { t: 1.64, v: 1, ease: cubicInOut },
        { t: 5, v: 1 },
      ])
      .track('miraSquash', [
        { t: 0, v: 1 },
        { t: 0.88, v: 1 },                      // rest until the load-up
        { t: 1.1, v: 0.76, ease: cubicOut },    // anticipation compress (deep)
        { t: 1.28, v: 1.1, ease: cubicOut },    // push-off stretch
        { t: 1.34, v: 1 },
        { t: 1.62, v: 1 },
        { t: 1.68, v: 0.78, ease: cubicOut },   // impact absorb (deep)
        { t: 1.8, v: 1.04, ease: cubicOut },    // overshoot rebound
        { t: 1.9, v: 1, ease: cubicInOut },
        { t: 1.98, v: 0.95, ease: cubicOut },   // stumble step dips
        { t: 2.06, v: 1, ease: cubicInOut },
        { t: 2.14, v: 0.96, ease: cubicOut },
        { t: 2.24, v: 1, ease: cubicInOut },
        { t: 2.38, v: 1 },
        { t: 5, v: 1 },
      ])
      .track('miraLean', [
        { t: 0, v: 0 },
        { t: 2.38, v: 0 },
        { t: 2.56, v: -6, ease: cubicOut },     // momentum overshoots back
        { t: 2.78, v: 3, ease: sineInOut },     // sways forward again
        { t: 3.05, v: 0, ease: cubicInOut },    // damped settle
        { t: 5, v: 0 },
      ])
      ;

    // blended pose states — nothing ever snaps between poses
    this.poseKeys = [
      { t: 0, name: 'stride' },
      { t: 1.06, name: 'crouchLoad', blend: 0.16, ease: cubicOut },
      { t: 1.3, name: 'jumpUp', blend: 0.1, ease: cubicOut },
      { t: 1.62, name: 'landDeep', blend: 0.1, ease: cubicOut },
      { t: 1.76, name: 'scramble', blend: 0.13 },
      { t: 2.38, name: 'braceWide', blend: 0.16, ease: cubicOut },
      { t: 3.15, name: 'proud', blend: 0.34, ease: cubicInOut },
    ];

    tl.state('miraExpr', [
      { t: 0, v: 'determined' },
      { t: 1.64, v: 'shocked' },
      { t: 2.62, v: 'happy' },
      { t: 3.5, v: 'neutral' },
      { t: 4.35, v: 'determined' },
    ]);

    // distance-phased sprint (feet plant — no sliding)
    tl.action({ name: 'phaseWalk', from: 0, to: 1.06, gait: 'run', stride: STRIDE.run });
    // stumble steps plant their feet too (arms stay free for the windmill)
    tl.action({ name: 'phaseWalk', from: 1.62, to: 2.42, gait: 'walk', stride: STRIDE.walk, legsOnly: true });

    // ---- FX: footfall dust at each real contact point -------------------
    const xAt = (t) => tl.sample('miraX', t);
    const contacts = stepTimes(xAt, STRIDE.run, 0.14, 1.04);
    this.fx = [
      { type: 'ambientMotes', layer: 'fx-fg', params: { count: 14 }, from: 0, to: 5 },
      { type: 'speedBurst', layer: 'fx-mid', params: { count: 8, seed: 2 }, from: 0.15, to: 1.0 },
      ...contacts.map((ct, i) => ({
        type: 'dustPuff', layer: 'fx-mid',
        params: { cx: Math.round(xAt(ct) + (i % 2 ? 16 : -16)), cy: 874, count: 4, seed: 3 + i * 4 },
        from: ct, to: ct + 0.32,
      })),
      { type: 'dustPuff', layer: 'fx-mid', params: { cx: 667, cy: 876, count: 7, seed: 71 }, from: 1.3, to: 1.55 },   // push-off burst
      { type: 'motionArc', layer: 'fx-mid', params: { from: [680, 866], apex: [941, 606], to: [1215, 866] }, from: 1.3, to: 1.95 },
      { type: 'dustPuff', layer: 'fx-mid', params: { cx: 1215, cy: 868, count: 9, seed: 21 }, from: 1.62, to: 2.2 },
      { type: 'impactStar', layer: 'fx-mid', params: { cx: 1248, cy: 828, scale: 0.95, seed: 6 }, from: 1.63, to: 2.12 },
      { type: 'dustPuff', layer: 'fx-mid', params: { cx: 1252, cy: 874, count: 4, seed: 31 }, from: 1.77, to: 2.1 },
      { type: 'dustPuff', layer: 'fx-mid', params: { cx: 1290, cy: 876, count: 4, seed: 35 }, from: 1.98, to: 2.3 },
      { type: 'dustPuff', layer: 'fx-mid', params: { cx: 1324, cy: 874, count: 4, seed: 39 }, from: 2.17, to: 2.45 },
      { type: 'windStreaks', layer: 'fx-mid', params: { count: 6, color: '#ffe6a8', opacity: 0.6 }, from: 3.4, to: 4.15 },
      { type: 'sparkles', layer: 'fx-mid', params: { cx: 1348, cy: 660, count: 5, seed: 9 }, from: 3.95, to: 4.6 },
    ];

    return { tl };
  },

  // ---- continuous pose overlay (tremor, windmill, breathing) -----------
  poseOverlay(t, pose) {
    // windmill arms + scrambling legs during the stumble (follow-through)
    if (t >= 1.74 && t < 2.38) {
      // additive on top of the blended pose — no joint pops at the edges
      const wR = osc(t, 1.74, 2.38, 2.6, 1, 0);
      const wL = osc(t, 1.74, 2.38, 2.6, 1, Math.PI);
      pose.shoulderR += 70 * wR;
      pose.elbowR += 16 * osc(t, 1.74, 2.38, 2.6, 1, Math.PI / 2);
      pose.shoulderL -= 70 * wR;
      pose.elbowL -= 16 * osc(t, 1.74, 2.38, 2.6, 1, Math.PI / 2);
      pose.hipR += 16 * osc(t, 1.74, 2.38, 3.6, 1, 0);
      pose.kneeR += 14 * Math.abs(osc(t, 1.74, 2.38, 3.6, 1, 0));
      pose.hipL += 16 * osc(t, 1.74, 2.38, 3.6, 1, Math.PI);
      pose.kneeL += 14 * Math.abs(osc(t, 1.74, 2.38, 3.6, 1, Math.PI));
      pose.liftR += 8 * Math.abs(osc(t, 1.74, 2.38, 3.6, 1, 0));
      pose.liftL += 8 * Math.abs(osc(t, 1.74, 2.38, 3.6, 1, Math.PI));
    }
    // breathing + proud chest in the close-up (visible chest rise)
    if (t >= 3.3) {
      const b = Math.sin(t * 2.8);
      pose.shoulderR += 3.4 * b;
      pose.shoulderL -= 3.4 * b;
      pose.neck += 1.6 * Math.sin(t * 1.9);
    }
    // determined nod at the end (body accompanies the expression)
    if (t >= 4.35) pose.neck += osc(t, 4.35, 4.75, 1.6, 7);
    // tiny hand-settle tremor after the scramble
    if (t >= 2.4 && t < 2.9) pose.shoulderR += tremor(t, { amp: 1.6, freq: 11, seed: 2 });
  },
};
