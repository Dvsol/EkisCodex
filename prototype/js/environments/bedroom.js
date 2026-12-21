// BEDROOM (golden hour) — reusable environment.
//
// Authored directly in stage coordinates (1920 x 1080) and split into
// parallax layers. The window is a hole in the `wall` layer; the `sky` layer
// sits behind it, so camera moves produce true depth parallax through glass.
//
// Layer order (back -> front): sky, wall, decor, floor, furniture, [chars], fg.

import { OUT, ell, rrect, path, text } from '../engine/svg.js';

export const ENV_META = {
  name: 'Bedroom (Golden Hour)',
  wallLine: 660,
  rugCenter: [900, 880],
  windowRect: [1160, 150, 400, 330],
};

export const LAYER_DEPTHS = {
  sky: 0.15,
  wall: 0.45,
  decor: 0.45,
  floor: 0.9,
  furniture: 0.8,
  chars: 0.9,
  fg: 1.3,
};

// ---------------------------------------------------------------- sky

function sky() {
  const buildings = [
    [1150, 402, 54, 78], [1204, 372, 44, 108], [1248, 420, 62, 60], [1310, 386, 40, 94],
    [1350, 356, 56, 124], [1406, 410, 48, 70], [1454, 378, 66, 102], [1520, 414, 52, 66],
    [1572, 390, 58, 90], [1630, 424, 50, 56], [1096, 430, 54, 50],
  ];
  const city = buildings
    .map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#8b5f9e"/>`)
    .join('');
  const windows = buildings
    .map(([x, y, w, h], i) => {
      let out = '';
      for (let r = 0; r < Math.floor(h / 26); r++) {
        for (let c = 0; c < Math.floor(w / 18); c++) {
          if ((r * 7 + c * 3 + i) % 3 === 0) {
            out += `<rect x="${x + 6 + c * 18}" y="${y + 8 + r * 26}" width="8" height="12" fill="#ffd98a" opacity="0.85"/>`;
          }
        }
      }
      return out;
    })
    .join('');
  return `
    <rect x="-500" y="-400" width="2920" height="1880" fill="url(#sunsetGrad)"/>
    <circle cx="1436" cy="262" r="54" fill="#fff6c9"/>
    <circle cx="1436" cy="262" r="86" fill="#fff6c9" opacity="0.3"/>
    <ellipse cx="1210" cy="238" rx="66" ry="20" fill="#ffffff" opacity="0.75"/>
    <ellipse cx="1258" cy="228" rx="42" ry="16" fill="#ffffff" opacity="0.65"/>
    <ellipse cx="1516" cy="318" rx="78" ry="22" fill="#ffffff" opacity="0.6"/>
    <ellipse cx="1560" cy="306" rx="46" ry="15" fill="#ffffff" opacity="0.5"/>
    <ellipse cx="1330" cy="196" rx="52" ry="14" fill="#ffffff" opacity="0.5"/>
    <g opacity="0.55">
      <path d="M 1246 306 q 8 -8 16 0 q -8 -4 -16 0" stroke="#5b3d77" stroke-width="2.5" fill="none"/>
      <path d="M 1274 288 q 8 -8 16 0 q -8 -4 -16 0" stroke="#5b3d77" stroke-width="2.5" fill="none"/>
    </g>
    ${city}
    ${windows}`;
}

// ---------------------------------------------------------------- wall

