// The frame's side of the conversation with the app: everything it is sent goes to the
// picture drawer (host.js), and what that reports goes back to the app. A picture that
// breaks later (while moving) is caught here too. Last, it tells the app "ready".
(function () {
  const post = (m) => parent.postMessage(m, '*');
  const host = VL.host(document.getElementById('root'), post);

  addEventListener('message', (e) => {
    if (e.source !== parent || !e.data || typeof e.data !== 'object') return;
    host.receive(e.data);
  });
  addEventListener('error', (e) => host.fail(e.error || e.message));
  addEventListener('unhandledrejection', (e) => host.fail(e.reason));

  post({ type: 'ready', kinds: Object.keys(VL.plugins) });
})();
