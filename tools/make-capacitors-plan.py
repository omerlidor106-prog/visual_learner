# Makes extras/demo-capacitors/plan.json (the hand-made pictures for the sample lesson).
# Kept so the plan can be changed and rebuilt: python3 tools/make-capacitors-plan.py
# Each scene says which words of the text it starts at ("from") and how it changes step by step.
import json, math
Y0 = 0.5
def P(x, y, z): return [round(x, 3), round(y + Y0, 3), round(z, 3)]

def plates(lbl_l=None, lbl_r=None, size=2.2, gap=1.2, color='metal'):
    return [
        {"id": "plateL", "shape": "box", "at": P(-gap, 0, 0), "size": [0.16, size, size], "color": color, "opacity": 0.82, **({"label": lbl_l} if lbl_l else {})},
        {"id": "plateR", "shape": "box", "at": P(gap, 0, 0), "size": [0.16, size, size], "color": color, "opacity": 0.82, **({"label": lbl_r} if lbl_r else {})},
    ]
def charges(gap=1.2, spread=0.75, show=True):
    out = []
    for i, y in enumerate([-spread, 0, spread]):
        for j, z in enumerate([-spread, 0, spread]):
            out.append({"id": f"qp{i}{j}", "shape": "sphere", "at": P(-gap + 0.2, y, z), "r": 0.15, "color": "plus", "text": "+"})
            out.append({"id": f"qm{i}{j}", "shape": "sphere", "at": P(gap - 0.2, y, z), "r": 0.15, "color": "minus", "text": "−"})
    return out
def field(gap=1.2):
    out = []
    for k, (y, z) in enumerate([(0, 0), (-0.6, -0.6), (0.6, 0.6), (-0.6, 0.6), (0.6, -0.6)]):
        out.append({"id": f"E{k}", "shape": "arrow", "from": P(-gap + 0.38, y, z), "to": P(gap - 0.38, y, z), "color": "field", "sw": 2.4})
    return out
def slab(op=0.22, size=2.2, gap=1.2, label=None):
    o = {"id": "slab", "shape": "box", "at": P(0, 0, 0), "size": [2 * gap - 0.5, size - 0.1, size - 0.1], "color": "insulator", "opacity": op}
    return [o] + ([{"id": "slabL", "shape": "label", "at": P(0, 0, size / 2 + 0.2), "text": label, "color": "insulator", "size": 14}] if label else [])
battery = [
    {"id": "bat", "shape": "box", "at": P(0, -2.6, 0), "size": [1.0, 0.5, 0.5], "color": "battery", "label": "סוללה"},
    {"id": "bp", "shape": "label", "at": P(-0.7, -2.6, 0.3), "text": "+", "color": "plus", "size": 18},
    {"id": "bm", "shape": "label", "at": P(0.7, -2.6, 0.3), "text": "−", "color": "minus", "size": 18},
    {"id": "w1", "shape": "line", "from": P(-1.2, -1.1, 0), "to": P(-1.2, -2.6, 0), "color": "mute"},
    {"id": "w2", "shape": "line", "from": P(-1.2, -2.6, 0), "to": P(-0.5, -2.6, 0), "color": "mute"},
    {"id": "w3", "shape": "line", "from": P(1.2, -1.1, 0), "to": P(1.2, -2.6, 0), "color": "mute"},
    {"id": "w4", "shape": "line", "from": P(1.2, -2.6, 0), "to": P(0.5, -2.6, 0), "color": "mute"},
]
electrons = {"id": "flow", "shape": "flow", "path": [P(-1.2, -1.1, 0), P(-1.2, -2.6, 0), P(-0.5, -2.6, 0), P(0.5, -2.6, 0), P(1.2, -2.6, 0), P(1.2, -1.1, 0)],
             "count": 7, "r": 0.13, "color": "minus", "text": "−", "speed": 0.18}
rm = lambda *ids: [{"id": i, "remove": True} for i in ids]
cam = {"yaw": -0.32, "pitch": 0.28, "dist": 10}

