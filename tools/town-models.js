// The pagoda by the lake, the middle of the festival square for every occasion, what residents bring there,
// and the plants of the shared garden. Models for the renderer of px-factory, in the units of landmarks.js.
const { kit, base, courts } = require('./landmarks').tools
const { sin, cos, PI, sqrt } = Math
const colours = { ...base, ...courts, red: '#c8372d', reddark: '#9c2a2c', wood: '#8a5232', wooddark: '#5f3728', wall: '#f7d689', walllight: '#ffe7ab', roof: '#c65a34', roofdark: '#9c4230', trim: '#fff0cc', jade: '#6fc4a4', snow: '#f4f8ff', snowdark: '#c9d8ee', pine: '#2f8a52', pinelight: '#48a862', orange: '#f28a25', orangedark: '#cf6418', flesh: '#ffd9b0', black: '#33263b', blue: '#3f7fc4', bluelight: '#7fc0ee', violet: '#8a5cc0', pink: '#f48fb1', pinklight: '#ffd0de', yellow: '#ffd23f', yellowlight: '#fff0a0', soil: '#9a6540', soildark: '#7c4c33', bamboo: '#d9b154' }
const make = (draw, more = {}) => { const k = kit(), spots = draw(k) || []; return { art: { kind: 'model', parts: k.parts, materials: { ...colours, ...more } }, params: {}, spots } }
const out = {}

// ---- the pagoda: a gate of three arches, the great hall with two roofs, a bell tower, the Lady of Mercy on her lotus and a bodhi tree
out['town-temple'] = make((k) => {
  const { block, box, ball, column, hip, arch, post, disc } = k, W = 67, D = 57, w = W / 2, d = D / 2
  block('kerb', 0, -1.4, 0, W, 1.4, D); block('pave', 0, 0, 0, W - 1.4, .5, D - 1.4)
  block('lawn', -25, .5, -2, 14, .5, 48); block('lawn', 24, .5, -10, 16, .5, 34); block('lawn', 14, .5, 21, 32, .5, 11)
  for (let z = -4; z < 25; z += 5) block('joint', -8, .5, z, 13, .15, .6)
  // the hall
  const X = -7, Z = -13
  block('stone', X, .5, Z, 40, 2, 25); block('stonedark', X, 2.5, Z, 37, 1.4, 22.5)
  for (let i = 0; i < 3; i++) block('stone', X, .5, Z + 14 + (2 - i) * 1.6, 13, 1 + i, 1.8)
  block('wall', X, 3.9, Z, 30, 11, 16)
  for (const x of [-10, 0, 10]) { arch('red', X + x, 3.9, Z + 8.1, 7, 9.4, 0); arch('wooddark', X + x, 3.9, Z + 8.5, 5, 8, 0); for (const o of [-1.2, 1.2]) box('gold', X + x + o, 7.4, Z + 9, .5, 6, .3) }
  arch('red', X + 15.1, 3.9, Z, 8, 9.4, 1); arch('wooddark', X + 15.5, 3.9, Z, 6, 8, 1)
  for (const x of [-16.5, -5.5, 5.5, 16.5]) for (const z of [-9.5, 10]) column('red', X + x, 3.9, Z + z, 1.9, 11.4)
  column('red', X + 16.5, 3.9, Z, 1.9, 11.4)
  hip('roof', X, 14.8, Z, 42, 6, 27, true); block('walllight', X, 20.2, Z, 23, 4.2, 11); for (let i = -3; i < 4; i++) box('wooddark', X + i * 3, 22.2, Z + 5.6, 1.4, 2.6, .5)
  hip('roof', X, 24, Z, 31, 9, 18, true); box('trim', X, 33.2, Z, 17, 1.4, 1.6)
  ball('gold', X, 35.6, Z, 3.4); for (const s of [-1, 1]) { box('gold', X + s * 7.6, 35, Z, 3.4, 2, 1.4, { rotate: [0, 0, s * 28] }); ball('gold', X + s * 9, 36.6, Z, 1.8) }
  // the bell tower
  const bx = 24, bz = -17; let y = .5
  block('stone', bx, y, bz, 16, 2.4, 16); y += 2.4
  for (const [s, h] of [[11, 9], [8.6, 7.4], [6.4, 6]]) {
    for (const a of [-1, 1]) for (const b of [-1, 1]) column('red', bx + a * s / 2, y, bz + b * s / 2, 1.5, h)
    if (s === 8.6) { ball('jade', bx, y + 3.6, bz, 4.6, 5.4); box('gold', bx, y + 1.6, bz, 5, .8, 5) } else { block('wall', bx, y, bz, s - 1.4, h, s - 1.4); arch('wooddark', bx, y, bz + s / 2 - .6, s * .44, h * .74, 0); arch('wooddark', bx + s / 2 - .6, y, bz, s * .44, h * .74, 1) }
    y += h; hip('roof', bx, y, bz, s + 6, 3.6, s + 6, true); y += 3.4
  }
  column('gold', bx, y, bz, 1.4, 4); ball('gold', bx, y + 1.6, bz, 3)
  // the Lady of Mercy
  const qx = 23, qz = 9
  post('stone', qx, 1.4, qz, 17, 1.8); post('water', qx, 2, qz, 14.6, 1.4); for (const [x, z] of [[-4, 4], [5, 2], [1, 5.4]]) { box('leaf', qx + x, 2.9, qz + z, 2.6, .4, 2.2); ball('pink', qx + x, 3.5, qz + z, 1.4) }
  post('stonedark', qx, 4, qz, 6, 4); for (let i = 0; i < 8; i++) ball(i % 2 ? 'pink' : 'pinklight', qx + 3 * cos(i * PI / 4), 6.6, qz + 3 * sin(i * PI / 4), 3, 2.4, 3)
  for (let i = 0; i < 9; i++) post(i % 3 === 2 ? 'snowdark' : 'white', qx, 8 + i * 1.3, qz, 5.4 - i * .24, 1.4)
  ball('white', qx, 21, qz, 4.8, 5); ball('flesh', qx + .9, 20.8, qz + .9, 3.4, 3.6); disc('gold', qx - 1.4, 22, qz - 1.4, 7.4, 0); ball('jade', qx + 2, 15.6, qz + 2.2, 1.8, 2.6)
  // incense, the bodhi tree, hedges and lanterns
  block('stonedark', X, .5, 7, 6, 1.4, 4.6); post('gold', X, 4, 7, 5.4, 4); post('reddark', X, 6.2, 7, 4.2, .6); for (const o of [-1.2, 0, 1.2]) column('red', X + o, 6, 7, .4, 4)
  column('wood', -27, .8, 5, 3.4, 13); for (const [x, y, z, s] of [[-27, 18, 5, 17], [-23, 16, 10, 11], [-31, 17, 0, 11], [-26, 24, 3, 12]]) { ball('hedge', x, y, z, s, s * .74); ball('leaf', x + 1.4, y + s * .18, z + 1.4, s * .7, s * .42) }
  for (const [x, z] of [[-30, -22], [-30, -14], [33 - 3, -4], [10, 21], [18, 22]]) { ball('hedge', x, 3, z, 5, 5); ball('bloom', x + 1, 5, z + 1, 2) }
  // the wall in front with its gate
  const g = d - 2
  for (const [x, l] of [[-28.5, 9], [18.5, 29]]) { block('wall', x, .5, g, l, 4.4, 2); block('roof', x, 4.9, g, l + .6, 1.2, 3.2) }
  block('wall', w - 2, .5, 6, 2, 4.4, D - 16); block('roof', w - 2, 4.9, 6, 3.2, 1.2, D - 15.4)
  for (const [x, s, h] of [[-19, 6, 8], [3, 6, 8], [-8, 9, 11]]) { block('wall', x, .5, g, s + 2, h, 3.4); arch('wooddark', x, .5, g + 1.7, s * .62, h * .76, 0); hip('roof', x, h + .5, g, s + 5, 3.4, 7, true) }
  box('red', -8, 10, g + 2, 7, 1.7, .5); box('gold', -8, 10, g + 2.4, 5, .6, .3); ball('gold', -8, 15.6, g, 2)
  for (const x of [-13.6, -2.4]) { column('red', x, .5, g + 2, 1.2, 9); ball('orange', x, 8, g + 3, 2.6, 3) }
}, {})

