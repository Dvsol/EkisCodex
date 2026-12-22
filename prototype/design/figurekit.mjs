// figurekit.mjs — shared drawing + board-layout helpers for character direction boards.
// Figures emit the same joint conventions as the production rig (data-j / data-expr)
// so the chosen direction can be promoted into js/characters/ unchanged.
import { OUT, ell, rrect, path, limb, text } from '../js/engine/svg.js';

export { OUT, ell, rrect, path, limb, text };

/** Rotate a point around a pivot (SVG rotate semantics, degrees). */
export function rot(x, y, px, py, deg) {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  const dx = x - px, dy = y - py;
  return [px + dx * c - dy * s, py + dx * s + dy * c];
}

/** 2-segment limb: from root through mid to end, bent by angles (deg). */
export function chain(x0, y0, len1, len2, a1, a2) {
  const r1 = (a1 * Math.PI) / 180, r2 = ((a1 + a2) * Math.PI) / 180;
  const mx = x0 + Math.sin(r1) * len1, my = y0 + Math.cos(r1) * len1;
  const ex = mx + Math.sin(r2) * len2, ey = my + Math.cos(r2) * len2;
  return { mx, my, ex, ey };
}

// ---------------------------------------------------------------- board chrome

export function boardHeader(name, tagline, idx, palette) {
  const sw = palette.map((p, i) =>
    `<rect x="${1180 + i * 74}" y="34" width="60" height="44" rx="8" fill="${p.hex}" stroke="${OUT}" stroke-width="3"/>
     <text x="${1210 + i * 74}" y="98" font-size="13" font-weight="700" fill="#8d84a8" text-anchor="middle" font-family="Verdana, Geneva, sans-serif">${p.key}</text>`).join('');
  return `
    <text x="56" y="66" font-size="40" font-weight="900" fill="#f2e8d5" font-family="Verdana, Geneva, sans-serif" letter-spacing="3">${name}</text>
    <text x="56" y="100" font-size="18" font-weight="600" fill="#8d84a8" font-family="Verdana, Geneva, sans-serif">${tagline}</text>
    <text x="1704" y="66" font-size="18" font-weight="800" fill="#ff5a36" text-anchor="end" font-family="Verdana, Geneva, sans-serif" letter-spacing="4">DIRECTION ${idx} / 3</text>
    ${sw}`;
}

export function panel(x, y, w, h, label) {
  return `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="#171225" stroke="#332a4d" stroke-width="3"/>
    <text x="${x + 18}" y="${y + 30}" font-size="15" font-weight="800" fill="#6f6590" font-family="Verdana, Geneva, sans-serif" letter-spacing="3">${label}</text>`;
}

export function caption(x, y, str) {
  return `<text x="${x}" y="${y}" font-size="14" font-weight="700" fill="#8d84a8" text-anchor="middle" font-family="Verdana, Geneva, sans-serif">${str}</text>`;
}

/** Monochrome silhouette = same figure markup with every fill forced to ink. */
export function silhouette(markup) {
  return markup
    .replace(/fill="#[0-9a-fA-F]{3,8}"/g, 'fill="#0c0913"')
    .replace(/stroke="#[0-9a-fA-F]{3,8}"/g, 'stroke="#0c0913"')
    .replace(/fill="none"/g, 'fill="none"')
    .replace(/opacity="[\d.]+"/g, 'opacity="1"');
}
