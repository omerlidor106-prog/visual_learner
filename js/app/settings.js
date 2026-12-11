// The person's preferences (speed, where the divider sits), kept on this device only.

const KEY = 'visual-learner.settings.v1';
const DEFAULTS = { rate: 1, split: 0.5 };

let state = { ...DEFAULTS };
try { state = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) { /* private mode */ }

export const settings = {
  get: (k) => state[k],
  set(k, v) {
    state[k] = v;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage blocked */ }
  },
};
