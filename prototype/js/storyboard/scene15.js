// SCENE 15s — "Morning Greeting"
//
// The first animated scene of the prototype: a single continuous take with
// three named camera moves (PAN, PUSH-IN, PULL-OUT) and three character
// actions (walk, wave, jump), plus Bolt's spin entrance.
//
// Storyboard system: every shot carries the full breakdown
// (characters, environment, emotion, pose, camera, props, action, transition).

import { Timeline } from '../engine/timeline.js';
import { cubicInOut, cubicOut, quadIn, quadOut, sineInOut, linear } from '../engine/easing.js';

export const FPS = 30;
export const DURATION = 15; // seconds -> 450 frames @ 30fps

export const SHOTS = [
  {
    id: 'A',
    name: 'Establishing Pan',
    from: 0,
    to: 3.2,
    camera: 'PAN — left to right',
    characters: 'Mira',
    environment: 'Bedroom (golden hour)',
    emotion: 'Cheerful determination',
    pose: 'stride (walk cycle)',
    props: '—',
    action: 'Mira struts into the room as the camera pans across it',
    transition: 'Fade in from black',
  },
  {
    id: 'B',
    name: 'The Wave',
    from: 3.2,
    to: 5.6,
    camera: 'HOLD — settle after pan',
    characters: 'Mira',
    environment: 'Bedroom (golden hour)',
    emotion: 'Happy',
    pose: 'wave',
    props: '—',
    action: 'Mira stops, turns her greeting into a big wave',
    transition: 'Continuous (no cut)',
  },
  {
    id: 'C',
    name: 'Bolt Arrives',
    from: 5.6,
    to: 8.2,
    camera: 'DRIFT — slow truck right',
    characters: 'Mira, Bolt',
    environment: 'Bedroom (golden hour)',
    emotion: 'Delight',
    pose: 'point',
    props: 'Bolt (robot cat)',
    action: 'Bolt zips in from the right and spins; Mira points at him',
    transition: 'Continuous (no cut)',
  },
  {
    id: 'D',
    name: 'Push-In Reaction',
    from: 8.2,
    to: 11.0,
    camera: 'PUSH-IN — wide to close-up (1.14x → 2.2x)',
    characters: 'Mira (Bolt at frame edge)',
    environment: 'Bedroom (golden hour)',
    emotion: 'Shocked → overjoyed',
    pose: 'idle + expression swaps',
    props: '—',
    action: 'Camera pushes into Mira’s face as her expression flips to shock, then joy',
    transition: 'Continuous (no cut)',
  },
  {
    id: 'E',
    name: 'Celebration Pull-Out',
    from: 11.0,
    to: 13.2,
    camera: 'PULL-OUT — close-up to wide (2.2x → 1.06x)',
    characters: 'Mira, Bolt',
    environment: 'Bedroom (golden hour)',
    emotion: 'Excited',
    pose: 'cheer (jump)',
    props: '—',
    action: 'Both characters jump for joy as the camera pulls back',
    transition: 'Continuous (no cut)',
  },
  {
    id: 'F',
    name: 'Hero Wide',
    from: 13.2,
    to: 15.0,
    camera: 'SETTLE — micro ease to rest',
    characters: 'Mira, Bolt',
    environment: 'Bedroom (golden hour)',
    emotion: 'Happy (resting)',
    pose: 'idle',
    props: '—',
    action: 'Mira beams, Bolt hovers with a happy screen',
    transition: 'Fade to black',
  },
];