lone = [{"id": "q0", "shape": "sphere", "at": P(0, 0, 0), "r": 0.38, "color": "plus", "text": "+"}]
for k in range(8):
    a = k * math.pi / 4
    d = (math.cos(a), math.sin(a), 0)
    lone.append({"id": f"rad{k}", "shape": "arrow", "from": P(d[0] * 0.55, d[1] * 0.55, 0), "to": P(d[0] * 1.7, d[1] * 1.7, 0), "color": "field"})
for k, d in enumerate([(0, 0, 1), (0, 0, -1)]):
    lone.append({"id": f"radz{k}", "shape": "arrow", "from": P(0, 0, d[2] * 0.55), "to": P(0, 0, d[2] * 1.7), "color": "field"})
lone.append({"id": "loneL", "shape": "label", "at": P(0, -2.1, 0), "text": "מטען יוצר שדה חשמלי סביבו", "size": 15})
lone_ids = [o["id"] for o in lone]

scenes = []
scenes.append({
    "id": "intro", "title": "מהשדה החשמלי אל הקבל",
    "caption": "מטען בודד: החצים הצהובים הם השדה החשמלי שהוא יוצר סביבו.",
    "visual": {"kind": "scene3d", "fit": 3.2, "camera": cam, "objects": lone},
    "steps": [
        {"from": "כעת אנו עוברים אל היישום ההנדסי",
         "caption": "עכשיו השאלה היא איך לשמור מטען ואנרגיה במקום אחד, ולשחרר אותם כשצריך.",
         "visual": {"objects": rm(*lone_ids) + plates() + charges() + field() + [{"id": "store", "shape": "label", "at": P(0, 1.75, 0), "text": "מטען ואנרגיה אגורים", "size": 15}]}},
        {"from": "הרכיב המבצע תפקיד זה נקרא",
         "caption": "הרכיב שעושה את זה נקרא קבל.",
         "visual": {"objects": [{"id": "store", "text": "קבל", "size": 26, "color": "acc"}]}},
    ],
})
scenes.append({
    "id": "build", "title": "ממה בנוי קבל ואיך הוא נטען", "from": "מבחינה פיזיקלית, קבל הוא",
    "caption": "שני לוחות מוליכים (הדקים), ובאמצע חומר מבודד שמפריד ביניהם.",
    "visual": {"kind": "scene3d", "fit": 3.4, "camera": cam,
               "objects": plates("הדק", "הדק") + slab(0.28, label="חומר מבודד")},
    "steps": [
        {"from": "כאשר מחברים את שני ההדקים אל סוללה",
         "caption": "מחברים את שני ההדקים לסוללה.",
         "visual": {"objects": battery}},
        {"from": "הסוללה שואבת אלקטרונים מהדק אחד",
         "caption": "הסוללה שואבת אלקטרונים (−) מההדק השמאלי ודוחפת אותם אל הימני.",
         "visual": {"objects": [electrons]}},
        {"from": "כתוצאה מכך נטען הדק אחד",
         "caption": "הדק אחד נשאר חיובי (+q) והשני שלילי (−q): אותו גודל, סימן הפוך.",
         "visual": {"objects": [{"id": "flow", "count": 3, "speed": 0.08}, {"id": "plateL", "label": "+q", "labelColor": "plus"}, {"id": "plateR", "label": "−q", "labelColor": "minus"}] + charges()}},
        {"from": "וביניהם נוצרים שדה חשמלי",
         "caption": "בין הלוחות נוצר שדה חשמלי (חצים צהובים) והפרש פוטנציאלים, כלומר מתח.",
         "visual": {"objects": rm("flow", "slabL") + [{"id": "slab", "opacity": 0.12}] + field() + [{"id": "dv", "shape": "label", "at": P(0, 1.55, 0), "text": "ΔV", "color": "field", "size": 22}]}},
    ],
})
# 2D: convention q
plate_items = [
    {"id": "pl", "shape": "rect", "x": 112, "y": 60, "w": 18, "h": 160, "r": 4, "fill": "metal"},
    {"id": "pr", "shape": "rect", "x": 270, "y": 60, "w": 18, "h": 160, "r": 4, "fill": "metal"},
]
for k, y in enumerate([80, 110, 140, 170, 200]):
    plate_items.append({"id": f"sp{k}", "shape": "text", "x": 145, "y": y, "text": "+", "size": 22, "weight": 800, "color": "plus"})
    plate_items.append({"id": f"sm{k}", "shape": "text", "x": 255, "y": y, "text": "−", "size": 22, "weight": 800, "color": "minus"})
