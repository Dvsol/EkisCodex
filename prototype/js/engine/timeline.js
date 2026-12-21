// Timeline primitives: keyframed numeric tracks, discrete state tracks,
// and a Timeline container that samples everything at a given time t (seconds).

import { linear, cubicInOut } from './easing.js';

/**
 * Track: keyframed numeric values.
 * keys: [{ t, v, ease? }] sorted by t. The ease of a key applies to the
 * segment that ENDS at that key. Default ease: cubicInOut.
 */
export class Track {
  constructor(keys, defaultEase = cubicInOut) {
    this.keys = keys.slice().sort((a, b) => a.t - b.t);
    this.defaultEase = defaultEase;
    if (!this.keys.length) throw new Error('Track needs at least one key');
  }

  value(t) {
    const k = this.keys;
    if (t <= k[0].t) return k[0].v;
    if (t >= k[k.length - 1].t) return k[k.length - 1].v;
    let i = 0;
    while (i < k.length - 1 && k[i + 1].t <= t) i++;
    const a = k[i];
    const b = k[i + 1];
    const span = b.t - a.t;
    if (span <= 0) return b.v;
    const u = (t - a.t) / span;
    const fn = b.ease || this.defaultEase;
    return a.v + (b.v - a.v) * fn(u);
  }
}

/**
 * StateTrack: discrete values that switch at given times.
 * events: [{ t, v }] sorted by t. value(t) = last event with event.t <= t
 * (falls back to the first event's value), so scrubbing backwards works.
 */
export class StateTrack {
  constructor(events) {
    this.events = events.slice().sort((a, b) => a.t - b.t);
    if (!this.events.length) throw new Error('StateTrack needs at least one event');
  }

  value(t) {
    const e = this.events;
    if (t < e[0].t) return e[0].v;
    let i = 0;
    while (i < e.length - 1 && e[i + 1].t <= t) i++;
    return e[i].v;
  }
}

/**
 * Timeline: named tracks + state tracks + action windows.
 * Actions are procedural animations active inside [from, to] windows:
 * { name, from, to, ...params }. The player asks `activeActions(t)`.
 */
export class Timeline {
  constructor(duration) {
    this.duration = duration;
    this.tracks = {};
    this.states = {};
    this.actions = [];
  }

  track(name, keys, defaultEase) {
    this.tracks[name] = new Track(keys, defaultEase);
    return this;
  }

  state(name, events) {
    this.states[name] = new StateTrack(events);
    return this;
  }

  action(action) {
    this.actions.push(action);
    return this;
  }

  sample(name, t) {
    const tr = this.tracks[name];
    if (!tr) throw new Error(`Unknown track: ${name}`);
    return tr.value(t);
  }

  hasTrack(name) {
    return Boolean(this.tracks[name]);
  }

  stateAt(name, t) {
    const st = this.states[name];
    if (!st) throw new Error(`Unknown state: ${name}`);
    return st.value(t);
  }

  activeActions(t) {
    return this.actions.filter((a) => t >= a.from && t < a.to);
  }

  actionAt(name, t) {
    return this.actions.find((a) => a.name === name && t >= a.from && t < a.to) || null;
  }
}

export { linear };
