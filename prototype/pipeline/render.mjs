// STAGES 6–8 — Animation validation + render + audio mux (automated).
//
//   node pipeline/render.mjs E                     test + render scene E
//   node pipeline/render.mjs E --audio narration.mp3   (mux narration after render)
//
// Runs: engine.test → qc-motion → render-video (resume-safe) → h264 encode
//       → optional ffmpeg audio mux. Everything after beat approval is ONE command.

import { spawnSync } from 'child_process';
import { existsSync, mkdirSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import ffmpegPath from '@ffmpeg-installer/ffmpeg';

const here = path.dirname(fileURLToPath(import.meta.url));
const proto = path.join(here, '..');
const args = process.argv.slice(2);
const sceneId = args.find((a) => !a.startsWith('--')) || 'E';
const audioIdx = args.indexOf('--audio');
const audio = audioIdx >= 0 ? args[audioIdx + 1] : null;

function run(name, cmd, cmdArgs) {
  console.log(`\n=== ${name} ===`);
  const r = spawnSync(cmd, cmdArgs, { cwd: proto, stdio: 'inherit' });
  if (r.status !== 0) {
    console.error(`FAILED: ${name} (exit ${r.status})`);
    process.exit(r.status || 1);
  }
}

run('stage 6a · engine tests', process.execPath, ['test/engine.test.mjs']);
run('stage 6b · motion QC', process.execPath, ['test/qc-motion.mjs']);
run('stage 6c · frame render (resume-safe)', process.execPath, ['test/render-video.mjs', sceneId]);

const framesDir = path.join(proto, 'out', `frames_${sceneId}`);
const outMp4 = path.join(proto, 'out', `scene-${sceneId.toLowerCase()}.mp4`);
console.log('\n=== stage 8 · h264 encode ===');
const enc = spawnSync(ffmpegPath.path, [
  '-y', '-loglevel', 'error',
  '-framerate', '30', '-start_number', '0', '-i', path.join(framesDir, 'f_%04d.png'),
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p',
  '-movflags', '+faststart', outMp4,
], { cwd: proto, stdio: 'inherit' });
if (enc.status !== 0) { console.error('encode failed'); process.exit(1); }
console.log(`encoded ${outMp4}`);

if (audio) {
  const audioPath = path.resolve(proto, audio);
  if (!existsSync(audioPath)) { console.error(`audio not found: ${audioPath}`); process.exit(1); }
  const muxed = outMp4.replace(/\.mp4$/, '-audio.mp4');
  console.log('\n=== stage 7 · audio mux ===');
  const m = spawnSync(ffmpegPath.path, [
    '-y', '-loglevel', 'error',
    '-i', outMp4, '-i', audioPath,
    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', muxed,
  ], { cwd: proto, stdio: 'inherit' });
  if (m.status !== 0) { console.error('mux failed'); process.exit(1); }
  console.log(`muxed ${muxed}`);
}

console.log('\npipeline complete.');
