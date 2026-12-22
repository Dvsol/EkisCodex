// STAGES 3+4 — Scene breakdown & asset selection (semi-automated).
// Input:  out/plan/beats.json (stage 2) + pipeline/scene-registry.mjs
// Output: out/plan/production-plan.json (+ human-readable table on stdout)
//
//   node pipeline/breakdown.mjs
//
// Matching is rule-based (tag overlap); every assignment carries a confidence
// and an automation label so a producer can approve/override in one pass.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { SCENE_LIBRARY } from './scene-registry.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const proto = path.join(here, '..');
const planDir = path.join(proto, 'out', 'plan');

const beatsPath = path.join(planDir, 'beats.json');
if (!existsSync(beatsPath)) {
  console.error('missing out/plan/beats.json — run pipeline/extract-beats.mjs first');
  process.exit(1);
}
const { beats, script } = JSON.parse(readFileSync(beatsPath, 'utf8'));

function scoreScene(beat, scene) {
  const overlap = beat.tags.filter((t) => scene.tags.includes(t));
  let score = overlap.length;
  if (beat.tags.includes('door') && scene.env === 'bedroom') score += 1;
  if (scene.status === 'story') score += 0.5;      // prefer proven narrative units
  return { score, overlap };
}

const assignments = beats.map((beat) => {
  const ranked = SCENE_LIBRARY
    .map((s) => ({ scene: s, ...scoreScene(beat, s) }))
    .sort((a, b) => b.score - a.score);
  const best = ranked[0];
  const second = ranked[1];
  const confident = best.score > 0 && best.score > second.score;
  return {
    beat: beat.id,
    label: beat.label,
    text: beat.text,
    tags: beat.tags,
    selectedScene: best.scene.id,
    sceneStatus: best.scene.status,
    matchedVia: best.overlap,
    confidence: confident ? 'high' : best.score > 0 ? 'medium' : 'low',
    automation: best.scene.status === 'story' && confident ? 'automated (reuse as-is)' : 'semi-automated (adapt choreography)',
    override: null, // producer can set a scene id here to force a choice
  };
});

// asset checklist derived from the union of selected scenes
const usedIds = new Set(assignments.map((a) => a.override || a.selectedScene));
const assets = {
  environments: [...new Set([...usedIds].map((id) => SCENE_LIBRARY.find((s) => s.id === id).env))],
  characters: [...new Set([...usedIds].map((id) => SCENE_LIBRARY.find((s) => s.id === id).character))],
  props: assignments.some((a) => a.tags.includes('object')) ? ['gift box (extra-layer prop)', 'bedroom furniture'] : [],
  fx: 'dustPuff / emotePop / sparkles / windStreaks (engine fx library)',
  audio: 'narration + sfx — currently MANUAL (external), muxed by pipeline/render.mjs --audio',
};

const plan = {
  script,
  generatedAt: new Date().toISOString(),
  beats: assignments,
  assetSelection: assets,
  stages: {
    '1 script': 'manual (writer)',
    '2 beat extraction': 'semi-automated (pipeline/extract-beats.mjs)',
    '3 scene breakdown': 'semi-automated (pipeline/breakdown.mjs)',
    '4 asset selection': 'semi-automated (derived from scene registry)',
    '5 storyboard': 'automated (pipeline/storyboard.mjs from real SHOTS data)',
    '6 animation': 'automated (engine timeline + pose libraries)',
    '7 audio': 'manual today (TTS/recording external), automated mux',
    '8 render': 'automated (pipeline/render.mjs)',
  },
};

mkdirSync(planDir, { recursive: true });
writeFileSync(path.join(planDir, 'production-plan.json'), JSON.stringify(plan, null, 2));

console.log(`production plan for ${assignments.length} beats -> out/plan/production-plan.json\n`);
for (const a of assignments) {
  console.log(`  ${a.beat} → scene ${a.selectedScene.padEnd(8)} [${a.confidence.padEnd(6)}] ${a.automation}`);
  console.log(`        ${a.text.slice(0, 78)}${a.text.length > 78 ? '…' : ''}`);
}
console.log(`\nassets: env=${assets.environments.join(',')} cast=${assets.characters.join(',')}`);
console.log('stages automation:', Object.entries(plan.stages).map(([k, v]) => `${k}: ${v.split(' ')[0]}`).join(' | '));
