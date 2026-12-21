// ROOFTOP — a richly illustrated sunset rooftop for scenes A & C.
//
// Layer order (back -> front):
//   sky, clouds, skyline, terrace, floor, shelf, fx-mid, [chars], fg.
//
// The warm key light comes from the setting sun on the RIGHT, so every
// character cast-shadow falls to the left and rim lights glow on right edges.

import { OUT, path, rrect, ell } from '../engine/svg.js';

export const ROOFTOP_META = {
  name: 'Rooftop at sunset',
  mood: 'warm, cinematic, city panorama',
};

export const ROOFTOP_DEFS = `
  <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#2c1657"/>
    <stop offset="0.45" stop-color="#7a2f78"/>
    <stop offset="0.72" stop-color="#d4568c"/>
    <stop offset="0.9" stop-color="#ff9a5c"/>
    <stop offset="1" stop-color="#ffd9a0"/>
  </linearGradient>
  <radialGradient id="sunGlow">
    <stop offset="0" stop-color="#fff6d8" stop-opacity="0.95"/>
    <stop offset="0.35" stop-color="#ffd98f" stop-opacity="0.55"/>
    <stop offset="1" stop-color="#ffb25e" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="cityGrad" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#4a2270"/>
    <stop offset="1" stop-color="#331655"/>
  </linearGradient>
  <linearGradient id="cityNearGrad" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#301450"/>
    <stop offset="1" stop-color="#220e3d"/>
  </linearGradient>
  <linearGradient id="floorGrad" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#4b3070"/>
    <stop offset="0.5" stop-color="#412763"/>
    <stop offset="1" stop-color="#35204f"/>
  </linearGradient>
  <linearGradient id="parapetGrad" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#6b4a92"/>
    <stop offset="1" stop-color="#4a2f70"/>
  </linearGradient>
  <radialGradient id="puddleGrad" cx="0.6" cy="0.3">
    <stop offset="0" stop-color="#ffb98a"/>
    <stop offset="0.55" stop-color="#d4568c"/>
    <stop offset="1" stop-color="#7a2f78"/>
  </radialGradient>
  <linearGradient id="hutGrad" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#3d2159"/>
    <stop offset="1" stop-color="#2c1647"/>
  </linearGradient>
  <linearGradient id="vigGrad" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#12091f" stop-opacity="0.34"/>
    <stop offset="0.16" stop-color="#12091f" stop-opacity="0"/>
    <stop offset="0.86" stop-color="#12091f" stop-opacity="0"/>
    <stop offset="1" stop-color="#12091f" stop-opacity="0.40"/>
  </linearGradient>
`;

// deterministic PRNG so every render is identical
function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function windowsOnBuilding(x, y, w, h, rnd) {
  const cols = Math.max(1, Math.floor(w / 34));
  const rows = Math.max(1, Math.floor(h / 46));
  let out = '';
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (rnd() > 0.42) continue;
      const wx = x + 14 + c * ((w - 26) / cols);
      const wy = y + 18 + r * ((h - 30) / rows);
      const warm = rnd() > 0.3;
      out += `<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="13" height="18" rx="2"
        fill="${warm ? '#ffd166' : '#7fe0ff'}" opacity="${(0.5 + rnd() * 0.45).toFixed(2)}"/>`;
    }
  }
  return out;
}

function skylineBand(seed, { x0 = -60, x1 = 1980, topMin = 380, topMax = 560, base = 745, grad = 'url(#cityGrad)' }) {
  const rnd = mulberry(seed);
  let out = `<rect x="${x0}" y="${base - 8}" width="${x1 - x0}" height="20" fill="#2a1147"/>`;
  let x = x0;
  while (x < x1) {
    const w = 70 + rnd() * 130;
    const top = topMin + rnd() * (topMax - topMin);
    out += `<g><rect x="${x.toFixed(0)}" y="${top.toFixed(0)}" width="${w.toFixed(0)}" height="${(base - top).toFixed(0)}"
      fill="${grad}" stroke="#1d0b36" stroke-width="2"/>`;
    // rooftop detail: antenna or water tank
    const det = rnd();
    if (det > 0.72) {
      out += `<line x1="${(x + w / 2).toFixed(0)}" y1="${top.toFixed(0)}" x2="${(x + w / 2).toFixed(0)}" y2="${(top - 44).toFixed(0)}" stroke="#1d0b36" stroke-width="4"/>`;
    } else if (det > 0.55) {
      out += `<rect x="${(x + w * 0.2).toFixed(0)}" y="${(top - 26).toFixed(0)}" width="34" height="26" rx="3" fill="#2a1147" stroke="#1d0b36" stroke-width="2"/>`;
    }
    out += windowsOnBuilding(x, top, w, base - top, rnd);
    out += '</g>';
    x += w + 6 + rnd() * 26;
  }
  return out;
}

