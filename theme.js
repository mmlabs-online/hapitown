// The square dressed for the season: leaves, hedges, roofs, paving and small things along the edges.
// Works on plain pixels, so Node can test it. What lies on the open floor is flat: everybody walks over it.
const townTheme = (() => {
  const W = 800, H = 450
  // The open floor of the picture, and how far the decorations may reach into it.
  const floor = { left: 22, right: 778, top: 64, bottom: 418 }
  const reach = 20
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  // Dark to light, replacing the greens of the picture.
  const leaves = {
    spring: [['#1d4a35', '#2f8048', '#58b054', '#97d765', '#d3f28c']],
    summer: [['#0f3f35', '#1b6c45', '#2f9247', '#57b446', '#97d24f']],
    autumn: [
      ['#5a2a1c', '#a9501f', '#dd8126', '#f4ae35', '#ffd968'],
      ['#4f1f1f', '#93301f', '#cf4f27', '#ee7c35', '#ffb45a'],
      ['#4b3a1b', '#8f7422', '#c9a42c', '#e8c944', '#fbe884'],
    ],
    winter: [['#1c3a48', '#35606b', '#79a5b0', '#d5e8f1', '#ffffff']],
  }
  const paving = { spring: ['#f8d9b0', 0.3], summer: ['#ffcf80', 0.3], autumn: ['#d99a5c', 0.3], winter: ['#dfe6ee', 0.42] }
  // The paving of the picture uses exactly these colours, so the floor can be swapped without touching anything on it.
  const tiles = new Set(['237,191,132', '223,169,119', '244,203,148', '225,174,121', '243,201,141'])
  const grounds = ['spring', 'summer', 'autumn', 'winter']
  const TILE = 128, BIT = 24
  // art: { ground, bits }, both { w, data }. The floor of the season, then small flat things, thicker near the edges.
  function lay(data, look, art) {
    const row = grounds.indexOf(look)
    if (row < 0) return
    const open = new Uint8Array(W * H)
    for (let i = 0; i < W * H; i++) {
      const at = i * 4, y = Math.floor(i / W)
      if (y < 44 || !tiles.has(data[at] + ',' + data[at + 1] + ',' + data[at + 2])) continue
      open[i] = 1
      const from = ((y % TILE) * art.ground.w + ((i % W) % TILE) + row * TILE) * 4
      for (let n = 0; n < 3; n++) data[at + n] = art.ground.data[from + n]
    }
    const roll = dice({ spring: 71, summer: 83, autumn: 97, winter: 61 }[look])
    const count = { spring: 170, summer: 70, autumn: 330, winter: 70 }[look]
    const placed = []
    for (let tries = 0; placed.length < count && tries < count * 12; tries++) {
      const x = floor.left + roll(floor.right - floor.left - BIT), y = floor.top + roll(floor.bottom - floor.top - BIT)
      const edge = Math.min(x - floor.left, floor.right - BIT - x, y - floor.top, floor.bottom - BIT - y)
      // The middle stays calm.
      if (roll(100) > Math.max(16, 100 - edge * 1.1)) continue
      if (placed.some(([a, b]) => Math.abs(a - x) < 14 && Math.abs(b - y) < 9)) continue
      placed.push([x, y])
      // Autumn is mostly leaves, with a chestnut or a twig here and there.
      const bit = look === 'autumn' && roll(100) < 90 ? roll(6) : roll(8), flip = roll(2)
      for (let v = 0; v < BIT; v++)
        for (let h = 0; h < BIT; h++) {
          const from = ((row * BIT + v) * art.bits.w + bit * BIT + (flip ? BIT - 1 - h : h)) * 4, alpha = art.bits.data[from + 3] / 255
          const to = (y + v) * W + x + h
          if (!alpha || !open[to]) continue
          for (let n = 0; n < 3; n++) data[to * 4 + n] = Math.round(data[to * 4 + n] * (1 - alpha) + art.bits.data[from + n] * alpha)
        }
    }
  }
  const ramps = Object.fromEntries(Object.entries(leaves).map(([k, list]) => [k, list.map((r) => r.map(rgb))]))
  const trees = [24, 244, 369, 468, 710, 767]
  function dice(seed) {
    return (n) => {
      seed = (seed * 16807) % 2147483647
      return Math.floor((seed * n) / 2147483647)
    }
  }
  const leafy = (r, g, b) => g > r + 8 && g >= b && g > 40
  const bloom = (r, g) => (r > 180 && g < r * 0.62) || (r > 130 && g < r * 0.4)
  function shade(ramp, light) {
    const at = Math.max(0, Math.min(3.999, ((light - 45) / 135) * 4))
    const i = Math.floor(at), k = at - i
    return ramp[i].map((v, n) => Math.round(v + (ramp[i + 1][n] - v) * k))
  }
  const lightOf = (r, g, b) => r * 0.3 + g * 0.59 + b * 0.11
  // Neighbouring trees get different autumn colours.
  function which(x, y) {
    if (y < 72 && x > 40 && x < 760) return trees.reduce((best, c, i) => (Math.abs(c - x) < Math.abs(trees[best] - x) ? i : best), 0)
    if (y > 416) return Math.floor(x / 90)
    return Math.floor((y + 16) / 31) + (x > 400 ? 1 : 0)
  }
  // The big tree by the sandpit flowers in summer only.
  function tree(data, look) {
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 20) continue
      let [r, g, b] = [data[i], data[i + 1], data[i + 2]]
      if (bloom(r, g)) {
        if (look === 'summer') continue
        ;[r, g, b] = [g, Math.round(r * 0.62), Math.round(b * 0.6)]
      } else if (!leafy(r, g, b)) continue
      // This tree is painted darker than the others.
      const c = shade(ramps[look][0], lightOf(r, g, b) * (look === 'summer' ? 1 : look === 'winter' ? 1.7 : 1.3))
      for (let n = 0; n < 3; n++) data[i + n] = c[n]
    }
  }
  function yard(data, look, art) {
    const source = data.slice()
    const at = (x, y) => (y * W + x) * 4
    const isLeaf = (x, y) => x >= 0 && y >= 0 && x < W && y < H && leafy(source[at(x, y)], source[at(x, y) + 1], source[at(x, y) + 2])
    const [tone, strength] = paving[look]
    const stone = rgb(tone)
    const dot = (x, y, color) => {
      if (x < 0 || y < 0 || x >= W || y >= H) return
      const i = at(x, y)
      rgb(color).forEach((v, n) => (data[i + n] = v))
    }
    const list = ramps[look]
    const crown = []
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const i = at(x, y)
        const [r, g, b] = [source[i], source[i + 1], source[i + 2]]
        if (leafy(r, g, b)) {
          const c = shade(list[which(x, y) % list.length], lightOf(r, g, b))
          for (let n = 0; n < 3; n++) data[i + n] = c[n]
          if (lightOf(r, g, b) > 90) crown.push([x, y])
        } else if (!art && y >= floor.top - 8 && y < floor.bottom + 8 && r > 200 && g > 150 && g < 215 && b > 90 && b < 170)
          for (let n = 0; n < 3; n++) data[i + n] = Math.round(source[i + n] + (stone[n] - source[i + n]) * strength)
        else if (look === 'winter' && y > 0) {
          // Snow on every ledge of the roofs and the fence.
          const up = at(x, y - 1), up2 = at(x, Math.max(0, y - 2))
          const roof = y < 34 && r > 150 && g < 105 && b < 95
          const rail = y > 428 && r > g + 30 && r > 110
          const same = (j) => Math.abs(source[j] - r) < 45 && Math.abs(source[j + 1] - g) < 45
          if ((roof && (y % 7 < 3 || !same(up))) || (rail && (!same(up) || !same(up2)))) dot(x, y, y % 2 ? '#e3eff7' : '#ffffff')
        }
      }
    if (art) lay(data, look, art)
    const roll = dice({ spring: 11, summer: 23, autumn: 37, winter: 53 }[look])
    const flower = (x, y, petal, heart) => {
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) dot(x + dx, y + dy, petal)
      dot(x, y, heart)
    }
    const onLeaves = (count, paint) => {
      for (let i = 0; i < count && crown.length; i++) {
        const [x, y] = crown[roll(crown.length)]
        if (isLeaf(x - 1, y) && isLeaf(x + 1, y) && isLeaf(x, y - 1) && isLeaf(x, y + 1)) paint(x, y, i)
      }
    }
    // Along the edges, thinning out towards the open floor.
    const along = (count, paint) => {
      for (let i = 0; i < count; i++) {
        const far = Math.floor((roll(100) / 100) * (roll(100) / 100) * reach)
        const side = roll(20)
        const x = side < 5 ? floor.left + far : side < 10 ? floor.right - 1 - far : floor.left + roll(floor.right - floor.left)
        const y = side < 10 ? floor.top + roll(floor.bottom - floor.top) : side < 16 ? floor.bottom - 1 - far : floor.top + far
        paint(x, y, i)
      }
    }
    if (look === 'spring') {
      onLeaves(520, (x, y, i) => (i % 3 ? flower(x, y, '#ffd83f', '#e0762a') : flower(x, y, '#ffb3cb', '#e2527e')))
      along(300, (x, y, i) => { dot(x, y, i % 3 ? '#ffe15c' : '#ffc0d3'); dot(x + 1, y, i % 3 ? '#f2b62e' : '#f08fb0') })
    }
    if (look === 'summer') {
      onLeaves(300, (x, y, i) => (i % 5 ? flower(x, y, '#f0402f', '#ffd45c') : flower(x, y, '#ff7a45', '#ffe7a0')))
      along(150, (x, y, i) => { dot(x, y, i % 4 ? '#e8432f' : '#ff8a4a'); dot(x + 1, y, '#c4342b') })
      // Sunflowers in the hedge by the gate.
      for (let x = 34; x < 780; x += 31) if (isLeaf(x, 424)) {
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.abs(dx) + Math.abs(dy) < 4) dot(x + dx, 423 + dy, Math.abs(dx) + Math.abs(dy) < 2 ? '#6b3d1f' : '#ffc928')
      }
    }
    if (look === 'autumn')
      along(1100, (x, y, i) => {
        const c = ['#d9692a', '#f0a532', '#b8402a', '#e8c23f'][i % 4]
        dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, '#8f3f22')
      })
    if (look === 'winter') {
      // Drifts against the edges.
      for (let x = floor.left; x < floor.right; x++) {
        const deep = 3 + Math.round(Math.sin(x / 17) * 1.5 + Math.sin(x / 7))
        for (let n = 0; n < deep; n++) { dot(x, floor.bottom - 1 - n, n === deep - 1 ? '#bdd3e4' : '#f6fbff'); }
      }
      for (let y = floor.top; y < floor.bottom; y++) {
        const deep = 4 + Math.round(Math.sin(y / 13) * 2 + Math.sin(y / 5))
        for (let n = 0; n < deep; n++) for (const x of [floor.left + n, floor.right - 1 - n]) dot(x, y, n === deep - 1 ? '#bdd3e4' : '#f6fbff')
      }
      along(260, (x, y) => { dot(x, y, '#ffffff'); dot(x + 1, y, '#e8f3fa') })
      // Fairy lights hanging in the hedge.
      const bulbs = ['#ff5a4d', '#ffd447', '#5fd07a', '#59b8ff']
      for (let x = 8, i = 0; x < W - 4; x += 9, i++) {
        const y = 423 + Math.round(Math.sin((x / 36) * Math.PI) ** 2 * 4)
        if (!isLeaf(x, y)) continue
        dot(x, y - 1, '#2b4a3a'); dot(x, y, bulbs[i % 4]); dot(x + 1, y, bulbs[i % 4]); dot(x, y + 1, bulbs[i % 4]); dot(x + 1, y + 1, bulbs[i % 4])
      }
    }
  }
  // Browser side: one finished picture per season.
  const made = new Map()
  let ground, bits
  function read(img) {
    const copy = document.createElement('canvas')
    copy.width = img.naturalWidth
    copy.height = img.naturalHeight
    const g = copy.getContext('2d')
    g.drawImage(img, 0, 0)
    return { w: copy.width, data: g.getImageData(0, 0, copy.width, copy.height).data }
  }
  function picture(img, look) {
    if (!img?.naturalWidth || !leaves[look]) return img
    ground ||= scenery('assets/retro/grounds.png')
    bits ||= scenery('assets/retro/ground-bits.png')
    const art = ground.naturalWidth && bits.naturalWidth
    // Without the seasonal floor yet, the paving is only tinted. It is made again once the floor has loaded.
    if (!made.has(look) || (art && !made.get(look).floored)) {
      const sheet = document.createElement('canvas')
      sheet.width = W
      sheet.height = H
      const g = sheet.getContext('2d')
      g.imageSmoothingEnabled = false
      g.drawImage(img, 0, 0, W, H)
      try {
        const pixels = g.getImageData(0, 0, W, H)
        yard(pixels.data, look, art && { ground: read(ground), bits: read(bits) })
        sheet.floored = !!art
        g.putImageData(pixels, 0, 0)
      } catch {
        // A browser that refuses to read pixels keeps the plain square.
        return img
      }
      sheet.naturalWidth = W
      sheet.retro = img.retro
      made.set(look, sheet)
    }
    return made.get(look)
  }
  function dress(sheet, g, look) {
    g.drawImage(sheet, 0, 0)
    try {
      const pixels = g.getImageData(0, 0, sheet.width, sheet.height)
      tree(pixels.data, look)
      g.putImageData(pixels, 0, 0)
    } catch {}
  }
  return { W, H, floor, reach, looks: Object.keys(leaves), lay, yard, tree, picture, dress }
})()
if (typeof module !== 'undefined') module.exports = townTheme
