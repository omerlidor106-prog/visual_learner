// A stand-in "AI" for checking the whole picture path without any account, key or cost:
// it answers every section with a ready-made picture (two capacitor plates in 3D, a
// diagram, a graph beside a 3D model, or a model with a slider, by the level asked), written exactly the way a real
// AI answers. Its answer then goes through the same reading, checking and drawing as a
// real one. It is offered only when the page address ends with ?tryout=1 (for testing).

export const tryoutOn = () => typeof location !== 'undefined' && /[?&]tryout=1\b/.test(location.search || '');

const PLATES = (n) => Array.from({ length: n }, (_, i) => {
  const x = (i - (n - 1) / 2) * 1.6;
  return [
    { id: 'p' + i + 'a', shape: 'box', at: [x, 0.9, 0], size: [1.1, 0.12, 1.1], color: 'plus', label: '+Q' },
    { id: 'p' + i + 'b', shape: 'box', at: [x, -0.9, 0], size: [1.1, 0.12, 1.1], color: 'minus', label: '−Q' },
    { id: 'f' + i, shape: 'arrow', from: [x, 0.75, 0], to: [x, -0.75, 0], color: 'field' },
  ];
}).flat();

/** The ready-made answer for a level (1–4), as the text an AI would send back. */
export function tryoutAnswer(level, title) {
  const lv = Math.max(1, Math.min(4, Math.round(level) || 3));
  let visual;
  if (lv <= 2) {
    visual = { kind: 'diagram', view: [400, 300], items: [
      { id: 'a', shape: 'rect', x: 120, y: 80, w: 160, h: 12, fill: 'plus' },
      { id: 'b', shape: 'rect', x: 120, y: 208, w: 160, h: 12, fill: 'minus' },
      { id: 'e', shape: 'arrow', x1: 200, y1: 98, x2: 200, y2: 202, stroke: 'field', sw: 3, flow: lv === 2 },
      { id: 't', shape: 'text', x: 200, y: 50, text: title || 'קבל', anchor: 'middle', size: 18 }] };
  } else {
    visual = { kind: 'scene3d', camera: { yaw: 0.6, pitch: 0.35 }, objects: PLATES(2) };
    if (lv === 4) {
      visual.controls = [{ id: 'd', label: 'מרחק', min: 0.6, max: 2, step: 0.1, value: 1.2 }];
      visual.objects = visual.objects.map((o) => (o.shape === 'box' ? { ...o, at: [o.at[0], o.at[1] > 0 ? '=d/2+0.3' : '=-d/2-0.3', 0] } : o));
    } else {
      // level 3: a graph beside the 3D model, the way the AI is asked to do it
      visual = { kind: 'pair', a: { kind: 'graph', x: { label: 'V', max: 10 }, y: { label: 'q', max: 10 },
        lines: [{ id: 'c', slope: 0.8, label: 'C' }], points: [{ id: 'p', x: 6, y: 4.8, guides: true }] }, b: visual };
    }
  }
  return JSON.stringify({ level: lv, title: title || 'חיבור קבלים במקביל', caption: 'שני קבלים, כל אחד עם לוחות טעונים.', visual, steps: [] });
}

export const tryout = {
  id: 'tryout',
  label: 'Try-out (no AI, for testing)',
  keyPage: '',
  defaultModel: '',
  cheapModel: '',
  needsKey: false,
  available: tryoutOn,
  async complete({ user }) {
    const want = /level (\d)/.exec(user || '');
    await new Promise((r) => setTimeout(r, 600)); // a short wait, like a real answer
    const text = tryoutAnswer(want ? +want[1] : 3);
    return { text, usage: { input: 0, output: 0 } };
  },
};
