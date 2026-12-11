// Adapter for "my Claude account": when the app runs as a Claude page (an artifact on
// claude.ai), the page can ask Claude through the viewer's own Claude plan, with no key
// at all. The first request asks the person's permission once. Anywhere else (the
// GitHub site) this adapter is simply not available.

import { AiError } from './http.js';

let ns = null;
function sampler() {
  if (!ns) ns = (typeof window !== 'undefined' && window.claude && window.claude.use) ? window.claude.use('sample').catch(() => null) : Promise.resolve(null);
  return ns;
}

/** Is the app running somewhere that offers "ask Claude with my account"? (quick check) */
export const inClaudePage = () => typeof window !== 'undefined' && !!(window.claude && window.claude.use);

export const claudeAccount = {
  id: 'claude-account',
  label: 'Claude (my Claude account)',
  keyPage: '',
  defaultModel: '',
  cheapModel: '',
  needsKey: false,
  available: inClaudePage,

  async complete({ system, user, tier = 'default', signal }) {
    const sample = await sampler();
    if (!sample) throw new AiError('key', 'not available here');
    let r;
    try {
      // No answer in 3 minutes (for example a permission prompt nobody saw) counts as a failure,
      // so the Upgrade button comes back instead of waiting for ever.
      let timer;
      const late = new Promise((_, reject) => { timer = setTimeout(() => reject({ code: 'timeout', message: 'no answer from Claude' }), 180000); });
      try { r = await Promise.race([sample(system + '\n\n' + user, { modelTier: tier, signal }), late]); }
      finally { clearTimeout(timer); }
    } catch (e) {
      if (e && e.name === 'AbortError') throw e;
      const code = e && e.code;
      if (code === 'not_granted') throw new AiError('key', 'permission not given');
      if (code === 'rate_limited') throw new AiError('quota', e.message);
      if (code === 'refused' || code === 'policy') throw new AiError('refused', e.message);
      throw new AiError('net', (e && e.message) || String(e));
    }
    if (r && r.truncated) throw new AiError('cut', 'answer too long');
    // Usage isn't reported here; a rough count keeps the "used so far" line meaningful.
    const est = (s) => Math.round(String(s || '').length / 3.5);
    return { text: (r && r.text) || '', usage: { input: est(system) + est(user), output: est(r && r.text) } };
  },
};
