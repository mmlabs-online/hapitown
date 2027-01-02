// Draws the isometric town map with PX Factory and writes
//   assets/retro/map-iso.png, assets/retro/map-iso-ground.png, the same two for spring, autumn and winter, and map-iso-data.js.
// Usage: PX_FACTORY=../px-factory node tools/map-iso-art.js
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')
const root = path.join(__dirname, '..')
const factory = path.resolve(process.env.PX_FACTORY || path.join(root, '../px-factory'))
const png = require('./png')
const engine = require(factory + '/engine')
const { heights } = require(factory + '/scene')
const lighthouse = require('./lighthouse')
const wide = require('./tile-render')(engine), landmarks = require('./landmarks'), town = require('./town-models')
const villa = require('./villa')(JSON.parse(fs.readFileSync(factory + '/blueprints/house.json')))

// The town is N x N tiles; a tile is T x T/2 pixels. x runs to the lower right, y to the lower left.
// The streets run N tiles, the rows of plots M tiles deep; the beach makes the whole a square.
const T = 29, CX = 640, CY = 74, N = 34, M = 43, GAP = 9.9, W = 1280, H = 720
const PX = T / Math.SQRT2 / 2.1, BATHER = .36
const LEFT = (c) => 2.2 + 3.1 * c, RIGHT = (c) => 17 + 3.05 * c, down = (r) => 6.6 * r + (r > 2 ? GAP : 0), ROW = (r) => 2.9 + down(r)
// The band between the third and the fourth street is deeper: the big plot of the landmark lies there, in the middle of the town.
const STREETS = [6.1, 12.7, 19.3, 19.3 + GAP, 25.9 + GAP], AVENUE = 14.4
const round = Math.round, FOUR = [0, 1, 2, 3]
const DIRECTIONS = ['south', 'southwest', 'west', 'northwest', 'north', 'northeast', 'east', 'southeast']

const defaults = Object.fromEntries(fs.readdirSync(factory + '/blueprints').map((f) => [f.slice(0, -5), JSON.parse(fs.readFileSync(factory + '/blueprints/' + f)).params]))
defaults.villa = villa.params
for (const [k, v] of Object.entries(landmarks)) defaults[k] = v.params
// The pagoda and the middle of the festival square are drawn the same way, but are not landmarks.
for (const [k, v] of Object.entries(town)) if (/^(town|fest|beach)-/.test(k)) { Object.defineProperty(landmarks, k, { value: v }); defaults[k] = v.params }
const noise = (a, b) => { let k = Math.imul(a * 374761393 + b * 668265263 | 0, 1274126177); k = Math.imul(k ^ k >>> 13, 1274126177); return ((k ^ k >>> 16) >>> 0) / 4294967296 }

