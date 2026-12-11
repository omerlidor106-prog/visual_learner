// Adapter for Anthropic (Claude) with the person's own API key, straight from the
// browser (no server of ours in between). Messages API, plain fetch.

import { AiError, postJSON } from './http.js';

// Models that take `output_config.effort` (Claude 4.6 and later).
const HAS_EFFORT = /^claude-(opus|sonnet|haiku|fable|mythos)-(5|4-[6-9])/;
// Models that may decline for safety and support a server-side fallback model.
const HAS_FALLBACK = /^claude-(opus-5-5|opus-5|sonnet-5-5|fable-5)/;

export const anthropic = {
  id: 'anthropic',
  label: 'Claude (Anthropic)',
  keyPage: 'https://platform.claude.com/settings/keys',
  defaultModel: 'claude-sonnet-5-5',
  cheapModel: 'claude-haiku-5-5',
  needsKey: true,

  async complete({ key, model, system, user, maxTokens = 8000, effort = 'low', signal }) {
    if (!key) throw new AiError('key', 'no key');
    const headers = {
      'x-api-key': key,
      'anthropic-version': '2026-10-21',
      'anthropic-dangerous-direct-browser-access': 'true',
    };
    const body = { model, max_tokens: maxTokens, system, messages: [{ role: 'user', content: user }] };
    if (HAS_EFFORT.test(model)) body.output_config = { effort };
    if (HAS_FALLBACK.test(model)) {
      headers['anthropic-beta'] = 'server-side-fallback-2026-07-01';
      body.fallbacks = 'default';
    }
    const r = await postJSON('https://api.anthropic.com/v1/messages', headers, body, signal);
    if (r.stop_reason === 'refusal') throw new AiError('refused', 'declined');
    const text = (r.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('');
    if (r.stop_reason === 'max_tokens') throw new AiError('cut', 'answer too long');
    return { text, usage: { input: (r.usage && r.usage.input_tokens) || 0, output: (r.usage && r.usage.output_tokens) || 0 } };
  },
};
