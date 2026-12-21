// BEDROOM — Mira's morning bedroom (v2: cinematic lighting pass).
//
// Layer order (back -> front):
//   sky (through window), wall, decor, floor, furniture, beam, fx-mid, [chars], fg.
//
// v2 additions: city view through the window, warm sunbeam + dust in the
// light, floor light-pool, cel shading on furniture, richer decor.

import { OUT, path, rrect, ell } from '../engine/svg.js';

export const ENV_META = {
  name: 'Mira’s bedroom',
  mood: 'warm morning light',
};

export const ENV_DEFS = `
  <linearGradient id="wallGrad" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#f8d3a8"/>
    <stop offset="1" stop-color="#eeb988"/>
  </linearGradient>
  <linearGradient id="floorGrad" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#d99a5e"/>
    <stop offset="1" stop-color="#c27f48"/>
  </linearGradient>
  <linearGradient id="skyGrad" gradientUnits="userSpaceOnUse" x1="0" y1="-160" x2="0" y2="770">
    <stop offset="0" stop-color="#7ec8f7"/>
    <stop offset="0.7" stop-color="#cfeaff"/>
    <stop offset="1" stop-color="#ffe6b8"/>
  </linearGradient>
  <linearGradient id="beamGrad" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#fff3cf" stop-opacity="0.55"/>
    <stop offset="1" stop-color="#ffd98f" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="floorPool" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff3cf" stop-opacity="0.34"/>
    <stop offset="1" stop-color="#ffd98f" stop-opacity="0.05"/>
  </linearGradient>
  <radialGradient id="lampGlow">
    <stop offset="0" stop-color="#ffe9a8" stop-opacity="0.9"/>
    <stop offset="1" stop-color="#ffd98f" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="vigGrad" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#12091f" stop-opacity="0.30"/>
    <stop offset="0.16" stop-color="#12091f" stop-opacity="0"/>
    <stop offset="0.86" stop-color="#12091f" stop-opacity="0"/>
    <stop offset="1" stop-color="#12091f" stop-opacity="0.34"/>
  </linearGradient>
`;

function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------- sky (window view)

function skyMarkup() {
  const rnd = mulberry(303);
  let city = '';
  let x = 1140;
  while (x < 1880) {
    const w = 46 + rnd() * 70;
    const top = 560 + rnd() * 90;
    city += `<rect x="${x.toFixed(0)}" y="${top.toFixed(0)}" width="${w.toFixed(0)}" height="${(720 - top).toFixed(0)}"
      fill="#8fb3d9" stroke="#6f95bf" stroke-width="2"/>`;
    for (let i = 0; i < 3; i++) {
      if (rnd() > 0.5) continue;
      city += `<rect x="${(x + 8 + rnd() * (w - 20)).toFixed(0)}" y="${(top + 12 + rnd() * 80).toFixed(0)}" width="8" height="11" fill="#fff6d8" opacity="0.9"/>`;
    }
    x += w + 8 + rnd() * 18;
  }
  return `
    <rect x="-640" y="-280" width="3200" height="1640" fill="url(#skyGrad)"/>
    <circle cx="1690" cy="330" r="46" fill="#fff3cf" stroke="#ffe6a8" stroke-width="4"/>
    <circle cx="1690" cy="330" r="90" fill="#fff3cf" opacity="0.35"/>
    <path d="M 1250 360 C 1320 344 1400 344 1470 358" stroke="#ffffff" stroke-width="3" fill="none" opacity="0.8"/>
    <path d="M 1500 420 C 1570 404 1650 406 1720 420" stroke="#ffffff" stroke-width="3" fill="none" opacity="0.7"/>
    ${city}
    <rect x="1232" y="690" width="546" height="38" fill="#a9c8e8"/>`;
}

// ---------------------------------------------------------------- wall

