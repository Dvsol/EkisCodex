// EMBER — Direction A: graphic-novel ink. Angular wedge silhouette, sharp
// anatomy, ember-red hair shard over an undercut, long high-collar coat.
// Joint conventions match the production rig (data-j / data-expr).
import { OUT, ell, path, limb, rot, chain, text } from './figurekit.mjs';

export const ID = 'ember';
export const NAME = 'EMBER';
export const TAGLINE = 'Graphic ink · angular wedge · six-and-a-half heads · sharp, confident, cinematic';

export const PALETTE = [
  { key: 'ink', hex: '#17121f' },
  { key: 'ember', hex: '#ff5a36' },
  { key: 'bone', hex: '#f2e8d5' },
  { key: 'teal', hex: '#2ec4b6' },
  { key: 'dusk', hex: '#4a3f63' },
];

const INK = '#17121f', EMBER = '#ff5a36', BONE = '#f2e8d5', TEAL = '#2ec4b6',
      COAT = '#221a2e', TROUSER = '#2c2438', BOOT = '#12101a', SKIN = '#e8b89a',
      SKIN_S = '#d19a7c', HAIR = '#141019';

// proportions (feet at 0, y up = negative)
const H = 340, HEAD_TOP = -340, CHIN = -286, NECK_Y = -278,
      SH_Y = -268, SH_X = 26, HIP_Y = -126, HIP_X = 13,
      UPPER = 50, FORE = 46, THIGH = 64, SHIN = 62;

// ---------------------------------------------------------------- face
// Angular almond eyes, blade brows, precise mouth. expr ∈ EXPRS.
export const EXPRS = ['neutral', 'joy', 'anger', 'surprise', 'sorrow', 'sly'];

function face(expr, view) {
  const fx = view === 'side' ? 16 : view === 'three' ? 7 : 0; // feature shift
  const eyeY = CHIN - 20, browY = eyeY - 12;
  const eye = (cx, w, h, pupil = true) => `
    <path d="M ${cx - w} ${eyeY} L ${cx - w * 0.35} ${eyeY - h} L ${cx + w * 0.55} ${eyeY - h * 0.8} L ${cx + w} ${eyeY + 1} Z"
      fill="#fff" stroke="${OUT}" stroke-width="3"/>
    ${pupil ? `<path d="M ${cx - w * 0.25} ${eyeY - h * 0.65} L ${cx + w * 0.45} ${eyeY - h * 0.5} L ${cx + w * 0.5} ${eyeY + h * 0.15} L ${cx - w * 0.15} ${eyeY + h * 0.1} Z" fill="#1c6f66"/>` : ''}`;
  const brow = (cx, tilt, len = 13) =>
    `<path d="M ${cx - len} ${browY - tilt} L ${cx + len} ${browY + tilt}" stroke="${INK}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
  const mouth = (d) => `<path d="${d}" stroke="${INK}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;

  const L = fx - 11, R = fx + 11;
  let parts = '';
  switch (expr) {
    case 'joy':
      parts = `
        <path d="M ${L - 7} ${eyeY} L ${L} ${eyeY - 7} L ${L + 7} ${eyeY}" stroke="${OUT}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
        <path d="M ${R - 7} ${eyeY} L ${R} ${eyeY - 7} L ${R + 7} ${eyeY}" stroke="${OUT}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
        ${brow(L, 4)} ${brow(R, -4)}
        <path d="M ${fx - 8} ${CHIN - 14} Q ${fx} ${CHIN - 4} ${fx + 8} ${CHIN - 14}" fill="#5b2333" stroke="${OUT}" stroke-width="3.5"/>`;
      break;
    case 'anger':
      parts = `
        ${eye(L, 8, 6)} ${eye(R, 8, 6)}
        <path d="M ${L - 12} ${browY - 6} L ${L + 9} ${browY + 5}" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M ${R + 12} ${browY - 6} L ${R - 9} ${browY + 5}" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>
        ${mouth(`M ${fx - 8} ${CHIN - 10} L ${fx + 8} ${CHIN - 13}`)}`;
      break;
    case 'surprise':
      parts = `
        <path d="M ${L - 8} ${eyeY + 2} L ${L - 6} ${eyeY - 8} L ${L + 6} ${eyeY - 9} L ${L + 8} ${eyeY} Z" fill="#fff" stroke="${OUT}" stroke-width="3"/>
        <ellipse cx="${L}" cy="${eyeY - 3}" rx="3.6" ry="4.4" fill="#1c6f66"/>
        <path d="M ${R - 8} ${eyeY + 2} L ${R - 6} ${eyeY - 8} L ${R + 6} ${eyeY - 9} L ${R + 8} ${eyeY} Z" fill="#fff" stroke="${OUT}" stroke-width="3"/>
        <ellipse cx="${R}" cy="${eyeY - 3}" rx="3.6" ry="4.4" fill="#1c6f66"/>
        ${brow(L, 8, 11)} ${brow(R, -8, 11)}
        <path d="M ${fx - 5} ${CHIN - 16} L ${fx + 5} ${CHIN - 16} L ${fx + 4} ${CHIN - 7} L ${fx - 4} ${CHIN - 7} Z" fill="#5b2333" stroke="${OUT}" stroke-width="3"/>`;
      break;
    case 'sorrow':
      parts = `
        ${eye(L, 8, 6)} ${eye(R, 8, 6)}
        <path d="M ${L - 11} ${browY + 4} L ${L + 9} ${browY - 4}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
        <path d="M ${R + 11} ${browY + 4} L ${R - 9} ${browY - 4}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
        ${mouth(`M ${fx - 7} ${CHIN - 9} Q ${fx} ${CHIN - 15} ${fx + 7} ${CHIN - 9}`)}`;
      break;
    case 'sly':
      parts = `
        ${eye(L, 8, 5)} ${eye(R, 8, 7)}
        ${brow(L, 7, 12)}
        <path d="M ${R - 12} ${browY - 5} L ${R + 12} ${browY - 8}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
        ${mouth(`M ${fx - 7} ${CHIN - 11} L ${fx + 9} ${CHIN - 15}`)}`;
      break;
    default: // neutral
      parts = `
        ${eye(L, 8, 6.5)} ${view === 'side' ? eye(fx + 4, 7, 6.5) : eye(R, 8, 6.5)}
        ${brow(L, 2)} ${brow(R, -2)}
        ${mouth(`M ${fx - 6} ${CHIN - 11} L ${fx + 6} ${CHIN - 11}`)}`;
  }
  return parts;
}

