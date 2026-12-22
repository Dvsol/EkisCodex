// make-boards.mjs — renders the three character-direction design boards.
// usage: node design/make-boards.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { boardHeader, panel, caption, silhouette, text } from './figurekit.mjs';
import * as ember from './emberfig.mjs';
import * as moss from './mossfig.mjs';
import * as volt from './voltfig.mjs';

const here = dirname(fileURLToPath(import.meta.url));

const SPECS = [
  {
    mod: ember, idx: 'A',
    heads: '6.5 heads tall · shoulders ≈ 2 head-widths · wedge coat flare',
    clothing: ['Asymmetric ember-shard undercut (identity mark)', 'Long high-collar ink coat, bone lapels', 'Teal core panel, dark trousers, lacquered boots'],
    read: 'Best for: mystery, wit, momentum. Sharpest silhouette at small sizes (Reels).',
  },
  {
    mod: moss, idx: 'B',
    heads: '5 heads tall · shoulders ≈ 2.4 head-widths · rounded barrel torso',
    clothing: ['Cloud of curls with gold thread bead (identity mark)', 'Chunky moss knit, rolled sleeves', 'Plum scarf with fringe flick, wide trousers, chunk boots'],
    read: 'Best for: warmth, comedy, comfort. Most huggable; strongest gentle-react close-ups.',
  },
  {
    mod: volt, idx: 'C',
    heads: '7.5 heads tall · shoulders ≈ 1.7 head-widths · vertical wide-leg line',
    clothing: ['Sleek indigo bob, chartreuse streak + undercut (identity mark)', 'Indigo turtleneck, silver cuff', 'Wide-leg trousers, low boots — one continuous cool line'],
    read: 'Best for: sophistication, tension, satire. Most “adult animation” read; hardest to read tiny.',
  },
];

function board(spec) {
  const { mod, idx, heads, clothing, read } = spec;
  const views = ['front', 'three', 'side'];
  const viewNames = ['FRONT', '3/4', 'SIDE'];
  const exprs = mod.EXPRS;
  const poseNames = mod.POSE_NAMES;
  const scaleT = 1.25;
  const feetT = 668;

  const turnaround = views.map((v, i) => {
    const cx = 210 + i * 240;
    return `
      <g transform="translate(${cx} ${feetT}) scale(${scaleT})">
        ${mod.figure({ view: v, pose: 'stand', expr: 'neutral' })}
      </g>
      ${caption(cx, feetT + 30, viewNames[i])}`;
  }).join('');

  // silhouettes: stride + gesture, monochrome
  const sil = ['stride', 'gesture'].map((p, i) => {
    const cx = 175 + i * 200;
    const s = 0.82;
    return `<g transform="translate(${cx} 1030) scale(${s})">
        ${silhouette(mod.figure({ view: 'front', pose: p, expr: 'neutral', mono: true }))}
      </g>
      ${caption(cx, 1062, p === 'stride' ? 'MOVEMENT' : 'ADDRESS')}`;
  }).join('');

  const palette = mod.PALETTE.map((p, i) => `
    <rect x="488" y="${196 + i * 56}" width="46" height="40" rx="8" fill="${p.hex}" stroke="#332a4d" stroke-width="3"/>
    <text x="548" y="${214 + i * 56}" font-size="16" font-weight="800" fill="#f2e8d5" font-family="Verdana, Geneva, sans-serif">${p.key.toUpperCase()}</text>
    <text x="548" y="${234 + i * 56}" font-size="13" font-weight="600" fill="#8d84a8" font-family="Verdana, Geneva, sans-serif">${p.hex}</text>`).join('');

  const propText = `
    <text x="488" y="${196 + mod.PALETTE.length * 56 + 34}" font-size="14" font-weight="700" fill="#6f6590" font-family="Verdana, Geneva, sans-serif" letter-spacing="2">PROPORTION RULE</text>
    <text x="488" y="${196 + mod.PALETTE.length * 56 + 58}" font-size="15" font-weight="600" fill="#c9c2e0" font-family="Verdana, Geneva, sans-serif">${heads}</text>`;

  const exprCells = exprs.map((e, i) => {
    const cx = 960 + i * 130;
    return `
      <g transform="translate(${cx} 300) scale(1.7)">
        ${mod.head({ expr: e })}
      </g>
      ${caption(cx, 322, e.toUpperCase())}`;
  }).join('');

  const poseCells = poseNames.map((p, i) => {
    const cx = 990 + i * 200;
    return `
      <g transform="translate(${cx} 1010)">
        ${mod.figure({ view: 'front', pose: p, expr: p === 'gesture' ? 'joy' : p === 'braced' ? 'anger' : 'neutral' })}
      </g>
      ${caption(cx, 1042, p.toUpperCase())}`;
  }).join('');

  const clothingLines = clothing.map((c, i) =>
    `<text x="488" y="${196 + mod.PALETTE.length * 56 + 106 + i * 24}" font-size="14.5" font-weight="600" fill="#a99fc7" font-family="Verdana, Geneva, sans-serif">• ${c}</text>`).join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1760" height="1100" viewBox="0 0 1760 1100">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#120e1d"/><stop offset="1" stop-color="#1a1430"/>
    </linearGradient>
  </defs>
  <rect width="1760" height="1100" fill="url(#bg)"/>
  <rect x="0" y="0" width="1760" height="118" fill="#0d0a16"/>
  ${boardHeader(mod.NAME, mod.TAGLINE, idx, mod.PALETTE)}

  ${panel(40, 140, 820, 570, 'TURNAROUND — FULL BODY, TRUE PROPORTIONS')}
  ${turnaround}

  ${panel(40, 730, 400, 340, 'SILHOUETTE READ (ink test)')}
  ${sil}

  ${panel(460, 730, 400, 340, 'PALETTE + PROPORTION')}
  ${palette}
  ${propText}
  ${clothingLines}

  ${panel(880, 140, 840, 300, 'EXPRESSION LIBRARY (6 core beats)')}
  ${exprCells}

  ${panel(880, 460, 840, 610, 'POSE LIBRARY (base + action + address + braced)')}
  ${poseCells}

  <text x="900" y="1050" font-size="14" font-weight="700" fill="#6f6590" font-family="Verdana, Geneva, sans-serif">${read}</text>
</svg>`;
}

for (const spec of SPECS) {
  const file = join(here, `board-${spec.idx}-${spec.mod.ID}.svg`);
  writeFileSync(file, board(spec));
  console.log('wrote', file);
}
