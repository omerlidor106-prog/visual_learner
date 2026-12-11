// About how much making pictures will cost, before the person decides to prepare them all.
// Tokens: what goes in is measured from the real request text (about 2.5 characters per
// token, a safe guess for Hebrew); what comes out starts from a guess per level and then
// learns from the real answers on this device (setting aiOut). Prices: the default models
// of each company, in US dollars per million tokens, from the companies' own price pages
// on Dec 11, 2026. A model not listed here (one the person typed in) gets no price.
// The person's own Claude account has no price: it uses their Claude plan.

import { settings } from '../reader/store/settings.js';
import { systemPrompt, userPrompt } from './prompt.js';

const OUT_GUESS = { 1: 1800, 2: 2600, 3: 3800, 4: 5500 };

const PRICES = {
  'claude-sonnet-5-5': [2, 10],
  'claude-haiku-5-5': [0.1, 0.5],
  'gpt-6.1-terra': [1, 5],
  'gpt-6-luna': [0.1, 0.5],
  'gemini-3.8-flash': (now) => (now < new Date('2027-01-01T00:00:00Z') ? [0.75, 3.75] : [1.5, 7.5]),
  'gemini-3.5-flash-lite': [0.3, 2.5],
};

/** [input, output] dollars per million tokens, or null when the model's price isn't known. */
export function priceOf(model, now = new Date()) {
  const p = PRICES[model];
  return typeof p === 'function' ? p(now) : p || null;
}

/** About how many tokens one section's picture takes: { input, output }. */
export function tokensFor(section, request) {
  const chars = systemPrompt().length + userPrompt(section, request).length;
  const learned = (settings.get('aiOut') || {})[request.level];
  return { input: Math.ceil(chars / 2.5), output: Math.round(learned || OUT_GUESS[request.level] || 4000) };
}

/** Remember how many tokens an answer really used (a running average per level). */
export function learnOutput(level, output) {
  if (!output) return;
  const all = { ...(settings.get('aiOut') || {}) };
  all[level] = all[level] ? all[level] * 0.6 + output * 0.4 : output;
  settings.set('aiOut', all);
}

/**
 * The estimate for making these sections' pictures with this model.
 * @returns {{ input: number, output: number, dollars: number | null }}
 */
export function estimateCost(sections, request, model, now) {
  let input = 0;
  let output = 0;
  for (const sec of sections) {
    const tk = tokensFor(sec, request);
    input += tk.input;
    output += tk.output;
  }
  const p = model ? priceOf(model, now) : null;
  return { input, output, dollars: p ? (input * p[0] + output * p[1]) / 1e6 : null };
}