plate_items += [
    {"id": "lq1", "shape": "tex", "x": 121, "y": 36, "w": 80, "h": 34, "tex": "+q", "size": 22},
    {"id": "lq2", "shape": "tex", "x": 279, "y": 36, "w": 80, "h": 34, "tex": "-q", "size": 22},
    {"id": "eq", "shape": "text", "x": 200, "y": 262, "text": "המטען על הקבל = q (הגודל שעל כל הדק)", "size": 16, "weight": 700},
]
scenes.append({
    "id": "convention", "title": "מה פירוש \"המטען על הקבל\"",
    "caption": "q הוא הגודל של המטען שעל כל הדק לחוד, לא הסכום של שניהם.",
    "from": "כלל מוסכם וחשוב בקורס",
    "visual": {"kind": "diagram", "view": [400, 290], "items": plate_items + [{"id": "glowL", "shape": "rect", "x": 104, "y": 52, "w": 34, "h": 176, "r": 8, "stroke": "acc", "sw": 3, "glow": True}]},
    "steps": [
        {"from": "ולא לסכום המטענים הכולל",
         "caption": "אם מחברים את שני ההדקים יחד: פלוס q ועוד מינוס q יוצא אפס.",
         "visual": {"items": rm("glowL") + [{"id": "eq", "remove": True}, {"id": "sum", "shape": "tex", "x": 200, "y": 262, "w": 300, "h": 40, "tex": "(+q) + (-q) = 0", "size": 22},
                    {"id": "glowAll", "shape": "rect", "x": 104, "y": 52, "w": 192, "h": 176, "r": 10, "stroke": "mute", "sw": 2, "dash": True}]}},
    ],
})
# cards
cards = [
    {"id": "q", "big": "q", "tex": True, "title": "מטען חשמלי", "sub": "יחידה: קולון (C)", "color": "plus"},
    {"id": "V", "big": "V", "tex": True, "title": "מתח (הפרש פוטנציאלים)", "sub": "יחידה: וולט (V)", "color": "field"},
    {"id": "C", "big": "C", "tex": True, "title": "קיבול", "sub": "יחידה: פאראד (F)", "color": "acc"},
]
scenes.append({
    "id": "symbols", "title": "מילון סמלים",
    "caption": "שלוש אותיות שילוו את כל הפרק.",
    "from": "פרק שני: מילון סמלים",
    "visual": {"kind": "cards", "columns": 3, "cards": cards},
    "steps": [
        {"from": "המטען החשמלי על הקבל: מסומן", "caption": "q: כמה מטען יש על ההדק החיובי (ובאותו גודל על השלילי).", "visual": {"active": "q"}},
        {"from": "הפרש הפוטנציאלים (המתח) בין ההדקים: מסומן", "caption": "V: ההפרש בפוטנציאל בין ההדק החיובי לשלילי.", "visual": {"active": "V"}},
        {"from": "הקיבול החשמלי: מסומן", "caption": "C: נמדד בפאראד. פאראד אחד = קולון אחד לכל וולט.",
         "visual": {"active": "C", "cards": [{"id": "C", "sub": "פאראד אחד = קולון לכל וולט (1 F = 1 C/V)"}]}},
    ],
})
# sub-units ladder
rows = [("F", "פאראד", "1", 1.0), ("\\mu F", "מיקרו-פאראד", "10^{-6}", 0.5), ("nF", "ננו-פאראד", "10^{-9}", 0.25), ("pF", "פיקו-פאראד", "10^{-12}", 0.04)]
items = []
for k, (sym, name, val, frac) in enumerate(rows):
    y = 50 + k * 60
    items += [
        {"id": f"bar{k}", "shape": "rect", "x": 150, "y": y, "w": max(6, 180 * frac), "h": 30, "r": 6, "fill": "acc", "opacity": 0.85},
        {"id": f"sym{k}", "shape": "tex", "x": 30, "y": y + 15, "w": 54, "h": 34, "tex": "\\mathrm{" + sym + "}" if k else "\\mathrm{F}", "size": 20},
        {"id": f"val{k}", "shape": "tex", "x": 100, "y": y + 15, "w": 92, "h": 34, "tex": val + "\\,\\mathrm{F}" if k else "1\\,\\mathrm{F}", "size": 15},
        {"id": f"nm{k}", "shape": "text", "x": 395, "y": y + 15, "text": name, "size": 14, "anchor": "end", "color": "mute"},
    ]
