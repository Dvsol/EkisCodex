// MIRA — original protagonist.
//
// Chibi-inspired puppet rig: oversized head (~45% of height), simplified body,
// bold dark outlines, saturated palette. Built entirely from code so every
// scene reuses the exact same geometry (identity is locked by construction).
//
// Local coordinate system: origin at the feet centre, -y is up.
// Total art height (feet -> tallest hair tuft): 214 units.
//
// Joints (data-j): lean, neck, shoulderR/L, elbowR/L, hipR/L, kneeR/L
// Expressions (data-expr): neutral, happy, angry, sad, shocked

import { OUT, limb, ell, rrect, path, starPoints } from '../engine/svg.js';

export const MIRA_COLORS = {
  outline: OUT,
  skin: '#ffd9b8',
  skinBack: '#f0bd93',
  hair: '#ff7a4d',
  hairDark: '#e85c2f',
  hairLight: '#ffa06f',
  iris: '#1fb98f',
  pupil: '#17324a',
  jacket: '#17b3a3',
  jacketBack: '#129184',
  tee: '#ffffff',
  shorts: '#2f3e73',
  shortsBack: '#26325c',
  shoe: '#e63946',
  shoeBack: '#c22735',
  sole: '#fff6ec',
  clip: '#ffd166',
  blush: '#ff9d8a',
  mouth: '#5b2338',
  tongue: '#ff6b8a',
  tear: '#7fd4ff',
};

export const MIRA_META = {
  name: 'Mira',
  role: 'Protagonist',
  artHeight: 214,
  scale: 1.9, // world units per local unit -> ~407 px tall on the 1080 stage
  feetY: 880,
  expressions: ['neutral', 'happy', 'angry', 'sad', 'shocked'],
  poses: ['idle', 'wave', 'point', 'cheer', 'stride'],
};

const C = MIRA_COLORS;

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

function eyeOpen(cx, s = 1, { lid = false } = {}) {
  return `
    <g transform="translate(${cx} -136)">
      <ellipse rx="${(9.5 * s).toFixed(1)}" ry="${(11.5 * s).toFixed(1)}" fill="#ffffff" stroke="${OUT}" stroke-width="3"/>
      <circle cy="1" r="${(7 * s).toFixed(1)}" fill="${C.iris}"/>
      <circle cy="1" r="${(3.4 * s).toFixed(1)}" fill="${C.pupil}"/>
      <circle cx="${(-2.6 * s).toFixed(1)}" cy="${(-3 * s).toFixed(1)}" r="${(2.6 * s).toFixed(1)}" fill="#ffffff"/>
      <circle cx="${(2.4 * s).toFixed(1)}" cy="${(3 * s).toFixed(1)}" r="${(1.4 * s).toFixed(1)}" fill="#ffffff" opacity="0.85"/>
      ${lid ? `<path d="M ${-10.5 * s} ${-8} L ${10.5 * s} ${-8} L ${10.5 * s} ${-15} L ${-10.5 * s} ${-15} Z" fill="${C.skin}" stroke="none"/>
      <line x1="${-10.5 * s}" y1="-8" x2="${10.5 * s}" y2="-8" stroke="${OUT}" stroke-width="3.4" stroke-linecap="round"/>` : ''}
    </g>`;
}

