// MOSS — Direction B: painterly weight. Rounded monumental shapes, cloud hair,
// chunky knit sweater + plum scarf, five-head sturdy proportions, warm presence.
import { OUT, ell, path, limb } from './figurekit.mjs';

export const ID = 'moss';
export const NAME = 'MOSS';
export const TAGLINE = 'Painterly weight · rounded monument · five heads · warm, grounded, gentle';

export const PALETTE = [
  { key: 'moss', hex: '#4a7c59' },
  { key: 'plum', hex: '#7a3f74' },
  { key: 'cream', hex: '#f7ecd8' },
  { key: 'gold', hex: '#e8b84b' },
  { key: 'bark', hex: '#3b2f2a' },
];

const MOSS = '#4a7c59', MOSS_D = '#3a6347', PLUM = '#7a3f74', CREAM = '#f7ecd8',
      GOLD = '#e8b84b', BARK = '#3b2f2a', SKIN = '#8a5a3b', SKIN_S = '#74482f',
      TROUSER = '#4d4438', BOOT = '#2e2620', HAIR = '#241a16';

const H = 270, HEAD_TOP = -270, CHIN = -216, NECK_Y = -210,
      SH_Y = -200, SH_X = 30, HIP_Y = -110, HIP_X = 15,
      UPPER = 42, FORE = 38, THIGH = 56, SHIN = 54;

export const EXPRS = ['neutral', 'joy', 'anger', 'surprise', 'sorrow', 'sly'];