// ---- pictures
function bounds({ w, h, data }) {
  let l = w, t = h, r = -1, b = -1
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (data[4 * (y * w + x) + 3]) {
    l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y)
  }
  return [l, t, r - l + 1, b - t + 1]
}
// One blueprint at its real height, trimmed. ox is the left edge seen from the anchor under the middle.
function cut({ blueprint, params, direction, height, action = 'idle', frames = 1, frame = 0 }) {
  if (landmarks[blueprint]) {
    // People on the beach are as small as those in the streets.
    const scale = PX * .2 * (blueprint.startsWith('beach-') ? BATHER : 1), { im, cx, cy } = wide((landmarks[blueprint].poses?.[frame] || landmarks[blueprint]).art, params, scale), [l, t, w, h] = bounds(im), own = png.make(w, h)
    png.draw(own, im, l, t, w, h, 0, 0)
    // People and deck chairs stand on the middle of the model, whatever a frame shows.
    if (blueprint.startsWith('beach-')) return { im: own, w, h, ox: l - cx, oy: t - cy }
    // Placed by the front corner of its plot, which is the lowest point of the picture.
    let foot = 0, n = 0
    for (let x = 0; x < w; x++) if (own.data[((h - 1) * w + x) * 4 + 3]) { foot += x; n++ }
    const ox = -round(foot / n), { top, mast: m } = landmarks[blueprint]
    const mast = m && [round(ox + cx - l + (m[0] - m[2]) * Math.SQRT1_2 * scale), round(1 - h + cy - t - (m[1] * Math.cos(Math.PI / 6) - (m[0] + m[2]) * Math.SQRT1_2 / 2) * scale), round(m[3] * scale), round(m[4] * Math.cos(Math.PI / 6) * scale)]
    return { im: own, w, h, ox, ...(mast ? { mast } : {}), ...(top ? { top: [round(ox + cx - l), round(1 - h + cy - t - top * Math.cos(Math.PI / 6) * scale)] } : {}) }
  }
  const paint = (n, view, probe) => {
    const a = engine.render({ art: blueprint === 'villa' ? villa.art : { kind: 'blueprint', id: blueprint }, params, view, size: [n, n], directions: !probe && direction ? [direction] : 1,
      action: probe ? 'idle' : action, frames: probe ? 1 : frames, style: { shadow: false } })
    if (probe || frames === 1) return a.image
    const cell = png.make(n, n)
    png.draw(cell, a.image, frame * n, 0, n, n, 0, 0)
    return cell
  }
  // A villa is drawn at the scale of a house: 58 units across against 49.
  const probe = blueprint === 'villa' ? 'house' : blueprint, target = (height || heights[probe] || 1) * PX
  const size = probe !== blueprint ? cut.house * 58 / 49 : 80 * target / bounds(paint(80, ['house', 'shop', 'market-stall'].includes(blueprint) ? 'side' : 'iso', true))[3]
  if (blueprint === 'house' && !height && !params?.secondFloor) cut.house ??= size
  const k = Math.max(1, Math.ceil(size / 128)), image = paint(Math.max(16, round(size / k)), 'iso'), [l, t, w, h] = bounds(image)
  const im = png.make(w * k, h * k)
  png.draw(im, image, l, t, w, h, 0, 0, k)
  return { im, w: im.w, h: im.h, ox: (l - Math.floor(image.w / 2)) * k }
}
const cells = [], seen = new Map()
function add(im) {
  const key = im.w + 'x' + im.h + crypto.createHash('md5').update(im.data).digest('hex')
  if (!seen.has(key)) seen.set(key, cells.push(im) - 1)
  return seen.get(key)
}
// Follow the lower outline from the front corner both ways, until the wall ends.
function feet({ im, w, h }) {
  const low = []
  for (let x = 0; x < w; x++) { let y = h - 1; while (y >= 0 && !im.data[(y * w + x) * 4 + 3]) y--; low.push(y) }
  const base = low.flatMap((v, i) => v >= Math.max(...low) - 1 ? [i] : []), at = base[base.length >> 1]
  const go = (d) => { let n = 0, last = low[at]; for (let x = at + d; x >= 0 && x < w && last - low[x] <= 5; x += d) { last = low[x]; n++ } return n }
  return { at, left: go(-1), right: go(1) }
}
const hull = (p) => {
  p = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const half = (q) => { const r = []; for (const c of q) { while (r.length > 1) { const [a, b] = r.slice(-2); if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) <= 0) r.pop(); else break } r.push(c) } r.pop(); return r }
  return [...half(p), ...half([...p].reverse())]
}
const within = (P, x, y) => {
  let s = 0
  for (let i = 0; i < P.length; i++) { const [a, b] = P[i], [c, d] = P[(i + 1) % P.length], k = Math.sign((c - a) * (y - b) - (d - b) * (x - a)); if (k && s && k !== s) return false; s ||= k }
  return true
}
const oval = (cx, cy, rx, ry) => { const p = []; for (let i = 0; i < 28; i++) p.push([cx + rx * Math.cos(i * Math.PI / 14), cy + ry * Math.sin(i * Math.PI / 14)]); return p }
// a walls' footprint: its front corner, both half widths, and how far it is grown
const base = (x, y, a, b, e) => [[x, y + e], [x - a - 2 * e, y - a / 2], [x + b - a, y - (a + b) / 2 - e], [x + b + 2 * e, y - b / 2]]
// Everything on the ground belonging to a thing: a stone footing, the shade it throws to the right, and a dark seam at the wall.
function ground(b, c, params) {
  const pads = [], shade = [], seam = [], { w, h, ox } = c
  if (b.startsWith('beach-')) shade.push(b.includes('stand') ? oval(1, 0, 4, 2) : oval(0, 0, 7, 3))
  else if (b === 'town-scarecrow') shade.push(oval(5, -1, 9, 3.5))
  else if (landmarks[b]) { // the plot, and the shade of the tall part beside it
    const f = feet(c), x = ox + f.at, tall = Math.max(6, h - (f.left + f.right) / 2)
    shade.push(hull([...base(x, 0, f.left, f.right, 1), ...base(x + Math.min(26, tall * .2), -1, f.left, f.right, 0)]))
  } else if (b === 'villa') { // the shade falls beside the garden; the house stands at the back of it
    const f = feet(c), x = ox + f.at
    pads.push([hull(base(x, 0, f.left, f.right, 2.5)), [222, 205, 170]]); shade.push(hull([...base(x + f.right * .55, -f.right * .27, 6, f.right * .45, 1), ...base(x + f.right * .55 + 20, -f.right * .27 - 2, 6, f.right * .45, 1)]))
  } else if (['house', 'shop', 'apartment', 'turtle-tower'].includes(b)) {
    const f = feet(c), x = ox + f.at, half = (v) => params?.stilt ? w * .4 : Math.max(w * .3, Math.min(v, w * .62)), a = half(f.left), z = half(f.right)
    if (b !== 'turtle-tower') pads.push([hull(base(x, 0, a, z, 5)), [185, 154, 95]], [hull(base(x, -1, a, z, 4.2)), [222, 205, 170]])
    shade.push(hull([...base(x, 0, a, z, 1), ...base(x + h * .4, -h * .032, a, z, 1)])); seam.push(hull(base(x, 0, a, z, 2.4)))
  } else if (b === 'tree') shade.push(oval(w * .17, -2, w * .42, w * .17))
  else if (b === 'bush') shade.push(oval(2, -2, w * .5, 4))
  else if (b === 'well') { shade.push(oval(w * .14, -w * .13, w * .46, w * .22)); seam.push(oval(0, -w * .13, w * .36, w * .19)) }
  else if (['market-stall', 'gate', 'tv'].includes(b)) shade.push(hull([...base(0, 0, w * .36, w * .36, 0), ...base(h * .35, -2, w * .36, w * .36, 0)]))
  else if (['streetlight', 'flagpole'].includes(b)) shade.push(oval(1, -1, 5, 2.5), [[0, -1], [h * .42, -h * .03 - 2], [h * .42, -h * .03], [0, 1]])
  else shade.push(oval(w * .12, -1, Math.max(3, w * .48), Math.max(2, w * .18)))
  const all = [...pads.map((p) => p[0]), ...shade, ...seam].flat(), l = Math.floor(Math.min(...all.map((p) => p[0]))), t = Math.floor(Math.min(...all.map((p) => p[1])))
  const im = png.make(Math.ceil(Math.max(...all.map((p) => p[0]))) - l, Math.ceil(Math.max(...all.map((p) => p[1]))) - t)
  for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) {
    const X = x + l + .5, Y = y + t + .5, on = (P) => within(P, X, Y), dark = seam.some(on) ? .52 : shade.some(on) ? .3 : 0
    const stone = pads.filter((p) => on(p[0])).pop()?.[1]
    if (stone) im.data.set([...stone.map((v, i) => round(v * (1 - dark) + [38, 34, 74][i] * dark)), 255], (y * im.w + x) * 4)
    else if (dark) im.data.set([38, 34, 74, round(dark * 255)], (y * im.w + x) * 4)
  }
  return [add(im), l, t]
}
// The glass alone, painted as if the lamps inside were on. The roof is turned red first: blue tiles look like glass.
function windows(spec, c) {
  const params = { ...spec.params }
  for (const k of ['roof', 'awning']) if (params[k]) params[k] = '#d9472f'
  if (spec.blueprint === 'villa') params.water = params.ripple = '#5a8f4a' // a pool is no window
  const ref = cut({ ...spec, params }).im, im = png.make(c.w, c.h), tower = spec.blueprint.startsWith('lm-')
  const glass = tower && landmarks[spec.blueprint.replace('lm-', 'glass-')] && cut({ ...spec, blueprint: spec.blueprint.replace('lm-', 'glass-') }).im.data
  let n = 0
  if (ref.w !== c.w || ref.h !== c.h) return
  for (let i = 0; i < ref.data.length; i += 4) {
    const [r, g, b, a] = ref.data.subarray(i, i + 4)
    const at = i / 4, px = at % c.w, py = Math.floor(at / c.w)
    // In a tower somebody is at home on every other floor.
    if (tower && (noise(px >> 2, py >> 2) < .42 || glass && !(glass[i] > glass[i + 1] * 2 && glass[i + 2] > glass[i + 1] * 2))) continue
    if (a && b > (tower ? 90 : 110) && b > r + 45 && g > r + 25) { im.data.set(b > 215 ? [255, 244, 190, 255] : [255, 205, 96, 255], i); n++ }
  }
  return n > 6 ? add(im) : undefined
}
// Top of the chimney, found by its colour under a roof of another colour.
function chimney(spec, c) {
  if (!['house', 'villa'].includes(spec.blueprint) || spec.params?.tubeHouse) return
  const { im } = cut({ ...spec, params: { ...spec.params, roof: '#00c8ff' } })
  let sum = 0, n = 0, top = 1e9
  for (let y = 0; y < im.h * .3; y++) for (let x = 0; x < im.w; x++) {
    const [r, g, , a] = im.data.subarray((y * im.w + x) * 4)
    if (a && r > 70 && r < 175 && r > g * 1.5 && g < 100) { sum += x; n++; top = Math.min(top, y) }
  }
  return n > 8 ? [c.ox + round(sum / n), top - c.h + 1] : undefined
}
// The same picture under snow. Parts whose colour can be chosen (roofs, leaves, cloth) are found by painting them white;
// the upper part of them turns white. Everything else gets a cap where nothing stands above it.
const winter = {}, spring = {}, autumn = {}
// What each kind of tree wears. Winter keeps the plain colours under its snow.
const wear = {
  '#f08ab4': { spring: '#f7a3c6', summer: '#a77bd6', autumn: '#d9662c' }, // crape myrtle in summer
  '#5fb23e': { spring: '#8ccf55', summer: '#4fa63a', autumn: '#e3a02f' },
  '#f0a63a': { spring: '#fbd3e0', summer: '#6fbb42', autumn: '#f2c04a' },
  // Two that stay green most of the year.
  '#6fbf45': { spring: '#ffd84f', summer: '#5fae3f', autumn: '#86b544' }, // apricot blossom
  '#4fa34a': { spring: '#ffb9d2', summer: '#3f9447', autumn: '#5d9a45' },
  '#e0442e': { spring: '#f08ab4', summer: '#e8452c', autumn: '#c43c28' }, // flame tree in summer
}
const dressed = (spec, season) => {
  const leaves = spec.blueprint === 'bush' ? { spring: '#7ecb50', summer: '#4a9f45', autumn: '#c8923c' }[season] : wear[spec.params?.leaves]?.[season]
  return leaves ? { ...spec, params: { ...spec.params, leaves } } : spec
}
const litter = { spring: [[255, 214, 230], [246, 160, 198], [255, 244, 248]], autumn: [[226, 120, 42], [240, 184, 62], [190, 62, 38]] }
// Petals or leaves that came to rest on a roof.
function strew(spec, c, cell, season, into, share) {
  if (into[cell]) return
  if (spec.blueprint === 'tree' || spec.blueprint === 'bush') {
    const im = into[cell] = cut(dressed(spec, season)).im
    // Bushes are full of flowers in spring, every bush in one colour.
    if (season === 'spring' && spec.blueprint === 'bush') {
      const { w, h, data } = im, own = png.make(w, h), petal = [[255, 120, 160], [255, 250, 246], [255, 214, 70], [186, 132, 240]][cell % 4]
      data.copy(own.data)
      for (let y = 1; y < h - 3; y += 3) for (let x = 1 + y % 2; x < w - 2; x += 3) if (noise(x + cell, y) > .42 && [[-1, 0], [2, 0], [0, -1], [0, 2]].every(([a, b]) => data[((y + b) * w + x + a) * 4 + 3])) for (const [a, b] of [[0, 0], [1, 0], [0, 1]]) own.data.set([...petal, 255], ((y + b) * w + x + a) * 4)
      into[cell] = own
    }
    return
  }
  const keys = ['roof', 'awning', 'red'].filter((k) => k in (defaults[spec.blueprint] || {}))
  if (!keys.length) return
  const pale = cut({ ...spec, params: { ...spec.params, ...Object.fromEntries(keys.map((k) => [k, '#f1f6ff'])) } }).im, { w, h, data } = c.im
  if (pale.w !== w || pale.h !== h) return
  const im = png.make(w, h)
  data.copy(im.data)
  const roof = (x, y) => { const i = (y * w + x) * 4; return x >= 0 && x < w && y < h && data[i + 3] && Math.abs(data[i] - pale.data[i]) + Math.abs(data[i + 1] - pale.data[i + 1]) + Math.abs(data[i + 2] - pale.data[i + 2]) > 24 }
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (noise(x + h, y * 3 + w) < share && roof(x, y) && roof(x + 1, y)) {
    const color = litter[season][Math.floor(noise(y, x) * 3)]
    for (const [a, b] of noise(x, y) > .5 ? [[0, 0], [1, 0]] : [[0, 0], [1, 1]]) if (roof(x + a, y + b)) im.data.set(color, ((y + b) * w + x + a) * 4)
  }
  into[cell] = im
}
function snow(spec, c, cell) {
  if (winter[cell]) return
  const { w, h } = c.im, im = png.make(w, h), src = c.im.data, params = { ...spec.params }, open = ['roof', 'awning', 'leaves', 'red'].filter((k) => k in (defaults[spec.blueprint] || {}))
  src.copy(im.data)
  for (const k of open) params[k] = '#f1f6ff'
  const pale = open.length ? cut({ ...spec, params }).im : null
  // Straw keeps its own colour whatever the roof is set to, so it is found by eye: yellow, and above the walls.
  if (params.stilt) for (let i = 0; i < w * h * .62 * 4; i += 4) {
    const [r, g, b, a] = src.subarray(i, i + 4)
    if (a && r > 120 && g > r * .6 && b < g * .72) pale.data.set([.72, .78, .9].map((v) => round(Math.min(255, 255 * (v + (r - 120) / 135 * (1 - v))))), i)
  }
  const soft = pale && pale.w === w && pale.h === h, share = spec.blueprint === 'tree' || spec.blueprint === 'palm' ? .5 : spec.blueprint === 'bush' ? .55 : .74
  const changed = (i) => soft && src[i + 3] && Math.abs(src[i] - pale.data[i]) + Math.abs(src[i + 1] - pale.data[i + 1]) + Math.abs(src[i + 2] - pale.data[i + 2]) > 24
  for (let x = 0; x < w; x++) {
    const rows = []
    for (let y = 0; y < h; y++) if (changed((y * w + x) * 4)) rows.push(y)
    const edge = rows.length * share + 2.5 * Math.sin(x * .7) + 2 * noise(x >> 1, h)
    rows.forEach((y, n) => { const i = (y * w + x) * 4; if (n < edge) pale.data.copy(im.data, i, i, i + 4); else if (n < edge + 1) for (let k = 0; k < 3; k++) im.data[i + k] = [150, 172, 205][k] })
    // caps on ledges, lamps, railings and chimneys
    for (let y = 1; y < h; y++) {
      const i = (y * w + x) * 4, bare = (row) => row < 0 || !src[(row * w + x) * 4 + 3]
      if (!src[i + 3] || changed(i) || !bare(y - 1) || y > h - 6) continue
      for (let k = 0; k < (h > 40 ? 3 : 2) && src[i + k * w * 4 + 3]; k++) im.data.set(k === 2 ? [190, 208, 233, 255] : [244, 248, 255, 255], i + k * w * 4)
    }
  }
  winter[cell] = im
}
const spans = {}
function outline(cell) {
  const im = cells[cell], out = []
  for (let y = 0; y < im.h; y++) { let l = -1, r = -1; for (let x = 0; x < im.w; x++) if (im.data[(y * im.w + x) * 4 + 3]) { if (l < 0) l = x; r = x } out.push(l, r) }
  spans[cell] = out
}
// A thing ready for the game, all places counted from its foot.
function thing(plain, site) {
  const spec = dressed(plain, 'summer')
  const b = spec.blueprint, action = { tree: 'sway', bush: 'sway', palm: 'sway', fountain: 'flow' }[b]
  let list = action ? FOUR.map((frame) => cut({ ...spec, action, frames: 4, frame })) : [cut(spec)]
  if (landmarks[b]?.poses) list = FOUR.map((frame) => cut({ ...spec, frame }))
  const c = list[0], out = { b }
  if (b === 'flagpole') { // the cloth ripples away from its pole
    const { at } = feet(c)
    list = [0, 1, 2, 3, 4, 5].map((n) => {
      const im = png.make(c.w, c.h + 4)
      for (let x = 0; x < c.w; x++) {
        const d = Math.max(0, Math.abs(x - at) - 2), dy = 2 + round(Math.sin(d * .42 - n * Math.PI / 3) * Math.min(2, d / 4))
        for (let y = 0; y < c.h; y++) { const i = (y * c.w + x) * 4; if (c.im.data[i + 3]) c.im.data.copy(im.data, ((y + (y > c.h - 12 ? 2 : dy)) * c.w + x) * 4, i, i + 4) }
      }
      return { im, ox: c.ox, h: c.h + 2 }
    })
  }
  out.f = list.map((q) => [add(q.im), q.ox, q.oy ?? 1 - q.h])
  if (b !== 'flagpole') list.forEach((q, frame) => {
    const own = action ? { ...plain, action, frames: 4, frame } : plain, cell = out.f[frame][0]
    strew(own, q, cell, 'spring', spring, .05); strew(own, q, cell, 'autumn', autumn, .09)
    snow(own, spec === plain ? q : cut(own), cell)
  })
  out.under = ground(b, c, spec.params)
  if (['house', 'shop', 'apartment', 'villa'].includes(b) || landmarks[b] && !/^(town-scarecrow|beach-)/.test(b)) {
    out.wall = 1
    const lit = windows(spec, c), smoke = chimney(spec, c)
    if (lit !== undefined) out.lit = lit
    if (smoke) out.smoke = smoke
  }
  if (site !== undefined) for (const [cell] of out.f) outline(cell)
  return out
}

