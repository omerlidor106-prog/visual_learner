// The time-left line and bar while the AI makes a picture (js/app/making.js), with a
// tiny stand-in for the page and the device's storage.
import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.localStorage = { getItem: () => null, setItem() {} };
const { initMaking, estimate } = await import('../js/app/making.js');
await import('../js/app/strings.js');
const { settings } = await import('../js/reader/store/settings.js');

function fakeBox() {
  const text = { textContent: '' };
  const fill = { style: { width: '' } };
  return { hidden: true, text, fill, querySelector: (s) => (s === '.v-prog-text' ? text : fill) };
}

test('making a picture: shows the part, the time left, and learns how long it took', () => {
  const box = fakeBox();
  const m = initMaking({ box });
  assert.equal(estimate(3), 30);
  m.focus(2);
  m.start(2, 3, 10);
  assert.equal(box.hidden, false);
  assert.match(box.text.textContent, /3/);
  assert.match(box.text.textContent, /10/);
  assert.match(box.text.textContent, /30/);
  m.end(2, true);
  assert.equal(box.hidden, true);
  assert.ok(settings.get('aiTimes')[3] < 30, 'a fast picture lowers the estimate');
  m.start(5, 1, 10);
  assert.equal(box.hidden, false, 'another part being made is shown too');
  m.clear();
  assert.equal(box.hidden, true);
});
