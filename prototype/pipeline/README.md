# Production pipeline

Script → plan → storyboard → animation → render, as runnable commands.
Each stage names what is automated vs. semi-automated vs. manual today.

| # | Stage | Command | Automation |
|---|---|---|---|
| 1 | Narration / script | write `pipeline/scripts/*.txt` (blank-line beats, `#` labels) | **manual** (writer) |
| 2 | Beat extraction | `node pipeline/extract-beats.mjs pipeline/scripts/the-bow.txt` → `out/plan/beats.json` | **semi** — auto split + keyword intent tags, human confirms tags |
| 3 | Scene breakdown | `node pipeline/breakdown.mjs` → `out/plan/production-plan.json` | **semi** — rule-based scene matching with confidence; producer can override per beat |
| 4 | Asset selection | derived inside `breakdown.mjs` from `scene-registry.mjs` | **semi** — auto checklist (env/cast/props/fx/audio), human signs off |
| 5 | Storyboard | `node pipeline/storyboard.mjs` → `out/plan/storyboard.md` | **automated** — shot tables read from each scene's live `SHOTS` export |
| 6 | Animation | engine timeline + pose libraries (`js/storyboard/*`, `js/characters/*`) | **automated** — pose-based puppet animation, verified by `engine.test` + `qc-motion` |
| 7 | Audio | narration recorded/TTS'd externally → `--audio file.mp3` | **manual** capture, **automated** mux |
| 8 | Render | `node pipeline/render.mjs E [--audio narration.mp3]` | **automated** — tests → frames → h264 → optional mux |

## Quickstart

```bash
node pipeline/extract-beats.mjs pipeline/scripts/the-bow.txt
node pipeline/breakdown.mjs
node pipeline/storyboard.mjs
node pipeline/render.mjs E
```

## From a full script to a production plan

1. Put the narration in `pipeline/scripts/<name>.txt` (blank line between beats).
2. Run stages 2–5. `production-plan.json` is the structured plan: beat → scene,
   confidence, automation level, asset checklist. Edit `override` on any beat to
   force a different scene, then re-run stage 5.
3. Approve the plan, run stage 8.

## Current limitations

- **Audio**: no in-repo TTS/voice pipeline yet — narration is captured externally
  and muxed (`--audio`). Beat→narration timing is manual.
- **Beat matching** is keyword-based: low-confidence beats need a human override.
- **Adaptation is manual**: when a beat only matches a `reference` scene, someone
  authors the adapted scene module (like `sceneBow.js`); the pipeline then
  reuses it automatically.
- **Camera** is authored per scene (not derived from script prose yet).
- One active scene per render; multi-scene episodes concatenate outside the
  pipeline (ffmpeg concat).