// ---- the town
const things = [], put = (blueprint, x, y, o = {}, site) => { const { direction, params, height } = o; things.push({ ...thing({ blueprint, direction, params, height }, site), x, y, ...(site === undefined ? {} : { site }) }) }
// Buildings are placed by the middle of their floor, and stand on their front corner.
const build = (site, b, x, y, params, height) => put(b, x + 1.05, y + 1.05, { direction: 'west', params, height }, site)
const mark = (site, b, x, y, height, direction = 'west') => put(b, x, y, { direction, height }, site)
const tree = (x, y, leaves, height = 4.4) => put('tree', x, y, { params: { leaves }, height })
const PINK = '#f08ab4', GREEN = '#5fb23e', GOLD = '#f0a63a', RED = '#e0442e'
build(1, 'apartment', 12, ROW(1), { roof: '#d9472f' }, 8.6)
for (const [site, c, r, b, params, height, sign] of [
  [15, 0, 0, 'house', { roof: '#d9472f', bungalow: true }, 0, ['flagpole', 5.6, 1.7]], [16, 1, 0, 'house', { roof: '#3f7fc4' }, 0, ['motorcycle', 1.9, .4, 1.9]],
  [0, 2, 0, 'house', { roof: '#2f9c86' }, 0, ['sign', 2]], [26, 3, 0, 'house', { roof: '#e0962f' }, 0, ['mailbox', 2, 1.2]],
  [21, 4, 0, 'house', { roof: '#ec6aa0' }, 0, ['heart', 1.7]], [22, 5, 0, 'house', { tubeHouse: true, roof: '#3f7fc4' }, 7.6],
  [17, 0, 1, 'house', { roof: '#e8a22f' }, 0, ['radio', 1.5]], [18, 3, 1, 'house', { roof: '#d9472f', cabin: true }, 0, ['scroll', 1.5]],
  [12, 4, 1, 'shop', { awning: '#a83246' }, 5.6, ['star-lantern', 2]], [20, 5, 1, 'house', { roof: '#8a5cc0' }, 0, ['guitar', 2.6]],
  [5, 1, 3, 'shop', { awning: '#e53e40', bakery: true }, 5.4], [6, 2, 3, 'shop', { awning: '#ec6aa0', flowers: true }, 5.4],
  [25, 3, 3, 'shop', { awning: '#e8a22f', striped: true }, 5.4, ['coin', 1.5, 1.4]], [23, 4, 3, 'house', { roof: '#3f7fc4' }, 0, ['hammer', 2]],
  [24, 5, 3, 'house', { roof: '#8a5cc0' }, 0, ['chest', 1.5]],
]) {
  build(site, b, RIGHT(c), ROW(r), params, height)
  if (sign) mark(site, sign[0], RIGHT(c) + (sign[2] || 1.3), ROW(r) + (sign[3] || 1.6), sign[1])
}
// The pagoda by the lake, placed by its front corner like the landmarks.
put('town-temple', 33.6, 42.75, {}, 14); things.at(-1).size = 5.4
// The cinema at the back and the pitch in front of it, both beside the statue of the chief.
mark(11, 'tv', 30.6, 21.7, 4.8)
for (const x of [29.2, 30.1, 31, 31.9]) for (const y of [22.9, 23.55]) mark(11, 'plastic-chair', x, y, 1, 'north')
const stall = (site, x, y, awning, height) => put('market-stall', x, y, { direction: 'west', params: { awning }, height }, site)
stall(10, RIGHT(0) - .3, ROW(3) - .2, '#df3546', 3.1); stall(10, RIGHT(0) + 1.1, ROW(3) + .2, '#2f9c86', 3.1); stall(10, RIGHT(0) + .2, ROW(3) + 1.7, '#e8a22f', 3.1)
// the square
mark(9, 'well', 22.3, 13.4, 5.2)
stall(9, 20, 8.8, '#df3546', 3.3); stall(9, 22.4, 8.8, '#2f9c86', 3.3); mark(9, 'gate', 20.6, 18, 3.6)
tree(19.3, 17.4, GREEN); tree(24, 17.2, RED); tree(24.1, 8.2, PINK)
for (const [x, y] of [[19, 11], [19, 15], [24.2, 15]]) mark(undefined, 'streetlight', x, y, 3.4)
mark(undefined, 'bench', 19.3, 13, 1.5, 'south'); mark(undefined, 'bench', 23.6, 15.8, 1.5)
// the park
mark(19, 'turtle-tower', 21.9, 30.9 + GAP, 4.6); mark(undefined, 'bench', 25.8, 31.2 + GAP, 1.5)
for (const [x, y, l] of [[16.6, 28.4, RED], [16.8, 32.8, PINK], [21.4, 27.6, GREEN], [25.9, 27.9, GOLD]]) tree(x, y + GAP, l)
// The festival square, right of the town square: paved, with trees and lamps at its corners. The game puts the middle piece of the occasion on it.
for (const [x, y, l] of [[25, 13.9, PINK], [33.9, 13.9, GREEN]]) tree(x, y, l, 3.8)
for (const [x, y] of [[25.4, 18.1], [33.5, 18.1]]) mark(undefined, 'streetlight', x, y, 3.3)
mark(undefined, 'bench', 25.8, 16.2, 1.5, 'south'); mark(undefined, 'bench', 33.1, 16.2, 1.5)
// The shared garden on the left is a greenhouse, with trees outside its corners and a jar for the water by the door.
for (const [x, y, l] of [[1.1, 21.1, PINK], [13.1, 21, GREEN], [.9, 27.4, GREEN]]) tree(x, y, l, 4)
mark(undefined, 'streetlight', 13.1, 22.6, 3.3); mark(undefined, 'bench', 13.1, 26.6, 1.5); mark(29, 'water-jar', 13.1, 25.6, 1.3)
// Its glass is see-through: the game paints the plants first. Every bay is a thing of its own, so whoever passes in front
// or walks inside is painted at the right moment. The ridge runs along x.
const HOUSE = { l: 1.9, r: 12.7, t: 21.5, b: 27.75, wall: 21, ridge: 36, bays: 5 }
{
  const { l, r, t, b, wall, ridge, bays } = HOUSE, mid = (t + b) / 2, wide = (r - l) / bays, none = add(png.make(1, 1))
  // A picture painted with points of the map, counted from its anchor. z is in pixels.
  const canvas = (ax, ay) => {
    const w = 260, h = 200, ox = 130, oy = 150, im = png.make(w, h), to = ([x, y, z = 0]) => [ox + (x - ax - y + ay) * T / 2, oy + (x - ax + y - ay) * T / 4 - z]
    const dot = (x, y, c, a = 1) => {
      if (x < 0 || y < 0 || x >= w || y >= h) return
      const i = (y * w + x) * 4, k = im.data[i + 3] / 255, o = a + k * (1 - a), rgb = [1, 3, 5].map((n) => parseInt(c.slice(n, n + 2), 16))
      for (let n = 0; n < 3; n++) im.data[i + n] = round((rgb[n] * a + im.data[i + n] * k * (1 - a)) / o)
      im.data[i + 3] = round(o * 255)
    }
    const area = (points, paint) => {
      const p = points.map(to), top = Math.floor(Math.min(...p.map((q) => q[1]))), low = Math.ceil(Math.max(...p.map((q) => q[1])))
      for (let y = top; y <= low; y++) {
        const cut = []
        p.forEach(([x0, y0], i) => { const [x1, y1] = p[(i + 1) % p.length], v = y + .5; if (y0 <= v !== y1 <= v) cut.push(x0 + (v - y0) / (y1 - y0) * (x1 - x0)) })
        cut.sort((q, u) => q - u)
        for (let i = 0; i + 1 < cut.length; i += 2) for (let x = round(cut[i]); x < round(cut[i + 1]); x++) paint(x, y)
      }
    }
    const line = (from, till, c, a = 1, thick = 1) => { const [x0, y0] = to(from), [x1, y1] = to(till), n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1; for (let i = 0; i <= n; i++) for (let k = 0; k < thick; k++) dot(round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n) - k, c, a) }
    const done = (frost) => {
      const [u, v, cw, ch] = bounds(im), own = png.make(cw, ch), cell = (png.draw(own, im, u, v, cw, ch, 0, 0), own)
      return { cell, ox: u - ox, oy: v - oy, frost }
    }
    return { dot, area, line, done }
  }
  const WHITE = '#f7fffb', SHADE = '#9cc4c4', DARK = '#3d5560', GLASS = '#9fe3ee'
  // Panes with slanting gleams.
  const glass = (g, points, a, snowy) => g.area(points, (x, y) => { const k = (x * 2 + y * 3) % 61; g.dot(x, y, snowy && noise(x >> 1, y >> 1) > .18 ? '#ffffff' : k < 5 || k > 8 && k < 11 ? '#ffffff' : GLASS, snowy ? .72 : k < 5 || k > 8 && k < 11 ? .5 : a) })
  const kerb = (g, p, q) => { g.area([p, q, [...q, 5], [...p, 5]], (x, y) => g.dot(x, y, (x + (y >> 1) * 3) % 6 ? '#c98d62' : '#a76c4a')); g.line(p, q, DARK) }
  const both = (paint, x, y, size) => {
    const [warm, cold] = [false, true].map(paint), cell = add(warm.cell)
    winter[cell] = cold.cell; outline(cell)
    things.push({ b: 'glass', f: [[cell, warm.ox, warm.oy]], under: [none, 0, 0], x, y, size, site: 29 })
  }
  // The far walls, behind the plants: only their frames.
  both(() => {
    const g = canvas(l, t)
    for (let i = 0; i <= bays; i++) g.line([l + wide * i, t], [l + wide * i, t, wall], SHADE, .8)
    g.line([l, t, wall], [r, t, wall], SHADE, .9); g.line([l, t, wall], [l, mid, wall + ridge], SHADE, .9); g.line([l, mid, wall + ridge], [l, b, wall], SHADE, .9); g.line([l, mid], [l, mid, wall + ridge], SHADE, .8)
    return g.done()
  }, l, t, 0)
  // The end with the door.
  both((snowy) => {
    const g = canvas(r, b), end = [[r, b], [r, t], [r, t, wall], [r, mid, wall + ridge], [r, b, wall]]
    glass(g, end, .3); kerb(g, [r, b], [r, t])
    for (const y of [t + 1.3, b - 1.3]) g.line([r, y, 5], [r, y, wall + ridge * (1 - Math.abs(y - mid) / (b - mid))], WHITE)
    g.line([r, b, wall], [r, t, wall], WHITE, 1, 2)
    g.area([[r, mid + .75], [r, mid - .75], [r, mid - .75, 21], [r, mid + .75, 21]], (x, y) => g.dot(x, y, '#d8f7f2', .55))
    for (const y of [mid - .75, mid, mid + .75]) g.line([r, y], [r, y, 21], '#2f8f72', 1, 2)
    g.line([r, mid + .75, 21], [r, mid - .75, 21], '#2f8f72', 1, 3); g.line([r, mid + .75], [r, mid - .75], '#2f8f72')
    for (const y of [b, t]) g.line([r, y], [r, y, wall], WHITE, 1, 2)
    for (const [p, q] of [[[r, t, wall], [r, mid, wall + ridge]], [[r, mid, wall + ridge], [r, b, wall]]]) { g.line([p[0], p[1], p[2] + 2], [q[0], q[1], q[2] + 2], DARK); g.line(p, q, snowy ? '#ffffff' : WHITE, 1, 2) }
    g.line([r, b], [r, b, wall], DARK); g.line([r, t], [r, t, wall], DARK)
    return g.done()
  }, r, b, b - t - .1)
  // The bays: half of the roof and the wall below it.
  for (let i = 0; i < bays; i++) both((snowy) => {
    const x0 = l + wide * i, x1 = x0 + wide, g = canvas(x1, b)
    glass(g, [[x0, mid, wall + ridge], [x1, mid, wall + ridge], [x1, b, wall], [x0, b, wall]], .42, snowy)
    glass(g, [[x0, b, wall], [x1, b, wall], [x1, b], [x0, b]], .3); kerb(g, [x0, b], [x1, b])
    for (const x of [x0, (x0 + x1) / 2, ...i === bays - 1 ? [x1] : []]) { const half = x !== x0 && x !== x1; if (!half) { g.line([x + .07, mid, wall + ridge], [x + .07, b, wall], SHADE); g.line([x - .07, mid, wall + ridge], [x - .07, b, wall], WHITE) } g.line([x, mid, wall + ridge], [x, b, wall], half ? SHADE : WHITE); g.line([x, b, 5], [x, b, wall], half ? SHADE : WHITE, 1, half ? 1 : 2) }
    const m = (mid + b) / 2; g.line([x0, m, wall + ridge / 2], [x1, m, wall + ridge / 2], SHADE)
    g.line([x0, b, wall], [x1, b, wall], WHITE, 1, 2); g.line([x0, b, wall - 1], [x1, b, wall - 1], DARK)
    if (!i) { g.line([x0, mid, wall + ridge], [x0, b, wall], DARK); g.line([x0, b], [x0, b, wall], DARK) }
    g.line([x0, mid, wall + ridge + 2], [x1, mid, wall + ridge + 2], DARK); g.line([x0, mid, wall + ridge], [x1, mid, wall + ridge], WHITE, 1, 2)
    // One window of the roof stands open.
    if (i === 1 || i === 3) { const u = x0 + wide * .56, w = x0 + wide * .94, y0 = mid + .5, y1 = mid + 1.6, z = (y) => wall + ridge * (b - y) / (b - mid); g.area([[u, y0, z(y0)], [w, y0, z(y0)], [w, y1, z(y1) + 9], [u, y1, z(y1) + 9]], (x, y) => g.dot(x, y, '#e6fbff', .8)); for (const [p, q] of [[[u, y0, z(y0)], [w, y0, z(y0)]], [[u, y1, z(y1) + 9], [w, y1, z(y1) + 9]], [[u, y0, z(y0)], [u, y1, z(y1) + 9]], [[w, y0, z(y0)], [w, y1, z(y1) + 9]]]) g.line(p, q, WHITE); g.line([w, y1, z(y1)], [w, y1, z(y1) + 9], DARK) }
    return g.done()
  }, l + wide * (i + 1), b, wide)
}
// A small green between the square and the avenue.
mark(undefined, 'fountain', 16.9, 16.3, 2.7); tree(16, 14.4, PINK); tree(17.7, 18, GREEN); mark(undefined, 'bench', 16, 17.6, 1.5)
// Beside the landmark
tree(26.2, 21.6, PINK, 4.2); tree(26.4, 24, GREEN, 4); for (const y of [22.8, 25.2]) put('bush', 25.6, y, { height: .9 })
// trees behind the houses, lamps and bushes along the streets
let n = 0
const leaves = [PINK, GREEN, GREEN, GOLD, GREEN], back = (r) => 1.3 + down(r)
for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) if (c < 3 || r % 2) tree(LEFT(c) + 1.55, back(r), leaves[n++ % 5], 3.8)
for (let c = 0; c < 5; c++) for (const r of c > 2 ? [0, 1, 3] : [0, 3]) tree(RIGHT(c) + 1.5, r === 3 ? 21 + GAP : back(r) - .1, leaves[n++ % 5], 3.8)
STREETS.forEach((y, r) => { for (const x of [1, 7, 13, 15.8, 29]) if (x !== 29 || r === 0 || r === 4) mark(undefined, 'streetlight', x, r === 3 ? y + 1.05 : y - 1.05, 3.3) })
for (let r = 2; r < 5; r++) for (let c = 0; c < 4; c++) put('bush', LEFT(c) - .9, ROW(r) + 1.9, { height: .9 })

