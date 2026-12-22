// VOLT — Direction C: fashion line. Extreme elongated proportions (seven and a
// half heads), sleek indigo bob with chartreuse streak, turtleneck + wide-leg
// trousers, cool precise expression language.
import { OUT, ell, path, limb } from './figurekit.mjs';

export const ID = 'volt';
export const NAME = 'VOLT';
export const TAGLINE = 'Fashion line · vertical poise · seven-and-a-half heads · sleek, cool, electric';

export const PALETTE = [
  { key: 'indigo', hex: '#2b2d5e' },
  { key: 'silver', hex: '#c9d1e0' },
  { key: 'chart', hex: '#d4f542' },
  { key: 'charcoal', hex: '#1b1c2c' },
  { key: 'white', hex: '#f4f6fb' },
];

const INDIGO = '#2b2d5e', INDIGO_D = '#212349', CHART = '#d4f542', SILVER = '#c9d1e0',
      CHARCOAL = '#1b1c2c', SKIN = '#e7c6a8', SKIN_S = '#cfa886', HAIR = '#25264f',
      TROUSER = '#23244a', BOOT = '#14152a';

const H = 380, HEAD_TOP = -380, CHIN = -326, NECK_Y = -318,
      SH_Y = -308, SH_X = 24, HIP_Y = -150, HIP_X = 12,
      UPPER = 58, FORE = 52, THIGH = 76, SHIN = 74;

export const EXPRS = ['neutral', 'joy', 'anger', 'surprise', 'sorrow', 'sly'];

