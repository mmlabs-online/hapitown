// The tailor's outfits, chat faces and action pictures: node tools/suit-art.js
// suits.png 864 x 768, suit-rides.png 144 x 128 and suit-icons.png 336 x 192 follow R.suits, emoji.png 160 x 80 follows R.emoji.
// emote-icons.png 312 x 24, emote-fx.png 192 x 160 and zen.png 288 x 48 follow squarePlay.emotes.
const path = require('path'), png = require('./png.js')
const at = (f) => path.join(__dirname, '../assets/retro', f)
const wardrobe = png.read(at('wardrobe.png')), people = png.read(at('people.png'))
const INK = '#3b2430'
const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
const get = (im, x, y) => (x < 0 || y < 0 || x >= im.w || y >= im.h ? [0, 0, 0, 0] : [...im.data.subarray((y * im.w + x) * 4, (y * im.w + x) * 4 + 4)])
function set(im, x, y, c) {
  x = Math.round(x); y = Math.round(y)
  if (x < 0 || y < 0 || x >= im.w || y >= im.h) return
  im.data.set([...(typeof c === 'string' ? rgb(c) : c.slice(0, 3)), 255], (y * im.w + x) * 4)
}
const rect = (im, x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(im, x + i, y + j, c) }
const disc = (im, x, y, rx, ry, c) => { for (let j = -Math.ceil(ry); j <= ry; j++) for (let i = -Math.ceil(rx); i <= rx; i++) if ((i / (rx + 0.3)) ** 2 + (j / (ry + 0.3)) ** 2 <= 1) set(im, x + i, y + j, c) }
const line = (im, x, y, X, Y, c, w = 1) => { const n = Math.max(Math.abs(X - x), Math.abs(Y - y), 1); for (let i = 0; i <= n; i++) rect(im, Math.round(x + ((X - x) * i) / n), Math.round(y + ((Y - y) * i) / n), w, w, c) }
const stamp = (im, art, inks, x, y, flip) => art.forEach((row, j) => [...row].forEach((ch, i) => inks[ch] && set(im, x + (flip ? row.length - 1 - i : i), y + j, inks[ch])))
const mirror = (im) => { const o = png.make(im.w, im.h); for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) { const c = get(im, x, y); if (c[3]) set(o, im.w - 1 - x, y, c) } return o }
// A dark line round everything drawn so far.
function outline(im, c = INK) {
  const edge = []
  for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) if (!get(im, x, y)[3] && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => get(im, x + i, y + j)[3])) edge.push([x, y])
  for (const [x, y] of edge) set(im, x, y, c)
}

// ink, shade, body, light · trim shade, trim, trim light · trousers ramp · shoes ramp · which wardrobe layer gives the cut
const looks = [
  { cloth: ['#5e1220', '#a81f2e', '#dc3540', '#ff6f62'], trim: ['#b8741a', '#ffc93a', '#fff0a0'], legs: ['#8a7a6a', '#d8c9b0', '#f6ecd6', '#ffffff'], shoe: ['#5e1220', '#c22a38', '#ff6f62', '#ffd95a'], cut: 0, fleck: '#ffd95a', hem: 1 },
  { cloth: ['#0f4a5c', '#1f8f9c', '#38c8c4', '#a2f5e6'], trim: ['#c9576a', '#ff8f8a', '#ffd9c9'], legs: ['#123a6a', '#2465a8', '#3b93d8', '#8fe0ff'], shoe: ['#8a5a4a', '#f0b9a0', '#ffe3d0', '#ffffff'], cut: 2, fleck: '#e8fff8', scale: '#ffd77a', hem: 3 },
  { cloth: ['#7a4310', '#d08a24', '#ffc04a', '#ffe9a0'], trim: ['#3a2a6a', '#6a55b0', '#b9a6f0'], legs: ['#241c4a', '#3d3278', '#5c4ea8', '#9a8ae0'], shoe: ['#5a4a7a', '#c9b9ea', '#efe6ff', '#ffffff'], cut: 0, fleck: '#fff6cf', scale: '#ffd77a', hem: 3 },
  { cloth: ['#14224f', '#28459a', '#3f6bd0', '#8fb4ff'], trim: ['#8fb0d0', '#e6f3ff', '#ffffff'], legs: ['#101a3c', '#1f2f66', '#31478c', '#8fa8e0'], shoe: ['#6f8fb0', '#d3e6f5', '#ffffff', '#ffffff'], cut: 5, fleck: '#dff2ff', hem: 0 },
]
const lum = (c) => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11
const sat = (c) => Math.max(...c.slice(0, 3)) - Math.min(...c.slice(0, 3))
const skin = (c) => c[0] > 200 && c[1] > 150 && c[2] > 90 && c[0] - c[2] > 50 && c[1] < 225 && c[1] - c[2] > 20
const ramp = (r, v) => r[v < 70 ? 0 : v < 125 ? 1 : v < 200 ? 2 : 3]
const isShoe = (c, y) => y >= 28 && sat(c) < 40

function clothes(look, piece, step, dir) {
  const im = png.make(48, 48), bob = Math.abs(step - 1), put = (x, y, c) => set(im, x + 8, y + 16, c)
  const cut = (x, y) => (x < 0 || x > 31 || y < 0 || y > 31 ? [0, 0, 0, 0] : get(wardrobe, (look.cut % 6) * 96 + step * 32 + x, dir * 32 + y))
  const body = (x, y) => (x < 0 || x > 31 || y < 0 || y > 31 ? [0, 0, 0, 0] : get(people, step * 32 + x, dir * 32 + y))
  const waist = 25 + bob
  for (let y = 17; y < 32; y++) for (let x = 0; x < 32; x++) {
    const c = cut(x, y), b = body(x, y)
    const here = c[3] ? c : b[3] ? b : null
    if (!here) continue
    if (piece === 1 && y <= waist && c[3]) {
      if (skin(c)) continue
      const trimmed = look.cut === 0 ? sat(c) > 60 : look.cut === 5 ? sat(c) > 60 : c[0] > c[2] + 20
      let ink = trimmed ? look.trim[lum(c) < 110 ? 0 : lum(c) < 190 ? 1 : 2] : ramp(look.cloth, lum(c) - (look.cut === 2 ? -25 : 20))
      if (lum(c) < 75) ink = look.cloth[0]
      else if (!trimmed && (x * 2 + (y - bob) * 3) % 11 === 0) ink = look.fleck
      put(x, y, ink)
    }
    if (piece === 2 && y >= waist && !(b[3] && isShoe(b, y))) {
      if (skin(here) && y < waist + 2) continue
      const edge = !(cut(x - 1, y)[3] || body(x - 1, y)[3]) || !(cut(x + 1, y)[3] || body(x + 1, y)[3])
      let ink = edge ? look.legs[0] : ramp(look.legs, lum(here) + 30)
      if (!edge && look.scale && (x + (y % 2) * 2) % 4 === 0) ink = look.legs[3]
      if (!edge && look.scale && y === waist + 2) ink = look.scale
      put(x, y, ink)
    }
    if (piece === 3 && b[3] && isShoe(b, y)) put(x, y, y >= 31 ? look.shoe[0] : ramp(look.shoe, lum(b) + 60))
  }
  // Skirts swing out over the knees, one pixel past the legs.
  if (piece === 2 && look.hem === 3) {
    const half = dir === 0 || dir === 3 ? 8 : 6, sway = step - 1
    for (let j = 0; j < 4; j++) for (let i = -half + (j < 1 ? 1 : 0); i <= half - (j < 1 ? 1 : 0); i++) {
      const x = 16 + i + (j > 1 ? sway : 0), y = waist + j
      const end = Math.abs(i) >= half - (j < 1 ? 1 : 0)
      put(x, y, end ? look.legs[0] : j === 3 ? look.scale : (i + j * 2 + 20) % 4 === 0 ? look.legs[3] : (i + 20) % 3 ? look.legs[2] : look.legs[1])
    }
  }
  // A golden or furry line closes the top.
  if (piece === 1) for (let x = 0; x < 32; x++) if (cut(x, waist)[3] && !skin(cut(x, waist)) && cut(x - 1, waist)[3] && cut(x + 1, waist)[3]) put(x, waist, look.trim[1 + (x % 3 === 0)])
  return im
}