function face(expr, view) {
  const fx = view === 'side' ? 14 : view === 'three' ? 6 : 0;
  const eyeY = CHIN - 17, browY = eyeY - 14;
  const L = fx - 11, R = fx + 11;
  const dotEye = (cx, r = 5.4) =>
    `<circle cx="${cx}" cy="${eyeY}" r="${r + 2.4}" fill="#fff" stroke="${OUT}" stroke-width="3"/>
     <circle cx="${cx + 0.8}" cy="${eyeY + 0.6}" r="${r}" fill="#2e1c10"/>`;
  const softBrow = (cx, dy) =>
    `<path d="M ${cx - 10} ${browY + 3 + dy} Q ${cx} ${browY - 4 + dy} ${cx + 10} ${browY + 3 + dy}"
       stroke="${HAIR}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  const mouth = (d, fill = 'none') =>
    `<path d="${d}" stroke="${OUT}" stroke-width="4.5" fill="${fill}" stroke-linecap="round"/>`;

  switch (expr) {
    case 'joy':
      return `
        <path d="M ${L - 8} ${eyeY + 2} Q ${L} ${eyeY - 8} ${L + 8} ${eyeY + 2}" stroke="${OUT}" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M ${R - 8} ${eyeY + 2} Q ${R} ${eyeY - 8} ${R + 8} ${eyeY + 2}" stroke="${OUT}" stroke-width="5" fill="none" stroke-linecap="round"/>
        ${softBrow(L, -3)} ${softBrow(R, -3)}
        ${mouth(`M ${fx - 12} ${CHIN - 13} Q ${fx} ${CHIN - 1} ${fx + 12} ${CHIN - 13} Q ${fx} ${CHIN - 7} ${fx - 12} ${CHIN - 13} Z`, '#5b2333')}`;
    case 'anger':
      return `
        ${dotEye(L, 4.6)} ${dotEye(R, 4.6)}
        <path d="M ${L - 11} ${browY - 4} L ${L + 8} ${browY + 5}" stroke="${HAIR}" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M ${R + 11} ${browY - 4} L ${R - 8} ${browY + 5}" stroke="${HAIR}" stroke-width="5.5" stroke-linecap="round"/>
        ${mouth(`M ${fx - 9} ${CHIN - 9} Q ${fx} ${CHIN - 15} ${fx + 9} ${CHIN - 9}`)}`;
    case 'surprise':
      return `
        <circle cx="${L}" cy="${eyeY}" r="7.4" fill="#fff" stroke="${OUT}" stroke-width="3"/>
        <circle cx="${L}" cy="${eyeY}" r="3.6" fill="#2e1c10"/>
        <circle cx="${R}" cy="${eyeY}" r="7.4" fill="#fff" stroke="${OUT}" stroke-width="3"/>
        <circle cx="${R}" cy="${eyeY}" r="3.6" fill="#2e1c10"/>
        ${softBrow(L, -7)} ${softBrow(R, -7)}
        <ellipse cx="${fx}" cy="${CHIN - 10}" rx="6" ry="7" fill="#5b2333" stroke="${OUT}" stroke-width="3.5"/>`;
    case 'sorrow':
      return `
        ${dotEye(L, 5)} ${dotEye(R, 5)}
        <path d="M ${L - 10} ${browY + 5} Q ${L} ${browY - 3} ${L + 10} ${browY + 1}" stroke="${HAIR}" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M ${R - 10} ${browY + 1} Q ${R} ${browY - 3} ${R + 10} ${browY + 5}" stroke="${HAIR}" stroke-width="5" fill="none" stroke-linecap="round"/>
        ${mouth(`M ${fx - 9} ${CHIN - 8} Q ${fx} ${CHIN - 15} ${fx + 9} ${CHIN - 8}`)}`;
    case 'sly':
      return `
        <path d="M ${L - 7} ${eyeY + 1} Q ${L} ${eyeY - 6} ${L + 7} ${eyeY + 1}" stroke="${OUT}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
        ${dotEye(R, 5)}
        ${softBrow(L, -5)}
        <path d="M ${R - 10} ${browY - 2} L ${R + 10} ${browY - 5}" stroke="${HAIR}" stroke-width="5" stroke-linecap="round"/>
        ${mouth(`M ${fx - 7} ${CHIN - 11} Q ${fx + 4} ${CHIN - 14} ${fx + 10} ${CHIN - 8}`)}`;
    default:
      return `
        ${dotEye(L)} ${view === 'side' ? dotEye(fx + 5, 5) : dotEye(R)}
        ${softBrow(L, 0)} ${softBrow(R, 0)}
        ${mouth(`M ${fx - 8} ${CHIN - 11} Q ${fx} ${CHIN - 7} ${fx + 8} ${CHIN - 11}`)}`;
  }
}

function hairBack(view) {
  const back = view === 'side'
    ? [[-6, HEAD_TOP + 18, 30], [12, HEAD_TOP + 6, 26], [26, HEAD_TOP + 22, 22], [-20, HEAD_TOP + 40, 24]]
    : [[-20, HEAD_TOP + 18, 28], [0, HEAD_TOP + 4, 30], [20, HEAD_TOP + 16, 28],
       [-30, HEAD_TOP + 42, 22], [30, HEAD_TOP + 40, 22]];
  return back.map(([cx, cy, r], i) =>
    `<circle cx="${cx + (view === 'three' ? 4 : 0)}" cy="${cy}" r="${r}" fill="${i % 3 === 0 ? HAIR : '#2e211a'}" stroke="${OUT}" stroke-width="3.5"/>`).join('');
}

function hairFront(view) {
  const s3 = view === 'three' ? 4 : 0;
  const fringe = view === 'side'
    ? `<path d="M -16 ${HEAD_TOP + 30} Q -12 ${HEAD_TOP + 6} 6 ${HEAD_TOP + 2} Q 26 ${HEAD_TOP + 6} 26 ${HEAD_TOP + 26}
         Q 16 ${HEAD_TOP + 14} -2 ${HEAD_TOP + 16} Z" fill="${HAIR}" stroke="${OUT}" stroke-width="3.5"/>`
    : `<path d="M ${-24 + s3} ${HEAD_TOP + 34} Q ${-20 + s3} ${HEAD_TOP + 8} ${2 + s3} ${HEAD_TOP + 4}
         Q ${26 + s3} ${HEAD_TOP + 8} ${26 + s3} ${HEAD_TOP + 32}
         Q ${12 + s3} ${HEAD_TOP + 16} ${-4 + s3} ${HEAD_TOP + 18} Z"
         fill="${HAIR}" stroke="${OUT}" stroke-width="3.5"/>`;
  const thread = view === 'side' ? '' : `
    <path d="M ${24 + s3} ${HEAD_TOP + 10} Q ${34 + s3} ${HEAD_TOP + 24} ${28 + s3} ${HEAD_TOP + 42}" stroke="${GOLD}" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="${28 + s3}" cy="${HEAD_TOP + 46}" r="4.5" fill="${GOLD}" stroke="${OUT}" stroke-width="2.5"/>`;
  return `${fringe}${thread}`;
}

