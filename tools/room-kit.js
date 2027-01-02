// The canvas of a room (800 x 450) and its brushes, for the painters of rooms: beach-art.js and commons-art.js.
const path = require('path'), png = require('./png.js')
const factory = path.resolve(process.env.PX_FACTORY || path.join(__dirname, '../../px-factory')), engine = require(factory + '/engine')
const W = 800, H = 450, { floor, round, hypot, min, max } = Math
module.exports = () => {
const im = png.make(W, H)
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const noise = (a, b) => { let k = Math.imul(a * 374761393 + b * 668265263 | 0, 1274126177); k = Math.imul(k ^ k >>> 13, 1274126177); return ((k ^ k >>> 16) >>> 0) / 4294967296 }
const dot = (x, y, c, a = 1) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; c = typeof c === 'string' ? hex(c) : c; for (let n = 0; n < 3; n++) im.data[i + n] = round(im.data[i + n] * (1 - a) + c[n] * a); im.data[i + 3] = 255 }
const box = (x, y, w, h, c, a) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c, a) }
const oval = (cx, cy, rx, ry, c, a) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if (hypot(x / rx, y / ry) < 1) dot(round(cx + x), round(cy + y), c, a) }
// ---- things made by px-factory, standing on (x, y)
function stand(blueprint, x, y, tall, { params, direction, flip, view = 'side', shade = .3 } = {}) {
  const paint = (n) => engine.render({ art: { kind: 'blueprint', id: blueprint }, params, view, size: [n, n], directions: direction ? [direction] : 1, action: 'idle', frames: 1, style: { shadow: false } }).image
  const span = (p) => { let l = p.w, t = p.h, r = 0, b = 0; for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) if (p.data[(j * p.w + i) * 4 + 3]) { l = min(l, i); r = max(r, i); t = min(t, j); b = max(b, j) } return [l, t, r - l + 1, b - t + 1] }
  const probe = span(paint(96)), k = tall > 128 ? 2 : 1, size = min(128, max(16, round(96 * tall / probe[3] / k))), p = paint(size), [l, t, w, h] = span(p)
  if (shade) oval(x + 4, y - 1, round(w * k * .42), max(3, round(w * k * .12)), '#8a6a3e', shade)
  for (let j = 0; j < h * k; j++) for (let i = 0; i < w * k; i++) { const a = floor(i / k), q = ((t + floor(j / k)) * p.w + l + (flip ? w - 1 - a : a)) * 4; if (p.data[q + 3]) dot(round(x - w * k / 2) + i, y - h * k + j, [p.data[q], p.data[q + 1], p.data[q + 2]]) }
}
const paste = (from, x, y) => { for (let j = 0; j < from.h; j++) for (let i = 0; i < from.w; i++) { const q = (j * from.w + i) * 4; if (from.data[q + 3]) dot(x + i, y + j, [from.data[q], from.data[q + 1], from.data[q + 2]]) } }
return { W, H, im, hex, noise, dot, box, oval, stand, paste }
}
module.exports.engine = engine
