// The landmarks of the town, as models for the renderer of px-factory. Front is +z, the side that shows is +x.
// Units are those of its house: 22 across, 27 high. Every model gives { parts, materials, params }.
function kit() {
  const parts = []
  const add = (type, material, x, y, z, w, h, d, more) => { parts.push({ type, material, at: [x, y, z], size: [w, h, d], ...more }); return parts }
  const box = (...a) => add('box', ...a), ball = (m, x, y, z, s, h = s, d = s) => add('ellipsoid', m, x, y, z, s, h, d), post = (m, x, y, z, s, h, d = s) => add('cylinder', m, x, y, z, s, h, d)
  // y is the foot of these.
  const block = (m, x, y, z, w, h, d) => box(m, x, y + h / 2, z, w, h, d)
  const column = (m, x, y, z, s, h) => post(m, x, y + h / 2, z, s, h)
  // A roof of four slopes with a ridge along x, lifted corners when curl is set.
  function hip(m, x, y, z, w, h, d, curl) {
    const steps = Math.max(3, Math.round(h / 1.3))
    for (let i = 0; i < steps; i++) { const f = i / steps, k = f ** .8; block(i % 2 ? m : m + 'dark', x, y + f * h, z, w - Math.min(w, d) * .9 * k, h / steps + .1, d - Math.min(w, d) * .9 * k) }
    if (curl) for (const a of [-1, 1]) for (const b of [-1, 1]) { box(m, x + a * (w / 2 + .3), y + 1.2, z + b * (d / 2 + .3), 1.8, 2.6, 1.8); box('gold', x + a * (w / 2 + .9), y + 2.8, z + b * (d / 2 + .9), 1.1, 1.4, 1.1) }
  }
  // An arch on the front (side 0) or on the right side (1). x and z are the middle of its foot on the wall.
  const arch = (m, x, y, z, w, h, side) => side
    ? (box(m, x, y + (h - w / 2) / 2, z, .8, h - w / 2, w), add('cylinder', m, x, y + h - w / 2, z, w, .8, w, { rotate: [0, 0, 90] }))
    : (box(m, x, y + (h - w / 2) / 2, z, w, h - w / 2, .8), add('cylinder', m, x, y + h - w / 2, z, w, .8, w, { rotate: [90] }))
  const disc = (m, x, y, z, s, side) => add('cylinder', m, x, y, z, s, .9, s, { rotate: side ? [0, 0, 90] : [90] })
  return { parts, add, box, ball, post, block, column, hip, arch, disc }
}
const base = { gold: '#ffc233', stone: '#cfc7bd', stonedark: '#a79d97', cream: '#fff0cc', white: '#fffaf0', glass: '#4fb3d9', dark: '#4a3550', leaf: '#8fcb3e', hedge: '#4f9a3a', bloom: '#fa6270', water: '#3fb8dc', ripple: '#a6ecf7' }
const garden = ({ ball, block }, w, d, gap = 8) => {
  for (const s of [-1, 1]) { block('hedge', s * (w + gap) / 4, 1, d / 2 - 1.6, (w - gap) / 2 - 2, 2.2, 2); for (let i = 0; i < 3; i++) ball(i % 2 ? 'leaf' : 'bloom', s * (gap / 2 + 2.5 + i * (w - gap - 6) / 5), 3.6, d / 2 - 1.4, 1.8) }
}
const models = {
  // Khuê Văn Các: four white pillars, a red loft with round windows, two tiled roofs.
  khue() {
    const k = kit(), { block, box, disc, hip, ball } = k
    block('stone', 0, 0, 0, 28, 1.4, 30); block('brick', 0, 1.4, 0, 22, 1.8, 22); block('brick', 0, 1.4, 12.5, 8, .9, 3)
    for (const x of [-7, 7]) for (const z of [-7, 7]) { block('white', x, 3.2, z, 4, 15, 4); block('stonedark', x, 3.2, z, 4.8, 1.4, 4.8); box('stonedark', x, 11, z + 2.1, 1.4, 9, .4); box('stonedark', x + 2.1, 11, z, .4, 9, 1.4) }
    block('wood', 0, 17.6, 0, 20, 1.6, 20); block('red', 0, 19.2, 0, 15, 9.6, 15)
    for (const x of [-8.4, 8.4]) for (const z of [-8.4, 8.4]) k.column('red', x, 19.2, z, 1.6, 9.6)
    for (const s of [0, 1]) { const at = (m, r, o) => disc(m, s ? 7.6 + o : 0, 24, s ? 0 : 7.6 + o, r, s); at('gold', 8, 0); at('dark', 6.4, .3); for (const a of [0, 45, 90, 135]) box('gold', s ? 8.6 : 0, 24, s ? 0 : 8.6, s ? .4 : .8, 6.4, s ? .8 : .4, { rotate: s ? [a, 0, 0] : [0, 0, a] }); at('gold', 2.4, .9) }
    for (const o of [-5, 0, 5]) { box('wood', o, 20.4, 9, .7, 2.4, .5); box('wood', 9, 20.4, o, .5, 2.4, .7) }
    box('wood', 0, 21.6, 9, 17, .7, .6); box('wood', 9, 21.6, 0, .6, .7, 17)
    hip('roof', 0, 28.6, 0, 24, 4.4, 24, true); block('red', 0, 32.4, 0, 11, 3.4, 11); hip('roof', 0, 35.4, 0, 18, 7, 18, true); ball('gold', 0, 43, 0, 2.6, 3.4)
    garden(k, 28, 30, 9)
    return { parts: k.parts, materials: { roof: '#d9622e', roofdark: '#b8492a', red: '#b52f2a', wood: '#7a3426', brick: '#c9704e' }, params: { roof: '#d9622e', roofdark: '#b8492a' } }
  },
  // Chùa Một Cột: a lotus of timber on one pillar in its pond.
  pagoda() {
    const k = kit(), { block, box, ball, hip, column } = k
    block('stone', 0, 0, 0, 30, 1.8, 30); block('water', 0, 1.2, 0, 26, .9, 26)
    for (const [x, z, w] of [[-9, 5, 4], [8, 8, 5], [9, -4, 4], [-7, 10, 3]]) box('ripple', x, 2.2, z, w, .3, .7)
    for (const s of [-1, 1]) { block('stone', s * 14, 1.8, 0, 1.6, 2.8, 29.6); block('stone', 0, 1.8, -14, 29.6, 2.8, 1.6); block('stone', s * 9.4, 1.8, 14, 10.6, 2.8, 1.6); for (const z of [-14, 0, 14]) { block('stonedark', s * 14, 1.8, z, 2.6, 4, 2.6); ball('stone', s * 14, 6.2, z, 2.2) } }
    column('stonedark', 0, 1.6, -3, 7, 13); column('stone', 0, 10, -3, 8.4, 1.4)
    for (const r of [0, 45, 90, 135]) box('wood', 0, 13.4, -3, 19, 1.8, 1.8, { rotate: [0, r, 0] })
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box('wood', sx * 4.6, 11, sz * 4.6 - 3, 1.5, 9, 1.5, { rotate: [sz * 38, 0, -sx * 38] })
    block('wood', 0, 14.4, -3, 19, 1.6, 19); block('cream', 0, 16, -3, 13, 8.4, 13); block('red', 0, 16, 3.6, 7, 7.4, .8); block('dark', 0, 16, 4, 4.4, 6.4, .8); block('gold', 0, 23, 4, 7.4, 1.6, .8)
    block('red', 6.6, 16, -3, .8, 7.4, 6); block('dark', 7, 17.6, -3, .6, 4, 4)
    for (const x of [-8, 8]) for (const z of [-11, 5]) column('red', x, 16, z, 1.5, 8.6)
    for (const s of [-1, 1]) { box('red', s * 6, 18.8, 6, 6, .8, .8); box('red', s * 6, 17, 6, 6, .8, .8) } box('red', 9, 18.8, -3, .8, .8, 17); box('red', 9, 17, -3, .8, .8, 17)
    hip('roof', 0, 24.4, -3, 25, 9, 25, true); box('gold', 0, 34, -3, 7, 1.2, 1.2); ball('gold', 0, 35.6, -3, 3)
    for (const s of [-1, 1]) box('gold', s * 3.6, 35, -3, 1.2, 2.6, 1.2, { rotate: [0, 0, s * 25] })
    for (let i = 0; i < 8; i++) { block('stone', 0, 1.6, 15 - i * 1.35, 6.4, 1.6 + i * 1.65, 1.5) } for (const s of [-1, 1]) box('stonedark', s * 3.8, 9.4, 10.4, 1.1, 2, 16.4, { rotate: [50, 0, 0] })
    for (const [x, z] of [[-10, 8], [10, 4], [-10, -2], [8, 11], [10.6, -9]]) { box('leaf', x, 2.3, z, 4, .5, 3.4); ball('bloom', x + .6, 3.8, z, 2.6, 2.8); ball('white', x + .6, 4.8, z, 1.3) }
    return { parts: k.parts, materials: { roof: '#8d5138', roofdark: '#6d3c30', red: '#b8392e', wood: '#7d4a30', cream: '#ffe3a6' }, params: { roof: '#8d5138', roofdark: '#6d3c30' } }
  },
  // Chùa Cầu: the covered bridge of Hội An over its stream.
  bridge() {
    const k = kit(), { block, box, arch, hip, ball, disc } = k
    block('stone', 0, 0, 0, 30, 1.2, 34); block('water', 0, .8, 0, 24, 1, 34.2)
    for (const [x, z, w] of [[-6, 14, 5], [5, 12, 4], [0, 15.4, 4], [8, 15, 3]]) box('ripple', x, 1.9, z, w, .3, .7)
    for (const s of [-1, 1]) { block('hedge', s * 13.6, 1.2, 10, 2.6, 1.6, 13); ball('bloom', s * 13.6, 3.4, 14, 2); ball('leaf', s * 13.6, 3.4, 8, 2.4) }
    for (const x of [-11, 0, 11]) block('stonedark', x, 1, -2, 5, 7.4, 13)
    for (const x of [-5.5, 5.5]) { arch('stone', x, 1, 4.4, 8, 7, 0); arch('dark', x, 1, 4.8, 6, 5.6, 0) }
    block('stone', 0, 8, -2, 30, 2, 14); block('pink', 0, 10, -2, 27, 9.4, 11)
    for (const x of [-11.4, -4.4, 4.4, 11.4]) block('red', x, 10, 3.7, 1.8, 9.4, 1.2)
    for (const x of [-8, 8]) { block('wood', x, 11, 3.8, 4.4, 7, .8); for (let i = -1; i < 2; i++) box('gold', x + i * 1.3, 14.6, 4.3, .5, 6, .4) }
    arch('red', 0, 10, 3.8, 6.6, 8.8, 0); arch('dark', 0, 10, 4.3, 4.8, 7.6, 0)
    arch('red', 13.6, 10, -2, 8.4, 9, 1); arch('dark', 14, 10, -2, 6.2, 7.6, 1)
    box('wood', 0, 11.6, 5.2, 28, .8, .6); for (let x = -13; x < 14; x += 2.6) box('wood', x, 10.8, 5.2, .6, 2, .6)
    hip('roof', -9.4, 19.2, -2, 13, 5.6, 16, true); hip('roof', 9.4, 19.2, -2, 13, 5.6, 16, true)
    block('pink', 0, 19, -2, 11, 4, 11); disc('gold', 0, 21.6, 3.9, 3, 0); hip('roof', 0, 22.6, -2, 16, 7.6, 17.6, true); ball('gold', 0, 31, -2, 2.4)
    for (const x of [-9, 9]) { ball('bloom', x, 8.6, 5.8, 2.4, 3); box('gold', x, 6.8, 5.8, .6, 1.4, .6) }
    return { parts: k.parts, materials: { roof: '#6f5a62', roofdark: '#54434f', pink: '#f2a58c', red: '#a83630', wood: '#7a4030' }, params: { roof: '#6f5a62', roofdark: '#54434f' } }
  },
  // Chợ Bến Thành: the long cream hall and the clock over its south gate.
  market() {
    const k = kit(), { block, box, arch, hip, disc, ball } = k
    block('stone', 0, 0, 0, 43, 1.2, 40)
    block('cream', 0, 1.2, -5, 38, 9, 24); block('wall', 0, 9, -5, 39, 1.4, 25)
    for (const x of [-15.6, -10.4, 10.4, 15.6]) { arch('dark', x, 1.2, 7.1, 3.6, 6.6, 0); box('awning', x, 8, 8.4, 4.6, .8, 3, { rotate: [22] }) }
    for (const z of [-14, -9, -4, 1]) { arch('dark', 19.1, 1.2, z, 3.4, 6.6, 1); box('awning', 20.4, 8, z, 3, .8, 4.4, { rotate: [0, 0, -22] }) }
    hip('roof', 0, 10.4, -5, 42, 7, 28); block('cream', 0, 15.4, -5, 20, 3, 8); hip('roof', 0, 18.4, -5, 24, 4.4, 12)
    // the gate and its tower
    block('cream', 0, 1.2, 9, 17, 12.4, 7); block('wall', 0, 13, 9, 18.4, 1.4, 8.4)
    for (const x of [-5.4, 0, 5.4]) { arch('white', x, 1.2, 12.7, 4.8, 9.6, 0); arch('dark', x, 1.2, 13, 3.6, 8.6, 0) }
    arch('dark', 8.7, 1.2, 9, 3.6, 8.4, 1)
    block('cream', 0, 14.4, 9, 10, 13, 8); block('wall', 0, 26.4, 9, 11.6, 1.4, 9.6)
    for (const s of [0, 1]) { const f = (m, r, o) => disc(m, s ? 5.1 + o : 0, 21.4, s ? 9 : 13.1 + o, r, s); f('awning', 7.4, 0); f('white', 6, .3); box('dark', s ? 6 : 0, 22.4, s ? 9 : 14, s ? .4 : .7, 2.6, s ? .7 : .4); box('dark', s ? 6 : 1, 21.2, s ? 8 : 14, s ? .4 : 2.4, .7, s ? 2.4 : .4) }
    hip('roof', 0, 27.6, 9, 13, 5.6, 11); k.column('gold', 0, 32.4, 9, 1, 5); box('red', 2, 36.4, 9, 3.4, 2.2, .5)
    // the round-about of flowers and the baskets of the day
    for (const s of [-1, 1]) { block('hedge', s * 13.6, 1.2, 16, 11, 1.8, 3.4); for (let i = 0; i < 4; i++) ball(['bloom', 'gold', 'bloom', 'white'][i], s * (10 + i * 2.6), 3.6, 16.2, 2) }
    return { parts: k.parts, materials: { roof: '#d2553a', roofdark: '#b13f33', awning: '#e8a22f', cream: '#ffe7b0', wall: '#fff6dc', red: '#dc2f2a' }, params: { roof: '#d2553a', roofdark: '#b13f33' } }
  },
  // Nhà thờ Đức Bà: brick, two towers with grey spires, a rose window.
  church() {
    const k = kit(), { block, box, arch, disc, ball } = k
    block('stone', 0, 0, 0, 36, 1.2, 43)
    block('brick', 0, 1.2, -6, 19, 17, 28); block('brick', 0, 1.2, -8, 29, 9, 20); block('brickdark', 0, 10, -8, 30, 1.2, 21)
    k.add('roof', 'roof', 0, 22.6, -6, 21, 9, 29); box('roofdark', 0, 27.2, -6, 1.4, 1, 29)
    for (const z of [-15, -9, -3]) { arch('cream', 14.6, 2, z, 4, 7, 1); arch('glass', 15, 2, z, 2.8, 5.8, 1); arch('cream', 9.6, 11.6, z, 3.4, 5.4, 1); arch('glass', 9.9, 11.6, z, 2.2, 4.4, 1) }
    // the front between the towers
    block('brick', 0, 1.2, 9.6, 10, 23, 6); block('cream', 0, 23.6, 9.6, 11, 1.2, 7); block('cream', 0, 12.4, 9.6, 11, 1, 7)
    arch('cream', 0, 1.2, 12.8, 6.6, 10.4, 0); arch('dark', 0, 1.2, 13.1, 4.6, 8.8, 0); disc('cream', 0, 18, 12.7, 7.4, 0); disc('glass', 0, 18, 13, 5.6, 0); for (const a of [0, 60, 120]) box('cream', 0, 18, 13.6, .7, 5.6, .4, { rotate: [0, 0, a] })
    for (const s of [-1, 1]) {
      const x = s * 9.6
      block('brick', x, 1.2, 9.6, 9.4, 30, 9.4)
      for (const y of [12.4, 22, 31]) block('cream', x, y, 9.6, 10.6, 1.2, 10.6)
      for (const [y, h] of [[2, 8.4], [14, 6.8], [23.6, 6.8]]) { arch('cream', x, y, 14.4, 4.6, h, 0); arch(y > 20 ? 'dark' : 'glass', x, y, 14.7, 3.2, h - 1.2, 0); arch('cream', x + 4.8, y, 9.6, 4.6, h, 1); arch(y > 20 ? 'dark' : 'glass', x + 5.1, y, 9.6, 3.2, h - 1.2, 1) }
      k.add('pyramid', 'roof', x, 40.4, 9.6, 10, 17, 10); k.column('gold', x, 48, 9.6, .9, 6); box('gold', x, 51.8, 9.6, 3, .8, .8)
    }
    block('stone', 0, 1.2, 18.6, 4, 4, 4); block('white', 0, 5.2, 18.6, 2.4, 5, 2.4); ball('white', 0, 11.2, 18.6, 2.8)
    for (const s of [-1, 1]) { block('hedge', s * 10.6, 1.2, 18.4, 10, 1.8, 3); for (let i = 0; i < 3; i++) ball(i % 2 ? 'gold' : 'bloom', s * (7.4 + i * 3), 3.6, 18.6, 2) }
    return { parts: k.parts, materials: { roof: '#8c97ab', roofdark: '#6b758b', brick: '#cf5f42', brickdark: '#a94735', cream: '#ffe9c4' }, params: { roof: '#8c97ab', roofdark: '#6b758b' } }
  },
  // Bitexco: a lotus bud of glass with a round deck for helicopters.
  bitexco() {
    const k = kit(), { block, box, post, ball, column } = k
    block('stone', 0, 0, 0, 34, 1.4, 34); block('white', 0, 1.4, 0, 27, 5.4, 27); block('glass', 0, 1.8, 0, 27.8, 3.6, 27.8); block('white', 0, 6.6, 0, 28.6, 1.2, 28.6)
    const wide = (f) => 17 + 5.5 * Math.sin(Math.min(1, f * 1.5) * Math.PI * .62) - 14 * Math.max(0, f - .42) ** 1.35 * 1.9
    const H = 76, n = 38
    for (let i = 0; i < n; i++) { const f = i / n, w = wide(f); post(i % 3 ? 'glass' : 'band', 0, 7.8 + (i + .5) * H / n, 0, w, H / n + .1, w * .86) }
    for (const [x, z] of [[1, 0], [0, 1], [.72, .72]]) for (let i = 0; i < n; i += 1) { const f = i / n, w = wide(f) / 2; box('white', x * w * 1.01, 7.8 + (i + .5) * H / n, z * w * .87, .9, H / n + .2, .9) }
    post('white', 8.4, 57, 5.4, 15, 1.8); post('deck', 8.4, 58.2, 5.4, 13, .8); box('white', 8.4, 58.8, 5.4, 5, .4, 1.1); box('white', 6.4, 58.8, 5.4, 1.1, .4, 5); box('white', 10.4, 58.8, 5.4, 1.1, .4, 5); post('stonedark', 6.4, 54.8, 4.2, 8, 3)
    ball('white', 0, 84.4, 0, 6.4, 6); column('white', 0, 86, 0, 1.2, 9); ball('bloom', 0, 95.6, 0, 1.8)
    garden(k, 34, 34, 9)
    return { parts: k.parts, materials: { roof: '#fff6e4', glass: '#3f9fd0', band: '#7cc8e8', deck: '#4f8f6a' }, params: { roof: '#fff6e4' } }
  },
  // Landmark 81: a bundle of glass tubes, each a little higher than the last, and a crown of light.
  landmark81() {
    const k = kit(), { block, box, column, ball } = k
    block('stone', 0, 0, 0, 38, 1.4, 38); block('white', 0, 1.4, 0, 31, 6, 31); block('glass', 0, 2, 0, 31.8, 4, 31.8); block('white', 0, 7, 0, 32.6, 1.2, 32.6)
    const tube = (x, z, h, w = 7.6) => {
      block('glass', x, 8, z, w, h, w)
      for (let y = 12; y < 8 + h; y += 4) block('band', x, y, z, w + .3, 1, w + .3)
      for (const a of [-1, 1]) { block('gold', x + a * w / 2, 8, z + w / 2, .9, h + 1.4, .9); block('gold', x + w / 2, 8, z + a * w / 2, .9, h + 1.4, .9) }
      block('white', x, 8 + h, z, w + .8, 1.2, w + .8)
    }
    for (const [x, z, h] of [[-7.6, -7.6, 62], [0, -7.6, 84], [7.6, -7.6, 58], [-7.6, 0, 72], [0, 0, 98], [7.6, 0, 74], [-7.6, 7.6, 46], [0, 7.6, 66], [7.6, 7.6, 38]]) tube(x, z, h)
    block('glass', 0, 107, 0, 5, 8, 5); block('gold', 0, 114, 0, 5.8, 1.2, 5.8); column('white', 0, 115, 0, 1.6, 12); ball('gold', 0, 127.6, 0, 2.2)
    garden(k, 38, 38, 10)
    return { parts: k.parts, materials: { roof: '#fff6e4', glass: '#3c8fc6', band: '#86cdec', gold: '#ffd56a' }, params: { roof: '#fff6e4' } }
  },
}
Object.assign(models, require('./landmarks-vn')(kit))
// How much a building grows on the big plot, [across, up], and how far back it stands. Those of landmarks-vn.js have their size.
const LOT = 81
const grown = { khue: [1.75, 1.75, -4], pagoda: [1.62, 1.62, -4], bridge: [1.65, 1.65, -3], market: [1.32, 1.5, -3], church: [1.36, 1.36, -3], bitexco: [1.62, 1.14, -5], landmark81: [1.5, 1.02, -5] }
const scaled = (parts, [k, up, back]) => parts.map((p) => {
  // A turned part keeps its proportions; an upright one stretches with the building.
  const turned = p.rotate?.some((v) => v % 90), lying = p.rotate && !turned
  return { ...p, at: [p.at[0] * k + back, p.at[1] * up, p.at[2] * k + back], size: turned || lying ? p.size.map((v) => v * (turned ? (k + up) / 2 : k)) : [p.size[0] * k, p.size[1] * up, p.size[2] * k] }
})
// The garden round every landmark: paving, lawns along the two open sides, clipped trees, beds and lamps.
function court(k, bare) {
  const { block, ball, column } = k, w = LOT, edge = w / 2
  block('kerb', 0, -1.4, 0, w, 1.4, w); block('pave', 0, 0, 0, w - 1.6, .5, w - 1.6)
  if (bare) return
  for (const turn of [0, 1]) {
    const at = (a, b) => turn ? [b, a] : [a, b], put = (m, a, b, y, l, h, d) => { const [x, z] = at(a, b); block(m, x, y, z, turn ? d : l, h, turn ? l : d) }
    for (let o = -4; o < 5; o += 4) put('joint', 0, edge - 5 + o, .5, 11, .15, .5)
    for (const s of [-1, 1]) {
      put('lawn', s * 22, edge - 5.6, .5, 28, .5, 9); put('hedge', s * 22, edge - 1.8, .8, 28, 2, 1.6)
      for (let i = 0; i < 3; i++) { const [x, z] = at(s * (12.5 + i * 9.5), edge - 6); column('wood', x, .8, z, 1.4, 4.4); ball('hedge', x, 8, z, 6.6, 6.4); ball('leaf', x + .6, 10, z + .6, 4.4, 3.4) }
      for (let i = 0; i < 6; i++) { const [x, z] = at(s * (9.6 + i * 4.6), edge - 9.6); ball(['bloom', 'gold', 'white'][i % 3], x, 1.9, z, 1.9) }
      const [x, z] = at(s * 7, edge - 3); column('dark', x, .5, z, 1, 9); ball('glow', x, 10.4, z, 2.8)
    }
  }
}
const courts = { kerb: '#b59f8a', pave: '#ead9bb', joint: '#c9b08c', lawn: '#8fcb58', wood: '#7a4a30', hedge: '#4f9a3a', glow: '#ffe9a0' }
const art = (parts, materials) => ({ kind: 'model', parts, materials: { ...base, ...courts, ...materials } })
const out = {}
for (const [key, make] of Object.entries(models)) {
  const m = make(), k = kit(), parts = grown[key] ? scaled(m.parts, grown[key]) : m.parts
  court(k)
  out['lm-' + key] = { art: art([...k.parts, ...parts], { ...m.materials }), params: m.params, mast: m.mast }
  // The same picture with those parts in a colour nothing else has.
  // Only real glass is lit at night: not a river, nor a blue pot.
  Object.defineProperty(out, 'glass-' + key, { value: { art: art([...k.parts, ...parts], { ...m.materials, glass: '#ff00ff', band: '#ff00ff', glassblue: '#ff00ff' }), params: m.params } })
  if (m.keep) Object.defineProperty(out, 'keep-' + key, { value: { art: art([...k.parts, ...parts], { ...m.materials, ...Object.fromEntries(m.keep.map((v) => [v, '#ff00ff'])) }), params: m.params } })
}
// The plot while it waits, and while it is dug: a pit with piles, heaps and a crane.
function site(work) {
  const k = kit(), { block, box, ball } = k, edge = LOT / 2
  court(k, true)
  if (!work) {
    // Cleared ground behind a rope of red and white, with what the builders left ready.
    block('soil', 0, .5, 0, LOT - 6, .5, LOT - 6)
    for (const [x, z, w, d] of [[-14, -10, 26, 18], [16, 8, 24, 20], [-8, 20, 18, 10], [20, -22, 16, 12]]) block('soildark', x, 1, z, w, .2, d)
    const e = edge - 5
    for (let o = -e; o <= e + .1; o += e / 3) for (const [x, z] of [[o, e], [e, o], [o, -e], [-e, o]]) { block('crane', x, .5, z, 1.7, 10, 1.7); block('awning', x, 10.5, z, 1.7, 1.8, 1.7) }
    for (const y of [5.4, 9]) for (let n = 0; n < 36; n++) { const o = -e + (n + .5) * e / 18, m = n % 2 ? 'white' : 'awning', sag = -Math.sin((n % 6 + .5) / 6 * Math.PI) * 1.1; for (const t of [-e, e]) { box(m, o, y + sag, t, e / 18 + .1, 1.4, .6); box(m, t, y + sag, o, .6, 1.4, e / 18 + .1) } }
    for (const x of [-8, 8]) block('wood', x, .5, 22, 1.6, 15, 1.6)
    box('white', 0, 16, 22.8, 25, 11, 1); box('awning', 0, 19, 23.5, 20, 1.7, .4); box('dark', 0, 15.8, 23.5, 16, 1.2, .4); box('dark', 0, 13, 23.5, 12, 1.2, .4)
    for (let y = 0; y < 3; y++) for (let x = 0; x < 4 - y; x++) block('brick', -25 + x * 5 + y * 2.5, 1 + y * 2.6, -8, 4.6, 2.4, 8)
    for (const z of [-26, -22.5, -19]) box('wood', 6, 2.6, z, 26, 3, 3); box('wood', 6, 5.4, -24, 26, 3, 3); box('wood', 6, 5.4, -20.6, 26, 3, 3)
    ball('soildark', 22, 1, 4, 17, 13, 14); ball('stonedark', -22, 1, 14, 12, 8, 10); block('stone', 16, 1, 22, 9, 5, 6); block('stone', 17, 6, 22, 7, 4, 5)
    for (const [x, z] of [[-15, 27], [27, -8]]) { block('awning', x, 1, z, 4.6, .8, 4.6); k.add('cone', 'awning', x, 4.6, z, 3.4, 7, 3.4); k.column('white', x, 4, z, 2.5, 1.4) }
    return { art: art(k.parts, { awning: '#d9472f', soil: '#c08a58', soildark: '#a8764a', crane: '#f0b429', brick: '#cf6a48' }), params: {} }
  }
  block('soil', 0, .5, -4, 68, .5, 60); block('stonedark', -2, 1, -6, 54, 2.4, 46)
  for (const x of [-22, -11, 0, 11, 20]) for (const z of [-24, -13, -2, 9]) { block('stone', x, 3, z, 3, 10, 3); box('awning', x, 14.4, z, .7, 3.4, .7) }
  ball('soil', -26, 1, 31, 15, 12, 11); ball('stonedark', 24, 1, 32, 13, 9, 10); block('wood', 2, .5, 32, 11, 3.6, 4); block('wood', 2, 4.1, 32, 9, 2, 3)
  const X = 30, Z = -30
  for (const x of [-2, 2]) for (const z of [-2, 2]) block('crane', X + x, 0, Z + z, 1.1, 88, 1.1)
  for (let y = 3; y < 88; y += 5) { block('crane', X, y, Z + 2, 4.4, .8, .8); block('crane', X + 2, y, Z, .8, .8, 4.4) }
  box('crane', X - 18, 89, Z, 62, 2.4, 2.2); box('stonedark', X + 11, 86.6, Z, 6, 5, 5); block('white', X, 83, Z + 2.4, 5, 5.4, 5); box('dark', X - 34, 76, Z, .6, 26, .6); block('stone', X - 34, 58, Z, 9, 5, 5)
  return { art: art(k.parts, { soil: '#a8764a', crane: '#f0b429', awning: '#d9472f' }), params: {} }
}
out['lm-empty'] = site(false); out['lm-dig'] = site(true)
// The pedestal of the chief. The game puts the resident on it, in stone. `top` is where the feet go.
{
  // As wide as a house.
  const k = kit(), { block, ball, box } = k, w = 22
  block('kerb', 0, -1.4, 0, w, 1.4, w); block('pave', 0, 0, 0, w - 1.2, .5, w - 1.2)
  block('stone', 0, .5, 0, 16.5, 1.5, 16.5); block('stonedark', 0, 2, 0, 13.5, 1.5, 13.5)
  block('roof', 0, 3.5, 0, 9.6, 10, 9.6); block('stone', 0, 13.5, 0, 12, 2, 12); box('gold', 0, 8.6, 5, 6, 4.4, .6); box('gold', 5, 8.6, 0, .6, 4.4, 6)
  for (const [x, z] of [[-9, 9], [9, 9], [9, -9]]) { ball('hedge', x, 2.2, z, 3.8, 4); ball('bloom', x + .5, 3.8, z + .8, 1.8) }
  out['lm-plinth'] = { art: art(k.parts, { roof: '#b8342c' }), params: { roof: '#b8342c' }, top: 15.5 }
}
module.exports = out
// For town-models.js. Not listed among the landmarks.
Object.defineProperty(out, 'tools', { value: { kit, base, courts } })
