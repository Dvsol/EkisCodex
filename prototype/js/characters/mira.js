// MIRA — original protagonist (v2: cinematic rendering upgrade).
//
// Chibi-inspired puppet rig: oversized head (~45% of height), simplified body,
// bold dark outlines, saturated palette. Built entirely from code so every
// scene reuses the exact same geometry (identity is locked by construction).
//
// v2 additions:
//  - cel shading: directional shadow shapes + warm rim light (window key light)
//  - richer eyes: lash line, larger catchlights, deep iris
//  - 7 expressions: + horrified, determined (more exaggerated overall)
//  - 10 poses: + sneak, shock, reach, brace, land
//  - directional cast shadow anchored at the feet
//
// Local coordinate system: origin at the feet centre, -y is up.
// Joints (data-j): lean, neck, shoulderR/L, elbowR/L, hipR/L, kneeR/L

import { OUT, limb, ell, rrect, path, starPoints } from '../engine/svg.js';

export const MIRA_COLORS = {
  outline: OUT,
  skin: '#ffd9b8',
  skinBack: '#f0b98d',
  hair: '#ff6b2e',
  hairDark: '#dd4b14',
  hairLight: '#ffab5e',
  iris: '#0fae7e',
  pupil: '#12283f',
  jacket: '#0fbfa8',
  jacketBack: '#0a9a87',
  tee: '#ffffff',
  shorts: '#2b3a86',
  shortsBack: '#212d6b',
  shoe: '#ff3b4e',
  shoeBack: '#d42233',
  sole: '#fff6ec',
  clip: '#ffd166',
  blush: '#ff8a7a',
  mouth: '#5b2338',
  tongue: '#ff6b8a',
  tear: '#7fd4ff',
  rim: '#ffe6a8', // warm rim light
  shadow: '#2b1b3d', // cel shadow tint
};

export const MIRA_META = {
  name: 'Mira',
  role: 'Protagonist',
  artHeight: 214,
  scale: 1.9,
  feetY: 880,
  expressions: ['neutral', 'happy', 'angry', 'sad', 'shocked', 'horrified', 'determined'],
  poses: ['idle', 'wave', 'point', 'cheer', 'stride', 'sneak', 'shock', 'reach', 'brace', 'land',
    'crouchLoad', 'jumpUp', 'landDeep', 'scramble', 'braceWide', 'proud', 'relief',
    'reachHandle', 'reachPull', 'crouchReach', 'holdHeavy', 'heave', 'holdUp'],
};

const C = MIRA_COLORS;
const CEL = 'opacity="0.16"'; // cel shadow opacity

// ---------------------------------------------------------------- geometry

const ATTACH = {
  front: { sR: [21, -94], sL: [-21, -94], hR: [8, -46], hL: [-8, -46], neck: [0, -102] },
  '3q': { sR: [23, -94], sL: [-19, -94], hR: [9, -46], hL: [-7, -46], neck: [0, -102] },
  side: { sR: [6, -94], sL: [-5, -94], hR: [5, -46], hL: [-4, -46], neck: [-2, -102] },
};

const ELBOW_Y = -72;
const WRIST_Y = -50;
const KNEE_Y = -26;
const ANKLE_Y = -11;

// ---------------------------------------------------------------- face

function eyeOpen(cx, s = 1, { lid = false, lash = true } = {}) {
  const rx = (9.5 * s).toFixed(1);
  const ry = (11.5 * s).toFixed(1);
  return `
    <g transform="translate(${cx} -136)">
      <ellipse rx="${rx}" ry="${ry}" fill="#ffffff" stroke="${OUT}" stroke-width="3"/>
      <circle cy="1" r="${(7 * s).toFixed(1)}" fill="${C.iris}"/>
      <circle cy="1" r="${(3.4 * s).toFixed(1)}" fill="${C.pupil}"/>
      <circle cx="${(-2.8 * s).toFixed(1)}" cy="${(-3.2 * s).toFixed(1)}" r="${(3 * s).toFixed(1)}" fill="#ffffff"/>
      <circle cx="${(2.6 * s).toFixed(1)}" cy="${(3.2 * s).toFixed(1)}" r="${(1.6 * s).toFixed(1)}" fill="#ffffff" opacity="0.9"/>
      ${lash ? `<path d="M ${-9.5 * s} ${-9} Q 0 ${-14.5} ${9.5 * s} ${-9}" fill="none" stroke="${OUT}" stroke-width="4.6" stroke-linecap="round"/>` : ''}
      ${lid ? `<path d="M ${-10.5 * s} -8 L ${10.5 * s} -8 L ${10.5 * s} -15 L ${-10.5 * s} -15 Z" fill="${C.skin}" stroke="none"/>
      <line x1="${-10.5 * s}" y1="-8" x2="${10.5 * s}" y2="-8" stroke="${OUT}" stroke-width="3.4" stroke-linecap="round"/>` : ''}
    </g>`;
}

