// Draws the event pets and writes them behind the first thirty animals of pets.png.
// node tools/pet-art.js
// Every pet is drawn from the front, the side and the back in three steps; the right side is the left one mirrored.
const path = require('path'), png = require('./png'), R = require('../rules')
const file = path.join(__dirname, '../assets/retro/pets.png'), KEEP = 30
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t))
const lighter = (c, t = 0.3) => mix(c, [255, 250, 230], t), darker = (c, t = 0.28) => mix(c, [50, 20, 50], t)
const INK = '#33202e'

// A 32 × 32 board. Shapes are lit from above on the left; the outline is added at the end.
function board() {
  const cells = Array.from({ length: 1024 }, () => null)
  const set = (x, y, c, a) => {
    x = Math.round(x)
    y = Math.round(y)
    if (x >= 1 && x < 31 && y >= 1 && y < 31) cells[y * 32 + x] = a ? { c, a } : { c }
  }
  const p = {
    cells,
    dot: (x, y, hex) => set(x, y, rgb(hex)),
    dots: (hex, ...list) => list.forEach(([x, y]) => set(x, y, rgb(hex))),
    rect(x, y, w, h, hex, flat) {
      const c = rgb(hex)
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, flat || i < w - 1 || w < 3 ? c : darker(c, 0.18))
    },
    oval(cx, cy, rx, ry, hex, flat) {
      const c = rgb(hex)
      for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
        for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
          const u = (x - cx) / (rx + 0.25), v = (y - cy) / (ry + 0.25)
          if (u * u + v * v > 1) continue
          set(x, y, flat ? c : u * 0.5 + v > 0.62 ? darker(c, 0.22) : u * 0.7 + v < -0.72 ? lighter(c) : c)
        }
    },
    line(x, y, X, Y, hex, thick = 1) {
      const n = Math.max(Math.abs(X - x), Math.abs(Y - y), 1)
      for (let i = 0; i <= n; i++) for (let k = 0; k < thick; k++) set(x + ((X - x) * i) / n + k, y + ((Y - y) * i) / n, rgb(hex))
    },
    outline() {
      const dark = rgb(INK), found = []
      for (let y = 0; y < 32; y++)
        for (let x = 0; x < 32; x++) {
          if (cells[y * 32 + x]) continue
          const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([i, j]) => x + i >= 0 && x + i < 32 && y + j >= 0 && y + j < 32 && cells[(y + j) * 32 + x + i]).find(Boolean)
          if (near) found.push([y * 32 + x, mix(near.c, dark, 0.78)])
        }
      for (const [i, c] of found) cells[i] = { c }
    },
  }
  return p
}
const eye = (p, x, y, c = INK) => {
  p.rect(x, y, 2, 3, c, true)
  p.dot(x, y, '#ffffff')
}
// step: 0 and 2 lift one side, 1 stands. Returns how high each foot is.
const lift = (step) => [step === 0 ? 2 : 0, step === 2 ? 2 : 0]

// Animals on four legs. o: coat, belly, muzzle, and small drawings for ears, tail, face and back.
function beast(p, view, step, o) {
  const [a, b] = lift(step), bob = step === 1 ? 0 : 1, leg = o.leg || o.coat, dark = '#' + darker(rgb(leg), 0.2).map((v) => v.toString(16).padStart(2, '0')).join('')
  if (view === 'side') {
    o.tail?.(p, 'side', bob)
    p.rect(15 + a, 25, 3, 5, dark, true)
    p.rect(24 - b, 25, 3, 5, dark, true)
    p.oval(20, 21 + bob, 7.4, 4.8, o.coat)
    if (o.belly) p.oval(19, 24 + bob, 5, 1.8, o.belly, true)
    p.rect(13 + b, 25 + bob, 3, 5 - bob, leg)
    p.rect(22 - a, 25 + bob, 3, 5 - bob, leg)
    if (o.hoof) for (const x of [13 + b, 22 - a, 15 + a, 24 - b]) p.rect(x, 29, 3, 1, o.hoof, true)
    o.back?.(p, 'side', bob)
    if (o.scarf) p.rect(11, 19 + bob, 7, 2, o.scarf, true)
    o.ears?.(p, 'side', bob, false)
    p.oval(11, 13 + bob, 7, 6.4, o.coat)
    if (o.muzzle) p.oval(6.5, 16 + bob, o.long ? 4 : 3, 2.6, o.muzzle)
    eye(p, 8, 11 + bob)
    p.rect(o.long ? 3 : 4, 14 + bob, 2, 2, o.nose || INK, true)
    o.face?.(p, 'side', bob)
    o.ears?.(p, 'side', bob, true)
    if (o.bell) p.dots('#ffd447', [10, 21 + bob], [11, 21 + bob], [10, 22 + bob], [11, 22 + bob])
    return
  }
  const back = view === 'back'
  if (!back) o.tail?.(p, 'front', bob)
  p.oval(15.5, 22 + bob, 6.4, 5.4, o.coat)
  if (o.belly && !back) p.oval(15.5, 23.5 + bob, 3.8, 3.4, o.belly, true)
  p.rect(10, 26 - a + bob, 4, 4 - bob, leg)
  p.rect(18, 26 - b + bob, 4, 4 - bob, leg)
  if (o.hoof) { p.rect(10, 29 - a, 4, 1, o.hoof, true); p.rect(18, 29 - b, 4, 1, o.hoof, true) }
  if (back) { o.back?.(p, 'back', bob); o.tail?.(p, 'back', bob) }
  if (o.scarf) p.rect(10, 19 + bob, 12, 2, o.scarf, true)
  o.ears?.(p, view, bob, false)
  p.oval(15.5, 12 + bob, 8.4, 7, o.coat)
  if (!back) {
    if (o.muzzle) p.oval(15.5, (o.long ? 16.5 : 16) + bob, o.long ? 4.4 : 4, o.long ? 3.2 : 2.6, o.muzzle)
    eye(p, 10, 11 + bob)
    eye(p, 20, 11 + bob)
    p.rect(15, 14 + bob, 2, 2, o.nose || INK, true)
    p.dots('#ff9aa2', [9, 15 + bob], [22, 15 + bob])
  }
  o.face?.(p, view, bob)
  o.ears?.(p, view, bob, true)
  if (o.bell && !back) p.rect(15, 20 + bob, 2, 2, '#ffd447', true)
}
// Ears and horns on both sides of a head from the front; one near ear from the side.
const pointed = (coat, inner) => (p, view, bob, over) => {
  if (over) return
  const one = (x, d) => { for (let i = 0; i < 6; i++) p.rect(x + (d > 0 ? 0 : i), 2 + i + bob, 6 - Math.abs(5 - i) + 0, 1, coat, true) }
  if (view === 'side') { for (let i = 0; i < 6; i++) { p.rect(9 - Math.floor(i / 2), 2 + i + bob, 1 + i, 1, coat, true); p.rect(15 - Math.floor(i / 2), 3 + i + bob, 1 + i, 1, coat, true) } return }
  for (let i = 0; i < 6; i++) { p.rect(8, 2 + i + bob, 1 + i, 1, coat, true); p.rect(23 - i, 2 + i + bob, 1 + i, 1, coat, true) }
  if (view === 'front') p.dots(inner, [9, 5 + bob], [9, 6 + bob], [10, 6 + bob], [22, 5 + bob], [22, 6 + bob], [21, 6 + bob])
}
const round = (coat, inner, r = 3) => (p, view, bob, over) => {
  if (over) return
  if (view === 'side') { p.oval(14, 6 + bob, r, r, coat); if (inner) p.oval(14, 6.4 + bob, r - 1.4, r - 1.4, inner, true); return }
  for (const x of [8, 23]) { p.oval(x, 6 + bob, r, r, coat); if (inner && view === 'front') p.oval(x, 6.4 + bob, r - 1.4, r - 1.4, inner, true) }
}
const curl = (hex) => (p, view, bob) => {
  if (view === 'side') p.dots(hex, [27, 19 + bob], [28, 18 + bob], [29, 17 + bob], [28, 16 + bob], [27, 17 + bob])
  if (view === 'back') p.dots(hex, [15, 22 + bob], [16, 22 + bob], [17, 21 + bob], [16, 20 + bob], [15, 21 + bob])
}
const bushy = (hex, tip) => (p, view, bob) => {
  if (view === 'side') { p.oval(27, 17 + bob, 2.6, 3.4, hex); if (tip) p.oval(27.5, 14.5 + bob, 1.4, 1.2, tip, true) }
  if (view === 'back') { p.oval(15.5, 22 + bob, 2.6, 3.2, hex); if (tip) p.oval(15.5, 19.6 + bob, 1.6, 1.2, tip, true) }
}
const thin = (hex, tuft) => (p, view, bob) => {
  if (view === 'side') { p.line(27, 20 + bob, 29, 15 + bob, hex); if (tuft) p.oval(29, 14 + bob, 1.2, 1.4, tuft, true) }
  if (view === 'back') { p.line(16, 20 + bob, 18, 25 + bob, hex); if (tuft) p.oval(18, 26 + bob, 1.2, 1.4, tuft, true) }
}
const TET = { scarf: '#e0342f', bell: true }