// The scarecrow of the shared garden.
out['town-scarecrow'] = make((k) => {
  const { box, ball, column } = k
  column('wood', 0, 0, 0, 1.6, 17); box('wood', 0, 12.4, 0, 15, 1.5, 1.5, { rotate: [0, 45, 0] }); box('blue', 0, 10, 0, 6.6, 7.6, 4, { rotate: [0, 45, 0] })
  for (const s of [-1, 1]) { box('blue', s * 3.4, 12.2, -s * 3.4, 6, 3, 3, { rotate: [0, 45, 0] }); box('bamboo', s * 5.8, 12, -s * 5.8, 2, 3, 2, { rotate: [0, 45, 0] }) }
  for (const s of [-1, 1]) box('bamboo', s * 1.2, 5.6, -s * 1.2, 1.8, 2.6, 2, { rotate: [0, 45, 0] }); box('red', .8, 14, .8, 5, 1.6, 4, { rotate: [0, 45, 0] })
  ball('walllight', 0, 17.4, 0, 6.4, 6); for (const s of [-1, 1]) ball('black', 2.2 + s, 17.8, 2.2 - s, 1.1, 1.3); k.add('cone', 'bamboo', 0, 21.4, 0, 12, 5, 12)
})

// ---- the beach: deck chairs, empty or with somebody taking the sun, and grown-ups in swimwear. The sea is on the +x side.
function deckchair({ box, ball }, cloth, stripe) {
  for (const z of [-3.4, 3.4]) { box('wood', 1, 2.6, z, 15, 1, 1); for (const x of [-4.6, 7]) box('wood', x, 1.2, z, 1, 2.8, 1); box('wood', -8, 5.4, z, 8, 1, 1, { rotate: [0, 0, -44] }) }
  for (let i = 0; i < 6; i++) box(i % 2 ? stripe : cloth, -3.8 + i * 2.3, 3.2, 0, 2.4, .8, 6); for (let i = 0; i < 3; i++) box(i % 2 ? stripe : cloth, -6.2 - i * 1.6, 4.4 + i * 1.6, 0, 2.6, .8, 6, { rotate: [0, 0, -44] })
}
const SKIN = '#f3c29a', TAN = '#d99a6c'
// `f` is the frame, 0 to 3: feet wag, and those with a drink take a sip.
const lying = (suit, hair, man) => (k, f) => {
  const { box, ball } = k, wag = [0, .7, 0, -.7][f]
  deckchair(k, ...man ? ['blue', 'white'] : ['white', suit])
  for (const z of [-1.3, 1.3]) { ball('skin', 5, 4.8, z, 9, 2.2, 2.2); ball('skin', 9.4, 5.6 + wag * Math.sign(z), z + wag * .6, 1.8, 2.8, 1.8) }
  ball(suit, -.4, 5.2, 0, man ? 5 : 3.4, 3, 5.4)
  ball('skin', -4, 6.4, 0, 7, 3.4, 4.8, { rotate: [0, 0, -30] }); if (!man) box(suit, -4.4, 7.6, 0, 1.8, 1.8, 4.8, { rotate: [0, 0, -30] })
  ball('skin', -3, 6, -3, 6.6, 1.6, 1.6)
  if (f === 2 && !man) { ball('skin', -4.6, 9.4, 3.4, 4.4, 1.8, 1.8); box('orange', -3, 11, 3.2, 2, 3, 2) } else { ball('skin', -3, 6, 3, 6.6, 1.6, 1.6); if (!man) box('orange', 1.6, 7, 3.4, 2, 3, 2) }
  ball('skin', -9.2, 11, 0, 5.4, 5.4, 5.2); ball(hair, -10.6, 12, 0, 5.4, 6, 6); if (!man) ball(hair, -10.8, 8.6, 1.8, 3, 5, 3); for (const z of [-1.3, 1.3]) box('black', -6.8, 11.6, z, 1, 1.5, 2)
}
// As tall as the people in the streets. Faces the d-th eighth of a circle; 1 is towards the viewer.
function person({ ball, column }, { d = 1, suit, hair, man, step = 0, up = [0, 0], y = 0, sway = 0 }) {
  const a = d * PI / 4, at = (x, z) => [x * cos(a) - (z + sway) * sin(a), x * sin(a) + (z + sway) * cos(a)]
  const lump = (m, x, h, z, ...size) => { const [u, v] = at(x, z); ball(m, u, h + y, v, ...size) }
  if (!y) for (const s of [-1, 1]) { const [u, v] = at(step * s * 2, s * 1.6 - sway); column('skin', u, 0, v, 2.2, 5) }
  lump(suit, 0, man ? 5 : 5.6, 0, 6, 3.4, 6); lump('skin', 0, 8.4, 0, 5.2, 5.6, 5.2); if (!man) lump(suit, .5, 9.8, 0, 5.4, 2.2, 5.6)
  lump(hair, -.8, 16.2, 0, 9, 8.4, 9); lump('skin', 1.2, 15.2, 0, 7.4, 6.6, 7.4); lump(hair, .8, 18.6, 0, 8, 3, 8)
  for (const s of [-1, 1]) {
    if (!man) lump(hair, -1.4 - step * .5, 12.2, s * 3.6, 2.8, 6.6, 2.8)
    lump('black', 4.6, 15, s * 1.8, 1.3, 1.8, 1.3)
    if (up[(s + 1) / 2]) lump('skin', .6, 11 + up[(s + 1) / 2], s * 4.6, 2, 5.4, 2); else lump('skin', -step * s * 1.6, 8.2, s * 3.8, 2, 5.4, 2)
  }
  return at
}
const standing = (look, extra) => (k, f) => {
  const { ball, box, post } = k, F = Math.SQRT1_2
  if (extra === 'ball') { const h = [11, 20, 25, 20][f]; person(k, { ...look, up: f === 0 ? [1, 1] : [4, 4] }); ball('white', 5, h, 5, 5); ball('red', 5.4, h + .5, 5.4, 4.4, 3, 4.4); ball('yellow', 5.8, h + 1.4, 5.8, 2.6, 2.2, 2.6) }
  else if (extra === 'ring') { const sway = [0, .8, 0, -.8][f]; person(k, { ...look, sway, up: [2, 2] }); post('red', -sway * F, 5, sway * F, 11, 2); post('white', -sway * F, 5.4, sway * F, 9.4, 1.6) }
  else if (extra === 'board') { person(k, { ...look, sway: [0, .4, 0, -.4][f], up: [0, [0, 0, 5, 5][f]] }); ball('yellow', 5, 9, -6, 3, 20, 6); box('red', 6.2, 9, -5.6, .8, 16, 1.2) }
  else person(k, { ...look, up: [0, [4, 6, 4, 6][f]] })
}
const beach = { 'beach-lie-0': [lying('red', 'wooddark'), SKIN], 'beach-lie-1': [lying('blue', 'orangedark'), TAN], 'beach-lie-2': [lying('violet', 'black', true), TAN],
  'beach-stand-0': [standing({ suit: 'red', hair: 'black' }, 'ball'), SKIN], 'beach-stand-1': [standing({ suit: 'yellow', hair: 'wooddark' }), TAN], 'beach-stand-2': [standing({ suit: 'jade', hair: 'orangedark' }, 'ring'), SKIN], 'beach-stand-3': [standing({ suit: 'blue', hair: 'wooddark', man: true }, 'board'), TAN] }