export function buildScene() {
  const tl = new Timeline(DURATION);

  // ---- camera -----------------------------------------------------------
  // Model: screen = z_d * p + C - z_d * F - pan * d
  tl.track('camZoom', [
    { t: 0, v: 1.14 },
    { t: 8.2, v: 1.14 },
    { t: 10.6, v: 2.2, ease: cubicInOut }, // PUSH-IN (head-and-shoulders close-up)
    { t: 11.0, v: 2.2 },
    { t: 13.0, v: 1.06, ease: cubicInOut }, // PULL-OUT
    { t: 15, v: 1.03, ease: sineInOut },
  ])
    .track('camFocusX', [
      { t: 0, v: 960 },
      { t: 8.2, v: 960 },
      { t: 10.6, v: 640, ease: cubicInOut },
      { t: 11.0, v: 640 },
      { t: 13.0, v: 960, ease: cubicInOut },
      { t: 15, v: 960 },
    ])
    .track('camFocusY', [
      { t: 0, v: 540 },
      { t: 8.2, v: 540 },
      { t: 10.6, v: 615, ease: cubicInOut },
      { t: 11.0, v: 615 },
      { t: 13.0, v: 540, ease: cubicInOut },
      { t: 15, v: 540 },
    ])
    .track('camPanX', [
      { t: 0, v: -130 },
      { t: 3.2, v: 45, ease: cubicOut }, // PAN
      { t: 8.2, v: 45 },
      { t: 10.6, v: 0, ease: cubicInOut },
      { t: 15, v: 0 },
    ])
    .track('camPanY', [{ t: 0, v: 0 }]);

  // ---- Mira -------------------------------------------------------------
  tl.track('miraX', [
    { t: 0, v: -170 },
    { t: 0.35, v: -170 },
    { t: 3.1, v: 615, ease: linear },
    { t: 3.35, v: 640, ease: cubicOut },
    { t: 15, v: 640 },
  ]).track('miraY', [
    { t: 0, v: 880 },
    { t: 11.5, v: 880 },
    { t: 11.9, v: 742, ease: quadOut },
    { t: 12.3, v: 880, ease: quadIn },
    { t: 12.44, v: 868, ease: quadOut },
    { t: 12.58, v: 880, ease: quadIn },
    { t: 15, v: 880 },
  ]);

  tl.state('miraPose', [
    { t: 0, v: 'stride' },
    { t: 3.15, v: 'idle' },
    { t: 3.6, v: 'wave' },
    { t: 5.45, v: 'idle' },
    { t: 5.8, v: 'point' },
    { t: 7.05, v: 'idle' },
    { t: 11.5, v: 'cheer' },
    { t: 12.45, v: 'idle' },
    { t: 15, v: 'idle' },
  ]).state('miraExpr', [
    { t: 0, v: 'neutral' },
    { t: 3.35, v: 'happy' },
    { t: 8.45, v: 'shocked' },
    { t: 9.7, v: 'happy' },
    { t: 15, v: 'happy' },
  ]);

  // ---- Bolt -------------------------------------------------------------
  tl.track('boltX', [
    { t: 0, v: 2260 },
    { t: 5.55, v: 2260 },
    { t: 6.35, v: 1290, ease: cubicOut },
    { t: 8.2, v: 1290 },
    { t: 9.6, v: 850, ease: cubicInOut },
    { t: 11.5, v: 850 },
    { t: 13.0, v: 905, ease: cubicInOut },
    { t: 15, v: 905 },
  ]).track('boltY', [
    { t: 0, v: 470 },
    { t: 11.5, v: 470 },
    { t: 11.9, v: 368, ease: quadOut },
    { t: 12.3, v: 470, ease: quadIn },
    { t: 15, v: 470 },
  ]);

  tl.state('boltExpr', [
    { t: 0, v: 'neutral' },
    { t: 5.6, v: 'happy' },
    { t: 15, v: 'happy' },
  ]);

  // ---- global -----------------------------------------------------------
  tl.track('fade', [
    { t: 0, v: 1 },
    { t: 0.55, v: 0, ease: cubicOut },
    { t: 14.35, v: 0 },
    { t: 15, v: 1, ease: quadIn },
  ]);

  // ---- procedural action windows ---------------------------------------
  tl.action({ name: 'walk', from: 0.35, to: 3.15, freq: 2.8 })
    .action({ name: 'wave', from: 3.6, to: 5.45, freq: 2.2 })
    .action({ name: 'pointPulse', from: 5.8, to: 7.05, freq: 1.6 })
    .action({ name: 'boltSpin', from: 6.05, to: 6.9 })
    .action({ name: 'jump', from: 11.5, to: 12.42 })
    .action({ name: 'landSquash', from: 12.3, to: 12.58 })
    .action({ name: 'boltBob', from: 0, to: 15 })
    .action({ name: 'motes', from: 0, to: 15 });

  return tl;
}
