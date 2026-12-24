// FX library — action effects, motion lines, particles, environmental reactions.
//
// Every effect is pure SVG markup + a driver function:
//   body(type, params)      -> markup string (hidden until driven)
//   drive(el, type, params, u, time)
//     u    = progress 0..1 across the effect's time window
//     time = absolute scene time (for looping ambient motion)
// Elements are found once and cached on the element itself.

import { starPoints } from './svg.js';

// ------------------------------------------------------------ builders

function body(type, p = {}) {
  switch (type) {
    case 'windStreaks': {
      const n = p.count ?? 8;
      let out = '';
      for (let i = 0; i < n; i++) {
        const y = 180 + ((i * 137) % 760);
        const len = 140 + ((i * 71) % 260);
        out += `<path data-part="${i}" d="M 0 0 L ${len} 0" stroke="${p.color ?? '#ffffff'}"
          stroke-width="${4 + (i % 3) * 2}" stroke-linecap="round" opacity="0"
          transform="translate(-400 ${y})"/>`;
      }
      return out;
    }
    case 'speedBurst': {
      const n = p.count ?? 10;
      let out = '';
      for (let i = 0; i < n; i++) {
        const len = 120 + ((i * 97) % 300);
        out += `<path data-part="${i}" d="M 0 0 L ${len} 0" stroke="#fff3cf"
          stroke-width="${5 + (i % 3) * 2}" stroke-linecap="round" opacity="0"
          transform="translate(-500 ${150 + ((i * 149) % 800)}) rotate(${p.angle ?? 6})"/>`;
      }
      return out;
    }
    case 'dustPuff': {
      const n = p.count ?? 7;
      let out = '';
      for (let i = 0; i < n; i++) {
        out += `<circle data-part="${i}" cx="${p.cx ?? 0}" cy="${p.cy ?? 0}" r="${10 + (i % 3) * 6}" fill="#e8d5c0" opacity="0"/>`;
      }
      return out;
    }
    case 'impactStar': {
      const s = p.scale ?? 1;
      return `
        <g data-part="star" opacity="0" transform="translate(${p.cx ?? 0} ${p.cy ?? 0}) scale(${s})">
          <polygon points="${starPoints(0, 0, 54, 22)}" fill="#ffd166" stroke="#2b1b3d" stroke-width="5" stroke-linejoin="round"/>
          <polygon points="${starPoints(0, 0, 26, 11)}" fill="#fff3cf"/>
        </g>
        <g data-part="lines" opacity="0" transform="translate(${p.cx ?? 0} ${p.cy ?? 0})">
          <path d="M -78 -34 L -110 -50" stroke="#fff3cf" stroke-width="7" stroke-linecap="round"/>
          <path d="M 78 -34 L 112 -48" stroke="#fff3cf" stroke-width="7" stroke-linecap="round"/>
          <path d="M 0 -74 L 0 -112" stroke="#fff3cf" stroke-width="7" stroke-linecap="round"/>
          <path d="M -56 54 L -80 84" stroke="#fff3cf" stroke-width="6" stroke-linecap="round"/>
          <path d="M 56 54 L 82 84" stroke="#fff3cf" stroke-width="6" stroke-linecap="round"/>
        </g>`;
    }
    case 'sparkles': {
      const n = p.count ?? 6;
      let out = '';
      for (let i = 0; i < n; i++) {
        out += `<polygon data-part="${i}" points="${starPoints(0, 0, 16, 6.5)}"
          fill="#fff3cf" stroke="#ffd166" stroke-width="3" opacity="0"/>`;
      }
      return out;
    }
    case 'emotePop': {
      const kind = p.kind ?? 'heart';
      const shape =
        kind === 'heart'
          ? `<path d="M 0 26 C -34 4 -34 -18 -16 -26 C -6 -30 0 -22 0 -16 C 0 -22 6 -30 16 -26 C 34 -18 34 4 0 26 Z"
               fill="#ff5d73" stroke="#2b1b3d" stroke-width="5" stroke-linejoin="round"/>`
          : kind === 'excl'
          ? `<g><rect x="-9" y="-40" width="18" height="46" rx="9" fill="#ff5d73" stroke="#2b1b3d" stroke-width="5"/>
             <circle cy="26" r="11" fill="#ff5d73" stroke="#2b1b3d" stroke-width="5"/></g>`
          : `<polygon points="${starPoints(0, 0, 34, 14)}" fill="#ffd166" stroke="#2b1b3d" stroke-width="5" stroke-linejoin="round"/>`;
      return `<g data-part="icon" opacity="0" transform="translate(${p.cx ?? 0} ${p.cy ?? 0})">${shape}</g>`;
    }
    case 'motionArc': {
      const [x0, y0] = p.from ?? [0, 0];
      const [ax, ay] = p.apex ?? [100, -100];
      const [x1, y1] = p.to ?? [200, 0];
      const cx = 2 * ax - (x0 + x1) / 2;
      const cy = 2 * ay - (y0 + y1) / 2;
      return `
        <path data-part="arc" d="M ${x0} ${y0} Q ${cx} ${cy} ${x1} ${y1}" fill="none"
          stroke="#ffd98f" stroke-width="9" stroke-linecap="round" pathLength="100"
          stroke-dasharray="100" stroke-dashoffset="100" opacity="0"/>
        <path data-part="spark" d="M ${x0} ${y0} Q ${cx} ${cy} ${x1} ${y1}" fill="none"
          stroke="#fff8ee" stroke-width="3.5" stroke-linecap="round" pathLength="100"
          stroke-dasharray="4 12" stroke-dashoffset="100" opacity="0"/>`;
    }
    case 'debris': {
      const n = p.count ?? 5;
      const colors = ['#8a5a44', '#ffb25e', '#6f4a8f', '#e2555f', '#c08552'];
      let out = '';
      for (let i = 0; i < n; i++) {
        const c = colors[i % colors.length];
        out += i % 2 === 0
          ? `<rect data-part="${i}" x="-9" y="-7" width="18" height="14" rx="3" fill="${c}" stroke="#2b1b3d" stroke-width="3" opacity="0"/>`
          : `<polygon data-part="${i}" points="0,-11 10,8 -10,8" fill="${c}" stroke="#2b1b3d" stroke-width="3" stroke-linejoin="round" opacity="0"/>`;
      }
      return out;
    }
    case 'ambientMotes': {
      const n = p.count ?? 16;
      let out = '';
      for (let i = 0; i < n; i++) {
        const x = 60 + ((i * 173) % 1800);
        const y = 80 + ((i * 271) % 920);
        const r = 2.5 + (i % 3) * 1.6;
        out += `<circle data-part="${i}" cx="${x}" cy="${y}" r="${r}" fill="${p.color ?? '#fff3cf'}" opacity="0.55"/>`;
      }
      return out;
    }
    default:
      return '';
  }
}

