// More landmarks of Vietnam, drawn at the size of the big plot: the building has x and z from -40 to 29,
// the lawns of the court lie in front of it. `keep` names the greens that do not turn with the seasons. Front is +z (lower left), the side that shows is +x (lower right).
module.exports = (kit) => {
  const { sin, cos, PI, max, min, round, floor } = Math
  const pine = (k, x, z, h = 20) => { k.column('wood', x, .5, z, 2, 6); for (let i = 0; i < 3; i++) k.add('cone', i % 2 ? 'pine' : 'pinedark', x, 6 + h * (.22 + i * .25), z, h * (.56 - i * .13), h * .46, h * (.56 - i * .13)) }
  const sea = (k, spots) => { k.block('water', -5.5, .5, -5.5, 68, 1.2, 68); for (const [x, z, w] of spots) k.box('ripple', x, 1.9, z, w, .3, 1) }
  const green = { pine: '#4f9a52', pinedark: '#3b7d49' }
  return {
    // Quảng trường Lâm Viên, Đà Lạt: the bud of an artichoke and a wild sunflower, both of glass.
    lamvien() {
      const k = kit(), { block, ball, post, column, disc } = k
      post('plaza', -5, .7, -5, 66, .8); post('joint', -5, 1.2, -5, 56, .3); post('plaza', -5, 1.4, -5, 53, .3)
      for (const [x, z, h] of [[-35, -35, 26], [-35, -22, 22], [-22, -35, 23], [-36, -9, 19], [-8, -36, 21], [24, -36, 17], [-36, 26, 16]]) pine(k, x, z, h)
      // the sunflower: a hall of glass, two rings of petals round a brown heart
      const fx = -17, fz = 15
      post('stone', fx, 1.8, fz, 28, 1.6); post('glass', fx, 6, fz, 21, 8); for (let i = 0; i < 16; i++) { const a = i * PI / 8; block('white', fx + 10.6 * cos(a), 2, fz + 10.6 * sin(a), 1, 8, 1) }
      post('gold', fx, 10.4, fz, 23, 1.4)
      for (const [n, from, far, lift, off, m] of [[10, 7, 19.5, 3, 0, 'petal'], [10, 6, 15.5, 6.5, .5, 'petallight']]) for (let i = 0; i < n; i++) {
        const a = (i + off) * 2 * PI / n
        for (let j = 0; j < 8; j++) { const f = j / 7, r = from + (far - from) * f, w = [5, 7, 8.4, 8.8, 8.2, 6.8, 4.8, 2.6][j]; ball(j < 2 ? 'petaldark' : m, fx + r * cos(a), 11.8 + lift * f, fz + r * sin(a), w, 2.2, w) }
      }
      ball('heart', fx, 15.5, fz, 15, 9, 15); for (let i = 0; i < 26; i++) { const r = 1.3 * i ** .5, a = i * 2.4; ball(i % 2 ? 'seed' : 'petaldark', fx + r * cos(a), 20 - r * r * .045, fz + r * sin(a), 1.5) }
      // the bud: rings of scales that close to a point
      const bx = 13, bz = -14
      post('stone', bx, 1.8, bz, 28, 1.6); post('glass', bx, 4.6, bz, 19, 5)
      // Broad petals in four rows, each a pale face on a dark rim, closing over a blush of violet.
      ball('budglass', bx, 25, bz, 23, 40, 23)
      for (let row = 0; row < 5; row++) for (let i = 0; i < 6; i++) {
        const a = (i + (row % 2) / 2) * PI / 3 + .26, r = [8.6, 9.6, 8.4, 6, 3][row], w = [13, 14, 13, 10.4, 7][row], y = 12 + row * 8.2, h = [19, 21, 21, 19, 17][row], c = cos(a), d = sin(a)
        ball('budglass', bx + r * c, y, bz + r * d, w + 1.6, h + 1.4, w + 1.6); ball(row % 2 ? 'bud' : 'budlight', bx + (r + .9) * c, y + .3, bz + (r + .9) * d, w, h, w)
        ball('budtip', bx + (r + 1.6) * c * .93, y + h * .33, bz + (r + 1.6) * d * .93, w * .62, h * .3, w * .62); block('budglass', bx + (r + 1 + w / 2) * c, y - h * .22, bz + (r + 1 + w / 2) * d, .9, h * .42, .9)
      }
      k.add('cone', 'violet', bx, 56.4, bz, 5, 8, 5)
      // hydrangeas of the town of flowers
      for (const [x, z] of [[14, 14], [20, 9], [9, 20], [24, 3], [3, 25], [19, 18]]) { ball('hedge', x, 2.4, z, 6, 4.4); for (const [a, b, m] of [[-1.4, 1, 'violet'], [1.5, .6, 'blue'], [.4, -1.6, 'rose'], [.2, 2, 'violet']]) ball(m, x + a, 4.4, z + b, 2.6, 2.4) }
      return { keep: ['bud', 'budlight', 'budtip', 'budglass'], parts: k.parts, materials: { ...green, roof: '#ffc928', plaza: '#f1e3c8', petal: '#ffc21f', petallight: '#ffdc4a', petaldark: '#ee9320', heart: '#9a5227', seed: '#c9782f', bud: '#6dbb4e', budlight: '#8ed05c', budtip: '#c4ea86', budglass: '#3f8a4c', violet: '#a77be0', blue: '#7fa4f0', rose: '#f39bc8', glass: '#6fc6e0' }, params: { roof: '#ffc928' } }
    },
    // Ga Đà Lạt: three steep gables like the peaks of Langbiang, stripes of coloured glass, and the old steam train.
    station() {
      const k = kit(), { block, box, ball, disc, arch, hip, column } = k, Z = -14
      for (const [x, z, h] of [[-36, -36, 24], [-24, -37, 20], [10, -37, 21], [25, -36, 18]]) pine(k, x, z, h)
      block('stone', -5, .5, Z, 68, 1.6, 27); block('wall', -5, 2, Z, 64, 13, 20); block('trim', -5, 2, Z, 64.6, 2, 20.6); block('white', -5, 14.4, Z, 65.6, 1.2, 21.6)
      hip('roof', -5, 15.4, Z, 68, 9, 25)
      for (const x of [-31, -21, 11, 21]) { box('white', x, 8.6, Z + 10.2, 6.4, 6.6, .6); box('glass', x, 8.6, Z + 10.5, 5, 5.2, .6); box('white', x, 8.6, Z + 10.9, .6, 5.2, .4) }
      for (const z of [Z - 6, Z + 1, Z + 7]) { box('white', 27.2, 8.6, z, .6, 6.6, 4.4); box('glass', 27.5, 8.6, z, .6, 5.2, 3.2) }
      for (const [x, w, h] of [[-26, 19, 21], [16, 19, 21], [-5, 25, 32]]) {
        const y = 12, mid = w > 20, F = Z + (mid ? 13 : 12)
        block('wall', x, 2, Z + 3, w - 4, y - 2, mid ? 20 : 18)
        k.add('roof', 'roof', x, y + h / 2, Z + 2, w + 3, h, mid ? 24 : 22); k.add('roof', 'wall', x, y + h / 2 - 1.4, Z + 3, w - 2, h - 4, mid ? 24 : 22); box('gold', x, y + h + .4, Z + 2, 1.6, 1.4, mid ? 25 : 23)
        const panes = ['glassred', 'glassgold', 'glassblue', 'glassgold', 'glassred'], n = mid ? 5 : 3
        for (let i = 0; i < n; i++) { const o = i - (n - 1) / 2, tall = (mid ? 13 : 10) - Math.abs(o) * 3.4; block('white', x + o * 3, y + (mid ? 0 : 1), F + 1.9, 2.6, tall + 1, .6); block(panes[mid ? i : i + 1], x + o * 3, y + (mid ? .4 : 1.4), F + 2.2, 1.8, tall, .6) }
        if (mid) { disc('white', x, y + 18.4, F + 2, 7, 0); disc('dark', x, y + 18.4, F + 2.1, 5.6, 0); disc('white', x, y + 18.4, F + 2.3, 4.8, 0); box('dark', x, y + 19.4, F + 3, .8, 2.4, .4); box('dark', x + .9, y + 18.4, F + 3, 2, .8, .4) }
      }
      for (const x of [-10, -5, 0]) { arch('white', x, 2, 1.2, 4.4, 9, 0); arch('dark', x, 2, 1.6, 3.2, 7.8, 0) }
      block('white', -5, 11.2, 2, 21, 1.2, 4.4)
      // the train, on its rails before the platform
      block('gravel', -5, .5, 17, 68, .8, 13); for (let x = -37; x < 29; x += 4) block('wood', x, 1.2, 17, 1.8, .5, 11); for (const s of [-3.4, 3.4]) block('steel', -5, 1.6, 17 + s, 68, .9, .9)
      const wheel = (x, s) => { disc('dark', x, 4.4, 20.8, s, 0); disc('red', x, 4.4, 21, s - 1.8, 0) }
      block('dark', 13, 4.4, 17, 24, 1.8, 8); k.add('cylinder', 'engine', 16, 10.4, 17, 8, 17, 8, { rotate: [0, 0, 90] }); for (const x of [10, 15, 20]) k.add('cylinder', 'gold', x, 10.4, 17, 8.5, .8, 8.5, { rotate: [0, 0, 90] })
      disc('red', 24.6, 10.4, 17, 7, 1); disc('gold', 25.2, 10.4, 17, 2.6, 1); block('red', 26, 2.4, 17, 2, 3.4, 9)
      column('engine', 20.6, 13.6, 17, 3, 6); column('gold', 20.6, 19, 17, 4.2, 1.4); ball('gold', 14.4, 15, 17, 3)
      block('engine', 4.4, 5.6, 17, 8.4, 12, 9); box('glassgold', 4.4, 13.6, 21.6, 4.6, 4, .5); block('red', 4.4, 17.4, 17, 10.4, 1.6, 11)
      for (const x of [21, 15.4, 9.8, 4]) wheel(x, 5.4)
      for (const x of [-10, -28]) { block('dark', x, 4.4, 17, 17, 1.4, 8); block('red', x, 5.6, 17, 16, 5, 9); block('cream', x, 10.6, 17, 16, 5.6, 9); block('roof', x, 16, 17, 17.4, 1.8, 10.4); for (const o of [-5.4, 0, 5.4]) box('glass', x + o, 13.2, 21.6, 3.8, 3.4, .5); for (const o of [-5, 5]) wheel(x + o, 4.6) }
      for (const [x, y, z, s] of [[19.4, 24, 16.6, 4.4], [16.6, 28.6, 16, 5.8], [12.4, 33, 15, 7]]) ball('smoke', x, y, z, s)
      return { parts: k.parts, materials: { ...green, roof: '#c9573a', roofdark: '#a8432f', wall: '#ffd873', trim: '#e2a44a', glassred: '#e8604c', glassgold: '#ffcf4d', glassblue: '#58b4e6', gravel: '#b9a48e', steel: '#8b90a0', engine: '#3f5a54', red: '#c8392f', smoke: '#f4f1ec', cream: '#fff0cc' }, params: { roof: '#c9573a', roofdark: '#a8432f' } }
    },
    // Tháp Rùa: the old tower on its islet in Hoàn Kiếm lake, the red bridge, and the turtle.
    turtle() {
      const k = kit(), { block, box, ball, arch, hip, disc, column } = k, X = -8, Z = -13
      sea(k, [[-30, 6, 7], [18, -6, 6], [-26, -30, 6], [20, -28, 7], [2, 12, 8], [-12, 10, 5], [24, 8, 4]])
      ball('lawnrich', X, 1.6, Z, 46, 5, 38); ball('lawnlight', X, 2.6, Z, 38, 5, 30); block('stonedark', X, 4, Z, 31, 1.6, 23)
      const tier = (y, w, h, d, n, m) => {
        block('old', X, y, Z, w, h, d); block('olddark', X, y + h, Z, w + 2.4, 1.6, d + 2.4); block('moss', X, y + h + 1.6, Z, w + 1.4, .7, d + 1.4)
        for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * w / n; arch('olddark', X + o, y, Z + d / 2, w / n * .78, h - 1, 0); arch('dark', X + o, y, Z + d / 2 + .3, w / n * .56, h - 2, 0) }
        for (let i = 0; i < m; i++) { const o = (i - (m - 1) / 2) * d / m; arch('olddark', X + w / 2, y, Z + o, d / m * .78, h - 1, 1); arch('dark', X + w / 2 + .3, y, Z + o, d / m * .56, h - 2, 1) }
      }
      tier(5.6, 27, 14, 19, 3, 2); tier(21.4, 21, 11.5, 14, 3, 2); block('old', X, 35, Z, 13, 9, 10); disc('olddark', X, 39.6, Z + 5, 6, 0); disc('dark', X, 39.6, Z + 5.3, 4.4, 0); disc('olddark', X + 6.6, 39.6, Z, 6, 1); disc('dark', X + 6.9, 39.6, Z, 4.4, 1)
      hip('roof', X, 44, Z, 18, 7, 15, true); ball('old', X, 52, Z, 2.4, 3.4)
      for (const [x, z, s] of [[-25, -22, 9], [9, -25, 8], [-24, 0, 6]]) { column('wood', x, 3, z, 1.8, 6); ball('hedge', x, 11, z, s, s * .9); ball('leaf', x + 1, 13, z + 1, s * .6, s * .5) }
      // Thê Húc bridge
      const rise = (x) => 4 + 6.4 * sin(PI * (x + 39) / 67)
      for (let x = -38; x <= 28; x += 2) { const y = rise(x); block('red', x, y, 20, 2.1, 1.3, 7.4); for (const s of [-3.4, 3.4]) { box('redlight', x, y + 4.4, 20 + s, 2.1, .9, .8); if (!((x + 38) % 4)) block('red', x, y + 1, 20 + s, .9, 3.6, .9) } if (!((x + 38) % 8)) for (const s of [-2.6, 2.6]) block('reddark', x, 1, 20 + s, 1.2, y - .6, 1.2) }
      // the turtle, with a small sword of gold on its back
      const tx = 17, tz = -7
      ball('shell', tx, 4, tz, 12, 8.4, 11); for (const [a, b] of [[0, 0], [2.8, 2.2], [-2.8, 2.2], [2.6, -2.6], [-2.8, -2.2]]) ball('shelllight', tx + a, 7.6 - (a || b ? .8 : 0), tz + b, 2.8, 1.7, 2.8)
      ball('skin', tx + 5.4, 5.4, tz + 5, 6.4, 6.2); for (const [a, b] of [[8, 5], [5.6, 7.6]]) { ball('white', tx + a, 6.8, tz + b, 2.2); ball('dark', tx + a + .5, 6.9, tz + b + .5, 1.3) }
      for (const [x, z] of [[-3, 6.4], [6.4, -3], [-6, 1]]) ball('skin', tx + x, 2.2, tz + z, 4.2, 1.9, 4.2)
      box('gold', tx - .6, 9.6, tz, 7, .9, .9); box('gold', tx - 3, 9.6, tz, .9, .9, 3)
      for (const [x, z] of [[-31, -14], [-14, 13], [24, -30]]) { box('leaf', x, 2, z, 4.6, .5, 3.8); ball('bloom', x + .6, 3.6, z, 2.8) }
      return { keep: ['shell', 'shelllight', 'skin'], parts: k.parts, materials: { roof: '#8a7a68', roofdark: '#6c5f55', old: '#efe0bd', olddark: '#c4ae88', moss: '#8fae62', water: '#4fae8e', ripple: '#a5e2c0', lawnrich: '#6fae48', lawnlight: '#93cc5c', red: '#d63a2c', redlight: '#f0563c', reddark: '#9c2c2a', shell: '#5f8a3c', shelllight: '#9cc458', skin: '#a9cf6a' }, params: { roof: '#8a7a68', roofdark: '#6c5f55' } }
    },
    // Ngọ Môn: the gate of the citadel of Huế, with the pavilion of the five phoenixes.
    ngomon() {
      const k = kit(), { block, box, arch, hip, column, ball } = k, Z = -16
      block('stone', -5, .5, -8, 68, 1.2, 46)
      const wall = (x, z, w, d) => { block('brick', x, 1.6, z, w, 14, d); block('brickdark', x, 1.6, z, w + .8, 1.6, d + .8); block('cream', x, 15, z, w + 1.2, 1.2, d + 1.2); for (let o = -w / 2; o <= w / 2 + .1; o += w / round(w / 4)) block('cream', x + o, 16.2, z + d / 2, 1.3, 3, 1.3); for (let o = -d / 2; o <= d / 2 + .1; o += d / round(d / 4)) block('cream', x + w / 2, 16.2, z + o, 1.3, 3, 1.3); box('green', x, 18.8, z + d / 2, w + 1, .9, 1); box('green', x + w / 2, 18.8, z, 1, .9, d + 1) }
      wall(-5, Z, 62, 20); wall(-31, 5, 12, 23); wall(21, 5, 12, 23)
      for (const [x, w, h] of [[-15, 6, 9.6], [-5, 7.6, 11.4], [5, 6, 9.6]]) { arch('cream', x, 1.6, Z + 10, w + 2, h + 1.4, 0); arch('dark', x, 1.6, Z + 10.4, w, h, 0) }
      block('gold', -5, 13.4, Z + 10.4, 9, 1.4, .6); arch('cream', 27, 1.6, 5, 7, 9.6, 1); arch('dark', 27.4, 1.6, 5, 5, 8.2, 1)
      // the pavilion
      const hall = (x, z, w, d, y, h, m) => { block('wood', x, y, z, w - 4, h, d - 4); for (const s of [-1, 1]) { const n = max(2, round(w / 5)); for (let i = 0; i < n; i++) column('red', x + (i / (n - 1) - .5) * (w - 1.4), y, z + s * (d / 2 - .7), 1.5, h); const m2 = max(2, round(d / 5)); for (let i = 0; i < m2; i++) column('red', x + s * (w / 2 - .7), y, z + (i / (m2 - 1) - .5) * (d - 1.4), 1.5, h) } box('gold', x, y + h - .6, z + d / 2, w, 1.2, .8); box('gold', x + w / 2, y + h - .6, z, .8, 1.2, d); hip(m, x, y + h, z, w + 6, 5.4, d + 6, true) }
      hall(-5, Z, 50, 14, 16.2, 8, 'green'); hall(-5, Z, 26, 11, 28.6, 6.4, 'roof'); box('gold', -5, 40.4, Z, 12, 1.2, 1.2); ball('gold', -5, 41.8, Z, 2.4)
      for (const x of [-31, 21]) { hall(x, 9, 9, 9, 16.2, 6, 'green'); ball('gold', x, 28, 9, 2) }
      for (const x of [-20, -10, 0, 10]) { const s = x === -20 || x === 10 ? 1 : .9; column('stonedark', x, 1.6, 12, 4, 2); ball('pot', x, 5.4, 12, 4.4 * s, 4); ball('hedge', x, 10, 12, 6 * s, 5.4); ball('bloom', x + 1.4, 11.6, 13.6, 2) }
      return { keep: ['green', 'greendark'], parts: k.parts, materials: { roof: '#f0a929', roofdark: '#cf8420', green: '#4fa06a', greendark: '#397f58', brick: '#b5705a', brickdark: '#8d5549', cream: '#ffe9bd', red: '#b8302a', wood: '#7a3a2c', pot: '#3f7fb5' }, params: { roof: '#f0a929', roofdark: '#cf8420' } }
    },
    // Cầu Rồng: the golden dragon over the river Hàn, breathing fire.
    dragon() {
      const k = kit(), { block, box, ball, column } = k, Z = -8
      sea(k, [[-28, 12, 7], [-6, 18, 9], [14, 14, 7], [-18, -32, 7], [16, -30, 8], [22, 22, 6], [-32, 24, 5]])
      for (const x of [-32, -10, 12]) { block('stone', x, 1, Z, 5, 9, 15); block('stonedark', x, 1, Z, 7.4, 2.4, 18) }
      block('white', -5.5, 9.6, Z, 69, 2, 20); block('road', -5.5, 11.4, Z, 69, .5, 17); for (let x = -36; x < 28; x += 5) for (const s of [-5.4, 5.4]) block('white', x, 11.8, Z + s, 2.6, .2, .6)
      for (const s of [-9.4, 9.4]) { box('white', -5.5, 14.4, Z + s, 69, .8, .8); for (let x = -39; x < 29; x += 4) block('white', x, 11.6, Z + s, .8, 3, .8) }
      for (const [x, s, m] of [[-20, 5.6, 'bloom'], [2, 5.6, 'blue'], [-29, -5.6, 'white']]) { block(m, x, 12.2, Z + s, 6, 2.4, 3.4); block('glass', x - .4, 14.6, Z + s, 3.4, 1.6, 3) }
      // the body, a chain that dives below the road twice
      const way = (f) => [-37 + 55 * f, 19 + 13 * sin(f * PI * 5 - 1.1) * (1 - .15 * f) + 6 * f * f, Z]
      for (let i = 0; i <= 110; i++) { const f = i / 110, [x, y, z] = way(f), s = 3 + 6.4 * min(1, f * 2.4); ball(i % 6 < 3 ? 'scale' : 'scalelight', x, y, z, s, s, s); if (y > 13 && i % 5 === 0) k.add('cone', 'fin', x, y + s * .62, z, 2.4, 4.4, 2.4) }
      for (const [a, b] of [[-2.6, 3], [-3.6, -.6], [-1, 5]]) ball('fin', -37 + a * .6, way(0)[1] + b, Z, 2.8, 4, 2)
      // the head, turned a little to us: large eyes, a round snout and a smile
      const hx = 17, hy = 33, turn = .62, put = (m, f, y, o, ...size) => ball(m, hx + f * cos(turn) - o * sin(turn) * -1, hy + y, Z + f * sin(turn) - o * cos(turn), ...size)
      ball('scale', 17, 26, Z, 9.4, 12, 9.4); put('scalelight', 0, .6, 0, 16, 15, 16); put('belly', 6.4, -3.4, 0, 11.5, 7.6, 11.5); put('scalelight', 6.2, -1.2, 0, 11.6, 5.6, 11.6)
      for (const q of [-1, 1]) {
        put('white', 5.4, 4, q * 4, 5.4, 6.8, 5.4); put('dark', 7, 4, q * 4, 3.6, 5, 3.6); put('white', 8.4, 5.4, q * 4 + .7, 1.3)
        put('dark', 11.4, -.6, q * 2, 1.1); put('blush', 8.4, -1.8, q * 4.8, 2.2, 1.6, 2.2); put('dark', 11.6, -4, q * 1.2, 1.2, .8, 1.2)
        for (let j = 0; j < 4; j++) put('fin', -1 - j * 1.2, 7.4 + j * 1.9, q * (3.6 + j * .8), 3 - j * .45, 3.2)
        for (let j = 0; j < 3; j++) put('fin', -3 - j * .8, .6 + j * 1.2, q * (8 + j * 1.4), 4 - j * .8, 5 - j, 3.4)
      }
      put('fin', -1, 8.6, 0, 3.4, 4, 3.4); put('fin', -4.4, 7.4, 0, 3.4, 4.4, 3.4); put('fin', -7, 4.6, 0, 3.4, 4.4, 3.4)
      const blaze = (m, near, x, y, size) => ball(m, hx + 10 + x + near, hy + y, Z + 4 + near, size)
      for (const [x, y, size] of [[2.4, -4.2, 3], [5, -3.8, 4.4], [8.4, -2.8, 6], [12.4, -.8, 7.6], [16, 2.6, 6.4], [18, 6.4, 4], [12.4, 3.6, 4], [8, 1.2, 3]]) blaze('fire', 0, x, y, size)
      for (const [x, y, size] of [[3.6, -4, 2.6], [6.4, -3.2, 3.6], [9.6, -2, 4.6], [13, 0, 5], [15.6, 2.6, 3.6]]) blaze('spark', 1.6, x, y, size)
      // a small boat on the river
      block('wood', -14, 1.6, 21, 11, 2.2, 5); block('cream', -14, 3.8, 21, 6, 3, 4); block('bloom', -14, 6.8, 21, 7.4, .9, 5.4)
      return { parts: k.parts, materials: { roof: '#ffc233', scale: '#f5a81f', scalelight: '#ffc93c', belly: '#ffe79a', fin: '#f0702c', road: '#6f7486', blue: '#4d8fe0', blush: '#ff9a7a', fire: '#ff7a2c', flame: '#ff9d2e', spark: '#ffe36a' }, params: { roof: '#ffc233' } }
    },
    // Cầu Vàng: a ribbon of gold among the pines of Bà Nà, carried by two hands of stone.
    golden() {
      const k = kit(), { block, box, ball } = k
      block('hilllight', -5.5, .5, -5.5, 68, 1, 68)
      for (const [x, z, s, h] of [[-26, -26, 30, 16], [8, -28, 36, 12], [-28, 6, 24, 10], [14, -4, 26, 8], [-6, 10, 34, 8]]) { ball('hill', x, .5, z, s, h, s * .9); ball('hilllight', x - 1, h * .18, z - 1, s * .8, h * .8, s * .7) }
      for (const [x, z, h] of [[-35, -34, 24], [-20, -36, 27], [0, -37, 23], [20, -36, 22], [-37, -16, 21], [-37, 16, 15], [26, -22, 18]]) pine(k, x, z, h)
      const Y = 25, bend = (x) => -14 + 15 * sin(PI * (x + 39) / 67)
      const limb = (m, points, from, to) => { const n = 9; for (let p = 0; p + 1 < points.length; p++) for (let i = 0; i <= n; i++) { const f = i / n, g = (p + f) / (points.length - 1), s = from + (to - from) * g; ball(m, ...points[p].map((v, j) => v + (points[p + 1][j] - v) * f), s) } }
      for (const X of [-21, 10]) {
        const z = bend(X)
        limb('rock', [[X + 1, 0, z + 2], [X + .5, 9, z + 1.4], [X, 16, z]], 10.4, 12.6); ball('rock', X, 18, z - 1, 23, 10, 14); ball('rocklight', X, 20, z + 1, 19, 6, 11)
        // four fingers rise behind the bridge and bend over it, the thumb holds the front
        for (let i = 0; i < 4; i++) { const x = X - 9.6 + i * 6.4, up = [15, 21, 22, 16][i], lean = (i - 1.5) * .9; limb(i % 2 ? 'rock' : 'rocklight', [[x, 18, z - 5.4], [x + lean, 25 + up * .4, z - 9.4], [x + lean * 1.6, 25 + up * .8, z - 8.4], [x + lean * 1.8, 25 + up, z - 5]], 6, 4.4); ball('nail', x + lean * 1.8, 25 + up + .4, z - 3.6, 3, 3.4, 2.6) }
        limb('rocklight', [[X + 9, 17, z + 4], [X + 12, 23, z + 7.6], [X + 10.4, 30, z + 7.8], [X + 8, 35, z + 6.4]], 6.4, 4.2)
        for (const [a, b, c] of [[-4, 6, 6], [4, 4, 6.4], [-6, 15, 6]]) ball('mossy', X + a, b, z + c, 4.4, 3, 2.4)
      }
      for (let x = -39; x <= 28; x += 1) { const z = bend(x); block('deck', x, Y, z, 1.6, 1.4, 8.4); for (const s of [-1, 1]) { block('gold', x, Y - .4, z + s * 4.2, 1.7, 2.2, .9); box('gold', x, Y + 6, z + s * 4.2, 1.7, .9, .9); if (!((x + 39) % 3)) block('goldlight', x, Y + 1, z + s * 4.2, .7, 5, .7) } }
      for (const [x, m] of [[-30, 'bloom'], [-6, 'glass'], [-3, 'white'], [20, 'violet']]) { const z = bend(x); block(m, x, Y + 1.4, z, 2, 4, 2); ball('cream', x, Y + 6.8, z, 2.4); ball('dark', x - .3, Y + 7.6, z - .3, 2.3, 1.6) }
      for (const [x, z, s] of [[-30, 20, 10], [-14, 25, 8], [20, 14, 9], [25, 6, 7], [2, 24, 7]]) { ball('mist', x, 2.4, z, s, 3.6, s * .7); ball('mist', x + s * .4, 2, z - 1, s * .6, 2.6, s * .5) }
      for (const [x, z] of [[-20, 24], [10, 23], [24, 20], [-34, 24]]) { ball('hedge', x, 2, z, 5, 3.6); ball('violet', x + 1, 3.8, z + 1, 2.2); ball('gold', x - 1.2, 3.6, z + 1.2, 1.8) }
      return { parts: k.parts, materials: { ...green, roof: '#ffc233', gold: '#ffc72e', goldlight: '#ffe07a', deck: '#c98d4e', rock: '#b1a99b', rocklight: '#d2cbbb', nail: '#e6dfcf', mossy: '#83a65c', hill: '#63a84a', hilllight: '#7fc05a', mist: '#f3f7f8', violet: '#a77be0' }, params: { roof: '#ffc233' } }
    },
    // Tháp Bà Ponagar: Cham towers of brick on their hill in Nha Trang.
    ponagar() {
      const k = kit(), { block, box, ball, arch, column } = k
      block('stonedark', -5, .5, -9, 66, 2.4, 58); block('hillside', -5, 2.8, -11, 62, 3, 52); block('stone', -5, 5.6, -13, 56, 1.2, 46)
      const tower = (x, z, w, h) => {
        const y = 6.8
        block('brickdark', x, y, z, w + 3, 2, w + 3); block('brick', x, y + 2, z, w, h * .4, w); for (const o of [-.36, 0, .36]) { block('bricklight', x + o * w, y + 2, z + w / 2, w * .1, h * .4, .8); block('bricklight', x + w / 2, y + 2, z + o * w, .8, h * .4, w * .1) }
        // the porch with its pointed arch
        block('brick', x, y, z + w / 2 + 1.6, w * .5, h * .27, 4); k.add('pyramid', 'bricklight', x, y + h * .27 + h * .08, z + w / 2 + 1.6, w * .62, h * .16, 5); arch('dark', x, y, z + w / 2 + 3.6, w * .26, h * .22, 0)
        arch('bricklight', x + w / 2 + .4, y + 3, z, w * .4, h * .28, 1); arch('brickdark', x + w / 2 + .8, y + 3, z, w * .24, h * .22, 1)
        let at = y + 2 + h * .4, s = w
        for (let i = 0; i < 3; i++) {
          block('bricklight', x, at, z, s + 1.8, 1.4, s + 1.8); const t = s * .76, tall = h * (.15 - i * .025)
          block('brick', x, at + 1.4, z, t, tall, t); for (const a of [-1, 1]) for (const b of [-1, 1]) { block('brick', x + a * s * .44, at + 1.4, z + b * s * .44, s * .13, tall * .5, s * .13); k.add('pyramid', 'bricklight', x + a * s * .44, at + 1.4 + tall * .5 + tall * .25, z + b * s * .44, s * .17, tall * .5, s * .17) }
          arch('brickdark', x, at + 1.4, z + t / 2, t * .34, tall * .8, 0); arch('brickdark', x + t / 2, at + 1.4, z, t * .34, tall * .8, 1)
          at += 1.4 + tall; s = t
        }
        block('bricklight', x, at, z, s + 1.2, 1.2, s + 1.2); k.add('pyramid', 'brick', x, at + 1.2 + h * .08, z, s, h * .16, s); ball('gold', x, at + 1.8 + h * .16, z, 1.8, 2.6)
      }
      tower(-12, -20, 21, 58); tower(15, -22, 14, 37); tower(-31, -2, 10, 26)
      // the columns of the old hall, and the stairs up to them
      for (const z of [-1, 7]) for (let i = 0; i < 5; i++) { const x = -18 + i * 7.6; block('brickdark', x, 6.6, z, 4.4, 1.4, 4.4); column('brick', x, 8, z, 3.4, 10 - (i * 3 + z) % 4 * .6) }
      for (let i = 0; i < 7; i++) block('stone', -3, .5, 24 - i * 1.6, 13, 1 + i * .9, 1.7)
      for (const [x, z, s] of [[24, -4, 9], [22, 8, 7], [-34, 12, 6], [27, -32, 8]]) { column('wood', x, 5, z, 1.6, 9); ball('hedge', x, 16, z, s, s * .8); ball('leaf', x + 1, 18, z + 1, s * .6, s * .4) }
      for (const [x, z] of [[-26, 14], [-20, 15], [8, 15], [14, 14], [20, 14]]) { ball('hedge', x, 7, z, 4.4, 3); ball('rose', x + .8, 8.4, z + .8, 2.6, 2); ball('rose', x - 1.4, 8, z + 1, 1.8) }
      return { parts: k.parts, materials: { roof: '#d0714a', brick: '#cf7048', bricklight: '#e79465', brickdark: '#a34f3c', hillside: '#8fbf57', rose: '#f36fa4' }, params: { roof: '#d0714a' } }
    },
    // Vịnh Hạ Long: islands of limestone, and a junk with sails the colour of brick.
    halong() {
      const k = kit(), { block, box, ball, column, arch } = k
      sea(k, [[-20, 22, 8], [6, 24, 9], [24, 12, 6], [-34, 12, 6], [22, -14, 6], [-2, 6, 7], [26, 26, 5], [-30, 27, 5]])
      const isle = (x, z, w, h, seed) => {
        ball('foam', x, 1.6, z, w * 1.16, 1.4, w * 1.1)
        // A bundle of spires, the highest in the middle, each with its own green cap.
        const spires = [[0, 0, 1, .56], [-.3, .14, .72, .4], [.28, .2, .6, .42], [.16, -.3, .8, .4], [-.2, -.26, .62, .38], [.02, .36, .42, .4], [.42, -.06, .36, .3], [-.44, -.04, .4, .3]]
        spires.forEach(([a, b, tall, wide], i) => {
          const X = x + a * w, Z = z + b * w, H = h * tall * (1 + .08 * sin(seed * 3 + i * 2)), r = w * wide, m = ['rock', 'rocklight', 'rockdark'][(i + seed) % 3]
          ball(m, X, H * .42, Z, r, H * 1.06, r); ball('rockdark', X + r * .1, H * .2, Z + r * .1, r * 1.08, H * .5, r * 1.08); ball(m, X - r * .06, H * .5, Z + r * .1, r * .8, H * .7, r * .9)
          ball(i % 2 ? 'bush' : 'bushlight', X, H * .86, Z, r * .86, H * .24, r * .86); ball('bush', X + r * .22, H * .74, Z + r * .2, r * .66, H * .18, r * .66); ball('bushlight', X - r * .3, H * .6, Z + r * .34, r * .36, H * .1, r * .3)
        })
      }
      isle(-26, -26, 21, 47, 1); isle(-3, -30, 19, 36, 2); isle(17, -29, 17, 43, 3); isle(-31, 0, 14, 25, 4); isle(24, -6, 9, 15, 5); arch('dark', -26, 1.6, -15.4, 6, 7, 0)
      // the junk
      const X = -3, Z = 9
      for (let i = 0; i < 5; i++) block(i < 3 ? 'wood' : 'woodlight', X, 1.4 + i * 1.3, Z, 21 + i * 2.2, 1.4, 6.4 + i * .7)
      block('wood', X - 11, 7.8, Z, 7, 4, 8); block('cream', X - 3, 7.6, Z, 9, 4, 6); block('wood', X - 3, 11.4, Z, 10.4, 1, 7.4); block('wood', X + 13, 7.6, Z, 5, 2, 6); for (const o of [-6, -3, 0]) box('dark', X + o, 9.8, Z + 3.1, 1.6, 1.8, .4)
      for (const [o, h, w] of [[-9, 21, 11], [1, 28, 14], [10.4, 19, 10]]) {
        column('wood', X + o, 7, Z, 1.2, h + 3)
        for (let i = 0; i < 9; i++) { const f = i / 8, s = w * (1 - .62 * f ** 1.6); box(i % 2 ? 'sail' : 'saillight', X + o - w * .12 + w * .1 * f, 12 + f * (h - 5), Z + .9, s, (h - 5) / 8 + .1, 1); box('saildark', X + o - w * .12 + w * .1 * f, 12 + f * (h - 5) - (h - 5) / 17, Z + 1.3, s, .5, .8) }
      }
      box('red', X + 3, 38.6, Z, 4, 2.4, .5)
      for (const [x, z] of [[20, 20], [-24, 18]]) { block('wood', x, 1.6, z, 8, 1.6, 3.4); block('woodlight', x, 3, z, 9, .8, 4); ball('cream', x, 6.4, z, 2.2); block('bloom', x, 3.6, z, 2, 2, 2); k.add('cone', 'straw', x, 8, z, 4.4, 2, 4.4) }
      return { parts: k.parts, materials: { roof: '#c9573a', water: '#36b3b4', ripple: '#a8efe4', foam: '#8fe3dc', rock: '#a39c94', rockdark: '#857f80', rocklight: '#bfb7aa', bush: '#4d9a48', bushlight: '#78bd4e', wood: '#7c4a32', woodlight: '#a86a42', sail: '#cc5a35', saillight: '#e27a45', saildark: '#9d4030', straw: '#ecd08a', red: '#dc2f2a' }, params: { roof: '#c9573a' } }
    },
    // Cột cờ Lũng Cú: the flag at the northern tip, on the Dragon mountain among fields of buckwheat.
    lungcu() {
      const k = kit(), { block, box, ball, post, disc, column } = k, X = -9, Z = -13
      block('hilllight', -5.5, .5, -5.5, 68, 1, 68)
      for (const [x, z, s, h] of [[X, Z, 46, 34], [-26, -20, 26, 22], [10, -24, 26, 20], [-20, 6, 26, 14], [8, 0, 24, 13]]) { ball('rock', x, 1, z, s, h * 1.5, s); ball('hill', x - 1, h * .12, z - 1, s * .97, h * 1.42, s * .95) }
      for (const [x, y, z, s] of [[-22, 9, 1, 7], [4, 9, -2, 7], [-2, 12, 2, 6], [-28, 14, -10, 6], [12, 12, -16, 7], [-14, 13, 4, 5]]) ball('rock', x, y, z, s, s * 1.1, s)
      for (const [x, z, h] of [[-36, -34, 21], [25, -35, 19], [22, -18, 15], [-36, -6, 15]]) pine(k, x, z, h)
      // steps up the slope
      for (let i = 0; i < 13; i++) block('stone', X + 3, .5, 23 - i * 1.9, 7, 1.4 + i * 1.62, 2.1)
      // the tower, eight sides on a ring of bronze drums
      post('stonedark', X, 23.4, Z, 25, 2.4); post('stone', X, 26.6, Z, 20, 4); for (let i = 0; i < 8; i++) { const a = i * PI / 4 + PI / 8, x = X + 9.6 * cos(a), z = Z + 9.6 * sin(a); ball('bronze', x, 27, z, 4.4, 4.4, 4.4); ball('gold', x + cos(a) * 1.4, 27, z + sin(a) * 1.4, 2.4, 2.4, 2.4) }
      post('cream', X, 41, Z, 12, 25); for (const y of [30, 41, 52]) post('stone', X, y, Z, 13.6, 1.6); for (const y of [35.6, 46.4]) { block('dark', X, y - 2, Z + 6, 2, 4, .6); block('dark', X + 6, y - 2, Z, .6, 4, 2) }
      post('stonedark', X, 54, Z, 16, 2); for (let i = 0; i < 12; i++) { const a = i * PI / 6; block('cream', X + 7.2 * cos(a), 55, Z + 7.2 * sin(a), 1, 3, 1) } post('stone', X, 58.2, Z, 15.6, .9)
      column('white', X, 55, Z, 1.4, 34); ball('gold', X, 89.6, Z, 2.4)
      // The game draws the cloth, so that it can wave: from the mast to the right, [x, y, z, across, down].
      const mast = [X + .5, 88.4, Z - .5, 31, 21]
      for (const [x, z, w, d] of [[-29, 21, 15, 9], [16, 18, 18, 9], [21, 6, 10, 11]]) { block('soil', x, 1.4, z, w, .8, d); for (let i = 0; i < 26; i++) ball(['pinkbloom', 'rose', 'white'][i % 3], x + ((i * 7) % 26 / 26 - .48) * w, 3, z + ((i * 11) % 26 / 26 - .48) * d, 2.2) }
      return { mast, parts: k.parts, materials: { ...green, roof: '#d9281f', bronze: '#b8803a', rock: '#9a938e', hill: '#67a84c', hilllight: '#83c05a', soil: '#8f6a48', pinkbloom: '#f7a8cf', rose: '#e77fb4' }, params: { roof: '#d9281f' } }
    },
    // Tượng Phật nằm, núi Tà Cú: the white Buddha at rest on the mountain.
    buddha() {
      const k = kit(), { block, ball, box, post } = k, Z = -2
      block('hilllight', -5.5, .5, -5.5, 68, 1, 68)
      for (const [x, z, s, h] of [[-26, -28, 30, 34], [0, -32, 34, 46], [17, -29, 22, 30]]) { ball('hill', x, 1, z, s, h, s * .7); ball('hilllight', x - 2, h * .1, z, s * .8, h * .84, s * .55) }
      for (const [x, z, h] of [[-37, -22, 19], [-12, -24, 22], [12, -24, 21], [26, -20, 17], [-37, -34, 24], [27, -36, 22]]) pine(k, x, z, h)
      // the terrace and a row of lotus petals
      block('stone', -5.5, 1, Z + 1, 66, 2.4, 27); block('white', -5.5, 3.4, Z, 62, 3.6, 21); block('gold', -5.5, 7, Z, 63, 1, 22)
      for (let i = 0; i < 13; i++) { const x = -34 + i * 4.75; ball(i % 2 ? 'petal' : 'petallight', x, 5.6, Z + 11, 4.8, 5, 2.4) } for (let i = 0; i < 4; i++) ball(i % 2 ? 'petal' : 'petallight', 26, 5.6, Z - 7 + i * 4.75, 2.4, 5, 4.8)
      // the body lies on its right side, face to us
      const flow = (m, from, to, n) => { for (let i = 0; i <= n; i++) { const f = i / n, v = from.map((a, j) => a + (to[j] - a) * f); ball(m, ...v) } }
      flow('marble', [-14, 14.6, Z, 13, 15, 13], [-2, 13.6, Z, 11.6, 12.6, 12], 8); flow('marble', [-2, 13.6, Z, 11.6, 12.6, 12], [6, 14.2, Z, 12.6, 13.6, 12.6], 6); flow('marble', [6, 14.2, Z, 12.6, 13.6, 12.6], [21, 11, Z, 6.6, 6.6, 8], 10)
      ball('marble', 23.6, 11, Z + 1, 4, 5.4, 6.4); ball('fold', 23.8, 9.6, Z + 2.6, 4, 2.4, 4.4)
      // the left arm along the side, the hand on the thigh
      flow('marblelight', [-13, 18.6, Z + 3.4, 7, 7, 7], [-2, 19, Z + 3, 5, 5, 5], 7); flow('marblelight', [-2, 19, Z + 3, 5, 5, 5], [8.6, 19.4, Z + 3, 4, 3.6, 4.4], 7)
      for (let i = 0; i < 6; i++) flow('fold', [-9 + i * 4.6, 16.6 - i * .5, Z + 6 - i * .2, 1, 1, 1], [-10.6 + i * 4.7, 12, Z + 6 - i * .34, 1, 1, 1], 6)
      // head on the right hand, on a cushion
      ball('cushion', -29, 10, Z, 14, 5, 14); ball('cushion', -29, 13, Z, 11, 4, 11); flow('marblelight', [-20, 10.6, Z + 4, 6, 5, 6], [-28, 15, Z + 4, 5, 4, 5], 6)
      ball('marblelight', -20, 17, Z, 7, 8, 8); ball('hair', -28.6, 24, Z - 1.6, 11.6, 14.6, 12); ball('hair', -34.4, 26, Z - 1.6, 5.4, 6, 6)
      for (let i = 0; i < 16; i++) { const a = 1.2 + i * .27; ball('hairlight', -28.4 + 5.9 * cos(a), 24.4 + 6.8 * sin(a), Z + 3 - (i % 2) * 2.2, 1.5) }
      ball('marblelight', -25.4, 23, Z + 1, 12.4, 13, 12); ball('marblelight', -25, 29.6, Z, 5.4, 2, 2.6)
      for (const y of [20.4, 25.8]) for (const o of [-1, 0, 1]) box('soft', -25.6 - Math.abs(o) * .5, y + o, Z + 7 - Math.abs(y - 23 + o) * .22, .8, 1.1, .8)
      for (const o of [-1, 0, 1]) box('lip', -21.6 - Math.abs(o) * .5, 23 + o, Z + 6.2, .8, 1.1, .8)
      // offerings before the terrace
      block('stonedark', -5, 1, 19, 9, 4, 5); post('gold', -5, 6.6, 19, 5, 3); for (const o of [-1, 0, 1]) box('wood', -5 + o, 9.6, 19, .5, 4, .5); ball('smoke', -4.4, 13.4, 19, 2.4, 3); ball('smoke', -3.4, 17, 18.6, 3.2, 3.6)
      for (const x of [-26, -17, 7, 16]) { post('pot', x, 2.6, 19, 4.4, 3); ball('hedge', x, 5.6, 19, 5, 3.4); ball('petal', x - .8, 7.4, 19.4, 2.8, 3); ball('petallight', x + 1.4, 7, 20, 2.2, 2.4) }
      return { parts: k.parts, materials: { ...green, roof: '#fffaf0', marble: '#f4eee2', marblelight: '#fffaf0', fold: '#d8cfc3', hair: '#e2d8ca', hairlight: '#f3ebde', cushion: '#e8a23c', lip: '#cf8f7c', soft: '#7d675f', petal: '#f58db0', petallight: '#ffc0d3', pot: '#b5533c', smoke: '#f1eeea', hill: '#5fa348', hilllight: '#7fbe58' }, params: { roof: '#fffaf0' } }
    },
    // Chùa Thiên Mụ: the tower of seven floors above the Perfume river, Huế.
    thienmu() {
      const k = kit(), { block, box, ball, post, arch, hip, column } = k, X = -7, Z = -14
      block('hilllight', -5.5, .5, -5.5, 68, 1, 68); block('water', -5.5, .7, 23, 68, 1, 11); for (const [x, z] of [[-26, 24], [-2, 26], [18, 22]]) box('ripple', x, 1.9, z, 7, .3, .9)
      for (const [x, z, h] of [[-36, -36, 26], [-24, -36, 22], [8, -37, 24], [24, -34, 22], [25, -18, 16], [-37, -20, 18]]) pine(k, x, z, h)
      block('stone', -5.5, 1, -12, 58, 2.6, 46); block('stonedark', -5.5, 1, 11.4, 58, 1.4, 2); for (let i = 0; i < 4; i++) block('stone', X, .8, 18 - i * 1.7, 17, 1 + i * .7, 1.8)
      post('stonedark', X, 5, Z, 32, 3); post('stone', X, 7.4, Z, 28, 2)
      let y = 8.4
      for (let i = 0; i < 7; i++) {
        const s = 22 - i * 2.1, h = 9.6 - i * .5
        post(i % 2 ? 'wall' : 'walllight', X, y + h / 2, Z, s, h); for (let j = 0; j < 8; j++) { const a = j * PI / 4 + PI / 8; column('trim', X + s * .49 * cos(a), y, Z + s * .49 * sin(a), 1.3, h) }
        arch('trim', X, y, Z + s / 2 - .2, s * .36, h * .8, 0); arch('dark', X, y, Z + s / 2 + .2, s * .24, h * .68, 0); arch('trim', X + s / 2 - .2, y, Z, s * .36, h * .8, 1); arch('dark', X + s / 2 + .2, y, Z, s * .24, h * .68, 1)
        y += h; post('roofdark', X, y + .4, Z, s + 5, 1.1); post('roof', X, y + 1.4, Z, s + 3, 1.2); y += 2
      }
      k.add('cone', 'roof', X, y + 2.6, Z, 10, 6, 10); ball('gold', X, y + 6.4, Z, 3); column('gold', X, y + 6, Z, 1, 6)
      // the two small pavilions and the gate posts
      for (const x of [-28, 15]) { block('wall', x, 3.6, 2, 9, 8, 9); arch('dark', x, 3.6, 6.6, 4.4, 6.6, 0); arch('dark', x + 4.6, 3.6, 2, 4.4, 6.6, 1); hip('roof', x, 11.6, 2, 14, 5.4, 14, true); ball('gold', x, 18, 2, 2) }
      for (const x of [-18, 4]) { block('wall', x, 3.6, 9, 3, 13, 3); block('trim', x, 16, 9, 4.2, 1.2, 4.2); ball('bloom', x, 19, 9, 3.4, 4) }
      block('wood', 14, 1.6, 26, 13, 2, 4.4); block('roofdark', 13, 6, 26, 8, 1.2, 5); for (const x of [10, 16]) block('wood', x, 3, 26, .8, 3.4, 4); ball('gold', 21, 4, 26, 2.4)
      for (const [x, z] of [[-31, 10], [20, 10], [-12, 8], [-1, 8]]) { ball('hedge', x, 5, z, 4.6, 3.4); ball('gold', x + 1, 6.6, z + 1, 2) }
      return { parts: k.parts, materials: { ...green, roof: '#b06a45', roofdark: '#8a4f3b', wall: '#eab58d', walllight: '#f3c69f', trim: '#fbe6c4', hilllight: '#83c05a' }, params: { roof: '#b06a45', roofdark: '#8a4f3b' } }
    },
    // Tượng Chúa Kitô Vua, Vũng Tàu: open arms above the sea.
    christ() {
      const k = kit(), { block, box, ball, post, arch } = k, X = -8, Z = -12
      sea(k, [[-30, 22, 8], [20, 18, 8], [24, -8, 6], [4, 27, 7]])
      for (const [x, z, s, h] of [[X, Z, 54, 24], [-26, -24, 26, 22], [12, -26, 28, 22], [-24, 4, 24, 13], [8, 4, 26, 12]]) { ball('rock', x, 1, z, s, h * .8, s * .92); ball('hill', x - 1, h * .16, z - 1, s * .94, h * 1.1, s * .86) }
      for (const [x, z, h] of [[-36, -34, 18], [24, -34, 17], [20, -14, 13], [-35, -12, 14]]) pine(k, x, z, h)
      for (let i = 0; i < 12; i++) block('stone', X, 1, 21 - i * 1.9, 9, 1.2 + i * 1.2, 2.1); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const z = 18 - i * 5.6; ball('hedge', X + s * 7.4, 5 + i * 3.4, z, 4.4, 4); ball(i % 2 ? 'gold' : 'bloom', X + s * 7.6, 7 + i * 3.4, z + 1, 2) }
      block('stone', X, 13, Z, 26, 3, 22); block('stonedark', X, 16, Z, 21, 1.4, 18); block('cream', X, 17.4, Z, 16, 10, 14); block('stone', X, 27.4, Z, 18, 1.6, 16); arch('gold', X, 17.4, Z + 7, 6, 8.6, 0); arch('dark', X, 17.4, Z + 7.4, 4.4, 7.4, 0); arch('glass', X + 8, 18.4, Z, 5, 7, 1)
      // the statue
      for (let i = 0; i < 26; i++) { const f = i / 26, flare = f < .25 ? (.25 - f) * 10 : 0; k.post('marble', X, 29.5 + i, Z, 11 - f * 1.4 + flare, 1.1) }
      // o goes to the right of the picture, f towards us.
      const at = (m, f, y, o, ...size) => ball(m, X + (f + o) * .707, 64 + y, Z + (f - o) * .707, ...size)
      for (const o of [-3, 0, 3]) for (let i = 0; i < 10; i++) at('fold', 5 - Math.abs(o) * .24 - i * .06, -33 + i * 1.9, o * (1.1 - i * .03), 1, 2.6, 1)
      for (let i = 0; i < 13; i++) at('marblelight', 4.8 - Math.abs(i - 6) * .12, -11 - i * .9, -4 + i * .7, 2.4)
      for (const q of [-1, 1]) { for (let i = 0; i <= 12; i++) { const f = i / 12; at('marblelight', 0, -9.6 + f * 1.4, q * (3 + f * 17), 5.6 - f, 6 - f * 1.6, 5.6 - f); if (i > 1 && i < 11) at('marble', -.4, -12.4 + f * 3, q * (3 + f * 15), 3.6, 7 - f * 4, 3.6) } at('face', .4, -8, q * 21.6, 3.6, 2.6, 3.6) }
      at('marblelight', 0, -7.6, 0, 10, 6.4, 10)
      for (let i = 0; i < 44; i++) { const a = i * PI / 22; at('gold', -3.4, 1.4 + 8.6 * sin(a), 7.8 * cos(a), 1.3) }
      at('hair', -1.2, 1, 0, 10.4, 11, 10.4); for (const q of [-1, 1]) at('hair', .4, -3.4, q * 4.2, 3.4, 8.4, 3.4); at('face', 2, -.6, 0, 8, 9, 8); at('hair', 1, 4, 0, 8.4, 4, 8.4); at('hair', 3.8, -4.6, 0, 4, 2.4, 4)
      for (const q of [-1, 1]) at('soft', 6, -.2, q * 1.8, .9, 1.3, .9)
      block('white', 18, 1.6, 22, 11, 2.4, 5); block('bloom', 17, 4, 22, 5, 2.4, 4); ball('white', -28, 3, 24, 3, 2); ball('white', 24, 3, 2, 3, 2)
      return { parts: k.parts, materials: { ...green, roof: '#fffaf0', marble: '#f1ebdf', marblelight: '#fffaf0', fold: '#d6cdc2', skin: '#fff3e2', face: '#fff8ee', hair: '#dccbb4', soft: '#8d7468', rock: '#a59b92', hill: '#63a84a' }, params: { roof: '#fffaf0' } }
    },
    // Nhà rông Kon Tum: a roof of thatch like the blade of an axe, on stilts.
    rong() {
      const k = kit(), { block, box, ball, post, column } = k, X = -7, Z = -10
      block('soil', -5.5, .5, -5.5, 68, 1, 68); for (const [x, z, w, d] of [[-30, -28, 18, 20], [20, -26, 16, 24], [-28, 20, 20, 14], [18, 20, 20, 14]]) block('grass', x, 1.2, z, w, .4, d)
      for (const [x, z, h] of [[-36, -36, 22], [24, -37, 21], [-37, 2, 16]]) pine(k, x, z, h)
      for (const x of [-10, 0, 10]) for (const z of [-17, -8.5, 0, 8.5, 17]) column('wooddark', X + x, 1.4, Z + z, 2, 10)
      block('wood', X, 11, Z, 28, 1.8, 42); block('woodlight', X, 12.6, Z, 23, 9, 36); for (let z = -15; z <= 15; z += 5) block('wooddark', X + 11.6, 12.6, Z + z, .8, 9, 1); for (let x = -9; x <= 9; x += 4.5) block('wooddark', X + x, 12.6, Z + 18.2, 1, 9, .8)
      block('dark', X, 12.8, Z + 18.4, 5.4, 7.6, .8); for (const z of [-9, 9]) block('dark', X + 11.8, 15, Z + z, .8, 4.4, 4.4)
      k.add('roof', 'roof', X, 44, Z, 30, 46, 46);
      for (let i = 0; i < 7; i++) for (const s of [-1, 1]) box(i % 2 ? 'thatch' : 'roofdark', X + s * (67 - 23.6 - i * 4.8) * .327, 23.6 + i * 4.8, Z, 1.1, 1.3, 46.4)
      for (const [y, m] of [[58, 'red'], [61, 'white'], [64, 'dark']]) for (const s of [-1, 1]) box(m, X + s * (67 - y) * .33 + s * .4, y, Z, 1.2, 1.4, 46.6)
      box('red', X, 67.4, Z, 2, 2, 47); for (let i = 0; i < 12; i++) box(i % 2 ? 'gold' : 'white', X, 69, Z - 22 + i * 4, .9, 2.6, 2); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) ball('gold', X, 68 + i * 1.9, Z + s * (23 + i * .8), 1.9 - i * .2)
      // gable: patterns of the weavers
      for (let i = 0; i < 6; i++) { const y = 27 + i * 5.4, w = 21 - i * 3.5; box(['red', 'dark', 'gold'][i % 3], X, y, Z + 23.4, w, 1.3, .8); for (let j = 0; j < w / 4 - 1; j++) box('white', X + (j - (w / 4 - 2) / 2) * 3.6, y + 2.4, Z + 23.4, 1.6, 1.6, .7, { rotate: [0, 0, 45] }) }
      for (let i = 0; i < 6; i++) block('woodlight', X, 1.4, 20 - i * 1.5, 7, 1.6 + i * 1.65, 1.6)
      // the pole of the feast, gongs, jars and a fire
      column('woodlight', 17, 1.4, 12, 1.6, 34); for (const [y, m] of [[12, 'red'], [18, 'white'], [24, 'gold'], [30, 'red']]) post(m, 17, y, 12, 2.8, 2); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) ball('gold', 17 + s * (1.6 + i * 1.6), 35 - i * i * .5, 12, 1.8)
      for (const x of [-30, -24]) { column('wooddark', x, 1.4, 17, 1.2, 10); } box('wooddark', -27, 11, 17, 9, 1.2, 1.2); for (const x of [-28.6, -25.4]) { k.add('cylinder', 'bronze', x, 7.4, 17.4, 4.2, 1, 4.2, { rotate: [90] }); ball('gold', x, 7.4, 18.2, 1.6) }
      for (const [x, z] of [[20, -6], [23, -2], [19, 0]]) { ball('pot', x, 3.6, z, 4.4, 5.4); post('dark', x, 6.6, z, 2, 1) }
      for (const [x, y, s, m] of [[4, 3, 5, 'fire'], [4, 5.4, 3.6, 'gold'], [4, 7.4, 2, 'fire']]) ball(m, x, y, 23, s); for (const a of [0, 60, 120]) box('wooddark', 4, 1.9, 23, 8, 1.2, 1.2, { rotate: [0, a, 0] })
      return { parts: k.parts, materials: { ...green, roof: '#c99a52', roofdark: '#a87a3c', thatch: '#ddb36a', wood: '#8a5a38', woodlight: '#b98450', wooddark: '#5f3f2e', soil: '#d3a873', grass: '#8cc45a', red: '#c93a2c', bronze: '#a9752f', pot: '#8f4f38', fire: '#ff7a2c' }, params: { roof: '#c99a52', roofdark: '#a87a3c' } }
    },
    // Chợ nổi Cái Răng: boats full of fruit, each with a pole that shows what it sells, Cần Thơ.
    floating() {
      const k = kit(), { block, box, ball, column } = k
      sea(k, [[-32, 26, 6], [-6, 26, 8], [26, -30, 6], [-34, -6, 6], [8, -34, 7], [26, 14, 5]])
      const boat = (x, z, w, hull, roofed, goods, sign) => {
        for (let i = 0; i < 4; i++) block(i === 3 ? 'woodlight' : hull, x, 1.2 + i * 1.3, z, w - 5 + i * 2, 1.4, 7 + i * .9)
        for (const s of [-1, 1]) for (let i = 0; i < 4; i++) block(hull, x + s * (w / 2 + i * 1.1), 3.4 + i * 1.1, z, 2.4, 2.4, 7 - i * 1.4)
        ball('white', x + w / 2 + 1.4, 5.4, z + 3.4, 2.6, 2.6, 1.6); ball('dark', x + w / 2 + 1.8, 5.4, z + 4.1, 1.4, 1.4, 1); block('red', x + w / 2 - 1.4, 3.6, z + 4.6, 5, 1.2, .5)
        if (roofed) { for (const a of [-1, 1]) for (const b of [-1, 1]) column('wood', x - w * .16 + a * 5, 6, z + b * 3.6, .9, 8); for (let i = 0; i < 5; i++) block(i % 2 ? 'thatch' : 'thatchdark', x - w * .16, 13.4 + i * .9, z, 14, 1, 10.4 - i * 1.9) }
        goods.forEach((m, n) => { const gx = x + w * .5 - 4 - n * 5.6; for (let i = 0; i < 9; i++) ball(m, gx + (i % 3 - 1) * 1.7, 6.6 + (i > 5 ? 1.8 : 0), z + (floor(i / 3) % 2 ? 1.6 : -1.4), 2.7) })
        // the pole
        const px = x + w * .28, top = 27; column('bamboo', px, 5, z - 2, .9, top - 5); sign.forEach((m, i) => { ball(m, px + (i % 2 ? 1.8 : -1.8), top - 2 - i * 2.4, z - 1.6, 3.2, 3.6); ball('leaf', px + (i % 2 ? 1.8 : -1.8), top - i * 2.4, z - 1.6, 1.8, 1.4) })
      }
      const person = (x, y, z, shirt) => { block(shirt, x, y, z, 2.8, 4, 2.4); ball('skin', x, y + 5.4, z, 3); k.add('cone', 'straw', x, y + 7.6, z, 5.6, 2.4, 5.6) }
      boat(-20, -27, 24, 'hullblue', true, ['orange', 'melon'], ['orange', 'orange', 'melon']); person(-14, 6, -26, 'violet')
      boat(14, -21, 22, 'hullred', true, ['melon', 'mango'], ['melon', 'mango', 'mango']); person(8, 6, -20, 'bloom')
      boat(-24, -6, 22, 'wood', false, ['pineapple', 'dragonfruit', 'mango'], ['pineapple', 'pineapple', 'pineapple']); person(-32, 6, -6, 'blue')
      boat(6, 2, 26, 'hullgreen', true, ['dragonfruit', 'orange'], ['dragonfruit', 'dragonfruit', 'orange']); person(0, 6, 3, 'gold')
      boat(-14, 18, 24, 'hullred', false, ['mango', 'melon', 'orange'], ['mango', 'melon', 'mango']); person(-23, 6, 18, 'violet')
      block('wood', 18, 1.6, 20, 12, 1.8, 4.4); for (const s of [-1, 1]) block('wood', 18 + s * 6.6, 2.8, 20, 3, 1.6, 3); person(15, 3, 20, 'bloom'); for (const [o, m] of [[2.4, 'bloom'], [4.6, 'gold'], [3.4, 'violet']]) ball(m, 16.6 + o, 4.6, 20, 2.8); box('woodlight', 11, 5, 21, .7, 9, .7, { rotate: [0, 0, 35] })
      for (const [x, z] of [[-36, -36], [27, -36], [27, 4]]) { for (const s of [-1, 0, 1]) for (let i = 0; i < 8; i++) ball(i % 2 ? 'hedge' : 'leaf', x + s * i * .8, 2 + i * 2.2 - (s ? i * i * .16 : 0), z + s * i * .3, 2, 2.6) }
      return { keep: ['melon', 'hullgreen'], parts: k.parts, materials: { roof: '#d9a24f', water: '#4aa9a0', ripple: '#a9e6d6', wood: '#7c4a32', woodlight: '#b07a48', hullblue: '#3f7fb5', hullred: '#c2503a', hullgreen: '#3f9468', thatch: '#e0b566', thatchdark: '#c4934a', bamboo: '#e6c874', orange: '#ff9630', melon: '#4f9a45', mango: '#ffc93a', pineapple: '#e8a530', dragonfruit: '#ec4f8c', skin: '#ffd9b0', straw: '#f2d791', violet: '#8a6fd0', blue: '#4d8fe0', red: '#dc3a2c' }, params: { roof: '#d9a24f' } }
    },
    // Mũi Cà Mau: the ship at the southern tip, its sail full, among mangroves.
    camau() {
      const k = kit(), { block, box, ball, column, disc } = k, X = -7, Z = -10
      sea(k, [[-30, 22, 8], [18, 20, 8], [24, -10, 5], [-4, 26, 7]])
      ball('mud', -12, 1.4, -14, 60, 3.4, 48); block('stone', X, 1.4, Z, 52, 2.2, 26); block('white', X, 3.4, Z, 50, .8, 24)
      const mangrove = (x, z, s) => { for (let i = 0; i < 5; i++) { const a = i * 1.257; for (let j = 0; j < 4; j++) ball('root', x + cos(a) * (3.4 - j) * s, 1.6 + j * 1.6 * s, z + sin(a) * (3.4 - j) * s, 1.3) } column('root', x, 5, z, 1.8, 6 * s); ball('hedge', x, 13 * s, z, 12 * s, 8 * s, 11 * s); ball('leaf', x + 1.4, 15.4 * s, z + 1, 8 * s, 5 * s, 7 * s) }
      for (const [x, z, s] of [[-34, -34, 1.2], [-20, -36, 1.3], [-2, -37, 1.1], [14, -36, 1.25], [26, -26, 1], [-37, -14, 1], [-36, 10, .8], [25, 4, .75]]) mangrove(x, z, s)
      // the hull, its prow to the sea
      for (let i = 0; i < 8; i++) { const w = 33 + i * 1.5; block(i > 5 ? 'white' : i > 4 ? 'red' : 'hull', X - 1, 4 + i * 1.5, Z, w, 1.6, 11 + i * .8) } for (let i = 0; i < 9; i++) block(i > 6 ? 'white' : i > 5 ? 'red' : 'hull', X + 17 + i * 1.25, 4 + i * 1.6, Z, 4, 1.8, 11 - i * .9)
      block('cream', X - 12, 16, Z, 11, 7, 9); block('white', X - 12, 23, Z, 13, 1.4, 11); for (const o of [-3.4, 0, 3.4]) box('glass', X - 12 + o, 19.8, Z + 4.7, 2.4, 3, .5); box('glass', X - 6.4, 19.8, Z, .5, 3, 5)
      // the sail
      column('white', X - 1, 15, Z, 2, 47); for (let i = 0; i < 40; i++) { const f = i / 39, w = 24 * (1 - f) ** .62 + 1.4; for (let j = 0; j < 4; j++) box(i % 10 > 7 ? 'sailblue' : 'sail', X + .4 + w * (j + .5) / 4, 18 + i * 1.06, Z + 2.2 * sin((j + .5) / 4 * PI) * (1 - f * .5), w / 4 + .3, 1.16, 1.2) }
      for (let i = 0; i < 24; i++) { const f = i / 23, w = 11 * (1 - f) + 1; box('sail', X - 2 - w / 2, 27 + i * 1.2, Z, w, 1.3, 1) }
      for (let i = 0; i < 5; i++) { const a = PI / 2 + i * 2 * PI / 5; for (let j = 0; j < 5; j++) { const r = j * .95, w = 2.8 - j * .5; box('gold', X + 9 + r * cos(a), 32 + r * sin(a), Z + 3.2, w, w, .8) } }
      box('flag', X + 2.4, 63, Z, 6, 4, .7)
      // the mark of the national coordinates
      block('stone', 14, 1.8, 14, 11, 1.8, 11); block('stonedark', 14, 3.6, 14, 7.4, 1.4, 7.4); k.add('pyramid', 'stone', 14, 8, 14, 6.4, 6.4, 6.4); disc('red', 14, 7, 16, 2.6, 0)
      for (const [x, z] of [[-26, 14], [-14, 16], [0, 15]]) { ball('mud', x, 2, z, 6, 2.2, 5); ball('crab', x, 3.6, z, 3.4, 2.4, 2.8); for (const s of [-1, 1]) { ball('crab', x + s * 2.2, 4.4, z + 1, 1.5); ball('dark', x + s * .8, 5, z + 1, .8) } }
      return { parts: k.parts, materials: { roof: '#fffaf0', mud: '#b08d66', root: '#8a5a42', hull: '#2f74b5', sail: '#fffaf0', sailblue: '#7cc0ea', red: '#dc3a2c', flag: '#dc2a1e', crab: '#f0683c', hedge: '#4f9a3a' }, params: { roof: '#fffaf0' } }
    },
    // Mù Cang Chải: terraces of ripe rice, a house on stilts and a buffalo.
    terraces() {
      const k = kit(), { block, box, ball, post, column } = k
      block('riceleaf', -5.5, .5, -5.5, 68, 1.4, 68)
      const steps = (x, z, r, n, up, seed) => { for (let i = 0; i < n; i++) { const f = i / n, s = r * (1 - f * .86), dx = x + sin(i * 1.3 + seed) * 1.4, dz = z + cos(i * 1.1 + seed) * 1.4, y = 1.8 + i * up, m = [['rice', 'ricelight'], ['riceleaf', 'riceyoung'], ['ricelight', 'rice']][(i + seed) % 3]
        for (const [a, b, q] of [[0, 0, 1], [s * .24, -s * .1, .82], [-s * .2, s * .16, .84]]) { post('earth', dx + a, y + up * .4, dz + b, s * 2 * q, up * .8); post(m[0], dx + a, y + up * .86, dz + b, s * 2 * q + .5, up * .3); post(m[1], dx + a, y + up * 1.02, dz + b, s * 2 * q - 2, .3) } } }
      steps(-15, -18, 26, 10, 2.8, 0); steps(14, -23, 18, 7, 2.6, 1); steps(-24, 13, 17, 4, 2.2, 2); steps(12, 10, 18, 4, 2.2, 0)
      for (const [x, z, h] of [[-37, -37, 24], [27, -37, 22], [28, -8, 14]]) pine(k, x, z, h)
      // clouds that rest on the slopes
      for (const [x, y, z, s] of [[-36, 20, -14, 9], [24, 21, -14, 9], [2, 27, -26, 8]]) { ball('mist', x, y, z, s, s * .5, s * .7); ball('mist', x + s * .5, y - .6, z + 1, s * .7, s * .4, s * .5); ball('mist', x - s * .5, y - .8, z, s * .6, s * .34, s * .5) }
      // the house on the highest terrace
      const y = 30; for (const a of [-3.4, 3.4]) for (const b of [-3, 3]) column('wood', -16 + a, y - 2, -19 + b, 1, 5); block('wood', -16, y + 3, -19, 10, 1, 9); block('woodlight', -16, y + 4, -19, 8, 5, 7); block('dark', -16, y + 4, -15.2, 2.6, 4, .5); k.hip('roof', -16, y + 9, -19, 13, 6, 12)
      // the buffalo and its small rider
      const bx = 13, by = 11.4, bz = 11
      ball('buffalo', bx, by + 4.4, bz, 11, 7.4, 7); for (const a of [-3, 3]) for (const b of [-1.8, 1.8]) column('buffalo', bx + a, by - .6, bz + b, 1.9, 4); ball('buffalo', bx + 6, by + 5.6, bz + 1.6, 5.8, 5.4, 5.4); ball('muzzle', bx + 8, by + 4.4, bz + 2.8, 3.6, 2.8, 3.6)
      for (const s of [-1, 1]) { ball('white', bx + 7.4 + (s > 0 ? -.8 : .9), by + 6.8, bz + 3 + (s > 0 ? 1.3 : -1), 1.5); ball('dark', bx + 7.8 + (s > 0 ? -.7 : .9), by + 6.8, bz + 3.5 + (s > 0 ? 1.3 : -1), 1); for (let i = 0; i < 4; i++) ball('horn', bx + 5.6 - s * i * .9, by + 8.4 + i * .8, bz + 1.6 + s * (1.6 + i * .9), 1.6 - i * .2) }
      block('blue', bx - 1, by + 7.8, bz, 3, 4, 2.8); ball('skin', bx - 1, by + 13.4, bz, 3.6); k.add('cone', 'straw', bx - 1, by + 15.8, bz, 6, 2.6, 6)
      for (const [x, yy, z] of [[-27, 12, 14], [-20, 12, 11]]) { block('violet', x, yy, z, 2.8, 4, 2.4); ball('skin', x, yy + 5.4, z, 3.2); ball('bloom', x, yy + 7, z, 3.2, 1.8) }
      return { keep: ['riceleaf', 'riceyoung'], parts: k.parts, materials: { ...green, roof: '#a87a4a', roofdark: '#8a5f3c', rice: '#eebc36', ricelight: '#ffd95a', riceleaf: '#8cc04a', riceyoung: '#b5d95c', earth: '#a8763f', mist: '#f6fafb', woodlight: '#b98450', buffalo: '#6d6673', muzzle: '#a79aa3', horn: '#e8dcc6', skin: '#ffd9b0', straw: '#f2d791', blue: '#3f6fc0', violet: '#7a5fc8' }, params: { roof: '#a87a4a', roofdark: '#8a5f3c' } }
    },
  }
}