out['beach-chair'] = make((k) => deckchair(k, 'yellow', 'white'), { skin: SKIN })
for (const [name, [draw, skin]] of Object.entries(beach)) { out[name] = make((k) => draw(k, 0), { skin }); out[name].poses = [0, 1, 2, 3].map((f) => make((k) => draw(k, f), { skin })) }
// Somebody strolling along the water and somebody swimming: eight ways, four frames.
for (let d = 0; d < 8; d++) for (let f = 0; f < 4; f++) {
  out['stroll-' + d + '-' + f] = make((k) => person(k, { d, suit: 'violet', hair: 'black', step: [1, 0, -1, 0][f] }), { skin: SKIN })
  out['swim-' + d + '-' + f] = make((k) => { k.ball('white', 0, .6, 0, 13 - f % 2 * 2, 1.2, 13 - f % 2 * 2); person(k, { d, suit: 'blue', hair: 'wooddark', man: true, y: -7.5, up: [[6, 0], [2, 2], [0, 6], [2, 2]][f] }) }, { skin: TAN })
}

// The motor boats of summer, bow towards +x, turned by eighths of a circle. The rider stands or sits at the wheel.
for (let d = 0; d < 8; d++) for (const [name, hull, stripe] of [['cano', 'white', 'red'], ['jet', 'yellow', 'violet']]) {
  const a = d * PI / 4, small = name === 'jet'
  out[name + '-' + d] = make((k) => {
    const at = (x, z) => [x * cos(a) - z * sin(a), x * sin(a) + z * cos(a)], turn = { rotate: [0, -d * 45, 0] }
    const box = (m, x, y, z, w, h, e) => { const [u, v] = at(x, z); k.box(m, u, y, v, w, h, e, turn) }, ball = (m, x, y, z, w, h, e) => { const [u, v] = at(x, z); k.ball(m, u, y, v, w, h, e) }
    const f = small ? .62 : 1
    for (let i = 0; i < 6; i++) { box(hull, (-7 + i * 3) * f, 2 + i * .22, 0, 3.2 * f, 4, (9 - (i > 2 ? (i - 2) ** 1.6 * 1.5 : 0)) * f); box(stripe, (-7 + i * 3) * f, 3.4 + i * .22, 0, 3.3 * f, 1.1, (9.3 - (i > 2 ? (i - 2) ** 1.6 * 1.5 : 0)) * f) }
    if (small) { box('black', -1.4, 5.4, 0, 6, 1.6, 2.6); box('black', 2.6, 7, 0, 1, 3, 4) } else { box('wood', -3, 4.4, 0, 9, .8, 6); box('bluelight', 2.4, 6.6, 0, 1, 4, 7); box('red', -4.4, 5.6, 0, 2, 2.6, 6); box('black', -9.4, 4.6, 0, 2.4, 4.4, 2.6) }
    const x = small ? -1 : -1.4; ball(small ? 'red' : 'blue', x, 8.4, 0, 4, 5, 4); ball('flesh', x, 13, 0, 5, 5, 5); ball(small ? 'black' : 'wooddark', x - .6, 14, 0, 5.4, 4.6, 5.4)
  })
}