// ---------------------------------------------------------------- hair
function hair(view) {
  // black wedge swept to viewer-right, ember shard, undercut at viewer-left temple
  if (view === 'side') {
    return `
      <path d="M -6 ${HEAD_TOP + 6} Q -30 ${HEAD_TOP + 30} -26 ${CHIN + 16} L -14 ${CHIN + 26}
               L -16 ${CHIN + 4} Q -18 ${HEAD_TOP + 24} 6 ${HEAD_TOP + 4} Z" fill="${HAIR}" stroke="${OUT}" stroke-width="3.5"/>
      <path d="M 4 ${HEAD_TOP + 2} Q 30 ${HEAD_TOP + 10} 34 ${HEAD_TOP + 34} Q 24 ${HEAD_TOP + 20} 8 ${HEAD_TOP + 22} Z" fill="${EMBER}" stroke="${OUT}" stroke-width="3"/>
      <path d="M -4 ${HEAD_TOP + 4} Q 20 ${HEAD_TOP - 2} 30 ${HEAD_TOP + 18} Q 14 ${HEAD_TOP + 8} -2 ${HEAD_TOP + 14} Z" fill="${HAIR}" stroke="${OUT}" stroke-width="3.5"/>`;
  }
  const s = view === 'three' ? 5 : 0;
  return `
    <path d="M ${-30 + s} ${CHIN + 8} Q ${-36 + s} ${HEAD_TOP + 30} ${-6 + s} ${HEAD_TOP - 4}
             Q ${26 + s} ${HEAD_TOP - 8} ${34 + s} ${HEAD_TOP + 34}
             L ${44 + s} ${HEAD_TOP + 60} L ${26 + s} ${HEAD_TOP + 46}
             Q ${30 + s} ${HEAD_TOP + 16} ${10 + s} ${HEAD_TOP + 12}
             Q ${-14 + s} ${HEAD_TOP + 16} ${-18 + s} ${HEAD_TOP + 46}
             L ${-30 + s} ${CHIN + 30} Z" fill="${HAIR}" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M ${2 + s} ${HEAD_TOP - 4} Q ${30 + s} ${HEAD_TOP - 2} ${36 + s} ${HEAD_TOP + 30}
             Q ${26 + s} ${HEAD_TOP + 12} ${6 + s} ${HEAD_TOP + 10} Z" fill="${EMBER}" stroke="${OUT}" stroke-width="3"/>
    <path d="M ${-30 + s} ${CHIN - 4} L ${-30 + s} ${HEAD_TOP + 52} L ${-20 + s} ${HEAD_TOP + 56} L ${-22 + s} ${CHIN - 2} Z"
      fill="${SKIN_S}" opacity="0.55"/>`;
}

