// "The AI is working" in the picture half (Omer, Dec 12: "every time there's thinking there
// should be some feedback, so the user knows it isn't stuck"). The progress line of making.js
// lives in the picture menu, out of sight; this small line under the picture's name repeats
// it, with a pulsing dot, whenever a picture is being made or Google's limit is waited out.
// It only follows the progress box (#vProgress): it decides nothing itself.

/** @param {{ line: HTMLElement, progress: HTMLElement }} o */
export function initWorking({ line, progress }) {
  const text = progress.querySelector('.v-prog-text');
  const label = line.querySelector('.v-working-text');
  const show = () => {
    const busy = !progress.hidden && !!text.textContent.trim();
    line.hidden = !busy;
    if (busy) label.textContent = text.textContent;
  };
  new MutationObserver(show).observe(progress, { attributes: true, childList: true, characterData: true, subtree: true });
  show();
}
