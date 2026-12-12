// The picture language the AI is taught (part of the instructions in prompt.js): every picture
// type the frame can draw (frame/plugins/*), with its exact shape, and which type suits which
// kind of text. Since Dec 12 (Omer: "a tool for any kind of text, not just physics") the first
// choice is one of eight general "idea" types (process, timeline, compare, cycle, tree, cause,
// plot, labelled), each drawn richly by the frame; the AI only picks the type and fills it in.

export const LEVEL_RULES = `Levels:
1 = still picture: an idea type (process, timeline, compare, cycle, tree, cause, plot, labelled) or a still diagram; no movement.
2 = the same picture built up with the reading: steps light the nodes one by one ("active"), arrows run, flat drawings may move (flow, along, blink, glow).
3 = 3D: a "scene3d" (or a "pair" of an idea picture beside a 3D model) ONLY when the subject really has a shape in space
    (a body part, a molecule, a machine, a building, a landscape, a device). For anything else (history, ideas, language, economics,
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
- a physical situation drawn as it looks -> "diagram" (flat) or "scene3d" (3D)
Use the idea types for most texts; they are drawn richly by the app (cards, colours, icons, lit arrows).

Idea types. A "node" is {"id":"n1","text":"short name (1-4 words)","note":"one short line explaining it","icon":"one emoji","tone":"..."}.
Give every node a unique string id, a fitting emoji icon and a short note. Use 3 to 7 nodes. "tone" colours by MEANING and is one of:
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
Steps in idea types light the part being read: {"active":"n2"} (the node, row, curve, point or part with that id). Lit nodes stay lit;
later ones are shown faint until the reading reaches them, so the picture builds up with the text. To show exactly the first n nodes: {"reveal":n}.
In the first "visual" set "active" to the first node, so the picture starts small and grows step by step.
A step may also change or add a node: {"nodes":[{"id":"n6","text":"...","note":"...","icon":"..."}],"active":"n6"}.
In any text, a formula goes between $ signs: "the energy $E=mc^2$". Never write raw LaTeX without $ in a text.

Other types:
- "diagram": flat drawing. {kind:"diagram", view:[w,h] (default [400,300]), items:[...]}. Every item is one flat object with a unique "id"
  and a "shape" field naming what it is, with its numbers beside it (never nested), e.g.
  {"id":"plate1","shape":"rect","x":120,"y":60,"w":20,"h":180,"fill":"metal"} or {"id":"t1","shape":"text","x":200,"y":30,"text":"..."}.
  Shapes: rect {x,y,w,h,r?} (x,y = top-left corner); circle {x,y,r}; line|arrow {x1,y1,x2,y2}; polygon {points:[[x,y],...]}; path {d};
  text {x,y,text,size?,weight?,anchor?:"middle"|"start"(left edge at x)|"end"}; tex {x,y,w,h,tex} (a LaTeX formula centred in its box).
  Style on any item: fill, stroke, sw (line width), opacity, dash:true. Movement (level 2+ only): flow:true (dashes travel along a line),
  blink:true, glow:true, along:[[x,y],...] + dur (seconds): the shape keeps travelling through these points.
  A formula in a diagram is a "tex" item, never a "text" item.
- "graph": chart of straight lines through zero. {kind:"graph", x:{label,max}, y:{label,max}, lines:[{id,slope,label?,color?}],
  points:[{id,x,y,label?,guides?:true}], note?} (for curves use "plot")
- "cards": a few cards side by side. {kind:"cards", columns?, active?:id, cards:[{id,big,tex?:true (big is LaTeX),title?,sub?,color?}]}
- "formula": one big formula with a legend. {kind:"formula", tex, note?, legend?:[{id,sym,text}], active?:id,
  triangle?:{top,left,right,hide?:"top"|"left"|"right"}}
- "scene3d": 3D scene the reader can turn. {kind:"scene3d", fit? (scene radius), camera?:{yaw,pitch,dist}, objects:[...]}. Every object
  has an "id" and a "shape" field, e.g. {"id":"p1","shape":"box","at":[-1,0,0],"size":[0.1,2,2],"color":"metal"}. Shapes:
  box {at:[x,y,z],size:[w,h,d],color,opacity?,label?}; sphere {at,r,color,text?}; line|arrow {from:[x,y,z],to,color,dash?};
  label {at,text,color?,size?}; flow {path:[[x,y,z],...],count,r?,color,text?,speed?} (balls travelling along a path).
  Axes: x right, y up, z toward the viewer. Keep the scene within about 3 units of the centre.
- "pair": two pictures side by side (one above the other on a tall screen). {kind:"pair", a:{...any picture above}, b:{...}}.
  Use it to show the same idea two ways, e.g. a plot or a labelled drawing beside a 3D model. A step changes a half
  with {"a":{...only what changes}} or {"b":{...}}.
A step's "visual" uses the same layout as the picture: {"items":[{"id":"plate1","x":140},{"id":"t2","shape":"text","x":200,"y":260,"text":"..."}]}
(an item already on screen needs only its id and what changes; a new item needs its shape), {"objects":[...]} in a scene3d,
{"active":"n2"} in an idea type, {"a":{"items":[...]}} in a pair.
Colours: ink, mute, line, acc, plus, minus, field, metal, insulator, water, green, battery, paper, hl, or any CSS colour.
Level 4 adds "controls":[{id,label,min,max,step,value,unit?}] (1 to 4 sliders) on the picture. Any number in the picture may then be
the text "=expression" using the slider ids (e.g. "x":"=40+30*V"; + - * / ^, sin cos sqrt abs min max pow log exp, pi), and any text
may contain "{id}" or "{id:2}" to show a slider's value. Use this so moving a slider changes the picture in a way that teaches.
A number that follows a slider must start with "=" ("r":"=0.5+V/10"), never a bare name. Never put "{id}" inside a LaTeX formula (tex, sym, big with tex:true):
write formulas with plain letters, and show values in a separate text such as "d = {d} mm". In a "plot", a curve's "f" uses slider ids directly.
In scene3d use exactly the field names above (at, size, r, from, to, path) with plain numbers, so every object can be drawn.`;