function cloud(cx, cy, s, fill, shade) {
  return `
    <g transform="translate(${cx} ${cy}) scale(${s})">
      <path d="M -90 0 C -96 -24 -72 -42 -44 -38 C -34 -60 -4 -72 22 -60 C 44 -70 76 -58 80 -36 C 104 -34 116 -12 106 0 Z"
        fill="${fill}" stroke="#2c1657" stroke-width="3" stroke-linejoin="round"/>
      <path d="M -84 -4 C -60 -16 -30 -22 0 -20 C 34 -18 66 -14 96 -4 C 70 6 -60 8 -84 -4 Z"
        fill="${shade}" opacity="0.5"/>
    </g>`;
}

// ---------------------------------------------------------------- sky

function skyMarkup() {
  const rnd = mulberry(77);
  let stars = '';
  for (let i = 0; i < 34; i++) {
    const x = -640 + rnd() * 3200;
    const y = -260 + rnd() * 560;
    stars += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(0.9 + rnd() * 1.4).toFixed(1)}" fill="#fff4e0" opacity="${(0.3 + rnd() * 0.5).toFixed(2)}"/>`;
  }
  return `
    <rect x="-640" y="-280" width="3200" height="1640" fill="url(#skyGrad)"/>
    ${stars}
    <circle cx="1470" cy="452" r="270" fill="url(#sunGlow)"/>
    <circle cx="1470" cy="452" r="58" fill="#fff3cf" stroke="#ffe6a8" stroke-width="5"/>
    <circle cx="1470" cy="452" r="58" fill="url(#sunGlow)" opacity="0.6"/>
    <!-- contrails -->
    <path d="M 120 300 C 420 262 760 250 1120 268" stroke="#ffd9a0" stroke-width="3" fill="none" opacity="0.35"/>
    <path d="M 640 360 C 900 336 1180 336 1500 360" stroke="#ffb27a" stroke-width="2.5" fill="none" opacity="0.3"/>`;
}

function cloudsMarkup() {
  return `
    <g data-cloud="0">${cloud(300, 210, 1.25, '#ffb27a', '#e87f9b')}</g>
    <g data-cloud="1">${cloud(860, 150, 0.9, '#ffc795', '#ef8fa5')}</g>
    <g data-cloud="2">${cloud(1420, 240, 1.1, '#ffab84', '#e07f9e')}</g>
    <g data-cloud="3">${cloud(1780, 130, 0.75, '#ffd0a6', '#f2949f')}</g>
    <g data-cloud="4">${cloud(560, 330, 0.6, '#ff9d8f', '#d97f9e')}</g>`;
}

// ---------------------------------------------------------------- city

function skylineMarkup() {
  return `
    <!-- far band -->
    <g data-sky="far">${skylineBand(101, { x0: -640, x1: 2500, topMin: 430, topMax: 600, base: 748 })}</g>
    <!-- glowing horizon haze -->
    <rect x="-640" y="560" width="3200" height="190" fill="#ffb25e" opacity="0.14"/>`;
}