function face(expr, view) {
  const fx = view === 'side' ? 13 : view === 'three' ? 6 : 0;
  const eyeY = CHIN - 18, browY = eyeY - 12;
  const L = fx - 9.5, R = fx + 9.5;
  // sleek almond eye
  const eye = (cx, open = 1) => `
    <path d="M ${cx - 8} ${eyeY} Q ${cx} ${eyeY - 8 * open} ${cx + 8} ${eyeY - 1}
             Q ${cx} ${eyeY + 5 * open} ${cx - 8} ${eyeY} Z" fill="#fff" stroke="${OUT}" stroke-width="3"/>
    <ellipse cx="${cx + 0.5}" cy="${eyeY - 1}" rx="3.4" ry="${3.8 * open}" fill="#3d6b8f"/>`;
  const brow = (cx, d) =>
    `<path d="M ${cx - 10} ${browY + 4 + d} Q ${cx + 2} ${browY - 5 + d} ${cx + 11} ${browY - 1 + d}"
       stroke="${HAIR}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
  const mouth = (d, fill = 'none') =>
    `<path d="${d}" stroke="${OUT}" stroke-width="4" fill="${fill}" stroke-linecap="round"/>`;

  switch (expr) {
    case 'joy':
      return `
        <path d="M ${L - 7} ${eyeY + 1} Q ${L} ${eyeY - 7} ${L + 7} ${eyeY + 1}" stroke="${OUT}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
        <path d="M ${R - 7} ${eyeY + 1} Q ${R} ${eyeY - 7} ${R + 7} ${eyeY + 1}" stroke="${OUT}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
        ${brow(L, -4)} ${brow(R, -4)}
        ${mouth(`M ${fx - 8} ${CHIN - 12} Q ${fx + 1} ${CHIN - 3} ${fx + 9} ${CHIN - 12} Q ${fx + 1} ${CHIN - 7} ${fx - 8} ${CHIN - 12} Z`, '#6b2a44')}`;
    case 'anger':
      return `
        ${eye(L, 0.72)} ${eye(R, 0.72)}
        <path d="M ${L - 11} ${browY - 3} L ${L + 8} ${browY + 4}" stroke="${HAIR}" stroke-width="5" stroke-linecap="round"/>
        <path d="M ${R + 11} ${browY - 3} L ${R - 8} ${browY + 4}" stroke="${HAIR}" stroke-width="5" stroke-linecap="round"/>
        ${mouth(`M ${fx - 8} ${CHIN - 10} L ${fx + 8} ${CHIN - 13}`)}`;
    case 'surprise':
      return `
        <ellipse cx="${L}" cy="${eyeY - 1}" rx="7" ry="8" fill="#fff" stroke="${OUT}" stroke-width="3"/>
        <ellipse cx="${L}" cy="${eyeY - 1}" rx="3.2" ry="4" fill="#3d6b8f"/>
        <ellipse cx="${R}" cy="${eyeY - 1}" rx="7" ry="8" fill="#fff" stroke="${OUT}" stroke-width="3"/>
        <ellipse cx="${R}" cy="${eyeY - 1}" rx="3.2" ry="4" fill="#3d6b8f"/>
        ${brow(L, -8)} ${brow(R, -8)}
        <ellipse cx="${fx + 1}" cy="${CHIN - 10}" rx="4.6" ry="5.6" fill="#6b2a44" stroke="${OUT}" stroke-width="3"/>`;
    case 'sorrow':
      return `
        ${eye(L, 0.85)} ${eye(R, 0.85)}
        <path d="M ${L - 10} ${browY + 5} Q ${L + 1} ${browY - 2} ${L + 10} ${browY}" stroke="${HAIR}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
        <path d="M ${R - 10} ${browY} Q ${R + 1} ${browY - 2} ${R + 10} ${browY + 5}" stroke="${HAIR}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
        ${mouth(`M ${fx - 7} ${CHIN - 9} Q ${fx} ${CHIN - 14} ${fx + 7} ${CHIN - 9}`)}`;
    case 'sly':
      return `
        ${eye(L, 0.6)} ${eye(R, 1)}
        <path d="M ${L - 10} ${browY - 2} Q ${L + 1} ${browY - 7} ${L + 10} ${browY - 6}" stroke="${HAIR}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
        <path d="M ${R - 10} ${browY - 6} L ${R + 11} ${browY - 4}" stroke="${HAIR}" stroke-width="4.5" stroke-linecap="round"/>
        ${mouth(`M ${fx - 6} ${CHIN - 11} Q ${fx + 3} ${CHIN - 14} ${fx + 10} ${CHIN - 10}`)}`;
    default:
      return `
        ${eye(L)} ${view === 'side' ? eye(fx + 4, 0.9) : eye(R)}
        ${brow(L, 0)} ${brow(R, 0)}
        ${mouth(`M ${fx - 6} ${CHIN - 11} L ${fx + 7} ${CHIN - 11}`)}`;
  }
}

function hair(view) {
  // helmet bob with sharp fringe; chartreuse streak swept to viewer-right; undercut viewer-left
  if (view === 'side') {
    return `
      <path d="M -12 ${CHIN + 2} L -14 ${HEAD_TOP + 24} Q -14 ${HEAD_TOP + 4} 4 ${HEAD_TOP - 2}
               L 18 ${HEAD_TOP} Q 30 ${HEAD_TOP + 8} 28 ${HEAD_TOP + 30} L 26 ${CHIN + 18}
               L 18 ${CHIN + 22} L 20 ${CHIN + 4} Q 16 ${HEAD_TOP + 20} -4 ${HEAD_TOP + 18}
               L -6 ${CHIN + 14} Z" fill="${HAIR}" stroke="${OUT}" stroke-width="3.5"/>
      <path d="M 6 ${HEAD_TOP + 1} Q 26 ${HEAD_TOP + 6} 28 ${HEAD_TOP + 26} Q 20 ${HEAD_TOP + 14} 6 ${HEAD_TOP + 14} Z"
        fill="${CHART}" stroke="${OUT}" stroke-width="3"/>`;
  }
  const s = view === 'three' ? 4 : 0;
  return `
    <path d="M ${-26 + s} ${CHIN + 14} L ${-27 + s} ${HEAD_TOP + 26} Q ${-27 + s} ${HEAD_TOP - 4} ${s} ${HEAD_TOP - 5}
             Q ${28 + s} ${HEAD_TOP - 4} ${28 + s} ${HEAD_TOP + 26} L ${27 + s} ${CHIN + 20}
             L ${19 + s} ${CHIN + 24} L ${21 + s} ${HEAD_TOP + 26} L ${-16 + s} ${HEAD_TOP + 28}
             L ${-14 + s} ${CHIN + 22} Z" fill="${HAIR}" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M ${-6 + s} ${HEAD_TOP - 4} Q ${20 + s} ${HEAD_TOP - 2} ${27 + s} ${HEAD_TOP + 24}
             Q ${18 + s} ${HEAD_TOP + 10} ${-2 + s} ${HEAD_TOP + 12} Z" fill="${CHART}" stroke="${OUT}" stroke-width="3"/>
    <path d="M ${-26 + s} ${CHIN + 6} L ${-26 + s} ${HEAD_TOP + 44} L ${-17 + s} ${HEAD_TOP + 46} L ${-18 + s} ${CHIN + 8} Z"
      fill="${SKIN_S}" opacity="0.5"/>`;
}

function headGroup(view, expr) {
  const fx = view === 'side' ? 13 : view === 'three' ? 6 : 0;
  const faceShape = view === 'side'
    ? path(`M -8 ${CHIN + 2} Q -22 ${CHIN + 18} -16 ${NECK_Y + 2} L -16 ${HEAD_TOP + 22}
            Q -20 ${HEAD_TOP + 6} -2 ${HEAD_TOP - 4} L 12 ${HEAD_TOP - 3}
            Q 26 ${HEAD_TOP + 4} 26 ${HEAD_TOP + 24} L 23 ${CHIN + 22}
            Q 23 ${CHIN + 10} 16 ${CHIN + 3} Z`, SKIN, 3.5)
    : path(`M ${-22 + fx * 0.4} ${HEAD_TOP + 20} Q ${-24 + fx * 0.4} ${HEAD_TOP - 4} ${fx} ${HEAD_TOP - 5}
            Q ${24 + fx * 0.4} ${HEAD_TOP - 4} ${24 + fx * 0.4} ${HEAD_TOP + 20}
            L ${21 + fx * 0.4} ${CHIN + 16} Q ${18 + fx * 0.4} ${CHIN + 1} ${fx} ${CHIN}
            Q ${-18 + fx * 0.4} ${CHIN + 1} ${-22 + fx * 0.4} ${CHIN + 16} Z`, SKIN, 3.5);
  return `
    <g data-j="neck" data-pivot="0,${NECK_Y}">
      ${faceShape}
      ${view !== 'side' ? `<ellipse cx="${-14 + fx}" cy="${CHIN - 5}" rx="4.6" ry="3" fill="#e09a9a" opacity="0.45"/>
      <ellipse cx="${14 + fx}" cy="${CHIN - 5}" rx="4.6" ry="3" fill="#e09a9a" opacity="0.45"/>` : ''}
      <g data-expr="${expr}">${face(expr, view)}</g>
      ${hair(view)}
    </g>`;
}

export const POSES = {
  stand:  { shoulderR: 4, elbowR: -6, shoulderL: -4, elbowL: 6, hipR: -2, kneeR: 1, hipL: 2, kneeL: -1, lean: 0 },
  stride: { shoulderR: 14, elbowR: -12, shoulderL: -16, elbowL: 8, hipR: -13, kneeR: -7, hipL: 9, kneeL: 5, lean: -2 },
  gesture:{ shoulderR: -112, elbowR: -24, shoulderL: -6, elbowL: 10, hipR: -3, kneeR: 2, hipL: 3, kneeL: -2, lean: -3 },
  braced: { shoulderR: -42, elbowR: -100, shoulderL: 40, elbowL: 96, hipR: -4, kneeR: 2, hipL: 4, kneeL: -2, lean: 1 },
};
export const POSE_NAMES = Object.keys(POSES);

export function figure({ view = 'front', pose = 'stand', expr = 'neutral', mono = false } = {}) {
  const a = POSES[pose] || POSES.stand;
  const narrow = view === 'side' ? 0.5 : view === 'three' ? 0.85 : 1;
  const side3 = view === 'three' ? 5 : 0;
  const lean = a.lean || 0;

  const leg = (side) => {
    const hx = side === 'R' ? HIP_X : -HIP_X;
    const hip = a[`hip${side}`], knee = a[`knee${side}`];
    const kx = hx - Math.sin((-hip * Math.PI) / 180) * THIGH;
    const ky = HIP_Y + Math.cos((-hip * Math.PI) / 180) * THIGH;
    const tot = -(hip + knee);
    const fx = kx - Math.sin((tot * Math.PI) / 180) * SHIN;
    const fy = ky + Math.cos((tot * Math.PI) / 180) * SHIN;
    // wide-leg trouser: flare drawn as a wedge over the shin
    return `
      <g data-j="hip${side}" data-pivot="${hx},${HIP_Y}">
        ${limb(hx, HIP_Y, kx, ky, TROUSER, 17)}
        <g data-j="knee${side}" data-pivot="${kx},${ky}">
          <path d="M ${kx - 10} ${ky - 4} L ${kx + 10} ${ky - 4} L ${fx + 16} ${fy - 3} L ${fx - 16} ${fy - 3} Z"
            fill="${TROUSER}" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>
          <path d="M ${fx - 12} ${fy - 4} L ${fx + 12} ${fy - 4} L ${fx + 14} ${fy + 1} L ${fx - 13} ${fy + 1} Z"
            fill="${BOOT}" stroke="${OUT}" stroke-width="3"/>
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
      <g data-j="shoulder${side}" data-pivot="${sx},${SH_Y}" ${hidden ? 'opacity="0.55"' : ''}>
        ${limb(sx, SH_Y, mx, my, INDIGO, 13)}
        <g data-j="elbow${side}" data-pivot="${mx},${my}">
          ${limb(mx, my, ex, ey, INDIGO, 10)}
          <ellipse cx="${ex}" cy="${ey + 3}" rx="6" ry="6.5" fill="${SKIN}" stroke="${OUT}" stroke-width="3"/>
        </g>
      </g>`;
  };

  // torso: narrow turtleneck to hip, long vertical line
  const torso = view === 'side'
    ? path(`M -10 ${SH_Y - 8} L -14 ${SH_Y + 30} L -12 ${HIP_Y + 4} L -16 ${HIP_Y + 34}
            L 18 ${HIP_Y + 34} L 14 ${HIP_Y} L 16 ${SH_Y + 30} L 10 ${SH_Y - 8} Z`, INDIGO, 4)
    : path(`M ${-25 * narrow + side3} ${SH_Y - 8} L ${25 * narrow + side3} ${SH_Y - 8}
            L ${21 * narrow + side3} ${HIP_Y + 2} L ${27 * narrow + side3} ${HIP_Y + 40}
            L ${-27 * narrow + side3} ${HIP_Y + 40} L ${-21 * narrow + side3} ${HIP_Y + 2} Z`, INDIGO, 4);
  const detail = view === 'side' ? '' : `
    <path d="M ${side3} ${SH_Y + 10} L ${side3} ${HIP_Y + 26}" stroke="${INDIGO_D}" stroke-width="4" stroke-linecap="round"/>
    <path d="M ${-9 * narrow + side3} ${SH_Y - 8} L ${-7 * narrow + side3} ${SH_Y + 14} L ${9 * narrow + side3} ${SH_Y + 14} L ${7 * narrow + side3} ${SH_Y - 8} Z"
      fill="${INDIGO_D}" stroke="${OUT}" stroke-width="3"/>
    <circle cx="${side3}" cy="${SH_Y + 34}" r="3" fill="${CHART}"/>`;

  // silver cuff accent on right wrist drawn via arm? keep simple: cuff line at hip
  const cuff = `<path d="M ${27 * narrow + side3} ${HIP_Y + 26} L ${16 * narrow + side3} ${HIP_Y + 28}" stroke="${SILVER}" stroke-width="5" stroke-linecap="round"/>`;

  const shadow = mono ? '' : `<ellipse cx="0" cy="4" rx="48" ry="8" fill="#000" opacity="0.28"/>`;

  return `
  <g class="${ID}" data-char="${ID}" data-view="${view}">
    ${shadow}
    <g data-j="lean" data-pivot="0,0" transform="rotate(${lean} 0 0)">
      ${leg('L')} ${leg('R')}
      ${torso}${detail}${view !== 'side' ? cuff : ''}
      ${armG('L')}
      ${armG('R')}
      ${headGroup(view, expr)}
    </g>
  </g>`;
}

export function head({ view = 'front', expr = 'neutral' } = {}) {
  return `<g class="${ID}-head" data-char="${ID}" data-view="${view}" transform="translate(0 ${-HEAD_TOP})">${headGroup(view, expr)}</g>`;
}

export const META = { name: NAME, scale: 1.0, artHeight: H, headTop: HEAD_TOP, chin: CHIN };