items.append({"id": "axisnote", "shape": "text", "x": 200, "y": 22, "text": "כל שלב קטן פי אלף מהקודם", "size": 15, "weight": 700})
def glow(k): return {"items": [{"id": f"bar{j}", "glow": j == k, "opacity": 1 if j == k else 0.35} for j in range(4)]}
scenes.append({
    "id": "subunits", "title": "תת-יחידות של קיבול",
    "caption": "פאראד אחד הוא ענק. ברכיבים אמיתיים משתמשים ביחידות קטנות בהרבה.",
    "from": "תת-יחידות נפוצות של קיבול",
    "visual": {"kind": "diagram", "view": [400, 290], "items": items},
    "steps": [
        {"from": "מיקרו-פאראד השווה", "caption": "מיקרו-פאראד: מיליונית של פאראד.", "visual": glow(1)},
        {"from": "ננו-פאראד השווה", "caption": "ננו-פאראד: אלף פעמים קטן ממיקרו.", "visual": glow(2)},
        {"from": "ופיקו-פאראד השווה", "caption": "פיקו-פאראד: עוד אלף פעמים קטן יותר.", "visual": glow(3)},
    ],
})
# water tanks
def tank(prefix, x, w, label):
    return [
        {"id": prefix + "water", "shape": "rect", "x": x, "y": 240, "w": w, "h": 0, "fill": "water", "opacity": 0.8},
        {"id": prefix + "tank", "shape": "rect", "x": x, "y": 70, "w": w, "h": 170, "r": 6, "stroke": "ink", "sw": 2.5},
        {"id": prefix + "lbl", "shape": "text", "x": x + w / 2, "y": 262, "text": label, "size": 15, "weight": 700},
    ]
tanks = tank("n", 80, 70, "מכל צר") + tank("w", 215, 160, "מכל רחב")
rise = [{"id": "nwater", "y": 190, "h": 50}, {"id": "wwater", "y": 190, "h": 50},
        {"id": "m1", "shape": "line", "x1": 40, "y1": 190, "x2": 390, "y2": 190, "color": "mute", "sw": 1.2, "dash": True},
        {"id": "hArrow", "shape": "arrow", "x1": 50, "y1": 238, "x2": 50, "y2": 194, "color": "field", "sw": 2.5, "head": 8},
        {"id": "hTxt", "shape": "text", "x": 8, "y": 172, "text": "מטר אחד", "size": 13, "weight": 700, "color": "field", "anchor": "start"},
        {"id": "nL", "shape": "text", "x": 115, "y": 40, "text": "מעט ליטרים", "size": 14, "color": "water", "weight": 700},
        {"id": "wL", "shape": "text", "x": 295, "y": 40, "text": "הרבה ליטרים", "size": 14, "color": "water", "weight": 700}]