function happyEye(cx) {
  return `<path d="M ${cx - 8.5} -133 Q ${cx} -143 ${cx + 8.5} -133" stroke="${OUT}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
}

function brow(cx, expr, side) {
  // side: -1 = left brow (screen left), +1 = right brow
  const s = side;
  const x0 = cx - 8 * s;
  const x1 = cx + 8 * s;
  const d = (y0, y1) => `M ${x0} ${y0} Q ${(x0 + x1) / 2} ${(y0 + y1) / 2 - 2} ${x1} ${y1}`;
  let dd;
  switch (expr) {
    case 'happy':
      dd = d(-155, -156);
      break;
    case 'angry':
      dd = `M ${x0} ${s < 0 ? -156 : -156} L ${x1} ${s < 0 ? -148 : -148}`;
      break;
    case 'sad':
      dd = `M ${x0} ${s < 0 ? -149 : -149} L ${x1} ${s < 0 ? -157 : -157}`;
      break;
    case 'shocked':
      dd = d(-158, -159);
      break;
    default:
      dd = d(-151, -152);
  }
  // For angry/sad the straight-line ends must mirror properly:
  if (expr === 'angry') dd = s < 0 ? `M ${cx - 8} -156 L ${cx + 8} -148` : `M ${cx + 8} -156 L ${cx - 8} -148`;
  if (expr === 'sad') dd = s < 0 ? `M ${cx - 8} -149 L ${cx + 8} -157` : `M ${cx + 8} -149 L ${cx - 8} -157`;
  return `<path d="${dd}" stroke="${C.hairDark}" stroke-width="4.2" fill="none" stroke-linecap="round"/>`;
}

function mouth(expr, { cx = 0 } = {}) {
  switch (expr) {
    case 'happy':
      return `
        <path d="M ${cx - 10} -121 Q ${cx} -106 ${cx + 10} -121 Q ${cx} -115 ${cx - 10} -121 Z" fill="${C.mouth}" stroke="${OUT}" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M ${cx - 4.5} -112 Q ${cx} -107 ${cx + 4.5} -112 Q ${cx} -114 ${cx - 4.5} -112 Z" fill="${C.tongue}" stroke="none"/>`;
    case 'angry':
      return `<path d="M ${cx - 7} -114 Q ${cx} -119 ${cx + 7} -114 Q ${cx} -116.5 ${cx - 7} -114 Z" fill="${C.mouth}" stroke="${OUT}" stroke-width="2.6" stroke-linejoin="round"/>`;
    case 'sad':
      return `<path d="M ${cx - 6} -113 Q ${cx} -117 ${cx + 6} -113" stroke="${OUT}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
    case 'shocked':
      return `<ellipse cx="${cx}" cy="-115" rx="5.5" ry="7" fill="${C.mouth}" stroke="${OUT}" stroke-width="2.6"/>`;
    default:
      return `<path d="M ${cx - 6} -115 Q ${cx} -111 ${cx + 6} -115" stroke="${OUT}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
  }
}

/** Eyes + brows + mouth for the front / three-quarter face. */
function faceFront3q(view, expr) {
  const sx = view === '3q' ? 7 : 0;
  const lc = -15 + sx;
  const rc = 15 + sx;
  const farScale = view === '3q' ? 0.72 : 1;
  let eyes = '';
  let extra = '';
  switch (expr) {
    case 'happy':
      eyes = happyEye(lc) + happyEye(rc);
      break;
    case 'angry':
      eyes = eyeOpen(lc, 0.95 * (view === '3q' ? farScale : 1), { lid: true }) + eyeOpen(rc, 0.95, { lid: true });
      break;
    case 'sad':
      eyes = eyeOpen(lc, view === '3q' ? farScale : 1) + eyeOpen(rc, 1);
      extra = `<path d="M ${rc + 3} -123 C ${rc + 6} -118 ${rc + 6} -114 ${rc + 3} -113 C ${rc} -114 ${rc} -118 ${rc + 3} -123 Z" fill="${C.tear}" stroke="${OUT}" stroke-width="2"/>`;
      break;
    case 'shocked':
      eyes = eyeOpen(lc, 1.18 * (view === '3q' ? farScale : 1)) + eyeOpen(rc, 1.18);
      break;
    default:
      eyes = eyeOpen(lc, view === '3q' ? farScale : 1) + eyeOpen(rc, 1);
  }
  return `
    ${eyes}
    ${brow(lc, expr, -1)}
    ${brow(rc, expr, 1)}
    ${mouth(expr, { cx: sx })}
    ${extra}`;
}

