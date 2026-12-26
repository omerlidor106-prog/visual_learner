// A story scene (frame/plugins/scene.js) as the AI really writes it, turned into the exact shape the
// frame draws: other names for the lists and fields ("characters", "emotion", "says"), a map of
// ids instead of a list, places given as words. Like tidy-concept.js for the idea types. Never throws.

const isObj = (x) => x != null && typeof x === 'object' && !Array.isArray(x);
const FIELDS = {
  actors: ['characters', 'people', 'cast_on_stage', 'persons', 'figures'], props: ['objects', 'items', 'things'],
  place: ['setting', 'location', 'background', 'scene'], time: ['timeOfDay', 'time_of_day', 'hour'], weather: ['sky'], active: ['highlight', 'focus', 'speaker'],
};
const ACTOR = {
  mood: ['emotion', 'feeling', 'expression', 'face'], act: ['action', 'doing', 'pose', 'animation'], say: ['says', 'speech', 'speaks', 'text'], think: ['thinks', 'thought'],
  holds: ['holding', 'carries', 'hand'], color: ['colour', 'clothes'], wears: ['wearing', 'accessories'], who: ['type', 'person'], name: ['label'],
};
const PROP = { icon: ['illustration', 'emoji', 'image'], name: ['label', 'text'] };
const X = { left: 18, center: 50, centre: 50, middle: 50, right: 82 };

function rename(o, table) {
  const out = { ...o };
  for (const [to, from] of Object.entries(table)) for (const k of from) if (out[to] == null && out[k] != null) { out[to] = out[k]; delete out[k]; }
  return out;
}
function listOf(x, table) {
  const all = Array.isArray(x) ? x : isObj(x) ? (x.id != null ? [x] : Object.keys(x).map((id) => ({ ...(isObj(x[id]) ? x[id] : {}), id }))) : [];
  return all.filter(isObj).map((o, i) => {
    const out = rename(o, table);
    out.id = String(out.id != null ? out.id : out.name || out.icon || 'i' + i);
    const at = out.x != null ? out.x : out.position;
    if (at != null) out.x = typeof at === 'string' && X[at.toLowerCase()] != null ? X[at.toLowerCase()] : parseFloat(at);
    if (!Number.isFinite(out.x)) delete out.x;
    delete out.position;
    if (typeof out.wears === 'string') out.wears = [out.wears];
    return out;
  });
}

/** A whole scene. */
export function tidySceneVisual(v0) {
  const v = rename(v0, FIELDS);
  v.actors = listOf(v.actors, ACTOR);
  v.props = listOf(v.props, PROP);
  return v;
}

/** One step's changes: only what it names. Changes written under an id ({"dana":{"x":70}}) go to that actor or prop. */
export function tidySceneChange(change, base) {
  const c = rename(change, FIELDS);
  delete c.kind;
  if (c.actors != null) c.actors = listOf(c.actors, ACTOR);
  if (c.props != null) c.props = listOf(c.props, PROP);
  const isProp = (id) => (base.props || []).some((p) => p.id === id);
  const isActor = (id) => [...(base.actors || []), ...(base.cast || [])].some((p) => p.id === id);
  const put = (id, o) => {
    const key = isProp(id) ? 'props' : 'actors';
    c[key] = [...(c[key] || []), ...listOf([{ ...o, id }], key === 'props' ? PROP : ACTOR)];
  };
  if (c.id != null) { const { id, ...rest } = c; for (const k of Object.keys(c)) delete c[k]; put(String(id), rest); }
  for (const k of Object.keys(c)) if (isObj(c[k]) && (isProp(k) || isActor(k))) { const o = c[k]; delete c[k]; put(k, o); }
  return c;
}

/** What belongs to one moment only (a bubble, a jump) is gone before the next step; sleeping and sitting go on. */
export function nextMoment(v) {
  if (!isObj(v) || v.kind !== 'scene') return v;
  return { ...v, actors: (v.actors || []).map(({ say, think, act, ...a }) => (act === 'sleep' || act === 'sit' ? { ...a, act } : a)) };
}