function happyEye(cx) {
  return `<path d="M ${cx - 9} -132 Q ${cx} -144 ${cx + 9} -132" stroke="${OUT}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
}

function brow(cx, expr, side) {
  const s = side;
  const x0 = cx - 8 * s;
  const x1 = cx + 8 * s;
  const d = (y0, y1) => `M ${x0} ${y0} Q ${(x0 + x1) / 2} ${(y0 + y1) / 2 - 2} ${x1} ${y1}`;
  let dd;
  switch (expr) {
    case 'happy':
      dd = d(-156, -157);
      break;
    case 'angry':
      dd = s < 0 ? `M ${cx - 8} -157 L ${cx + 8} -147` : `M ${cx + 8} -157 L ${cx - 8} -147`;
      break;
    case 'sad':
      dd = s < 0 ? `M ${cx - 8} -148 L ${cx + 8} -158` : `M ${cx + 8} -148 L ${cx - 8} -158`;
      break;
    case 'shocked':
      dd = d(-160, -161);
      break;
    case 'horrified':
      dd = s < 0 ? `M ${cx - 9} -154 L ${cx + 9} -163` : `M ${cx + 9} -154 L ${cx - 9} -163`;
      break;
    case 'determined':
      dd = s < 0 ? `M ${cx - 8} -159 L ${cx + 8} -149` : `M ${cx + 8} -159 L ${cx - 8} -149`;
      break;
    default:
      dd = d(-151, -152);
  }
  return `<path d="${dd}" stroke="${C.hairDark}" stroke-width="4.4" fill="none" stroke-linecap="round"/>`;
}

function mouth(expr, { cx = 0 } = {}) {
  switch (expr) {
    case 'happy':
      return `
        <path d="M ${cx - 11} -122 Q ${cx} -104 ${cx + 11} -122 Q ${cx} -115 ${cx - 11} -122 Z" fill="${C.mouth}" stroke="${OUT}" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M ${cx - 5} -112 Q ${cx} -105.5 ${cx + 5} -112 Q ${cx} -114.5 ${cx - 5} -112 Z" fill="${C.tongue}" stroke="none"/>`;
    case 'angry':
      return `<path d="M ${cx - 8} -114 Q ${cx} -120 ${cx + 8} -114 Q ${cx} -117 ${cx - 8} -114 Z" fill="${C.mouth}" stroke="${OUT}" stroke-width="2.8" stroke-linejoin="round"/>`;
    case 'sad':
      return `<path d="M ${cx - 6.5} -112 Q ${cx} -118 ${cx + 6.5} -112" stroke="${OUT}" stroke-width="3.6" fill="none" stroke-linecap="round"/>`;
    case 'shocked':
      return `
        <ellipse cx="${cx}" cy="-114" rx="6.5" ry="8.5" fill="${C.mouth}" stroke="${OUT}" stroke-width="2.8"/>
        <ellipse cx="${cx}" cy="-110.5" rx="3.4" ry="3.8" fill="${C.tongue}" stroke="none"/>`;
    case 'horrified':
      return `<path d="M ${cx - 10} -113 Q ${cx - 5} -119 ${cx} -113 Q ${cx + 5} -107 ${cx + 10} -113 Q ${cx + 5} -109 ${cx} -115 Q ${cx - 5} -119 ${cx - 10} -113 Z" fill="${C.mouth}" stroke="${OUT}" stroke-width="2.8" stroke-linejoin="round"/>`;
    case 'determined':
      return `
        <path d="M ${cx - 9} -116 Q ${cx} -110 ${cx + 9} -117" fill="none" stroke="${OUT}" stroke-width="4" stroke-linecap="round"/>
        <path d="M ${cx - 6} -113.5 L ${cx + 5} -116" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>`;
    default:
      return `<path d="M ${cx - 6} -115 Q ${cx} -111 ${cx + 6} -115" stroke="${OUT}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
  }
}

function extrasFor(expr, cx) {
  // sweat / tears / marks that ride with an expression
  switch (expr) {
    case 'sad':
      return `<path d="M ${cx + 4} -123 C ${cx + 7} -118 ${cx + 7} -114 ${cx + 4} -113 C ${cx + 1} -114 ${cx + 1} -118 ${cx + 4} -123 Z" fill="${C.tear}" stroke="${OUT}" stroke-width="2"/>`;
    case 'shocked':
      return `<path d="M ${cx + 22} -152 C ${cx + 25} -146 ${cx + 25} -141 ${cx + 22} -140 C ${cx + 19} -141 ${cx + 19} -146 ${cx + 22} -152 Z" fill="${C.tear}" stroke="${OUT}" stroke-width="2.2"/>`;
    case 'horrified':
      return `
        <path d="M ${cx + 24} -156 C ${cx + 27.5} -149 ${cx + 27.5} -143 ${cx + 24} -142 C ${cx + 20.5} -143 ${cx + 20.5} -149 ${cx + 24} -156 Z" fill="${C.tear}" stroke="${OUT}" stroke-width="2.2"/>
        <path d="M ${cx + 30} -136 C ${cx + 32.5} -131 ${cx + 32.5} -126 ${cx + 30} -125 C ${cx + 27.5} -126 ${cx + 27.5} -131 ${cx + 30} -136 Z" fill="${C.tear}" stroke="${OUT}" stroke-width="2"/>`;
    default:
      return '';
  }
}

/** Eyes + brows + mouth for the front / three-quarter face. */
function faceFront3q(view, expr) {
  const sx = view === '3q' ? 7 : 0;
  const lc = -15 + sx;
  const rc = 15 + sx;
  const farScale = view === '3q' ? 0.72 : 1;
  const far = view === '3q' ? farScale : 1;
  let eyes = '';
  switch (expr) {
    case 'happy':
      eyes = happyEye(lc) + happyEye(rc);
      break;
    case 'angry':
      eyes = eyeOpen(lc, 0.95 * far, { lid: true }) + eyeOpen(rc, 0.95, { lid: true });
      break;
    case 'shocked':
      eyes = eyeOpen(lc, 1.24 * far) + eyeOpen(rc, 1.24);
      break;
    case 'horrified':
      eyes =
        `<g transform="translate(${lc} -136)"><ellipse rx="${(11.5 * far).toFixed(1)}" ry="13.5" fill="#ffffff" stroke="${OUT}" stroke-width="3.2"/><circle r="3.2" fill="${C.pupil}"/><circle cx="-2.5" cy="-3" r="2.4" fill="#ffffff"/></g>` +
        `<g transform="translate(${rc} -136)"><ellipse rx="11.5" ry="13.5" fill="#ffffff" stroke="${OUT}" stroke-width="3.2"/><circle r="3.2" fill="${C.pupil}"/><circle cx="2.5" cy="-3" r="2.4" fill="#ffffff"/></g>`;
      break;
    case 'determined':
      eyes = eyeOpen(lc, 0.92 * far, { lid: true }) + eyeOpen(rc, 0.92, { lid: true });
      break;
    default:
      eyes = eyeOpen(lc, far) + eyeOpen(rc, 1);
  }
  return `
    ${eyes}
    ${brow(lc, expr, -1)}
    ${brow(rc, expr, 1)}
    ${mouth(expr, { cx: sx })}
    ${extrasFor(expr, sx)}`;
}

/** Single-eye profile face for the side view. */
function faceSide(expr) {
  const cx = 20;
  let eye = '';
  switch (expr) {
    case 'happy':
      eye = `<path d="M ${cx - 7} -133 Q ${cx} -143 ${cx + 7} -133" stroke="${OUT}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
      break;
    case 'shocked':
    case 'horrified':
      eye = eyeOpen(cx, 1.2);
      break;
    case 'determined':
      eye = eyeOpen(cx, 0.92, { lid: true });
      break;
    default:
      eye = eyeOpen(cx, 1);
  }
  let browD;
  if (expr === 'angry' || expr === 'determined') browD = `M ${cx - 7} -157 L ${cx + 7} -148`;
  else if (expr === 'sad') browD = `M ${cx - 7} -148 L ${cx + 7} -158`;
  else if (expr === 'shocked') browD = `M ${cx - 7} -160 Q ${cx} -165 ${cx + 7} -159`;
  else if (expr === 'horrified') browD = `M ${cx - 8} -155 L ${cx + 8} -164`;
  else if (expr === 'happy') browD = `M ${cx - 7} -156 Q ${cx} -161 ${cx + 7} -156`;
  else browD = `M ${cx - 7} -151 Q ${cx} -155 ${cx + 7} -152`;

  let mouthD = null;
  if (expr === 'happy') mouthD = `M 24 -120 Q 31 -111 35 -119`;
  else if (expr === 'shocked' || expr === 'horrified') mouthD = null;
  else if (expr === 'angry' || expr === 'sad') mouthD = `M 25 -113 Q 30 -117 34 -113`;
  else if (expr === 'determined') mouthD = `M 25 -116 Q 31 -111 35 -118`;
  else mouthD = `M 25 -115 Q 30 -113 34 -116`;

  const extra =
    expr === 'sad' || expr === 'shocked' || expr === 'horrified'
      ? `<path d="M 24 -124 C 27 -119 27 -115 24 -114 C 21 -115 21 -119 24 -124 Z" fill="${C.tear}" stroke="${OUT}" stroke-width="2"/>`
      : '';
  return `
    ${eye}
    <path d="${browD}" stroke="${C.hairDark}" stroke-width="4.4" fill="none" stroke-linecap="round"/>
    ${mouthD ? `<path d="${mouthD}" stroke="${OUT}" stroke-width="3.6" fill="none" stroke-linecap="round"/>` : `<ellipse cx="30" cy="-114" rx="5" ry="6.5" fill="${C.mouth}" stroke="${OUT}" stroke-width="2.8"/>`}
    ${extra}`;
}