// Inside the pagoda, seen from the front: the golden Buddha on his lotus.
out['room-buddha'] = make(({ ball, column, post, add }) => {
  add('cylinder', 'red', 0, 17, -6, 25, 1, 25, { rotate: [90] }); add('cylinder', 'gold', 0, 17, -5.6, 23, 1, 23, { rotate: [90] }); add('cylinder', 'orange', 0, 17, -5.2, 19, 1, 19, { rotate: [90] })
  for (let i = 0; i < 9; i++) { const a = PI * (i + .5) / 9; ball(i % 2 ? 'pinklight' : 'pink', 9 * cos(a), 1.6, 5 * sin(a), 4.4, 4.4, 4) } post('pink', 0, 2.6, 0, 17, 2, 10)
  ball('gold', 0, 5.6, 1, 18, 5, 10); ball('gold', 0, 10.6, 0, 11, 11, 7); ball('orange', 2, 11, 2.4, 5.6, 9.6, 4); for (const s of [-1, 1]) { ball('gold', s * 5.4, 10, 1, 3.8, 9, 4); ball('gold', s * 2.4, 6.4, 5, 5.4, 2.6, 3) }
  ball('gold', 0, 18.4, .6, 8, 8.6, 7.4); ball('wooddark', 0, 21, -.2, 8.4, 5.6, 7.4); ball('wooddark', 0, 24, -.2, 3.6, 3, 3.4); for (const s of [-1, 1]) { ball('gold', s * 4.2, 17.4, 0, 1.8, 4.6, 1.8); ball('wooddark', s * 1.8, 18.2, 4.2, 1.9, .7, .6) } ball('red', 0, 20, 4, 1, 1, .6); ball('orangedark', 0, 16, 4, 2.2, .7, .6)
})

