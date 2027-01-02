// Small solid models turned into pixel art, for things that are seen from every side on the square.
// A model is a function of the walking frame (0 standing, 1 and 2 stepping) that returns its parts. One unit is one
// pixel: x goes forward, y to the model's own left, z up, and (0, 0, 0) lies on the ground below the middle.
// The ground is seen as on the square: a step towards us is half as long on the screen as a step to the side.
// The renderer of px-factory knows only the corners of the paving and cannot part what is before and behind a rider.
const png = require('./png.js')
const { hypot, min, max, abs, round, SQRT1_2, sin, cos } = Math

const clamp = (v, a, b) => max(a, min(b, v))
// Every shape takes its colour last: '#rrggbb', or a function (x, y, z) => '#rrggbb' for patterns.
// more: { soft: n } melts a part into the other soft parts around it, { glow: true } keeps the colour free of shade,
// { on: true } is painted on: it never sticks out of the outline of the other parts,
// { thin: true } leaves out the dark line between the part and what lies behind it.
const part = (near, color, more) => ({ near, color, ...more })
// An ellipsoid around (x, y, z) with the half sizes a, b, c.
const ball = ([x, y, z], [a, b = a, c = a], color, more) => part((X, Y, Z) => {
  const p = (X - x) / a, q = (Y - y) / b, r = (Z - z) / c, k0 = hypot(p, q, r), k1 = hypot(p / a, q / b, r / c)
  return k1 < 1e-6 ? -min(a, b, c) : (k0 * (k0 - 1)) / k1
}, color, more)
// A box around (x, y, z) with the half sizes a, b, c and rounded edges of radius r.
const box = ([x, y, z], [a, b, c], color, more = {}) => part((X, Y, Z) => {
  const r = more.r ?? 0.5, p = abs(X - x) - a + r, q = abs(Y - y) - b + r, s = abs(Z - z) - c + r
  return hypot(max(p, 0), max(q, 0), max(s, 0)) + min(max(p, q, s), 0) - r
}, color, more)
// A rod from one point to the other, r thick at the start and r2 at the end. Legs, necks, tails, handlebars.
const rod = (from, to, r, color, more = {}) => {
  const d = to.map((v, i) => v - from[i]), all = d.reduce((n, v) => n + v * v, 0) || 1, r2 = more.r2 ?? r
  return part((X, Y, Z) => {
    const p = X - from[0], q = Y - from[1], s = Z - from[2], t = clamp((p * d[0] + q * d[1] + s * d[2]) / all, 0, 1)
    return hypot(p - d[0] * t, q - d[1] * t, s - d[2] * t) - (r + (r2 - r) * t)
  }, color, more)
}
// A wheel that rolls forward: radius r, w thick to each side. hole: the radius of the opening in a ring.
const wheel = ([x, y, z], r, w, color, more = {}) => part((X, Y, Z) => {
  const q = hypot(X - x, Z - z)
  return max(q - r, abs(Y - y) - w, more.hole ? more.hole - q : -1e9)
}, color, more)
// A flat piece with straight edges: corners are points [x, z] of a side view, in order round the outline; y is its
// middle and w half its thickness. For fins, manes, windscreens, ears and bodywork.
const slab = (corners, y, w, color, more) => part((X, Y, Z) => {
  let d = 1e9, inside = false
  for (let i = 0, j = corners.length - 1; i < corners.length; j = i++) {
    const [ax, az] = corners[j], [bx, bz] = corners[i], ex = bx - ax, ez = bz - az
    const t = clamp(((X - ax) * ex + (Z - az) * ez) / (ex * ex + ez * ez || 1), 0, 1)
    d = min(d, hypot(X - ax - ex * t, Z - az - ez * t))
    if (az > Z !== bz > Z && X < ((bx - ax) * (Z - az)) / (bz - az) + ax) inside = !inside
  }
  const p = inside ? -d : d, q = abs(Y - y) - w
  return hypot(max(p, 0), max(q, 0)) + min(max(p, q), 0)
}, color, more)
// The same parts on both sides: both((m) => [...]) with m 1 for the left and -1 for the right.
const both = (make) => [make(1), make(-1)].flat()