// ---------------------------------------------------------------- head

const HAIR_BACK_FRONT = `M -44 -140 C -46 -174 -28 -190 0 -190 C 28 -190 46 -174 44 -140 C 44 -118 42 -104 40 -96 C 34 -104 30 -116 28 -128 C 24 -120 16 -114 0 -114 C -16 -114 -24 -120 -28 -128 C -30 -116 -34 -104 -40 -96 C -42 -104 -44 -118 -44 -140 Z`;

const BANGS_FRONT = `M -37 -160 C -35 -174 -22 -182 -2 -183 C 18 -184 34 -175 37 -160 C 31 -166 25 -168 19 -166 C 11 -163 7 -158 1 -162 C -7 -167 -15 -163 -23 -165 C -29 -167 -33 -164 -37 -160 Z`;

const TUFT_L = `M -24 -174 C -40 -188 -42 -212 -22 -212 C -25 -197 -20 -185 -8 -175 Z`;
const TUFT_C = `M -8 -182 C -14 -204 2 -218 16 -206 C 5 -202 -2 -194 -4 -180 Z`;
const TUFT_R = `M 6 -180 C 22 -200 48 -204 58 -186 C 45 -189 32 -183 22 -172 C 18 -177 12 -179 6 -180 Z`;

// warm hair sheen (window light from the right)
const HAIR_SHEEN = `M 20 -180 C 34 -175 44 -164 45 -150 C 40 -158 32 -166 20 -170 Z`;

