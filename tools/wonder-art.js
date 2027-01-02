// Draws the wishing spirit's well, the spirit, the eggs and the hammer.
// node tools/wonder-art.js
// wonder.png: row of 32 px cells (three eggs in four states, hammer, star), five clovers at the right, then four 64 x 72 wells, then two 64 x 80 spirits.
// wonder-back.png: the scene of the well's window, 320 x 160.
const path = require('path'), png = require('./png')
const out = (name) => path.join(__dirname, '../assets/retro', name)
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t))
const INK = '#33202e'
let seed = 7
const dice = () => ((seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) >>> 16) / 65536

function board(w, h) {
  const cells = Array(w * h).fill(null)
  const set = (x, y, c, a = 255) => {
    x = Math.round(x); y = Math.round(y)
    if (x < 0 || y < 0 || x >= w || y >= h) return
    const old = cells[y * w + x]
    cells[y * w + x] = a < 255 && old ? { c: mix(old.c, c, a / 255), a: old.a } : { c, a }
  }
  const p = {
    w, h, cells, set,
    dot: (x, y, hex, a) => set(x, y, rgb(hex), a),
    rect(x, y, W, H, hex, a) { for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) set(x + i, y + j, rgb(hex), a) },
    // shade: three tones from the light above on the left to the dark below on the right.
    oval(cx, cy, rx, ry, tones, a) {
      const list = [].concat(tones).map(rgb)
      for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
        for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
          const u = (x - cx) / (rx + 0.2), v = (y - cy) / (ry + 0.2)
          if (u * u + v * v > 1) continue
          const l = u * 0.55 + v * 0.8
          set(x, y, list[list.length < 2 ? 0 : l < -0.42 ? 0 : l > 0.42 ? list.length - 1 : 1 % list.length], a)
        }
    },
    // keep: draw only over what is there already.
    line(x, y, X, Y, hex, t = 1, keep) {
      const n = Math.max(Math.abs(X - x), Math.abs(Y - y), 1)
      for (let i = 0; i <= n; i++) for (let k = 0; k < t; k++) { const a = Math.round(x + ((X - x) * i) / n + k), b = Math.round(y + ((Y - y) * i) / n); if (!keep || cells[b * w + a]) set(a, b, rgb(hex)) }
    },
    outline(hex = INK) {
      const found = []
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (cells[y * w + x]) continue
        const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([i, j]) => x + i >= 0 && x + i < w && y + j >= 0 && y + j < h && cells[(y + j) * w + x + i]).find((v) => v && v.a === 255)
        if (near) found.push([y * w + x, mix(near.c, rgb(hex), 0.8)])
      }
      for (const [i, c] of found) cells[i] = { c, a: 255 }
    },
  }
  return p
}
const paste = (im, p, X, Y) => p.cells.forEach((v, i) => {
  if (!v) return
  const at = ((Y + Math.floor(i / p.w)) * im.w + X + (i % p.w)) * 4
  im.data.set([...v.c, v.a], at)
})