// ------------------------------------------------------------ drivers

function parts(el) {
  if (!el._fxParts) el._fxParts = Array.from(el.querySelectorAll('[data-part]'));
  return el._fxParts;
}

function drive(el, type, p, u, time) {
  const ps = parts(el);
  el.style.display = '';
  switch (type) {
    case 'windStreaks': {
      const fade = Math.sin(Math.PI * Math.min(1, Math.max(0, u)));
      ps.forEach((s, i) => {
        const speed = 1500 + (i % 4) * 420;
        const span = 2500;
        const x = ((time * speed + i * 613) % span) - 700;
        const y = 180 + ((i * 137) % 760) + Math.sin(time * 2 + i) * 14;
        s.setAttribute('transform', `translate(${x.toFixed(0)} ${y.toFixed(0)})`);
        s.setAttribute('opacity', (fade * (0.35 + (i % 3) * 0.2) * (p.opacity ?? 1)).toFixed(2));
      });
      break;
    }
    case 'speedBurst': {
      const fade = Math.sin(Math.PI * Math.min(1, Math.max(0, u)));
      ps.forEach((s, i) => {
        const len = 120 + ((i * 97) % 300);
        const span = 2600;
        const x = ((time * (2400 + (i % 3) * 700) + i * 731) % span) - 700;
        const y = 150 + ((i * 149) % 800);
        s.setAttribute('transform', `translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${p.angle ?? 6})`);
        s.setAttribute('opacity', (fade * (0.5 + (i % 3) * 0.18)).toFixed(2));
      });
      break;
    }
    case 'dustPuff': {
      const cx = p.cx ?? 0;
      const cy = p.cy ?? 0;
      const eu = Math.min(1, Math.max(0, u));
      ps.forEach((c, i) => {
        const spread = ((i * 47) % 100) / 100 - 0.5;
        const rise = 46 + (i % 3) * 22;
        const r = (10 + (i % 3) * 6) * (0.5 + 1.7 * eu);
        const x = cx + spread * 190 * eu;
        const y = cy - rise * eu * eu + spread * 26;
        c.setAttribute('cx', x.toFixed(1));
        c.setAttribute('cy', y.toFixed(1));
        c.setAttribute('r', r.toFixed(1));
        c.setAttribute('opacity', (0.75 * (1 - eu) * (1 - eu)).toFixed(3));
      });
      break;
    }
    case 'impactStar': {
      const eu = Math.min(1, Math.max(0, u));
      const pop = eu < 0.3 ? eu / 0.3 : 1 - (eu - 0.3) * 0.9;
      const s = Math.max(0.05, pop);
      const star = ps.find((x) => x.dataset.part === 'star');
      const lines = ps.find((x) => x.dataset.part === 'lines');
      if (star) {
        star.setAttribute('transform', `translate(${p.cx ?? 0} ${p.cy ?? 0}) scale(${(p.scale ?? 1) * s}) rotate(${(eu * 24).toFixed(1)})`);
        star.setAttribute('opacity', eu < 0.85 ? '1' : ((1 - eu) / 0.15).toFixed(2));
      }
      if (lines) {
        lines.setAttribute('opacity', (eu < 0.5 ? 1 : Math.max(0, (1 - eu) / 0.5)).toFixed(2));
      }
      break;
    }
    case 'sparkles': {
      const cx = p.cx ?? 0;
      const cy = p.cy ?? 0;
      const eu = Math.min(1, Math.max(0, u));
      ps.forEach((s, i) => {
        const phase = ((i * 61) % 100) / 100;
        const k = (eu * 1.6 + phase) % 1;
        const ang = (i / ps.length) * Math.PI * 2 + time * 0.6;
        const dist = 34 + phase * 74 + eu * 30;
        const x = cx + Math.cos(ang) * dist;
        const y = cy + Math.sin(ang) * dist * 0.7 - eu * 40;
        const sc = Math.sin(Math.PI * k);
        s.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sc.toFixed(3)})`);
        s.setAttribute('opacity', sc.toFixed(3));
      });
      break;
    }
    case 'emotePop': {
      const eu = Math.min(1, Math.max(0, u));
      const icon = ps[0];
      if (!icon) break;
      const s = eu < 0.3 ? 0.2 + (eu / 0.3) * 1.05 : 1.25 - (eu - 0.3) * 0.35;
      const y = (p.cy ?? 0) - 70 * eu;
      icon.setAttribute('transform', `translate(${p.cx ?? 0} ${y.toFixed(1)}) scale(${s.toFixed(3)})`);
      icon.setAttribute('opacity', eu > 0.8 ? ((1 - eu) / 0.2).toFixed(2) : '1');
      break;
    }
    case 'motionArc': {
      const eu = Math.min(1, Math.max(0, u));
      const draw = Math.min(1, eu * 1.7);
      const fade = eu > 0.72 ? Math.max(0, (1 - eu) / 0.28) : 1;
      const arc = ps.find((x) => x.dataset.part === 'arc');
      const spark = ps.find((x) => x.dataset.part === 'spark');
      if (arc) {
        arc.setAttribute('stroke-dashoffset', (100 * (1 - draw)).toFixed(1));
        arc.setAttribute('opacity', (0.85 * fade).toFixed(2));
      }
      if (spark) {
        spark.setAttribute('stroke-dashoffset', (100 * (1 - draw) - time * 30 % 16).toFixed(1));
        spark.setAttribute('opacity', (0.9 * fade).toFixed(2));
      }
      break;
    }
    case 'debris': {
      const eu = Math.min(1, Math.max(0, u));
      const cx = p.cx ?? 0;
      const cy = p.cy ?? 0;
      ps.forEach((chip, i) => {
        const ang = -Math.PI * (0.15 + (i / ps.length) * 0.7) - (i % 2) * 0.4;
        const dist = 190 * eu * (1 - 0.45 * eu) * (0.6 + ((i * 37) % 50) / 80);
        const x = cx + Math.cos(ang) * dist * (i % 2 ? -1 : 1);
        const y = cy + Math.sin(ang) * dist - 40 * Math.sin(Math.PI * eu);
        const rot = (i % 2 ? -1 : 1) * (i * 140 + 520) * eu;
        chip.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)})`);
        chip.setAttribute('opacity', eu > 0.75 ? Math.max(0, (1 - eu) / 0.25).toFixed(2) : '1');
      });
      break;
    }
    case 'ambientMotes': {
      ps.forEach((m, i) => {
        const bx = 60 + ((i * 173) % 1800);
        const by = 80 + ((i * 271) % 920);
        const x = bx + 34 * Math.sin(time * 0.5 + i * 1.7);
        const y = by + 26 * Math.sin(time * 0.34 + i * 2.4);
        m.setAttribute('cx', x.toFixed(1));
        m.setAttribute('cy', y.toFixed(1));
      });
      break;
    }
    default:
      el.style.display = 'none';
  }
}

/** Markup for a scene FX definition (hidden until its window opens). */
export function fxMarkup(def, index) {
  return `<g data-fx-i="${index}" data-fx-type="${def.type}" style="display:none">${body(def.type, def.params)}</g>`;
}

/** Drive one mounted FX element for the current time. */
export function driveFx(el, def, t) {
  if (t < def.from || t > def.to) {
    el.style.display = 'none';
    return;
  }
  const u = (t - def.from) / Math.max(1e-6, def.to - def.from);
  drive(el, def.type, def.params ?? {}, u, t);
}