function headOutline(view) {
  if (view === 'side') {
    return `M -34 -140 C -36 -172 -20 -188 2 -187 C 20 -186 33 -175 36 -160 C 37 -152 37 -147 37 -143 C 40 -140 43 -134 44 -130 C 45 -128 44 -127 42 -126 C 39 -125 37 -124 36 -122 C 37 -119 38 -117 37 -115 C 39 -111 39 -106 35 -102 C 30 -97 18 -94 4 -95 C -12 -97 -26 -106 -32 -122 C -35 -130 -35 -136 -34 -140 Z`;
  }
  return `M -36 -142 C -36 -166 -22 -177 0 -177 C 22 -177 36 -166 36 -142 C 36 -118 22 -102 0 -102 C -22 -102 -36 -118 -36 -142 Z`;
}

function hairFrontSVG(view) {
  if (view === 'side') {
    const back = `M -36 -130 C -40 -168 -22 -190 4 -188 C 22 -186 34 -176 36 -162 L 28 -158 C 24 -168 14 -174 4 -173 C -8 -171 -16 -160 -18 -148 C -20 -136 -22 -122 -26 -112 C -32 -106 -38 -118 -38 -128 Z`;
    const bangs = `M -14 -176 C 0 -184 18 -182 30 -170 C 34 -164 35 -158 35 -154 L 27 -155 C 22 -162 14 -166 6 -165 C -2 -164 -8 -158 -12 -150 C -14 -158 -16 -168 -14 -176 Z`;
    return `
      ${path(back, C.hairDark, 3.5)}
      ${path(bangs, C.hair, 3.5)}
      ${path(`M -10 -184 C -18 -200 -12 -214 4 -206 C 0 -198 -2 -190 -4 -182 Z`, C.hair, 3.5)}
      ${path(`M 8 -184 C 24 -194 38 -190 44 -178 C 34 -180 24 -176 16 -170 Z`, C.hair, 3.5)}
      ${path(`M 18 -176 C 30 -172 38 -164 40 -154 C 35 -160 28 -166 18 -168 Z`, C.hairLight, 0, 'none', 'opacity="0.65"')}
      <polygon points="${starPoints(2, -167, 8.5, 4)}" fill="${C.clip}" stroke="${OUT}" stroke-width="2.2"/>`;
  }
  const sx = view === '3q' ? 6 : 0;
  const lock =
    view === '3q'
      ? path(`M -33 -157 C -43 -138 -43 -116 -34 -102 C -30 -117 -33 -140 -26 -155 Z`, C.hair, 3.5)
      : '';
  return `
    ${path(BANGS_FRONT, C.hair, 3.5)}
    ${path(TUFT_L, C.hair, 3.5)}
    ${path(TUFT_C, C.hair, 3.5)}
    ${path(TUFT_R, C.hair, 3.5)}
    ${path(HAIR_SHEEN, C.hairLight, 0, 'none', 'opacity="0.75"')}
    ${lock}
    <polygon points="${starPoints(-27 + sx, -162, 9, 4.2)}" fill="${C.clip}" stroke="${OUT}" stroke-width="2.2"/>`;
}

function earsSVG(view) {
  if (view === 'side') return ell(-6, -132, 6.5, 8, C.skin, 3);
  if (view === '3q') return ell(36, -136, 6.5, 6.5, C.skin, 3);
  return ell(-36, -136, 6.5, 6.5, C.skin, 3) + ell(36, -136, 6.5, 6.5, C.skin, 3);
}

function blinkSVG(view) {
  if (view === 'side') {
    return `<g data-blink opacity="0"><rect x="12" y="-149" width="17" height="26" rx="8" fill="${C.skin}" stroke="none"/></g>`;
  }
  const sx = view === '3q' ? 7 : 0;
  return `<g data-blink opacity="0">
    <rect x="${-25 + sx}" y="-149" width="21" height="28" rx="9" fill="${C.skin}" stroke="none"/>
    <rect x="${4 + sx}" y="-149" width="21" height="28" rx="9" fill="${C.skin}" stroke="none"/>
  </g>`;
}

