# EkisCodex — AI-Assisted 2D Cartoon Storytelling Engine

A reusable, code-driven visual production system for long-form animated YouTube
storytelling: original chibi-inspired characters, illustrated environments,
pose-based puppet animation, keyframed camera work and storyboard-driven scenes.

> **Status: Visual Prototype (v0.1)** — the first-task prototype described below is
> complete and ready for visual review before the full production engine is built.

## What's here

```
prototype/
├── index.html                 # prototype review viewer (tabs below)
├── css/prototype.css          # studio UI theme
├── js/
│   ├── engine/
│   │   ├── easing.js          # easing library
│   │   ├── timeline.js        # keyframed tracks, state tracks, action windows
│   │   ├── camera.js          # depth-parallax camera model + shot helpers
│   │   └── svg.js             # SVG construction helpers (limbs, shapes, text)
│   ├── characters/
│   │   ├── rig.js             # generic puppet rig (joints, poses, expressions)
│   │   ├── mira.js            # protagonist: geometry, 5 expressions, 5 poses, walk cycle
│   │   └── bolt.js            # supporting robot cat: screen-face expressions, hover
│   ├── environments/
│   │   └── bedroom.js         # golden-hour bedroom, 6 parallax layers
│   ├── storyboard/
│   │   └── scene15.js         # "Morning Greeting" — 15 s scene data + shot list
│   └── app.js                 # viewer: sheets, environment lab, scene player
└── test/
    ├── engine.test.mjs        # headless suite (markup, timeline, camera coverage)
    └── render-frame.mjs       # headless frame renderer (jsdom → SVG → PNG)
```

## Run it

```bash
cd prototype
python3 -m http.server 8080 --bind 0.0.0.0
# open http://localhost:8080
```

No build step — plain ES modules.

### Prototype viewer

1. **Character Sheet** — turnarounds (front / ¾ / side), five facial expressions,
   five body poses, Bolt's screen-face set, locked palette.
2. **Environment** — the bedroom with per-layer visibility toggles and a
   parallax camera slider (depths: sky 0.15 → foreground 1.30).
3. **Animated Scene (15 s)** — playback at 1920×1080 / 30 FPS with frame stepping,
   shot markers, storyboard shot list, HUD, PNG frame export and WebM recording.
   Shortcuts: `Space` play/pause · `←`/`→` frame step · `R` restart.

### Tests & headless rendering

```bash
cd prototype
node test/engine.test.mjs        # 50+ assertions incl. camera void-coverage proof
node test/render-frame.mjs 0 4.5 10.4   # writes out/frame_*.svg (rasterise with resvg)
```

## Art direction (locked)

- **Chibi proportions** — oversized heads (~45 % of height), simplified readable bodies,
  rounded faces, exaggerated expressions and reactions, strong silhouettes.
- **Illustration** — bold dark outlines (`#2b1b3d`), smooth saturated fills,
  soft gradients, environmental lighting (golden-hour key light through the window),
  detailed backgrounds with simplified character anatomy.
- **Composition** — 16:9, foreground/middle/background separation, dynamic camera
  perspectives, one clear focal point per frame.

### Cast

| Character | Role | Signature |
|-----------|------|-----------|
| **Mira** | Protagonist | Coral flame-tuft hair, gold star clip, teal jacket, emerald eyes |
| **Bolt** | Supporting (robot cat) | Floating yellow body, cyan screen face, antenna LED |

Character identity is locked by construction: every scene reuses the same
generated geometry from `characters/*.js` — designs can never drift between shots.

## Animation system

- **Puppet rigs** — nested SVG joints (`lean`, `neck`, shoulders, elbows, hips, knees)
  driven by named pose tables; expression groups swap instantly; eyelid blink overlay.
- **Procedural actions** — walk cycle (hip swing + foot lift + body bob), wave,
  point pulse, jump with tuck + landing squash, Bolt hover bob and spin.
- **Camera** — per-layer depth scaling: `z_d = 1 + (zoom − 1) × depth`, focus-point
  framing and pan offsets, so push-ins, pull-outs and pans produce true parallax.
  The test suite proves the backdrop never exposes void space across all 450 frames.
- **Timeline** — keyframed numeric tracks (per-segment easing), discrete state
  tracks (poses/expressions) and action windows; everything samples cleanly at any
  time, so scrubbing is exact.

## The 15-second scene — "Morning Greeting"

| Shot | Time | Camera | Action |
|------|------|--------|--------|
| A · Establishing Pan | 0.0–3.2 s | **PAN** L→R | Mira struts in (walk cycle), fade in |
| B · The Wave | 3.2–5.6 s | hold | Mira waves — expression flips to happy |
| C · Bolt Arrives | 5.6–8.2 s | drift | Bolt zips in and spins; Mira points |
| D · Push-In Reaction | 8.2–11.0 s | **PUSH-IN** 1.14× → 2.2× | shocked → overjoyed close-up |
| E · Celebration Pull-Out | 11.0–13.2 s | **PULL-OUT** 2.2× → 1.06× | both characters jump for joy |
| F · Hero Wide | 13.2–15.0 s | settle | resting happy pose, fade out |

Three required camera moves (pan / push-in / pull-out) and three required actions
(walk / wave / jump) are all present, plus Bolt's spin as a bonus.

## Roadmap (after visual sign-off)

1. Expand each character to the full 12-expression / multi-pose reference library.
2. More environments (school, street, restaurant, vehicles) on the same layer system.
3. Scene compiler: narration → shot list → rendered timeline (JSON scene schema).
4. Pose-interpolation locomotion, lip-sync mouth sets, prop interaction library.
5. Render pipeline: headless frame export → video assembly at 1080p30.