// An egg stands 25 high, narrower on top. State 0 whole, 1 and 2 cracked, 3 the open shell.
const coats = {
  grass: { tones: ['#f4ffd2', '#bfe58a', '#83b65a'], spot: '#5d9a48', glow: '#fff8c8' },
  cloud: { tones: ['#ffffff', '#c6e4fb', '#8bb4e4'], spot: '#f7fbff', glow: '#fff3a8' },
  dragon: { tones: ['#ffd98a', '#ee6a4a', '#a8324e'], spot: '#ffc93a', glow: '#fff3a8' },
}
function egg(kind, state) {
  const p = board(32, 32), { tones, spot, glow } = coats[kind], t = tones.map(rgb)
  const inside = (x, y) => { const ry = y < 18 ? 15 : 11, rx = 10.4; return ((x - 15.5) / rx) ** 2 + ((y - 18) / ry) ** 2 <= 1 }
  const zig = (x) => 17 + [0, 2, 4, 1, -1, 2, 3, 0][((x % 8) + 8) % 8]
  for (let y = 2; y < 31; y++) for (let x = 3; x < 29; x++) {
    if (!inside(x, y) || (state === 3 && y < zig(x) + 1)) continue
    const l = (x - 15.5) / 10.4 * 0.6 + (y - 17) / 14 * 0.8
    p.set(x, y, t[l < -0.38 ? 0 : l > 0.42 ? 2 : 1])
  }
  const on = (x, y, hex) => p.cells[y * 32 + x] && p.dot(x, y, hex)
  if (kind === 'grass') for (const [x, y, r] of [[11, 13, 2], [20, 11, 1.4], [18, 21, 2.4], [9, 22, 1.4], [23, 18, 1]]) for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (i * i + j * j <= r * r) on(Math.round(x + i), Math.round(y + j), spot)
  if (kind === 'cloud') for (const [x, y] of [[8, 21], [17, 13], [16, 25]]) for (const [i, j, r] of [[0, 0, 2.2], [3, -1, 2.6], [6, 0, 2]]) for (let b = -3; b <= 1; b++) for (let a = -3; a <= 3; a++) if (a * a + b * b <= r * r) on(x + i + a, y + j + b, spot)
  if (kind === 'dragon') for (let y = 8; y < 29; y += 4) for (let x = 5 + ((y / 4) % 2) * 3; x < 28; x += 6) for (const [i, j] of [[-2, 0], [-1, 1], [0, 2], [1, 1], [2, 0]]) on(x + i, y + j, spot)
  if (state === 1 || state === 2) {
    const crack = [[16, 5], [14, 8], [17, 11], [14, 14], [16, 17]]
    const more = [[14, 14], [10, 15], [8, 18], [5, 17]], right = [[17, 11], [21, 13], [22, 16], [26, 16]], down = [[16, 17], [19, 20], [17, 24]]
    for (const path of state === 1 ? [crack] : [crack, more, right, down]) path.slice(1).forEach(([x, y], i) => {
      p.line(path[i][0], path[i][1], x, y, INK, 1, true)
      if (state === 2) p.line(path[i][0] + 1, path[i][1], x + 1, y, glow, 1, true)
    })
  }
  if (state === 3) {
    for (let x = 5; x < 27; x++) { const y = zig(x) + 1; if (inside(x, y)) { p.dot(x, y, '#fffbe8'); on(x, y + 1, '#ffffff') } }
    for (const [x, y, w] of [[2, 26, 3], [27, 27, 3], [25, 24, 2]]) p.rect(x, y, w, 2, tones[1])
  }
  p.outline()
  return p
}
// Clovers with 3 to 6 leaves; the last one, "Cỏ Mỹ", wears a hat with a star.
function clover(leaves, hat) {
  const p = board(32, 32), cy = hat ? 19 : 14
  const tones = hat ? ['#fff0a0', '#f2c23e', '#b9822a'] : { 3: ['#c9f08a', '#79c653', '#3f8a45'], 4: ['#a4f0b0', '#35b56a', '#1c7350'], 5: ['#b5f3ff', '#3fb3d6', '#24709c'], 6: ['#ecc6ff', '#a86fe0', '#6b3fa0'] }[leaves]
  const dark = hat ? '#7a5218' : { 3: '#285c34', 4: '#124a37', 5: '#164a6e', 6: '#432470' }[leaves]
  const r = { 3: 3.6, 4: 3.3, 5: 2.7, 6: 2.4 }[leaves], far = { 3: 6.6, 4: 7, 5: 7.6, 6: 8 }[leaves], open = { 3: 0.42, 4: 0.36, 5: 0.27, 6: 0.23 }[leaves]
  p.line(16, cy, 20, 30, '#2f7f45', 2)
  for (let i = 0; i < leaves; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / leaves + (leaves === 4 ? Math.PI / 4 : 0)
    // Two lobes and the point towards the middle make a heart, each with its own dark edge.
    const lobes = [[a - open, far, r], [a + open, far, r], [a, far * 0.62, r * 0.7]].map(([d, l, k]) => [16 + Math.cos(d) * l, cy + Math.sin(d) * l, k])
    for (const [x, y, k] of lobes) p.oval(x, y, k + 1, k + 1, [dark])
    for (const [x, y, k] of lobes) p.oval(x, y, k, k, tones)
    p.line(16, cy, 16 + Math.cos(a) * far * 0.8, cy + Math.sin(a) * far * 0.8, tones[0])
  }
  if (hat) {
    for (let x = 0; x < 10; x++) p.rect(11 + x, 1, 1, 6, x % 4 < 2 ? '#f4f6fb' : '#d8483a')
    p.rect(11, 6, 10, 3, '#35529c'); p.dot(15, 7, '#ffffff'); p.dot(16, 7, '#ffffff'); p.rect(8, 9, 16, 2, '#f4f6fb'); p.rect(8, 10, 16, 1, '#c9cfe0')
  }
  p.outline()
  return p
}
// A glass jar with a cork and a fish skeleton inside.
function jar() {
  const p = board(32, 32)
  p.rect(7, 10, 18, 19, '#8fc9d8'); p.rect(6, 12, 20, 15, '#8fc9d8')
  p.rect(8, 11, 16, 17, '#d6f1f4'); p.rect(7, 13, 18, 13, '#d6f1f4')
  p.rect(8, 24, 16, 4, '#a9dbe4'); p.rect(22, 13, 3, 13, '#a9dbe4')
  p.rect(9, 7, 14, 3, '#8fc9d8'); p.rect(10, 8, 12, 1, '#ffffff')
  p.rect(10, 2, 12, 5, '#c98e58'); p.rect(10, 2, 12, 2, '#e8b57c'); p.rect(12, 5, 2, 1, '#8a5230'); p.rect(18, 4, 2, 1, '#8a5230')
  // Head, spine, ribs and tail.
  p.rect(10, 18, 13, 2, '#7a5a66')
  for (const x of [15, 18]) { p.rect(x, 15, 1, 8, '#7a5a66'); p.rect(x + 1, 16, 1, 6, '#fffaf0') }
  p.rect(9, 16, 5, 6, '#7a5a66'); p.rect(10, 17, 4, 4, '#fffaf0'); p.dot(11, 18, '#33202e')
  p.rect(14, 18, 8, 1, '#fffaf0'); p.rect(21, 15, 2, 3, '#7a5a66'); p.rect(21, 20, 2, 3, '#7a5a66'); p.rect(22, 16, 1, 2, '#fffaf0'); p.rect(22, 20, 1, 2, '#fffaf0')
  p.rect(9, 12, 2, 3, '#ffffff'); p.dot(9, 23, '#ffffff')
  p.outline()
  return p
}
function hammer() {
  const p = board(32, 32)
  for (let i = 0; i < 18; i++) { p.dot(6 + i, 28 - i, '#8a5230'); p.dot(7 + i, 28 - i, '#c98e58'); p.dot(7 + i, 29 - i, '#7a4320') }
  for (let i = -8; i <= 8; i += 0.5) for (let j = -4; j <= 4; j += 0.5) p.dot(21 + (i + j) * 0.72, 10 + (i - j) * 0.72, j < -1 ? '#ffe28a' : j > 2 ? '#c9782a' : '#f7b23c')
  for (const i of [-8, -7.5, -7, 7, 7.5, 8]) for (let j = -4; j <= 4; j += 0.5) p.dot(21 + (i + j) * 0.72, 10 + (i - j) * 0.72, '#e2475c')
  p.outline()
  return p
}
function spark() {
  const p = board(32, 32)
  for (let i = -11; i <= 11; i++) { const w = Math.max(0, 3 - Math.floor(Math.abs(i) / 3)); for (let k = -w; k <= w; k++) { p.dot(16 + i, 16 + k, '#ffe37a'); p.dot(16 + k, 16 + i, '#ffe37a') } }
  p.oval(16, 16, 3, 3, ['#ffffff'])
  return p
}
// The well: a ring of mossy stones, two posts, a tiled roof with a lantern, water that shines from below.
function well(frame) {
  const p = board(64, 72)
  // posts
  for (const x of [11, 48]) { p.rect(x, 22, 5, 32, '#a8683c'); p.rect(x, 22, 1, 32, '#d9985c'); p.rect(x + 4, 22, 1, 32, '#74412a') }
  p.rect(13, 28, 38, 3, '#8a5230'); p.rect(13, 28, 38, 1, '#c98e58')
  // roof with curved eaves
  for (let i = 0; i < 15; i++) {
    const half = 13 + Math.round(i * 1.15 + (i > 11 ? (i - 11) * 1.4 : 0)), y = 6 + i
    for (let x = 32 - half; x < 32 + half; x++) p.dot(x, y, i % 5 === 4 ? '#7d2f3c' : (x + (i > 4 && i < 10 ? 3 : 0)) % 6 === 0 ? '#a93f45' : i < 3 ? '#f08a5d' : '#d6574c')
  }
  p.rect(17, 4, 30, 3, '#ffd04f'); p.rect(17, 6, 30, 1, '#c9882a')
  for (const [x, d] of [[2, -1], [61, 1]]) { p.rect(x - 1, 19, 3, 2, '#ffd04f'); p.dot(x + d, 18, '#ffd04f') }
  p.oval(32, 3, 2, 2, ['#fff3a8', '#ffd04f'])
  // glow over the water
  const glow = ['#7ff5ea', '#a8fff0', '#7ff5ea', '#5fdcdc'][frame]
  for (let y = 31; y < 46; y++) { const half = 4 + (y - 31) * 0.8; for (let x = Math.round(32 - half); x < 32 + half; x++) p.dot(x, y, glow, 40 + (y - 31) * 9) }
  // back rim, water
  p.oval(32, 47, 24, 8, ['#c9cbd6', '#a2a5b8', '#7b7d95'])
  p.oval(32, 47, 19, 5.4, ['#1f5f86'])
  p.oval(32, 48, 17, 4, [glow])
  p.oval(32, 48, 12, 2.4, ['#e9fffb'])
  for (let i = 0; i < 4; i++) p.rect(20 + ((i * 7 + frame * 3) % 24), 46 + (i % 3), 4, 1, '#ffffff')
  // stones below the front rim, three rows following the curve
  const front = (x, r) => 47 + Math.sqrt(Math.max(0, 1 - ((x - 32) / 24.4) ** 2)) * r
  for (let x = 8; x <= 56; x++) {
    const a = Math.round(front(x, 8)), b = Math.min(69, a + 14)
    for (let y = a - 1; y <= b; y++) {
      const row = Math.floor((y - a + 1) / 5), joint = (x + row * 5) % 10 === 0 || (y - a + 1) % 5 === 4
      p.dot(x, y, joint ? '#5d5f78' : (x + row * 5) % 10 < 3 && (y - a + 1) % 5 === 0 ? '#d9dbe4' : x < 20 ? '#b4b7c8' : x > 46 ? '#7f8199' : '#9b9eb3')
    }
    p.dot(x, a - 2, '#e6e8ef'); p.dot(x, a - 1, '#c9cbd6')
  }
  // moss, ferns and small flowers
  for (const [x, y, r] of [[13, 60, 3], [22, 66, 2.6], [51, 61, 3], [43, 67, 2], [33, 57, 1.6]]) p.oval(x, y, r, r * 0.7, ['#a6d873', '#6fb356', '#478a47'])
  for (const [x, y, c] of [[12, 58, '#ff9ec6'], [52, 59, '#ffe37a'], [23, 65, '#ffffff']]) { p.dot(x, y, c); p.dot(x + 1, y, c); p.dot(x, y + 1, c) }
  // lantern
  p.rect(31, 21, 2, 3, '#7a4320'); p.oval(32, 27, 4, 3.6, ['#fff3a8', '#ffc04a', '#e8792f'])
  p.outline()
  const at = [[8, 34], [55, 30], [26, 36], [40, 33]][frame]
  for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) p.dot(at[0] + i, at[1] + j, '#ffffff')
  return p
}
// Ông Bụt: white hair in a topknot, long beard, pale gold robe, a gourd staff; below the waist he is mist.
function spirit(frame) {
  const p = board(64, 80), b = frame
  // staff
  p.line(50, 14, 47, 68, '#a8683c', 2); p.oval(50, 13, 4, 4, ['#ffe9a0', '#e8a33c', '#a8622a']); p.oval(50, 7, 2.6, 3, ['#ffe9a0', '#e8a33c', '#a8622a'])
  // robe
  for (let y = 36; y < 74; y++) {
    const half = 11 + (y - 36) * 0.24
    for (let x = Math.round(32 - half); x <= 32 + half; x++) { const u = (x - 32) / half; p.dot(x, y, u < -0.55 ? '#fff9dc' : u > 0.55 ? '#d9b868' : (x + Math.floor(y / 6)) % 9 === 0 ? '#e6cd86' : '#f6e5a8') }
  }
  p.rect(20, 53, 25, 4, '#d6574c'); p.rect(20, 53, 25, 1, '#f08a5d'); p.rect(30, 53, 4, 11, '#d6574c'); p.rect(30, 53, 1, 11, '#f08a5d')
  // sleeves, the right one raised to the staff, the left one open
  p.oval(17, 45 - b, 7, 6, ['#fff9dc', '#f6e5a8', '#d9b868']); p.oval(12, 48 - b, 5, 5, ['#fff9dc', '#efd890', '#cda855']); p.oval(8, 45 - b, 2.6, 2.4, ['#ffdcc4', '#f5b98d'])
  p.oval(44, 45, 6, 6, ['#fff9dc', '#efd890', '#cda855']); p.oval(48, 43, 2.6, 2.6, ['#ffdcc4', '#f5b98d'])
  // head
  p.oval(32, 24, 11, 11, ['#ffe6d2', '#fbcfa4', '#eab083'])
  p.oval(21, 25, 2, 3, ['#fbcfa4']); p.oval(43, 25, 2, 3, ['#eab083'])
  // hair and topknot
  p.oval(32, 14, 10.5, 5, ['#ffffff', '#f1f3f8', '#c9cfe0']); p.oval(23, 19, 3, 5, ['#ffffff', '#e4e8f2']); p.oval(41, 19, 3, 5, ['#e4e8f2', '#c9cfe0'])
  p.oval(32, 7, 4.6, 4, ['#ffffff', '#f1f3f8', '#c9cfe0']); p.rect(27, 10, 11, 2, '#d6574c')
  // eyebrows, smiling eyes, nose, cheeks
  p.rect(25, 21, 5, 2, '#ffffff'); p.rect(35, 21, 5, 2, '#ffffff'); p.dot(24, 23, '#ffffff'); p.dot(40, 23, '#ffffff')
  for (const x of [25, 35]) { p.dot(x, 26, INK); p.rect(x + 1, 25, 3, 1, INK); p.dot(x + 4, 26, INK) }
  p.rect(31, 27, 3, 2, '#eab083'); p.rect(23, 28, 3, 2, '#ff9d8a'); p.rect(39, 28, 3, 2, '#ff9d8a')
  // moustache and beard
  for (let y = 30; y < 54; y++) {
    const half = y < 34 ? 9 : 9 - (y - 34) * 0.42, sway = y > 44 ? b : 0
    for (let x = Math.round(32 - half); x <= 32 + half; x++) p.dot(x + sway, y, (x * 2 + y) % 9 === 0 ? '#c9cfe0' : x < 28 ? '#ffffff' : x > 37 ? '#dde2ee' : '#f4f6fb')
  }
  p.rect(30, 32, 5, 1 + b, '#c8574c')
  p.outline()
  // mist instead of feet, above the outline
  for (const [x, y, r, a] of [[16, 73, 8, 235], [27, 75, 9, 245], [39, 74, 9, 245], [49, 75, 7, 225], [10, 77, 6, 190], [56, 77, 6, 180], [32, 70, 8, 170]]) p.oval(x + (b ? 1 : 0), y, r, r * 0.55, ['#ffffff', '#e6fbff', '#b8e8f2'], a)
  return p
}
function backdrop() {
  const p = board(320, 160)
  const sky = ['#1c2350', '#25306a', '#32457f', '#456396', '#5f86a8']
  for (let y = 0; y < 112; y++) for (let x = 0; x < 320; x++) { const t = y / 23, i = Math.min(4, Math.floor(t)); p.dot(x, y, t - i > 0.85 && (x + y) % 2 ? sky[Math.min(4, i + 1)] : sky[i]) }
  for (let i = 0; i < 60; i++) p.dot(dice() * 320, dice() * 70, i % 4 ? '#b9cdf5' : '#ffffff')
  p.oval(262, 30, 17, 17, ['#4a5c96']); p.oval(262, 30, 13, 13, ['#fffbe0', '#ffeeb0', '#f5d98a']); p.oval(257, 27, 3, 2, ['#f0d58c']); p.oval(266, 34, 2, 2, ['#f0d58c'])
  // far hills
  for (let x = 0; x < 320; x++) { const h = 82 + Math.sin(x / 31) * 9 + Math.sin(x / 11) * 2; for (let y = h; y < 122; y++) p.dot(x, y, '#2f4f78') }
  for (let x = 0; x < 320; x++) { const h = 97 + Math.sin(x / 23 + 2) * 6; for (let y = h; y < 126; y++) p.dot(x, y, '#28606c') }
  // meadow
  for (let y = 112; y < 160; y++) for (let x = 0; x < 320; x++) { const n = dice(); p.dot(x, y, n > 0.965 ? '#8fd07a' : n < 0.05 ? '#2f7358' : y < 118 ? '#3f8f62' : '#4b9f66') }
  // bamboo on both sides
  for (const [x, t] of [[6, 3], [18, 4], [31, 3], [47, 3], [272, 3], [287, 4], [300, 3], [313, 3]]) {
    const lean = x < 160 ? 1 : -1
    for (let y = 0; y < 132; y++) { const X = x + lean * ((132 - y) / 20) ** 1.5 * 0.5; p.rect(X, y, t, 1, y % 19 === 0 ? '#1f5a4a' : '#5cae62'); p.dot(X, y, y % 19 === 0 ? '#2f7358' : '#9fdc7d') }
    for (let k = 0; k < 7; k++) { const y = 6 + k * 13 + dice() * 6, X = x + lean * ((132 - y) / 20) ** 1.5 * 0.5, d = dice() > 0.5 ? 1 : -1; for (const s of [0.1, 0.55, 1]) for (let i = 1; i < 11; i++) { const fat = i > 2 && i < 8; p.dot(X + d * i, y + i * s, '#8ad672'); if (fat) p.dot(X + d * i, y + 1 + i * s, '#4fa35e'); p.dot(X + d * i, y + (fat ? 2 : 1) + i * s, '#2f7358') } }
  }
  // mist over the grass, stones and flowers
  for (const [x, y, r] of [[70, 121, 34], [150, 117, 44], [235, 122, 36]]) p.oval(x, y, r, 5, ['#cfeef0'], 70)
  for (const [x, y] of [[92, 148], [224, 150], [60, 140], [262, 142]]) { p.oval(x, y + 1, 7, 3, ['#2f7358']); p.oval(x, y - 1, 6, 4, ['#d9dbe4', '#9b9eb3', '#6e708a']) }
  for (let i = 0; i < 26; i++) { const x = dice() * 320, y = 126 + dice() * 32, c = ['#ff9ec6', '#ffe37a', '#ffffff', '#c9a8ff'][i % 4]; if (x > 112 && x < 208 && y < 156) continue; p.rect(x, y, 2, 2, c); p.dot(x, y + 2, '#2f7358') }
  return p
}
const sheet = png.make(448, 184)
;['grass', 'cloud', 'dragon'].forEach((kind, i) => [0, 1, 2, 3].forEach((state) => paste(sheet, egg(kind, state), (i * 4 + state) * 32, 0)))
paste(sheet, hammer(), 384, 0)
paste(sheet, spark(), 416, 0)
for (let i = 0; i < 4; i++) paste(sheet, well(i), i * 64, 32)
for (let i = 0; i < 2; i++) paste(sheet, spirit(i), 256 + i * 64, 32)
// Five clovers in the free corner, two to a row.
;[3, 4, 5, 6, 6].forEach((n, i) => paste(sheet, clover(n, i === 4), 384 + (i % 2) * 32, 32 + (i >> 1) * 32))
paste(sheet, jar(), 416, 96)
png.write(out('wonder.png'), sheet)
const back = png.make(320, 160)
paste(back, backdrop(), 0, 0)
png.write(out('wonder-back.png'), back)
if (process.argv[2]) {
  const view = png.make(1344, 1040, [120, 150, 110, 255])
  png.draw(view, sheet, 0, 0, 448, 184, 0, 0, 3)
  png.draw(view, back, 0, 0, 320, 160, 0, 550, 3)
  png.write(process.argv[2], view)
}
