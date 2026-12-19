// The try-out answer for &trycircuit=1 (Omer, Dec 19: a worked example needs its own picture): a
// general picture (a formula beside the 3D circuit model) that a step swaps, at the section's second
// sentence, for the example's own circuit (3 Ω and 6 Ω on 18 V) — the way Gemini is now asked to
// write it (a step with a whole new picture, prompt.js). A third sentence lights the second resistor.

/** The first words of each sentence of the section, to tie the steps to. */
const starts = (body) => String(body).split(/(?<=[.!?:])\s+/).map((s) => s.trim().split(/\s+/).slice(0, 4).join(' ')).filter(Boolean);

export function circuitAnswer(body) {
  const at = starts(body);
  const steps = [];
  if (at[1]) {
    steps.push({ from: at[1], caption: 'הדוגמה: 3 Ω ו-6 Ω על 18 V', visual: { b: { kind: 'circuit', V: 18, name: 'סוללה', parts: [
      { id: 'r1', type: 'resistor', R: 3, name: 'R1' }, { id: 'r2', type: 'resistor', R: 6, name: 'R2' }], active: 'r1' } } });
  }
  if (at[2]) steps.push({ from: at[2], visual: { b: { active: 'r2' } } });
  return JSON.stringify({
    level: 3, title: 'מעגל טורי', caption: 'נגדים בטור',
    visual: { kind: 'pair', a: { kind: 'formula', tex: 'R_{eq}=R_1+R_2', legend: [{ id: 'v1', sym: 'R_1', text: 'נגד ראשון' }, { id: 'v2', sym: 'R_2', text: 'נגד שני' }] },
      b: { kind: 'scene3d', model: 'circuit', active: 'battery' } },
    steps,
  });
}