// Small people and things on two feet.
function walker(p, view, step, o) {
  const [a, b] = lift(step), bob = step === 1 ? 0 : 1, side = view === 'side'
  if (side) {
    p.rect(12 + a, 26, 4, 4, o.feet, true)
    p.rect(16 - b, 26 + (a ? 0 : bob), 4, 4 - (a ? 0 : bob), o.feet, true)
  } else {
    p.rect(11, 27 - a, 4, 3, o.feet, true)
    p.rect(17, 27 - b, 4, 3, o.feet, true)
  }
  o.draw(p, view, bob, step)
}
// Birds: body, head on top, two thin legs.
function bird(p, view, step, o) {
  const [a, b] = lift(step), bob = step === 1 ? 0 : 1, feet = o.feet || '#f09a2c'
  if (view === 'side') {
    p.rect(16 + a, 26, 1, 4, feet, true); p.rect(20 - b, 26, 1, 4, feet, true)
    p.rect(14 + a, 29, 3, 1, feet, true); p.rect(18 - b, 29, 3, 1, feet, true)
    o.tail?.(p, 'side', bob)
    p.oval(18, 21 + bob, 7, 5.4, o.coat)
    if (o.belly) p.oval(14.5, 22.5 + bob, 3.6, 3.4, o.belly, true)
    p.oval(20, 20.5 + bob, 4.4, 3, o.wing)
    p.oval(11.5, 12 + bob, 5.4, 5.6, o.head || o.coat)
    p.rect(9, 10 + bob, 2, 3, INK, true); p.dot(9, 10 + bob, '#ffffff')
    o.beak(p, 'side', bob)
    o.crest?.(p, 'side', bob)
    return
  }
  const back = view === 'back'
  p.rect(12, 27 - a, 1, 3, feet, true); p.rect(19, 27 - b, 1, 3, feet, true)
  p.rect(11, 29 - a, 3, 1, feet, true); p.rect(18, 29 - b, 3, 1, feet, true)
  if (!back) o.tail?.(p, 'front', bob)
  p.oval(15.5, 20.5 + bob, 7.4, 6.4, o.coat)
  if (o.belly && !back) p.oval(15.5, 22 + bob, 4.6, 4.4, o.belly, true)
  p.oval(8.6, 20.5 + bob, 1.8, 4, o.wing); p.oval(22.4, 20.5 + bob, 1.8, 4, o.wing)
  if (back) o.tail?.(p, 'back', bob)
  p.oval(15.5, 11 + bob, 6.4, 5.8, o.head || o.coat)
  if (!back) { eye(p, 11, 9 + bob); eye(p, 19, 9 + bob); o.beak(p, 'front', bob) }
  o.crest?.(p, view, bob)
}