// ---- the middle of the festival square. `spots` are the places of what residents bring, each [x, y, z].
const dais = ({ block, post, ball }, one = 'stone', two = 'pave') => { block('stonedark', 0, -1.6, 0, 32, 1.6, 32); block(one, 0, 0, 0, 30.6, 1, 30.6); block(two, 0, 1, 0, 28, .6, 28) }
// Christmas: a great fir with a star; the presents of the town lie below.
out['fest-noel'] = make((k) => {
  const { block, box, ball, column, add } = k, spots = []
  dais(k, 'snow', 'snowdark'); k.post('red', 0, 2.6, 0, 11, 2.4); column('wood', 0, 1.6, 0, 5, 8)
  // Six tiers, wide at the foot. Each has a hanging edge of its own, so the tree reads as a tree and not as one cone.
  const tiers = [[27, 13, 8], [23.4, 12, 16], [19.6, 11, 24], [15.6, 10, 31.6], [11.4, 9, 38.6], [7.2, 8, 45]]
  tiers.forEach(([s, h, y], i) => {
    add('cone', i % 2 ? 'pinelight' : 'pine', 0, y + h / 2, 0, s, h, s)
    const n = 14 - i * 2
    for (let j = 0; j < n; j++) { const a = j / n * 2 * PI + i * .3; ball('pine', s * .46 * cos(a), y + .5, s * .46 * sin(a), 2.6, 2.4); if (j % 2) ball('snow', s * .4 * cos(a), y + 2.2, s * .4 * sin(a), 2.4, 1.2) }
  })
  for (let i = 0; i < 5; i++) for (let n = 0; n < 4; n++) { const a = i * 2 * PI / 5 + PI / 2, q = .8 + n * 1.5; box(n > 1 ? 'yellow' : 'gold', q * cos(a) * Math.SQRT1_2, 56 + q * sin(a), -q * cos(a) * Math.SQRT1_2, 4.6 * (1 - n / 4.4), 2, 2, { rotate: [0, 45, (a - PI / 2) * 180 / PI] }) }
  for (const [x, z, s, m, r] of [[9.5, 9, 5, 'red', 'gold'], [3, 12, 4, 'blue', 'white'], [12, 2, 4, 'violet', 'yellow'], [-8, 11, 4.4, 'pinelight', 'red']]) { block(m, x, 1.6, z, s, s * .8, s); block(r, x, 1.6, z, 1, s * .84, s + .2); block(r, x, 1.6, z, s + .2, s * .84, 1); ball(r, x, 2 + s * .8, z, 1.8, 1.4) }
  // Only the half of the tree that faces us: angles from the left edge to the right edge.
  tiers.slice(0, 5).forEach(([s, , y], i) => { const n = 7 - i; for (let j = 0; j < n; j++) { const a = PI / 4 + ((j + .5) / n - .5) * PI * .92; spots.push([s * .5 * cos(a), y + 2.8, s * .5 * sin(a)]) } })
  return spots
})
// Tet: the new year's pole, a peach and an apricot tree, and the pot of chung cakes over its fire.
const blossom = (k, x, z, h, m, light) => { const { column, ball } = k; column('wood', x, 2, z, 1.8, h); for (const [a, b, c, s] of [[0, 0, 0, 9], [-3.4, -2, 2, 7], [3.4, -1.4, 1, 7], [1, 3.4, 0, 7]]) { ball(m, x + a, h + 3 + b, z + c, s, s * .8); ball(light, x + a + .8, h + 4.6 + b, z + c + .8, s * .5, s * .34) } }
out['fest-tet'] = make((k) => {
  const { block, box, ball, column, post } = k
  dais(k, 'stone', 'pave'); block('red', 0, 1.6, 0, 22, .3, 22); block('gold', 0, 1.8, 0, 19, .2, 19)
  column('bamboo', -10, 1.6, -10, 1.6, 48); for (let i = 1; i < 8; i++) post('leaf', -10, 2 + i * 6, -10, 2, .7)
  for (const [y, s] of [[50, 6], [47, 5], [53, 4]]) for (const a of [0, 60, 120]) box('leaf', -10, y, -10, s, .9, 1.4, { rotate: [0, a, 18] })
  box('red', -7.4, 38, -7.4, 3.4, 17, .7, { rotate: [0, 45, 0] }); for (const y of [44, 40, 36, 32]) box('gold', -6.9, y, -6.9, 1.8, 1.8, .7, { rotate: [0, 45, 0] })
  post('orange', -13, 45, -8, 5, .8); ball('red', -13, 43, -8, 2.4, 3)
  blossom(k, 10.5, -8.5, 13, 'pink', 'pinklight'); blossom(k, -10.5, 5, 11, 'yellow', 'yellowlight')
  for (const a of [0, 60, 120]) box('wood', 2.6, 2.8, 2.6, 13, 1.8, 1.8, { rotate: [0, a, 0] }); for (const [x, z] of [[5.6, 5.4], [1, 7], [7, 1]]) { ball('orange', x, 4, z, 2.6, 4); ball('yellow', x + .4, 3.6, z + .4, 1.6, 2.6) }
  post('black', 2.6, 8.8, 2.6, 13, 8.6); post('stonedark', 2.6, 13.4, 2.6, 14.4, 1.4); post('water', 2.6, 14, 2.6, 12, .8)
  for (const [x, z] of [[-.4, 3], [4.6, 1.4], [3.4, 5.6]]) { box('hedge', x, 15, z, 4, 2.4, 4); box('trim', x, 16.1, z, 4.2, .4, .8); box('trim', x, 16.1, z, .8, .4, 4.2) }
})
// Mid-autumn: a great star lantern between four poles, with lines for the lanterns of the children.
out['fest-moon'] = make((k) => {
  const { block, box, ball, column, disc } = k, spots = []
  dais(k, 'stone', 'pave'); block('blue', 0, 1.6, 0, 20, .3, 20)
  column('red', 0, 1.6, 0, 2, 26); for (const [a, r] of [[0, 9], [90, 9]]) box('reddark', 0, 2.6, 0, r, 1.6, 1.8, { rotate: [0, a, 0] })
  const cy = 33, F = Math.SQRT1_2, at = (u, v, f = 0) => [(u + f) * F, cy + v, (f - u) * F]
  k.add('cylinder', 'gold', 0, cy, 0, 27, 1.4, 27, { rotate: [90, 45, 0] }); k.add('cylinder', 'bluelight', ...at(0, 0, .5), 24.6, 1.4, 24.6, { rotate: [90, 45, 0] })
  for (let i = 0; i < 5; i++) for (let n = 0; n < 8; n++) { const a = PI / 2 + i * 2 * PI / 5, r = 1.4 + n * 1.35, s = 7 * (1 - n / 8.6); box(n % 3 === 2 ? 'yellow' : 'red', ...at(r * cos(a), r * sin(a), 1.4), s, 1.9, 1.6, { rotate: [0, 45, (a - PI / 2) * 180 / PI] }) }
  ball('yellow', ...at(0, 0, 2.6), 6, 6, 2.4); for (const s of [-1, 0, 1]) for (let i = 0; i < 4; i++) ball(i % 2 ? 'yellow' : 'red', ...at(s * 6, -15 - i * 2.2 - (s ? 0 : 1)), 1.5, 2)
  // Lines from corner to corner along the two sides we see.
  for (const [x, z] of [[-14, 14], [14, 14], [14, -14]]) { column('bamboo', x, 1, z, 1.3, 21); ball('gold', x, 22.6, z, 2.2) }
  for (const side of [0, 1]) for (let i = 1; i < 24; i++) { const o = -14 + i * 28 / 24, y = 21.4 - 4.4 * sin(i / 24 * PI), p = side ? [14, y, -o] : [o, y, 14]; ball('wooddark', ...p, .7); if (i % 4 === 2) spots.push([p[0], y - 2.4, p[2]]) }
  return spots
})
// Halloween: a pumpkin as big as a cottage.
out['fest-ween'] = make((k) => {
  const { block, box, ball, column } = k
  dais(k, 'stonedark', 'soil'); const y = 13
  for (let i = 0; i < 10; i++) { const a = i * PI / 5; ball(i % 2 ? 'orange' : 'orangedark', 5 * cos(a), y, 5 * sin(a), 17, 22, 17) } ball('orange', 0, y, 0, 23, 22, 23)
  column('hedge', 0, 22, 0, 4, 5); box('hedge', 2, 28, -1, 6, 2.4, 2.4, { rotate: [0, 30, 24] }); for (const [x, z] of [[-6, -2], [4, -5]]) box('leaf', x, 24.6, z, 6, .9, 4, { rotate: [0, 40, 0] })
  // The face looks straight at us, along x = z.
  const F = Math.SQRT1_2, at = (u, v, f) => [(u + f) * F, y + v, (f - u) * F], face = (m, u, v, w, h, f = 14) => box(m, ...at(u, v, f - u * u * .034), w, h, 1.8, { rotate: [0, 45, 0] })
  for (const [m, g, f] of [['black', .9, 13.4], ['yellow', 0, 13.9]]) {
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) face(m, s * (5 - (s > 0 ? 0 : 0)), 1.4 + i * 1.3, 5.6 - i * 1.4 + g, 1.4 + g, f)
    for (let i = 0; i < 3; i++) face(m, 0, -1.8 + i * .9, 2.8 - i * .8 + g, 1 + g, f)
    for (let i = -6; i <= 6; i++) { const u = i * 1.25, v = -6.6 + u * u * .06; face(m, u, v + (i % 4 === 2 || i % 4 === -2 ? .9 : 0), 1.4 + g, (i % 4 === 2 || i % 4 === -2 ? 1.4 : 3.2) + g, f) }
  }
  for (const [x, z] of [[-13, 13], [13, -13]]) { column('wooddark', x, 1.6, z, 1.6, 12); box('wooddark', x, 13, z, 5, 1.2, 1.2, { rotate: [0, 45, 0] }); ball('glow', x, 10.6, z, 2.6, 3.4); box('black', x, 12.4, z, 3.2, .8, 3.2) }
})
// Every other day: a shady tree with bunting, a chequered cloth and a basket. At weekends the market comes, see map-iso-art.js.
out['fest-picnic'] = make((k) => {
  const { block, box, ball, column, post } = k
  dais(k, 'stone', 'lawn'); column('wood', -3, 1.6, -3, 5, 17); box('wood', 1, 14, -3, 9, 2, 2, { rotate: [0, 0, 34] }); box('wood', -3, 14, 1, 2, 2, 9, { rotate: [-34, 0, 0] })
  for (const [x, y, z, s] of [[-3, 25, -3, 25], [6, 22, -5, 15], [-6, 22, 6, 15], [-4, 33, -5, 17], [3, 27, 3, 15]]) { ball('hedge', x, y, z, s, s * .7); ball('leaf', x + 2, y + s * .16, z + 2, s * .74, s * .42) }
  for (const [x, y, z] of [[7, 25, 5], [2, 31, 3], [-4, 26, 9], [11, 23, -1], [-9, 30, 2]]) ball('bloom', x, y, z, 2.4)
  for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) block((i + j) % 2 ? 'white' : 'red', 3.6 + i * 1.8, 1.6, 3.6 + j * 1.8, 1.9, .5, 1.9)
  block('bamboo', 6, 2, 11, 4.4, 2.6, 3.2); box('wood', 6, 5.4, 11, .8, 3, 3); ball('red', 11, 3, 6, 2); ball('yellow', 9, 3, 7.4, 1.8); post('bluelight', 12, 3.2, 9.4, 1.6, 2.6)
})

