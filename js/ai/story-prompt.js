// The words Gemini gets for stories (Omer, Dec 26: "I'm going to put short stories in"): how to
// write a "scene" picture (drawn by frame/plugins/scene.js; also part of the general instructions,
// for events in history or the news), the instructions for a story's parts, and the request for the
// story card: who is in the story and how each one looks, so all its pictures show the same people.

export const SCENE_HELP = `- "scene": a place with people, animals and things in it, like a picture-book page; the app draws and moves everything:
  {"kind":"scene","place":"forest","time":"night","weather":"rain","actors":[{"id":"dana","who":"girl","name":"Dana","color":"red","x":30,"mood":"scared","act":"walk","say":"..."}],
  "props":[{"id":"key","icon":"key","x":60,"name":"..."}],"active":"dana"}
  place: forest, field, garden, village, city, street, road, beach, sea, river, mountains, desert, snow, castle, palace, temple, room, kitchen, bedroom, classroom, office, hospital, shop, cave, space, sky.
  At "sea" the app puts the people in a boat by itself (don't add one).
  time: morning, day, evening, night. weather: clear, clouds, rain, storm, snow, fog, wind.
  An actor is a person: "who": girl, boy, man, woman, oldman, oldwoman, baby (the app draws the body and face), with "color" (clothes), "hair" (colour), "skin" (light, tan, brown, dark),
  "wears" (list of: crown, hat, cap, kippah, headscarf, glasses, beard, cape, apron, helmet, witch-hat); or anything else: "icon": an illustration name (wolf, ship, dragon).
  x: 0 (left edge) to 100 (right edge), 15 or more apart; "row":"back" stands further away; "size":"small"|"big". Up to 5 actors and 5 props.
  mood: happy, sad, crying, angry, scared, surprised, thinking, love, tired, calm. act: walk, run, jump, wave, point, sit, sleep, dance, shake, fly. "holds": an illustration name in the hand.
  "say" / "think": a short bubble (up to 8 words, from the text's own words). It shows for one step only.
  A prop: "icon", "x", "row", "size", and "y" (0 top to 100 bottom) only for something in the air or on a wall.
  Steps move the story: {"actors":[{"id":"dana","x":70,"mood":"happy","say":"..."}],"active":"dana"}; a new "x" makes the actor walk there; someone new comes in with a new id; {"id":"wolf","remove":true} leaves.
  When the place changes, a step brings a whole new scene with "kind":"scene","replace":true.`;

/** The instructions for one part of a story. */
export const STORY_SYSTEM = `You draw the pictures of a picture book. A person reads a story aloud; beside it, your picture shows the moment being read and changes as the reading moves on.
Answer with JSON only, no prose and no code fences:
{"level":2,"title":"...","caption":"...","visual":{...},"steps":[{"from":"...","caption":"...","visual":{...only what changes}}]}
- "visual" is the scene as this part begins. "from" copies 3 to 8 consecutive words exactly as they appear in the part's text; one step for about every sentence (usually 3 to 6), in reading order.
- Show what happens: who is there, where they go, what they feel, what they say. Change moods and places on the stage with the words. Never leave the scene standing still for two sentences.
- Use only what the story tells. Don't show or hint at anything that comes later in the story than this part.
- Use the ids of the story card for its characters. The app already knows how they look (who, color, hair, wears): don't write that again. Only when the story itself changes a character's look (a disguise, a spell, years later) write "changed":true with the new look.
- Work out from the story card and the words before who "he", "she" or "they" are. The narrator ("I") is a character too.
- A feeling, thought or memory: show the person with a mood and a "think" bubble, in the place where they are.
- Titles, captions and bubbles are in the language of the text, short. Inside JSON texts write Hebrew short forms with ״ (not a plain " mark).
The picture is always a "scene":
${SCENE_HELP}
"icon" and "holds" are names from the illustration list after the text, or one emoji.`;

/** What a part of a story is told besides its own text: the story card and the words just before. */
export function storyContext({ card, before }) {
  const who = card.characters.map((c) => '- ' + c.id + ': ' + c.name + (c.about ? ' (' + c.about + ')' : '')).join('\n');
  const where = card.places.map((p) => '- ' + p.name + ' = place "' + p.place + '"').join('\n');
  return 'The story card\nPlot: ' + card.plot + (who ? '\nCharacters (id: name):\n' + who : '') + (where ? '\nPlaces:\n' + where : '')
    + (before ? '\nThe words just before this part (already read, don\'t draw them again): ' + before.replace(/"""/g, '') : '\nThis is the beginning of the story.') + '\n';
}

export const CARD_SYSTEM = `You prepare a story for its illustrator. Answer with JSON only, no prose and no code fences.
If the text is not a story (it explains, teaches, argues or reports facts and has no characters doing things), answer {"story":false}.
Otherwise: {"story":true,"plot":"two short sentences","characters":[...],"places":[...]}
- characters: everyone who acts or speaks, the narrator ("I") too, most important first, up to 8. Each: {"id":"short_english_id","name":"as the story calls them","about":"up to 6 words",
  and the look: a person has "who": girl, boy, man, woman, oldman, oldwoman or baby; "color": colour of the clothes; "hair": colour; "skin": light, tan, brown or dark; "wears": list of crown, hat, cap, kippah, headscarf, glasses, beard, cape, apron, helmet, witch-hat (may be empty).
  An animal or anything that is not a person has "icon": one emoji instead of "who".}
- Take the look from the story when it says; otherwise choose what fits the time and place of the story. Give every person a clearly different clothes colour.
- places: up to 6, each {"name":"as the story calls it","place": one of forest, field, garden, village, city, street, road, beach, sea, river, mountains, desert, snow, castle, palace, temple, room, kitchen, bedroom, classroom, office, hospital, shop, cave, space, sky}.
- plot, name and about are in the language of the text.`;
