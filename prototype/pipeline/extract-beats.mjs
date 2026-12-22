// STAGE 2 — Beat extraction (semi-automated).
// Input:  a raw script/narration text file (blank-line-separated beats).
// Output: out/plan/beats.json — structured beats with intent tags.
//
//   node pipeline/extract-beats.mjs pipeline/scripts/the-bow.txt
//
// Automation: splitting + keyword intent tagging are RULE-BASED (automatic);
// intent tags are advisory and meant for a human to confirm (semi-auto).

import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const proto = path.join(here, '..');

const RULES = [
  { tag: 'move', re: /\b(walk|run|step|cross|approach|retreat|dash|hop|scamper|carries?|goes? to|sets? off)\b/i },
  { tag: 'object', re: /\b(gift|box|crate|handle|door|lamp|grab|lift|carry|carries|place|set|catch|drop|tip|tips|fall|falls|bounces?)\b/i },
  { tag: 'door', re: /\b(door|burst|slam|opens?|closet)\b/i },
  { tag: 'react', re: /\b(gasp|shock|startle|recoil|glare|glares|stare|flinch|surprise|stretch|stretches|wakes?)\b/i },
  { tag: 'interact', re: /\b(points?|scolds?|talk|answer|nods?|apolog|waves?|smiles?|softens?|hangs?)\b/i },
  { tag: 'emotion', re: /\b(happy|sad|angry|afraid|proud|relief|joy|love)\b/i },
  { tag: 'camera', re: /\b(close-up|wide|push|pan|cut to|shot)\b/i },
];

function tagBeat(text) {
  const tags = [];
  for (const r of RULES) if (r.re.test(text)) tags.push(r.tag);
  return tags.length ? tags : ['neutral'];
}

const [, , scriptPath] = process.argv;
if (!scriptPath) {
  console.error('usage: node pipeline/extract-beats.mjs <script.txt>');
  process.exit(1);
}
const raw = readFileSync(path.resolve(proto, scriptPath), 'utf8');
const blocks = raw.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean)
  .filter((b) => {
    // drop a pure title block (a single '# …' line with no body)
    const lines = b.split('\n');
    return !(lines.length === 1 && lines[0].startsWith('#'));
  });

const beats = blocks.map((text, i) => {
  const lines = text.split('\n');
  const label = lines[0].startsWith('#') ? lines[0].replace(/^#\s*/, '') : null;
  const body = (label ? lines.slice(1) : lines).join(' ').trim();
  return {
    id: `B${String(i + 1).padStart(2, '0')}`,
    label,
    text: body || text,
    tags: tagBeat(body || text),
    source: 'auto-split + keyword tags (confirm manually)',
  };
});

const outDir = path.join(proto, 'out', 'plan');
mkdirSync(outDir, { recursive: true });
const out = { script: scriptPath, extractedAt: new Date().toISOString(), count: beats.length, beats };
writeFileSync(path.join(outDir, 'beats.json'), JSON.stringify(out, null, 2));
console.log(`extracted ${beats.length} beats -> out/plan/beats.json`);
for (const b of beats) console.log(`  ${b.id} [${b.tags.join(',')}] ${b.text.slice(0, 72)}${b.text.length > 72 ? '…' : ''}`);
