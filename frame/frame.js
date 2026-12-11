// The frame's side of the conversation with the app. It waits for "show this picture",
// finds the matching picture type (plugin), and draws it: the same scene moving to its
// next step is updated in place (smooth); a new scene fades in over the old one. If a
// picture breaks, it says so to the app and shows an empty frame instead of failing loudly.
(function () {
  const root = document.getElementById('root');
  let cur = null; // { scene, kind, el, inst, key }

  const post = (m) => parent.postMessage(m, '*');

  function failed(key, err) {
    post({ type: 'failed', key, message: String((err && err.message) || err) });
    if (cur) { try { cur.inst && cur.inst.destroy && cur.inst.destroy(); } catch (e) { /* already broken */ } cur.el.remove(); }
    cur = null;
    root.textContent = '';
    root.appendChild(VL.el('div', 'broken', '·'));
  }

  function clear() {
    if (cur) { try { cur.inst.destroy && cur.inst.destroy(); } catch (e) { /* ignore */ } }
    cur = null;
    root.textContent = '';
  }

  function show(m) {
    const v = m.visual || {};
    const plugin = VL.plugins[v.kind];
    if (!plugin) { failed(m.key, 'unknown picture type: ' + v.kind); return; }
    try {
      if (cur && cur.scene === m.scene && cur.kind === v.kind && cur.inst && cur.inst.update) {
        cur.key = m.key;
        cur.inst.update(v);
      } else {
        const broken = root.querySelector('.broken');
        if (broken) broken.remove();
        const el = VL.el('div', 'visual entering');
        root.appendChild(el);
        const inst = plugin.mount(el, v) || {};
        const old = cur;
        cur = { scene: m.scene, kind: v.kind, el, inst, key: m.key };
        requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('entering')));
        if (old) {
          old.el.classList.add('leaving');
          setTimeout(() => { try { old.inst.destroy && old.inst.destroy(); } catch (e) { /* ignore */ } old.el.remove(); }, 450);
        }
      }
      post({ type: 'shown', key: m.key, kind: v.kind });
    } catch (err) {
      failed(m.key, err);
    }
  }

  addEventListener('message', (e) => {
    if (e.source !== parent || !e.data || typeof e.data !== 'object') return;
    const m = e.data;
    if (m.type === 'show') show(m);
    else if (m.type === 'clear') clear();
    else if (m.type === 'texts') VL.texts = m.texts || {};
  });
  // A picture that breaks later (while moving) is caught here too.
  addEventListener('error', (e) => { if (cur) failed(cur.key, e.error || e.message); });
  addEventListener('unhandledrejection', (e) => { if (cur) failed(cur.key, e.reason); });

  post({ type: 'ready', kinds: Object.keys(VL.plugins) });
})();
