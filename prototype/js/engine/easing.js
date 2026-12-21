// Easing functions used by timeline tracks.
// Each takes u in [0,1] and returns the eased value in [0,1].

export const linear = (u) => u;

export const quadIn = (u) => u * u;
export const quadOut = (u) => u * (2 - u);
export const quadInOut = (u) => (u < 0.5 ? 2 * u * u : -1 + (4 - 2 * u) * u);

export const cubicIn = (u) => u * u * u;
export const cubicOut = (u) => 1 + --u * u * u;
export const cubicInOut = (u) => (u < 0.5 ? 4 * u * u * u : 1 + 4 * --u * u * u);

export const sineInOut = (u) => 0.5 - 0.5 * Math.cos(Math.PI * u);
export const sineOut = (u) => Math.sin((Math.PI * u) / 2);

export const backOut = (u) => {
  const c = 1.70158;
  return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2);
};

export const ease = {
  linear,
  quadIn,
  quadOut,
  quadInOut,
  cubicIn,
  cubicOut,
  cubicInOut,
  sineInOut,
  sineOut,
  backOut,
};