// ---- the beach: a strip of its own beyond the ends of the streets. shore(y) is where the water starts.
// The beach runs the whole edge. At both ends the sand gets thin, so the sea closes round the corners of the town.
const BEACH = { x0: N, x1: 43, y0: 0, y1: M }
const shore = (y) => 36.9 + .42 * Math.sin(y * .62 + 1) + .2 * Math.sin(y * 1.7) - 1.5 * Math.exp(-(((y + .4) / 3.2) ** 2)) - 1.5 * Math.exp(-(((y - M - .4) / 3) ** 2))
// The rock of the lighthouse, and the footbridge that leads to it.
const ISLE = { x: 38.5, y: 3.1, r: 1.75 }
const isle = (x, y) => { const a = Math.atan2(y - ISLE.y, x - ISLE.x); return Math.hypot(x - ISLE.x, y - ISLE.y) / (ISLE.r + .14 * Math.sin(a * 5) + .1 * Math.sin(a * 3 + 1)) }
const onBeach = (x, y) => x >= BEACH.x0 && x < BEACH.x1 && y >= BEACH.y0 && y < BEACH.y1
// A parasol over a towel. (x, y) of the picture is the foot of its pole.
function parasol(one, two, towel) {
  const im = png.make(44, 46), c = (h) => [...[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), 255], set = (x, y, v) => { if (x >= 0 && y >= 0 && x < im.w && y < im.h) im.data.set(v, (y * im.w + x) * 4) }
  for (let y = 0; y < 14; y++) for (let x = 0; x < 28; x++) { const a = (x / 14 + y / 7 - 1) / 2, b = (y / 7 - x / 14 + 1) / 2; if (a >= .02 && a < .98 && b >= .22 && b < .78) set(x + 15, y + 31, c(b < .3 || b > .7 ? '#fff6e6' : a > .78 ? '#fff6e6' : towel)) }
  for (let y = 12; y < 38; y++) { set(15, y, c('#8a5532')); set(16, y, c('#d9a066')) }
  for (let y = 0; y < 17; y++) for (let x = 0; x < 32; x++) {
    const u = (x - 15.5) / 15.5, top = 1 + 13 * u * u * .9, low = 13 + 3.2 * Math.sqrt(Math.max(0, 1 - u * u)) + (Math.floor((x + 1) / 4) % 2)
    if (y < top || y > low) continue
    const rib = Math.floor((Math.asin(u) / Math.PI + .5) * 7), edge = y < top + 1 || y > low - 1 || x < 1 || x > 30
    const base = c(rib % 2 ? two : one), k = u < -.35 ? 1.08 : u > .4 ? .82 : 1
    set(x, y, edge ? c('#4a2b3a') : base.map((v, i) => i < 3 ? Math.min(255, round(v * k)) : v))
  }
  set(15, 0, c('#4a2b3a')); set(16, 0, c('#4a2b3a'))
  const shade = png.make(40, 18)
  for (let y = 0; y < 18; y++) for (let x = 0; x < 40; x++) if (Math.hypot((x - 19.5) / 19.5, (y - 8.5) / 8.5) < 1) shade.data.set([38, 34, 74, 70], (y * 40 + x) * 4)
  const cell = add(im); outline(cell)
  return { b: 'parasol', f: [[cell, -16, -38]], under: [add(shade), -8, -8] }
}
for (const [x, y, ...look] of [[35.9, 9, '#e8452c', '#fff4e0', '#4aa3d8'], [36, 14.2, '#2f9c86', '#ffe9a8', '#ef7fa6'], [35.7, 21, '#3f7fc4', '#fff4e0', '#ffb648'], [36, 24.6, '#ec6aa0', '#fff4e0', '#58b98a'], [35.9, 29.6, '#e8a22f', '#fff4e0', '#4aa3d8'], [36, 34.4, '#8a5cc0', '#fff4e0', '#ffb648'], [35.8, 38.6, '#e8452c', '#fff4e0', '#58b98a']]) things.push({ ...parasol(...look), x, y, site: 27 })
for (const [x, y, h] of [[35, 1.3, 4.6], [35, 7.6, 5.2], [35.2, 11.6, 4.4], [34.9, 15.4, 5], [35, 19.2, 4.4], [34.9, 23, 5.2], [35.2, 27.4, 4.6], [34.9, 31.8, 5], [35, 36.4, 4.5], [34.9, 40.6, 5.1]]) put('palm', x, y, { height: h })
stall(27, 35.6, 17.4, '#f0a63a', 3.1)
// Deck chairs in pairs beside the parasols. Two people are out in spring and autumn, a crowd in summer,
// and nobody in the snow: `when` lists the seasons a thing is there, and a chair is empty for the rest and by night.
const WARM = ['spring', 'summer', 'autumn'], onSand = (name, x, y, when) => { put('beach-' + name, x, y, {}, 27); if (when) things.at(-1).when = when }
for (const [name, x, y, when] of [['lie-0', 36.4, 22.3, WARM], ['chair', 36.4, 22.95], ['lie-0', 36.5, 10.3], ['chair', 36.5, 10.95], ['lie-2', 36.4, 15.5], ['lie-1', 36.4, 16.15], ['lie-1', 36.5, 25.9], ['lie-2', 36.5, 26.55], ['chair', 36.5, 30.9], ['lie-1', 36.5, 31.55], ['lie-0', 36.5, 35.7], ['chair', 36.4, 39.9]]) {
  if (name === 'chair') { onSand(name, x, y); continue }
  onSand(name, x, y, when || ['summer'])
  onSand('chair', x, y, when ? ['winter', 'night'] : ['winter', 'spring', 'autumn', 'night'])
}
for (const [name, x, y, when] of [['stand-1', 36.6, 19.4],  ['stand-0', 36.3, 13], ['stand-2', 37.4, 20.6], ['stand-3', 36.2, 28.4], ['stand-1', 36.5, 33.4], ['stand-2', 37.5, 37.2], ['stand-0', 36, 37.8]]) onSand(name, x, y, when || ['summer'])
for (const [x, y, h] of [[36.9, 1.7, 1.2], [37.2, 4.8, 1.5], [39.4, 4.9, 1.7], [40.3, 3.6, 1.1], [36.2, 42, 1.5], [36.9, 41.3, 1]]) put('rock', x, y, { height: h })
for (const y of [9.6, 16.4, 23.4, 30, 37.6]) mark(undefined, 'streetlight', 34.4, y, 3.3)
{
  const { im, foot, lamp } = lighthouse(.94), cell = add(im), shade = png.make(96, 44)
  outline(cell)
  for (let y = 0; y < 44; y++) for (let x = 0; x < 96; x++) { if (Math.hypot((x - 24) / 20, (y - 12) / 10) < 1 || x > 22 && x < 88 && Math.abs(y - 12 - (x - 22) * .36) < 9 - (x - 22) * .05) shade.data.set([38, 34, 74, 74], (y * 96 + x) * 4) }
  things.push({ b: 'lighthouse', f: [[cell, -foot[0], -foot[1]]], under: [add(shade), -24, -14], lamp, x: ISLE.x + .1, y: ISLE.y + .1, site: 27 })
}