function skylineNearMarkup() {
  const rnd = mulberry(2024);
  let buildings = skylineBand(55, { x0: -640, x1: 2500, topMin: 330, topMax: 470, base: 748, grad: 'url(#cityNearGrad)' });
  // a lit rooftop billboard
  buildings += `
    <g>
      <rect x="240" y="368" width="210" height="96" rx="8" fill="#241043" stroke="#170a2e" stroke-width="3"/>
      <rect x="252" y="380" width="186" height="72" rx="5" fill="#ff5d8f"/>
      <path d="M 274 430 L 300 396 L 326 430 Z" fill="#241043" opacity="0.65"/>
      <rect x="340" y="404" width="76" height="12" rx="6" fill="#241043" opacity="0.7"/>
      <rect x="340" y="424" width="52" height="12" rx="6" fill="#241043" opacity="0.55"/>
      <line x1="345" y1="464" x2="335" y2="560" stroke="#170a2e" stroke-width="6"/>
      <line x1="345" y1="464" x2="355" y2="560" stroke="#170a2e" stroke-width="6"/>
    </g>`;
  // near-band foreground details
  let x = 60;
  while (x < 1900) {
    if (rnd() > 0.6) {
      const y = 600 + rnd() * 80;
      buildings += `<g opacity="0.9">
        <rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="46" height="30" rx="4" fill="#1d0b36"/>
        <rect x="${(x + 8).toFixed(0)}" y="${(y - 14).toFixed(0)}" width="10" height="14" fill="#1d0b36"/>
      </g>`;
    }
    x += 160 + rnd() * 200;
  }
  return `<g data-sky="near">${buildings}</g>`;
}

// ---------------------------------------------------------------- terrace

function terraceMarkup() {
  return `
    <!-- parapet wall along the roof edge -->
    <rect x="-640" y="700" width="3200" height="52" fill="url(#parapetGrad)" stroke="#1d0b36" stroke-width="3"/>
    <rect x="-640" y="690" width="3200" height="18" rx="6" fill="#7d5aa6" stroke="#1d0b36" stroke-width="3"/>
    <g stroke="#3a2258" stroke-width="2" opacity="0.7">
      <line x1="180" y1="716" x2="180" y2="744"/>
      <line x1="540" y1="716" x2="540" y2="744"/>
      <line x1="900" y1="716" x2="900" y2="744"/>
      <line x1="1260" y1="716" x2="1260" y2="744"/>
      <line x1="1620" y1="716" x2="1620" y2="744"/>
    </g>
    <!-- stair hut (right) -->
    <g data-hut>
      <rect x="1560" y="548" width="230" height="222" rx="6" fill="url(#hutGrad)" stroke="#1d0b36" stroke-width="4"/>
      <path d="M 1548 552 L 1675 508 L 1802 552 Z" fill="#4a2f70" stroke="#1d0b36" stroke-width="4" stroke-linejoin="round"/>
      <rect x="1608" y="596" width="74" height="62" rx="6" fill="#ffd98f" stroke="#1d0b36" stroke-width="3"/>
      <path d="M 1608 626 L 1682 626 M 1645 596 L 1645 658" stroke="#1d0b36" stroke-width="3"/>
      <rect x="1712" y="590" width="56" height="140" rx="5" fill="#241043" stroke="#1d0b36" stroke-width="3"/>
      <circle cx="1722" cy="662" r="5" fill="#ffd166"/>
      <!-- vent pipe -->
      <rect x="1576" y="470" width="26" height="84" rx="6" fill="#3a2258" stroke="#1d0b36" stroke-width="3"/>
      <rect x="1568" y="458" width="42" height="18" rx="8" fill="#4a2f70" stroke="#1d0b36" stroke-width="3"/>
    </g>
    <!-- antenna mast -->
    <g data-antenna>
      <line x1="1866" y1="740" x2="1866" y2="252" stroke="#1d0b36" stroke-width="8"/>
      <line x1="1834" y1="330" x2="1898" y2="330" stroke="#1d0b36" stroke-width="5"/>
      <line x1="1842" y1="392" x2="1890" y2="392" stroke="#1d0b36" stroke-width="5"/>
      <circle cx="1866" cy="246" r="9" fill="#ff4d6d" stroke="#1d0b36" stroke-width="3"/>
      <circle cx="1866" cy="246" r="16" fill="#ff4d6d" opacity="0.35"/>
    </g>
    <!-- AC unit + pipes (mid roof) -->
    <g data-ac>
      ${rrect(930, 776, 150, 74, 8, '#3a2258', 3)}
      <rect x="944" y="790" width="122" height="46" rx="6" fill="#241043" stroke="#1d0b36" stroke-width="2"/>
      <circle cx="1005" cy="813" r="17" fill="#4a2f70" stroke="#1d0b36" stroke-width="3"/>
      <path d="M 1005 796 L 1005 830 M 988 813 L 1022 813" stroke="#1d0b36" stroke-width="3"/>
      <rect x="1080" y="700" width="20" height="150" rx="8" fill="#4a2f70" stroke="#1d0b36" stroke-width="3"/>
    </g>
    <!-- crates (right, near edge) -->
    <g data-crates>
      ${rrect(1660, 840, 150, 118, 8, '#8a5a44', 4)}
      <path d="M 1660 878 L 1810 878 M 1735 840 L 1735 958" stroke="#5f3b2c" stroke-width="4"/>
      ${rrect(1690, 776, 104, 70, 7, '#a06a4d', 4)}
      <path d="M 1690 806 L 1794 806" stroke="#5f3b2c" stroke-width="4"/>
    </g>`;
}