function wallMarkup() {
  return `
    <path fill-rule="evenodd" d="M -640 -280 L 2560 -280 L 2560 900 L -640 900 Z M 1232 242 L 1778 242 L 1778 728 L 1232 728 Z"
      fill="url(#wallGrad)"/>
    <!-- cool shade on the left wall -->
    <rect x="-640" y="-280" width="1240" height="1180" fill="#8a5a74" opacity="0.10"/>
    <!-- warm bounce near the window -->
    <rect x="1790" y="-280" width="770" height="1180" fill="#ff9a5c" opacity="0.10"/>
    <!-- chair rail + baseboard -->
    <rect x="-640" y="656" width="3200" height="14" fill="#e0a878" stroke="#c98a5f" stroke-width="2"/>
    <rect x="-640" y="780" width="3200" height="26" fill="#8a5a44"/>
    <rect x="-640" y="774" width="3200" height="8" fill="#a5714f"/>
    <!-- window frame + sill -->
    <rect x="1232" y="242" width="546" height="486" rx="10" fill="none" stroke="#fff8ee" stroke-width="16"/>
    <rect x="1232" y="242" width="546" height="486" rx="10" fill="none" stroke="${OUT}" stroke-width="5"/>
    <rect x="1250" y="258" width="510" height="452" rx="6" fill="none" stroke="${OUT}" stroke-width="4"/>
    <line x1="1505" y1="258" x2="1505" y2="710" stroke="${OUT}" stroke-width="5"/>
    <line x1="1250" y1="484" x2="1760" y2="484" stroke="${OUT}" stroke-width="5"/>
    <rect x="1216" y="722" width="578" height="22" rx="6" fill="#f6e3d0" stroke="${OUT}" stroke-width="4"/>
    <!-- curtain (left of window, warm) -->
    <path d="M 1196 232 C 1226 380 1220 560 1210 740 L 1150 740 C 1160 540 1158 380 1160 232 Z"
      fill="#ff8fab" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M 1176 250 C 1188 400 1186 560 1180 720" stroke="#e2557f" stroke-width="4" fill="none"/>
    <path d="M 1204 246 C 1214 400 1212 560 1206 724" stroke="#e2557f" stroke-width="4" fill="none"/>
    <rect x="1146" y="740" width="76" height="14" rx="7" fill="#ffd166" stroke="${OUT}" stroke-width="3.5"/>`;
}

// ---------------------------------------------------------------- decor