scenes.append({
    "id": "tanks", "title": "קיבול: כמו מכל מים",
    "caption": "שני מכלים באותו גובה. האחד צר והשני רחב.",
    "from": "התכונה המרכזית המאפיינת כל קבל",
    "visual": {"kind": "diagram", "view": [400, 290], "items": tanks},
    "steps": [
        {"from": "ככל ששטח הבסיס של המכל רחב יותר",
         "caption": "מעלים את המים באותו גובה בשני המכלים: הרחב מחזיק הרבה יותר מים.",
         "visual": {"items": rise}},
        {"from": "באופן דומה, הקיבול מודד",
         "caption": "בקבל: המים הם המטען q, הגובה הוא המתח V, והרוחב הוא הקיבול C.",
         "visual": {"items": [{"id": "hTxt", "text": "וולט אחד (V)"}, {"id": "nL", "text": "מעט מטען q", "color": "plus"}, {"id": "wL", "text": "הרבה מטען q", "color": "plus"},
                              {"id": "nlbl", "text": "קיבול קטן"}, {"id": "wlbl", "text": "קיבול גדול"}]}},
    ],
})
legend = [{"id": "C", "sym": "C", "text": "קיבול, בפאראד (F)"}, {"id": "q", "sym": "q", "text": "מטען על כל הדק, בקולון (C)"}, {"id": "V", "sym": "V", "text": "מתח בין ההדקים, בוולט (V)"}]
scenes.append({
    "id": "definition", "title": "ההגדרה: קיבול = מטען חלקי מתח",
    "caption": "כמה מטען נאגר על כל וולט של מתח.",
    "from": "מתוך הגדרה פיזיקלית זו, הקיבול",
    "visual": {"kind": "formula", "tex": "C = \\frac{q}{V}", "legend": legend},
    "steps": [
        {"from": "משוואה זו אומרת שהקיבול שווה", "caption": "הקיבול = המטען על כל הדק, חלקי המתח בין ההדקים.", "visual": {"active": "C"}},
    ],
})
scenes.append({
    "id": "forms", "title": "משולש הנוסחה",
    "caption": "מכסים את מה שמחפשים, והשניים שנשארים אומרים איך לחשב אותו.",
    "from": "על ידי כפל בהצלבה מתקבלות",
    "visual": {"kind": "formula", "tex": "C = \\frac{q}{V}", "triangle": {"top": "q", "left": "C", "right": "V", "hide": "left"}},
    "steps": [
        {"from": "משוואות אלה אומרות שכאשר הקיבול ידוע", "caption": "מחפשים את q? מכסים אותו: נשארים C ו־V זה ליד זה, כלומר כפל.",
         "visual": {"tex": "q = C \\cdot V", "triangle": {"hide": "top"}}},
        {"from": "ואילו המתח בין ההדקים שווה", "caption": "מחפשים את V? מכסים אותו: q למעלה ו־C למטה, כלומר חילוק.",
         "visual": {"tex": "V = \\frac{q}{C}", "triangle": {"hide": "right"}}},
    ],
})
gx = {"label": "מתח V (וולט)", "min": 0, "max": 30}
gy = {"label": "מטען q (מיקרו-קולון)", "min": 0, "max": 150}
scenes.append({
    "id": "constant", "title": "הקיבול לא משתנה",
    "caption": "לכל קבל קו ישר משלו: השיפוע שלו הוא הקיבול.",
    "from": "דגש פיזיקלי חשוב ביותר",
    "visual": {"kind": "graph", "x": gx, "y": gy, "lines": [{"id": "c", "slope": 5, "label": "C"}],
               "points": [{"id": "a", "x": 12, "y": 60, "label": "מתח מסוים"}]},
    "steps": [
        {"from": "אם נחבר את אותו קבל לסוללה בעלת מתח כפול",
         "caption": "מתח כפול נותן מטען כפול. הנקודה זזה על אותו קו, והשיפוע (הקיבול) לא משתנה.",
         "visual": {"points": [{"id": "a", "color": "mute", "label": ""}, {"id": "b", "x": 24, "y": 120, "label": "מתח כפול, מטען כפול", "side": "left", "glow": True}]}},
    ],
})
scenes.append({
    "id": "geometry", "title": "במה כן תלוי הקיבול",
    "caption": "רק בצורה ובחומר: גודל הלוחות, המרחק ביניהם והחומר המבודד.",
    "from": "הקיבול של רכיב נתון תלוי אך ורק",
    "visual": {"kind": "scene3d", "fit": 3.2, "camera": {"yaw": -0.3, "pitch": 0.3, "dist": 10},
               "objects": plates() + slab(0.18) + [{"id": "dArr", "shape": "arrow", "from": P(-1.1, -1.45, 1.1), "to": P(1.1, -1.45, 1.1), "color": "acc"},
                                                    {"id": "dTxt", "shape": "label", "at": P(0, -1.8, 1.1), "text": "מרחק d", "color": "acc"}]},
    "steps": [
        {"from": "שטחם", "caption": "לוחות גדולים יותר (שטח A גדול) = קיבול גדול יותר.",
         "visual": {"objects": [{"id": "plateL", "size": [0.16, 2.9, 2.9], "label": "שטח A"}, {"id": "plateR", "size": [0.16, 2.9, 2.9]}, {"id": "slab", "size": [1.9, 2.8, 2.8]}]}},
        {"from": "והמרחק ביניהם", "caption": "לוחות קרובים יותר (d קטן) = קיבול גדול יותר.",
         "visual": {"objects": [{"id": "plateL", "at": P(-0.6, 0, 0)}, {"id": "plateR", "at": P(0.6, 0, 0)}, {"id": "slab", "size": [0.7, 2.8, 2.8]},
                                {"id": "dArr", "from": P(-0.5, -1.8, 1.45), "to": P(0.5, -1.8, 1.45)}, {"id": "dTxt", "at": P(0, -2.15, 1.45)}]}},
        {"from": "בחומר המבודד הנמצא בתווך", "caption": "והחומר המבודד שבין הלוחות משפיע גם הוא (נלמד על זה בחלק הבא).",
         "visual": {"objects": [{"id": "slab", "opacity": 0.7}, {"id": "plateL", "label": ""}, {"id": "slabL", "shape": "label", "at": P(0, 0, 1.6), "text": "חומר מבודד", "color": "insulator", "size": 15}]}},
    ],
})
scenes.append({
    "id": "example", "title": "דוגמה מספרית",
    "caption": "קבל של חמישה מיקרו-פאראד: הקו שלו עולה 5 מיקרו-קולון לכל וולט.",
    "from": "מיקרו-דוגמה מספרית",
    "visual": {"kind": "graph", "x": gx, "y": gy, "lines": [{"id": "c", "slope": 5, "label": "C = 5 μF"}]},
    "steps": [
        {"from": "ואנו מחברים אותו לסוללה", "caption": "סוללה של 12 וולט.",
         "visual": {"points": [{"id": "v12", "x": 12, "y": 0, "xText": "12 V", "guides": False, "color": "field"}]}},
        {"from": "נחשב את המטען החשמלי", "caption": "עולים מ־12 וולט עד הקו: q = 5 × 12 = 60 מיקרו-קולון.",
         "visual": {"points": [{"id": "v12", "y": 60, "label": "60 μC", "yText": "60", "guides": True, "color": "plus", "glow": True}]}},
        {"from": "אם נחליף את הסוללה במקור מתח", "caption": "24 וולט (פי שניים): המטען מוכפל ל־120 מיקרו-קולון.",
         "visual": {"points": [{"id": "v12", "glow": False, "color": "mute"}, {"id": "v24", "x": 24, "y": 120, "label": "120 μC", "xText": "24 V", "yText": "120", "color": "plus", "glow": True}]}},
        {"from": "אך קיבול הקבל יישאר", "caption": "שתי הנקודות על אותו קו: הקיבול נשאר 5 מיקרו-פאראד.",
         "visual": {"lines": [{"id": "c", "label": "C = 5 μF (לא השתנה)"}]}},
    ],
})
plan = {"title": "קבלים: התמונה הגדולה, הגדרה ומילון סמלים", "scenes": scenes}
import os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'extras', 'demo-capacitors', 'plan.json')
json.dump(plan, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(scenes))