// Hats are drawn on the head as it is seen from the front, the left and behind. (24, 17) is the crown of the head.
function hat(set_, dir, bob) {
  const im = png.make(48, 48), y = 17 + bob, side = dir === 1, back = dir === 3
  const cx = side ? 23 : 24
  if (set_ === 0) {
    // A wound silk turban with gold thread and a mai blossom.
    for (const [dy, rx, c] of [[4, 11, '#8f1a28'], [2, 11, '#dc3540'], [0, 10, '#ffc93a'], [-1, 9, '#dc3540'], [-3, 7, '#a81f2e']]) disc(im, cx, y + dy, rx, 2, c)
    for (let i = -8; i <= 8; i += 4) line(im, cx + i, y + 3, cx + i + 2, y - 1, '#ff8a70')
    rect(im, cx - 9, y + 1, 19, 1, '#fff0a0')
    if (!back) { const fx = side ? cx - 7 : cx; for (const [i, j] of [[0, -2], [2, 0], [1, 2], [-1, 2], [-2, 0]]) disc(im, fx + i, y + 1 + j, 1, 1, '#ffd95a'); set(im, fx, y + 1, '#d8522a') }
  } else if (set_ === 1) {
    // Coral branches, pearls and a starfish.
    for (const [i, h] of side ? [[-7, 5], [-3, 8], [2, 6], [6, 4]] : [[-8, 4], [-4, 7], [0, 10], [4, 7], [8, 4]]) {
      line(im, cx + i, y + 2, cx + i, y + 2 - h, '#ff7f7a', 2); set(im, cx + i - 1, y + 4 - h, '#ff7f7a'); set(im, cx + i + 2, y + 5 - h, '#ff7f7a'); set(im, cx + i, y + 2 - h, '#ffd0c0')
    }
    rect(im, cx - (side ? 8 : 9), y + 2, side ? 17 : 19, 2, '#ffd77a')
    for (let i = -8; i <= 8; i += 4) disc(im, cx + i, y + 3, 1, 1, '#ffffff')
    if (!back) { const fx = side ? cx - 6 : cx; stamp(im, ['..s..', 'sssss', '.sss.', '.s.s.'], { s: '#38c8c4' }, fx - 2, y) }
  } else if (set_ === 2) {
    // The jade rabbit's ears and a crescent pin.
    for (const s of side ? [-1, 4] : [-7, 5]) {
      disc(im, cx + s + 1, y - 6, 2, 8, '#ffffff'); disc(im, cx + s + 1, y - 5, 1, 5, back ? '#e6dcf5' : '#ffb9cf')
    }
    rect(im, cx - (side ? 8 : 9), y + 1, side ? 17 : 19, 2, '#5c4ea8'); rect(im, cx - (side ? 8 : 9), y + 1, side ? 17 : 19, 1, '#b9a6f0')
    if (!back) { const fx = side ? cx - 6 : cx; stamp(im, ['.gg..', 'gg...', 'gg..g', '.ggg.'], { g: '#ffd95a' }, fx - 2, y - 1) }
  } else {
    // Ice crystals on a band of fur.
    for (const [i, h] of side ? [[-7, 6], [-3, 9], [2, 7], [6, 4]] : [[-8, 5], [-4, 8], [0, 12], [4, 8], [8, 5]])
      for (let j = 0; j < h; j++) { const w = j < 3 ? 0 : 1; rect(im, cx + i - w, y + 2 - h + j, w * 2 + 1, 1, '#8fd4ff'); set(im, cx + i - w, y + 2 - h + j, '#ffffff') }
    for (let i = side ? -8 : -9; i <= (side ? 8 : 9); i += 2) disc(im, cx + i, y + 3, 1, 1, i % 4 ? '#e6f3ff' : '#ffffff')
    if (!back) { const fx = side ? cx - 6 : cx; rect(im, fx - 1, y + 1, 3, 3, '#3f6bd0'); set(im, fx - 1, y + 1, '#c9e6ff') }
  }
  outline(im)
  return im
}
const blossom = (im, x, y, big) => { for (const [i, j] of [[0, -2], [2, 0], [1, 2], [-1, 2], [-2, 0]]) disc(im, x + i, y + j, big ? 1.2 : 1, 1, big ? '#ffd23f' : '#ffe07a'); set(im, x, y, '#e2602c'); set(im, x, y - 2, '#fff3b0') }
// What hangs behind, seen from the front. From the side it stands clear of the back, on the right.
function behind(set_, dir, sway) {
  const im = png.make(48, 48), bob = Math.abs(sway), side = dir === 1, up = dir === 3
  if (set_ === 0) {
    const arms = side ? [[1, 1]] : [[-1, 1], [1, 1]]
    for (const [s] of arms) {
      const x = side ? 27 : 24
      line(im, x, 40 + bob, x + s * 9, 27 + bob, '#7a4a2a', 2); line(im, x + s * 9, 27 + bob, x + s * 15, 12 + bob + sway * s, '#7a4a2a', 2)
      line(im, x + s * 8, 28 + bob, x + s * 18, 24 + bob, '#7a4a2a'); line(im, x + s * 12, 20 + bob, x + s * 8, 12 + bob, '#7a4a2a')
      for (const [i, j, b] of [[15, 11, 1], [8, 11, 0], [12, 18, 1], [18, 23, 1], [10, 26, 0], [17, 16, 0], [13, 31, 1]]) blossom(im, x + s * i, j + bob, b)
      for (const [i, j] of [[19, 29], [6, 17], [16, 27]]) disc(im, x + s * i, j + bob, 1, 1, '#7cc04a')
    }
    if (up) rect(im, 22, 32 + bob, 4, 10, '#a81f2e')
  } else if (set_ === 1) {
    for (const s of side ? [1] : [-1, 1]) {
      const x = side ? 27 : 24 + s * 2
      // Rays of the fin spread like a fan, the skin between them is lighter towards the rim.
      for (let a = -70; a <= 35; a += 1.5) {
        const t = (a * Math.PI) / 180, reach = 19 - Math.abs(((a + 80) % 21) - 10) * 0.35 + (a < -40 ? 1 : 0)
        for (let r = 3; r < reach; r++) { const X = x + s * Math.cos(t) * r, Y = 31 + bob + Math.sin(t) * r + (sway * r) / 14; set(im, X, Y, r > reach - 3 ? '#e8fff8' : r > reach - 7 ? '#8ff0e2' : '#38c8c4') }
      }
      for (let a = -70; a <= 35; a += 21) { const t = (a * Math.PI) / 180; line(im, x + s * 3 * Math.cos(t), 31 + bob, x + s * Math.cos(t) * 18, 31 + bob + Math.sin(t) * 18 + sway, '#1f8f9c'); set(im, x + s * Math.cos(t) * 18, 31 + bob + Math.sin(t) * 18 + sway, '#ffd77a') }
    }
  } else if (set_ === 2) {
    // Seen from behind it hangs lower, so the head stays free.
    const x = side ? 29 : 24, y = (up ? 36 : 22) + bob, R = up ? 9 : 17
    disc(im, x, y, R, R, '#ffdf85'); disc(im, x - 1, y - 1, R - 2, R - 2, '#fff0b8'); disc(im, x - 2, y - 2, R - 5, R - 5, '#fff9dd')
    for (const [i, j, r] of up ? [[4, -3, 1], [-4, 3, 1], [3, 4, 1]] : [[8, -7, 2], [-9, 6, 3], [10, 5, 2], [-5, -11, 2], [3, 11, 2]]) disc(im, x + i, y + j, r, r, '#f3cd74')
    for (const s of side ? [1] : [-1, 1]) for (let j = 0; j < 14; j++) rect(im, x + s * (11 + Math.round(Math.sin(j / 2.3 + sway) * 2)), 31 + bob + j, 3, 1, j % 5 ? '#8a76d6' : '#d9ccff')
  } else {
    const c = side ? 28 : 24
    for (let j = 0; j < 17; j++) {
      const half = side ? 5 + Math.floor(j / 4) : 10 + Math.floor(j / 3), x = c + (j > 8 ? sway : 0) + (side ? Math.floor(j / 5) : 0)
      rect(im, x - half, 29 + j, half * 2 + 1, 1, j > 13 ? '#ffffff' : '#a9c9ef'); rect(im, x - half + 2, 29 + j, half * 2 - 3, 1, j > 13 ? '#ffffff' : j % 6 === 5 ? '#cfe3fa' : '#dbeafc')
      if (j < 14) for (const i of [-Math.floor(half / 2), Math.floor(half / 2)]) set(im, x + i, 29 + j, '#8fb0dc')
    }
    for (let i = -10; i <= 10; i += 3) if (!side || Math.abs(i) < 7) disc(im, c + i, 29 + bob, 2, 2, i % 2 ? '#ffffff' : '#eaf4ff')
    for (const [i, j] of side ? [[1, 37]] : [[-8, 36], [8, 36], [0, 39]]) for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) set(im, c + i + a, j + b, '#5f92e6')
  }
  outline(im, set_ === 1 ? '#0f4a5c' : set_ === 2 ? '#9a6a1c' : set_ === 3 ? '#4a6a9c' : '#4a2a1a')
  return im
}
// What one hand holds, drawn from the grip of gear-art.js. It is mirrored when the hand is on the other side.
function held(set_, dir, sway) {
  const im = png.make(48, 48), [x, y] = [[34, 40], [15, 41], [33, 41], [14, 40]][dir], flip = dir === 1 || dir === 3 ? -1 : 1, bob = Math.abs(sway)
  const p = (a, b, c) => set(im, x + a * flip, y + b + bob, c)
  const box = (a, b, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p(a + i, b + j, c) }
  if (set_ === 0) {
    // An open silk fan, gold at the rim, with a mai blossom.
    for (let a = -165; a <= -15; a += 2) for (let r = 2; r <= 11; r++) {
      const t = (a * Math.PI) / 180, rib = Math.round((a + 165) / 25) * 25 - 165
      p(Math.round(Math.cos(t) * r), Math.round(Math.sin(t) * r), r > 9 ? '#ffd95a' : r < 4 ? '#7a4a2a' : Math.abs(a - rib) < 4 ? '#a81f2e' : r > 7 ? '#ff6f62' : '#dc3540')
    }
    for (const [i, j] of [[0, -7], [-1, -6], [1, -6], [0, -5]]) p(i, j, '#ffe07a')
    p(0, -6, '#e2602c'); box(-1, 0, 2, 3, '#ffc93a'); box(-1 + (sway > 0), 3, 1, 3, '#dc3540')
  } else if (set_ === 1) {
    // The trident of the sea.
    box(0, -12, 1, 18, '#ffd77a'); box(1, -12, 1, 18, '#c98a1c')
    box(-4, -13, 10, 1, '#ffe9a0'); box(-4, -12, 10, 1, '#d89a2c')
    for (const i of [-4, 5]) { box(i, -18, 1, 5, '#ffd77a'); p(i + (i < 0 ? 1 : -1), -16, '#fff0a0') }
    box(0, -21, 2, 8, '#ffe9a0'); p(0, -22, '#ffffff')
    box(0, -10, 2, 2, '#38c8c4'); p(0, -10, '#e8fff8'); box(0, 1, 2, 2, '#ff8f8a')
  } else if (set_ === 2) {
    // A carp lantern on a bent stick, lit from inside.
    line(im, x, y + 3 + bob, x + 3 * flip, y - 14 + bob, '#8a5a30'); line(im, x + 3 * flip, y - 14 + bob, x + 7 * flip, y - 15 + bob, '#8a5a30')
    const s = sway
    p(7 + s, -14, '#ffe9a0'); p(7 + s, -13, '#ffe9a0')
    const art = ['...rrr.....', 'r.ryyyrr...', 'rrywlwyyrr.', '.rylwlyykyr', 'rrywlwyyrr.', 'r.ryyyrr...', '...rrr.....']
    art.forEach((row, j) => [...row].forEach((ch, i) => ch !== '.' && p(2 + i + s, -12 + j, { r: '#f0602a', y: '#ffc04a', l: '#fff9dd', w: '#ffe98a', k: '#3a2030' }[ch])))
    p(6 + s, -4, '#dc3540'); p(6 + s, -3, '#dc3540'); p(8 + s, -4, '#dc3540')
  } else {
    // A staff of ice with a snowflake for its head.
    box(0, -11, 1, 17, '#e6f3ff'); box(1, -11, 1, 17, '#7fa4d8')
    for (const j of [-7, -2, 3]) box(0, j, 2, 1, '#3f6bd0')
    for (let i = -5; i <= 5; i++) { p(i, -16, '#dff2ff'); p(0, -16 + i, '#dff2ff') }
    for (let i = -3; i <= 3; i++) { p(i, -16 + i, '#8fd4ff'); p(i, -16 - i, '#8fd4ff') }
    for (const [i, j] of [[-4, -1], [-4, 1], [4, -1], [4, 1], [-1, -4], [1, -4]]) p(i, -16 + j, '#8fd4ff')
    box(-1, -17, 3, 3, '#ffffff')
  }
  outline(im, set_ === 3 ? '#31478c' : INK)
  return im
}
// The rides of the sets look right like rides.png: 48 x 32, standing still and two steps, feet on row 30, seat near (19, 13).
const DARK = '#2b1626'
function saddle(im, dy, cloth, trim) {
  rect(im, 13, 14 + dy, 12, 2, '#4a3450'); rect(im, 14, 13 + dy, 9, 1, '#7a5f80')
  rect(im, 14, 16 + dy, 10, 5, cloth); rect(im, 15, 21 + dy, 8, 1, cloth); rect(im, 17, 22 + dy, 4, 1, cloth)
  for (const [x, y] of [[14, 19], [15, 20], [16, 20], [17, 21], [18, 22], [19, 22], [20, 21], [21, 20], [22, 20], [23, 19]]) set(im, x, y + dy, trim)
}
// Two far legs in the shade, two near ones in front of the body. Steps swing them apart and together.
function legs(im, step, near, shade, inks, foot) {
  const xs = shade ? [15, 30] : [11, 26], swing = step === 0 ? [0, 0] : step === 1 ? (shade ? [2, -2] : [-2, 3]) : shade ? [-2, 3] : [2, -2]
  xs.forEach((x, i) => {
    const up = step && swing[i] > 2 ? 1 : 0
    for (let j = 0; j < 7 - up; j++) rect(im, x + Math.round((swing[i] * j) / 6), 23 + j, near, 1, j > 4 - up ? foot : inks)
  })
}
function lion(step) {
  const im = png.make(48, 32), dy = step === 1 ? -1 : 0
  legs(im, step, 4, true, '#8f1a28', '#c98a1c')
  // Flame of a tail.
  for (const [x, y, r, c] of [[6, 14, 3, '#ffc93a'], [4, 11, 2, '#ff8a3a'], [6, 9, 2, '#ffd95a'], [3, 7, 1, '#fff0a0']]) disc(im, x + (step === 2 ? 1 : 0), y + dy, r, r, c)
  disc(im, 14, 19 + dy, 7, 6, '#dc3540'); disc(im, 26, 19 + dy, 7, 6, '#dc3540'); rect(im, 13, 13 + dy, 14, 12, '#dc3540')
  rect(im, 11, 14 + dy, 17, 2, '#ff6f62'); rect(im, 11, 23 + dy, 18, 2, '#a81f2e')
  for (let y = 16; y < 24; y += 2) for (let x = 9 + (y % 4); x < 32; x += 4) { set(im, x, y + dy, '#ffc93a'); set(im, x + 1, y + 1 + dy, '#a81f2e') }
  legs(im, step, 4, false, '#dc3540', '#ffd95a')
  saddle(im, dy, '#1f8f5c', '#ffe07a')
  // Mane, brow of white fur, a horn and a laughing mouth.
  for (const [x, y, r] of [[30, 11, 4], [29, 16, 4], [32, 20, 3], [32, 7, 3]]) disc(im, x, y + dy, r, r, '#ffc93a')
  for (const [x, y] of [[28, 9], [27, 14], [28, 18], [31, 6], [30, 21]]) rect(im, x, y + dy, 2, 1, '#fff0a0')
  disc(im, 37, 12 + dy, 6, 6, '#dc3540'); rect(im, 38, 12 + dy, 7, 4, '#ff6f62'); rect(im, 37, 17 + dy, 7, 2, '#a81f2e')
  rect(im, 39, 16 + dy, 6, 1, '#5e1220'); for (const x of [40, 42, 44]) set(im, x, 16 + dy, '#ffffff')
  rect(im, 36, 8 + dy, 6, 2, '#ffffff'); rect(im, 37, 10 + dy, 3, 3, '#ffffff'); rect(im, 38, 11 + dy, 2, 2, DARK)
  rect(im, 44, 11 + dy, 1, 1, '#ffd95a'); rect(im, 38, 19 + dy, 4, 2, '#ffffff')
  line(im, 35, 5 + dy, 37, 1 + dy, '#ffe07a', 2)
  outline(im, DARK)
  return im
}
function dolphin(step) {
  const im = png.make(48, 32), dy = [0, -2, 1][step]
  // Tail, a back like a bow, a lighter belly.
  for (const [x, y] of [[2, 11], [3, 12], [4, 13], [5, 14]]) rect(im, x, y + dy, 4, 2, '#2465a8')
  rect(im, 1, 17 + dy, 5, 2, '#2465a8'); rect(im, 4, 15 + dy, 5, 3, '#3b93d8')
  for (let x = 7; x < 41; x++) {
    const t = (x - 7) / 33, top = 17 - Math.sin(t * Math.PI) * 5, h = (3 + Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.75) * 8) * (t > 0.78 ? 1 - (t - 0.78) * 2.6 : 1)
    for (let j = 0; j < h; j++) set(im, x, Math.round(top + j) + dy, j < 1 ? '#8fe0ff' : j > h * 0.62 ? '#e8fbff' : j > h * 0.5 ? '#a2e4f5' : '#3b93d8')
  }
  rect(im, 40, 17 + dy, 5, 2, '#3b93d8'); rect(im, 39, 19 + dy, 5, 1, '#e8fbff')
  rect(im, 35, 15 + dy, 2, 3, DARK); set(im, 35, 15 + dy, '#ffffff'); rect(im, 33, 18 + dy, 2, 1, '#ff9fb0')
  for (let j = 0; j < 5; j++) rect(im, 29 - j, 9 + j + dy, 2 + j, 1, '#2465a8')
  for (let j = 0; j < 5; j++) rect(im, 28 - j, 21 + j + dy, 4, 1, '#2465a8')
  saddle(im, dy, '#ff8f8a', '#ffe9a0')
  outline(im, DARK)
  // The wave runs along below.
  for (let x = 1; x < 47; x++) {
    const top = 26 + Math.round(Math.sin((x + step * 5) / 2.6) * 1.4)
    for (let y = top; y < 31; y++) set(im, x, y, y === top ? '#ffffff' : y === top + 1 ? '#a2f5e6' : (x + y * 2 + step * 3) % 9 < 2 ? '#8ff0e2' : '#38c8c4')
  }
  rect(im, 1, 31, 46, 1, '#1f8f9c')
  return im
}
function rabbit(step) {
  const im = png.make(48, 32), dy = [0, -3, -1][step]
  const shade = '#c9bfe0', fur = '#ffffff', soft = '#ece4f7'
  // Off the ground in the first step, landing in the second.
  const feet = (x, y, c) => { rect(im, x, y, 7, 3, c); rect(im, x, y + 2, 7, 1, '#d8cbe8') }
  if (step === 0) { feet(13, 28, soft); feet(28, 28, soft) } else if (step === 1) { feet(4, 25, soft); feet(33, 23, soft) } else { feet(16, 27, soft); feet(31, 28, soft) }
  disc(im, 5, 18 + dy, 3, 3, fur); disc(im, 4, 17 + dy, 1, 1, soft)
  disc(im, 14, 20 + dy, 8, 7, fur); disc(im, 25, 20 + dy, 7, 6, fur); rect(im, 14, 14 + dy, 12, 12, fur)
  rect(im, 10, 25 + dy, 19, 2, shade); disc(im, 13, 22 + dy, 5, 4, soft)
  if (step === 0) { feet(8, 28, fur); feet(25, 28, fur) } else if (step === 1) { feet(6, 26, fur); feet(30, 25, fur) } else { feet(12, 28, fur); feet(27, 28, fur) }
  saddle(im, dy, '#5c4ea8', '#ffd77a')
  // Long ears laid back by the run.
  const lean = step === 1 ? 4 : step === 2 ? 2 : 0
  for (const [o, c, d] of [[3, soft, '#e79ab8'], [0, fur, '#ffb9cf']]) { line(im, 33 + o, 9 + dy, 31 + o - lean, 1 + Math.max(dy, -1) + (lean > 2 ? 2 : 0), c, 3); line(im, 34 + o, 8 + dy, 32 + o - lean, 3 + Math.max(dy, -1) + (lean > 2 ? 2 : 0), d) }
  disc(im, 36, 14 + dy, 6, 5, fur); disc(im, 40, 16 + dy, 3, 3, fur); rect(im, 33, 18 + dy, 7, 1, shade)
  rect(im, 38, 12 + dy, 2, 3, '#a8233c'); set(im, 38, 12 + dy, '#ffffff'); rect(im, 43, 15 + dy, 1, 1, '#ff8fa8'); rect(im, 36, 16 + dy, 2, 1, '#ffc4d4')
  // A crescent on the collar.
  rect(im, 31, 18 + dy, 2, 5, '#ffd77a'); rect(im, 32, 23 + dy, 3, 2, '#ffd95a')
  outline(im, '#3a2a5a')
  return im
}
function sleigh(step) {
  const im = png.make(48, 32), dy = step === 1 ? -1 : 0
  // Golden runners curl up in front.
  rect(im, 5, 28, 34, 1, '#ffd95a'); rect(im, 5, 29, 34, 1, '#c98a1c')
  for (const [x, y] of [[39, 27], [41, 26], [43, 24], [44, 22], [43, 20], [41, 19]]) rect(im, x, y, 2, 2, '#ffd95a')
  for (const x of [11, 21, 31]) rect(im, x, 24, 2, 4, '#c98a1c')
  // A deep blue body, high at the back, a swan's breast in front.
  for (let y = 7; y < 25; y++) {
    const left = y < 12 ? 4 : 5 + Math.floor((y - 12) / 4), right = y < 15 ? 11 : y < 17 ? 27 : 39 - Math.max(0, y - 20)
    rect(im, left, y + dy, right - left, 1, y > 21 ? '#1f2f66' : y > 17 ? '#28459a' : '#3f6bd0')
  }
  for (let y = 10; y < 17; y++) rect(im, 33 + Math.floor((17 - y) / 2), y + dy, 5, 1, '#3f6bd0')
  rect(im, 6, 9 + dy, 3, 12, '#8fb4ff')
  // Fur along the rim, a snowflake on the side, a lantern on the prow.
  for (let x = 3; x < 12; x += 2) disc(im, x, 7 + dy, 1, 1, '#ffffff')
  for (let x = 12; x < 28; x += 2) disc(im, x, 15 + dy, 1, 1, x % 4 ? '#e6f3ff' : '#ffffff')
  for (let i = -3; i <= 3; i++) { set(im, 21 + i, 20 + dy, '#dff2ff'); set(im, 21, 20 + i + dy, '#dff2ff') }
  for (const i of [-2, 2]) for (const j of [-2, 2]) set(im, 21 + i, 20 + j + dy, '#8fd4ff')
  rect(im, 11, 22 + dy, 26, 1, '#ffd95a')
  rect(im, 38, 8 + dy, 4, 5, '#fff3a8'); rect(im, 38, 7 + dy, 4, 1, '#c98a1c'); rect(im, 38, 13 + dy, 4, 1, '#c98a1c')
  outline(im, '#14224f')
  if (step) for (const [x, y] of step === 1 ? [[1, 26], [3, 22], [0, 19]] : [[2, 24], [0, 28], [4, 19]]) { set(im, x, y, '#ffffff'); set(im, x + 1, y, '#bfe6ff') }
  return im
}
const suitRides = png.make(144, 128), RIDES = [lion, dolphin, rabbit, sleigh]
RIDES.forEach((fn, row) => { for (let step = 0; step < 3; step++) png.draw(suitRides, fn(step), 0, 0, 48, 32, step * 48, row * 32) })
png.write(at('suit-rides.png'), suitRides)
RIDES.forEach((fn, row) => {
  const im = fn(0); let [l, t, r, b] = [48, 32, 0, 0]
  for (let y = 0; y < 32; y++) for (let x = 0; x < 48; x++) if (get(im, x, y)[3]) { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y) }
  console.log('suitRides ' + row + ': ' + [l, t, r - l + 1, b - t + 1].join(', '))
})
const suits = png.make(864, 768)
looks.forEach((look, row) => {
  for (let piece = 0; piece < 6; piece++) for (let dir = 0; dir < 4; dir++) for (let step = 0; step < 3; step++) {
    const bob = Math.abs(step - 1), sway = step - 1
    let im
    if (piece === 0) im = dir === 2 ? mirror(hat(row, 1, bob)) : hat(row, dir, bob)
    else if (piece === 4) im = dir === 2 ? mirror(behind(row, 1, -sway)) : behind(row, dir, sway)
    else if (piece === 5) im = held(row, dir, sway)
    else im = clothes(look, piece, step, dir)
    // A mirrored 48 frame turns about 23.5, the body about 24.
    png.draw(suits, im, 0, 0, 48, 48, piece * 144 + step * 48 + (dir === 2 && (piece === 0 || piece === 4) ? 0 : 0), row * 192 + dir * 48)
  }
})
png.write(at('suits.png'), suits)