function headGroup(view, expr) {
  const fx = view === 'side' ? 14 : view === 'three' ? 6 : 0;
  const faceShape = view === 'side'
    ? path(`M -10 ${CHIN + 6} Q -24 ${CHIN + 22} -18 ${NECK_Y + 4} L -18 ${HEAD_TOP + 24}
            Q -22 ${HEAD_TOP + 8} -4 ${HEAD_TOP + 2} L 12 ${HEAD_TOP + 3}
            Q 28 ${HEAD_TOP + 12} 26 ${HEAD_TOP + 30} L 24 ${CHIN + 24}
            Q 23 ${CHIN + 12} 16 ${CHIN + 6} Z`, SKIN, 3.5)
    : `<ellipse cx="${fx}" cy="${(HEAD_TOP + CHIN) / 2}" rx="27" ry="28" fill="${SKIN}" stroke="${OUT}" stroke-width="3.5"/>`;
  return `
    <g data-j="neck" data-pivot="0,${NECK_Y}">
      ${hairBack(view)}
      ${faceShape}
      ${view !== 'side' ? `<ellipse cx="${-16 + fx}" cy="${CHIN - 5}" rx="6" ry="4" fill="#c87a5a" opacity="0.55"/>
      <ellipse cx="${16 + fx}" cy="${CHIN - 5}" rx="6" ry="4" fill="#c87a5a" opacity="0.55"/>` : ''}
      <g data-expr="${expr}">${face(expr, view)}</g>
      ${hairFront(view)}
    </g>`;
}

export const POSES = {
  stand:  { shoulderR: 5, elbowR: -6, shoulderL: -5, elbowL: 6, hipR: -3, kneeR: 2, hipL: 3, kneeL: -2, lean: 0 },
  stride: { shoulderR: 12, elbowR: -16, shoulderL: -14, elbowL: 12, hipR: -12, kneeR: -6, hipL: 8, kneeL: 5, lean: -2 },
  gesture:{ shoulderR: -104, elbowR: -30, shoulderL: -8, elbowL: 14, hipR: -4, kneeR: 3, hipL: 4, kneeL: -3, lean: -2 },
  braced: { shoulderR: -40, elbowR: -104, shoulderL: 38, elbowL: 100, hipR: -5, kneeR: 3, hipL: 5, kneeL: -3, lean: 1 },
};
export const POSE_NAMES = Object.keys(POSES);

