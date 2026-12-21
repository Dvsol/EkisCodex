// Headless frame renderer: boots the app inside jsdom, seeks the scene
// timeline, and writes standalone SVG frames (rasterise with ImageMagick).
//
//   node test/render-frame.mjs            -> key frames
//   node test/render-frame.mjs 0 3.5 9    -> specific times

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

const times = process.argv.length > 2
  ? process.argv.slice(2).map(Number)
  : [0, 1.6, 3.8, 5.0, 6.6, 8.6, 10.4, 11.9, 13.8];

for (const t of times) {
  ekis.seek(t);
  const svg = document.querySelector('#scene-stage svg.stage');
  const data = new XMLSerializer().serializeToString(svg);
  const file = path.join(outDir, `frame_${String(t).replace('.', 'p')}.svg`);
  writeFileSync(file, data);
  console.log('wrote', file);
}
process.exit(0);
