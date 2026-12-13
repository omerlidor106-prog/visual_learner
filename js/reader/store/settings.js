// The person's preferences, kept on this device.
// ADAPTED copy (see js/reader/UPSTREAM.md): its own storage name, plus the visual app's
// own settings at the end of DEFAULTS (where the divider sits, the person's own AI key).

const KEY = 'visual-learner.settings.v1';

export const DEFAULTS = {
  rate: 1,
  mathLang: 'auto', // 'auto' | 'he' | 'en'
  voiceHe: '',
  voiceEn: '',
  fontSize: 19,
  autoScroll: true,
  autoStart: false,
  theme: 'auto', // 'auto' | 'light' | 'dark'
  uiLang: 'he', // 'he' | 'en'
  dockPinned: false,
  // visual app only:
  split: 0.5, // the text's share of the screen (side by side)
  splitTall: 0.4, // the same on a tall screen, text under the picture (Omer, Dec 13: the picture was too small on a phone)
  picText: 'auto', // how much text pictures show: 'auto' | 'full' | 'names' | 'none' (frame/host.js)
  aiProvider: 'auto', // 'auto' = Gemini (the try-out stand-in with ?tryout=1) | 'gemini' | 'tryout'
  aiKeys: {}, // { gemini: the person's own key }, kept on this device only
  aiPaid: false, // the person's Gemini key is on a paid plan (Google AI Studio billing)
  aiLimit: 2, // with a paid key: the most to spend per calendar month, in US dollars
  aiSpent: { month: '', dollars: 0 }, // about how much was spent this month (paid key only)
  aiModels: {}, // { provider: model name } (empty = the provider's suggested model)
  maxLevel: 3, // the highest picture level made without asking (0 simple only, no AI … 4 interactive)
  aiTimes: {}, // { level: seconds a picture took, on average }, for the time-left estimate
  aiOut: {}, // { level: tokens an answer took, on average }, for the cost estimate
  view: 'both', // which halves show: 'text' | 'both' | 'pics'
  aiUsed: { input: 0, output: 0 }, // tokens used so far, roughly, so the person can see it
};

let state = { ...DEFAULTS };
try { state = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) { /* private mode */ }

const listeners = new Set();

export const settings = {
  get: (k) => state[k],
  all: () => ({ ...state }),
  set(k, v) {
    if (state[k] === v) return;
    state[k] = v;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage full or blocked */ }
    for (const f of listeners) f(k, v);
  },
  onChange(f) { listeners.add(f); return () => listeners.delete(f); },
};