// ---- homes: the game puts one of these on each plot, or the sign of an empty one
const home = (b, params, height) => thing({ blueprint: b, direction: 'west', params, height }, 1)
const homes = {
  villa: ['#d9472f', '#3f7fc4', '#8a5cc0'].map((roof) => home('villa', { roof })),
  hotel: ['#e0962f', '#3f7fc4'].map((roof) => home('apartment', { roof }, 8.6)),
  house: [{ roof: '#d9472f' }, { roof: '#3f7fc4' }, { roof: '#e0962f', stilt: true }, { roof: '#2f9c86' }, { roof: '#ec6aa0', cabin: true }].map((p) => home('house', p)),
  empty: [thing({ blueprint: 'sign', direction: 'west', height: 1.7 })],
}
const west = (c, r) => [LEFT(c), ROW(r)]
// A villa takes a wider and deeper plot; `deep` tells the game how far its front corner lies past a house's.
for (const v of homes.villa) v.deep = 1
const slots = { villa: [0, 1, 2, 3, 4, 5, 6].map((i) => [+(2.15 + 3.3 * (i % 4)).toFixed(2), ROW(i >> 2)]), hotel: [west(3, 4), west(2, 4)], house: [...Array(10).keys()].map((i) => west(i % 4, 2 + (i >> 2))) }

// ---- landmarks: each has a plot of its own and four pictures: waiting, digging, half way up, done
// Half way up: the lower part of the finished picture behind bamboo.
function halfway(key) {
  const c = cut({ blueprint: 'lm-' + key, params: defaults['lm-' + key] }), f = feet(c), im = png.make(c.w, c.h), slab = (f.left + f.right) / 2
  const cutoff = round((c.h - slab) * .5), bamboo = hex2('#e0b45a'), rope = hex2('#8a5a2e')
  for (let y = cutoff; y < c.h; y++) c.im.data.copy(im.data, y * c.w * 4, y * c.w * 4, (y + 1) * c.w * 4)
  // The outline of what stands above the slab, row by row.
  const last = c.h - round(slab * .55)
  for (let y = Math.max(0, cutoff - 9); y < last; y++) {
    let l = -1, r = -1
    const row = Math.max(y, cutoff)
    for (let x = 0; x < c.w; x++) if (c.im.data[(row * c.w + x) * 4 + 3]) { if (l < 0) l = x; r = x }
    if (l < 0) continue
    const roomy = Math.min(r, l + (r - l)), put = (x, q) => { if (x >= 0 && x < c.w) im.data.set([...q, 255], (y * c.w + x) * 4) }
    for (let x = l - l % 11 + 5; x <= roomy; x += 11) if (x >= l) { put(x, bamboo); put(x + 1, rope) }
    if ((y - cutoff) % 10 === 0) for (let x = l; x <= r; x++) put(x, (x >> 1) % 6 ? bamboo : rope)
  }
  const [l, t, w, h] = bounds(im), own = png.make(w, h)
  png.draw(own, im, l, t, w, h, 0, 0)
  return { im: own, w, h, ox: c.ox + l, l, t }
}
const hex2 = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
// The lawns and hedges of the landmarks go with the grass of the season.
function garden(cell, keep, left = 0, top = 0) {
  const { w, h, data } = cells[cell], turn = (into, mix) => {
    const im = into[cell] ||= png.make(w, h), fresh = !im.data.some((v) => v)
    if (fresh) data.copy(im.data)
    for (let i = 0; i < data.length; i += 4) {
      const [r, g, b, a] = data.subarray(i, i + 4)
      const at = keep && (((i / 4 / w | 0) + top) * keep.w + (i / 4) % w + left) * 4
      if (keep && keep.data[at] > keep.data[at + 1] * 2 && keep.data[at + 2] > keep.data[at + 1] * 2) continue
      if (!a || g < r * 1.12 || g < b * 1.3 || into === winter && im.data[i] > 225) continue
      im.data.set(mix(g / 203).map((v) => round(Math.max(0, Math.min(255, v)))), i)
    }
  }
  turn(winter, (k) => k > .84 ? [234, 241, 251] : [110 + 130 * k, 132 + 118 * k, 150 + 110 * k])
  turn(autumn, (k) => [201 * k, 188 * k, 92 * k])
  turn(spring, (k) => [165 * k, 217 * k, 100 * k])
}
// The front corner of the big plot, and the pedestal of the chief beside it.
const raised = { x: 24.6, y: 28.15, size: 7.8, kinds: {}, statue: { x: 27.2, y: 28.05, size: 2.1 } }
{
  const own = (name) => ({ ...thing({ blueprint: name, params: defaults[name] }, 1), b: 'landmark' })
  raised.empty = own('lm-empty'); raised.dig = own('lm-dig')
  for (const key of Object.keys(landmarks).map((k) => k.slice(3)).filter((k) => !['empty', 'dig', 'plinth'].includes(k))) {
    const half = halfway(key), cell = add(half.im)
    outline(cell)
    // Snow lies on the scaffold the way it lies on everything else.
    if (!winter[cell]) { const im = png.make(half.w, half.h); half.im.data.copy(im.data); for (let x = 0; x < half.w; x++) for (let y = 0; y < half.h - 6; y++) { const i = (y * half.w + x) * 4; if (im.data[i + 3] && (!y || !half.im.data[i - half.w * 4 + 3])) { im.data.set([244, 248, 255, 255], i); if (im.data[i + half.w * 4 + 3]) im.data.set([214, 226, 243, 255], i + half.w * 4); break } } winter[cell] = im }
    raised.kinds[key] = [{ b: 'landmark', f: [[cell, half.ox, 1 - half.h]], under: raised.dig.under, wall: 1 }, { ...own('lm-' + key), ...(landmarks['lm-' + key].mast ? { mast: cut({ blueprint: 'lm-' + key, params: defaults['lm-' + key] }).mast } : {}) }]
  }
  Object.assign(raised.statue, { thing: { ...own('lm-plinth'), b: 'plinth', top: cut({ blueprint: 'lm-plinth', params: defaults['lm-plinth'] }).top } })
  for (const stage of [raised.empty, raised.dig, raised.statue.thing]) for (const [n] of stage.f) garden(n)
  for (const [key, [half, whole]] of Object.entries(raised.kinds)) {
    const keep = landmarks['keep-' + key] && cut({ blueprint: 'keep-' + key, params: defaults['lm-' + key] }).im, { l, t } = halfway(key)
    for (const [n] of half.f) garden(n, keep, l, t)
    for (const [n] of whole.f) garden(n, keep)
  }
}

