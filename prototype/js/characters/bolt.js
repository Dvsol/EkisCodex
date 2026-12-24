// BOLT — original supporting character: a small floating robot cat.
// Acts as Mira's companion. Expressions live on a screen face, so expression
// swaps are cheap and readable at any camera distance.
//
// Local coordinate system: origin at body centre. Art spans roughly
// x -80..80, y -90..66 (antenna glow to thruster glow).
//
// Joints: spin (full-body turn), lean (tilt)
// Expressions: neutral, happy, angry, sad, shocked

import { OUT, ell, rrect, path } from '../engine/svg.js';

export const BOLT_COLORS = {
  outline: OUT,
  body: '#ffc93c',
  bodyBack: '#e8a91f',
  belly: '#fff3d6',
  screen: '#241b3a',
  eye: '#4be0ff',
  earIn: '#ff9f1c',
  glow: '#4be0ff',
  dark: '#17324a',
};

export const BOLT_META = {
  name: 'Bolt',
  role: 'Supporting character (robot cat)',
  artWidth: 160,
  scale: 1.05,
  hoverY: 470,
  expressions: ['neutral', 'happy', 'angry', 'sad', 'shocked'],
};

const B = BOLT_COLORS;

function screenFace(expr) {
  // Screen interior spans roughly x -40..40, y -34..20
  switch (expr) {
    case 'happy':
      return `
        <path d="M -30 -8 Q -21 -20 -12 -8" stroke="${B.eye}" stroke-width="6" fill="none" stroke-linecap="round"/>
        <path d="M 12 -8 Q 21 -20 30 -8" stroke="${B.eye}" stroke-width="6" fill="none" stroke-linecap="round"/>
        <path d="M -12 6 Q 0 17 12 6" stroke="${B.eye}" stroke-width="5.5" fill="none" stroke-linecap="round"/>`;
    case 'angry':
      return `
        <line x1="-31" y1="-18" x2="-11" y2="-7" stroke="${B.eye}" stroke-width="7" stroke-linecap="round"/>
        <line x1="31" y1="-18" x2="11" y2="-7" stroke="${B.eye}" stroke-width="7" stroke-linecap="round"/>
        <path d="M -11 11 Q 0 4 11 11" stroke="${B.eye}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    case 'sad':
      return `
        <path d="M -30 -14 Q -21 -5 -12 -14" stroke="${B.eye}" stroke-width="6" fill="none" stroke-linecap="round"/>
        <path d="M 12 -14 Q 21 -5 30 -14" stroke="${B.eye}" stroke-width="6" fill="none" stroke-linecap="round"/>
        <path d="M -10 12 Q 0 5 10 12" stroke="${B.eye}" stroke-width="5" fill="none" stroke-linecap="round"/>
        <rect x="33" y="-2" width="7" height="7" fill="${B.eye}" opacity="0.9"/>`;
    case 'shocked':
      return `
        <circle cx="-21" cy="-10" r="9.5" fill="${B.eye}"/>
        <circle cx="21" cy="-10" r="9.5" fill="${B.eye}"/>
        <circle cx="0" cy="11" r="6" fill="${B.eye}"/>`;
    default:
      return `
        <rect x="-30" y="-19" width="15" height="24" rx="7" fill="${B.eye}"/>
        <rect x="15" y="-19" width="15" height="24" rx="7" fill="${B.eye}"/>
        <line x1="-8" y1="9" x2="8" y2="9" stroke="${B.eye}" stroke-width="5" stroke-linecap="round"/>`;
  }
}

/** Build Bolt as an SVG markup string. */
export function buildBolt({ expression = 'neutral' } = {}) {
  const exprs = BOLT_META.expressions;
  const groups = exprs
    .map((e) => {
      const hidden = e === expression ? '' : ' style="display:none"';
      return `<g data-expr="${e}"${hidden}>${screenFace(e)}</g>`;
    })
    .join('');

  return `<g class="bolt" data-char="bolt">
    <g data-j="lean" data-pivot="0,0">
      <g data-j="spin" data-pivot="0,0">
        <!-- tail -->
        ${path('M -54 10 C -74 6 -82 -8 -74 -22 C -70 -14 -62 -8 -52 -6 Z', B.body, 3.5)}
        <!-- ears -->
        ${path('M -46 -44 L -34 -74 L -14 -52 Z', B.body, 3.5)}
        ${path('M 46 -44 L 34 -74 L 14 -52 Z', B.body, 3.5)}
        ${path('M -40 -48 L -33 -64 L -22 -52 Z', B.earIn, 2.4)}
        ${path('M 40 -48 L 33 -64 L 22 -52 Z', B.earIn, 2.4)}
        <!-- antenna -->
        <line x1="0" y1="-54" x2="0" y2="-78" stroke="${OUT}" stroke-width="5" stroke-linecap="round"/>
        <circle cx="0" cy="-84" r="11" fill="${B.glow}" opacity="0.28"/>
        <circle cx="0" cy="-84" r="6.5" fill="${B.glow}" stroke="${OUT}" stroke-width="3"/>
        <!-- body -->
        ${rrect(-58, -46, 116, 96, 36, B.body, 4)}
        ${path('M -34 24 C -20 34 20 34 34 24 C 30 40 -30 40 -34 24 Z', B.belly, 3)}
        <!-- side fins -->
        ${rrect(-72, -14, 20, 34, 9, B.earIn, 3.5)}
        ${rrect(52, -14, 20, 34, 9, B.earIn, 3.5)}
        <!-- screen face -->
        ${rrect(-42, -36, 84, 58, 15, B.screen, 3.5)}
        ${groups}
        <!-- thrusters -->
        ${path('M -34 44 L -20 44 L -24 56 L -30 56 Z', '#8d97a8', 3)}
        ${path('M 34 44 L 20 44 L 24 56 L 30 56 Z', '#8d97a8', 3)}
        <ellipse cx="0" cy="62" rx="26" ry="8" fill="${B.glow}" opacity="0.55"/>
        <ellipse cx="0" cy="62" rx="14" ry="4.5" fill="#eaffff" opacity="0.85"/>
      </g>
    </g>
  </g>`;
}

/** Hover bob + gentle tilt, driven by time (procedural action). */
export function boltHover(t) {
  return {
    y: 8 * Math.sin(t * 2.1),
    tilt: 3.5 * Math.sin(t * 1.4),
    x: 5 * Math.sin(t * 0.9),
  };
}