function floorMarkup() {
  // receding paver lines toward a vanishing point
  let lines = '';
  for (let i = 0; i <= 14; i++) {
    const bx = -1500 + i * 300;
    lines += `<line x1="${bx}" y1="1140" x2="${960 + (bx - 960) * 0.18}" y2="745" stroke="#2f1a4d" stroke-width="3" opacity="0.55"/>`;
  }
  for (let y = 790; y < 1140; y += 62) {
    const t = (y - 745) / 395;
    lines += `<line x1="-640" y1="${y}" x2="2560" y2="${y}" stroke="#2f1a4d" stroke-width="${(2 + t * 2).toFixed(1)}" opacity="${(0.35 + t * 0.3).toFixed(2)}"/>`;
  }
  return `
    <rect x="-640" y="742" width="3200" height="620" fill="url(#floorGrad)"/>
    ${lines}
    <!-- warm sun sheen streak on the deck -->
    <path d="M 1180 745 L 1560 745 L 1880 1140 L 1360 1140 Z" fill="#ff9a5c" opacity="0.10"/>
    <!-- puddle reflecting the sunset -->
    <g data-puddle>
      <ellipse cx="1240" cy="968" rx="172" ry="46" fill="url(#puddleGrad)" stroke="#1d0b36" stroke-width="3"/>
      <ellipse cx="1240" cy="968" rx="172" ry="46" fill="#fff3cf" opacity="0.12"/>
      <ellipse data-ripple="0" cx="1200" cy="956" rx="34" ry="10" fill="none" stroke="#ffe6a8" stroke-width="2.5" opacity="0.7"/>
      <ellipse data-ripple="1" cx="1288" cy="982" rx="22" ry="7" fill="none" stroke="#ffe6a8" stroke-width="2" opacity="0.6"/>
      <path d="M 1150 940 C 1200 928 1290 930 1330 944" stroke="#ffd9a0" stroke-width="3" fill="none" opacity="0.55"/>
    </g>
    <!-- small roof drain -->
    <ellipse cx="470" cy="1040" rx="46" ry="14" fill="#2f1a4d" stroke="#1d0b36" stroke-width="3"/>
    <path d="M 440 1040 L 500 1040 M 452 1032 L 488 1048 M 452 1048 L 488 1032" stroke="#1d0b36" stroke-width="2.5"/>`;
}

// ---------------------------------------------------------------- shelf

const BOOKS = [
  { x: 372, w: 30, h: 84, fill: '#ff5d73', fall: true },
  { x: 408, w: 26, h: 92, fill: '#4cc9f0', fall: true },
  { x: 440, w: 32, h: 74, fill: '#ffd166', fall: true, tilt: -5 },
  { x: 478, w: 28, h: 88, fill: '#b388ff', fall: false },
  { x: 512, w: 24, h: 80, fill: '#6bf0c2', fall: false, tilt: 4 },
];

