// STAGE 5 — Storyboard (automated).
// Input:  out/plan/production-plan.json (stage 3/4)
// Output: out/plan/storyboard.md — shot table per assigned scene, built from
//         each scene module's REAL SHOTS export (never hand-copied).
//
//   node pipeline/storyboard.mjs

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { SCENE_LIBRARY } from './scene-registry.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const proto = path.join(here, '..');
const planDir = path.join(proto, 'out', 'plan');

const planPath = path.join(planDir, 'production-plan.json');
if (!existsSync(planPath)) {
  console.error('missing out/plan/production-plan.json — run pipeline/breakdown.mjs first');
  process.exit(1);
}
const plan = JSON.parse(readFileSync(planPath, 'utf8'));

const lines = [];
lines.push('# Storyboard — generated from scene SHOTS data');
lines.push('');
lines.push(`Script: \`${plan.script}\` · ${plan.beats.length} beats`);
lines.push('');
lines.push('## Beat → scene map');
lines.push('| Beat | Scene | Confidence | Automation | Beat text |');
lines.push('|---|---|---|---|---|');
for (const a of plan.beats) {
  const id = a.override || a.selectedScene;
  lines.push(`| ${a.beat} | ${id} | ${a.confidence} | ${a.automation} | ${a.text.slice(0, 90)}${a.text.length > 90 ? '…' : ''} |`);
}

function moduleFile(id) {
  return { E: 'sceneBow', A: 'sceneJump', B: 'sceneDoor', C: 'sceneLift', r1: 'sceneA', r2: 'sceneB', r3: 'sceneC', morning: 'scene15' }[id] || id;
}

const used = [...new Set(plan.beats.map((a) => a.override || a.selectedScene))];
lines.push('');
lines.push('## Shot tables (one per selected scene, read from live SHOTS exports)');
for (const id of used) {
  const mod = await import(`../js/storyboard/${moduleFile(id)}.js`);
  const shots = mod.SHOTS || (mod.SCENE && mod.SCENE.SHOTS) || [];
  lines.push('');
  lines.push(`### Scene ${id} — ${shots.length} shots`);
  lines.push('| Shot | Window | Camera | Action |');
  lines.push('|---|---|---|---|');
  for (const sh of shots) {
    lines.push(`| ${sh.id} | ${sh.from}–${sh.to}s | ${sh.camera || ''} | ${sh.action || sh.name || ''} |`);
  }
}

lines.push('');
lines.push('## Asset selection (from plan)');
lines.push(`- environments: ${plan.assetSelection.environments.join(', ')}`);
lines.push(`- characters: ${plan.assetSelection.characters.join(', ')}`);
lines.push(`- props: ${plan.assetSelection.props.join(', ') || '—'}`);
lines.push(`- audio: ${plan.assetSelection.audio}`);
lines.push('');
lines.push('## Stage automation');
for (const [k, v] of Object.entries(plan.stages)) lines.push(`- **${k}** — ${v}`);

const out = lines.join('\n');
writeFileSync(path.join(planDir, 'storyboard.md'), out);
console.log(`storyboard -> out/plan/storyboard.md (${used.length} scenes: ${used.join(', ')})`);
