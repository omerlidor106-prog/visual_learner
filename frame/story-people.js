// The people and animals of a story scene (frame/plugins/scene.js), drawn as flat picture-book
// figures: a body in the clothes' colour, hair, a face that shows the mood, and things they wear.
// The look comes from a short description ({ who, color, hair, skin, wears }), so the same person is
// drawn the same way in every picture. Feet stand at 0,0; a grown-up is about 104 units tall.
//   VL.story.person(look, mood)      the inside of an SVG group, as text (nothing from the plan is
//                                    written into it as is: words only choose from the lists here)
//   VL.story.animal(iconName, hex)   a body for an illustration that is only a head (wolf, bear)
//   VL.story.isPerson(actor), VL.story.height(look), VL.story.colour(word, fallback)
(function () {
  const S = (VL.story = {});
  const COLOURS = { red: '#d9483b', blue: '#3b74d1', green: '#3f9a5a', yellow: '#efbf3a', orange: '#e8853a', purple: '#8557c4', pink: '#e58bb0',
    brown: '#8a5a3b', black: '#3a3a42', white: '#eceef2', gray: '#8b929c', grey: '#8b929c', beige: '#d9c3a0', gold: '#dba62c', silver: '#b4bcc6',
    teal: '#2f9a98', turquoise: '#3fb5b0', navy: '#2c4270', cream: '#efe3c8', blond: '#ecc35c', blonde: '#ecc35c', ginger: '#cf6b2e', lightblue: '#86b8ea', darkblue: '#2c4270', darkgreen: '#2c6b45' };
  const SKIN = { light: '#f6d3b3', tan: '#e9b98d', brown: '#b87b4e', dark: '#7d5034' };
  S.colour = (c, d) => {
    const w = String(c == null ? '' : c).toLowerCase().trim();
    if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/.test(w)) return w;
    return COLOURS[w.replace(/[\s_-]/g, '')] || COLOURS[w.split(/[\s_-]+/).pop()] || d;
  };
  const WHO = { girl: 'girl', daughter: 'girl', boy: 'boy', son: 'boy', child: 'boy', kid: 'boy', man: 'man', father: 'man', person: 'man', woman: 'woman', mother: 'woman',
    oldman: 'oldman', grandfather: 'oldman', elderlyman: 'oldman', oldwoman: 'oldwoman', grandmother: 'oldwoman', elderlywoman: 'oldwoman', baby: 'baby', infant: 'baby' };
  const whoOf = (l) => WHO[String((l && l.who) || '').toLowerCase().replace(/[^a-z]/g, '')] || '';
  S.isPerson = (a) => !!whoOf(a) || !(a.icon && VL.icons && VL.icons.has(a.icon));
  const SIZE = { girl: 0.76, boy: 0.76, baby: 0.5, oldman: 0.96, oldwoman: 0.93, woman: 0.97 };
  S.height = (l) => 108 * (SIZE[whoOf(l)] || 1);

  const MOODS = { happy: 'happy', joy: 'happy', glad: 'happy', excited: 'happy', proud: 'happy', laughing: 'happy', smiling: 'happy', sad: 'sad', lonely: 'sad', disappointed: 'sad', worried: 'sad',
    crying: 'crying', grief: 'crying', angry: 'angry', mad: 'angry', furious: 'angry', scared: 'scared', afraid: 'scared', fear: 'scared', nervous: 'scared', surprised: 'surprised', shocked: 'surprised', amazed: 'surprised',
    thinking: 'thinking', curious: 'thinking', confused: 'thinking', love: 'love', loving: 'love', inlove: 'love', tired: 'tired', sleepy: 'tired', sleeping: 'tired', calm: 'calm', neutral: 'calm' };
  S.mood = (m) => MOODS[String(m || '').toLowerCase().replace(/[^a-z]/g, '')] || 'calm';

  // the face, on a head whose middle is 0,0 and radius 17
  function face(mood, old) {
    const eye = (x) => `<ellipse cx="${x}" cy="1" rx="2" ry="2.7" fill="#2b2430"/><circle cx="${x + 0.7}" cy="0" r=".7" fill="#fff"/>`;
    const eyes = eye(-6) + eye(6);
    const shut = '<path d="M-8.5 1.5q2.5 2 5 0M3.5 1.5q2.5 2 5 0" class="ln"/>';
    const brows = (l, r) => `<path d="M-9 ${l}L-3.5 ${r}M9 ${l}L3.5 ${r}" class="ln"/>`;
    const wide = '<circle cx="-6" cy="0" r="3.4" fill="#fff"/><circle cx="6" cy="0" r="3.4" fill="#fff"/><circle cx="-6" cy=".3" r="1.6" fill="#2b2430"/><circle cx="6" cy=".3" r="1.6" fill="#2b2430"/>';
    const tear = '<path class="tear" d="M-8 5q-2.6 4 0 5q2.6-1 0-5zM8 5q-2.6 4 0 5q2.6-1 0-5z" fill="#5ab0ec"/>';
    const F = {
      happy: eyes + brows(-5, -6) + '<path d="M-6 6.5q6 7.5 12 0z" fill="#8d2f35"/>',
      calm: eyes + brows(-5, -5.5) + '<path d="M-4 8q4 2.6 8 0" class="ln"/>',
      sad: eyes + brows(-4, -7) + '<path d="M-4.5 10q4.5-4 9 0" class="ln"/>',
      crying: shut + brows(-3.5, -6.5) + '<path d="M-5 11q5-6 10 0z" fill="#8d2f35"/>' + tear,
      angry: eyes + brows(-7, -3.5) + '<path d="M-5 10q5-3.5 10 0" class="ln"/>',
      scared: wide + brows(-5.5, -8) + '<path d="M-5 9.5q1.7-2.6 3.3 0t3.3 0t3.3 0" class="ln"/>',
      surprised: wide + brows(-8, -8.5) + '<ellipse cx="0" cy="9" rx="2.8" ry="3.6" fill="#8d2f35"/>',
      thinking: eyes + '<path d="M-9 -5L-3.5 -5M9 -8L3.5 -6.5" class="ln"/><path d="M-2 9q3-1.6 6-.6" class="ln"/>',
      love: ['-6', '6'].map((x) => `<path transform="translate(${x},1)" d="M0 3.4C-5-.6-2.6-3.8 0-1.4C2.6-3.8 5-.6 0 3.4z" fill="#e0405e"/>`).join('') + '<path d="M-5.5 7q5.5 6 11 0" class="ln"/>',
      tired: shut + brows(-4, -5) + '<path d="M-3 9.4h6" class="ln"/>',
    };
    const cheek = mood === 'happy' || mood === 'love' ? '<circle cx="-10.5" cy="6" r="2.6" fill="#ef7d78" opacity=".5"/><circle cx="10.5" cy="6" r="2.6" fill="#ef7d78" opacity=".5"/>' : '';
    const lines = old ? '<path d="M-10 4.5l-2.6 1M10 4.5l2.6 1M-5-10q5-1.6 10 0" class="ln" opacity=".35"/>' : '';
    return cheek + lines + F[mood];
  }

  const HAIR = {
    man: '<path d="M-17.5-1Q-20-19 0-20Q20-19 17.5-1Q14-9 9-11Q-3-7-13-10Q-16-6-17.5-1z"/>',
    boy: '<path d="M-17.5 0Q-20-19 0-20Q20-19 17.5 0Q15-8 10-9L5-6L1-10L-5-6L-9-10Q-16-7-17.5 0z"/>',
    oldman: '<path d="M-17.5 3Q-20.5-6-15.5-9Q-13-3-14.5 4zM17.5 3Q20.5-6 15.5-9Q13-3 14.5 4z"/>',
    oldwoman: '<circle cx="0" cy="-20" r="7"/><path d="M-17.5 1Q-20-19 0-19.5Q20-19 17.5 1Q14-9 0-11Q-14-9-17.5 1z"/>',
    woman: '<path d="M-17 2Q-20-19 0-20Q20-19 17 2Q15-8 6-11Q-6-5-17 2z"/>',
    girl: '<path d="M-17.5 0Q-20-19 0-20Q20-19 17.5 0Q14-7 0-9Q-14-7-17.5 0z"/>',
    baby: '<path d="M-3-17q1-7 6-4q-4 0-3 4z"/>',
  };
  const BEHIND = {
    woman: '<path d="M-15-8Q-25 6-21 22Q-13 26-10 19L-12 4zM15-8Q25 6 21 22Q13 26 10 19L12 4z"/>',
    girl: '<path d="M-15 0Q-27 2-24 15Q-17 15-14 7zM15 0Q27 2 24 15Q17 15 14 7z"/>',
  };
  const GOLD = '#e9b52f';
  // things worn on the head or face (0,0 = the middle of the head)
  const WORN = {
    crown: () => `<path d="M-13-14L-15-29L-7.5-21L0-31L7.5-21L15-29L13-14z" fill="${GOLD}" stroke="#b98512"/><circle cx="0" cy="-19" r="2" fill="#d9483b"/>`,
    hat: (c) => `<ellipse cx="0" cy="-12" rx="25" ry="5" fill="${c}"/><path d="M-13-13Q-12-29 0-28Q12-29 13-13z" fill="${c}"/><path d="M-13-15h26" stroke="#0003" stroke-width="3"/>`,
    cap: (c) => `<path d="M-17-8Q-17-24 0-23Q17-24 17-8z" fill="${c}"/><path d="M10-10Q24-11 27-6Q18-6 10-7z" fill="${c}"/>`,
    kippah: (c) => `<path d="M-10-15Q0-25 10-15Q0-18-10-15z" fill="${c}"/>`,
    headscarf: (c) => `<path fill-rule="evenodd" d="M-20 4Q-22-23 0-23Q22-23 20 4Q21 16 12 20L-12 20Q-21 16-20 4zM-14 3Q-13 16 0 16Q13 16 14 3Q13-11 0-11Q-13-11-14 3z" fill="${c}"/>`,
    helmet: () => '<path d="M-18-3Q-20-24 0-24Q20-24 18-3L14-3Q12-10 0-10Q-12-10-14-3z" fill="#9aa4b2"/><path d="M-2-24h4v13h-4z" fill="#7b8594"/>',
    'witch-hat': () => '<ellipse cx="0" cy="-12" rx="26" ry="5" fill="#3b2b57"/><path d="M-14-13Q-6-30 8-45Q6-26 14-13z" fill="#4c3771"/><path d="M-13-16h26" stroke="#e58b2f" stroke-width="3.4"/>',
    glasses: () => '<g fill="#fff3" stroke="#2f3340" stroke-width="1.5"><circle cx="-6.2" cy="1" r="5"/><circle cx="6.2" cy="1" r="5"/><path d="M-1.2 1h2.4"/></g>',
    beard: (c, hair) => `<path fill-rule="evenodd" d="M-16 3Q-14 26 0 27Q14 26 16 3Q10 5 7 4.5Q0 2.5-7 4.5Q-10 5-16 3zM-5.5 7.5Q0 13.5 5.5 7.5Q0 5.5-5.5 7.5z" fill="${hair}"/>`,
  };
  const COVERS = ['hat', 'headscarf', 'helmet', 'witch-hat', 'cap'];

  /** One person: the parts that move carry the classes leg l/r, arm l/r and head (frame/story.css). */
  S.person = (look, moodWord) => {
    const l = look || {};
    const who = whoOf(l) || 'man';
    const old = who === 'oldman' || who === 'oldwoman';
    const skin = SKIN[String(l.skin || '').toLowerCase()] || SKIN.tan;
    const cloth = S.colour(l.color, '#4f7fb8');
    const hair = S.colour(l.hair, old ? '#c9ccd2' : '#5b3b26');
    const worn = [].concat(l.wears || []).map((w) => String(w).toLowerCase().trim().replace(/[\s_]+/g, '-')).map((w) => (w === 'scarf' ? 'headscarf' : w === 'cloak' ? 'cape' : w)).filter(Boolean);
    const has = (w) => worn.includes(w);
    const dress = who === 'girl' || who === 'woman' || who === 'oldwoman';
    const shade = '<path d="M6-62Q14-60 14-50L15-30L8-30z" fill="#0002"/>';
    if (who === 'baby') {
      return `<g transform="scale(.62)"><path d="M-17 0Q-24-40 0-44Q24-40 17 0Q0 6-17 0z" fill="${cloth}"/><g class="head"><g transform="translate(0,-54) scale(1.25)"><circle r="17" fill="${skin}"/>${face(S.mood(moodWord))}<g fill="${hair}">${HAIR.baby}</g></g></g></g>`;
    }
    const leg = (x, side) => `<g class="leg ${side}"><rect x="${x - 4.5}" y="-34" width="9" height="32" rx="4" fill="${dress ? skin : '#46506a'}"/><path d="M${x - 5.5} 0q0-6 6-6q6 0 6 6z" fill="#4a3428"/></g>`;
    const arm = (x, side) => `<g class="arm ${side}"><rect x="${x - 4.2}" y="-64" width="8.4" height="${dress ? 17 : 23}" rx="4.2" fill="${cloth}"/><rect x="${x - 3.2}" y="-49" width="6.4" height="15" rx="3.2" fill="${skin}"/><circle cx="${x}" cy="-33" r="4.2" fill="${skin}"/></g>`;
    const body = dress ? `<path d="M-13-62Q0-69 13-62Q12-46 15-38L22-13Q0-8-22-13L-15-38Q-12-46-13-62z" fill="${cloth}"/>`
      : `<path d="M-15-60Q-12-67 0-67Q12-67 15-60L14-30Q0-26-14-30z" fill="${cloth}"/>`;
    const cape = has('cape') ? `<path d="M-13-64Q0-70 13-64L27-6Q0 2-27-6z" fill="${S.colour(l.cape, '#a5303a')}"/>` : '';
    const apron = has('apron') ? '<path d="M-9-54h18l3 34q-12 4-24 0z" fill="#f4f1e8"/>' : '';
    const cover = COVERS.find(has);
    const hatC = S.colour(l.hat, cover === 'headscarf' ? '#c8b7dc' : '#6d4c33');
    const head = `<g class="head"><g transform="translate(0,-82)">` + (BEHIND[who] ? `<g fill="${hair}">${BEHIND[who]}</g>` : '')
      + `<circle cx="-17" cy="2" r="3.4" fill="${skin}"/><circle cx="17" cy="2" r="3.4" fill="${skin}"/><circle r="17.5" fill="${skin}"/>`
      + (has('beard') ? WORN.beard('', hair) : '') + face(S.mood(moodWord), old) + `<g fill="${hair}">${HAIR[who]}</g>`
      + (has('kippah') ? WORN.kippah(S.colour(l.hat, '#33405e')) : '') + (has('glasses') ? WORN.glasses() : '') + (cover ? WORN[cover](hatC) : '') + (has('crown') ? WORN.crown() : '') + '</g></g>';
    const k = SIZE[who] || 1;
    // a child has a bigger head for its height
    return `<g transform="scale(${k})">${cape}${leg(-7, 'l')}${leg(7, 'r')}${arm(-16, 'l')}<rect x="-4" y="-70" width="8" height="10" fill="${skin}"/>${body}${shade}${apron}${arm(16, 'r')}${head}</g>`;
  };

  // illustrations that are only a head: they get a body to stand on
  const BODIES = { wolf: '#9b9b9b', fox: '#ff822d', bear: '#a56953', lion: '#ffb02e', tiger: '#ffb02e', frog: '#44911b', monkey: '#7d4533' };
  /** The body behind a head-only illustration, or '' when the illustration is whole. The head goes at the box returned by headBox. */
  S.animal = (name) => {
    const c = BODIES[name];
    if (!c) return '';
    const leg = (x, side, d) => `<rect class="leg ${side}" x="${x}" y="-22" width="8" height="22" rx="4" fill="${c}"${d ? ' style="filter:brightness(.8)"' : ''}/>`;
    return `<path class="tail" d="M30-32Q50-34 47-52Q36-46 27-40z" fill="${c}"/>${leg(-12, 'r', 1)}${leg(26, 'l', 1)}<ellipse cx="9" cy="-30" rx="30" ry="15" fill="${c}"/>${leg(-19, 'l')}${leg(19, 'r')}`;
  };
  S.headBox = [-43, -72, 46]; // x, y, size of the head on that body
})();
