// The try-out's stand-in answers for a story (?tryout=1&trystory=1): a story card and scenes, so the
// whole path (story-detect.js, story.js, the scene picture) can be checked without a key. It fits any
// text that looks like a story; written partly the way an AI slips ("characters", "emotion", a map of
// ids). Each part gets the next scene of a small tale: the hut, the sea in a storm, the forest, the palace.

const CARD = { story: true, plot: 'דייג זקן יוצא לים ופוגש זאב ונסיכה.', characters: [
  { id: 'fisherman', name: 'הדייג', who: 'oldman', color: 'blue', hair: 'white', skin: 'tan', wears: ['beard', 'cap'], about: 'דייג זקן' },
  { id: 'wife', name: 'אשתו', who: 'oldwoman', color: 'green', hair: 'gray', skin: 'tan', wears: ['headscarf'] },
  { id: 'princess', name: 'הנסיכה', who: 'girl', color: 'pink', hair: 'ginger', skin: 'light', wears: ['crown'] },
  { id: 'wolf', name: 'הזאב', icon: '🐺' }],
  places: [{ name: 'הצריף', place: 'room' }, { name: 'הים', place: 'sea' }, { name: 'היער', place: 'forest' }, { name: 'הארמון', place: 'palace' }] };

const SCENES = [
  { title: 'בצריף', visual: { kind: 'scene', place: 'hut', time: 'night', weather: 'rain', actors: [
    { id: 'fisherman', x: 62, mood: 'sad', act: 'sit' }, { id: 'wife', x: 22, mood: 'calm', color: 'red' }], props: [{ id: 'k', icon: 'candle', x: 44, size: 'small' }] },
  steps: [{ actors: { wife: { x: 42, mood: 'love', say: 'מחר יהיה יום אחר' } }, active: 'wife' }, { fisherman: { emotion: 'happy', thinks: 'אולי היא צודקת' } }] },
  { title: 'סערה בים', visual: { kind: 'story', setting: 'sea', time: 'day', weather: 'storm', characters: [{ id: 'fisherman', x: 'center', mood: 'scared', act: 'shake', holds: 'fishing-pole' }], props: [{ id: 'b', icon: 'canoe', x: 50, size: 'big' }] },
    steps: [{ actors: [{ id: 'fisherman', mood: 'surprised', say: 'דג זהב!' }], props: [{ id: 'f', icon: 'tropical-fish', x: 78 }] }, { weather: 'clear', time: 'evening', actors: [{ id: 'fisherman', mood: 'happy', act: 'wave' }] }] },
  { title: 'הבריחה ביער', visual: { kind: 'scene', place: 'forest', time: 'evening', actors: [{ id: 'princess', x: 20, mood: 'scared', act: 'run', holds: 'key' }, { id: 'wolf', x: 85, mood: 'angry' }] },
    steps: [{ actors: [{ id: 'princess', x: 60 }, { id: 'wolf', x: 30, row: 'back' }] }, { actors: [{ id: 'princess', mood: 'calm', say: 'אני לא מפחדת ממך' }, { id: 'wolf', mood: 'surprised' }], active: 'princess' }] },
  { title: 'בארמון', visual: { kind: 'scene', place: 'palace', time: 'day', actors: [{ id: 'princess', x: 50, mood: 'happy' }, { id: 'fisherman', x: 82, mood: 'happy' }, { id: 'wife', x: 18, mood: 'happy' }] },
    steps: [{ actors: [{ id: 'princess', act: 'jump', say: 'ניצחנו!' }] }, { kind: 'scene', replace: true, place: 'garden', time: 'morning', actors: [{ id: 'princess', x: 35, mood: 'happy', act: 'dance' }, { id: 'wolf', x: 70, mood: 'love' }], props: [{ id: 'kite', icon: 'kite', x: 60, y: 22 }] }] },
];
let turn = 0;

export const storyCardAnswer = (on) => JSON.stringify(on ? CARD : { story: false });

export function storyAnswer(text) {
  const s = SCENES[turn++ % SCENES.length];
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const at = [Math.floor(words.length / 3), Math.floor((words.length * 2) / 3)];
  return JSON.stringify({ level: 2, title: s.title, caption: s.title, visual: s.visual,
    steps: s.steps.map((v, i) => ({ from: words.slice(at[i], at[i] + 4).join(' '), caption: '', visual: v })) });
}
