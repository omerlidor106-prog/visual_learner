// Ready-made 3D models, family "מתמטיקה וגאומטריה" (geometry): the solids, 3D axes with a point and a vector,
// a fraction wall, Pythagoras' theorem (3-4-5) with its squares.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
(function () {
  VL.models.family('geometry', 'מתמטיקה וגאומטריה');
  const { ball, box, cyl, rod, tube, arrow, line, label } = VL.models.make;
  const PI = Math.PI;
  const gl = (more) => ({ mat: 'glossy', ...more });

  // ---- the solids side by side: cube, box, cylinder, cone, pyramid, sphere, prism
  VL.models.add('solids', {
    title: 'גופים הנדסיים',
    words: ['גופים הנדסיים', 'גוף הנדסי', 'קובייה', 'תיבה', 'גליל', 'חרוט', 'פירמידה', 'כדור', 'מנסרה', 'נפח', 'שטח פנים', 'solids', 'cube', 'cylinder', 'cone', 'sphere', 'prism', 'volume', 'פאות', 'מקצועות', 'קודקודים'],
    camera: { yaw: -0.35, pitch: 0.4, dist: 12 },
    turn: false,
    parts: {
      cube: { name: 'קובייה', objects: [box([-2.4, -0.2, -0.9], [1.1, 1.1, 1.1], '#e63946', gl())], pin: [-2.4, 0.4, -0.9] },
      cuboid: { name: 'תיבה', objects: [box([-0.6, -0.4, -0.9], [1.6, 0.7, 0.9], '#f4a261', gl())], pin: [-0.6, 0.0, -0.9] },
      cylinder: { name: 'גליל', objects: [cyl([1.3, -0.15, -0.9], 0.5, 1.2, '#2a9d8f', gl({ sides: 32 }))], pin: [1.3, 0.45, -0.9] },
      cone: { name: 'חרוט', objects: [cyl([2.9, -0.1, -0.9], 0.6, 1.3, '#8338ec', gl({ r2: 0, sides: 32 }))], pin: [2.9, 0.5, -0.9] },
      pyramid: { name: 'פירמידה', objects: [cyl([-1.6, -0.15, 1.0], 0.85, 1.2, '#ffb703', gl({ r2: 0, sides: 4, rot: PI / 4 }))], pin: [-1.6, 0.45, 1.0] },
      sphere: { name: 'כדור', objects: [ball([0.4, -0.15, 1.0], 0.62, '#3a86ff', gl())], pin: [0.4, 0.45, 1.0] },
      prism: { name: 'מנסרה משולשת', objects: [cyl([2.2, -0.15, 1.0], 0.75, 1.1, '#06d6a0', gl({ sides: 3, axis: 'z', rot: PI / 2 }))], pin: [2.2, 0.35, 1.0] },
    },
  });

  // ---- 3D axes: x, y, z with marks, the origin, a point with its guides, a vector, the floor plane
  {
    const ticks = (axis) => [1, 2].map((v) => { const p = [0, 0, 0]; p[axis] = v; const q = [...p]; q[axis === 1 ? 0 : 1] += 0.1; return line(p, q, '#495057'); });
    const P = [2, 1.5, 1.2];
    VL.models.add('coordinate_axes', {
      title: 'מערכת צירים במרחב',
      words: ['מערכת צירים', 'צירים', 'ציר x', 'ציר y', 'ציר z', 'קואורדינטות', 'וקטור', 'וקטורים', 'ראשית הצירים', 'coordinates', 'axes', 'vector', 'vectors', 'origin', 'מרחב תלת ממדי'],
      camera: { yaw: -0.55, pitch: 0.35, dist: 9 },
      turn: false,
      ground: false,
      parts: {
        x_axis: { name: 'ציר x', objects: [arrow([-0.4, 0, 0], [2.8, 0, 0], '#e63946', { w: 0.03 }), ...ticks(0), label([3.0, 0, 0], 'x', '#e63946', { size: 18 })], pin: [2.6, 0, 0] },
        y_axis: { name: 'ציר y', objects: [arrow([0, -0.4, 0], [0, 2.6, 0], '#2a9d8f', { w: 0.03 }), ...ticks(1), label([0, 2.8, 0], 'y', '#2a9d8f', { size: 18 })], pin: [0, 2.4, 0] },
        z_axis: { name: 'ציר z', objects: [arrow([0, 0, -0.4], [0, 0, 2.6], '#3a86ff', { w: 0.03 }), ...ticks(2), label([0, 0, 2.8], 'z', '#3a86ff', { size: 18 })], pin: [0, 0, 2.4] },
        origin: { name: 'ראשית הצירים', objects: [ball([0, 0, 0], 0.08, '#212529')], pin: [0, 0, 0] },
        point: { name: 'נקודה (2, 1.5, 1.2)', objects: [ball(P, 0.11, '#ffb703', { mat: 'glow' }), line(P, [P[0], 0, P[2]], '#ffb703', { dash: true }), line([P[0], 0, P[2]], [P[0], 0, 0], '#ffb703', { dash: true }), line([P[0], 0, P[2]], [0, 0, P[2]], '#ffb703', { dash: true })], pin: P },
        vector: { name: 'וקטור', objects: [arrow([0, 0, 0], P, '#8338ec', { w: 0.05 })], pin: P.map((v) => v / 2) },
        plane: { name: 'מישור xz', objects: [box([1.1, 0, 1.1], [2.6, 0.01, 2.6], '#90e0ef', { opacity: 0.25, zb: 2 })], pin: [2.2, 0, 2.2] },
      },
    });
  }

  // ---- a fraction wall: one whole, then halves, thirds, quarters, sixths, eighths, each row as long as the whole
  {
    const row = (n, y, color) => Array.from({ length: n }, (_, i) => box([-2.4 + (4.8 / n) * (i + 0.5), y, 0], [4.8 / n - 0.06, 0.48, 0.5], color, gl()));
    VL.models.add('fraction_wall', {
      title: 'קיר השברים',
      words: ['שבר', 'שברים', 'חצי', 'שליש', 'רבע', 'שמינית', 'מכנה', 'מונה', 'שברים שווים', 'fraction', 'fractions', 'half', 'quarter', 'third', 'numerator', 'denominator'],
      camera: { yaw: -0.25, pitch: 0.25, dist: 10 },
      turn: false,
      ground: false,
      parts: {
        whole: { name: 'שלם (1)', objects: row(1, 1.5, '#e63946'), pin: [2.4, 1.5, 0.25] },
        halves: { name: 'חצאים (1/2)', objects: row(2, 0.9, '#f4a261'), pin: [2.4, 0.9, 0.25] },
        thirds: { name: 'שלישים (1/3)', objects: row(3, 0.3, '#ffb703'), pin: [2.4, 0.3, 0.25] },
        quarters: { name: 'רבעים (1/4)', objects: row(4, -0.3, '#2a9d8f'), pin: [2.4, -0.3, 0.25] },
        sixths: { name: 'שישיות (1/6)', objects: row(6, -0.9, '#3a86ff'), pin: [2.4, -0.9, 0.25] },
        eighths: { name: 'שמיניות (1/8)', objects: row(8, -1.5, '#8338ec'), pin: [2.4, -1.5, 0.25] },
      },
    });
  }

  // ---- Pythagoras: a right triangle with sides 3, 4 and 5, a square of small cubes on each side (9 + 16 = 25)
  {
    const s = 0.42; // one unit of length
    const A = [0, 0, 0], B = [4 * s, 0, 0], C = [0, 3 * s, 0];
    const grid = (n, place, color) => { const out = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) out.push(box(place(i, j), [s * 0.92, s * 0.92, 0.12], color, gl())); return out; };
    // the square on the long side: u runs along it from B to C, v points away from the triangle
    const u = [-4 / 5, 3 / 5], v = [3 / 5, 4 / 5];
    const hyp = grid(5, (i, j) => [B[0] + (i + 0.5) * s * u[0] + (j + 0.5) * s * v[0], B[1] + (i + 0.5) * s * u[1] + (j + 0.5) * s * v[1], 0], '#8338ec').map((o) => ({ ...o, tilt: [0, 0, Math.atan2(u[1], u[0])] }));
    VL.models.add('pythagoras', {
      title: 'משפט פיתגורס',
      words: ['פיתגורס', 'משפט פיתגורס', 'משולש ישר זווית', 'יתר', 'ניצב', 'ניצבים', 'pythagoras', 'pythagorean', 'hypotenuse', 'right triangle', 'a^2+b^2=c^2'],
      camera: { yaw: 0, pitch: 0.1, dist: 9 },
      turn: false,
      ground: false,
      parts: {
        triangle: { name: 'משולש ישר זווית', objects: [rod(A, B, 0.05, '#212529'), rod(A, C, 0.05, '#212529'), rod(B, C, 0.05, '#212529')], pin: [s * 1.3, s * 1, 0] },
        right_angle: { name: 'זווית ישרה', objects: [line([0.3, 0, 0.05], [0.3, 0.3, 0.05], '#e63946'), line([0, 0.3, 0.05], [0.3, 0.3, 0.05], '#e63946')], pin: [0.3, 0.3, 0] },
        square_a: { name: 'ריבוע הניצב 3 (9)', objects: grid(3, (i, j) => [-(i + 0.5) * s, (j + 0.5) * s, 0], '#2a9d8f'), pin: [-1.5 * s, 3 * s, 0] },
        square_b: { name: 'ריבוע הניצב 4 (16)', objects: grid(4, (i, j) => [(i + 0.5) * s, -(j + 0.5) * s, 0], '#f4a261'), pin: [2 * s, -4 * s, 0] },
        square_c: { name: 'ריבוע היתר 5 (25)', objects: hyp, pin: [B[0] + 2.5 * s * (u[0] + v[0]), 2.5 * s * (u[1] + v[1]) + 0.3, 0] },
      },
    });
  }
})();