// Bag pictures: the piece itself, cut out and centred. Small pieces are drawn twice their size.
const icons = png.make(336, 192)
// Tops, trousers and shoes are too flat on the body, so the bag has its own cut of them.
const folded = {
  top: ['.....dd..dd.....', '...ddccttccdd...', '..dccccttccccd..', '.dcclccttcclccd.', 'dccccccttccccccd', 'dcldcccttcccdlcd', 'dcddcfcttcfcddcd', 'ddd.dccttccd.ddd', '....dccttccd....', '....dcfttfcd....', '...dcccttcccd...', '...dclcttclcd...', '..dccccttccccd..', '..dssssttssssd..', '..dddddddddddd..'],
  legs: ['...dddddddddd...', '...dttttttttd...', '...dccccccccd...', '...dclccccccd...', '...dclccccccd...', '..dcclccccccsd..', '..dcclcddcccsd..', '..dclccddcccsd..', '..dclccddcccsd..', '..dclccddcccsd..', '.dcclcd..dccssd.', '.dcclcd..dccssd.', '.dccccd..dccccd.', '.dttttd..dttttd.', '.dddddd..dddddd.'],
  skirt: ['....dddddddd....', '....dttttttd....', '...dccccccccd...', '...dclcclccsd...', '..dcclcccclccd..', '..dclccllcccsd..', '..dccclcclcccd..', '.dcclcccccclcsd.', '.dclccllccllccd.', '.dcclcclcclcccd.', 'dcclcccccccclcsd', 'dclcclcclcclccsd', 'dttttttttttttttd', '.dddddddddddddd.'],
  shoes: ['...ddd....ddd...', '..dlccd..dccld..', '..dlccd..dccld..', '..dcccd..dcccd..', '.dlcccd..dcccld.', 'dlccccd..dccccld', 'dcctccd..dcctccd', 'dssssdd..ddssssd', '.ddddd....ddddd.'],
}
RIDES.forEach((fn, row) => png.draw(icons, fn(0), 0, 0, 48, 32, 288, row * 48 + 8))
for (let row = 0; row < 4; row++) for (let i = 0; i < 6; i++) {
  const sx = i * 144 + 48, sy = row * 192
  let [x0, y0, x1, y1] = [48, 48, 0, 0]
  for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) if (get(suits, sx + x, sy + y)[3]) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y) }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, k = Math.max(w, h) <= 23 ? 2 : 1
  const cell = png.make(48, 48), look = looks[row]
  if (i > 0 && i < 4) {
    const inks = i === 1 ? look.cloth : i === 2 ? look.legs : look.shoe, art = i === 1 ? folded.top : i === 3 ? folded.shoes : look.hem === 3 ? folded.skirt : folded.legs
    const small = png.make(24, 24)
    stamp(small, art, { d: INK, c: inks[2], l: inks[3], s: inks[1], t: i === 2 ? look.scale || look.trim[1] : i === 3 ? look.fleck : look.trim[1], f: look.fleck }, 4, Math.round((24 - art.length) / 2))
    png.draw(icons, small, 0, 0, 24, 24, i * 48, row * 48, 2)
    continue
  }
  png.draw(cell, suits, sx + x0, sy + y0, w, h, Math.round((48 - w * k) / 2), Math.round((48 - h * k) / 2), k)
  png.draw(icons, cell, 0, 0, 48, 48, i * 48, row * 48)
}
png.write(at('suit-icons.png'), icons)

