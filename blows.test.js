// Every blow can be drawn at every moment, at any size, on foot and on a ride, and stays near the one who is hit.
const assert = require('assert')
let seen
const ctx = () => ({ globalAlpha: 1, save() {}, restore() {}, set fillStyle(v) { assert(typeof v === 'string' && !v.includes('undefined'), v) },
  fillRect(x, y, w, h) { seen(x, y, w, h) }, drawImage(...a) { const [x, y, w, h] = a.slice(-4); seen(x, y, w, h) } })
const sheets = new Map()
global.propArt = { cached(key, w, h, draw) {
  if (!sheets.has(key)) { draw((x, y, a, b, c) => assert([x, y, a, b].every(Number.isFinite) && c && !String(c).includes('undefined'), key)); sheets.set(key, { width: w, height: h }) }
  return sheets.get(key)
} }
global.paintItem = (g, k, x, y, size) => seen(x, y, size, size)
global.figure = (g, u, x, y, h) => seen(x, y - h, h, h)
const B = require('./blows')
let wide = 130
const who = (size, ride) => ({ x: 400, ground: 500, size, facing: 5, ride })
seen = (x, y, w, h) => assert([x, y, w, h].every(Number.isFinite) && x > 400 - wide && x + w < 400 + wide && y > 500 - wide && y < 500 + wide, [x, y, w, h].join())
for (const size of [1, 1.3]) for (const ride of [false, true]) for (const still of [false, true]) {
  const v = who(size, ride), g = ctx()
  for (const kind of ['iceBall', 'glue', 'danceCandy', 'hexCharm', 'snow', 'splash']) for (let t = 0; t < 9000; t += 61) {
    B.under(g, { kind }, v, t, t + 1000, still)
    B.over[kind](g, { kind }, v, t, 9000 - t, t + 1000, still)
    B.flight(g, kind, v, v, (t % 400) / 400)
  }
  for (let t = 0; t < 2260; t += 31) B.fight(g, v, t, 2260 - t, still)
  for (let t = 0; t < 900; t += 31) B.miss(g, v, t % 2 ? 1 : -1, t, still)
  wide = 240
  for (let t = -1499; t < 11000; t += 47) { B.under(g, { kind: 'bolt' }, v, t, t, still); B.thunder(g, v, t, 11000 - t, t, still, false) }
  wide = 130
}
// The block of ice closes over the head, on a ride as well.
assert(B.iceShape(false).h > 38 && B.iceShape(true).w > B.iceShape(false).w)
console.log('Hiệu ứng tấn công: ổn')