// ---------------------------------------------------------------- head
function headGroup(view, expr, allExprs = false) {
  const fx = view === 'side' ? 16 : view === 'three' ? 7 : 0;
  const faceShape = view === 'side'
    ? path(`M -12 ${CHIN + 4} Q -26 ${CHIN + 26} -20 ${NECK_Y + 6} L -20 ${HEAD_TOP + 20}
            Q -24 ${HEAD_TOP + 8} -8 ${HEAD_TOP - 2} L 14 ${HEAD_TOP - 1}
            Q 30 ${HEAD_TOP + 6} 30 ${HEAD_TOP + 26} L 27 ${CHIN + 30}
            Q 26 ${CHIN + 14} 18 ${CHIN + 6} Z`, SKIN, 3.5)
    : path(`M ${-26 + fx * 0.4} ${HEAD_TOP + 18} Q ${-28 + fx * 0.4} ${HEAD_TOP - 4} ${fx} ${HEAD_TOP - 4}
            Q ${28 + fx * 0.4} ${HEAD_TOP - 4} ${28 + fx * 0.4} ${HEAD_TOP + 20}
            L ${26 + fx * 0.4} ${CHIN + 18} Q ${22 + fx * 0.4} ${CHIN + 2} ${fx} ${CHIN}
            Q ${-22 + fx * 0.4} ${CHIN + 2} ${-26 + fx * 0.4} ${CHIN + 18} Z`, SKIN, 3.5);
  return `
    <g data-j="neck" data-pivot="0,${NECK_Y}">
      ${faceShape}
      ${view !== 'side' ? `<ellipse cx="${-15 + fx}" cy="${CHIN - 4}" rx="5" ry="3.4" fill="#e88a8a" opacity="0.5"/>
      <ellipse cx="${15 + fx}" cy="${CHIN - 4}" rx="5" ry="3.4" fill="#e88a8a" opacity="0.5"/>` : ''}
      ${allExprs
        ? EXPRS.map((e) => `<g data-expr="${e}" style="display:${e === expr ? '' : 'none'}">${face(e, view)}</g>`).join('')
        : `<g data-expr="${expr}">${face(expr, view)}</g>`}
      <g data-blink opacity="0">
        <rect x="${(view === 'side' ? 5 : -19)}" y="${CHIN - 25}" width="15" height="11" rx="5" fill="${SKIN_S}"/>
        ${view === 'side' ? '' : `<rect x="${-4}" y="${CHIN - 25}" width="15" height="11" rx="5" fill="${SKIN_S}"/>`}
      </g>
      ${hair(view)}
    </g>`;
}

// ---------------------------------------------------------------- body
const P = {
  stand:  { shoulderR: 6, elbowR: -4, shoulderL: -6, elbowL: 4, hipR: -3, kneeR: 2, hipL: 3, kneeL: -2, lean: 0 },
  stride: { shoulderR: 16, elbowR: -14, shoulderL: -18, elbowL: 10, hipR: -14, kneeR: -8, hipL: 10, kneeL: 6, lean: -2 },
  gesture:{ shoulderR: -118, elbowR: -18, shoulderL: -14, elbowL: 18, hipR: -5, kneeR: 3, hipL: 5, kneeL: -3, lean: -3 },
  braced: { shoulderR: -46, elbowR: -96, shoulderL: 44, elbowL: 92, hipR: -6, kneeR: 4, hipL: 6, kneeL: -4, lean: 2 },
};
export const POSES = P;
export const POSE_NAMES = Object.keys(P);

