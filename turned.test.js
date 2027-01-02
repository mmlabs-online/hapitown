// The slanted views are made from the flat ones: nothing may be lost, doubled or drawn outside.
const assert = require('node:assert/strict'), fs = require('fs'), vm = require('vm'), png = require('./tools/png')
const { facingOf } = require('./square')
const box = { document: { createElement: () => ({ getContext: () => ({}) }) } }
vm.createContext(box)
vm.runInContext(fs.readFileSync(__dirname + '/turned.js', 'utf8') + ';this.turned=turned', box)
const { turned } = box
assert.equal(turned.able(), false, 'without readable pictures the four flat views stay')
assert.deepEqual([...turned.flat], [0, 1, 2, 3, 1, 2, 1, 2])
// Along the paving somebody looks slanted, along the edges of the screen and in rooms straight.
assert.deepEqual([[-2, 1], [2, 1], [-2, -1], [2, -1], [9, 1], [-9, 0], [0, 5], [1, -9]].map(([x, y]) => facingOf(x, y, true)), [4, 5, 6, 7, 2, 1, 0, 3])
assert.deepEqual([[-2, 1], [1, 2], [1, -2]].map(([x, y]) => facingOf(x, y, false)), [1, 0, 3])
const people = png.read(__dirname + '/assets/retro/people.png'), N = turned.N
const view = (who, dir, frame) => {
  const o = png.make(N, N)
  png.draw(o, people, (who % 4) * 96 + frame * 32, Math.floor(who / 4) * 128 + dir * 32, 32, 32, 8, 16)
  return new Uint32Array(o.data.buffer.slice(o.data.byteOffset, o.data.byteOffset + o.data.length))
}
const count = (im) => im.reduce((n, v) => n + (v >>> 24 > 99), 0)
for (let who = 0; who < 16; who++) for (let frame = 0; frame < 3; frame++) for (const back of [false, true]) {
  const flat = view(who, back ? 3 : 0, frame), out = turned.turn(flat, frame, back), known = new Set(flat)
  const name = [who, frame, back].join()
  assert(out.every((v) => !v || known.has(v)), 'no new colours ' + name)
  const share = count(out) / count(flat)
  assert(share > 0.8 && share < 1.15, 'about as much of them as before ' + name + ' ' + share)
  // The head keeps its outline, so no face sticks out beyond the hair.
  for (let y = 0; y < 34; y++) {
    const ends = (im) => { const row = [...im.slice(y * N, y * N + N)].map((v) => v >>> 24 > 99); return [row.indexOf(true), row.lastIndexOf(true)] }
    assert.deepEqual(ends(out), ends(flat), 'outline ' + name + ' row ' + y)
  }
  // The far cheek and its hair stay where they were.
  if (!back) for (let y = 26; y < 33; y++) {
    const first = [...flat.slice(y * N, y * N + N)].findIndex((v) => v >>> 24 > 99)
    for (let x = first; x < first + 3; x++) assert.equal(out[y * N + x], flat[y * N + x], 'far cheek ' + name)
  }
  assert(!out.every((v, i) => v === flat[i]), 'really turned ' + name)
}
// What hangs on the back swings away from where they look, to the left as far as to the right.
{
  const N = turned.N, cape = new Uint32Array(N * N)
  for (let y = 34; y < 46; y++) for (let x = 13; x < 35; x++) cape[y * N + x] = 0xff0000ff
  const middle = (im) => { let n = 0, sum = 0; im.forEach((v, i) => { if (v) { n++; sum += i % N + 0.5 } }); return sum / n }
  for (const back of [false, true]) {
    const left = middle(turned.swing(cape, back, true)), right = middle(turned.swing(cape, back, false))
    assert(left > 25.5 && right < 22.5, 'swings')
    assert(Math.abs(left + right - N) < 0.6, 'mirrored')
  }
}
// Rides and animals along the paving: every column stays whole, the front end comes down when dy is above 0.
{
  const strips = [], canvases = []
  const page = { document: { createElement: () => { const o = { getContext: () => ({ drawImage: (...v) => strips.push(v) }) }; canvases.push(o); return o } } }
  vm.createContext(page)
  vm.runInContext(fs.readFileSync(__dirname + '/turned.js', 'utf8') + ';this.turned=turned', page)
  const { lay, PAD } = page.turned, sheet = { src: 'rides' }
  const picture = lay(sheet, 48, 64, 48, 32, 0.28)
  assert.equal(picture.height, 32 + 2 * PAD)
  assert(strips.every(([, sx, sy, w, h, x, y, W, H]) => sx >= 48 && sx < 96 && sy === 64 && w === 1 && h === 32 && W === 1 && H === 32 && x >= 0 && x < 48 && y >= 0 && y + 32 <= picture.height), 'inside its cell')
  assert(strips.at(-1)[6] > strips[0][6])
  assert.equal(lay(sheet, 48, 64, 48, 32, 0.28), picture, 'made once')
  assert.equal(canvases.length, 1)
}
const rules = require('./rules')
assert(rules.uprightPets.every((k) => rules.pets.includes(k)))
// Everything that can lie on the square has a picture from that angle.
{
  const art = fs.readFileSync(__dirname + '/art.js', 'utf8')
  const more = art.match(/const dropKeys = `([^`]+)`/)[1].trim().split(/\s+/), shelf = art.match(/const shelfKeys =\s*'([^']+)'/)[1].split(' ')
  const { keys, sheet } = require('./tools/drop-art')
  assert.deepEqual(more, keys)
  const seen = new Set([...more, ...shelf, ...rules.pets, ...rules.vehicleKeys, 'tem'])
  assert.deepEqual(Object.keys(rules.goods).filter((k) => !seen.has(k)), [])
  assert(sheet.data.equals(png.read(__dirname + '/assets/retro/drops-more.png').data), 'run node tools/drop-art.js')
}
console.log('Hướng chéo của nhân vật đạt')
