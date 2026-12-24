// SCENE E — "THE BOW" (45 s, Ember's production debut — Phase 3 story test).
// Story: quiet morning → Ember carries a wrapped gift to the nightstand →
// the closet door BURSTS open (Bolt, hiding) → the slam topples the gift →
// Ember dives and CATCHES it → scolds Bolt → he nods sorry → she sets the
// gift right, upright, and all is well.
// Arc: situation → action → complication → interaction → reaction → resolution.
// NOTE: lead-character tracks keep the legacy `mira*` namespace (see app.js CAST);
// `character: 'ember'` swaps the art/pose/meta underneath them.

import { Timeline } from '../engine/timeline.js';
import { cubicInOut, cubicOut, cubicIn, sineInOut, linear, quadIn, quadOut } from '../engine/easing.js';
import { tremor, stepTimes, STRIDE, clamp } from '../engine/anim.js';

export const SHOTS = [
  { id: 'E1', name: 'Quiet Morning', from: 0, to: 7,
    camera: 'Slow push from wide establish onto Ember by the bed',
    action: 'Ember stretches, picks up the wrapped gift, admires it' },
  { id: 'E2', name: 'The Gift', from: 7, to: 14,
    camera: 'Track right with her walk, settle medium on the nightstand',
    action: 'She carries the gift across and places it beside the lamp' },
  { id: 'E3', name: 'The Burst', from: 14, to: 22,
    camera: 'WHIP right to the door, dutch on the bang, pull to two-shot',
    action: 'Closet door bursts open — Bolt startles out; Ember recoils and points' },
  { id: 'E4', name: 'The Fall', from: 22, to: 32,
    camera: 'Push onto the teetering gift, follow the drop, tight on the catch',
    action: 'The slam topples the gift — Ember dives and catches it above the floor' },
  { id: 'E5', name: 'Making Amends', from: 32, to: 36,
    camera: 'Medium two-shot, settles for the apology nod',
    action: 'Bolt hangs his antenna and nods sorry; Ember softens' },
  { id: 'E6', name: 'Setting It Right', from: 36, to: 45,
    camera: 'Track back to the nightstand, slow pull wide for the button',
    action: 'Ember sets the gift down upright; Bolt hops over; warm end' },
];

// Performance beats — names are CAST pose ids (app.js blends between them).
export const POSE_KEYS = [
  { t: 0, name: 'stand', blend: 0 },
  { t: 1.0, name: 'relief', blend: 0.7 },    // morning stretch
  { t: 2.6, name: 'reach', blend: 0.35 },    // reach for the gift
  { t: 3.3, name: 'hold', blend: 0.3 },      // lift to chest
  { t: 7.0, name: 'hold', blend: 0 },
  { t: 9.4, name: 'crouch', blend: 0.5 },    // set it down
  { t: 10.6, name: 'proud', blend: 0.6 },    // admire placement
  { t: 12.6, name: 'stride', blend: 0.4 },   // step back
  { t: 13.6, name: 'stand', blend: 0.3 },
  { t: 14.1, name: 'shock', blend: 0.12 },   // BANG
  { t: 15.5, name: 'point', blend: 0.25 },   // accuse the door
  { t: 23.3, name: 'shock', blend: 0.1 },    // box tips
  { t: 23.6, name: 'reach', blend: 0.12 },   // dive
  { t: 24.0, name: 'reach', blend: 0 },
  { t: 24.7, name: 'hold', blend: 0.3 },     // pull to chest
  { t: 26.5, name: 'point', blend: 0.3 },    // scold
  { t: 29.5, name: 'hold', blend: 0.4 },
  { t: 32.0, name: 'relief', blend: 0.6 },   // softened
  { t: 36.0, name: 'stride', blend: 0.4 },   // walk back
  { t: 37.6, name: 'crouch', blend: 0.45 },  // set it right
  { t: 38.6, name: 'proud', blend: 0.6 },
  { t: 41.0, name: 'gesture', blend: 0.4 },  // wave at Bolt
  { t: 43.0, name: 'stand', blend: 0.5 },
  { t: 45, name: 'stand', blend: 0 },
];

