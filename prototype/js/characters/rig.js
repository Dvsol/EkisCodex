// Generic puppet-rig mount (v2 — adds head squash & stretch).
//
// Any character SVG built with
//   <g data-j="jointName" data-pivot="px,py"> ...nested joints... </g>
// and expression groups
//   <g data-expr="happy"> ... </g>
// can be driven by the returned controller:
//   rig.setJoint(name, deg, lift?)   rotate a joint (optionally lift it)
//   rig.applyPose(poseObject)        apply a pose's joint angles
//     extra pose keys: lean, liftR, liftL, neckSX, neckSY (head squash)
//   rig.setExpression(name)          swap the visible expression group
//   rig.setBlink(on)                 eyelid overlay
//   rig.setRoot(x, y, scale, opts)   place the character in world space

export function mountRig(root) {
  const joints = new Map();
  root.querySelectorAll('[data-j]').forEach((el) => {
    const [px, py] = el.dataset.pivot.split(',').map(Number);
    joints.set(el.dataset.j, { el, px, py });
  });
  const exprGroups = Array.from(root.querySelectorAll('[data-expr]'));
  const blink = root.querySelector('[data-blink]');
  const current = { hipR: 0, hipL: 0, neck: 0, neckSX: 1, neckSY: 1 };

  const applyNeck = () => {
    const j = joints.get('neck');
    if (!j) return;
    const { px, py } = j;
    j.el.setAttribute(
      'transform',
      `translate(${px} ${py}) rotate(${current.neck.toFixed(2)}) scale(${current.neckSX.toFixed(3)} ${current.neckSY.toFixed(3)}) translate(${-px} ${-py})`
    );
  };

  const setJoint = (name, deg, lift = 0) => {
    const j = joints.get(name);
    if (!j) return;
    if (name === 'neck') {
      current.neck = deg;
      applyNeck();
      return;
    }
    const liftPart = lift ? `translate(0 ${(-lift).toFixed(2)}) ` : '';
    j.el.setAttribute('transform', `${liftPart}rotate(${deg.toFixed(2)} ${j.px} ${j.py})`);
  };

  return {
    el: root,
    joints,

    setJoint,

    applyPose(pose) {
      for (const [key, val] of Object.entries(pose)) {
        if (key === 'lean') {
          const j = joints.get('lean');
          if (j) j.el.setAttribute('transform', `rotate(${val.toFixed(2)} ${j.px} ${j.py})`);
        } else if (key === 'liftR') {
          current.hipR = pose.hipR ?? current.hipR;
          setJoint('hipR', current.hipR, val);
        } else if (key === 'liftL') {
          current.hipL = pose.hipL ?? current.hipL;
          setJoint('hipL', current.hipL, val);
        } else if (key === 'neckSX') {
          current.neckSX = val;
          applyNeck();
        } else if (key === 'neckSY') {
          current.neckSY = val;
          applyNeck();
        } else {
          if (key === 'hipR') current.hipR = val;
          if (key === 'hipL') current.hipL = val;
          setJoint(key, val, 0);
        }
      }
    },

    setExpression(name) {
      for (const g of exprGroups) {
        g.style.display = g.dataset.expr === name ? '' : 'none';
      }
    },

    setBlink(on) {
      if (blink) blink.setAttribute('opacity', on ? '1' : '0');
    },

    setRoot(x, y, scale = 1, { squashX = 1, squashY = 1, rotate = 0 } = {}) {
      const rot = rotate ? ` rotate(${rotate} 0 0)` : '';
      root.setAttribute(
        'transform',
        `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${(scale * squashX).toFixed(4)} ${(scale * squashY).toFixed(4)})${rot}`
      );
    },
  };
}
