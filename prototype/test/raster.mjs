// Rasterise an SVG file to PNG with resvg (no ImageMagick needed).
//
//   node test/raster.mjs in.svg [out.png] [width]

import { readFileSync, writeFileSync } from 'fs';
import { Resvg } from '@resvg/resvg-js';

const [, , input, output, width] = process.argv;
if (!input) {
  console.error('usage: node test/raster.mjs in.svg [out.png] [width]');
  process.exit(1);
}
const svg = readFileSync(input, 'utf8');
const resvg = new Resvg(svg, { fitTo: { mode: 'width', value: Number(width) || 1280 } });
const png = resvg.render().asPng();
const out = output || input.replace(/\.svg$/, '.png');
writeFileSync(out, png);
console.log('wrote', out, `${png.length} bytes`);
