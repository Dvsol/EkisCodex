// Ember — production lead character (Direction A · EMBER).
// Art source: design/emberfig.mjs (approved direction board).
// All poses FK-verified planted (feet within ±5 art px of ground, transform-chain scan).
import { figure, head, PALETTE, EXPRS, ID, POSES } from '../../design/emberfig.mjs';

export const EMBER_META = {
  id: ID,
  name: 'Ember',
  role: 'lead',
  scale: 1.2,
  expressions: [...EXPRS],
  poses: ['stand', 'stride', 'gesture', 'braced', 'crouch', 'reach', 'hold', 'shock', 'point', 'relief', 'proud', 'joy'],
  palette: PALETTE,
};

// Pose keys: shoulderR/L, elbowR/L (emberfig armG), hipR/L, kneeR/L, lean, neck.
// Leg values FK-verified against emberfig's own leg math (feet ±5 art px of y=0).
export const EMBER_POSES = {
  ...POSES,
  // --- board poses (arms per board, legs re-planted) ---
  stand: { shoulderR: 6, elbowR: -4, shoulderL: -6, elbowL: 4, hipR: -3, kneeR: 3, hipL: 2, kneeL: -2, lean: 0 },
  stride: { shoulderR: 16, elbowR: -14, shoulderL: -18, elbowL: 10, hipR: -7, kneeR: 9, hipL: 6, kneeL: -6, lean: 2 },
  gesture: { shoulderR: -118, elbowR: -18, shoulderL: -14, elbowL: 18, hipR: -3, kneeR: 3, hipL: 2, kneeL: -2, lean: 2, neck: -4 },
  braced: { shoulderR: -46, elbowR: -96, shoulderL: 44, elbowL: 92, hipR: -3, kneeR: 3, hipL: 2, kneeL: -2, lean: 8, neck: -6 },
  // --- story poses ---
  crouch: { hipR: 16, kneeR: -26, hipL: -16, kneeL: 26, lean: 6, shoulderR: -44, elbowR: -34, shoulderL: -34, elbowL: -28, neck: 2 },
  reach: { hipR: -4, kneeR: 5, hipL: 3, kneeL: -3, lean: 4, shoulderR: -74, elbowR: -48, shoulderL: -44, elbowL: -38, neck: -4 },
  hold: { hipR: -3, kneeR: 3, hipL: 2, kneeL: -2, lean: 1, shoulderR: -52, elbowR: -78, shoulderL: -48, elbowL: -74, neck: 2 },
  shock: { hipR: -5, kneeR: 6, hipL: -4, kneeL: 5, lean: -9, shoulderR: 30, elbowR: 12, shoulderL: 27, elbowL: 10, neck: 8 },
  point: { hipR: -3, kneeR: 3, hipL: 2, kneeL: -2, lean: 3, shoulderR: -96, elbowR: -8, shoulderL: -8, elbowL: 6, neck: -3 },
  relief: { hipR: -2, kneeR: 2, hipL: -1, kneeL: 1, lean: -4, shoulderR: -6, elbowR: -4, shoulderL: -6, elbowL: 4, neck: 5 },
  proud: { hipR: -3, kneeR: 3, hipL: 2, kneeL: -2, lean: -3, shoulderR: -14, elbowR: -4, shoulderL: -14, elbowL: 4, neck: 3 },
  joy: { hipR: -4, kneeR: 4, hipL: -3, kneeL: 3, lean: -2, shoulderR: -118, elbowR: -28, shoulderL: 112, elbowL: 26, neck: 6 },
};

export function buildEmber({ view = 'front', pose = 'stand', expression = 'neutral' } = {}) {
  return figure({ view, pose, expr: expression, allExprs: true, poses: EMBER_POSES });
}

export function buildEmberHead({ view = 'front', expression = 'neutral' } = {}) {
  return head({ view, expr: expression, allExprs: true });
}
