// Headless frame renderer: boots the app inside jsdom, seeks a scene
// timeline, and writes standalone SVG frames (rasterise with test/raster.mjs).
//
//   node test/render-frame.mjs                 -> scene A key frames
//   node test/render-frame.mjs C               -> scene C key frames
//   node test/render-frame.mjs B 1.4 2.6       -> scene B at specific times
//   node test/render-frame.mjs morning 8.6     -> original 15s scene

import { JSDOM } from 'jsdom';
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

const here = path.dirname(fileURLToPath(import.meta.url));
const proto = path.join(here, '..');
const outDir = path.join(proto, 'out');
mkdirSync(outDir, { recursive: true });

const html = readFileSync(path.join(proto, 'index.html'), 'utf8');
const dom = new JSDOM(html, {
  runScripts: 'outside-only',
  pretendToBeVisual: true,
  url: 'http://localhost/',
});

global.window = dom.window;
global.document = dom.window.document;
global.XMLSerializer = dom.window.XMLSerializer;
global.requestAnimationFrame = dom.window.requestAnimationFrame.bind(dom.window);
global.cancelAnimationFrame = dom.window.cancelAnimationFrame.bind(dom.window);

await import(path.join(proto, 'js/app.js'));

const ekis = dom.window.__ekis;
if (!ekis) throw new Error('app boot failed: window.__ekis missing');

const DEFAULTS = {
  A: [0.5, 1.9, 2.5, 3.05, 4.5],
  B: [0.6, 1.4, 1.8, 2.7, 4.25],
  C: [0.5, 1.42, 1.85, 3.3, 4.4],
  morning: [0, 1.6, 3.8, 6.6, 10.4, 11.9, 13.8],
};

const args = process.argv.slice(2);
let sceneId = 'A';
if (args.length && Number.isNaN(Number(args[0]))) sceneId = args.shift();
ekis.setScene(sceneId);

const times = args.length
  ? args.map(Number)
  : DEFAULTS[sceneId] || DEFAULTS.A;

for (const t of times) {
  ekis.seek(t);
  const svg = document.querySelector('#scene-stage svg.stage');
  const data = new XMLSerializer().serializeToString(svg);
  const tag = String(t).replace('.', 'p');
  const file = path.join(outDir, `frame_${sceneId}_${tag}.svg`);
  writeFileSync(file, data);
  console.log('wrote', file);
}
process.exit(0);