const art = {
  // Christmas
  santaPal: (p, v, s) => walker(p, v, s, { feet: '#3b2b33', draw(p, view, bob) {
    const side = view === 'side', back = view === 'back', cx = side ? 16 : 15.5
    p.oval(cx, 23 + bob, side ? 6 : 7.4, 5, '#d8342f')
    p.rect(side ? 10 : 8, 23 + bob, side ? 12 : 16, 2, '#3b2b33', true)
    if (!back) p.rect(side ? 11 : 15, 23 + bob, 2, 2, '#ffd447', true)
    if (!side) { p.oval(7.5, 21 + bob, 2, 3, '#d8342f'); p.oval(23.5, 21 + bob, 2, 3, '#d8342f'); p.dots('#fff6ea', [7, 24 + bob], [8, 24 + bob], [23, 24 + bob], [24, 24 + bob]) }
    p.oval(cx, 13 + bob, 7, 6, back ? '#fff6ea' : '#ffcfa4')
    if (side) { p.oval(12, 17 + bob, 5.6, 4, '#fff6ea'); p.oval(18.5, 13 + bob, 4, 4.4, '#fff6ea'); eye(p, 11, 11 + bob); p.rect(8, 13 + bob, 2, 2, '#f08a72', true) }
    if (view === 'front') { p.oval(15.5, 17.5 + bob, 6.6, 4, '#fff6ea'); eye(p, 11, 11 + bob); eye(p, 19, 11 + bob); p.rect(15, 14 + bob, 2, 2, '#f08a72', true); p.rect(12, 15 + bob, 8, 1, '#ffffff', true) }
    p.oval(cx, 7 + bob, 6.6, 3.6, '#d8342f')
    p.oval(cx + 3, 4 + bob, 3.4, 2, '#d8342f')
    p.rect(cx - 7, 8 + bob, 15, 2, '#fff6ea', true)
    p.oval(cx + 7, 5.5 + bob, 1.6, 1.6, '#ffffff', true)
  } }),
  snowPal: (p, v, s) => {
    const bob = s === 1 ? 0 : 1, sway = v === 'side' ? 0 : s - 1, side = v === 'side'
    p.oval(15.5, 24, 8, 6, '#eef6ff')
    if (!side) { p.line(8, 19 + bob, 3, 15 + bob, '#8a5a3a'); p.line(23, 19 + bob, 28, 15 + bob, '#8a5a3a'); p.dots('#8a5a3a', [3, 17 + bob], [28, 17 + bob]) } else p.line(17, 21, 21, 17 + bob, '#8a5a3a')
    p.oval(15.5 + sway, 12.5 + bob, 6.4, 6, '#eef6ff')
    p.rect(10 + sway, 17 + bob, 12, 2, '#d8342f', true)
    p.rect(side ? 19 : 19 + sway, 19 + bob, 3, 4, '#d8342f', true)
    if (v === 'front') { eye(p, 11 + sway, 10 + bob); eye(p, 19 + sway, 10 + bob); p.rect(15 + sway, 13 + bob, 2, 2, '#ff8a2c', true); p.dots('#ff9aa2', [10 + sway, 14 + bob], [21 + sway, 14 + bob]); p.rect(15, 22, 2, 2, '#3b2b33', true); p.rect(15, 26, 2, 2, '#3b2b33', true) }
    if (side) { eye(p, 11, 10 + bob); p.rect(6, 13 + bob, 4, 1, '#ff8a2c', true); p.rect(8, 14 + bob, 2, 1, '#ff8a2c', true); p.dot(9, 23, '#3b2b33'); p.dot(9, 26, '#3b2b33') }
    p.rect(10 + sway, 7 + bob, 12, 1, '#3b3444', true); p.rect(12 + sway, 2 + bob, 8, 5, '#3b3444'); p.rect(12 + sway, 5 + bob, 8, 1, '#4fae5b', true)
  },
  reindeer: (p, v, s) => beast(p, v, s, { coat: '#a8703f', belly: '#e8c795', muzzle: '#e8c795', nose: '#f0342f', hoof: '#4a3030', scarf: '#3f9a54', bell: true, long: true, tail: bushy('#e8c795'),
    ears(p, view, bob, over) {
      const h = '#7a4a2a'
      if (over) return
      if (view === 'side') { p.line(13, 6 + bob, 15, 1 + bob, h); p.line(14, 4 + bob, 18, 3 + bob, h); p.line(10, 6 + bob, 9, 2 + bob, h); p.oval(17, 9 + bob, 2.4, 1.6, '#a8703f'); return }
      for (const [x, d] of [[11, -1], [20, 1]]) { p.line(x, 6 + bob, x + d * 3, 1 + bob, h); p.line(x + d, 4 + bob, x + d * 5, 3 + bob, h); p.line(x + d * 2, 2 + bob, x + d, 1 + bob, h) }
      p.oval(6, 9 + bob, 2.6, 1.6, '#a8703f'); p.oval(25, 9 + bob, 2.6, 1.6, '#a8703f')
    } }),
  gingerPal: (p, v, s) => walker(p, v, s, { feet: '#b8713a', draw(p, view, bob, step) {
    const side = view === 'side', c = '#c9803f', ice = '#fff6ea'
    p.oval(15.5, 22 + bob, side ? 4.6 : 6, 5, c)
    if (!side) { p.oval(7.5, 19 + bob + (step === 0 ? -1 : 0), 3, 2.2, c); p.oval(23.5, 19 + bob + (step === 2 ? -1 : 0), 3, 2.2, c); p.dots(ice, [6, 18 + bob], [6, 20 + bob], [25, 18 + bob], [25, 20 + bob]) } else p.oval(16, 21 + bob, 1.8, 3, '#b8713a')
    p.oval(15.5, 10.5 + bob, side ? 7 : 7.8, 7, c)
    p.dots(ice, ...[[11, 5], [13, 4], [15, 4], [17, 4], [19, 5]].map(([x, y]) => [x, y + bob]))
    if (view === 'front') { eye(p, 11, 9 + bob); eye(p, 19, 9 + bob); p.dots(ice, [12, 14 + bob], [13, 15 + bob], [14, 15 + bob], [15, 15 + bob], [16, 15 + bob], [17, 15 + bob], [18, 15 + bob], [19, 14 + bob]); p.rect(15, 20 + bob, 2, 2, '#e0342f', true); p.rect(15, 23 + bob, 2, 2, '#4fae5b', true); p.dots('#ff9aa2', [10, 13 + bob], [21, 13 + bob]) }
    if (side) { eye(p, 10, 9 + bob); p.dots(ice, [9, 14 + bob], [10, 15 + bob], [11, 15 + bob], [12, 15 + bob]); p.dot(12, 20 + bob, '#e0342f'); p.dot(12, 23 + bob, '#4fae5b') }
    p.dots(ice, ...(side ? [[13, 28], [17, 28]] : [[12, 27], [13, 27], [18, 27], [19, 27]]))
    p.rect(side ? 12 : 11, 17 + bob, side ? 7 : 10, 1, '#e0342f', true)
  } }),
  penguinPal: (p, v, s) => bird(p, v, s, { coat: '#3d4a66', belly: '#ffffff', wing: '#2f3a54', feet: '#f7a531',
    beak(p, view, bob) { if (view === 'side') { p.oval(9.5, 13.5 + bob, 3, 3, '#ffffff', true); p.rect(9, 10 + bob, 2, 3, INK, true); p.rect(5, 12 + bob, 3, 2, '#f7a531', true) } else { p.oval(12, 12 + bob, 2.8, 3, '#ffffff', true); p.oval(19, 12 + bob, 2.8, 3, '#ffffff', true); eye(p, 11, 10 + bob); eye(p, 19, 10 + bob); p.rect(14, 13 + bob, 4, 2, '#f7a531', true) } },
    crest(p, view, bob) { const cx = view === 'side' ? 11.5 : 15.5; p.oval(cx, 6 + bob, 5.4, 3, '#d8342f'); p.rect(cx - 5.5, 7 + bob, 12, 2, '#fff6ea', true); p.oval(cx, 3 + bob, 1.6, 1.4, '#ffffff', true); p.rect(cx - 5, 16 + bob, 11, 2, '#d8342f', true) } }),
  // The twelve animals of the Vietnamese zodiac, each with a red scarf and a bell
  zodRat: (p, v, s) => beast(p, v, s, { ...TET, coat: '#a9a3b5', belly: '#eee6ee', muzzle: '#eee6ee', nose: '#f08aa0', leg: '#e9a6b0', ears: round('#a9a3b5', '#f4b6c2', 4), tail: thin('#f0a6b4'),
    face(p, view, bob) { if (view === 'front') p.dots('#6a6272', [8, 17 + bob], [9, 16 + bob], [22, 16 + bob], [23, 17 + bob]) } }),
  zodOx: (p, v, s) => beast(p, v, s, { ...TET, coat: '#5d5a6e', belly: '#7d788e', muzzle: '#c9aeb4', nose: '#8a5a68', hoof: '#2e2834', long: true, tail: thin('#5d5a6e', '#35303f'),
    ears(p, view, bob, over) {
      const h = '#f0dfb8'
      if (over) return
      if (view === 'side') { p.line(13, 6 + bob, 18, 4 + bob, h, 2); p.line(18, 4 + bob, 20, 1 + bob, h, 2); p.oval(17, 10 + bob, 2.6, 1.6, '#5d5a6e'); return }
      p.line(9, 6 + bob, 4, 5 + bob, h, 2); p.line(4, 5 + bob, 3, 1 + bob, h, 2); p.line(21, 6 + bob, 26, 5 + bob, h, 2); p.line(26, 5 + bob, 27, 1 + bob, h, 2)
      p.oval(5.5, 10 + bob, 2.6, 1.6, '#5d5a6e'); p.oval(25.5, 10 + bob, 2.6, 1.6, '#5d5a6e')
    },
    face(p, view, bob) { if (view === 'front') p.dots('#ffd447', [14, 17 + bob], [14, 18 + bob], [15, 19 + bob], [16, 19 + bob], [17, 18 + bob], [17, 17 + bob]) } }),
  zodTiger: (p, v, s) => beast(p, v, s, { ...TET, coat: '#f59a35', belly: '#fff3dc', muzzle: '#fff3dc', nose: '#d8606a', ears: round('#f59a35', '#fff3dc'), tail: thin('#f59a35', INK),
    face(p, view, bob) {
      const k = '#4a2a2a'
      if (view === 'side') return p.dots(k, [10, 7 + bob], [10, 8 + bob], [13, 7 + bob], [13, 8 + bob], [13, 9 + bob], [16, 11 + bob], [17, 11 + bob], [16, 14 + bob], [17, 14 + bob], [19, 17 + bob], [19, 18 + bob], [22, 17 + bob], [22, 18 + bob], [22, 19 + bob], [25, 18 + bob], [25, 19 + bob])
      p.rect(15, 5 + bob, 2, 4, k, true); p.rect(13, 7 + bob, 6, 1, k, true)
      p.dots(k, [7, 12 + bob], [8, 12 + bob], [7, 15 + bob], [8, 15 + bob], [23, 12 + bob], [24, 12 + bob], [23, 15 + bob], [24, 15 + bob])
      if (view === 'back') { p.rect(12, 11 + bob, 8, 1, k, true); p.rect(13, 14 + bob, 6, 1, k, true); p.rect(11, 23 + bob, 3, 1, k, true); p.rect(18, 23 + bob, 3, 1, k, true) }
    } }),
  zodCat: (p, v, s) => beast(p, v, s, { ...TET, coat: '#fff4e2', belly: '#ffffff', muzzle: '#ffffff', nose: '#f08aa0', ears: pointed('#f0a04a', '#f4b6c2'), tail: bushy('#4a3f4c', '#fff4e2'),
    face(p, view, bob) {
      if (view === 'side') { p.oval(14.5, 9 + bob, 3, 2.4, '#f0a04a', true); p.oval(21, 18 + bob, 2.6, 1.6, '#4a3f4c', true); return }
      p.oval(10, 7.5 + bob, 3, 2, '#f0a04a', true); p.oval(21, 7.5 + bob, 3, 2, '#4a3f4c', true)
      if (view === 'front') p.dots('#8a7f8c', [6, 14 + bob], [6, 16 + bob], [25, 14 + bob], [25, 16 + bob]); else p.oval(17, 14 + bob, 3, 2, '#f0a04a', true)
    } }),
  zodDragon: (p, v, s) => beast(p, v, s, { ...TET, coat: '#3fae6b', belly: '#ffe9a0', muzzle: '#7bd08f', nose: '#2b7a4c', long: true,
    tail(p, view, bob) { if (view === 'side') { p.line(26, 20 + bob, 29, 16 + bob, '#3fae6b', 2); p.oval(29, 14 + bob, 1.6, 2, '#ff8a3c', true) } if (view === 'back') { p.line(15, 21 + bob, 18, 26 + bob, '#3fae6b', 2); p.oval(19, 27 + bob, 1.8, 1.6, '#ff8a3c', true) } },
    ears(p, view, bob, over) {
      const h = '#ffd447'
      if (over) return
      if (view === 'side') { p.line(13, 6 + bob, 16, 1 + bob, h, 2); p.dot(18, 3 + bob, h); p.oval(17.5, 10 + bob, 2, 3, '#ff8a3c'); return }
      p.line(10, 6 + bob, 7, 1 + bob, h, 2); p.line(20, 6 + bob, 23, 1 + bob, h, 2); p.dots(h, [6, 3 + bob], [25, 3 + bob])
      p.oval(6.5, 11 + bob, 2, 3, '#ff8a3c'); p.oval(24.5, 11 + bob, 2, 3, '#ff8a3c')
    },
    back(p, view, bob) { if (view === 'side') for (const x of [18, 21, 24]) p.rect(x, 15 + bob, 2, 2, '#ff8a3c', true); else for (const y of [19, 22]) p.rect(15, y + bob, 2, 2, '#ff8a3c', true) },
    face(p, view, bob) { if (view === 'front') { p.line(11, 17 + bob, 7, 19 + bob, '#ffd447'); p.line(20, 17 + bob, 24, 19 + bob, '#ffd447') } if (view === 'side') p.line(5, 18 + bob, 3, 21 + bob, '#ffd447'); if (view === 'back') for (const y of [6, 9, 12]) p.rect(15, y + bob, 2, 2, '#ff8a3c', true) } }),
  zodSnake(p, v, s) {
    const sway = s - 1, c = '#58b8a0', b = '#fff0b8'
    p.oval(16, 27, 9.4, 3, c); p.oval(16 - sway, 23, 7.4, 3, c); p.oval(16 + sway, 19.5, 5.2, 2.8, c)
    if (v !== 'back') p.dots(b, [12, 28], [14, 28], [16, 28], [18, 28], [20, 28], [13, 24], [15, 24], [17, 24], [19, 24])
    p.dots('#2f8a78', [10, 26], [22, 26], [11, 22], [21, 22], [16, 26], [16, 22])
    p.line(25, 27, 28, 23 + (s === 1 ? 0 : 1), c, 2)
    const cx = v === 'side' ? 12 + sway : 15.5 + sway
    p.rect(13 + sway, 16, 6, 3, '#e0342f', true)
    p.oval(cx, 11, 7, 6, c)
    if (v === 'side') { eye(p, cx - 4, 9); p.dots('#e0342f', [cx - 8, 14], [cx - 9, 13], [cx - 9, 15]); p.oval(cx + 2, 6.5, 2, 1, '#2f8a78', true) }
    if (v === 'front') { eye(p, cx - 4.5, 9); eye(p, cx + 3.5, 9); p.dots('#e0342f', [cx, 16], [cx, 17], [cx - 1, 18], [cx + 1, 18]); p.dots('#ff9aa2', [cx - 6, 13], [cx + 6, 13]); p.rect(15 + sway, 18, 2, 2, '#ffd447', true) }
    if (v === 'back') { p.oval(cx, 9, 3, 2, '#2f8a78', true); p.oval(cx, 13, 2, 1.4, '#2f8a78', true) }
  },
  zodHorse: (p, v, s) => beast(p, v, s, { ...TET, coat: '#c07a48', belly: '#dca070', muzzle: '#f4dcc0', nose: '#8a5a48', hoof: '#4a3030', long: true, tail: bushy('#5a3226'), ears: pointed('#c07a48', '#f4b6a2'),
    face(p, view, bob) {
      const m = '#5a3226'
      if (view === 'side') { p.oval(16, 8 + bob, 2.6, 4.4, m); p.oval(17.5, 14 + bob, 2, 4, m); p.oval(11, 6 + bob, 3, 1.6, m, true); return }
      if (view === 'front') { p.oval(15.5, 6.5 + bob, 3.6, 2.6, m); p.rect(15, 10 + bob, 2, 4, '#fff3e0', true) } else { p.oval(15.5, 10 + bob, 3, 6.4, m); p.oval(15.5, 18 + bob, 2, 3, m) }
    } }),
  zodGoat: (p, v, s) => beast(p, v, s, { ...TET, coat: '#f6f0e4', belly: '#ffffff', muzzle: '#ffe2d0', nose: '#c0707a', hoof: '#6a5a56', long: true, tail: bushy('#f6f0e4'),
    ears(p, view, bob, over) {
      const h = '#b59468', d = '#8a6c48'
      if (over && view === 'side') { p.oval(16, 8 + bob, 3.6, 3.4, h); p.oval(16, 8.4 + bob, 1.4, 1.2, d, true); return }
      if (over && view !== 'side') { p.oval(7, 7 + bob, 3.4, 3.4, h); p.oval(24, 7 + bob, 3.4, 3.4, h); p.oval(7, 7.4 + bob, 1.2, 1.2, d, true); p.oval(24, 7.4 + bob, 1.2, 1.2, d, true) }
    },
    face(p, view, bob) { if (view === 'back') return; const x = view === 'side' ? 6 : 15; p.rect(x, 19 + bob, 2, 3, '#d8c8b0', true); if (view === 'front') p.oval(15.5, 6 + bob, 4, 2, '#ffffff', true) } }),
  zodMonkey: (p, v, s) => beast(p, v, s, { ...TET, coat: '#8f5a3a', belly: '#f0c9a0', muzzle: '#f0c9a0', nose: '#6a3a30', ears(p, view, bob, over) {
      if (over) { if (view === 'side') { p.oval(16, 12 + bob, 2.4, 2.6, '#f0c9a0'); } return }
      if (view !== 'side') for (const x of [6, 25]) { p.oval(x, 12 + bob, 3, 3, '#8f5a3a'); if (view === 'front') p.oval(x, 12 + bob, 1.6, 1.6, '#f0c9a0', true) }
    }, tail(p, view, bob) { if (view === 'side') { p.line(27, 21 + bob, 29, 17 + bob, '#8f5a3a'); p.dots('#8f5a3a', [29, 16 + bob], [28, 14 + bob], [27, 15 + bob], [29, 15 + bob]) } if (view === 'back') p.dots('#6e4028', [16, 23 + bob], [17, 24 + bob], [18, 24 + bob], [19, 23 + bob], [19, 22 + bob]) },
    face(p, view, bob) {
      if (view === 'front') { p.oval(12, 12 + bob, 3.4, 3.4, '#f0c9a0', true); p.oval(19, 12 + bob, 3.4, 3.4, '#f0c9a0', true); eye(p, 11, 11 + bob); eye(p, 19, 11 + bob); p.dots('#6a3a30', [15, 15 + bob], [16, 15 + bob], [13, 17 + bob], [14, 18 + bob], [15, 18 + bob], [16, 18 + bob], [17, 18 + bob], [18, 17 + bob]) }
      if (view === 'side') { p.oval(8.5, 12 + bob, 3.4, 3.4, '#f0c9a0', true); eye(p, 8, 11 + bob) }
    } }),
  zodRooster: (p, v, s) => bird(p, v, s, { coat: '#f2a03c', head: '#ffd98a', belly: '#ffe6b0', wing: '#c8502e',
    tail(p, view, bob) { if (view === 'side') { p.oval(26, 15 + bob, 2.4, 5, '#2f8a78'); p.oval(28, 18 + bob, 1.6, 4, '#37598f'); p.oval(24, 17 + bob, 2, 4, '#c8502e') } else if (view === 'back') { p.oval(12.5, 19 + bob, 2, 4.6, '#c8502e'); p.oval(18.5, 19 + bob, 2, 4.6, '#37598f'); p.oval(15.5, 18 + bob, 2, 5.4, '#2f8a78') } },
    beak(p, view, bob) { if (view === 'side') { p.rect(4, 12 + bob, 3, 2, '#f7a531', true); p.oval(8, 17 + bob, 1.4, 2, '#e0342f', true) } else { p.rect(15, 12 + bob, 2, 2, '#f7a531', true); p.rect(15, 14 + bob, 2, 3, '#e0342f', true) } },
    crest(p, view, bob) { const x = view === 'side' ? 11 : 15.5; p.oval(x - 3, 5 + bob, 1.6, 2, '#e0342f', true); p.oval(x, 4 + bob, 1.8, 2.6, '#e0342f', true); p.oval(x + 3, 5 + bob, 1.6, 2, '#e0342f', true) } }),
  zodDog: (p, v, s) => beast(p, v, s, { ...TET, coat: '#e8a860', belly: '#fff6e6', muzzle: '#fff6e6', nose: INK, ears: pointed('#e8a860', '#fff0dc'), tail: bushy('#e8a860', '#fff6e6'),
    face(p, view, bob) { if (view === 'front') p.dots('#fff6e6', [10, 9 + bob], [11, 9 + bob], [20, 9 + bob], [21, 9 + bob], [14, 18 + bob], [17, 18 + bob]); if (view === 'front') p.rect(15, 18 + bob, 2, 2, '#f0788a', true) } }),
  zodPig: (p, v, s) => beast(p, v, s, { ...TET, coat: '#ffb3c0', belly: '#ffd6dc', muzzle: '#ff93a8', nose: '#c85a74', hoof: '#a85a68', tail: curl('#ff93a8'),
    ears(p, view, bob, over) { if (!over) return; if (view === 'side') return p.oval(15, 7 + bob, 2.6, 3, '#ff93a8'); p.oval(8.5, 6.5 + bob, 2.8, 2.8, '#ff93a8'); p.oval(22.5, 6.5 + bob, 2.8, 2.8, '#ff93a8') },
    face(p, view, bob) { if (view === 'front') { p.rect(15, 14 + bob, 2, 2, '#ff93a8', true); p.dots('#c85a74', [14, 16 + bob], [17, 16 + bob], [14, 15 + bob], [17, 15 + bob]) } } }),
  // Mid-autumn
  jadeRabbit: (p, v, s) => beast(p, v, s, { coat: '#fdfbff', belly: '#ffffff', muzzle: '#ffffff', nose: '#f08aa0', scarf: '#6fb8e8', bell: true, tail: bushy('#ffffff'),
    ears(p, view, bob, over) { if (over) return; const one = (x) => { p.oval(x, 5 + bob, 2.2, 5, '#fdfbff'); if (view !== 'back') p.oval(x, 5.4 + bob, 1, 3.4, '#f7b4c8', true) }; if (view === 'side') { one(13); one(17) } else { one(11.5); one(19.5) } },
    face(p, view, bob) { if (view === 'front') { p.oval(15.5, 8 + bob, 2, 1.6, '#ffd95a', true); p.dots('#fdfbff', [16, 7 + bob], [17, 7 + bob]) } } }),
  lionPup: (p, v, s) => beast(p, v, s, { coat: '#e8392f', belly: '#ffd447', muzzle: '#ffffff', nose: '#ffd447', leg: '#ffd447', scarf: '#ffffff', long: true, tail: bushy('#ffd447', '#ffffff'),
    ears(p, view, bob, over) { if (over) return; if (view === 'side') return p.oval(16.5, 8 + bob, 2.6, 2.6, '#ffd447'); p.oval(6.5, 8 + bob, 2.8, 2.8, '#ffd447'); p.oval(24.5, 8 + bob, 2.8, 2.8, '#ffd447') },
    back(p, view, bob) { if (view === 'side') p.dots('#ffd447', [17, 18 + bob], [18, 19 + bob], [21, 18 + bob], [22, 19 + bob], [25, 19 + bob], [20, 21 + bob], [24, 22 + bob]); else p.dots('#ffd447', [12, 22 + bob], [19, 22 + bob], [15, 24 + bob], [16, 24 + bob]) },
    face(p, view, bob) {
      if (view === 'front') { p.oval(11, 11.5 + bob, 3, 3, '#ffffff', true); p.oval(20, 11.5 + bob, 3, 3, '#ffffff', true); eye(p, 10, 11 + bob); eye(p, 20, 11 + bob); p.rect(8, 7 + bob, 6, 2, '#ffd447', true); p.rect(18, 7 + bob, 6, 2, '#ffd447', true); p.oval(15.5, 5 + bob, 2, 1.8, '#4fc0a0'); p.rect(12, 18 + bob, 8, 1, '#8f1f2a', true) }
      if (view === 'side') { p.oval(9, 11.5 + bob, 3, 3, '#ffffff', true); eye(p, 8, 11 + bob); p.rect(6, 7 + bob, 6, 2, '#ffd447', true); p.oval(9, 5 + bob, 1.8, 1.6, '#4fc0a0') }
      if (view === 'back') { p.oval(15.5, 11 + bob, 3, 4, '#ffd447'); p.oval(15.5, 11 + bob, 1.4, 2, '#4fc0a0', true) }
    } }),
  carpLantern(p, v, s) {
    const y = s === 1 ? 0 : -1, wag = s - 1, c = '#ff6a3c', f = '#ffd447'
    if (v === 'side') {
      p.line(17, 4 + y, 17, 8 + y, '#8a5a3a'); p.dots('#8a5a3a', [16, 3 + y], [18, 3 + y])
      p.oval(26 + wag, 13 + y, 2.6, 3.4, f); p.oval(26 + wag, 20 + y, 2.6, 3.4, f)
      p.oval(17, 9 + y, 5, 2.6, f); p.oval(15, 17 + y, 10, 7, c); p.oval(14, 20.5 + y, 7, 2.6, '#ffe6a0', true)
      p.dots(f, [14, 14 + y], [15, 15 + y], [14, 16 + y], [18, 13 + y], [19, 14 + y], [18, 15 + y], [21, 16 + y], [22, 17 + y], [21, 18 + y], [17, 17 + y], [18, 18 + y], [17, 19 + y])
      eye(p, 8, 14 + y); p.dots('#b8342a', [5, 19 + y], [6, 19 + y]); p.oval(15, 22 + y, 2, 1.4, f)
      p.rect(14, 25 + y, 3, 1, f, true); p.dots('#e0342f', [14, 26 + y], [16, 26 + y], [14, 27 + y], [16, 27 + y], [15, 28 + y])
      return
    }
    p.line(15, 3 + y, 15, 6 + y, '#8a5a3a', 2); p.oval(15.5, 8 + y, 2, 3, f)
    p.oval(6, 18 + y, 3, 2.4, f); p.oval(25, 18 + y, 3, 2.4, f); p.oval(15.5, 17 + y, 8, 7.6, c)
    if (v === 'front') { p.oval(15.5, 21 + y, 5, 2.8, '#ffe6a0', true); eye(p, 10, 14 + y); eye(p, 20, 14 + y); p.rect(14, 18 + y, 4, 2, '#b8342a', true); p.dots('#ffb0a0', [9, 18 + y], [22, 18 + y]) }
    else { p.oval(13 + wag, 17 + y, 2, 5, f); p.oval(18 + wag, 17 + y, 2, 5, f) }
    p.rect(14, 25 + y, 4, 1, f, true); p.dots('#e0342f', [14, 26 + y], [17, 26 + y], [14, 27 + y], [17, 27 + y], [15, 28 + y], [16, 28 + y])
  },
  // Halloween
  ghostPal(p, v, s) {
    const y = s === 1 ? 0 : -1, c = '#f4f0ff', wag = s - 1, cx = v === 'side' ? 15 : 15.5
    p.oval(cx, 13 + y, 8.6, 8.6, c); p.rect(7, 13 + y, 17, 11, c)
    for (const [i, x] of [7, 11, 15, 19].entries()) p.rect(x + (i ? 1 : 0), 24 + y, 3, 2 + ((i + s) % 2) * 2, c, true)
    if (v === 'side') { p.line(23, 22 + y, 27, 25 + y + wag, c, 2); eye(p, 9, 11 + y); p.rect(7, 16 + y, 2, 2, INK, true); p.oval(15, 18 + y, 1.6, 2.6, '#dcd4f4', true); return }
    p.oval(5, 18 + y + wag, 2, 1.6, c); p.oval(26, 18 + y - wag, 2, 1.6, c)
    if (v === 'front') { eye(p, 11, 11 + y); eye(p, 19, 11 + y); p.oval(15.5, 17 + y, 1.6, 1.8, INK, true); p.dot(15, 18 + y, '#f0788a'); p.dot(16, 18 + y, '#f0788a'); p.dots('#ffb4c8', [9, 15 + y], [10, 15 + y], [21, 15 + y], [22, 15 + y]) }
  },
  pumpkinPal: (p, v, s) => walker(p, v, s, { feet: '#4a8a3f', draw(p, view, bob) {
    const c = '#f58a2c', d = '#c8602a', g = '#ffe05a'
    p.oval(15.5, 17 + bob, 11, 9.4, c); p.oval(15.5, 17 + bob, 5, 9.4, '#ff9f45')
    for (const x of [6, 9, 21, 24]) p.line(x, 13 + bob, x, 21 + bob, d)
    p.rect(14, 4 + bob, 3, 5, '#5a7a34', true); p.dots('#5a7a34', [17, 4 + bob], [18, 4 + bob]); p.oval(20.5, 7 + bob, 3, 1.4, '#6fae4a')
    if (view === 'front') { for (const x of [9, 18]) { p.rect(x + 1, 13 + bob, 2, 1, g, true); p.rect(x, 14 + bob, 4, 2, g, true) } p.rect(9, 19 + bob, 13, 2, g, true); p.rect(11, 21 + bob, 9, 1, g, true); p.dots(c, [12, 19 + bob], [18, 19 + bob], [15, 21 + bob]) }
    if (view === 'side') { p.rect(8, 13 + bob, 2, 1, g, true); p.rect(7, 14 + bob, 4, 2, g, true); p.rect(6, 19 + bob, 8, 2, g, true); p.dot(10, 19 + bob, c) }
  } }),
  nightBat(p, v, s) {
    const y = s === 1 ? 0 : -1, c = '#7a4fae', w = '#5a3588', up = s === 0 ? -4 : s === 2 ? 3 : 0
    const wing = (d) => { for (let i = 0; i < 9; i++) { const x = 15.5 + d * (7 + i), top = 15 + y + (up * i) / 9 - (i < 5 ? i / 2 : 2 - (i - 5) / 2); p.rect(x, top, 1, i % 3 === 2 ? 5 : 7 - i / 3, w, true) } }
    if (v === 'side') { for (let i = 0; i < 10; i++) p.rect(17 + i, 15 + y + (up * i) / 9 - i / 3, 1, 7 - i / 2, w, true) } else { wing(-1); wing(1) }
    const cx = v === 'side' ? 13 : 15.5
    p.oval(cx, 17 + y, 7, 6.6, c)
    for (const x of v === 'side' ? [12, 17] : [10, 20]) { p.rect(x + (x > 15 ? 1 : 0), 7 + y, 1, 2, c, true); p.rect(x, 9 + y, 3, 3, c, true) }
    p.rect(cx - 2, 23 + y, 1, 2, w, true); p.rect(cx + 2, 23 + y, 1, 2, w, true)
    if (v === 'front') { eye(p, 11, 15 + y); eye(p, 19, 15 + y); p.rect(13, 20 + y, 6, 1, INK, true); p.dots('#ffffff', [14, 21 + y], [17, 21 + y]); p.dots('#ff9ac0', [10, 19 + y], [21, 19 + y]) }
    if (v === 'side') { eye(p, 9, 15 + y); p.rect(7, 20 + y, 4, 1, INK, true); p.dot(8, 21 + y, '#ffffff') }
  },
  // Summer
  conePal: (p, v, s) => walker(p, v, s, { feet: '#b8713a', draw(p, view, bob) {
    const c = '#e8b064', d = '#c08040', side = view === 'side'
    for (let i = 0; i < 11; i++) p.rect(8 + Math.floor(i / 2), 17 + i + bob, 16 - 2 * Math.floor(i / 2), 1, c)
    for (let i = 0; i < 10; i++) for (let x = 8 + Math.ceil(i / 2); x < 24 - Math.ceil(i / 2); x++) if ((x + i) % 5 === 0 || (x - i + 40) % 5 === 0) p.dot(x, 17 + i + bob, d)
    p.oval(15.5, 11 + bob, 9.4, 7, '#ffb4cf'); p.oval(15.5, 6 + bob, 5.6, 4, '#fff0dc'); p.oval(15.5, 2.6 + bob, 1.6, 1.4, '#e0342f', true)
    p.rect(8, 16 + bob, 3, 3, '#ffb4cf', true); p.rect(14, 16 + bob, 3, 2, '#ffb4cf', true); p.rect(20, 16 + bob, 3, 4, '#ffb4cf', true)
    p.dots('#4ac8ee', [10, 6 + bob], [20, 8 + bob]); p.dots('#ffd447', [18, 4 + bob], [8, 9 + bob])
    if (view === 'front') { eye(p, 11, 11 + bob); eye(p, 19, 11 + bob); p.dots('#a84a68', [14, 14 + bob], [15, 15 + bob], [16, 15 + bob], [17, 14 + bob]); p.dots('#ff7fae', [9, 14 + bob], [22, 14 + bob]) }
    if (side) { eye(p, 9, 11 + bob); p.dots('#a84a68', [8, 15 + bob], [9, 15 + bob]) }
  } }),
  crabPal(p, v, s) {
    const [a, b] = lift(s), c = '#f0563c', d = '#c8402e', y = s === 1 ? 0 : 1, side = v === 'side'
    for (const [i, x] of [6, 9, 21, 24].entries()) p.line(x, 24, x + (x < 15 ? -2 : 2), 29 - (i % 2 ? a : b), d)
    const claw = (x, k) => { p.line(x, 20 + y, x, 15 + y - k, d, 2); p.oval(x + 0.5, 12 + y - k, 3, 3.2, c); p.rect(x, 8 + y - k, 2, 3, '#ffffff', true); for (let i = 0; i < 4; i++) p.cells[(8 + y - k + i) * 32 + x] = null }
    if (side) claw(6, a / 2); else { claw(4, a / 2); claw(26, b / 2) }
    p.oval(15.5, 21 + y, 9.4, 5.8, c); p.oval(15.5, 24 + y, 6.4, 2, '#ffc9a0', true)
    if (v === 'back') { p.dots('#ff8a6c', [11, 19 + y], [15, 18 + y], [19, 19 + y], [13, 22 + y], [18, 22 + y]); p.line(12, 15 + y, 12, 12 + y, d); p.line(19, 15 + y, 19, 12 + y, d); return }
    for (const x of side ? [10, 14] : [11, 19]) { p.line(x, 15 + y, x, 12 + y, d, 2); p.oval(x + 0.5, 10.5 + y, 2, 2.2, '#ffffff', true); p.rect(side ? x - 1 : x, 10 + y, 2, 2, INK, true) }
    if (side) p.dots('#8f2a24', [8, 21 + y], [9, 22 + y], [10, 22 + y]); else { p.dots('#8f2a24', [13, 20 + y], [14, 21 + y], [15, 21 + y], [16, 21 + y], [17, 21 + y], [18, 20 + y]); p.dots('#ffb0a0', [9, 20 + y], [22, 20 + y]) }
  },
  melonPal: (p, v, s) => walker(p, v, s, { feet: '#3f8a45', draw(p, view, bob) {
    const side = view === 'side', w = side ? 5 : 11
    const slice = (r, hex) => { for (let y = 0; y <= 16; y++) { const half = side ? Math.min(w - (11 - r) / 2, 3 + y / 6) : (r * (y + 3)) / 19; if (y + 5 <= 21 - (11 - r) * 0.9) p.rect(Math.round(15.5 - half), 5 + y + bob, Math.round(half * 2) + 1, 1, hex, true) } }
    if (view === 'back') { slice(11, '#3f9a4a'); for (const x of [8, 13, 18, 23]) p.line(x, 14 + bob, x, 21 + bob, '#2b7038') } else { slice(11, '#f0525a') }
    if (view !== 'back') { p.rect(side ? 9 : 4, 20 + bob, side ? 13 : 24, 1, '#ffffff', true) }
    p.rect(side ? 9 : 4, 21 + bob, side ? 13 : 24, 4, '#3f9a4a'); p.rect(side ? 10 : 6, 25 + bob, side ? 11 : 20, 1, '#2b7038', true); p.dots('#2b7038', ...[7, 12, 17, 22].filter((x) => !side || (x > 9 && x < 21)).flatMap((x) => [[x, 22 + bob], [x, 23 + bob]]))
    if (view === 'front') { eye(p, 11, 13 + bob); eye(p, 19, 13 + bob); p.dots('#8f2430', [14, 17 + bob], [15, 18 + bob], [16, 18 + bob], [17, 17 + bob]); p.dots(INK, [15, 9 + bob], [9, 18 + bob], [22, 18 + bob], [16, 12 + bob]) }
    if (side) { eye(p, 12, 13 + bob); p.dots(INK, [17, 10 + bob], [18, 16 + bob]); p.dots('#8f2430', [12, 18 + bob], [13, 18 + bob]) }
  } }),
  // National days
  lacBird: (p, v, s) => bird(p, v, s, { coat: '#d89a3c', belly: '#ffe2a0', wing: '#a8642c', feet: '#8a4a26',
    tail(p, view, bob) { if (view === 'side') { p.line(24, 20 + bob, 30, 14 + bob, '#a8642c', 2); p.line(24, 21 + bob, 30, 18 + bob, '#ffd447', 2); p.line(24, 23 + bob, 30, 22 + bob, '#a8642c', 1) } if (view === 'back') { p.line(13, 20 + bob, 10, 27 + bob, '#a8642c', 2); p.line(15, 20 + bob, 15, 28 + bob, '#ffd447', 2); p.line(18, 20 + bob, 20, 27 + bob, '#a8642c', 2) } },
    beak(p, view, bob) { if (view === 'side') { p.line(6, 12 + bob, 1, 14 + bob, '#8a4a26'); p.line(6, 13 + bob, 2, 15 + bob, '#8a4a26') } else { p.rect(15, 12 + bob, 2, 4, '#8a4a26', true) } },
    crest(p, view, bob) { if (view === 'side') { p.line(13, 6 + bob, 19, 2 + bob, '#a8642c', 2); p.line(15, 8 + bob, 21, 6 + bob, '#ffd447', 1) } else { p.line(15, 6 + bob, 15, 1 + bob, '#a8642c', 2); p.line(13, 6 + bob, 10, 2 + bob, '#ffd447'); p.line(18, 6 + bob, 21, 2 + bob, '#ffd447') } } }),
  peaceDove: (p, v, s) => bird(p, v, s, { coat: '#ffffff', belly: '#ffffff', wing: '#dfe8f6', feet: '#f08a8a',
    tail(p, view, bob) { if (view === 'side') { p.oval(26.5, 21 + bob, 3.4, 1.8, '#dfe8f6') } if (view === 'back') p.oval(15.5, 24 + bob, 3.4, 3, '#dfe8f6') },
    beak(p, view, bob) { const g = '#4fae5b'; if (view === 'side') { p.rect(4, 12 + bob, 3, 2, '#f7a531', true); p.line(5, 14 + bob, 2, 18 + bob, g); p.dots(g, [2, 15 + bob], [4, 17 + bob], [1, 17 + bob], [3, 19 + bob]) } else { p.rect(15, 12 + bob, 2, 2, '#f7a531', true); p.line(10, 15 + bob, 21, 15 + bob, g); p.dots(g, [11, 14 + bob], [13, 16 + bob], [18, 16 + bob], [20, 14 + bob], [21, 16 + bob], [10, 16 + bob]) } } }),
}

const keys = Object.keys(R.festive), old = png.read(file), sheet = png.make(R.pets.length * 96, 128)
if (R.pets.indexOf(keys[0]) !== KEEP) throw Error('Thú sự kiện phải đứng sau ' + KEEP + ' con đầu')
png.draw(sheet, old, 0, 0, KEEP * 96, 128, 0, 0)
for (const key of keys) {
  const at = R.pets.indexOf(key) * 96
  if (!art[key]) throw Error('Chưa vẽ ' + key)
  ;['front', 'side', 'side', 'back'].forEach((view, dir) => {
    for (let step = 0; step < 3; step++) {
      const p = board()
      art[key](p, view, step)
      p.outline()
      p.cells.forEach((cell, i) => {
        if (!cell) return
        const x = i % 32, X = dir === 2 ? 31 - x : x
        sheet.data.set([...cell.c, 255], ((dir * 32 + (i >> 5)) * sheet.w + at + step * 32 + X) * 4)
      })
    }
  })
}
png.write(file, sheet)
console.log('pets.png', sheet.w, sheet.h)
