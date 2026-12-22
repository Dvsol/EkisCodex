// TEST B — "The Closet Door" (5s), physical-believability revision:
//   approach → reach + lever turn → pull-open (door coupled to her hand) →
//   discovery startle (Bolt rockets out) → LUNGE and CATCH the robot →
//   hold up + shake it → it escapes → point-and-scold recovery.
// Every significant movement has anticipation; hand-object contact is
// maintained through the pull; no fades consume action time.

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
  { id: 'B3', name: 'The Pull', from: 1.44, to: 2.06,
    camera: 'Holds tight, tiny unlatch shake, dutch deepens',
    action: 'She steps back pulling — door + barricade plank swing with her hand' },
  { id: 'B4', name: 'Discovery & Catch', from: 2.06, to: 3.6,
    camera: 'WHIP left following Bolt, then push in on the catch (zoom→1.18)',
    action: 'Bolt whooshes past — she recoils, gathers, LUNGES and snatches him out of the air, holds him up and shakes him' },
  { id: 'B5', name: 'Aftermath', from: 3.6, to: 5.0,
    camera: 'Pull wide for the escape, then slow PUSH-IN close for the scold (zoom→1.34)',
    action: 'Bolt pops free — she lands, hands on hips, points and scolds a hovering, sheepish robot' },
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
      { t: 2.78, v: 1.18, ease: cubicOut },     // push in on the catch
      { t: 3.3, v: 1.16 },
      { t: 3.72, v: 1.04, ease: cubicOut },     // wide for the escape
      { t: 4.4, v: 1.34, ease: cubicInOut },    // close-up emotional
      { t: 5, v: 1.34 },
    ])
      .track('camFocusX', [
        { t: 0, v: 1000 },
        { t: 1.3, v: 1530, ease: cubicOut },    // arrive at the handle
        { t: 1.9, v: 1510 },
        { t: 2.4, v: 1265, ease: cubicOut },    // whip left with Bolt
        { t: 2.78, v: 1245, ease: cubicOut },   // catch
        { t: 3.3, v: 1230, ease: sineInOut },
        { t: 3.8, v: 1215, ease: cubicInOut },  // both in frame after the escape
        { t: 4.4, v: 1265, ease: cubicInOut },
        { t: 5, v: 1265 },
      ])
      .track('camFocusY', [
        { t: 0, v: 665 },
        { t: 1.44, v: 645, ease: cubicOut },
        { t: 2.4, v: 625, ease: cubicInOut },
        { t: 2.9, v: 575, ease: cubicOut },     // tilt up to the caught robot
        { t: 3.7, v: 600, ease: cubicInOut },
        { t: 4.4, v: 645, ease: cubicInOut },
        { t: 5, v: 645 },
      ])
      .track('camPanX', [
        { t: 0, v: -10 },
        { t: 1.3, v: 12, ease: cubicOut },
        { t: 2.4, v: -32, ease: cubicOut },
        { t: 3.0, v: -10, ease: cubicInOut },
        { t: 4.4, v: 0, ease: cubicInOut },
        { t: 5, v: 0 },
      ])
      .track('camPanY', [{ t: 0, v: 0 }])
      .track('camRot', [
        { t: 0, v: -1 },
        { t: 1.44, v: -2.2, ease: cubicOut },
        { t: 2.1, v: 2.6, ease: cubicOut },     // startle snap
        { t: 2.8, v: 0.5, ease: cubicInOut },
        { t: 3.6, v: -1.6, ease: cubicOut },    // swing on the escape
        { t: 4.4, v: -1.2, ease: cubicInOut },
        { t: 5, v: -1.2 },
      ])
      .track('shake', [
        { t: 1.44, v: 2.5, dur: 0.3 },
        { t: 2.06, v: 7, dur: 0.45 },
        { t: 2.76, v: 5, dur: 0.35 },           // catch impact
      ]);

    // ---- Mira ----------------------------------------------------------
    tl.track('miraX', [
      { t: 0, v: 1258 },
      { t: 0.2, v: 1286, ease: quadIn },        // accelerate (velocity-matched)
      { t: 1.03, v: 1519, ease: linear },       // cruise
      { t: 1.31, v: 1558, ease: quadOut },      // arrive at the handle, stop
      { t: 1.44, v: 1560 },
      { t: 1.78, v: 1494, ease: cubicOut },     // step back, pulling (feet plant)
      { t: 2.06, v: 1494 },
      { t: 2.18, v: 1450, ease: cubicOut },     // stagger step 1
      { t: 2.35, v: 1400, ease: cubicOut },     // stagger step 2
      { t: 2.52, v: 1396, ease: sineInOut },
      { t: 2.62, v: 1396 },                     // gather (anticipation for the lunge)
      { t: 2.74, v: 1252, ease: cubicOut },     // LUNGE
      { t: 2.8, v: 1245, ease: cubicOut },      // plant on the catch
      { t: 3.55, v: 1245 },                     // holding him
      { t: 3.72, v: 1276, ease: cubicOut },     // recoil when he pops free
      { t: 3.95, v: 1292, ease: cubicOut },
      { t: 5, v: 1292 },
    ])
      .track('miraY', [
        { t: 0, v: 880 },
        { t: 2.06, v: 880 },
        { t: 2.13, v: 864, ease: cubicOut },    // startle hop 1
        { t: 2.2, v: 880, ease: cubicIn },
        { t: 2.27, v: 862, ease: cubicOut },    // startle hop 2
        { t: 2.35, v: 880, ease: cubicIn },
        { t: 2.72, v: 866, ease: cubicOut },    // lunge dip
        { t: 2.86, v: 880, ease: cubicIn },
        { t: 3.62, v: 868, ease: cubicOut },    // release hop
        { t: 3.74, v: 880, ease: cubicIn },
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
        { t: 2.72, v: 0.93, ease: cubicOut },   // lunge load
        { t: 2.86, v: 1.03, ease: cubicOut },
        { t: 2.96, v: 1, ease: cubicInOut },
        { t: 3.62, v: 0.96, ease: cubicOut },   // release recoil
        { t: 3.76, v: 1.02, ease: cubicOut },
        { t: 3.86, v: 1, ease: cubicInOut },
        { t: 5, v: 1 },
      ])
      .track('miraLean', [
        { t: 0, v: 0 },
        { t: 1.44, v: 0 },
        { t: 1.78, v: -3, ease: cubicOut },     // leaning back with the pull
        { t: 2.06, v: -13, ease: cubicOut },    // recoils from the whoosh
        { t: 2.4, v: -8 },
        { t: 2.62, v: -6, ease: cubicInOut },   // gathers forward
        { t: 2.76, v: -15, ease: cubicOut },    // LUNGE into the grab
        { t: 3.0, v: -5, ease: cubicInOut },    // upright, holding him up
        { t: 3.3, v: 2, ease: sineInOut },      // weight back while shaking
        { t: 3.55, v: 4 },
        { t: 3.68, v: -9, ease: cubicOut },     // recoil on the pop-free
        { t: 3.95, v: -2, ease: cubicInOut },
        { t: 4.3, v: 0, ease: cubicInOut },
        { t: 5, v: 0 },
      ]);

    this.poseKeys = [
      { t: 0, name: 'stride' },
      { t: 1.16, name: 'reachHandle', blend: 0.2, ease: cubicOut },
      { t: 1.5, name: 'reachPull', blend: 0.3, ease: cubicInOut },
      { t: 2.06, name: 'shock', blend: 0.14, ease: cubicOut },    // startle snap
      { t: 2.42, name: 'brace', blend: 0.24, ease: cubicOut },     // gathers
      { t: 2.66, name: 'reach', blend: 0.16, ease: cubicOut },     // lunge sweep
      { t: 2.96, name: 'holdUp', blend: 0.22, ease: cubicInOut },  // caught him, lifts him up
      { t: 3.72, name: 'brace', blend: 0.18, ease: cubicOut },     // arms down after the pop-free
      { t: 4.05, name: 'proud', blend: 0.3, ease: cubicInOut },    // hands on hips
    ];

    tl.state('miraExpr', [
      { t: 0, v: 'neutral' },
      { t: 0.7, v: 'determined' },
      { t: 1.9, v: 'neutral' },
      { t: 2.1, v: 'shocked' },
      { t: 2.5, v: 'determined' },              // gathers to chase
      { t: 2.66, v: 'angry' },                  // lunges
      { t: 3.4, v: 'angry' },                   // shakes him
      { t: 3.7, v: 'shocked' },                 // he escapes
      { t: 4.0, v: 'angry' },                   // scolds
      { t: 4.8, v: 'happy' },
    ]);

    // walk to the door (full gait), then planting legs for pull/stagger/lunge
    tl.action({ name: 'phaseWalk', from: 0, to: 1.25, gait: 'walk', stride: STRIDE.walk });
    tl.action({ name: 'phaseWalk', from: 1.44, to: 4.05, gait: 'walk', stride: STRIDE.walk, legsOnly: true });
    // pointing beat at the end (legacy action: arm out + micro pulses)
    tl.action({ name: 'pointPulse', from: 4.35, to: 4.95, freq: 1.6 });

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
        { t: 2.45, v: 1160, ease: cubicOut },
        { t: 2.58, v: 1150, ease: sineInOut },
        { t: 2.66, v: 1215, ease: cubicIn },    // intercepts her sweep...
        { t: 2.74, v: 1332, ease: linear },
        { t: 2.8, v: 1356, ease: cubicOut },    // ...CAUGHT in her fist
        { t: 2.96, v: 1356 },
        { t: 3.1, v: 1312, ease: cubicInOut },  // rides the raise to eye level
        { t: 3.55, v: 1310 },
        { t: 3.78, v: 1085, ease: cubicOut },   // pops free
        { t: 4.0, v: 1130, ease: cubicInOut },  // settles to hover
        { t: 5, v: 1136 },
      ])
      .track('boltY', [
        { t: 0, v: 860 },
        { t: 1.98, v: 860 },
        { t: 2.1, v: 585, ease: cubicOut },     // rockets upward past her face
        { t: 2.45, v: 570, ease: cubicInOut },
        { t: 2.6, v: 575 },
        { t: 2.66, v: 580, ease: cubicIn },
        { t: 2.74, v: 618, ease: linear },      // drops into her fist...
        { t: 2.8, v: 646, ease: cubicOut },     // ...CONTACT
        { t: 2.96, v: 648 },
        { t: 3.1, v: 584, ease: cubicInOut },   // she hauls him up
        { t: 3.55, v: 580 },
        { t: 3.78, v: 545, ease: cubicOut },
        { t: 4.0, v: 575, ease: cubicInOut },
        { t: 5, v: 583, ease: sineInOut },
      ])
      .track('boltScale', [
        { t: 0, v: 1 },
        { t: 1.98, v: 1 },
        { t: 2.08, v: 1.16, ease: cubicOut },   // swells near the lens
        { t: 2.4, v: 1, ease: cubicInOut },
        { t: 2.7, v: 1 },
        { t: 2.78, v: 1.2, ease: cubicOut },    // grab squash
        { t: 2.92, v: 1.04, ease: cubicOut },
        { t: 3.6, v: 1.04 },
        { t: 3.74, v: 1.14, ease: cubicOut },   // boing stretch
        { t: 3.92, v: 1, ease: cubicOut },
        { t: 5, v: 1 },
      ])
      .track('boltTilt', [
        { t: 0, v: 0 },
        { t: 2.74, v: 0 },
        { t: 2.84, v: -14, ease: cubicOut },    // caught: dangles from her grip
        { t: 3.1, v: 9, ease: sineInOut },      // struggle wiggle...
        { t: 3.35, v: -11, ease: sineInOut },
        { t: 3.55, v: 4, ease: sineInOut },
        { t: 3.62, v: 0 },
        { t: 3.78, v: -20, ease: cubicOut },    // spins away
        { t: 4.1, v: 0, ease: cubicOut },
        { t: 5, v: 0 },
      ])
      .state('boltExpr', [
        { t: 0, v: 'neutral' },
        { t: 1.98, v: 'happy' },                // bursting out, thrilled
        { t: 2.6, v: 'shocked' },               // sees her lunge
        { t: 2.9, v: 'angry' },                 // caught + shaken
        { t: 3.5, v: 'angry' },
        { t: 3.7, v: 'shocked' },               // pops free
        { t: 4.05, v: 'sad' },                  // being scolded
        { t: 4.7, v: 'neutral' },
      ]);

    // hover only while he is free (before burst, after escape)
    tl.action({ name: 'boltBob', from: 0, to: 1.95 });
    tl.action({ name: 'boltBob', from: 3.95, to: 5 });
    tl.action({ name: 'boltSpin', from: 1.98, to: 2.45 });

    // ---- footfall dust on the approach + later planting steps ------------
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
      { type: 'dustPuff', layer: 'fx-mid', params: { cx: 1256, cy: 874, count: 5, seed: 71 }, from: 2.72, to: 3.0 },   // lunge plant
      { type: 'emotePop', layer: 'fx-mid', params: { cx: 1428, cy: 566, kind: 'excl', seed: 4 }, from: 2.76, to: 3.12 },  // CATCH!
      { type: 'dustPuff', layer: 'fx-mid', params: { cx: 1280, cy: 874, count: 4, seed: 75 }, from: 3.7, to: 4.0 },     // recoil step
      { type: 'sparkles', layer: 'fx-mid', params: { cx: 1120, cy: 560, count: 6, seed: 12 }, from: 3.85, to: 4.5 },    // escape twinkle
      { type: 'sparkles', layer: 'fx-mid', params: { cx: 1350, cy: 700, count: 5, seed: 9 }, from: 4.3, to: 4.85 },
    ];

    return { tl };
  },

  // ---- continuous pose overlay (ALL additive — no joint pops) -----------
  poseOverlay(t, pose) {
    // hand stays on the lever — effort tremor (poses carry the position)
    if (t >= 1.28 && t < 1.5) {
      pose.shoulderR += tremor(t, { amp: 5, freq: 18, seed: 1 });
      pose.elbowR += tremor(t, { amp: 2, freq: 18, seed: 4 }) * 0.5;
    }
    if (t >= 1.5 && t < 2.06) {
      pose.shoulderR += tremor(t, { amp: 2, freq: 12, seed: 1 });
      pose.neck += tremor(t, { amp: 1.2, freq: 12, seed: 2 });
    }
    // head whips to track Bolt (follow-through on the whoosh)
    if (t >= 2.1 && t < 3.1) {
      const keys = [[2.1, -8], [2.4, -17], [2.66, -6], [2.9, -12], [3.08, -4]];
      let v = keys[keys.length - 1][1];
      for (let i = 0; i < keys.length - 1; i++) {
        const [t0, v0] = keys[i];
        const [t1, v1] = keys[i + 1];
        if (t >= t0 && t < t1) { v = v0 + ((v1 - v0) * (t - t0)) / (t1 - t0); break; }
      }
      pose.neck = v;
    }
    // holding him up: arm carries a small struggling weight (matches boltTilt)
    if (t >= 3.0 && t < 3.58) {
      pose.shoulderR += osc(t, 3.0, 3.58, 3.2, 6, 0);
      pose.elbowR += osc(t, 3.0, 3.58, 3.2, 5, 0.6);
      pose.neck += osc(t, 3.0, 3.58, 1.6, 2, 0.3);
      pose.shoulderR += tremor(t, { amp: 1.6, freq: 12, seed: 4 });
    }
    // release follow-through: arms fling up as he pops free
    if (t >= 3.6 && t < 3.78) {
      const kick = Math.sin(Math.PI * clamp((t - 3.6) / 0.18, 0, 1));
      pose.shoulderR += -18 * kick;
      pose.shoulderL += 16 * kick;
      pose.elbowR += -12 * kick;
      pose.elbowL += 10 * kick;
    }
    // settle tremor right after the stagger (before the lunge)
    if (t >= 2.42 && t < 2.6) {
      pose.shoulderR += tremor(t, { amp: 2.2, freq: 12, seed: 4 });
      pose.shoulderL -= tremor(t, { amp: 2.2, freq: 12, seed: 7 });
    }
    // scold breathing in the close-up
    if (t >= 4.1) {
      const b = Math.sin(t * 2.9);
      pose.shoulderR += 1.6 * b;
      pose.shoulderL -= 1.6 * b;
      pose.neck += 1.1 * Math.sin(t * 2.1);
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