export function figure({ view = 'front', pose = 'stand', expr = 'neutral', mono = false } = {}) {
  const a = POSES[pose] || POSES.stand;
  const narrow = view === 'side' ? 0.6 : view === 'three' ? 0.9 : 1;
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
    return `
      <g data-j="hip${side}" data-pivot="${hx},${HIP_Y}">
        ${limb(hx, HIP_Y, kx, ky, TROUSER, 19)}
        <g data-j="knee${side}" data-pivot="${kx},${ky}">
          ${limb(kx, ky, fx, fy, TROUSER, 15)}
          <path d="M ${fx - 10} ${fy - 7} Q ${fx + 12} ${fy - 7} ${fx + 15} ${fy + 1} L ${fx - 11} ${fy + 1} Z" fill="${BOOT}" stroke="${OUT}" stroke-width="3.5"/>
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
        ${limb(sx, SH_Y, mx, my, MOSS, 21)}
        <g data-j="elbow${side}" data-pivot="${mx},${my}">
          ${limb(mx, my, ex, ey, MOSS, 16)}
          <ellipse cx="${ex}" cy="${ey + 3}" rx="7.5" ry="7.5" fill="${SKIN}" stroke="${OUT}" stroke-width="3"/>
        </g>
      </g>`;
  };

  // sweater: soft barrel with hem ribbing; belly curve
  const torso = view === 'side'
    ? path(`M -12 ${SH_Y - 4} Q -30 ${SH_Y + 46} -22 ${HIP_Y + 2} Q -26 ${HIP_Y + 40} -18 ${HIP_Y + 46}
            L 24 ${HIP_Y + 46} Q 28 ${HIP_Y + 6} 18 ${HIP_Y} Q 28 ${SH_Y + 44} 12 ${SH_Y - 4} Z`, MOSS, 4)
    : path(`M ${-34 * narrow + side3} ${SH_Y - 6} Q ${-40 * narrow + side3} ${SH_Y + 60} ${-33 * narrow + side3} ${HIP_Y + 6}
            Q ${-36 * narrow + side3} ${HIP_Y + 46} ${-30 * narrow + side3} ${HIP_Y + 50}
            L ${30 * narrow + side3} ${HIP_Y + 50} Q ${36 * narrow + side3} ${HIP_Y + 46} ${33 * narrow + side3} ${HIP_Y + 6}
            Q ${40 * narrow + side3} ${SH_Y + 60} ${34 * narrow + side3} ${SH_Y - 6} Z`, MOSS, 4);
  const knit = view === 'side' ? '' : `
    <path d="M ${-14 * narrow + side3} ${SH_Y + 40} Q ${side3} ${SH_Y + 52} ${14 * narrow + side3} ${SH_Y + 40}"
      stroke="${MOSS_D}" stroke-width="4" fill="none"/>
    <path d="M ${-16 * narrow + side3} ${HIP_Y + 34} L ${16 * narrow + side3} ${HIP_Y + 34}" stroke="${MOSS_D}" stroke-width="6" stroke-linecap="round"/>
    <path d="M ${-8 * narrow + side3} ${SH_Y - 2} Q ${side3} ${SH_Y + 14} ${8 * narrow + side3} ${SH_Y - 2}" stroke="${MOSS_D}" stroke-width="4" fill="none"/>`;

  // scarf: plum band with fringe flick to viewer-right
  const scarf = view === 'side'
    ? path(`M -20 ${SH_Y - 8} Q 0 ${SH_Y + 6} 20 ${SH_Y - 8} L 22 ${SH_Y + 6} Q 0 ${SH_Y + 22} -22 ${SH_Y + 6} Z`, PLUM, 3.5)
    : path(`M ${-24 * narrow + side3} ${SH_Y - 6} Q ${side3} ${SH_Y + 12} ${24 * narrow + side3} ${SH_Y - 6}
            L ${26 * narrow + side3} ${SH_Y + 10} Q ${side3} ${SH_Y + 26} ${-26 * narrow + side3} ${SH_Y + 10} Z`, PLUM, 3.5);
  const fringe = view === 'side' ? '' : `
    <path d="M ${22 * narrow + side3} ${SH_Y + 8} Q ${34 * narrow + side3} ${SH_Y + 30} ${30 * narrow + side3} ${SH_Y + 54}"
      stroke="${PLUM}" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M ${26 * narrow + side3} ${SH_Y + 54} l -5 8 M ${30 * narrow + side3} ${SH_Y + 54} l 0 9 M ${34 * narrow + side3} ${SH_Y + 52} l 5 8"
      stroke="${PLUM}" stroke-width="4" stroke-linecap="round"/>`;

  const shadow = mono ? '' : `<ellipse cx="0" cy="4" rx="56" ry="10" fill="#000" opacity="0.28"/>`;

  return `
  <g class="${ID}" data-char="${ID}" data-view="${view}">
    ${shadow}
    <g data-j="lean" data-pivot="0,0" transform="rotate(${lean} 0 0)">
      ${leg('L')} ${leg('R')}
      ${torso}${knit}
      ${armG('L')}
      ${scarf}${fringe}
      ${armG('R')}
      ${headGroup(view, expr)}
    </g>
  </g>`;
}

export function head({ view = 'front', expr = 'neutral' } = {}) {
  return `<g class="${ID}-head" data-char="${ID}" data-view="${view}" transform="translate(0 ${-HEAD_TOP})">${headGroup(view, expr)}</g>`;
}

export const META = { name: NAME, scale: 1.0, artHeight: H, headTop: HEAD_TOP, chin: CHIN };
