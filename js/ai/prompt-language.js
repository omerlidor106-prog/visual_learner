// The picture language the AI is taught (part of the instructions in prompt.js): every picture
// type the frame can draw (frame/plugins/*), with its exact shape, and which type suits which
// kind of text. Since Dec 12 (Omer: "a tool for any kind of text, not just physics") the first
// choice is one of eight general "idea" types (process, timeline, compare, cycle, tree, cause,
// plot, labelled), each drawn richly by the frame; the AI only picks the type and fills it in.
// Since Dec 13 (Omer: "beautiful, polished pictures for every field of life") the AI also picks
// illustrations by name from the app's own library (ICON_NAMES, frame/icons/) for node icons,
// labelled drawings and flat diagrams, and ready-made 3D models (frame/models/) whose part being
// read lights up. Since Dec 17 the models are not listed here: only the few that fit the section
// go with it (prompt.js userPrompt, js/ai/model-pick.js), so these instructions stay the same for
// every request (Google answers repeated instructions faster and cheaper) and short however many
// models there are. The same for the illustrations: only those that fit the section go with it
// (js/ai/icon-pick.js).

import { SCENE_HELP } from './story-prompt.js';

export const LEVEL_RULES = `Levels:
1 = still picture: an idea type (process, timeline, compare, cycle, tree, cause, plot, labelled) or a still diagram; no movement.
2 = the same picture built up with the reading: steps light the nodes one by one ("active"), arrows run, flat drawings may move (flow, along, blink, glow).
3 = 3D: a "scene3d" (or a "pair" of an idea picture beside a 3D model) ONLY when the subject really has a shape in space
    (a body part, a molecule, a machine, a building, a landscape, a device). If one of the ready-made 3D models fits, use it. For anything else (history, ideas, language, economics,
    law, a method) make the richest level-2 idea picture instead.
4 = a model to play with: a level 2 or 3 picture plus "controls" sliders that change it (best with "plot", "diagram" or "scene3d").`;

