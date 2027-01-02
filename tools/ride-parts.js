const { ball, box, rod, wheel, both } = require('./ride-kit')
const swing = (frame) => [0, 1, -1][frame]
// Four legs that step crosswise. at: [front x, back x, side y, hip z], r thick, hoof colour and height.
const legs = (frame, [front, back, y, z], r, color, hoof, h = 2.4) => both((m) => [[front, m], [back, -m]].flatMap(([x, way]) => {
  const step = swing(frame) * way * 2.6, lift = frame && way * swing(frame) > 0 ? 1.2 : 0
  return [rod([x, m * y, z], [x + step, m * y, 2 + lift], r, color), rod([x + step, m * y, h / 2 + lift], [x + step + 0.4, m * y, h / 2 + lift + 0.4], r + 0.25, hoof)]
}))
// A cloth over the back with a saddle on it. w: half the width of the body there, z: the height of the back.
const saddle = (x, w, z, cloth, rim, seat = '#4b3a52') => [
  box([x, 0, z - 3.4], [5, w + 0.9, 3.6], (X, Y, Z) => (Z < z - 5.6 ? rim : cloth), { r: 1.4 }),
  box([x - 0.5, 0, z + 0.5], [4.6, w - 1.4, 1], seat, { r: 0.9 }),
]
// Two dark eyes with a glint. x, y, z: the left one; the head is between them.
const eyes = (x, y, z, r = 1.3) => both((m) => [ball([x, m * y, z], [r * 0.8, r * 0.7, r * 1.2], '#22151f', { glow: true, thin: true, on: true }), ball([x + 0.5, m * (y + 0.35), z + 0.8], [0.55], '#ffffff', { glow: true, thin: true, on: true })])
const tyre = (x, y, r, w, hub = '#c9ced9', spin = 0) => [
  wheel([x, y, r], r, w, '#3d3444', { hole: r - 2 }),
  wheel([x, y, r], r - 1.8, w * 0.6, (X, Y, Z) => { const a = Math.atan2(Z - r, X - x) + spin * 0.5; return Math.hypot(X - x, Z - r) < 1.5 || Math.abs(Math.sin(a * 2)) < 0.3 ? hub : '#6d6478' }),
]

module.exports = { legs, saddle, eyes, tyre, swing }
