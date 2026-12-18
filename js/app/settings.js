// The visual learner's settings: the reading engine's own (js/reader/store/settings.js,
// loaded from the reader app's site, see js/reader/README.md), plus this app's own
// settings below. Import settings from here (not from the engine) so these always exist.
// The storage is this app's own: <html data-store="visual-learner"> in index.html.

import { settings } from '../reader/store/settings.js';

settings.addDefaults({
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
});

export { settings };
