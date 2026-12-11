// Adapter for OpenAI (ChatGPT's company) with the person's own API key, straight from
// the browser. Responses API, plain fetch, answer asked for as JSON.

import { AiError, postJSON } from './http.js';

const REASONS = /^(gpt-6|gpt-5|o\d)/; // models that think first and take reasoning.effort

export const openai = {
  id: 'openai',
  label: 'ChatGPT (OpenAI)',
  keyPage: 'https://platform.openai.com/api-keys',
  defaultModel: 'gpt-6.1-terra',
  cheapModel: 'gpt-6-luna',
  needsKey: true,

  async complete({ key, model, system, user, maxTokens = 8000, effort = 'low', signal }) {
    if (!key) throw new AiError('key', 'no key');
    const body = { model, instructions: system, input: user, max_output_tokens: maxTokens, text: { format: { type: 'json_object' } } };
    if (REASONS.test(model)) body.reasoning = { effort };
    const r = await postJSON('https://api.openai.com/v1/responses', { authorization: 'Bearer ' + key }, body, signal);
    let text = '';
    for (const item of r.output || []) {
      if (item.type !== 'message') continue;
      for (const c of item.content || []) {
        if (c.type === 'refusal') throw new AiError('refused', c.refusal || 'declined');
        if (c.type === 'output_text') text += c.text;
      }
    }
    if (r.status === 'incomplete') throw new AiError('cut', (r.incomplete_details && r.incomplete_details.reason) || 'incomplete');
    const u = r.usage || {};
    return { text, usage: { input: u.input_tokens || 0, output: u.output_tokens || 0 } };
  },
};