function wall() {
  return `
    <path fill-rule="evenodd" d="M -300 -300 H 2220 V 1380 H -300 Z M 1160 150 H 1560 V 480 H 1160 Z" fill="url(#wallGrad)"/>
    <rect x="-300" y="632" width="2520" height="34" fill="#fff7ea"/>
    <line x1="-300" y1="666" x2="2220" y2="666" stroke="${OUT}" stroke-width="3" opacity="0.35"/>
    <!-- window frame -->
    <rect x="1152" y="142" width="416" height="346" fill="none" stroke="#fff8ec" stroke-width="18"/>
    <line x1="1360" y1="150" x2="1360" y2="480" stroke="#fff8ec" stroke-width="13"/>
    <line x1="1160" y1="315" x2="1560" y2="315" stroke="#fff8ec" stroke-width="13"/>
    <rect x="1136" y="486" width="448" height="20" rx="5" fill="#fff8ec" stroke="${OUT}" stroke-width="3.5"/>
    <!-- curtain rod -->
    <line x1="1096" y1="134" x2="1624" y2="134" stroke="#6b4c3f" stroke-width="9" stroke-linecap="round"/>
    <circle cx="1096" cy="134" r="9" fill="#6b4c3f" stroke="${OUT}" stroke-width="3"/>
    <circle cx="1624" cy="134" r="9" fill="#6b4c3f" stroke="${OUT}" stroke-width="3"/>
    <!-- curtains -->
    <path d="M 1104 140 C 1132 224 1116 348 1128 502 L 1180 502 C 1166 352 1184 230 1162 140 Z" fill="#ff7a59" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M 1128 160 C 1136 260 1130 380 1136 496" stroke="#e85c2f" stroke-width="2.5" fill="none" opacity="0.7"/>
    <path d="M 1616 140 C 1588 224 1604 348 1592 502 L 1540 502 C 1554 352 1536 230 1558 140 Z" fill="#ff7a59" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M 1592 160 C 1584 260 1590 380 1584 496" stroke="#e85c2f" stroke-width="2.5" fill="none" opacity="0.7"/>`;
}

// ---------------------------------------------------------------- decor