/** Full head group (with neck pivot) for a given view + active expression. */
function headSVG(view, activeExpr) {
  const exprs = MIRA_META.expressions;
  const groups = exprs
    .map((e) => {
      const body = view === 'side' ? faceSide(e) : faceFront3q(view, e);
      const hidden = e === activeExpr ? '' : ' style="display:none"';
      return `<g data-expr="${e}"${hidden}>${body}</g>`;
    })
    .join('');

  const blush =
    view === 'side'
      ? ell(12, -124, 6, 4, C.blush, 0, 'none')
      : ell(-25 + (view === '3q' ? 7 : 0), -125, 7, 4.5, C.blush, 0, 'none') +
        ell(26 + (view === '3q' ? 7 : 0), -125, 7, 4.5, C.blush, 0, 'none');
  const nose =
    view === 'side' ? '' : `<path d="M ${view === '3q' ? 7 : 0} -126 q 3.5 2.5 0.5 4" stroke="${OUT}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;

  const hairBack =
    view === 'side'
      ? path(`M -36 -134 C -42 -170 -24 -192 4 -190 C 24 -188 37 -176 38 -160 C 34 -168 26 -174 16 -176 C 4 -178 -8 -172 -14 -160 C -20 -148 -22 -130 -26 -116 C -32 -108 -38 -120 -38 -130 Z`, C.hairDark, 3.5)
      : path(HAIR_BACK_FRONT, C.hairDark, 3.5);

  // cool cel shadow on the far (left) side of the face
  const faceShadow =
    view === 'side'
      ? ''
      : `<path d="M -36 -150 C -34 -168 -20 -177 0 -177 C -8 -170 -14 -160 -15 -140 C -16 -122 -12 -110 -2 -103 C -14 -104 -24 -110 -30 -122 C -35 -132 -37 -142 -36 -150 Z" fill="${C.shadow}" opacity="0.10"/>`;

  // warm rim light along the right edge (key light from the window)
  const rim =
    view === 'side'
      ? `<path d="M 36 -160 C 38 -150 38 -140 37 -134 C 41 -132 43 -129 43 -126 C 44 -122 42 -118 40 -114" fill="none" stroke="${C.rim}" stroke-width="4" stroke-linecap="round" opacity="0.85"/>`
      : `<path d="M 30 -162 C 36 -152 37 -140 36 -130 C 36 -120 33 -110 28 -104" fill="none" stroke="${C.rim}" stroke-width="4.2" stroke-linecap="round" opacity="0.85"/>`;

  return `
  <g data-j="neck" data-pivot="${ATTACH[view].neck.join(',')}">
    ${hairBack}
    ${path(headOutline(view), C.skin, 3.5)}
    ${faceShadow}
    ${earsSVG(view)}
    ${blush}
    ${nose}
    ${groups}
    ${blinkSVG(view)}
    ${hairFrontSVG(view)}
    ${rim}
  </g>`;
}

// ---------------------------------------------------------------- body

function armSVG(side, view, back) {
  const a = ATTACH[view];
  const [sx, sy] = side === 'R' ? a.sR : a.sL;
  const ex = sx;
  const jS = side === 'R' ? 'shoulderR' : 'shoulderL';
  const jE = side === 'R' ? 'elbowR' : 'elbowL';
  const skin = back ? C.skinBack : C.skin;
  const jack = back ? C.jacketBack : C.jacket;
  return `
  <g data-j="${jS}" data-pivot="${sx},${sy}">
    ${limb(sx, sy, ex, ELBOW_Y, jack, 13)}
    ${!back ? `<path d="M ${sx + 5} ${sy - 3} L ${sx + 5} ${ELBOW_Y + 4}" stroke="${C.rim}" stroke-width="2.6" stroke-linecap="round" fill="none" opacity="0.65"/>` : ''}
    <g data-j="${jE}" data-pivot="${ex},${ELBOW_Y}">
      ${limb(ex, ELBOW_Y, sx, WRIST_Y, skin, 10)}
      ${ell(sx, WRIST_Y + 2, 7.5, 7.5, skin, 3)}
    </g>
  </g>`;
}

function shoeSVG(ax, mirror, back) {
  const red = back ? C.shoeBack : C.shoe;
  const body = `
    <path d="M -8 -13 L 4 -13 C 10 -13 14 -10 15 -6 C 15.5 -3.5 14 -1 10 -0.5 L -6 0 C -10.5 0 -13 -3 -13 -7 C -13 -11 -11 -13 -8 -13 Z" fill="${red}" stroke="${OUT}" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M -13 -5.5 C -13.5 -2 -10.5 -0.3 -6 0.1 L 10 -0.4 C 14 -0.9 15.6 -3.4 15.1 -6 L 13.6 -6 C 13.9 -4 12.6 -2.7 9.4 -2.3 L -6.4 -1.8 C -9.4 -2.1 -11.3 -3.6 -11.4 -6 Z" fill="${C.sole}" stroke="none"/>
    <path d="M 4 -12 C 10 -12 13.4 -9.6 14.4 -6.6" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" opacity="0.75"/>
    <line x1="-1" y1="-11" x2="3" y2="-7" stroke="#fff6ec" stroke-width="2.4" stroke-linecap="round"/>
    <line x1="4" y1="-12" x2="8" y2="-8" stroke="#fff6ec" stroke-width="2.4" stroke-linecap="round"/>`;
  return mirror ? `<g transform="translate(${2 * ax} 0) scale(-1 1)">${body}</g>` : body;
}

function legSVG(side, view, back) {
  const a = ATTACH[view];
  const [hx] = side === 'R' ? a.hR : a.hL;
  const jH = side === 'R' ? 'hipR' : 'hipL';
  const jK = side === 'R' ? 'kneeR' : 'kneeL';
  const skin = back ? C.skinBack : C.skin;
  const mirror = side === 'L' && view !== 'side';
  return `
  <g data-j="${jH}" data-pivot="${hx},-46">
    ${limb(hx, -46, hx, KNEE_Y, skin, 11.5)}
    <g data-j="${jK}" data-pivot="${hx},${KNEE_Y}">
      ${limb(hx, KNEE_Y, hx, ANKLE_Y, skin, 10)}
      <g>${shoeSVG(hx, mirror, back)}</g>
    </g>
  </g>`;
}

function torsoSVG(view) {
  const jack = C.jacket;
  if (view === 'side') {
    return `
      ${rrect(-6, -108, 12, 12, 4, C.skin, 3)}
      ${path(`M -13 -97 C -16 -84 -15 -68 -13 -57 L 13 -57 C 15 -68 17 -84 15 -97 C 8 -103 -6 -103 -13 -97 Z`, jack, 3.5)}
      <path d="M -13 -95 C -16 -84 -15 -68 -13 -58 L -5 -58 C -7 -70 -8 -84 -7 -97 Z" fill="${C.shadow}" ${CEL}/>
      <path d="M 12 -96 C 15 -85 14 -70 12 -59" fill="none" stroke="${C.rim}" stroke-width="3" stroke-linecap="round" opacity="0.7"/>
      <line x1="6" y1="-99" x2="5" y2="-58" stroke="${OUT}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M -14 -60 L 13 -60 L 12 -44 L 2 -44 L 0 -51 L -2 -44 L -12 -44 Z" fill="${C.shorts}" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>
      <line x1="-13" y1="-56" x2="13" y2="-56" stroke="${OUT}" stroke-width="2.4"/>`;
  }
  const sx = view === '3q' ? 6 : 0;
  return `
    ${rrect(-6, -108, 12, 12, 4, C.skin, 3)}
    ${path(`M -22 -97 C -25 -84 -21 -68 -19 -57 L 19 -57 C 21 -68 25 -84 22 -97 C 13 -104 -13 -104 -22 -97 Z`, jack, 3.5)}
    <path d="M -22 -95 C -25 -84 -21 -68 -19 -58 L -7 -58 C -9 -72 -11 -86 -10 -101 L -13 -102 C -17 -99 -21 -97 -22 -95 Z" fill="${C.shadow}" ${CEL}/>
    <path d="M 20 -96 C 23 -85 20 -70 18 -58" fill="none" stroke="${C.rim}" stroke-width="3.2" stroke-linecap="round" opacity="0.75"/>
    <path d="M ${-7 + sx} -100 L ${7 + sx} -100 L ${sx} -82 Z" fill="${C.tee}" stroke="${OUT}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M ${-7 + sx} -100 C ${-6 + sx} -85 ${-5 + sx} -70 ${-4 + sx} -57" stroke="${OUT}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M ${7 + sx} -100 C ${6 + sx} -85 ${5 + sx} -70 ${4 + sx} -57" stroke="${OUT}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M -15 -76 L -6 -76 L -7 -67 L -14 -67 Z" fill="${C.jacketBack}" stroke="${OUT}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M -19 -60 L 19 -60 L 18 -44 L 5 -44 L 0 -51 L -5 -44 L -18 -44 Z" fill="${C.shorts}" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M -19 -59 L -7 -59 L -7 -45 L -18 -45 Z" fill="${C.shadow}" ${CEL}/>
    <line x1="-19" y1="-56" x2="19" y2="-56" stroke="${OUT}" stroke-width="2.4"/>`;
}

// ---------------------------------------------------------------- assembly

/** Directional cast shadow (light comes from the window, right side). */
function castShadowSVG() {
  return `
    <ellipse cx="-16" cy="3" rx="58" ry="12.5" fill="${C.shadow}" opacity="0.28"/>
    <ellipse cx="-6" cy="2" rx="34" ry="8" fill="${C.shadow}" opacity="0.3"/>`;
}

/** Build the full Mira puppet as an SVG markup string. */
export function buildMira({ view = 'front', expression = 'neutral', shadow = true } = {}) {
  return `<g class="mira" data-char="mira" data-view="${view}">
    ${shadow ? castShadowSVG() : ''}
    <g data-j="lean" data-pivot="0,0">
      ${legSVG('L', view, true)}
      ${armSVG('L', view, true)}
      ${legSVG('R', view, false)}
      ${torsoSVG(view)}
      ${armSVG('R', view, false)}
      ${headSVG(view, expression)}
    </g>
  </g>`;
}

/** Head-only build for expression sheets. */
export function buildMiraHead({ view = 'front', expression = 'neutral' } = {}) {
  return `<g class="mira-head">${headSVG(view, expression)}</g>`;
}

// ---------------------------------------------------------------- poses

/** Named body poses — ten, including v2 reaction set. */
export const POSES = {
  idle: {
    shoulderR: -7, elbowR: -4, shoulderL: 7, elbowL: 4,
    hipR: -2, kneeR: 0, hipL: 2, kneeL: 0, neck: 0, lean: 0,
  },
  wave: {
    shoulderR: -95, elbowR: -55, shoulderL: 8, elbowL: 5,
    hipR: -3, kneeR: 2, hipL: 3, kneeL: 0, neck: 5, lean: -1,
  },
  point: {
    shoulderR: -76, elbowR: -8, shoulderL: 6, elbowL: 12,
    hipR: -5, kneeR: 5, hipL: 4, kneeL: 0, neck: -3, lean: 2,
  },
  cheer: {
    shoulderR: -105, elbowR: -50, shoulderL: 105, elbowL: 50,
    hipR: -7, kneeR: -12, hipL: 7, kneeL: 12, neck: -5, lean: 0,
  },
  stride: {
    shoulderR: 14, elbowR: -10, shoulderL: -14, elbowL: 8,
    hipR: -16, kneeR: -14, hipL: 12, kneeL: 6, neck: 0, lean: 1.5,
  },
  sneak: {
    // crouched creep — knees bent, arms curled, leaning into the step
    shoulderR: -34, elbowR: -52, shoulderL: 30, elbowL: 50,
    hipR: -12, kneeR: -26, hipL: 10, kneeL: 22,
    neck: 4, lean: 8, neckSY: 0.97,
  },
  shock: {
    // blown back — arms splayed, legs braced wide, head stretched
    shoulderR: -118, elbowR: -42, shoulderL: 118, elbowL: 42,
    hipR: -23.6, kneeR: -27, hipL: 8.7, kneeL: 17,
    neck: -8, lean: 0.5, neckSX: 1.1, neckSY: 1.12,
  },
  reach: {
    shoulderR: -92, elbowR: -16, shoulderL: 14, elbowL: 22,
    hipR: -6, kneeR: 6, hipL: 5, kneeL: 0, neck: -5, lean: -3,
  },
  brace: {
    // hands up in front, knees loaded
    shoulderR: -56, elbowR: -74, shoulderL: 52, elbowL: 70,
    hipR: -24.5, kneeR: -33.2, hipL: 6.4, kneeL: 18.4,
    neck: 3, lean: 1.5,
  },
  land: {
    // deep landing crouch — compressed
    shoulderR: -72, elbowR: -44, shoulderL: 68, elbowL: 42,
    hipR: -24.6, kneeR: -40.1, hipL: 10.2, kneeL: 26.1,
    neck: 6, lean: -1.5, neckSY: 0.93,
  },
  crouchLoad: {
    // anticipation: knees loaded, arms swung back, eyes on the target
    shoulderR: 26, elbowR: -34, shoulderL: -26, elbowL: 34,
    hipR: -29.3, kneeR: -38.9, hipL: 6.4, kneeL: 20.1,
    neck: -6, lean: 4.5, neckSY: 0.95,
  },
  jumpUp: {
    // airborne: arms throwing up, legs trailing, body stretched
    shoulderR: -96, elbowR: -34, shoulderL: 96, elbowL: 34,
    hipR: -12, kneeR: -30, hipL: 10, kneeL: 26,
    liftR: 10, liftL: 6,
    neck: -4, lean: 10, neckSY: 1.05,
  },
  landDeep: {
    // absorbing a hard landing — knees deep, arms forward for balance
    shoulderR: -58, elbowR: -52, shoulderL: 54, elbowL: 50,
    hipR: -26.6, kneeR: -41.2, hipL: 12.2, kneeL: 24.2,
    neck: 4, lean: 0.5, neckSY: 0.9,
  },
  scramble: {
    // mid-stumble: legs scrambling, arms flailing out
    shoulderR: -70, elbowR: -30, shoulderL: 74, elbowL: 26,
    hipR: -13.2, kneeR: -22, liftR: 8,
    hipL: 10.9, kneeL: 5.6,
    neck: -2, lean: 2.5,
  },
  braceWide: {
    // caught the balance: feet wide, arms spread
    shoulderR: -98, elbowR: -16, shoulderL: 98, elbowL: 16,
    hipR: -12, kneeR: -6, hipL: 12, kneeL: 6,
    neck: 0, lean: -6,
  },
  proud: {
    // hands on hips, chest out — emotional beat
    shoulderR: -30, elbowR: -76, shoulderL: 30, elbowL: 76,
    hipR: -3, kneeR: 0, hipL: 3, kneeL: 0,
    neck: -4, lean: -2,
  },
  relief: {
    // hand on chest, exhaling after a scare
    shoulderR: -44, elbowR: -110, shoulderL: 6, elbowL: 10,
    hipR: -2, kneeR: 0, hipL: 3, kneeL: 0,
    neck: -6, lean: -4,
  },
  reachHandle: {
    // right arm up to a door handle, leaning toward it
    shoulderR: -133, elbowR: -2, shoulderL: 8, elbowL: 6,
    hipR: -4, kneeR: 2, hipL: 4, kneeL: 0,
    neck: -3, lean: 4,
  },
  reachPull: {
    // arm on the lever, pulling the door back toward her
    shoulderR: -126, elbowR: -8, shoulderL: 8, elbowL: 6,
    hipR: -4, kneeR: 3, hipL: 4, kneeL: 0,
    neck: -2, lean: -4,
  },
  crouchReach: {
    // bending down over something heavy — arms hanging to grip it
    shoulderR: -20, elbowR: -18, shoulderL: 18, elbowL: 16,
    hipR: -30.5, kneeR: -37.8, hipL: 5.2, kneeL: 18,
    neck: 8, lean: 6.5, neckSY: 0.96,
  },
  holdUp: {
    // one arm raised, holding the caught robot up at eye level
    shoulderR: -142, elbowR: -14, shoulderL: 12, elbowL: 30,
    hipR: -5, kneeR: 6, hipL: 4, kneeL: 0,
    neck: -8, lean: -4, neckSY: 0.98,
  },
  holdHeavy: {
    // crate at the waist: forearms up under the load, leaning back
    shoulderR: -14, elbowR: -92, shoulderL: 14, elbowL: 92,
    hipR: -10, kneeR: -18, hipL: 8, kneeL: 14,
    neck: -4, lean: -10,
  },
  heave: {
    // pulling the weight up — elbows high, torso counter-leaning
    shoulderR: -46, elbowR: -96, shoulderL: 46, elbowL: 96,
    hipR: -14, kneeR: -24, hipL: 12, kneeL: 20,
    neck: -6, lean: -18, neckSY: 1.03,
  },
};

/**
 * Procedural walk cycle — front-view "jaunty strut" with hip swing,
 * foot lift, knee follow and a body bob.
 */
export function walkPose(t, freq = 2.6) {
  const p = t * 2 * Math.PI * freq;
  const sR = Math.sin(p);
  const sL = Math.sin(p + Math.PI);
  return {
    shoulderR: -7 + 13 * sL,
    elbowR: -8,
    shoulderL: 7 + 13 * sR,
    elbowL: 8,
    hipR: 18 * sR,
    kneeR: 16 * Math.max(0, sR),
    hipL: 18 * sL,
    kneeL: 16 * Math.max(0, sL),
    liftR: 8 * Math.max(0, sR),
    liftL: 8 * Math.max(0, sL),
    neck: 2 * Math.sin(2 * p),
    lean: 2.5,
  };
}

/** Cautious sneak cycle — smaller steps, extra bob, arms wobbling. */
export function sneakPose(t, freq = 1.7) {
  const p = t * 2 * Math.PI * freq;
  const sR = Math.sin(p);
  const sL = Math.sin(p + Math.PI);
  return {
    shoulderR: -34 + 7 * Math.sin(p * 2),
    elbowR: -52,
    shoulderL: 30 - 7 * Math.sin(p * 2),
    elbowL: 50,
    hipR: 11 * sR,
    kneeR: -24 - 8 * Math.max(0, sR),
    hipL: 11 * sL,
    kneeL: -22 - 8 * Math.max(0, sL),
    liftR: 6 * Math.max(0, sR),
    liftL: 6 * Math.max(0, sL),
    neck: 3 * Math.sin(p),
    lean: 8,
    neckSY: 0.97,
  };
}

/** Breathing idle overlay (subtle). */
export function idleBreath(t) {
  return {
    shoulderR: -7 + 1.4 * Math.sin(t * 2.9),
    shoulderL: 7 - 1.4 * Math.sin(t * 2.9),
    neck: 1.2 * Math.sin(t * 1.7),
    lean: 0.6 * Math.sin(t * 1.3),
  };
}

/** Panicked flail — used during reactions (arms alternate wildly). */
export function flailPose(t, amp = 1) {
  const a = Math.sin(t * 21);
  const b = Math.sin(t * 17 + 1.3);
  return {
    shoulderR: -110 + 26 * a * amp,
    elbowR: -40 + 20 * b * amp,
    shoulderL: 110 - 26 * b * amp,
    elbowL: 40 - 20 * a * amp,
    neck: -4 + 4 * a * amp,
  };
}
