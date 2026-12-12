// About how much making pictures costs with a paid Gemini key (a free key costs nothing).
// Tokens: what goes in is measured from the real request text (about 2.5 characters per
// token, a safe guess for Hebrew); what comes out starts from a guess per level and then
// learns from the real answers on this device (setting aiOut). Prices: Gemini's default
// models, in US dollars per million tokens, from Google's price page on Dec 11, 2026.
// A model not listed here (one the person typed in) gets no price.
// The month's spending (setting aiSpent) is counted from the real answers, and the app
// stops asking once it reaches the limit set in Settings (setting aiLimit).

import { settings } from '../reader/store/settings.js';
import { systemPrompt, userPrompt } from './prompt.js';

const OUT_GUESS = { 1: 1800, 2: 2600, 3: 3800, 4: 5500 };

const PRICES = {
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

// ---- the month's spending, for a paid key ----

const monthOf = (now = new Date()) => now.toISOString().slice(0, 7);

/** Dollars spent this calendar month (as counted on this device). */
export function spentThisMonth(now) {
  const s = settings.get('aiSpent') || {};
  return s.month === monthOf(now) ? s.dollars || 0 : 0;
}

/** Count what a real answer cost. A model with no known price is counted at the main model's price. */
export function addSpent(model, usage, now = new Date()) {
  if (!usage) return;
  const p = priceOf(model, now) || priceOf('gemini-3.8-flash', now);
  const dollars = ((usage.input || 0) * p[0] + (usage.output || 0) * p[1]) / 1e6;
  settings.set('aiSpent', { month: monthOf(now), dollars: spentThisMonth(now) + dollars });
}

/** With a paid key: has this month's spending reached the limit? */
export function overLimit(now) {
  const limit = Number(settings.get('aiLimit'));
  return settings.get('aiPaid') && limit >= 0 && spentThisMonth(now) >= limit;
}