function decor() {
  const books = `
    <rect x="316" y="246" width="26" height="54" fill="#e63946" stroke="${OUT}" stroke-width="3"/>
    <rect x="346" y="238" width="22" height="62" fill="#457b9d" stroke="${OUT}" stroke-width="3"/>
    <rect x="372" y="252" width="30" height="48" fill="#ffd166" stroke="${OUT}" stroke-width="3"/>
    <g transform="rotate(-9 414 300)"><rect x="404" y="244" width="22" height="56" fill="#2a9d5c" stroke="${OUT}" stroke-width="3"/></g>`;
  const plant = `
    <path d="M 490 276 L 538 276 L 531 302 L 497 302 Z" fill="#ff9f1c" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M 514 278 C 494 270 488 248 502 238 C 506 250 511 254 514 254 C 519 252 525 246 527 236 C 541 246 534 270 514 278 Z" fill="#2a9d5c" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>`;
  const planet = `
    <circle cx="576" cy="276" r="15" fill="#9b5de5" stroke="${OUT}" stroke-width="3.5"/>
    <ellipse cx="576" cy="276" rx="25" ry="8" fill="none" stroke="${OUT}" stroke-width="3" transform="rotate(-24 576 276)"/>`;

  const poster1 = `
    <rect x="700" y="190" width="170" height="222" rx="5" fill="#2f3e73" stroke="${OUT}" stroke-width="4"/>
    <circle cx="732" cy="228" r="3.5" fill="#fff"/><circle cx="838" cy="246" r="3" fill="#fff"/>
    <circle cx="752" cy="360" r="3" fill="#fff"/><circle cx="826" cy="336" r="3.5" fill="#fff"/>
    <path d="M 785 232 C 802 254 807 292 798 318 L 772 318 C 763 292 768 254 785 232 Z" fill="#fff7ea" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>
    <circle cx="785" cy="272" r="11" fill="#4be0ff" stroke="${OUT}" stroke-width="3"/>
    <path d="M 772 302 L 754 328 L 773 320 Z" fill="#e63946" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M 798 302 L 816 328 L 797 320 Z" fill="#e63946" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M 777 320 L 785 352 L 793 320 Z" fill="#ff9f1c" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>
    ${text(785, 392, 'EXPLORE', { size: 21, fill: '#ffd166', letter: 4 })}`;

  const poster2 = `
    <rect x="940" y="230" width="152" height="172" rx="5" fill="#ff8fab" stroke="${OUT}" stroke-width="4"/>
    <path d="M 1018 256 L 984 320 L 1008 320 L 994 374 L 1034 306 L 1008 306 Z" fill="#ffd166" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>
    ${text(1016, 394, 'ZAP!', { size: 20, fill: '#2b1b3d', letter: 3 })}`;

  const frames = `
    <g transform="rotate(-3 652 388)">
      <rect x="620" y="350" width="64" height="78" fill="#fff7ea" stroke="${OUT}" stroke-width="3.5"/>
      <rect x="630" y="360" width="44" height="44" fill="#48cae4"/>
      <circle cx="652" cy="382" r="10" fill="#ffd166"/>
    </g>
    <g transform="rotate(4 655 474)">
      <rect x="628" y="450" width="56" height="48" fill="#fff7ea" stroke="${OUT}" stroke-width="3.5"/>
      <path d="M 636 490 L 652 468 L 664 480 L 674 462 L 676 490 Z" fill="#2a9d5c"/>
    </g>`;

  const clock = `
    <circle cx="1726" cy="222" r="46" fill="#fff7ea" stroke="${OUT}" stroke-width="4"/>
    <circle cx="1726" cy="222" r="37" fill="none" stroke="#e2b98a" stroke-width="2.5"/>
    <line x1="1726" y1="222" x2="1726" y2="194" stroke="${OUT}" stroke-width="5" stroke-linecap="round"/>
    <line x1="1726" y1="222" x2="1750" y2="234" stroke="${OUT}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="1726" cy="222" r="5.5" fill="#e63946" stroke="${OUT}" stroke-width="2.5"/>`;

  const bulbPts = [
    [170, 130], [300, 158], [430, 178], [560, 182], [690, 166], [820, 142], [940, 128],
    [1080, 130], [1220, 138], [1360, 146], [1500, 152], [1640, 154], [1780, 156],
  ];
  const colors = ['#ffd166', '#ff6b8a', '#4be0ff', '#9bff8f'];
  const lights = bulbPts
    .map(([x, y], i) => {
      const c = colors[i % colors.length];
      return `
        <line x1="${x}" y1="${y}" x2="${x}" y2="${y + 12}" stroke="#4a3b63" stroke-width="2.5"/>
        <circle cx="${x}" cy="${y + 21}" r="15" fill="${c}" opacity="0.28"/>
        <circle cx="${x}" cy="${y + 21}" r="8.5" fill="${c}" stroke="${OUT}" stroke-width="2.6"/>`;
    })
    .join('');

  return `
    <!-- string lights -->
    <path d="M 120 110 Q 520 194 940 124 T 1810 150" stroke="#4a3b63" stroke-width="4" fill="none"/>
    ${lights}
    <!-- shelf -->
    <rect x="296" y="300" width="304" height="18" rx="4" fill="#b5713f" stroke="${OUT}" stroke-width="3.5"/>
    <path d="M 330 318 L 330 344 L 356 318 Z" fill="#96582e" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M 566 318 L 540 318 L 566 344 Z" fill="#96582e" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>
    ${books}${plant}${planet}
    ${poster1}${poster2}${frames}${clock}`;
}

// ---------------------------------------------------------------- floor

function floor() {
  const plankLines = [716, 792, 880, 982, 1098]
    .map((y) => `<line x1="-300" y1="${y}" x2="2220" y2="${y}" stroke="#a8642f" stroke-width="3.5" opacity="0.55"/>`)
    .join('');
  const seams = [
    [240, 660, 716], [760, 660, 716], [1340, 660, 716], [1780, 660, 716],
    [120, 716, 792], [540, 716, 792], [1020, 716, 792], [1560, 716, 792],
    [320, 792, 880], [880, 792, 880], [1440, 792, 880], [1900, 792, 880],
    [180, 880, 982], [700, 880, 982], [1260, 880, 982], [1740, 880, 982],
    [420, 982, 1098], [980, 982, 1098], [1520, 982, 1098],
    [80, 1098, 1380], [640, 1098, 1380], [1200, 1098, 1380], [1800, 1098, 1380],
  ]
    .map(([x, y0, y1]) => `<line x1="${x}" y1="${y0}" x2="${x}" y2="${y1}" stroke="#a8642f" stroke-width="3" opacity="0.45"/>`)
    .join('');

  return `
    <rect x="-300" y="660" width="2520" height="720" fill="url(#floorGrad)"/>
    <rect x="-300" y="660" width="2520" height="26" fill="#3b2417" opacity="0.16"/>
    ${plankLines}
    ${seams}
    <!-- warm light pool from the window -->
    <path d="M 1140 700 L 1568 700 L 1676 930 L 1214 930 Z" fill="#ffd98a" opacity="0.32"/>
    <!-- rug -->
    <ellipse cx="900" cy="880" rx="352" ry="96" fill="#ff9db8" stroke="#e2637f" stroke-width="6"/>
    <ellipse cx="900" cy="880" rx="286" ry="72" fill="#ffb7cd"/>
    <ellipse cx="900" cy="880" rx="238" ry="56" fill="none" stroke="#e2637f" stroke-width="3" stroke-dasharray="16 13"/>
    <ellipse cx="900" cy="880" rx="94" ry="26" fill="#ffd166" opacity="0.85" stroke="#e2637f" stroke-width="3"/>`;
}