// --- Faces ---
const F = { o: '#5a3218', w: '#ffffff', r: '#e2413a', b: '#4fb4f0', l: '#c9ecff', p: '#ff8fa8', y: '#ffd23f', k: '#2b1d24', t: '#ff6f7c', g: '#7cc04a', v: '#9a5ad0' }
function face(art, skinRamp = ['#e89a1e', '#ffcf3a', '#ffe98a'], extra) {
  const im = png.make(20, 20)
  disc(im, 10, 10, 8, 8, skinRamp[0]); disc(im, 9.5, 9.5, 7, 7, skinRamp[1]); disc(im, 7, 6, 3, 2, skinRamp[2])
  outline(im, F.o)
  stamp(im, art, F, 4, 6)
  extra?.(im)
  return im
}
const eyes = ['..o......o..', '..o......o..', '..o......o..']
const happy = ['..o......o..', '.o.o....o.o.']
const shut = ['............', '.ooo....ooo.', '............']
const grin = ['............', '..oooooooo..', '..owwwwwwo..', '..orrrrrro..', '...oorroo...']
const smile = ['............', '..o......o..', '...o....o...', '....oooo....']
const sad = ['............', '....oooo....', '...o....o...', '..o......o..']
const heartArt = ['.rr.rr.', 'rprrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...']
const tears = (im) => { rect(im, 4, 10, 2, 6, F.b); rect(im, 14, 10, 2, 6, F.b); rect(im, 4, 10, 1, 5, F.l); rect(im, 14, 10, 1, 5, F.l) }
const thumb = ['......ooo...', '.....osso...', '.....osso...', '....osso....', 'oooossooooo.', 'obbosssssso.', 'obbosssssoo.', 'obbosssssso.', 'obbosssssoo.', 'obbossssso..', 'oooooooooo..']
const palm = ['...oo.oo....', '..ossossoo..', '..ossossoso.', '.oossossoso.', 'osossssssso.', 'ossosssssso.', '.osssssssso.', '..osssssso..', '..osssssso..', '...oooooo...']
const S = { o: F.o, s: '#ffcf8a', b: '#3f7fd0', w: '#ffffff', y: F.y, r: F.r, p: F.p }
const plain = (fn) => { const im = png.make(20, 20); fn(im); return im }
const rows = [
  face([...eyes, ...grin]),
  face([...happy, '............', ...grin], undefined, (im) => { rect(im, 2, 9, 2, 4, F.b); rect(im, 16, 9, 2, 4, F.b) }),
  face([...happy, '.pp......pp.', ...smile]),
  face(['............', '............', '............', ...grin], undefined, (im) => { for (const x of [3, 11]) stamp(im, heartArt.map((r) => r.slice(0, 7)), { r: F.r, p: F.p }, x, 4) }),
  face(['..o.....ooo.', '..o.........', '..o.........', '.....oo.....', '.......o....', '.....oo.....', '.......o....', '.....oo.....'], undefined, (im) => stamp(im, heartArt, { r: F.r, p: F.p }, 12, 11)),
  face(['kkkkkkkkkkkk', '.kwkk..kwkk.', '.kkkk..kkkk.', '..kk....kk..', '............', '..o......o..', '...oooooo...']),
  face([...happy, '............', '..oooooooo..', '...oooootto.', '.......ottto', '........ooo.']),
  face(['..o.........', '..o....oooo.', '..o.........', '............', '..oooooooo..', '...otttto...', '....ottto...', '.....oo.....']),
  face(['..ooo.......', '.........oo.', '..o......o..', '..o......o..', '............', '....ooooo...', '...o........'], undefined, (im) => { rect(im, 3, 15, 6, 3, '#ffb74a'); rect(im, 3, 14, 2, 2, '#ffb74a'); rect(im, 3, 18, 6, 1, F.o) }),
  face(['.oo......oo.', '.ww......ww.', '.wo......wo.', '............', 'ppp......ppp', '....oooo....', '....oooo....']),
  face([...happy, '............', ...grin], undefined, (im) => { rect(im, 15, 3, 3, 4, F.b); set(im, 16, 2, F.b); rect(im, 15, 4, 1, 2, F.l) }),
  face([...shut, '............', '.....oo.....', '....o..o....', '.....oo.....'], undefined, (im) => stamp(im, ['bbbb', '..b.', '.b..', 'bbbb'], { b: '#3f6bd0' }, 15, 1)),
  face(['.o........o.', '..o......o..', '..o......o..', ...sad], undefined, (im) => { rect(im, 5, 11, 2, 3, F.b) }),
  face([...shut, ...sad, '............'], undefined, tears),
  face(['.o........o.', '..oo....oo..', '..oo....oo..', ...sad], ['#a81f2e', '#ef5a44', '#ff9a78']),
  face(['.ww......ww.', '.wo......wo.', '.ww......ww.', '............', '....oooo....', '...okkkko...', '...okkkko...', '....oooo....'], ['#6f8fd0', '#ffe07a', '#cfe0ff']),
  face(['.www....www.', '.wok....wok.', '.www....www.', '............', '............', '...oooooo...', '............']),
  face(['.o........o.', '.okk....okk.', '.kwk....kwk.', '.kkk....kkk.', '............', '.....oo.....', '....o..o....']),
  face([...happy, '............', ...smile], undefined, (im) => { rect(im, 5, 0, 10, 1, '#d08a24'); rect(im, 4, 1, 12, 1, '#ffe07a'); rect(im, 5, 2, 10, 1, '#d08a24') }),
  face(['............', '............', '............', ...grin], undefined, (im) => { for (const x of [4, 11]) stamp(im, ['..y..', 'yyyyy', '.yyy.', '.y.y.'], { y: '#fff6b0' }, x, 5) }),
  face([...happy, '............', ...grin], undefined, (im) => { stamp(im, ['....r', '...rr', '..ryr', '.rrrr', 'yyyyy'], { r: '#d84a9a', y: F.y }, 12, 0); set(im, 1, 3, F.b); set(im, 3, 1, F.r); set(im, 18, 14, F.g) }),
  face(['.o........o.', '..o......o..', '.o........o.', '............', '...oooooo...', '....gggg....', '....gggg....', '.....gg.....'], ['#5f8f2a', '#a8d05a', '#d6ee9a']),
  face(['.ww......ww.', '.wo......wo.', '............', '....oooo....', '....okko....', '....oooo....'], undefined, (im) => { disc(im, 10, 3, 6, 3, '#ff8a3a'); disc(im, 10, 2, 4, 2, '#ffd23f'); disc(im, 5, 2, 2, 2, '#ff8a3a'); disc(im, 15, 2, 2, 2, '#ff8a3a') }),
  face(['.oo......oo.', '..ww....ww..', '..o......o..', '............', '.oooooooooo.', '..owowowoo..', '...oooooo...'], ['#5a2f8a', '#a06ae0', '#cfa8ff'], (im) => { for (const x of [3, 15]) { rect(im, x, 0, 2, 4, '#5a2f8a') } }),
  plain((im) => stamp(im, thumb, S, 4, 4)),
  plain((im) => stamp(im, [...thumb].reverse(), S, 4, 5)),
  plain((im) => { stamp(im, palm, S, 7, 7); stamp(im, palm, S, 1, 5, true); for (const [x, y] of [[9, 0], [5, 1], [14, 2]]) rect(im, x, y, 1, 3, '#ffb020') }),
  plain((im) => { for (const f of [0, 1]) stamp(im, ['....oo', '...oso', '...oso', '..osso', '..osso', '..osso', '.oosso', '.ossso', 'osssso', 'osssoo', 'bbbbo.', 'bbbbo.', '.bbo..'], S, f ? 10 : 4, 3, !!f) }),
  plain((im) => { stamp(im, palm, S, 4, 6); for (const [x, y] of [[2, 4], [1, 8], [16, 3], [18, 7]]) rect(im, x, y, 1, 3, '#ffb020') }),
  plain((im) => stamp(im, ['..oooo........', '.ossso........', '.osssso.......', '.oooosso......', '....osso..ooo.', '....ossooossso', '....ossssssssso', '...osssssssssso', '..osssssssssso.', '.osssssssssoo..', '.oooooooooo....'], S, 3, 5)),
  plain((im) => { stamp(im, ['..rrr..rrr..', '.rpprrrrrrr.', 'rpprrrrrrrrr', 'rprrrrrrrrrr', 'rrrrrrrrrrrr', '.rrrrrrrrrr.', '..rrrrrrrr..', '...rrrrrr...', '....rrrr....', '.....rr.....'], S, 4, 5); outline(im, '#7a1a24') }),
  plain((im) => { stamp(im, ['.....r......', '....rr......', '....rrr..r..', '..r.rrrrrr..', '.rr.rryrrrr.', '.rrrryyrrrr.', 'rrrryyyyrrrr', 'rrryywwyyrrr', 'rrryywwwyrrr', '.rryywwwyrr.', '..rryyyyrr..', '...rrrrrr...'], { r: '#ff6a2a', y: '#ffc23f', w: '#fff6c8' }, 4, 4); outline(im, '#8a2a10') }),
]
const emoji = png.make(160, 80)
rows.forEach((im, i) => png.draw(emoji, im, 0, 0, 20, 20, (i % 8) * 20, Math.floor(i / 8) * 20))
png.write(at('emoji.png'), emoji)