// ---- the middle of the festival square for every occasion, and where each thing the residents bring goes, in pixels from its foot
const festival = { x: 31, y: 17.6, mid: [29.4, 16], kinds: {} }
for (const key of ['noel', 'tet', 'moon', 'ween', 'picnic']) {
  const name = 'fest-' + key, scale = PX * .2, { im, cx, cy } = wide(landmarks[name].art, {}, scale), [l] = bounds(im), c = cut({ blueprint: name, params: {} })
  const piece = { ...thing({ blueprint: name, params: {} }, 28), wall: 1 }
  piece.spots = landmarks[name].spots.map(([x, y, z]) => [round(c.ox + cx - l + (x - z) * Math.SQRT1_2 * scale), round(1 - c.h + cy - bounds(im)[1] - (y * Math.cos(Math.PI / 6) - (x + z) * Math.SQRT1_2 / 2) * scale)])
  festival.kinds[key] = piece
}
// At weekends the picnic becomes a market.
festival.stalls = [[27, 14.9, '#df3546'], [32.8, 14.9, '#2f9c86'], [27, 18.1, '#e8a22f'], [32.8, 18.1, '#ec6aa0']].map(([x, y, awning]) => ({ ...thing({ blueprint: 'market-stall', direction: 'west', params: { awning }, height: 2.9 }, 28), x, y }))

// ---- travellers, with their shade under them, in eight directions
function traveller(c, vehicle) {
  const m = 8, im = png.make(c.w + 2 * m, c.h + m), f = feet(c), a = Math.max(f.left, c.w * .12), b = Math.max(f.right, c.w * .12)
  const [cx, cy] = !vehicle ? [-c.ox, c.h - 2] : a + b < c.w * .7 ? [c.w / 2, c.h - c.w * .16] : [f.at + (b - a) / 2, c.h - (a + b) / 4]
  const P = oval(m + cx + 2, cy, c.w * (vehicle ? .5 : .36), c.w * (vehicle ? .24 : .16))
  for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) if (within(P, x, y)) im.data.set([38, 34, 74, vehicle ? 95 : 80], (y * im.w + x) * 4)
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const i = (y * c.w + x) * 4; if (c.im.data[i + 3]) c.im.data.copy(im.data, (y * im.w + x + m) * 4, i, i + 4) }
  return [add(im), -round(m + cx), -round(cy)]
}
const movers = {}
for (const [name, blueprint, height, params] of [['bus', 'bus', 3.2, { body: '#ffae2e' }], ['red', 'car', 2.1, { body: '#e94141' }], ['blue', 'car', 2.1, { body: '#3f7fc4' }], ['white', 'car', 2.1, { body: '#f4f0e4' }], ['cyclo', 'cyclo', 2.1]])
  movers[name] = DIRECTIONS.map((direction) => [traveller(cut({ blueprint, height, params, direction }), true)])
for (const [name, height] of [['human', 2], ['farmer', 2.05], ['child', 1.5], ['grandma', 1.9], ['dog', .95], ['cat', .8]])
  movers[name] = DIRECTIONS.map((direction) => FOUR.map((frame) => traveller(cut({ blueprint: name, height, direction, action: 'walk', frames: 4, frame }))))
movers.crab = DIRECTIONS.map((direction) => FOUR.map((frame) => traveller(cut({ blueprint: 'crab', height: .7, direction, action: 'walk', frames: 4, frame }))))
movers.boat = DIRECTIONS.map((direction) => { const c = cut({ blueprint: 'boat', height: 4.2, direction }); return [[add(c.im), c.ox, 5 - c.h]] })
movers.duck = DIRECTIONS.map((direction) => FOUR.map((frame) => { const c = cut({ blueprint: 'duck', height: 1, direction, frames: 4, frame }); return [add(c.im), c.ox, 2 - c.h] }))

// The motor boats of summer.
const sprite = (name, k) => { const { im, cx, cy } = wide(town[name].art, town[name].params, PX * .2 * k), [l, t, w, h] = bounds(im), own = png.make(w, h); png.draw(own, im, l, t, w, h, 0, 0); return [add(own), l - cx, t - cy] }
for (const name of ['cano', 'jet']) movers[name] = DIRECTIONS.map((_, d) => [sprite(name + '-' + d, .58)])
for (const name of ['stroll', 'swim']) movers[name] = DIRECTIONS.map((_, d) => FOUR.map((f) => sprite(name + '-' + d + '-' + f, BATHER)))