// ---------------------------------------------------------------- furniture

function furniture() {
  const bed = `
    <!-- headboard -->
    <rect x="96" y="420" width="440" height="200" rx="26" fill="#2ec4b6" stroke="${OUT}" stroke-width="4.5"/>
    <rect x="124" y="448" width="384" height="144" rx="18" fill="none" stroke="#1b9aaa" stroke-width="5"/>
    <!-- base -->
    <rect x="80" y="600" width="500" height="102" fill="#1b9aaa" stroke="${OUT}" stroke-width="4.5"/>
    <!-- mattress -->
    <rect x="70" y="560" width="520" height="70" rx="20" fill="#fff3d6" stroke="${OUT}" stroke-width="4.5"/>
    <!-- pillows -->
    <g transform="rotate(-4 214 542)">
      <rect x="124" y="512" width="182" height="62" rx="28" fill="#ffffff" stroke="${OUT}" stroke-width="4"/>
    </g>
    <g transform="rotate(3 380 546)">
      <rect x="304" y="520" width="156" height="56" rx="24" fill="#e9f6f9" stroke="${OUT}" stroke-width="4"/>
    </g>
    <!-- blanket -->
    <path d="M 336 556 L 584 556 C 598 560 600 586 592 604 L 596 694 L 356 694 C 340 650 332 596 336 556 Z" fill="#48cae4" stroke="${OUT}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M 400 560 C 392 610 394 654 402 692" stroke="#2ab0cc" stroke-width="3.5" fill="none"/>
    <path d="M 496 558 C 490 608 492 652 498 692" stroke="#2ab0cc" stroke-width="3.5" fill="none"/>`;

  const nightstand = `
    <rect x="614" y="586" width="112" height="114" rx="8" fill="#b5713f" stroke="${OUT}" stroke-width="4"/>
    <line x1="616" y1="642" x2="724" y2="642" stroke="${OUT}" stroke-width="3"/>
    <circle cx="670" cy="668" r="7.5" fill="#ffd166" stroke="${OUT}" stroke-width="3"/>
    <ellipse cx="670" cy="586" rx="25" ry="8" fill="#e63946" stroke="${OUT}" stroke-width="3.5"/>
    <line x1="670" y1="584" x2="670" y2="542" stroke="${OUT}" stroke-width="6" stroke-linecap="round"/>
    <path d="M 641 542 L 699 542 L 691 506 L 649 506 Z" fill="#e63946" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M 650 546 L 690 546 L 724 604 L 616 604 Z" fill="#ffe9a3" opacity="0.32"/>`;

  const desk = `
    <!-- laptop -->
    <path d="M 1420 600 L 1434 534 L 1556 534 L 1568 600 Z" fill="#2b3a55" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M 1432 594 L 1443 543 L 1547 543 L 1556 594 Z" fill="#4a5f88"/>
    <circle cx="1495" cy="538" r="3.5" fill="#9fb4d8"/>
    <rect x="1408" y="598" width="164" height="18" rx="6" fill="#a8b3c5" stroke="${OUT}" stroke-width="3.5"/>
    <!-- mug -->
    <path d="M 1664 596 q 16 4 0 18" stroke="${OUT}" stroke-width="4" fill="none"/>
    <rect x="1626" y="588" width="38" height="30" rx="7" fill="#fff7ea" stroke="${OUT}" stroke-width="3.5"/>
    <!-- books -->
    <rect x="1698" y="606" width="92" height="12" rx="3" fill="#e63946" stroke="${OUT}" stroke-width="2.6"/>
    <rect x="1704" y="594" width="84" height="12" rx="3" fill="#457b9d" stroke="${OUT}" stroke-width="2.6"/>
    <rect x="1700" y="582" width="88" height="12" rx="3" fill="#ffd166" stroke="${OUT}" stroke-width="2.6"/>
    <!-- desk lamp -->
    <ellipse cx="1344" cy="614" rx="24" ry="8" fill="#2f3e73" stroke="${OUT}" stroke-width="3.5"/>
    <path d="M 1344 610 L 1372 546 L 1424 524" stroke="#2f3e73" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M 1416 510 L 1462 522 L 1450 552 L 1410 540 Z" fill="#e63946" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M 1418 552 L 1456 556 L 1556 618 L 1394 618 Z" fill="#ffe9a3" opacity="0.3"/>
    <!-- desk body -->
    <rect x="1290" y="616" width="560" height="32" rx="7" fill="#b5713f" stroke="${OUT}" stroke-width="4.5"/>
    <rect x="1302" y="648" width="536" height="16" fill="#96582e" stroke="${OUT}" stroke-width="3.5"/>
    <rect x="1318" y="664" width="28" height="146" fill="#b5713f" stroke="${OUT}" stroke-width="4"/>
    <rect x="1796" y="664" width="28" height="146" fill="#b5713f" stroke="${OUT}" stroke-width="4"/>`;

  const chair = `
    <rect x="1478" y="654" width="152" height="176" rx="22" fill="#e63946" stroke="${OUT}" stroke-width="4.5"/>
    <rect x="1498" y="674" width="112" height="136" rx="15" fill="none" stroke="#b02a37" stroke-width="4.5"/>
    <ellipse cx="1554" cy="838" rx="88" ry="26" fill="#2ec4b6" stroke="${OUT}" stroke-width="4.5"/>
    <rect x="1546" y="842" width="16" height="42" fill="#8d97a8" stroke="${OUT}" stroke-width="3.5"/>
    <ellipse cx="1554" cy="890" rx="56" ry="15" fill="#8d97a8" stroke="${OUT}" stroke-width="4"/>
    <circle cx="1512" cy="902" r="9" fill="#5c6675" stroke="${OUT}" stroke-width="3"/>
    <circle cx="1596" cy="902" r="9" fill="#5c6675" stroke="${OUT}" stroke-width="3"/>`;

  const rays = `
    <path d="M 1180 484 L 1320 484 L 1010 1010 L 760 1010 Z" fill="#ffe9b0" opacity="0.14"/>
    <path d="M 1380 484 L 1520 484 L 1290 1010 L 1080 1010 Z" fill="#ffe9b0" opacity="0.12"/>`;

  return `${bed}${nightstand}${desk}${chair}${rays}`;
}