function decorMarkup() {
  return `
    <!-- three posters -->
    <g transform="rotate(-3 300 160)">
      <rect x="150" y="70" width="300" height="190" rx="6" fill="#fff8ee" stroke="${OUT}" stroke-width="5"/>
      <rect x="168" y="88" width="264" height="154" rx="4" fill="#4cc9f0"/>
      <path d="M 200 210 C 240 150 300 140 340 180 C 380 150 420 170 420 210 Z" fill="#2ec27e"/>
      <circle cx="380" cy="130" r="26" fill="#ffd166"/>
      <path d="M 220 130 l 8 16 18 2 -13 13 3 18 -16 -9 -16 9 3 -18 -13 -13 18 -2 Z" fill="#fff8ee"/>
      <rect x="286" y="58" width="30" height="16" rx="3" fill="#ff8fab" stroke="${OUT}" stroke-width="3"/>
    </g>
    <g transform="rotate(2.5 1560 150)">
      <rect x="1440" y="70" width="240" height="160" rx="6" fill="#fff8ee" stroke="${OUT}" stroke-width="5"/>
      <rect x="1456" y="86" width="208" height="128" rx="4" fill="#7a2f78"/>
      <path d="M 1470 190 L 1530 110 L 1590 190 Z" fill="#d4568c"/>
      <path d="M 1560 190 L 1620 120 L 1660 190 Z" fill="#ff8fab"/>
      <circle cx="1620" cy="116" r="16" fill="#ffd166"/>
      <rect x="1546" y="58" width="28" height="16" rx="3" fill="#4cc9f0" stroke="${OUT}" stroke-width="3"/>
    </g>
    <!-- wall clock -->
    <g transform="translate(1120 140)">
      ${ell(0, 0, 52, 52, '#fff8ee', 5)}
      ${ell(0, 0, 40, 40, '#fff3cf', 0, 'none')}
      <circle r="5" fill="${OUT}"/>
      <line x1="0" y1="0" x2="0" y2="-26" stroke="${OUT}" stroke-width="5" stroke-linecap="round"/>
      <line x1="0" y1="0" x2="18" y2="8" stroke="${OUT}" stroke-width="4" stroke-linecap="round"/>
      <circle cx="0" cy="-34" r="4" fill="#ff5d73"/>
    </g>
    <!-- shelf unit -->
    <g data-shelf id="shelf-unit">
      <rect x="78" y="404" width="14" height="396" rx="4" fill="#a5714f" stroke="${OUT}" stroke-width="4"/>
      <rect x="348" y="404" width="14" height="396" rx="4" fill="#a5714f" stroke="${OUT}" stroke-width="4"/>
      <rect x="64" y="396" width="312" height="18" rx="4" fill="#c08552" stroke="${OUT}" stroke-width="4"/>
      <rect x="64" y="546" width="312" height="18" rx="4" fill="#c08552" stroke="${OUT}" stroke-width="4"/>
      <rect x="64" y="694" width="312" height="18" rx="4" fill="#c08552" stroke="${OUT}" stroke-width="4"/>
      <!-- top: books + radio -->
      <rect x="92" y="322" width="26" height="74" rx="3" fill="#ff5d73" stroke="${OUT}" stroke-width="3.5"/>
      <rect x="96" y="330" width="18" height="9" rx="2" fill="#fff" opacity="0.6"/>
      <rect x="122" y="310" width="24" height="86" rx="3" fill="#4cc9f0" stroke="${OUT}" stroke-width="3.5"/>
      <rect x="126" y="318" width="16" height="9" rx="2" fill="#fff" opacity="0.6"/>
      <rect x="150" y="334" width="28" height="62" rx="3" fill="#ffd166" stroke="${OUT}" stroke-width="3.5"/>
      <rect x="154" y="342" width="20" height="9" rx="2" fill="#fff" opacity="0.6"/>
      <rect x="182" y="316" width="22" height="80" rx="3" fill="#b388ff" stroke="${OUT}" stroke-width="3.5"/>
      <g transform="translate(268 396)">
        <rect x="-46" y="-56" width="92" height="56" rx="8" fill="#e2555f" stroke="${OUT}" stroke-width="4"/>
        <circle cx="-16" cy="-28" r="15" fill="#fff3cf" stroke="${OUT}" stroke-width="3"/>
        <circle cx="-16" cy="-28" r="5" fill="#ff5d73"/>
        <rect x="10" y="-42" width="28" height="9" rx="4" fill="#ffd166" stroke="${OUT}" stroke-width="2.5"/>
        <rect x="10" y="-28" width="28" height="9" rx="4" fill="#fff3cf" stroke="${OUT}" stroke-width="2.5"/>
        <line x1="-30" y1="-56" x2="-38" y2="-84" stroke="${OUT}" stroke-width="4"/>
        <circle cx="-39" cy="-88" r="5" fill="#ffd166" stroke="${OUT}" stroke-width="3"/>
      </g>
      <!-- middle: plant + tins -->
      <g data-plant>
        <path d="M 120 546 L 176 546 L 168 494 L 128 494 Z" fill="#e2555f" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M 124 530 L 172 530" stroke="${OUT}" stroke-width="3"/>
        <path d="M 148 494 C 140 462 122 448 106 444 C 118 466 130 482 148 490 Z" fill="#2ec27e" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M 150 494 C 158 466 174 452 192 448 C 182 472 170 486 152 492 Z" fill="#41d67c" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M 149 496 C 149 474 149 460 149 444" stroke="${OUT}" stroke-width="3.5"/>
      </g>
      <g transform="translate(250 546)">
        ${rrect(-34, -44, 30, 44, 6, '#4cc9f0', 3.5)}
        <rect x="-30" y="-36" width="22" height="8" rx="3" fill="#fff" opacity="0.65"/>
        ${rrect(4, -52, 34, 52, 6, '#ffd166', 3.5)}
        <rect x="9" y="-44" width="24" height="8" rx="3" fill="#fff" opacity="0.65"/>
        <rect x="10" y="-24" width="20" height="7" rx="3" fill="#ff5d73"/>
      </g>
      <!-- bottom: stacked boxes -->
      <rect x="96" y="640" width="120" height="54" rx="6" fill="#ffb25e" stroke="${OUT}" stroke-width="4"/>
      <rect x="106" y="652" width="100" height="10" rx="4" fill="#fff3cf" opacity="0.7"/>
      <rect x="236" y="622" width="110" height="72" rx="6" fill="#4cc9f0" stroke="${OUT}" stroke-width="4"/>
      <rect x="246" y="634" width="90" height="10" rx="4" fill="#fff" opacity="0.6"/>
    </g>`;
}

// ---------------------------------------------------------------- floor

function floorMarkup() {
  let planks = '';
  for (let y = 812; y < 1140; y += 52) {
    planks += `<line x1="-640" y1="${y}" x2="2560" y2="${y}" stroke="#a5673a" stroke-width="3" opacity="0.55"/>`;
  }
  for (let i = 0; i < 20; i++) {
    const x = -640 + i * 175 + (i % 2) * 40;
    planks += `<line x1="${x}" y1="806" x2="${x + 30}" y2="1360" stroke="#a5673a" stroke-width="2.5" opacity="0.35"/>`;
  }
  return `
    <rect x="-640" y="800" width="3200" height="560" fill="url(#floorGrad)"/>
    ${planks}
    <!-- warm light pool from the window -->
    <path d="M 1290 800 L 1780 800 L 1960 1140 L 1080 1140 Z" fill="url(#floorPool)"/>
    <!-- round rug -->
    <ellipse cx="930" cy="944" rx="386" ry="124" fill="#e2555f" stroke="${OUT}" stroke-width="4"/>
    <ellipse cx="930" cy="944" rx="340" ry="104" fill="none" stroke="#ffd166" stroke-width="7"/>
    <ellipse cx="930" cy="944" rx="286" ry="84" fill="#c94556" opacity="0.55"/>
    <ellipse cx="930" cy="944" rx="200" ry="56" fill="none" stroke="#ff8fab" stroke-width="5" opacity="0.8"/>`;
}