// ---- the land
let land = png.make(W, H)
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const summer = { loam: '#8f5a3c', slab: '#e6b27b', g: '#9ed164', g2: '#94c95b', tuft: '#6fae46', pale: '#b8e07c', road: '#b07c69', kerb: '#e3c3a0', edge: '#7f5145', dash: '#f3d9a4', brick: '#dfa071', brick2: '#d59366', joint: '#c07c55', ring: '#f3cf97', court: '#eebc84', water: '#4cc3e0', wave: '#7edcf0', deep: '#36a5cb', sand: '#ecd49a', shore: '#b99a5f', turf: '#7cc454', turf2: '#6db648', stone: '#a7a2ad', stone2: '#7d7888', dry: '#f4dca4', dry2: '#ebcf92', damp: '#d3b077', foam: '#fbffff', shoal: '#8be6e2', sea: '#4cc3e0', sea2: '#35a8d3', sea3: '#2b8cc0', plank: '#c98f5a', plank2: '#b67c49', gap: '#7f5136', soil: '#8a5a3c', soil2: '#6b4230', rock: '#5a4657', rock2: '#715a68', lip: '#5c9a3a', zebra: '#faf0dc', chalk: '#f5faeb' }
const frost = { ...summer, loam: '#a58d86', slab: '#ddcfc2', dry: '#f3f6fb', dry2: '#e6ecf5', damp: '#cdbfa8', shoal: '#a4dde6', sea: '#6fb4d2', sea2: '#5a9cc2', sea3: '#4a86b0', plank: '#d9d3d0', plank2: '#c4b3a6', g: '#eaf1fb', g2: '#dde8f6', tuft: '#a9bfa0', pale: '#ffffff', road: '#a08f8f', kerb: '#f3f6fc', edge: '#8d8794', dash: '#dcd3c4', brick: '#d3b39c', brick2: '#c9a78f', joint: '#eef3fb', ring: '#f0e6d8', court: '#e6d9cb', water: '#a9d8ee', wave: '#e4f6ff', deep: '#8cc4e0', sand: '#f0f4fb', shore: '#b9c8dc', turf: '#e3ecf7', turf2: '#d6e2f1', lip: '#f4f8ff', zebra: '#fbfcff', chalk: '#9fb4cf' }
const bloom = { ...summer, g: '#a9db6c', g2: '#9dd362', tuft: '#74b84a', pale: '#c9ec90', lip: '#69a842', turf: '#88cf5e', turf2: '#79c252' }
const harvest = { ...summer, dry: '#efd29a', dry2: '#e4c386', shoal: '#86d3d0', sea: '#4fb0c8', sea2: '#3f97b8', sea3: '#357fa6', g: '#c9c264', g2: '#beb258', tuft: '#a08a3c', pale: '#e2d98a', lip: '#94813a', turf: '#a9bf5a', turf2: '#9bb150', water: '#5cb4cf', wave: '#93d9e8', deep: '#4698b8', road: '#a9776a' }
let C, cold
const palette = (p) => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, hex(v)]))
const dot = (x, y, c) => { if (x >= 0 && y >= 0 && x < W && y < H) land.data.set([...c, 255], (y * W + x) * 4) }
const land1 = (x, y) => x >= 0 && y >= 0 && x < N && y < M || onBeach(x, y)
const between = (v, a, b) => v > a && v < b
function strand(x, y, px, py) {
  if (x < N + .75) return x < N + .08 || x > N + .67 ? C.gap : y * 3 % 1 < .14 ? C.gap : noise(Math.floor(y * 3), 4) > .5 ? C.plank : C.plank2
  const rock = isle(x, y)
  if (rock < 1) return rock > .9 ? C.stone2 : rock > .72 || noise(px >> 1, py >> 1) > .9 ? noise(px >> 2, py >> 1) > .6 ? C.stone2 : C.stone : Math.sin(x * 5) + Math.sin(y * 4.3) > .9 ? C.g2 : C.g
  if (x < 37.1 && Math.abs(y - 3.1) < .36) return Math.abs(y - 3.1) > .29 || x * 3 % 1 < .14 ? C.gap : noise(Math.floor(x * 3), 8) > .5 ? C.plank : C.plank2
  const d = x - shore(y)
  if (d >= 0 && rock < 1.13) return C.foam
  if (d < 0) {
    if (d > -.38 + .1 * Math.sin(y * 3.1)) return C.damp
    const k = noise(px, py)
    return k > .985 ? C.foam : k < .02 || Math.sin(x * 4.4 + Math.sin(y * 1.3) * 2) > .9 && noise(px >> 1, py) > .45 ? C.dry2 : C.dry
  }
  const k = noise(Math.floor((px + py % 5 * 3) / 7), py >> 1), q = d + .16 * Math.sin(y * 2.2 + x)
  if (q < .12) return C.foam
  return q > .8 && py % 2 && k > .955 ? C.foam : q < .85 ? C.shoal : q < 2.1 ? C.sea : q < 3.1 ? C.sea2 : C.sea3
}
// The paved festival square with its middle, and the beds of the shared garden: left corner of each, and their size.
const PLAZA = { l: 25, r: 33.8, t: 13.6, b: 18.4, x: 29.4, y: 16 }, BED = [2.1, 1.55]
const BEDS = [21.85, 23.85, 25.85].flatMap((y) => [2.2, 4.6, 7.9, 10.3].map((x) => [x, y]))
function surface(x, y, px, py) {
  if (x >= N) return strand(x, y, px, py)
  const dx = Math.abs(x - AVENUE) - .9, dy = Math.min(...STREETS.map((s) => Math.abs(y - s) - .8)), d = Math.min(dx, dy)
  if (between(x, 18.4, 24.8) && between(y, 7.2, 18.6)) {
    if (x < 18.5 || x > 24.7 || y < 7.3 || y > 18.5) return C.edge
    const w = Math.hypot(x - 21.6, y - 12.8)
    if (w < 2.1) return w > 1.98 ? C.joint : w > 1.75 ? C.ring : C.court
    const row = Math.floor(y * 2), u = x + (row % 2) / 2
    return y * 2 % 1 < .12 || u % 1 < .06 ? C.joint : noise(Math.floor(u), row) > .7 ? C.brick2 : C.brick
  }
  const { l, r, t: top, b } = PLAZA
  if (x > l && x < r && y > top && y < b) { // stone slabs in rings round the middle
    if (Math.min(x - l, r - x, y - top, b - y) < .12) return C.edge
    if (Math.min(x - l, r - x, y - top, b - y) < .5) return (x + y) * 2 % 1 < .1 ? C.joint : C.ring
    const w = Math.max(Math.abs(x - PLAZA.x) / 1.35, Math.abs(y - PLAZA.y))
    if (w > 1.8 && w < 2) return C.brick2
    return x * 1.5 % 1 < .07 || y * 1.5 % 1 < .07 ? C.ring : (Math.floor(x * 1.5) + Math.floor(y * 1.5)) % 2 ? C.court : C.slab
  }
  for (const [bx, by] of BEDS) {
    const u = x - bx, v = y - by, e = Math.min(u, BED[0] - u, v, BED[1] - v)
    if (e > 0) return e < .1 ? C.shore : v * 3.2 % 1 < .3 ? C.soil : C.loam
  }
  if (between(x, HOUSE.l, HOUSE.r) && between(y, HOUSE.t, HOUSE.b) && !BEDS.some(([bx, by]) => x > bx - .12 && x < bx + BED[0] + .12 && y > by - .12 && y < by + BED[1] + .12)) return x * 1.6 % 1 < .07 || y * 1.6 % 1 < .07 ? C.ring : noise(Math.floor(x * 1.6), Math.floor(y * 1.6)) > .6 ? C.slab : C.court
  if (between(x, HOUSE.r, HOUSE.r + .9) && between(y, 23.9, 25.4)) return C.slab
  if (between(x, 28.3, 33.2) && between(y, 20.9, 24)) return Math.min(x - 28.3, 33.2 - x, y - 20.9, 24 - y) < .1 ? C.edge : y * 2.5 % 1 < .1 ? C.joint : C.brick
  if (d < 0) {
    const lone = dx < 0 ? dy : dx, along = dx < 0 ? y : x, across = dx < 0 ? dx + .9 : dy + .8
    if (dx < 0 && dy < 0) return C.road
    if (between(lone, .1, .4) && across < .7 && across * 4 % 1 < .5) return C.zebra
    return across < .05 && along % 1 < .5 && lone > .5 ? C.dash : C.road
  }
  if (d < .16) return d > .1 ? C.edge : C.kerb
  const ex = (x - 21.4) / 3.9, ey = (y - 30.4 - GAP) / 2.3, q = Math.hypot(ex, ey) + .05 * Math.sin(Math.atan2(ey, ex) * 5), isle = Math.hypot(x - 21.3, y - 30.3 - GAP)
  if (q < 1) {
    if (isle < 1.05) return isle > .95 ? C.shore : isle > .8 ? C.sand : C.g
    if (q > .86) return q > .95 ? C.shore : C.sand
    const k = noise(Math.floor((px + py % 5 * 3) / 7), py >> 1)
    return q < .8 && py % 2 && k > .96 ? C.wave : q < .8 && py % 2 && k < .02 ? C.deep : C.water
  }
  if (between(x, 28, 33.6) && between(y, 24.15, 28.2)) {
    const u = x - 28, v = y - 24.15, side = Math.min(u, 5.6 - u), e = Math.min(side, v, 4.05 - v), m = Math.hypot(u - 2.8, v - 2.02)
    if (between(e, .15, .24) || e > .2 && (Math.abs(u - 2.8) < .045 || between(m, .75, .84)) || between(v, 1.1, 3) && between(side, .9, .98) || between(side, .2, .98) && (between(v, 1.1, 1.17) || between(v, 2.93, 3))) return C.chalk
    return Math.floor(u / .7) % 2 ? C.turf : C.turf2
  }
  return Math.sin(x * 1.1 + y * .6) + Math.sin(y * 1.3 - x * .5 + 2) > .9 ? C.g2 : C.g
}
// Drifts against the kerbs and in the corners of the paving.
const drift = (x, y, c) => {
  if (!cold || ![C.road, C.brick, C.brick2, C.court, C.ring].includes(c)) return c
  const d = Math.min(Math.abs(x - AVENUE) - .9, ...STREETS.map((s) => Math.abs(y - s) - .8)), n = Math.sin(x * 2.3 + y) + Math.sin(y * 2.9 - x * 1.4) + noise(Math.floor(x * 9), Math.floor(y * 9)) * .7
  return n > (c === C.road ? 1.75 - Math.max(0, d + .3) * 4 : 1.35) ? C.g : c
}
function paintLand(colours, season) {
  C = palette(colours); cold = season === 'winter'; land = png.make(W, H)
for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
  const sx = px - CX, sy = py - CY, x = (sx / (T / 2) + sy / (T / 4)) / 2, y = (sy / (T / 4) - sx / (T / 2)) / 2
  if (land1(x, y)) { dot(px, py, drift(x, y, surface(x, y, px, py))); continue }
  // Under the edge: how far up is the land, and which way does its side face?
  // The island hangs in space: its rock is thickest half way along each side.
  const side = px < CX ? (px - (CX - M * T / 2)) / (M * T / 2) : (CX + M * T / 2 - px) / (M * T / 2), hang = Math.sin(Math.PI * Math.min(1, Math.max(0, side))) ** .8
  const rough = 20 + Math.floor(noise(px >> 2, 9) * 9) + Math.floor(6 * Math.sin(px / 37)) + Math.floor(hang * (34 + 16 * Math.abs(Math.sin(px / 23)) + 10 * noise(px >> 3, 14)))
  let depth = 1, u, v
  for (; depth <= rough; depth++) { u = x - 2 * depth / T; v = y - 2 * depth / T; if (land1(u, v)) break }
  if (depth-- > rough) continue
  const sea = u >= N, left = sea ? BEACH.y1 - v < BEACH.x1 - u : M - v < N - u
  if (sea && u > shore(v) - .1) {
    // The sea runs over the edge of the world.
    const k = noise(px >> 1, 21), low = depth > rough - 4 - k * 4
    dot(px, py, (depth < 2 || low && noise(px, py) > .35 || k > .8 && noise(px, depth >> 2) > .3 ? C.foam : k > .5 ? C.shoal : k > .2 ? C.sea : C.sea2).map((c) => round(c * (left ? 1 : .86))))
    continue
  }
  const lip = 4 + noise(px >> 1, 3) * 3, light = (left ? 1 : .72) * (depth > lip && noise(px >> 2, Math.floor(depth / 3)) > .9 ? 1.22 : 1)
  dot(px, py, (depth < lip ? sea ? C.dry2 : C.lip : depth < 13 + noise(px >> 2, 5) * 3 ? C.soil : depth < 30 + noise(px >> 2, 6) * 6 ? C.soil2 : noise(px >> 3, depth >> 3) > .72 ? C.rock2 : C.rock).map((c) => round(c * light)))
}
let seed = 11
  const next = () => (seed = seed * 16807 % 2147483647) / 2147483647