// ---------------------------------------------------------------- foreground

function foreground() {
  const motes = [
    [240, 300, 4, 0.5], [420, 640, 3, 0.4], [700, 420, 5, 0.32], [880, 760, 3.5, 0.5],
    [1080, 340, 4, 0.4], [1240, 600, 3, 0.45], [1420, 460, 5, 0.3], [1560, 760, 4, 0.4],
    [300, 860, 4.5, 0.4], [980, 980, 3, 0.5], [1700, 300, 4, 0.35], [560, 200, 3.5, 0.45],
    [1160, 880, 4, 0.35], [80, 700, 5, 0.3],
  ]
    .map(([x, y, r, o], i) => `<circle class="mote" data-mx="${x}" data-my="${y}" data-mi="${i}" cx="${x}" cy="${y}" r="${r}" fill="#fff8dc" opacity="${o}"/>`)
    .join('');

  const plant = `
    <line x1="152" y1="-20" x2="152" y2="92" stroke="#7a5a3f" stroke-width="6"/>
    <path d="M 114 92 L 190 92 L 179 152 L 125 152 Z" fill="#e76f51" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>
    <rect x="106" y="84" width="92" height="17" rx="5" fill="#e76f51" stroke="${OUT}" stroke-width="4"/>
    <path d="M 152 154 C 140 204 172 234 150 284 C 138 324 162 354 148 396" stroke="#1f7a5a" stroke-width="9" fill="none" stroke-linecap="round"/>
    <ellipse cx="136" cy="210" rx="16" ry="9" fill="#1f7a5a" stroke="${OUT}" stroke-width="3" transform="rotate(-24 136 210)"/>
    <ellipse cx="170" cy="254" rx="16" ry="9" fill="#2a9d5c" stroke="${OUT}" stroke-width="3" transform="rotate(22 170 254)"/>
    <ellipse cx="140" cy="312" rx="15" ry="8.5" fill="#1f7a5a" stroke="${OUT}" stroke-width="3" transform="rotate(-18 140 312)"/>
    <ellipse cx="162" cy="360" rx="14" ry="8" fill="#2a9d5c" stroke="${OUT}" stroke-width="3" transform="rotate(20 162 360)"/>
    <path d="M 176 154 C 186 196 176 228 190 258" stroke="#1f7a5a" stroke-width="7" fill="none" stroke-linecap="round"/>
    <ellipse cx="192" cy="234" rx="13" ry="7.5" fill="#1f7a5a" stroke="${OUT}" stroke-width="3" transform="rotate(30 192 234)"/>`;

  const deskCorner = `
    <path d="M 1540 1080 L 1540 952 C 1656 938 1800 932 1920 936 L 1920 1080 Z" fill="#6b3f24" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M 1546 956 C 1660 942 1800 936 1920 940" stroke="#8a5a34" stroke-width="6" fill="none"/>
    <rect x="1676" y="884" width="56" height="52" rx="11" fill="#4a2f1a" stroke="${OUT}" stroke-width="4"/>
    <path d="M 1734 898 q 17 6 0 20" stroke="${OUT}" stroke-width="4" fill="none"/>
    <rect x="1816" y="876" width="62" height="60" rx="9" fill="#3d2517" stroke="${OUT}" stroke-width="4"/>
    <line x1="1832" y1="876" x2="1826" y2="846" stroke="#ffd166" stroke-width="6" stroke-linecap="round"/>
    <line x1="1848" y1="876" x2="1852" y2="842" stroke="#4be0ff" stroke-width="6" stroke-linecap="round"/>
    <line x1="1862" y1="876" x2="1870" y2="850" stroke="#ff6b8a" stroke-width="6" stroke-linecap="round"/>`;

  return `${plant}${deskCorner}<g id="fg-motes">${motes}</g>`;
}

// ---------------------------------------------------------------- assembly

export function buildBedroom() {
  return {
    sky: sky(),
    wall: wall(),
    decor: decor(),
    floor: floor(),
    furniture: furniture(),
    fg: foreground(),
  };
}

/** Shared <defs> for the environment (insert once into the stage SVG). */
export const ENV_DEFS = `
  <linearGradient id="sunsetGrad" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#ff8c42"/>
    <stop offset="0.55" stop-color="#ffb25c"/>
    <stop offset="1" stop-color="#ffe3a3"/>
  </linearGradient>
  <linearGradient id="wallGrad" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#ffe6c4"/>
    <stop offset="1" stop-color="#f6cda2"/>
  </linearGradient>
  <linearGradient id="floorGrad" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#d99860"/>
    <stop offset="1" stop-color="#bd7c49"/>
  </linearGradient>
  <radialGradient id="vigGrad" cx="0.5" cy="0.5" r="0.78">
    <stop offset="0.55" stop-color="#000000" stop-opacity="0"/>
    <stop offset="1" stop-color="#1a0f26" stop-opacity="0.42"/>
  </radialGradient>`;