// ---------------------------------------------------------------- furniture

function furnitureMarkup() {
  return `
    <!-- BED -->
    <g data-bed>
      <path d="M 280 560 L 1060 560 L 1060 880 L 280 880 Z" fill="#6b4a92" stroke="${OUT}" stroke-width="4"/>
      <path d="M 280 560 L 1060 560 L 1060 700 L 280 700 Z" fill="#8a5fb0" stroke="${OUT}" stroke-width="4"/>
      <ellipse cx="400" cy="632" rx="118" ry="56" fill="#fff8ee" stroke="${OUT}" stroke-width="4"/>
      <path d="M 348 620 C 380 606 428 608 452 624" stroke="#e0cbb8" stroke-width="4" fill="none"/>
      <rect x="300" y="700" width="760" height="180" rx="14" fill="#ff8fab" stroke="${OUT}" stroke-width="4"/>
      <!-- blanket fold lines -->
      <path d="M 330 744 C 470 730 640 736 780 748 C 870 756 950 754 1024 744" stroke="#e2557f" stroke-width="5" fill="none"/>
      <path d="M 340 806 C 500 794 660 800 810 810 C 900 816 970 812 1030 804" stroke="#e2557f" stroke-width="5" fill="none"/>
      <path d="M 760 700 L 760 880" stroke="#e2557f" stroke-width="4" opacity="0.7"/>
      <!-- cel shadow under bed -->
      <path d="M 292 862 L 1052 862 L 1060 880 L 280 880 Z" fill="#2b1b3d" opacity="0.18"/>
      <rect x="316" y="880" width="26" height="34" fill="#5f3b6b" stroke="${OUT}" stroke-width="4"/>
      <rect x="994" y="880" width="26" height="34" fill="#5f3b6b" stroke="${OUT}" stroke-width="4"/>
    </g>
    <!-- NIGHTSTAND -->
    <g data-nightstand>
      <rect x="1100" y="740" width="230" height="140" rx="8" fill="#a5714f" stroke="${OUT}" stroke-width="4"/>
      <rect x="1116" y="756" width="198" height="46" rx="6" fill="#c08552" stroke="${OUT}" stroke-width="3"/>
      <circle cx="1215" cy="792" r="7" fill="#ffd166" stroke="${OUT}" stroke-width="3"/>
      <rect x="1116" y="814" width="198" height="52" rx="6" fill="#c08552" stroke="${OUT}" stroke-width="3"/>
      <circle cx="1215" cy="840" r="7" fill="#ffd166" stroke="${OUT}" stroke-width="3"/>
      <path d="M 1108 746 L 1322 746" stroke="#7a4a36" stroke-width="4"/>
      <!-- lamp -->
      <g data-lamp>
        <ellipse cx="1215" cy="676" rx="86" ry="52" fill="#ffd166" stroke="${OUT}" stroke-width="4"/>
        <ellipse cx="1215" cy="640" rx="46" ry="18" fill="#ffe9a8" stroke="${OUT}" stroke-width="4"/>
        <rect x="1207" y="700" width="16" height="34" fill="#7a4a36" stroke="${OUT}" stroke-width="3.5"/>
        <ellipse cx="1215" cy="736" rx="34" ry="10" fill="#5f3b2c" stroke="${OUT}" stroke-width="3.5"/>
        <ellipse cx="1215" cy="676" rx="150" ry="92" fill="url(#lampGlow)" opacity="0.5"/>
      </g>
    </g>
    <!-- CLOSET -->
    <g data-closet>
      <rect x="1420" y="480" width="420" height="320" rx="8" fill="#8a5a44" stroke="${OUT}" stroke-width="5"/>
      <rect x="1444" y="504" width="372" height="296" rx="6" fill="#a5714f" stroke="${OUT}" stroke-width="4"/>
      <line x1="1630" y1="504" x2="1630" y2="800" stroke="${OUT}" stroke-width="4"/>
      <!-- plank barricade -->
      <g data-plank transform="rotate(-8 1600 640)">
        <rect x="1452" y="604" width="356" height="40" rx="6" fill="#c08552" stroke="${OUT}" stroke-width="4"/>
        <path d="M 1470 624 L 1790 624" stroke="#8a5a44" stroke-width="3"/>
        <path d="M 1500 608 L 1500 640 M 1760 608 L 1760 640" stroke="#8a5a44" stroke-width="3"/>
      </g>
      <!-- warm light crack under the door -->
      <g data-closet-crack>
        <path d="M 1444 796 L 1816 796 L 1816 804 L 1444 804 Z" fill="#ffd98f" opacity="0.85"/>
        <path d="M 1444 792 L 1816 792 L 1816 806 L 1444 806 Z" fill="url(#lampGlow)" opacity="0.6"/>
      </g>
      <!-- door leaf (rotates open in scene B) -->
      <g data-door-leaf id="door-leaf" transform-origin="1630 650">
        <rect x="1630" y="504" width="186" height="296" fill="#a5714f" stroke="${OUT}" stroke-width="4"/>
        <rect x="1652" y="528" width="142" height="110" rx="6" fill="#8a5a44" stroke="${OUT}" stroke-width="3"/>
        <rect x="1652" y="656" width="142" height="120" rx="6" fill="#8a5a44" stroke="${OUT}" stroke-width="3"/>
        <circle cx="1666" cy="654" r="8" fill="#ffd166" stroke="${OUT}" stroke-width="3.5"/>
        <g data-handle>
          <line x1="1666" y1="654" x2="1694" y2="654" stroke="#ffd166" stroke-width="7" stroke-linecap="round"/>
          <line x1="1666" y1="654" x2="1694" y2="654" stroke="${OUT}" stroke-width="2.5" stroke-linecap="round" opacity="0.35"/>
        </g>
      </g>
      <rect x="1408" y="468" width="444" height="20" rx="8" fill="#7a4a36" stroke="${OUT}" stroke-width="4"/>
    </g>
    <!-- DOORMAT -->
    <g data-mat>
      <path d="M 1470 856 L 1800 856 L 1830 926 L 1440 926 Z" fill="#5f3b2c" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M 1492 874 L 1778 874 L 1794 910 L 1466 910 Z" fill="none" stroke="#ffd166" stroke-width="4"/>
      <text x="1630" y="902" text-anchor="middle" font-family="Comic Sans MS, rounded-sans, sans-serif"
        font-size="24" font-weight="700" fill="#ffd166">HI!</text>
    </g>`;
}