function shelfMarkup() {
  const top = 456; // top plank surface
  let books = '';
  BOOKS.forEach((b, i) => {
    const h = b.h;
    const y = top - h;
    books += `
      <g data-book="${i}" data-cx="${b.x + b.w / 2}" data-cy="${top - h / 2}" ${b.fall ? 'data-fall="1"' : ''}>
        <g transform="rotate(${b.tilt || 0} ${b.x + b.w / 2} ${top})">
          <rect x="${b.x}" y="${y}" width="${b.w}" height="${h}" rx="3" fill="${b.fill}" stroke="${OUT}" stroke-width="3.5"/>
          <rect x="${b.x + 4}" y="${y + 8}" width="${b.w - 8}" height="10" rx="2" fill="#ffffff" opacity="0.55"/>
          <rect x="${b.x + 4}" y="${y + h - 20}" width="${b.w - 8}" height="9" rx="2" fill="#1d0b36" opacity="0.35"/>
          <line x1="${b.x + b.w * 0.7}" y1="${y + 3}" x2="${b.x + b.w * 0.7}" y2="${y + h - 3}" stroke="#1d0b36" stroke-width="2" opacity="0.4"/>
        </g>
      </g>`;
  });

  return `
    <g data-shelf id="shelf-unit">
      <!-- frame -->
      <rect x="346" y="${top - 8}" width="14" height="416" rx="4" fill="#6f4a8f" stroke="${OUT}" stroke-width="3.5"/>
      <rect x="556" y="${top - 8}" width="14" height="416" rx="4" fill="#6f4a8f" stroke="${OUT}" stroke-width="3.5"/>
      <!-- planks -->
      <rect x="334" y="${top}" width="240" height="16" rx="4" fill="#8a5fb0" stroke="${OUT}" stroke-width="3.5"/>
      <rect x="334" y="606" width="240" height="16" rx="4" fill="#8a5fb0" stroke="${OUT}" stroke-width="3.5"/>
      <rect x="334" y="756" width="240" height="16" rx="4" fill="#8a5fb0" stroke="${OUT}" stroke-width="3.5"/>
      ${books}
      <!-- mid shelf props: potted plant + thermos -->
      <g data-plant>
        <path d="M 496 606 L 540 606 L 534 560 L 502 560 Z" fill="#e2555f" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M 498 592 L 538 592" stroke="${OUT}" stroke-width="3"/>
        <path d="M 518 560 C 512 530 496 518 482 516 C 492 534 502 548 518 554 Z" fill="#2ec27e" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M 520 560 C 526 534 540 522 556 518 C 548 538 538 552 522 556 Z" fill="#41d67c" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M 519 562 C 519 540 519 526 519 512" stroke="${OUT}" stroke-width="3"/>
      </g>
      <g data-thermos>
        ${rrect(376, 548, 34, 58, 7, '#4cc9f0', 3.5)}
        <rect x="382" y="536" width="22" height="14" rx="4" fill="#1d0b36"/>
        <rect x="380" y="566" width="26" height="8" rx="3" fill="#ffffff" opacity="0.6"/>
      </g>
      <!-- bottom shelf: folded tarp -->
      <path d="M 356 756 L 520 756 L 534 716 L 372 712 Z" fill="#ffb25e" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M 366 736 L 528 740" stroke="#e07f3c" stroke-width="3"/>
    </g>`;
}

// ---------------------------------------------------------------- fg

function fgMarkup() {
  return `
    <!-- near parapet corner (bottom-left) for depth -->
    <path d="M -60 1120 L -60 986 C 60 962 200 974 300 1010 L 340 1120 Z" fill="#241043" opacity="0.96"/>
    <path d="M -60 1000 C 60 976 190 986 292 1020" stroke="#3a2258" stroke-width="6" fill="none"/>
    <!-- bottom-right corner -->
    <path d="M 1740 1120 L 1780 1030 C 1850 1004 1930 1008 1980 1024 L 1980 1120 Z" fill="#241043" opacity="0.92"/>`;
}

// ---------------------------------------------------------------- assembly

export function buildRooftop() {
  return {
    defs: ROOFTOP_DEFS,
    order: ['sky', 'clouds', 'skyline', 'skylineNear', 'terrace', 'floor', 'shelf', 'fx-mid', 'chars', 'fx-fg', 'fg'],
    markup: {
      sky: skyMarkup(),
      clouds: cloudsMarkup(),
      skyline: skylineMarkup(),
      skylineNear: skylineNearMarkup(),
      terrace: terraceMarkup(),
      floor: floorMarkup(),
      shelf: shelfMarkup(),
      fg: fgMarkup(),
    },
    depths: {
      sky: 0.08, clouds: 0.16, skyline: 0.4, skylineNear: 0.52,
      terrace: 0.7, floor: 0.85, shelf: 0.88,
      'fx-mid': 0.93, chars: 0.9, 'fx-fg': 1.12, fg: 1.15,
    },
    chars: { mira: true, bolt: false },
    defs_extra: '',
  };
}