// --- Actions ---
const note = (im, x, y, c, two) => { const n = png.make(im.w, im.h); disc(n, x, y, 2, 1.4, c); rect(n, x + 2, y - 8, 1, 8, c); if (two) { disc(n, x + 7, y - 1, 2, 1.4, c); rect(n, x + 9, y - 9, 1, 8, c); rect(n, x + 2, y - 9, 8, 2, c) } else { rect(n, x + 3, y - 8, 2, 2, c); set(n, x + 5, y - 6, c) } outline(n); png.draw(im, n, 0, 0, im.w, im.h, 0, 0) }
const lotus = (im, x, y, k, light = 0) => {
  const petal = (dx, dy, rx, ry, c) => { disc(im, x + dx * k, y + dy * k, rx * k + 1, ry * k + 1, '#8a2a5a'); disc(im, x + dx * k, y + dy * k, rx * k, ry * k, c); disc(im, x + dx * k, y + (dy - 1) * k, rx * k * 0.5, ry * k * 0.5, light ? '#ffffff' : '#ffe3ee') }
  for (const s of [-1, 1]) { petal(s * 8, 1, 3, 2, '#ff9cc0'); petal(s * 5, -1, 2.4, 3, '#ff86b2') }
  petal(0, -1, 2.6, 3.6, '#ffa9ca')
  for (const s of [-1, 1]) petal(s * 3, 1.5, 2.6, 2.4, '#ff74a6')
}
const copy = (i) => (im) => png.draw(im, rows[i], 0, 0, 20, 20, 2, 2)
const acts = [
  (im) => { png.draw(im, rows[0], 0, 0, 20, 20, 0, 0); const h = png.make(24, 24); stamp(h, palm, S, 12, 13); png.draw(im, h, 0, 0, 24, 24, 0, 0) },
  (im) => { note(im, 6, 18, '#ff7bac', true); note(im, 4, 9, '#6fd0ff'); },
  (im) => { line(im, 5, 19, 12, 12, '#6a5a80', 3); disc(im, 14, 9, 4, 4, '#c9d3e6'); line(im, 11, 9, 16, 6, '#8a94ac'); line(im, 12, 12, 17, 9, '#8a94ac'); outline(im); note(im, 17, 21, '#ffd23f') },
  copy(1), copy(13), copy(11), (im) => lotus(im, 12, 14, 1), copy(28), copy(26), copy(30), copy(14),
  (im) => { stamp(im, ['y....y....y', 'yy..yyy..yy', 'yyyyylyyyyy', 'yylyylyylyy', 'yyyyyyyyyyy', 'rryrrbrryrr', 'ddddddddddd'], { y: F.y, l: '#fff6b0', r: F.r, b: F.b, d: '#c98a1c' }, 6, 11); outline(im); for (const [x, y, n] of [[5, 5, 2], [18, 6, 2], [12, 3, 3]]) { rect(im, x - n, y, n * 2 + 1, 1, '#fff6c8'); rect(im, x, y - n, 1, n * 2 + 1, '#fff6c8') } },
  // A pink phone with a flash.
  (im) => { rect(im, 6, 5, 11, 16, '#ff7bac'); rect(im, 6, 5, 11, 2, '#ffc2dc'); rect(im, 15, 7, 2, 14, '#d84a86'); disc(im, 10, 11, 2, 2, INK); rect(im, 9, 10, 1, 1, '#bfe6f2'); outline(im); stamp(im, heartArt, { r: '#ffffff', p: '#ffffff' }, 8, 14); stamp(im, ['..y..', '..y..', 'yywyy', '..y..', '..y..'], { y: F.y, w: '#ffffff' }, 17, 1) },
]
const buttons = png.make(312, 24)
acts.forEach((fn, i) => { const im = png.make(24, 24); fn(im); png.draw(buttons, im, 0, 0, 24, 24, i * 24, 0) })
png.write(at('emote-icons.png'), buttons)
const fx = png.make(192, 160)
for (let f = 0; f < 6; f++) {
  const cell = (row, fn) => { const im = png.make(32, 32); fn(im); png.draw(fx, im, 0, 0, 32, 32, f * 32, row * 32) }
  // Each thing rises through the cell and starts again below, half a turn apart.
  const rise = (n, from, to) => from + (((f / 6 + n) % 1) * (to - from))
  cell(0, (im) => { note(im, 6 + (f % 2), Math.round(rise(0, 30, 12)), '#ff7bac', true); note(im, 20 - (f % 2), Math.round(rise(0.5, 30, 12)), '#6fd0ff') })
  cell(1, (im) => { for (const [n, x, c] of [[0, 3, '#ffd23f'], [0.5, 17, '#fff6c8']]) { const t = png.make(32, 32), y = Math.round(rise(n, 22, 3)); stamp(t, ['h.h..a.', 'h.h.a.a', 'hhh.aaa', 'h.h.a.a', 'h.h.a.a'], { h: c, a: c }, x, y); outline(t); png.draw(im, t, 0, 0, 32, 32, 0, 0) } })
  cell(2, (im) => { for (const s of [-1, 1]) for (const n of [0, 0.33, 0.66]) { const p = (f / 6 + n) % 1, x = 16 + s * (4 + p * 10), y = 12 - Math.sin(p * Math.PI) * 6 + p * 14; disc(im, x, y, 1.4, 2, '#2f86c8'); disc(im, x, y, 0.7, 1.2, '#c9ecff') } })
  cell(3, (im) => { [[0, 7], [0.33, 5], [0.66, 4]].forEach(([n, w]) => { const p = (f / 6 + n) % 1, t = png.make(32, 32), x = Math.round(18 - p * 13), y = Math.round(24 - p * 20), z = 3 + Math.round(p * 4); rect(t, x, y, z, 1, '#deedff'); rect(t, x, y + z, z, 1, '#deedff'); line(t, x + z - 1, y, x, y + z, '#deedff'); outline(t, '#263464'); png.draw(im, t, 0, 0, 32, 32, 0, 0) }) })
  cell(4, (im) => { for (const [n, x] of [[0, 4], [0.5, 17], [0.75, 10]]) { const t = png.make(32, 32); stamp(t, heartArt, { r: '#ff5a78', p: '#ffd0dc' }, x + (f % 2), Math.round(rise(n, 25, 2))); outline(t, '#7a1a34'); png.draw(im, t, 0, 0, 32, 32, 0, 0) } })
}
png.write(at('emote-fx.png'), fx)
const zen = png.make(288, 48)
for (let f = 0; f < 6; f++) {
  const im = png.make(48, 48), beat = [0, 1, 2, 3, 2, 1][f]
  for (let i = 0; i < 9; i++) { const p = (f / 6 + i * 0.37) % 1, x = 24 + Math.cos(i * 2.4) * (13 + (i % 3) * 4); rect(im, x, 38 - p * 30, 1, 3, i % 2 ? '#ffe98a' : '#fff6c8') }
  for (let a = 0; a < 360; a += 4) set(im, 24 + Math.cos((a * Math.PI) / 180) * (18 + beat), 41 + Math.sin((a * Math.PI) / 180) * 4, a % 8 ? '#ffd95a' : '#fff3b0')
  lotus(im, 24, 38, 1.5, beat > 1)
  png.draw(zen, im, 0, 0, 48, 48, f * 48, 0)
}
png.write(at('zen.png'), zen)
