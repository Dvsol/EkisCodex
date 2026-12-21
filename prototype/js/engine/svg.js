// Small SVG building helpers shared by characters and environments.

export const OUT = '#2b1b3d'; // universal outline colour

/** Line segment drawn as a stroked capsule (dark outline pass + colour pass). */
export function limb(x1, y1, x2, y2, color, w, { outline = OUT, ow = 7, back = false } = {}) {
  const base = back ? shade(color) : color;
  return `
    <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${outline}" stroke-width="${w + ow}" stroke-linecap="round" fill="none"/>
    <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${base}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
}

/** Cheap shading: darken a hex colour for back-facing limbs. */
export function shade(hex, amount = 0.82) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * amount);
  const g = Math.round(((n >> 8) & 255) * amount);
  const b = Math.round((n & 255) * amount);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

/** Outlined ellipse. */
export function ell(cx, cy, rx, ry, fill, sw = 3.5, stroke = OUT) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
}

/** Outlined rounded rect. */
export function rrect(x, y, w, h, r, fill, sw = 3.5, stroke = OUT) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
}

/** Outlined path (fill may be 'none'). */
export function path(d, fill, sw = 3.5, stroke = OUT, extra = '') {
  return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
}

/** 5-point star polygon points string. */
export function starPoints(cx, cy, r1, r2, rot = -90) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? r1 : r2;
    const a = ((rot + i * 36) * Math.PI) / 180;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(' ');
}

/** Text helper (attributes kept inline so canvas export serialises correctly). */
export function text(x, y, str, { size = 24, fill = '#fff', weight = 800, anchor = 'middle', family = 'Verdana, Geneva, sans-serif', letter = 2 } = {}) {
  return `<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" font-weight="${weight}" font-family="${family}" text-anchor="${anchor}" letter-spacing="${letter}">${str}</text>`;
}