const lawn = (x, y) => { const i = (y * W + x) * 4; return [C.g, C.g2].some((c) => c[0] === land.data[i] && c[1] === land.data[i + 1]) }
for (let i = 0; i < 1500; i++) {
  const x = 4 + next() * (W - 9) | 0, y = 4 + next() * (H - 8) | 0, k = next()
  if (!lawn(x, y) || !lawn(x + 3, y)) continue
  if (k < .75) for (const [a, b] of [[0, 0], [0, -1], [2, 0]]) dot(x + a, y + b, C.tuft)
  else if (k < .93) for (const a of [0, 1]) dot(x + a, y, C.pale)
  else dot(x, y, k < .965 ? [255, 250, 235] : [246, 150, 190])
}
  // Flowers in the grass, then what the trees let go: thick below the crowns, thin everywhere else.
  const solid = (x, y) => x > 1 && y > 1 && x < W - 2 && y < H - 2 && land.data[(y * W + x) * 4 + 3] && townAt(x, y)
  if (season === 'spring' || season === 'summer') for (let i = 0; i < (season === 'spring' ? 1100 : 240); i++) {
    const x = next() * W | 0, y = next() * H | 0, color = (season === 'spring' ? [[255, 246, 250], [246, 140, 186], [255, 214, 92], [190, 150, 240]] : [[255, 206, 60], [255, 250, 235]])[next() * (season === 'spring' ? 4 : 2) | 0]
    if (!lawn(x, y) || !lawn(x + 2, y + 1) || !solid(x, y)) continue
    for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) dot(x + a, y + b, color)
    dot(x, y, color[2] < 100 ? [150, 86, 30] : [250, 200, 70])
  }
  // In spring whole patches bloom, each in a colour of its own.
  if (season === 'spring') for (let n = 0; n < 230; n++) {
    const cx = next() * W | 0, cy = next() * H | 0, k = next() * 5 | 0, wide = 9 + next() * 12
    const [petal, heart] = [[[255, 120, 160], [255, 226, 110]], [[255, 214, 70], [214, 110, 40]], [[255, 250, 246], [255, 196, 60]], [[186, 132, 240], [255, 236, 150]], [[250, 92, 84], [255, 220, 90]]][k]
    if (!lawn(cx, cy)) continue
    for (let i = 0; i < wide * 1.6; i++) {
      const a = next() * 2 * Math.PI, r = Math.sqrt(next()) * wide, x = round(cx + r * Math.cos(a)), y = round(cy + r * .5 * Math.sin(a))
      if (!lawn(x - 1, y) || !lawn(x + 2, y + 1) || !solid(x, y)) continue
      for (const [u, v] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) dot(x + u, y + v, petal)
      dot(x, y, heart)
    }
  }
  if (litter[season]) {
    const drop = (x, y) => { if (!solid(x, y)) return; const color = litter[season][next() * 3 | 0]; dot(x, y, color); if (next() > .35) dot(x + 1, y + (next() > .6 ? 1 : 0), color) }
    for (const t of things) if (t.b === 'tree') { const cx = (t.x - t.y) * T / 2 + CX, cy = (t.x + t.y) * T / 4 + CY; for (let i = 0; i < (season === 'autumn' ? 46 : 30); i++) { const a = next() * 2 * Math.PI, r = Math.sqrt(next()); drop(round(cx + 34 * r * Math.cos(a)), round(cy + 16 * r * Math.sin(a))) } }
    for (let i = 0; i < (season === 'autumn' ? 1700 : 650); i++) drop(next() * W | 0, next() * H | 0)
  }
  return land
}
const townAt = (px, py) => { const a = (px - CX) / (T / 2), b = (py - CY) / (T / 4), x = (a + b) / 2, y = (b - a) / 2; return x > .1 && y > .1 && x < N - .1 && y < M - .1 }
// ---- greenery: trees, bushes and flowers wherever there is lawn to spare. Never on a path, nor in front of a door.
{
  C = palette(summer)
  const grass = (x, y) => [C.g, C.g2].includes(surface(x, y, 0, 0)), clear = (x, y, r) => grass(x, y) && Array.from({ length: 8 }, (_, i) => i * Math.PI / 4).every((a) => grass(x + r * Math.cos(a), y + r * Math.sin(a)))
  const houses = [...things.filter((t) => t.wall).map((t) => [t.x, t.y, t.size || 2.1]), ...Object.values(slots).flat().map(([x, y]) => [x + 1.05, y + 1.05, 2.1]), [raised.x, raised.y, raised.size], [raised.statue.x, raised.statue.y, 2.1], [festival.x, festival.y, 3]]
  const inside = (x, y, m) => x > HOUSE.l - m && x < HOUSE.r + m && y > HOUSE.t - m && y < HOUSE.b + m || houses.some(([a, b, n]) => x > a - n - m && x < a + m && y > b - n - m && y < b + m)
  // Would something this tall, standing here, hide a building behind it?
  const hides = (x, y, h) => houses.some(([a, b]) => { const dx = (x - y - a + b) * T / 2, dy = (x + y - a - b) * T / 4; return dy > 0 && dy < h && Math.abs(dx) < 30 })
  const near = (x, y, r) => things.some((t) => Math.hypot(t.x - x, t.y - y) < r)
  let k = 5
  const luck = () => (k = k * 48271 % 2147483647) / 2147483647, count = { tree: 0, bush: 0, flower: 0 }
  const greens = [GREEN, '#6fbf45', GREEN, '#4fa34a', PINK, '#6fbf45', GOLD, GREEN]
  for (let i = 0; i < 5200; i++) {
    const x = +(.5 + luck() * (N - 1)).toFixed(2), y = +(.5 + luck() * (M - 1)).toFixed(2), kind = i < 2200 ? 'tree' : i < 4400 ? 'bush' : 'flower'
    if (kind === 'tree' ? count.tree < 44 && clear(x, y, .5) && !inside(x, y, .35) && !near(x, y, 1.45) && !hides(x, y, 44) : kind === 'bush' ? count.bush < 90 && clear(x, y, .34) && !inside(x, y, .2) && !near(x, y, .8) && !hides(x, y, 9) : count.flower < 40 && clear(x, y, .25) && !inside(x, y, .15) && !near(x, y, .6)) {
      if (kind === 'tree') tree(x, y, greens[count.tree % greens.length], [3.6, 4, 3.3, 4.3][count.tree % 4]); else put(kind, x, y, { height: kind === 'bush' ? [.85, 1.05, .7][count.bush % 3] : .8 })
      count[kind]++
    }
  }
  // Low trees fill the gaps between two houses.
  const low = (x, y) => houses.some(([a, b]) => { const dx = (x - y - a + b) * T / 2, dy = (x + y - a - b) * T / 4; return dy > 0 && dy < 32 && Math.abs(dx) < 23 })
  for (let i = 0, n = 0; i < 4000 && n < 34; i++) {
    const x = +(.5 + luck() * (N - 1)).toFixed(2), y = +(.5 + luck() * (M - 1)).toFixed(2)
    if (clear(x, y, .4) && !inside(x, y, .25) && !near(x, y, .85) && !low(x, y)) { tree(x, y, greens[n % greens.length], 2.8 + n % 3 * .2); n++; count.tree++ }
  }
  console.log('greenery', count)
}
const lands = { summer: paintLand(summer, 'summer'), spring: paintLand(bloom, 'spring'), autumn: paintLand(harvest, 'autumn'), winter: paintLand(frost, 'winter') }
// the bare earth of an empty plot
const patch = png.make(76, 40)
for (let y = 0; y < 40; y++) for (let x = 0; x < 76; x++) { const m = Math.hypot((x - 38) / 37, (y - 20) / 19); if (m < 1) patch.data.set([...(m > .9 || noise(x, y) > .96 ? [196, 150, 88] : [228, 184, 116]), 255], (y * 76 + x) * 4) }
const earth = [add(patch), -38, -20]

// ---- one sheet
const at = [], SHEET = 1280
let x = 0, y = 0, tall = 0
for (const i of [...cells.keys()].sort((a, b) => cells[b].h - cells[a].h)) {
  const { w, h } = cells[i]
  if (x + w > SHEET) { x = 0; y += tall + 1; tall = 0 }
  at[i] = [x, y, w, h]; x += w + 1; tall = Math.max(tall, h)
}
const sheet = png.make(SHEET, y + tall)
// Copied as they are: shades keep their own transparency.
const lay = (to, c, i) => { for (let v = 0; v < c.h; v++) c.data.copy(to.data, ((at[i][1] + v) * to.w + at[i][0]) * 4, v * c.w * 4, (v + 1) * c.w * 4) }
cells.forEach((c, i) => lay(sheet, c, i))
// Every season keeps the places of the first sheet, so the game only changes the picture.
for (const [season, own] of Object.entries({ spring, autumn, winter })) {
  const other = png.make(sheet.w, sheet.h)
  cells.forEach((c, i) => lay(other, own[i] || c, i))
  png.write(root + '/assets/retro/map-iso-' + season + '.png', other)
  png.write(root + '/assets/retro/map-iso-ground-' + season + '.png', lands[season])
}
png.write(root + '/assets/retro/map-iso.png', sheet)
png.write(root + '/assets/retro/map-iso-ground.png', lands.summer)
fs.writeFileSync(root + '/map-iso-data.js', '// Written by tools/map-iso-art.js. Do not edit by hand.\nconst isoMapData = ' + JSON.stringify({ T, CX, CY, N, M, gap: GAP, streets: STREETS, avenue: AVENUE, at, spans, things, homes, slots, landmarks: raised, earth, festival, garden: { beds: BEDS, bed: BED }, movers, beach: { ...BEACH, isle: ISLE, shore: Array.from({ length: Math.round((BEACH.y1 - BEACH.y0) * 5) + 1 }, (_, i) => +shore(BEACH.y0 + i / 5).toFixed(2)) } }) + "\nif (typeof module !== 'undefined') module.exports = isoMapData\n")
console.log(cells.length + ' pictures, sheet ' + sheet.w + ' x ' + sheet.h + ', ' + things.length + ' things')