export const LANGUAGE = `Choose the picture type by WHAT THE TEXT EXPLAINS, for any subject (history, biology, law, economics, language, physics...):
- steps or stages that follow each other (a method, how something is made, an algorithm) -> "process"
- events in time, dates, periods, a biography -> "timeline"
- two or three things set side by side (types, theories, pros and cons, before/after) -> "compare"
- something that repeats in a loop (water cycle, cell cycle, a feedback loop, seasons) -> "cycle"
- parts of a whole, kinds of something, a classification, an organisation -> "tree"
- causes and their results, why something happened, a chain of influences -> "cause"
- how one quantity depends on another (a law, a formula, growth, supply and demand) -> "plot"
- the parts of one object with names (a cell, the heart, a map, a machine, a flower) -> "labelled"
- one central formula and its symbols -> "formula"; a few key facts or numbers -> "cards"
- an electric circuit (a battery with resistors, bulbs, switches, in series or in parallel) -> "circuit" (the app works out every current and voltage)
- a physical situation drawn as it looks -> "diagram" (flat) or "scene3d" (3D)
Use the idea types for most texts; they are drawn richly by the app (cards, colours, icons, lit arrows).
- something that happens to people (a story, a conversation, an event in history, the Bible or the news) -> "scene"
A letter or any text that teaches nothing still gets a picture, never a refusal or an empty answer: a "scene", or "cards" with icons.

Idea types. A "node" is {"id":"n1","text":"short name (1-4 words)","note":"one short line explaining it","icon":"illustration name","tone":"..."}.
Give every node a unique string id, a fitting icon and a short note. "icon" is a NAME from the illustration list given after the section text (drawn as
a polished colour illustration); only if nothing there fits, one emoji. Pick icons that show the meaning, not decoration. Use 3 to 7 nodes. "tone" colours by MEANING and is one of:
good, bad, warn, info, neutral, plus, minus, or a colour name (blue, green, red, orange, purple, teal, pink); the same tone for the same kind of thing.
- "process": {"kind":"process","nodes":[node,...] (in order),"active":"n1","dir":"row"|"col" (optional)}
- "timeline": {"kind":"timeline","nodes":[{...node,"date":"1914"},...] (in time order),"active":"n1"}
- "cycle": {"kind":"cycle","center":"what goes round (short)","nodes":[node,...] (in the order of the loop),"active":"n1"}
- "tree": {"kind":"tree","nodes":[{...node,"parent":"id of its parent"},...] (exactly one node without parent: the root),"active":"n1"}
- "cause": {"kind":"cause","nodes":[node,...],"links":[{"from":"c1","to":"e1","label":"leads to"},...],"active":"c1"}
- "compare": {"kind":"compare","sides":[node,node(,node)] (the things compared),
    "rows":[{"id":"r1","text":"what is compared","values":["value for side 1","value for side 2"]},...] (2 to 6 rows),"active":"r1"}
- "plot": {"kind":"plot","tex":"the formula in LaTeX","x":{"label":"x name (unit)","min":0,"max":10},"y":{"label":"y name (unit)","min":0,"max":100},
    "curves":[{"id":"c1","f":"expression in x, e.g. 3*x^2 or 100*(1-exp(-x/2))","label":"...","tone":"info"}],
    "points":[{"id":"p1","x":2,"label":"...","guides":true}] (optional; y is read from the first curve),"active":"c1"}
    "f" is written for a calculator: + - * / ^, sin cos sqrt abs exp log pow min max, pi; with sliders it may use their ids.
- "labelled": {"kind":"labelled","view":[300,300],"parts":[{"id":"p1","shape":"ellipse","x":150,"y":150,"rx":120,"ry":80,"tone":"info",
    "text":"part name","note":"what it does"},...]}. Draw the object from simple shapes in a w x h box (rect {x,y,w,h} top-left corner;
    circle {x,y,r}; ellipse {x,y,rx,ry}; polygon {points:[[x,y],...]}; path {d}; line {x1,y1,x2,y2}), bigger parts first, inner parts after.
    Every named part gets a numbered label beside the drawing. 3 to 8 parts.
    If an illustration in the library shows the whole object, add "art":"its name": it is drawn filling the view (keep "view" square,
    e.g. [300,300]), and each part may then be just a point on it: {"id":"p1","shape":"spot","x":120,"y":90,"text":"...","note":"..."}.
    A part may also be a small illustration: {"id":"p2","shape":"icon","name":"illustration name","x":220,"y":200,"size":60,"text":"..."}.
Steps in idea types light the part being read: {"active":"n2"} (the node, row, curve, point or part with that id). Lit nodes stay lit;
later ones are shown faint until the reading reaches them, so the picture builds up with the text. To show exactly the first n nodes: {"reveal":n}.
In the first "visual" set "active" to the first node, so the picture starts small and grows step by step.
A step may also change or add a node: {"nodes":[{"id":"n6","text":"...","note":"...","icon":"..."}],"active":"n6"}.
In any text, a formula goes between $ signs: "the energy $E=mc^2$". Never write raw LaTeX without $ in a text.

Other types:
${SCENE_HELP}
- "diagram": flat drawing. {kind:"diagram", view:[w,h] (default [400,300]), items:[...]}. Every item is one flat object with a unique "id"
  and a "shape" field naming what it is, with its numbers beside it (never nested), e.g.
  {"id":"plate1","shape":"rect","x":120,"y":60,"w":20,"h":180,"fill":"metal"} or {"id":"t1","shape":"text","x":200,"y":30,"text":"..."}.
  Shapes: rect {x,y,w,h,r?} (x,y = top-left corner); circle {x,y,r}; line|arrow {x1,y1,x2,y2}; polygon {points:[[x,y],...]}; path {d};
  text {x,y,text,size?,weight?,anchor?:"middle"|"start"(left edge at x)|"end"}; tex {x,y,w,h,tex} (a LaTeX formula; x,y = top-left corner of its box, like rect; put it inside its card);
  icon {x,y,name,size?} (an illustration from the library, centred on x,y; size in px, default 40).
  Style on any item: fill, stroke, sw (line width), opacity, dash:true. Movement (level 2+ only): flow:true (dashes travel along a line),
  blink:true, glow:true, along:[[x,y],...] + dur (seconds): the shape keeps travelling through these points.
  A formula in a diagram is a "tex" item, never a "text" item.
- "graph": chart of straight lines through zero. {kind:"graph", x:{label,max}, y:{label,max}, lines:[{id,slope,label?,color?}],
  points:[{id,x,y,label?,guides?:true}], note?} (for curves use "plot")
- "cards": a few cards side by side. {kind:"cards", columns?, active?:id, cards:[{id,big,tex?:true (big is LaTeX),title?,sub?,color?}]}
- "formula": one big formula with a legend. {kind:"formula", tex, note?, legend?:[{id,sym,text}], active?:id,
  triangle?:{top,left,right,hide?:"top"|"left"|"right"}}
- "scene3d": 3D scene the reader can turn. FIRST CHOICE: a ready-made model, polished and labelled by the app:
  {"kind":"scene3d","model":"cell","active":"nucleus"} — "active" is the part being read (it lights up, gets its name on a badge,
  the others fade and the model turns to show it); a step changes only {"active":"mitochondria"}. Optional "labels":{"part":"own name"}
  to rename parts in the text's words. The ready-made models that fit the section, with their part ids, are listed after the
  section text; use only those names. When none is listed, no model fits: build the scene as below.
  Otherwise build the scene: {kind:"scene3d", fit? (scene radius), camera?:{yaw,pitch,dist}, objects:[...]}. Every object
  has an "id" and a "shape" field, e.g. {"id":"p1","shape":"box","at":[-1,0,0],"size":[0.1,2,2],"color":"metal"}. Shapes:
  box {at:[x,y,z],size:[w,h,d],color,opacity?,label?,tilt?:[ax,ay,az] radians}; sphere {at,r,color,text?,glow?};
  ellipsoid {at,size:[rx,ry,rz] half-widths,tilt?} (organs, leaves, petals, clouds, lenses: anything rounded but not a ball);
  line|arrow {from:[x,y,z],to,color,dash?}; cylinder {at,r,h,r2? (top radius; 0 = cone),axis?:"x"|"y"|"z",sides? (4 with r2 0 = pyramid)}
  or a rod between two points {from,to,r}; tube {path:[[x,y,z],...],color,w? (thickness, scene units, e.g. 0.05)};
  label {at,text,color?,size?,pin?:[x,y,z] (the label then stands at the picture's edge with a thin line to pin, covering nothing)};
  flow {path:[[x,y,z],...],count,r?,color,text?,speed?} (balls travelling along a path).
  Any object may say what it is made of: "mat":"metal"|"glass"|"plastic"|"matte"|"soft" (living tissue, cloth)|"glossy"|"glow" (gives light);
  and "pulse":true to make the object being read breathe softly. A scene that floats in the air (molecules, space) may say "ground":false.
  Make a built scene rich: 10 to 30 objects, real proportions, materials, a flow where something moves.
  a model may also be one object among others: {"id":"m","shape":"model","model":"atom","active":"electrons","at":[0,0,0],"scale":1}.
  Axes: x right, y up, z toward the viewer. Keep the scene within about 3 units of the centre.
- "circuit": an electric circuit drawn as a clean schematic. {"kind":"circuit","V":18,"name":"battery name","parts":[
    {"id":"r1","type":"resistor","R":3,"name":"R1"},{"id":"g1","type":"parallel","parts":[{"id":"r2","type":"resistor","R":6,"name":"R2"},
    {"id":"l1","type":"bulb","R":12,"name":"lamp"}]},{"id":"s1","type":"switch","open":false,"name":"switch"}],"active":"r1"}
  "parts" go in order round the loop from the battery's +; types: resistor, bulb, switch ("open":true|false), parallel (one part per branch).
  Draw exactly the circuit of the text, with its numbers. The app works out and shows each part's voltage and current, colours the wires by
  voltage and moves the charges as fast as the current, so never write those values yourself. "calc":false hides the worked-out values until
  the text works them out (a step then sets {"calc":true}). Steps: {"active":"r2"}, {"parts":[{"id":"s1","open":true}]}.
  With sliders: "V":"=V", "R":"=R1". For a circuit at level 3+, pair it with the 3D model or show it alone.
- "pair": two pictures side by side (one above the other on a tall screen). {kind:"pair", a:{...any picture above}, b:{...}}.
  Use it to show the same idea two ways, e.g. a plot or a labelled drawing beside a 3D model. A step changes a half
  with {"a":{...only what changes}} or {"b":{...}}.
A step's "visual" uses the same layout as the picture: {"items":[{"id":"plate1","x":140},{"id":"t2","shape":"text","x":200,"y":260,"text":"..."}]}
(an item already on screen needs only its id and what changes; a new item needs its shape), {"objects":[...]} in a scene3d,
{"active":"n2"} in an idea type, {"a":{"items":[...]}} in a pair.
Colours: ink, mute, line, acc, plus, minus, field, metal, insulator, water, green, battery, paper, hl, or any CSS colour.
Level 4 adds "controls":[{id,label,min,max,step,value,unit?}] (1 to 4 sliders) on the picture. Any number in the picture may then be
the text "=expression" using the slider ids (e.g. "x":"=40+30*V"; + - * / ^, sin cos sqrt abs min max pow log exp, pi), and any text
may contain "{id}", "{id:2}" or "{=expression}" / "{=expression:1}" to show a value ("Q = {=I*t:1} C").
EVERY slider must visibly change the picture, and its physical meaning must show: at 0 current nothing flows, at 0 force
nothing moves (e.g. a wire's "flow":"=I/2" (moving dashes, 0 = still), a moving shape's "dur":"=6/max(I,0.01)",
an arrow's length "=20*F", a glow's "opacity":"=V/12"). A slider nothing uses is removed. On a ready-made 3D model, "flow":"=I/2" sets how fast its moving
particles go (1 = normal, 0 = they stop). Put "controls" INSIDE "visual", never next to it.
A number that follows a slider must start with "=" ("r":"=0.5+V/10"), never a bare name. Never put "{id}" inside a LaTeX formula (tex, sym, big with tex:true):
write formulas with plain letters, and show values in a separate text such as "d = {d} mm". In a "plot", a curve's "f" uses slider ids directly.
In scene3d use exactly the field names above (at, size, r, from, to, path) with plain numbers, so every object can be drawn.
Illustrations: after the section text comes a list of illustration names that fit it. Use those exact names for "icon",
"art" and icon items; never invent a name. If none fits, use one emoji instead.`;

// Sent with each level 3+ request (prompt.js userPrompt), not in the instructions, so they stay short (Dec 19, round 25).
export const PARTS_HELP = `Ready-made 3D parts for a built scene3d (the app builds them; "label" names the part, "spin" turns it, radians a second):
gear {at,teeth,r,thick,axis?,spin?} (two that mesh: opposite spin, speed in inverse ratio of teeth); spring {from,to,r,turns};
shaft {from,to,r}; pipe {path,r,flow?:true}; struts {at (hub),ends:[[x,y,z],...],r} (arms of a frame, a drone);
fins {at,count,gap,size:[w,h,d],axis?}; bolts {at,radius,count,r,axis?}; rotor {at,r,blades,axis?,spin?} (propeller, fan);
spray {from,dir|to,length,spread,drift?:[x,y,z] (wind)} (drops leaving a nozzle); ribbon {path,colors:[start,...,end],w,count?}
(light, a ray, a stream whose colour changes); vessel {at (bottom),r,h,fill (0-1),liquid (colour)} (a beaker with liquid);
extrude {at,outline:[[x,y],...],hole?,depth,axis?} (a flat shape made thick); lathe {at,profile:[[r,y],...],open?} (turned round y).`;