/** Single-eye profile face for the side view. */
function faceSide(expr) {
  const cx = 20;
  let eye = '';
  let extra = '';
  switch (expr) {
    case 'happy':
      eye = `<path d="M ${cx - 7} -133 Q ${cx} -142 ${cx + 7} -133" stroke="${OUT}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
      break;
    case 'shocked':
      eye = eyeOpen(cx, 1.15);
      break;
    default:
      eye = eyeOpen(cx, 1);
  }
  let browD;
  if (expr === 'angry') browD = `M ${cx - 7} -156 L ${cx + 7} -149`;
  else if (expr === 'sad') browD = `M ${cx - 7} -149 L ${cx + 7} -157`;
  else if (expr === 'shocked') browD = `M ${cx - 7} -158 Q ${cx} -163 ${cx + 7} -157`;
  else if (expr === 'happy') browD = `M ${cx - 7} -155 Q ${cx} -160 ${cx + 7} -155`;
  else browD = `M ${cx - 7} -151 Q ${cx} -155 ${cx + 7} -152`;

  let mouthD;
  if (expr === 'happy') mouthD = `M 24 -120 Q 31 -112 35 -119`;
  else if (expr === 'shocked') mouthD = null;
  else if (expr === 'angry' || expr === 'sad') mouthD = `M 25 -113 Q 30 -117 34 -113`;
  else mouthD = `M 25 -115 Q 30 -113 34 -116`;

  if (expr === 'sad') {
    extra = `<path d="M 23 -123 C 26 -118 26 -114 23 -113 C 20 -114 20 -118 23 -123 Z" fill="${C.tear}" stroke="${OUT}" stroke-width="2"/>`;
  }
  return `
    ${eye}
    <path d="${browD}" stroke="${C.hairDark}" stroke-width="4.2" fill="none" stroke-linecap="round"/>
    ${mouthD ? `<path d="${mouthD}" stroke="${OUT}" stroke-width="3.4" fill="none" stroke-linecap="round"/>` : `<ellipse cx="30" cy="-115" rx="4.5" ry="6" fill="${C.mouth}" stroke="${OUT}" stroke-width="2.6"/>`}
    ${extra}`;
}

// ---------------------------------------------------------------- head

const HAIR_BACK_FRONT = `M -44 -140 C -46 -174 -28 -190 0 -190 C 28 -190 46 -174 44 -140 C 44 -118 42 -104 40 -96 C 34 -104 30 -116 28 -128 C 24 -120 16 -114 0 -114 C -16 -114 -24 -120 -28 -128 C -30 -116 -34 -104 -40 -96 C -42 -104 -44 -118 -44 -140 Z`;

// Bangs sit high enough that the brow line (y ≈ -151..-157) always shows.
const BANGS_FRONT = `M -37 -160 C -35 -174 -22 -182 -2 -183 C 18 -184 34 -175 37 -160 C 31 -166 25 -168 19 -166 C 11 -163 7 -158 1 -162 C -7 -167 -15 -163 -23 -165 C -29 -167 -33 -164 -37 -160 Z`;

// Chunky, readable tufts (strong silhouette — no thin spikes).
const TUFT_L = `M -24 -174 C -40 -188 -42 -212 -22 -212 C -25 -197 -20 -185 -8 -175 Z`;
const TUFT_C = `M -8 -182 C -14 -204 2 -218 16 -206 C 5 -202 -2 -194 -4 -180 Z`;
const TUFT_R = `M 6 -180 C 22 -200 48 -204 58 -186 C 45 -189 32 -183 22 -172 C 18 -177 12 -179 6 -180 Z`;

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
      ${path(back, C.hair, 3.5)}
      ${path(bangs, C.hair, 3.5)}
      ${path(`M -10 -184 C -18 -200 -12 -214 4 -206 C 0 -198 -2 -190 -4 -182 Z`, C.hair, 3.5)}
      ${path(`M 8 -184 C 24 -194 38 -190 44 -178 C 34 -180 24 -176 16 -170 Z`, C.hair, 3.5)}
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
    <rect x="${-25 + sx}" y="-148" width="21" height="27" rx="9" fill="${C.skin}" stroke="none"/>
    <rect x="${4 + sx}" y="-148" width="21" height="27" rx="9" fill="${C.skin}" stroke="none"/>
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

  return `
  <g data-j="neck" data-pivot="${ATTACH[view].neck.join(',')}">
    ${hairBack}
    ${path(headOutline(view), C.skin, 3.5)}
    ${earsSVG(view)}
    ${blush}
    ${nose}
    ${groups}
    ${blinkSVG(view)}
    ${hairFrontSVG(view)}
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
  const jacket = view === 'side' ? C.jacket : C.jacket;
  const jack = view === 'side' ? jacket : jacket;
  const shortsFill = view === 'side' ? C.shorts : C.shorts;
  if (view === 'side') {
    return `
      ${rrect(-6, -108, 12, 12, 4, C.skin, 3)}
      ${path(`M -13 -97 C -16 -84 -15 -68 -13 -57 L 13 -57 C 15 -68 17 -84 15 -97 C 8 -103 -6 -103 -13 -97 Z`, jack, 3.5)}
      <line x1="6" y1="-99" x2="5" y2="-58" stroke="${OUT}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M -14 -60 L 13 -60 L 12 -44 L 2 -44 L 0 -51 L -2 -44 L -12 -44 Z" fill="${shortsFill}" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>
      <line x1="-13" y1="-56" x2="13" y2="-56" stroke="${OUT}" stroke-width="2.4"/>`;
  }
  const sx = view === '3q' ? 6 : 0;
  return `
    ${rrect(-6, -108, 12, 12, 4, C.skin, 3)}
    ${path(`M -22 -97 C -25 -84 -21 -68 -19 -57 L 19 -57 C 21 -68 25 -84 22 -97 C 13 -104 -13 -104 -22 -97 Z`, jack, 3.5)}
    <path d="M ${-7 + sx} -100 L ${7 + sx} -100 L ${sx} -82 Z" fill="${C.tee}" stroke="${OUT}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M ${-7 + sx} -100 C ${-6 + sx} -85 ${-5 + sx} -70 ${-4 + sx} -57" stroke="${OUT}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M ${7 + sx} -100 C ${6 + sx} -85 ${5 + sx} -70 ${4 + sx} -57" stroke="${OUT}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M -15 -76 L -6 -76 L -7 -67 L -14 -67 Z" fill="${C.jacketBack}" stroke="${OUT}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M -19 -60 L 19 -60 L 18 -44 L 5 -44 L 0 -51 L -5 -44 L -18 -44 Z" fill="${shortsFill}" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>
    <line x1="-19" y1="-56" x2="19" y2="-56" stroke="${OUT}" stroke-width="2.4"/>`;
}

// ---------------------------------------------------------------- assembly

/** Build the full Mira puppet as an SVG markup string. */
export function buildMira({ view = 'front', expression = 'neutral' } = {}) {
  return `<g class="mira" data-char="mira" data-view="${view}">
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

/** Named body poses — five required by the prototype spec. */
export const POSES = {
  idle: {
    shoulderR: -7, elbowR: -4, shoulderL: 7, elbowL: 4,
    hipR: -2, kneeR: 0, hipL: 2, kneeL: 0, neck: 0, lean: 0,
  },
  wave: {
    // upper arm swings out first, forearm rises — keeps the hand clear of the hair
    shoulderR: -95, elbowR: -55, shoulderL: 8, elbowL: 5,
    hipR: -3, kneeR: 2, hipL: 3, kneeL: 0, neck: 5, lean: -1,
  },
  point: {
    shoulderR: -76, elbowR: -8, shoulderL: 6, elbowL: 12,
    hipR: -5, kneeR: 5, hipL: 4, kneeL: 0, neck: -3, lean: 2,
  },
  cheer: {
    // arms open in a clear V outside the hair silhouette
    shoulderR: -105, elbowR: -50, shoulderL: 105, elbowL: 50,
    hipR: -7, kneeR: -12, hipL: 7, kneeL: 12, neck: -5, lean: 0,
  },
  stride: {
    shoulderR: 14, elbowR: -10, shoulderL: -14, elbowL: 8,
    hipR: -16, kneeR: -14, hipL: 12, kneeL: 6, neck: 0, lean: 1,
  },
};

/**
 * Procedural walk cycle — front-view "jaunty strut": alternating hip swing,
 * foot lift, knee follow and a body bob. Returns pose deltas for applyPose().
 */
export function walkPose(t, freq = 2.6) {
  const p = t * 2 * Math.PI * freq;
  const sR = Math.sin(p);
  const sL = Math.sin(p + Math.PI);
  return {
    shoulderR: -7 + 11 * sL,
    elbowR: -6,
    shoulderL: 7 + 11 * sR,
    elbowL: 6,
    hipR: 16 * sR,
    kneeR: 14 * Math.max(0, sR),
    hipL: 16 * sL,
    kneeL: 14 * Math.max(0, sL),
    liftR: 7 * Math.max(0, sR),
    liftL: 7 * Math.max(0, sL),
    neck: 2 * Math.sin(2 * p),
    lean: 1.5,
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