// ---- what a resident brings, five to choose from for every occasion. Standing on y = 0.
const present = (m, r) => ({ block, ball }) => { block(m, 0, 0, 0, 9, 7.6, 9); block(r, 0, 0, 0, 2, 8, 9.4); block(r, 0, 0, 0, 9.4, 8, 2); ball(r, -1.6, 9, 1.6, 3.4, 2.6); ball(r, 1.6, 9, -1.6, 3.4, 2.6) }
const bauble = (m) => ({ ball, column }) => { ball(m, 0, 5, 0, 10); ball('white', 2.4, 7.4, 2.8, 2.6); column('gold', 0, 9.6, 0, 3, 2) }
const lantern = (m, r) => ({ ball, post, column }) => { ball(m, 0, 6.4, 0, 10, 9); post(r, 0, 10.6, 0, 5, 1.2); post(r, 0, 2.2, 0, 5, 1.2); column(r, 0, .2, 0, 1.2, 2); column(r, 0, 11, 0, .8, 3) }
const F = Math.SQRT1_2, flat = (m, k, u, v, w, h, f = 0, turn = 0) => k.box(m, (u + f) * F, v, (f - u) * F, w, h, 2, { rotate: [0, 45, turn] })
const star = (m, r) => (k) => { for (let i = 0; i < 5; i++) for (let n = 0; n < 4; n++) { const a = PI / 2 + i * 2 * PI / 5, d = .8 + n * 1.5; flat(n > 2 ? r : m, k, d * cos(a), 7 + d * sin(a), 4 * (1 - n / 4.6), 2, 0, (a - PI / 2) * 180 / PI) } k.ball(r, 1, 7, 1, 3) }
const pumpkin = (m, dark, eyes, mouth) => (k) => {
  for (let i = 0; i < 8; i++) { const a = i * PI / 4; k.ball(i % 2 ? m : dark, 2.4 * cos(a), 5, 2.4 * sin(a), 7.6, 9, 7.6) } k.ball(m, 0, 5, 0, 10.4, 9, 10.4); k.column('hedge', 0, 8.8, 0, 1.8, 2.6)
  for (const s of [-1, 1]) flat('black', k, s * 2.4, 6.4, eyes, eyes, 5.6); for (let i = -2; i < 3; i++) flat(i % 2 && mouth ? m : 'black', k, i * 1.2, 3.4 + (mouth > 1 ? -.3 : .3) * i * i * .7, 1.3, 1.7, 5.8)
}
const gifts = {
  noel: [bauble('red'), bauble('gold'), star('yellow', 'gold'), present('blue', 'white'), (k) => { const { ball, column } = k; ball('gold', 0, 5.6, 0, 8, 9); k.post('gold', 0, 2.2, 0, 11, 1.8); ball('orangedark', 0, 1, 0, 2.6); column('red', 0, 9.6, 0, 2.6, 2.4) }],
  tet: [
    (k) => { for (const [y, o] of [[1.4, -3], [1.4, 0], [1.4, 3], [4, -1.5], [4, 1.5]]) { k.box('wood', 0, y, o * 1.0, 12, 2.6, 2.6); k.box('flesh', 6.1, y, o, .4, 1.8, 1.8) } },
    (k) => { for (let i = 0; i < 4; i++) k.box(i % 2 ? 'leaf' : 'hedge', 0, 1 + i * 1.5, 0, 12, 1.2, 7, { rotate: [0, i * 14, 0] }); k.box('trim', 0, 4, 0, 1.6, 7, 8) },
    (k) => { k.ball('trim', 0, 4.6, 0, 10, 9); k.ball('trim', 0, 9.4, 0, 5, 4); k.post('red', 0, 8.4, 0, 4.6, 1); flat('red', k, 0, 4.6, 4, 4, 4.8) },
    (k) => { k.box('hedge', 0, 3.4, 0, 9, 6.6, 9); for (const o of [-1.8, 1.8]) { k.box('trim', o, 3.6, 0, 1, 6.9, 9.4); k.box('trim', 0, 3.6, o, 9.4, 6.9, 1) } },
    (k) => { k.column('red', 0, 0, 0, 6, 6); k.column('wood', 0, 6, 0, 1.2, 5); for (const [x, y, z] of [[0, 14, 0], [3, 11, 2], [-3, 12, 1], [1, 11, -3], [-1, 10, 3]]) { k.ball('pink', x, y, z, 4.4); k.ball('pinklight', x + .6, y + .8, z + .6, 2) } }],
  moon: [star('red', 'yellow'), lantern('red', 'gold'), lantern('orange', 'reddark'), lantern('jade', 'gold'), (k) => { flat('orange', k, 0, 7, 9, 6); k.ball('orange', 0, 7, 0, 8, 7, 8); flat('red', k, -6.6, 7, 4, 7, 0, 20); flat('yellow', k, -1, 10.6, 5, 3); k.ball('white', 4.4, 8, 0, 2.4); flat('black', k, 3.6, 8, 1.2, 1.2, 4) }],
  ween: [pumpkin('orange', 'orangedark', 2, 1), pumpkin('orange', 'orangedark', 1.5, 2), pumpkin('yellow', 'orange', 2.2, 0), pumpkin('white', 'snowdark', 1.8, 1), (k) => { k.ball('white', 0, 7, 0, 9, 11, 9); for (const [x, z] of [[-2.6, 2.6], [0, 0], [2.6, -2.6], [2.6, 2.6]]) k.ball('white', x, 1.6, z, 3.6, 3.4); for (const s of [-1, 1]) flat('black', k, s * 1.8, 8.4, 1.4, 2, 4.2); flat('black', k, 0, 5.6, 1.6, 1.6, 4.4) }],
  picnic: [
    (k) => { k.ball('hedge', 0, 4.6, 0, 12, 9, 9); for (const o of [-3, 0, 3]) k.ball('leaf', o, 4.8, 0, 1.4, 9.2, 9.2) },
    (k) => { k.post('trim', 0, .7, 0, 12, 1.2); k.ball('bamboo', 0, 3, 0, 10, 4.6, 5); k.ball('red', 0, 4.4, 1, 7, 2, 4); k.ball('leaf', -1, 4.6, -1, 7, 2, 4) },
    (k) => { k.column('bluelight', 0, 0, 0, 6, 7.4); k.column('yellow', 0, .6, 0, 5.2, 7.6); k.post('leaf', 0, 8.6, 0, 3, .8); k.column('red', 1, 7, -1, .9, 6) },
    (k) => { for (let i = 0; i < 4; i++) k.box(i % 2 ? 'yellow' : 'orange', 0, 2, -4.5 + i * 3, 9, 2.6, 2.2); k.post('trim', 0, .5, 0, 13, 1) },
    (k) => { for (let v = -5; v < 6; v++) { const w = (v < 0 ? 5 + v : 5.4 - v) * 1.6 + .8; flat(v < 0 ? 'red' : 'yellow', k, 0, 9 + v, w, 1.2) } flat('blue', k, 0, 9, 1, 11, .6); for (let i = 0; i < 3; i++) flat('violet', k, (i % 2 ? 1 : -1) * .9, 2.8 - i * 1.4, 2, 1) }],
}
for (const [key, list] of Object.entries(gifts)) list.forEach((draw, i) => { out['gift-' + key + '-' + i] = make(draw) })

