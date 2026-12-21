// Render a scene to numbered PNG frames (1920x1080 @ 30 fps), ready for
// ffmpeg assembly:
//
//   node test/render-video.mjs A          -> out/frames_A/f_%04d.png (5s = 150)
//   node test/render-video.mjs B
//   node test/render-video.mjs C
//   node test/render-video.mjs morning    -> out/frames_morning/ (450)
//
//   ffmpeg -framerate 30 -start_number 0 -i out/frames_A/f_%04d.png \
//          -c:v libx264 -pix_fmt yuv420p -crf 18 out/scene-a.mp4
//
// Resumable: existing frames are skipped, so an OOM-killed run can simply
// be re-run in a fresh process until complete.

import { JSDOM } from 'jsdom';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';
import { Resvg } from '@resvg/resvg-js';

const here = path.dirname(fileURLToPath(import.meta.url));
const proto = path.join(here, '..');

const sceneId = process.argv[2] || 'A';
const framesDir = path.join(proto, 'out', `frames_${sceneId}`);
mkdirSync(framesDir, { recursive: true });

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
if (!ekis) throw new Error('app boot failed');

ekis.setScene(sceneId);
const FPS = 30;
const TOTAL = Math.round(ekis.duration * FPS);
const serializer = new dom.window.XMLSerializer();

const t0 = Date.now();
let rendered = 0;
for (let f = 0; f < TOTAL; f++) {
  const outFile = path.join(framesDir, `f_${String(f).padStart(4, '0')}.png`);
  if (existsSync(outFile)) continue; // resume after an interrupted run
  const t = f / FPS;
  ekis.seek(t);
  const stage = document.querySelector('#scene-stage svg.stage');
  const svg = serializer.serializeToString(stage);
  const png = new Resvg(svg).render().asPng();
  writeFileSync(outFile, png);
  rendered++;
  if (rendered % 50 === 0) {
    const el = ((Date.now() - t0) / 1000).toFixed(1);
    console.log(`[${sceneId}] frame ${f}/${TOTAL}  t=${t.toFixed(2)}s  (${el}s elapsed)`);
  }
}
console.log(`[${sceneId}] done: ${rendered} new frames in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
process.exit(0);