// The gift box lives in the fx-mid layer (drawn in front of Ember's hands).
export const BOX_MARKUP = `
  <g data-box transform="translate(762 668)">
    <ellipse cx="0" cy="34" rx="34" ry="7" fill="#000" opacity="0.25"/>
    <rect x="-34" y="-32" width="68" height="64" rx="5" fill="#ffd166" stroke="#2b1b3d" stroke-width="4"/>
    <path d="M -34 -8 L 34 -8" stroke="#2b1b3d" stroke-width="3" opacity="0.35"/>
    <rect x="-7" y="-32" width="14" height="64" fill="#e85d75" stroke="#2b1b3d" stroke-width="3"/>
    <path d="M -7 -32 L -7 32" stroke="#2b1b3d" stroke-width="2" opacity="0.4"/>
    <path d="M 0 -32 C -22 -46 -30 -34 -14 -30 C -6 -28 -2 -30 0 -32 Z" fill="#e85d75" stroke="#2b1b3d" stroke-width="3"/>
    <path d="M 0 -32 C 22 -46 30 -34 14 -30 C 6 -28 2 -30 0 -32 Z" fill="#e85d75" stroke="#2b1b3d" stroke-width="3"/>
    <circle cx="0" cy="-32" r="5" fill="#ff8fab" stroke="#2b1b3d" stroke-width="3"/>
  </g>`;

