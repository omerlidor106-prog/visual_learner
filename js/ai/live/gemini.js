// Adapter for Google Gemini with the person's own API key (free or paid, from Google AI
// Studio), straight from the browser: generateContent, plain fetch, answer asked for as JSON.
// Gemini 3 models "think" before answering; a picture needs little of that, so thinking is
// set to low, which makes answers much faster. If a model doesn't take that setting, the
// request is sent once more without it. timeoutMs: the request is given up after that long
// (http.js), so it can't hang for ever.

import { AiError, postJSON } from './http.js';

export const gemini = {
  id: 'gemini',
  label: 'Gemini (Google)',
  keyPage: 'https://aistudio.google.com/apikey',
  defaultModel: 'gemini-3.8-flash',
  cheapModel: 'gemini-3.5-flash-lite',
  needsKey: true,

  async complete({ key, model, system, user, maxTokens = 8000, signal, timeoutMs }) {
    if (!key) throw new AiError('key', 'no key');
    if (!/^[\w.-]+$/.test(model)) throw new AiError('bad', 'model name');
    const body = (think) => ({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [{ text: user }] }],
      generationConfig: { maxOutputTokens: maxTokens, responseMimeType: 'application/json',
        ...(think ? { thinkingConfig: { thinkingLevel: 'low' } } : {}) },
    });
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
    const think = /^gemini-3/.test(model);
    let r;
    try {
      r = await postJSON(url, { 'x-goog-api-key': key }, body(think), signal, timeoutMs);
    } catch (e) {
      if (!(think && e && e.kind === 'bad' && /think/i.test(e.message))) throw e;
      r = await postJSON(url, { 'x-goog-api-key': key }, body(false), signal, timeoutMs);
    }
    if (r.promptFeedback && r.promptFeedback.blockReason) throw new AiError('refused', r.promptFeedback.blockReason);
    const cand = (r.candidates || [])[0];
    if (!cand) throw new AiError('bad', 'no answer');
    if (cand.finishReason === 'SAFETY' || cand.finishReason === 'PROHIBITED_CONTENT') throw new AiError('refused', cand.finishReason);
    const text = ((cand.content && cand.content.parts) || []).filter((p) => !p.thought).map((p) => p.text || '').join('');
    const u = r.usageMetadata || {};
    const usage = { input: u.promptTokenCount || 0, output: (u.candidatesTokenCount || 0) + (u.thoughtsTokenCount || 0), thoughts: u.thoughtsTokenCount || 0 };
    // the cut answer goes with the error, for the report (js/ai/ai-log.js)
    if (cand.finishReason === 'MAX_TOKENS') { const e = new AiError('cut', 'answer too long'); e.raw = text; e.usage = usage; throw e; }
    return { text, usage, finish: cand.finishReason || '' };
  },
};
