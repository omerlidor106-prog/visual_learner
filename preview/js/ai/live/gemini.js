// Adapter for Google Gemini with the person's own API key, straight from the browser.
// generateContent, plain fetch, answer asked for as JSON.

import { AiError, postJSON } from './http.js';

export const gemini = {
  id: 'gemini',
  label: 'Gemini (Google)',
  keyPage: 'https://aistudio.google.com/apikey',
  defaultModel: 'gemini-3.8-flash',
  cheapModel: 'gemini-3.5-flash-lite',
  needsKey: true,

  async complete({ key, model, system, user, maxTokens = 8000, signal }) {
    if (!key) throw new AiError('key', 'no key');
    if (!/^[\w.-]+$/.test(model)) throw new AiError('bad', 'model name');
    const body = {
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [{ text: user }] }],
      generationConfig: { maxOutputTokens: maxTokens, responseMimeType: 'application/json' },
    };
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
    const r = await postJSON(url, { 'x-goog-api-key': key }, body, signal);
    if (r.promptFeedback && r.promptFeedback.blockReason) throw new AiError('refused', r.promptFeedback.blockReason);
    const cand = (r.candidates || [])[0];
    if (!cand) throw new AiError('bad', 'no answer');
    if (cand.finishReason === 'SAFETY' || cand.finishReason === 'PROHIBITED_CONTENT') throw new AiError('refused', cand.finishReason);
    if (cand.finishReason === 'MAX_TOKENS') throw new AiError('cut', 'answer too long');
    const text = ((cand.content && cand.content.parts) || []).filter((p) => !p.thought).map((p) => p.text || '').join('');
    const u = r.usageMetadata || {};
    return { text, usage: { input: u.promptTokenCount || 0, output: (u.candidatesTokenCount || 0) + (u.thoughtsTokenCount || 0) } };
  },
};