export const SCENE = {
  id: 'E',
  label: 'E · The Bow',
  env: 'bedroom',
  character: 'ember',
  duration: 45,
  SHOTS,
  follow: true,
  poseKeys: POSE_KEYS,
  extraLayers: { 'fx-mid': BOX_MARKUP },

  build() {
    const tl = new Timeline(45);

    // ---- camera --------------------------------------------------------
    tl.track('camZoom', [
      { t: 0, v: 1.0 },
      { t: 6, v: 1.06, ease: sineInOut },
      { t: 9.4, v: 1.14, ease: cubicInOut },     // push on the placement
      { t: 13.6, v: 1.1, ease: sineInOut },
      { t: 14.15, v: 1.2, ease: cubicOut },      // bang-in
      { t: 17, v: 1.12, ease: cubicInOut },
      { t: 23.3, v: 1.14, ease: sineInOut },
      { t: 24.05, v: 1.22, ease: cubicOut },     // catch close
      { t: 26.5, v: 1.12, ease: cubicInOut },
      { t: 31.6, v: 1.16, ease: cubicInOut },    // apology nod
      { t: 36, v: 1.1, ease: cubicInOut },
      { t: 41, v: 1.08, ease: sineInOut },
      { t: 45, v: 1.02, ease: cubicInOut },      // pull wide button
    ])
      .track('camFocusX', [
        { t: 0, v: 960 },
        { t: 6, v: 830, ease: sineInOut },
        { t: 9.4, v: 1180, ease: cubicInOut },
        { t: 13.6, v: 1100, ease: sineInOut },
        { t: 14.2, v: 1580, ease: cubicOut },    // WHIP to door
        { t: 17, v: 1230, ease: cubicInOut },
        { t: 23.9, v: 1250, ease: cubicOut },
        { t: 24.4, v: 1150, ease: cubicInOut },
        { t: 26.5, v: 1140, ease: sineInOut },
        { t: 31.6, v: 1215, ease: cubicInOut },
        { t: 37.6, v: 1180, ease: cubicInOut },
        { t: 41, v: 1150, ease: sineInOut },
        { t: 45, v: 1060, ease: cubicInOut },
      ])
      .track('camFocusY', [
        { t: 0, v: 600 },
        { t: 6, v: 640, ease: sineInOut },
        { t: 9.4, v: 700, ease: cubicInOut },
        { t: 13.6, v: 640, ease: sineInOut },
        { t: 14.2, v: 560, ease: cubicOut },
        { t: 17, v: 660, ease: cubicInOut },
        { t: 24.05, v: 780, ease: cubicOut },    // floor-level catch
        { t: 26.5, v: 700, ease: cubicInOut },
        { t: 31.6, v: 720, ease: sineInOut },
        { t: 37.6, v: 740, ease: cubicInOut },
        { t: 41, v: 660, ease: sineInOut },
        { t: 45, v: 620, ease: cubicInOut },
      ])
      .track('camRot', [
        { t: 0, v: 0 },
        { t: 14.1, v: 0 },
        { t: 14.3, v: -2.4, ease: cubicOut },    // whip dutch
        { t: 15.2, v: -1.4, ease: cubicInOut },
        { t: 23.4, v: 1.6, ease: cubicOut },     // tilt with the fall
        { t: 24.2, v: 0.5, ease: cubicInOut },
        { t: 26, v: 0, ease: cubicInOut },
        { t: 45, v: 0 },
      ])
      .track('camPanX', [
        { t: 0, v: 0 },
        { t: 9.4, v: -36, ease: sineInOut },     // slide with the walk
        { t: 13.6, v: -12, ease: sineInOut },
        { t: 14.2, v: 48, ease: cubicOut },      // whip margin
        { t: 17, v: 8, ease: cubicInOut },
        { t: 24.05, v: -16, ease: cubicOut },
        { t: 26.5, v: -6, ease: sineInOut },
        { t: 37.6, v: -20, ease: cubicInOut },
        { t: 45, v: 0, ease: cubicInOut },
      ])
      .track('camPanY', [{ t: 0, v: 0 }])
      .track('shake', [
        { t: 14.12, v: 9, dur: 0.5 },            // door bang
        { t: 23.78, v: 5, dur: 0.3 },            // box impact
        { t: 24.0, v: 3, dur: 0.25 },            // catch
        { t: 38.3, v: 2, dur: 0.2 },             // set-down
      ])
      .track('fade', [
        { t: 0, v: 1 },
        { t: 1.2, v: 0, ease: cubicInOut },
        { t: 44, v: 0 },
        { t: 45, v: 1, ease: cubicInOut },
      ]);

    // ---- Ember (lead: legacy `mira*` track names) ----------------------
    tl.track('miraX', [
      { t: 0, v: 620 },
      { t: 2.6, v: 640, ease: quadIn },
      { t: 3.4, v: 700, ease: quadOut },         // step to the gift
      { t: 7.0, v: 700 },                        // admire
      { t: 7.1, v: 700, ease: quadIn },
      { t: 9.2, v: 1160, ease: quadOut },        // carry walk (cruise between)
      { t: 11.3, v: 1160 },                      // placed
      { t: 12.6, v: 1160 },
      { t: 13.4, v: 1040, ease: cubicInOut },    // step back, satisfied
      { t: 14.2, v: 1040 },
      { t: 15.0, v: 960, ease: cubicOut },       // startle stumble back
      { t: 23.4, v: 960 },
      { t: 23.95, v: 1255, ease: cubicOut },     // DIVE for the box
      { t: 25.4, v: 1130, ease: cubicInOut },    // back off holding it
      { t: 26.4, v: 1060, ease: cubicOut },
      { t: 36, v: 1060 },
      { t: 37.6, v: 1150, ease: cubicInOut },    // back to the nightstand
      { t: 45, v: 1150 },
    ])
      .track('miraY', [
        { t: 0, v: 880 },
        { t: 14.15, v: 880 },
        { t: 14.28, v: 862, ease: cubicOut },    // startle hop
        { t: 14.45, v: 880, ease: cubicIn },
        { t: 23.4, v: 880 },
        { t: 23.9, v: 868, ease: cubicOut },     // dive dip
        { t: 24.1, v: 880, ease: cubicIn },
        { t: 45, v: 880 },
      ])
      .track('miraScale', [{ t: 0, v: 1 }, { t: 45, v: 1 }])
      .track('miraSquash', [
        { t: 0, v: 1 },
        { t: 3.3, v: 1 },
        { t: 3.5, v: 0.97, ease: cubicOut },     // lift effort
        { t: 3.8, v: 1, ease: cubicInOut },
        { t: 14.2, v: 1 },
        { t: 14.32, v: 0.95, ease: cubicOut },   // startle compress
        { t: 14.5, v: 1, ease: cubicInOut },
        { t: 23.55, v: 1 },
        { t: 23.8, v: 0.94, ease: cubicOut },    // dive load
        { t: 24.0, v: 1.04, ease: cubicOut },
        { t: 24.25, v: 1, ease: cubicInOut },
        { t: 37.9, v: 1 },
        { t: 38.1, v: 0.97, ease: cubicOut },    // gentle set-down
        { t: 38.4, v: 1, ease: cubicInOut },
        { t: 45, v: 1 },
      ])
      .track('miraLean', [
        { t: 0, v: 0 },
        { t: 45, v: 0 },
      ])
      ;
    tl.state('miraExpr', [
        { t: 0, v: 'neutral' },
        { t: 2.0, v: 'joy' },                    // sees the gift
        { t: 12.4, v: 'joy' },
        { t: 14.1, v: 'surprise' },              // BANG
        { t: 15.6, v: 'anger' },                 // glare at the door
        { t: 23.3, v: 'surprise' },              // box tips
        { t: 24.2, v: 'neutral' },               // caught it
        { t: 26.4, v: 'anger' },                 // scold
        { t: 30.6, v: 'surprise' },              // he's apologising?
        { t: 32.0, v: 'joy' },                   // softened
        { t: 41, v: 'joy' },
      ]);

    // distance-phased walking — feet plant, no sliding
    tl.action({ name: 'phaseWalk', from: 7.0, to: 9.2, gait: 'walk', stride: STRIDE.walk, legsOnly: true });
    tl.action({ name: 'phaseWalk', from: 12.6, to: 13.4, gait: 'walk', stride: STRIDE.walk, legsOnly: true });
    tl.action({ name: 'phaseWalk', from: 23.45, to: 23.95, gait: 'run', stride: STRIDE.run, legsOnly: true });
    tl.action({ name: 'phaseWalk', from: 36.0, to: 37.6, gait: 'walk', stride: STRIDE.walk, legsOnly: true });

    // ---- Bolt ----------------------------------------------------------
    tl.track('boltX', [
      { t: 0, v: 960 },                          // dozing on the bed
      { t: 16.5, v: 960 },
      { t: 18.0, v: 1150, ease: quadOut },       // scamper off the bed
      { t: 19.5, v: 1258, ease: cubicInOut },    // freezes by the door
      { t: 26.8, v: 1258 },
      { t: 27.3, v: 1180, ease: cubicOut },      // retreat hop under the scold
      { t: 30.0, v: 1180 },
      { t: 31.6, v: 1215, ease: cubicInOut },    // creeps closer to apologise
      { t: 40.0, v: 1215 },
      { t: 41.2, v: 1300, ease: cubicOut },      // happy hop beside her
      { t: 45, v: 1300 },
    ])
      .track('boltY', [
        { t: 0, v: 634 },                        // blanket top (700) − feet offset
        { t: 14.2, v: 634 },
        { t: 14.35, v: 596, ease: cubicOut },    // startle pop
        { t: 14.7, v: 634, ease: cubicIn },
        { t: 16.4, v: 814, ease: cubicIn },      // drops to the floor
        { t: 17.0, v: 770, ease: cubicOut },     // scamper hop 1
        { t: 17.4, v: 814, ease: cubicIn },
        { t: 17.9, v: 774, ease: cubicOut },     // hop 2
        { t: 18.3, v: 814, ease: cubicIn },
        { t: 27.0, v: 770, ease: cubicOut },     // retreat hop
        { t: 27.4, v: 814, ease: cubicIn },
        { t: 30.6, v: 772, ease: cubicOut },     // apology hop
        { t: 31.0, v: 814, ease: cubicIn },
        { t: 40.6, v: 770, ease: cubicOut },     // final hop
        { t: 41.0, v: 814, ease: cubicIn },
        { t: 41.4, v: 772, ease: cubicOut },
        { t: 41.8, v: 814, ease: cubicIn },
        { t: 45, v: 814 },
      ])
      .track('boltScale', [{ t: 0, v: 1.05 }, { t: 45, v: 1.05 }])
      .track('boltTilt', [
        { t: 0, v: 0 },
        { t: 30.2, v: 0 },
        { t: 30.5, v: 16, ease: cubicOut },      // nod 1
        { t: 30.9, v: 0, ease: cubicInOut },
        { t: 31.3, v: 16, ease: cubicOut },      // nod 2
        { t: 31.7, v: 0, ease: cubicInOut },
        { t: 45, v: 0 },
      ])
      ;
    tl.state('boltExpr', [
        { t: 0, v: 'neutral' },
        { t: 14.15, v: 'shocked' },              // caught in the act
        { t: 16.2, v: 'sad' },                   // guilty
        { t: 29.6, v: 'neutral' },
        { t: 31.4, v: 'happy' },                 // forgiven
        { t: 45, v: 'happy' },
      ]);
    tl.action({ name: 'boltBob', from: 14.35, to: 16.4 });  // airborne only

    // ---- the gift box (extra layer, driven in hook) --------------------
    tl.track('boxX', [
      { t: 0, v: 762 },                          // on the bed
      { t: 7.0, v: 762 },
      { t: 7.1, v: 762, ease: quadIn },
      { t: 9.2, v: 1222, ease: quadOut },        // carried (mirrors miraX +62)
      { t: 10.15, v: 1290, ease: cubicInOut },   // reaches its spot
      { t: 23.2, v: 1290 },
      { t: 23.6, v: 1264, ease: quadIn },        // tips toward her
      { t: 24.0, v: 1258, ease: quadOut },       // caught
      { t: 25.4, v: 1192, ease: cubicInOut },    // chest hold (mirrors miraX +62)
      { t: 26.4, v: 1122, ease: cubicOut },
      { t: 36, v: 1122 },
      { t: 37.6, v: 1212, ease: cubicInOut },
      { t: 38.3, v: 1290, ease: cubicInOut },    // returned to the spot
      { t: 45, v: 1290 },
    ])
      .track('boxY', [
        { t: 0, v: 668 },
        { t: 2.9, v: 668 },                      // rests on the bed until she reaches
        { t: 3.4, v: 640, ease: cubicOut },      // lifted
        { t: 7.0, v: 640 },
        { t: 9.2, v: 640 },
        { t: 10.15, v: 716, ease: cubicInOut },  // lowered onto the nightstand (top 740)
        { t: 10.35, v: 706, ease: cubicOut },    // settle
        { t: 10.55, v: 710, ease: cubicInOut },
        { t: 23.2, v: 710 },
        { t: 23.5, v: 780, ease: quadIn },       // topple
        { t: 23.75, v: 848, ease: quadIn },      // floor impact (880 − 32)
        { t: 23.95, v: 796, ease: quadOut },     // bounce
        { t: 24.2, v: 846, ease: quadIn },
        { t: 24.4, v: 838, ease: quadOut },
        { t: 24.6, v: 848, ease: quadIn },
        { t: 24.9, v: 740, ease: cubicOut },     // scooped to the chest
        { t: 36, v: 740 },
        { t: 37.6, v: 706, ease: cubicInOut },
        { t: 38.3, v: 710, ease: cubicInOut },   // set down
        { t: 45, v: 710 },
      ])
      .track('boxRot', [
        { t: 0, v: 0 },
        { t: 23.2, v: 0 },
        { t: 23.45, v: 40, ease: quadIn },
        { t: 23.75, v: 120, ease: linear },
        { t: 24.0, v: 160, ease: quadOut },      // caught mid-tumble
        { t: 24.9, v: 180, ease: cubicInOut },   // upside-down in her arms
        { t: 37.8, v: 180 },
        { t: 38.3, v: 360, ease: cubicInOut },   // flipped upright as she sets it
        { t: 45, v: 360 },
      ]);

    // ---- fx ------------------------------------------------------------
    const xAt = (t) => tl.sample('miraX', t);
    const contacts = [
      ...stepTimes(xAt, STRIDE.walk, 7.1, 9.2),
      ...stepTimes(xAt, STRIDE.walk, 12.6, 13.4),
      ...stepTimes(xAt, STRIDE.run, 23.5, 23.95),
      ...stepTimes(xAt, STRIDE.walk, 36.1, 37.6),
    ];
    this.fx = [
      { type: 'ambientMotes', layer: 'fx-fg', params: { count: 20 }, from: 0, to: 45 },
      ...contacts.map((ct, i) => ({
        type: 'dustPuff', layer: 'fx-mid',
        params: { cx: Math.round(xAt(ct) + (i % 2 ? 14 : -14)), cy: 874, count: 4, seed: 5 + i * 4 },
        from: ct, to: ct + 0.3,
      })),
      { type: 'sparkles', layer: 'fx-mid', params: { cx: 762, cy: 630, count: 6, seed: 11 }, from: 3.4, to: 4.0 },   // gift lift
      // door burst
      { type: 'dustPuff', layer: 'fx-mid', params: { cx: 1672, cy: 668, count: 5, seed: 44 }, from: 14.05, to: 14.55 },
      { type: 'dustPuff', layer: 'fx-mid', params: { cx: 1710, cy: 830, count: 8, seed: 51 }, from: 14.15, to: 14.75 },
      { type: 'windStreaks', layer: 'fx-mid', params: { count: 6, color: '#fff3cf', opacity: 0.7 }, from: 14.05, to: 14.6 },
      { type: 'emotePop', layer: 'fx-mid', params: { cx: 985, cy: 530, kind: 'excl', seed: 4 }, from: 14.3, to: 14.8 },   // Ember's startle
      // the fall + catch
      { type: 'dustPuff', layer: 'fx-mid', params: { cx: 1264, cy: 874, count: 6, seed: 61 }, from: 23.78, to: 24.15 },
      { type: 'dustPuff', layer: 'fx-mid', params: { cx: 1255, cy: 874, count: 5, seed: 71 }, from: 23.95, to: 24.3 },   // dive plant
      { type: 'emotePop', layer: 'fx-mid', params: { cx: 1240, cy: 700, kind: 'excl', seed: 9 }, from: 24.05, to: 24.5 }, // CATCH!
      // scold + apology + ending
      { type: 'emotePop', layer: 'fx-mid', params: { cx: 1055, cy: 535, kind: 'excl', seed: 12 }, from: 26.6, to: 27.05 },
      { type: 'emotePop', layer: 'fx-mid', params: { cx: 1215, cy: 715, kind: 'heart', seed: 14 }, from: 31.4, to: 32.1 },
      { type: 'sparkles', layer: 'fx-mid', params: { cx: 1290, cy: 690, count: 7, seed: 17 }, from: 38.35, to: 39.1 },   // gift set right
      { type: 'emotePop', layer: 'fx-mid', params: { cx: 1300, cy: 630, kind: 'star', seed: 19 }, from: 41.0, to: 41.65 },
    ];

    return { tl };
  },

  // ---- continuous pose overlay (ALL additive — no joint pops) -----------
  poseOverlay(t, pose) {
    // constant life: breathing
    pose.neck += 1.1 * Math.sin(t * 1.6);
    pose.shoulderR += 0.7 * Math.sin(t * 1.3 + 0.7);
    pose.shoulderL -= 0.7 * Math.sin(t * 1.3 + 0.7);
    // startle tremor after the bang
    if (t >= 14.3 && t < 15.4) {
      pose.shoulderR += tremor(t, { amp: 2.4, freq: 16, seed: 1 });
      pose.shoulderL += tremor(t, { amp: 2.2, freq: 15, seed: 2 });
      pose.neck += tremor(t, { amp: 1.2, freq: 14, seed: 3 });
    }
    // catch effort: arms carry the weight of the box
    if (t >= 24.7 && t < 26.4) {
      pose.shoulderR += tremor(t, { amp: 1.8, freq: 12, seed: 4 });
      pose.elbowR += tremor(t, { amp: 1.4, freq: 12, seed: 5 }) * 0.6;
      pose.shoulderL += tremor(t, { amp: 1.6, freq: 11, seed: 6 });
    }
    // pointing accusation pulses with the scold
    if (t >= 26.5 && t < 29.4) {
      const k = Math.sin(Math.PI * clamp((t - 26.5) / 2.9, 0, 1));
      pose.shoulderR += -6 * k * Math.abs(Math.sin(t * 7));
      pose.neck += 2 * k * Math.sin(t * 5);
    }
    // relief sigh after the apology
    if (t >= 32.0 && t < 33.4) {
      const u = (t - 32.0) / 1.4;
      pose.neck += 5 * Math.sin(Math.PI * u);
      pose.lean += -2.5 * Math.sin(Math.PI * u);
    }
  },

  // ---- door burst physics + box transform ------------------------------
  hook(t, { stage, tl }) {
    const clampN = clamp;
    // closet door BURSTS open at 14.0 with overshoot, then sways
    const door = stage.querySelector('[data-door-leaf]');
    const plank = stage.querySelector('[data-plank]');
    const handle = stage.querySelector('[data-handle]');
    let a = 0;
    if (t >= 14.0) {
      const u = clampN((t - 14.0) / 0.42, 0, 1);
      a = -66 * cubicOut(u);
      if (t > 14.42 && t < 15.6) {
        a += -7 * Math.sin((t - 14.42) * 6.5) * Math.exp(-(t - 14.42) * 2.4); // swing-back
      } else if (t >= 15.6) {
        a = -66 + 3.5 * Math.sin((t - 15.6) * 0.9); // lazy sway
      }
    }
    if (door) {
      if (Math.abs(a) > 0.01) door.setAttribute('transform', `rotate(${a.toFixed(2)} 1630 652)`);
      else door.removeAttribute('transform');
    }
    if (plank) {
      plank.setAttribute('transform', Math.abs(a) > 0.01
        ? `rotate(-8 1600 640) rotate(${a.toFixed(2)} 1630 652)`
        : 'rotate(-8 1600 640)');
    }
    // handle: rattled by the burst, then loose
    if (handle) {
      let h = 0;
      if (t >= 14.0 && t < 14.6) h = -30 + 16 * Math.sin((t - 14.0) * 34) * Math.exp(-(t - 14.0) * 5.5);
      else if (t >= 14.6 && t < 15.4) h = 6 * Math.sin((t - 14.6) * 9) * Math.exp(-(t - 14.6) * 2.5);
      handle.setAttribute('transform', Math.abs(h) > 0.05 ? `rotate(${h.toFixed(1)} 1666 654)` : '');
    }
    // light flooding out grows with the opening
    const crack = stage.querySelector('[data-closet-crack]');
    if (crack) {
      const open = t < 14.0 ? 0 : Math.min(1, Math.abs(a) / 66);
      crack.setAttribute('opacity', (0.75 + 0.45 * open).toFixed(2));
    }

    // idle life
    const plant = stage.querySelector('[data-plant]');
    if (plant) plant.setAttribute('transform', `rotate(${(Math.sin(t * 1.5) * 1.4).toFixed(2)} 149 546)`);
    const glow = stage.querySelector('[data-lamp] ellipse:last-of-type');
    if (glow) glow.setAttribute('opacity', (0.45 + 0.08 * Math.sin(t * 3.1)).toFixed(2));

    // the gift box: position + rotation from its tracks
    const box = stage.querySelector('[data-box]');
    if (box) {
      const x = tl.sample('boxX', t);
      const y = tl.sample('boxY', t);
      const r = tl.sample('boxRot', t);
      box.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)})`);
    }
  },
};

export default SCENE;