export function figure({ view = 'front', pose = 'stand', expr = 'neutral', mono = false, allExprs = false, poses = P } = {}) {
  const a = poses[pose] || P.stand;
  const narrow = view === 'side' ? 0.55 : view === 'three' ? 0.88 : 1;
  const lean = a.lean || 0;
  const side3 = view === 'three' ? 6 : 0;

  const leg = (side) => {
    const hx = side === 'R' ? HIP_X : -HIP_X;
    const hip = a[`hip${side}`], knee = a[`knee${side}`];
    // thigh direction (mira semantics: x' = -sin(θ)·L)
    const kx = hx - Math.sin((-hip * Math.PI) / 180) * THIGH;
    const ky = HIP_Y + Math.cos((-hip * Math.PI) / 180) * THIGH;
    const tot = -(hip + knee);
    const fx = kx - Math.sin((tot * Math.PI) / 180) * SHIN;
    const fy = ky + Math.cos((tot * Math.PI) / 180) * SHIN;
    const shoe = path(`M ${fx - 8} ${fy - 6} L ${fx + 9} ${fy - 6} L ${fx + 13} ${fy + 1} L ${fx - 9} ${fy + 1} Z`, BOOT, 3.5);
    return `
      <g data-j="hip${side}" data-pivot="${hx},${HIP_Y}">
        ${limb(hx, HIP_Y, kx, ky, TROUSER, 15)}
        <g data-j="knee${side}" data-pivot="${kx},${ky}">
          ${limb(kx, ky, fx, fy, TROUSER, 12)}
          ${shoe}
        </g>
      </g>`;
  };

  const armG = (side) => {
    const sx = (side === 'R' ? SH_X : -SH_X) * narrow + (side === 'R' ? side3 : -side3 * 0.3);
    const sh = a[`shoulder${side}`], el = a[`elbow${side}`];
    const r1 = (-sh * Math.PI) / 180;
    const mx = sx - Math.sin(r1) * UPPER;
    const my = SH_Y + Math.cos(r1) * UPPER;
    const r2 = (-(sh + el) * Math.PI) / 180;
    const ex = mx - Math.sin(r2) * FORE;
    const ey = my + Math.cos(r2) * FORE;
    const hidden = view === 'three' && side === 'L';
    return `
      <g data-j="shoulder${side}" data-pivot="${sx},${SH_Y}" ${hidden ? 'opacity="0.5"' : ''}>
        ${limb(sx, SH_Y, mx, my, COAT, 16)}
        <g data-j="elbow${side}" data-pivot="${mx},${my}">
          ${limb(mx, my, ex, ey, COAT, 12)}
          <ellipse cx="${ex}" cy="${ey + 3}" rx="6.5" ry="7" fill="${SKIN}" stroke="${OUT}" stroke-width="3"/>
        </g>
      </g>`;
  };

  // torso: angular coat with high collar, teal core, flare below hip
  const torso = view === 'side'
    ? path(`M -14 ${SH_Y - 6} Q -24 ${SH_Y + 40} -20 ${HIP_Y + 6} L -30 ${HIP_Y + 66}
            L 26 ${HIP_Y + 66} L 18 ${HIP_Y} Q 24 ${SH_Y + 40} 14 ${SH_Y - 6} Z`, COAT, 4)
    : path(`M ${-30 * narrow + side3} ${SH_Y - 8} L ${30 * narrow + side3} ${SH_Y - 8}
            L ${27 * narrow + side3} ${HIP_Y + 4} L ${42 * narrow + side3} ${HIP_Y + 70}
            L ${-42 * narrow + side3} ${HIP_Y + 70} L ${-27 * narrow + side3} ${HIP_Y + 4} Z`, COAT, 4);
  const core = view === 'side' ? '' : `
    <path d="M ${-7 * narrow + side3} ${SH_Y - 4} L ${9 * narrow + side3} ${SH_Y - 4}
             L ${5 * narrow + side3} ${HIP_Y - 6} L ${-5 * narrow + side3} ${HIP_Y - 6} Z" fill="${TEAL}" stroke="${OUT}" stroke-width="3"/>
    <path d="M ${-16 * narrow + side3} ${SH_Y - 8} L ${-4 * narrow + side3} ${SH_Y + 16} L ${-9 * narrow + side3} ${SH_Y + 40} Z" fill="${BONE}" stroke="${OUT}" stroke-width="3"/>
    <path d="M ${16 * narrow + side3} ${SH_Y - 8} L ${4 * narrow + side3} ${SH_Y + 16} L ${9 * narrow + side3} ${SH_Y + 40} Z" fill="${BONE}" stroke="${OUT}" stroke-width="3"/>`;

  const collar = view === 'side'
    ? path(`M -16 ${SH_Y - 4} L -6 ${SH_Y - 26} L 16 ${SH_Y - 18} L 12 ${SH_Y - 2} Z`, COAT, 3.5)
    : path(`M ${-17 * narrow + side3} ${SH_Y - 2} L ${-6 * narrow + side3} ${SH_Y - 26}
            L ${6 * narrow + side3} ${SH_Y - 26} L ${17 * narrow + side3} ${SH_Y - 2} Z`, COAT, 3.5);

  const shadow = mono ? '' : `<ellipse cx="0" cy="4" rx="52" ry="9" fill="#000" opacity="0.28"/>`;

  return `
  <g class="${ID}" data-char="${ID}" data-view="${view}">
    ${shadow}
    <g data-j="lean" data-pivot="0,0" transform="rotate(${lean} 0 0)">
      ${leg('L')} ${leg('R')}
      ${torso}${core}
      ${armG('L')}
      ${torso ? '' : ''}
      ${armG('R')}
      ${collar}
      ${headGroup(view, expr, allExprs)}
    </g>
  </g>`;
}

/** Head-only builder for expression cards. */
export function head({ view = 'front', expr = 'neutral', allExprs = false } = {}) {
  return `<g class="${ID}-head" data-char="${ID}" data-view="${view}" transform="translate(0 ${-HEAD_TOP})">${headGroup(view, expr, allExprs)}</g>`;
}

export const META = { name: NAME, scale: 1.0, artHeight: H, headTop: HEAD_TOP, chin: CHIN };