// ---- the plants of the garden: a sprout, grown, and ready to pick. One bed holds three.
const row = (draw) => (k) => { for (const o of [-6.4, 0, 6.4]) draw(k, o) }
const bush = (k, x, h, s = 6) => { k.ball('hedge', x, h * .5, 0, s, h, s); k.ball('leaf', x + .8, h * .68, .8, s * .66, h * .6, s * .66) }
const stalk = (k, x, h) => { k.column('leaf', x, 0, 0, 1.3, h); for (const [y, a] of [[.3, 40], [.5, 130], [.7, 20]]) k.box('hedge', x, h * y, 0, 6, 1, 1.4, { rotate: [0, a, 26] }) }
const vine = (k) => { for (const [x, z, s] of [[-7, 0, 6], [-2, 2, 7], [4, -1, 7], [8, 1, 5]]) { k.ball('hedge', x, 1.6, z, s, 3.4); k.ball('leaf', x + .6, 2.6, z + .6, s * .6, 2) } }
const bloomed = (petal, light, heart, s) => (k, x) => { stalk(k, x, 11); for (let i = 0; i < 8; i++) { const a = i * PI / 4; const u = s * .34 * cos(a) * F; k.ball(i % 2 ? petal : light, x + u, 13 + s * .34 * sin(a), -u, s * .4) } k.ball(heart, x + 1.4, 13, 1.4, s * .44) }
const plants = {
  sprout: [row((k, x) => { k.column('leaf', x, 0, 0, .9, 2.6); for (const s of [-1, 1]) k.box('leaf', x + s * 1.1, 3, -s * 1.1, 2.6, 1, 1.4, { rotate: [0, 45, s * 24] }) })],
  carrot: [row((k, x) => { for (const a of [0, 60, 120]) k.box('leaf', x, 3.4, 0, 1.2, 6.4, 1.2, { rotate: [a / 6, a, 16] }) }), row((k, x) => { k.ball('orange', x, 1.4, 0, 4.8, 5); k.ball('orangedark', x, .4, 0, 4, 3); for (const a of [0, 60, 120]) k.box('leaf', x, 6.4, 0, 1.4, 6.6, 1.4, { rotate: [a / 6, a, 16] }) })],
  tomato: [row((k, x) => { bush(k, x, 9); k.column('wood', x, 0, -1.6, .8, 11) }), row((k, x) => { bush(k, x, 10); k.column('wood', x, 0, -1.6, .8, 12); for (const [a, y, z] of [[-1.4, 4, 3], [2.4, 6, 1.8], [.6, 2.6, 3.2], [2.6, 3, 2]]) k.ball('red', x + a, y, z, 2.7) })],
  corn: [row((k, x) => stalk(k, x, 13)), row((k, x) => { stalk(k, x, 17); k.ball('yellow', x + 1.6, 9.4, 1.6, 2.8, 6); k.ball('yellow', x - .6, 13, 1.6, 2.4, 5); k.ball('leaf', x + 1.8, 7, 1.8, 3, 3.4); k.ball('bamboo', x, 18, 0, 1.6, 3.4) })],
  melon: [vine, (k) => { vine(k); for (const [x, z] of [[-5, 2], [4.6, 2]]) { k.ball('jade', x, 4.4, z, 8.4, 7.6); for (const o of [-2.4, 0, 2.4]) k.box('hedge', x + o, 5, z + 3.4 - Math.abs(o) * .4, .9, 5.4, 1.6); k.ball('red', x, 8, z, 1.6) } }],
  sunflower: [row((k, x) => { stalk(k, x, 11); k.ball('leaf', x, 11.6, 0, 3, 3) }), (k) => { for (const o of [-7, 1, 9]) bloomed('yellow', 'orange', 'wooddark', 7)(k, o) }],
  rose: [row((k, x) => { bush(k, x, 7, 5); k.ball('pink', x, 7.4, .4, 1.8) }), row((k, x) => { bush(k, x, 8.6, 6); for (const [a, y, z] of [[0, 9, 0], [-1.8, 6, 2], [2.2, 6.6, 1.4]]) { k.ball('red', x + a, y, z, 3.6, 3.2); k.ball('bloom', x + a + .5, y + .8, z + .5, 1.8) } })],
}
for (const [key, list] of Object.entries(plants)) list.forEach((draw, i) => { out['plant-' + key + (key === 'sprout' ? '' : '-' + i)] = make(draw) })
module.exports = Object.assign(out, {})
Object.defineProperty(module.exports, 'kinds', { value: { gifts: Object.keys(gifts), plants: Object.keys(plants).filter((k) => k !== 'sprout') } })