// ---------------------------------------------------------------- beam + fg

function beamMarkup() {
  return `
    <g data-beam>
      <path d="M 1250 260 L 1760 260 L 1560 1140 L 640 1140 Z" fill="url(#beamGrad)" opacity="0.5"/>
      <path d="M 1300 270 L 1440 270 L 1220 1140 L 860 1140 Z" fill="#fff3cf" opacity="0.12"/>
      <path d="M 1560 270 L 1740 270 L 1720 1140 L 1420 1140 Z" fill="#fff3cf" opacity="0.10"/>
    </g>`;
}

function fgMarkup() {
  // (ambient dust motes are driven per-scene by the FX layer)
  return `
    <!-- soft floor vignette + near-camera corners for depth -->
    <rect x="0" y="1000" width="1920" height="80" fill="#12091f" opacity="0.16"/>
    <path d="M -40 1140 L -40 940 C 90 918 240 934 340 976 L 380 1140 Z" fill="#12091f" opacity="0.30"/>
    <path d="M 1960 1140 L 1960 962 C 1840 940 1720 950 1640 986 L 1610 1140 Z" fill="#12091f" opacity="0.26"/>
    <rect x="0" y="0" width="1920" height="70" fill="#12091f" opacity="0.18"/>`;
}

// ---------------------------------------------------------------- assembly

export function buildBedroom() {
  return {
    defs: ENV_DEFS,
    order: ['sky', 'wall', 'decor', 'floor', 'furniture', 'beam', 'fx-mid', 'chars', 'fx-fg', 'fg'],
    markup: {
      sky: skyMarkup(),
      wall: wallMarkup(),
      decor: decorMarkup(),
      floor: floorMarkup(),
      furniture: furnitureMarkup(),
      beam: beamMarkup(),
      fg: fgMarkup(),
    },
    depths: {
      sky: 0.12, wall: 0.45, decor: 0.45, floor: 0.85, furniture: 0.8,
      beam: 0.95, 'fx-mid': 0.93, chars: 0.9, 'fx-fg': 1.12, fg: 1.15,
    },
    chars: { mira: true, bolt: true },
  };
}

// Back-compat exports (older code imports these names).
export const LAYER_DEPTHS = buildBedroom().depths;
export const ENV_DEFS_ALL = ENV_DEFS;