const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k)
const ink = hex('#2b1d2e')
// Light from the upper left, in front: a warm light side and a cool dark side.
const tone = (rgb, lit) => lit > 0.82 ? mix(rgb, [255, 246, 214], 0.34) : lit > 0.3 ? rgb : lit > -0.15 ? mix(rgb, [62, 36, 84], 0.26) : mix(rgb, [48, 28, 72], 0.46)

// The directions of the game: 0 towards us, 2 to the right, 3 away, 5 towards us and right, 7 away and right.
// The ones to the left are the same pictures mirrored.
const DIRS = { 0: [0, 1], 2: [1, 0], 3: [0, -1], 5: [SQRT1_2, SQRT1_2], 7: [SQRT1_2, -SQRT1_2] }
const COLUMNS = [0, 5, 2, 7, 3]
// One cell, and the row of the ground below the middle of the model.
const W = 64, H = 64, GROUND = 46

// Two pictures of a model, { back, front }: what the rider hides, and what hides the rider.
// seat: [x, z], the point on the saddle below the hips. at is where that point falls, from the ground below the middle.
function view(parts, dir, seat) {
  const [fr, fv] = DIRS[dir], soft = parts.filter((p) => p.soft), hard = parts.filter((p) => !p.soft)
  // To the model's own axes, from r to the right and v towards us.
  const local = (r, v, z) => [r * fr + v * fv, r * fv - v * fr, z]
  const field = (r, v, z, plain) => {
    const [x, y, h] = local(r, v, z)
    let best = null, d = 1e9, m = 1e9, who = null, close = 1e9
    for (const p of hard) { if (plain && p.on) continue; const q = p.near(x, y, h); if (q < d) { d = q; best = p } }
    for (const p of soft) {
      const q = p.near(x, y, h), k = p.soft
      if (q < close) { close = q; who = p }
      const e = clamp(0.5 + (0.5 * (m - q)) / k, 0, 1)
      m = m > 1e8 ? q : m + (q - m) * e - k * e * (1 - e)
    }
    return m < d ? [m, who] : [d, best]
  }
  const hits = new Array(W * H).fill(null), down = 1 / hypot(1, 0.5)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const r = x + 0.5 - W / 2, sy = y + 0.5 - GROUND
    // Every point of this line falls on the same pixel. It starts in front of everything.
    const trace = (plain) => {
      for (let t = 0; t < 110; ) {
        const v = 45 - t * down, z = v * 0.5 - sy
        if (z < -1) return null
        const [d, who] = field(r, v, z, plain)
        if (d < 0.05) {
          const e = 0.3, n = [field(r + e, v, z, plain)[0] - d, field(r, v + e, z, plain)[0] - d, field(r, v, z + e, plain)[0] - d]
          const lit = (n[0] * -0.48 + n[1] * 0.42 + n[2] * 0.77) / (hypot(...n) || 1)
          const own = hex(typeof who.color === 'function' ? who.color(...local(r, v, z)) : who.color)
          return { v, z, who, rgb: who.glow ? own : tone(own, lit) }
        }
        t += max(0.15, d * 0.7)
      }
      return null
    }
    const hit = trace(false), under = hit?.who.on ? trace(true) : hit
    hits[y * W + x] = hit?.who.on && under && hit.v - under.v < 3.5 ? hit : under
  }
  const back = png.make(W, H), front = png.make(W, H), middle = seat[0] * fv
  const put = (im, i, rgb) => { for (let c = 0; c < 3; c++) im.data[i * 4 + c] = round(rgb[c]); im.data[i * 4 + 3] = 255 }
  const side = (p) => (p.v > middle + 1 || p.z < seat[1] ? front : back)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, p = hits[i]
    const around = [x > 0 && hits[i - 1], x < W - 1 && hits[i + 1], y > 0 && hits[i - W], y < H - 1 && hits[i + W]].filter(Boolean)
    if (p) {
      // A dark line where something else stands clearly in front.
      const edge = !p.who.thin && around.some((q) => q.who !== p.who && !q.who.thin && q.v - p.v > 2.5)
      put(side(p), i, edge ? mix(p.rgb, ink, 0.62) : p.rgb)
    } else if (around.length) put(around.some((q) => side(q) === front) ? front : back, i, ink)
  }
  return { back, front, at: [round(seat[0] * fr), round(seat[0] * fv * 0.5 - seat[1])] }
}

module.exports = { ball, box, rod, wheel, slab, both, view, COLUMNS, W, H, GROUND }
