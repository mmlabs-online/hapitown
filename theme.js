const townTheme = (() => {
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  // Dark to light, replacing the greens of the picture.
  const leaves = {
    spring: ['#1d4a35', '#2f8048', '#58b054', '#97d765', '#d3f28c'],
    summer: ['#0f3f35', '#1b6c45', '#2f9247', '#57b446', '#97d24f'],
    autumn: ['#5a2a1c', '#a9501f', '#dd8126', '#f4ae35', '#ffd968'],
    winter: ['#1c3a48', '#35606b', '#79a5b0', '#d5e8f1', '#ffffff'],
  }
  const ramps = Object.fromEntries(Object.entries(leaves).map(([k, list]) => [k, list.map(rgb)]))
  const leafy = (r, g, b) => g > r + 8 && g >= b && g > 40
  const bloom = (r, g) => (r > 180 && g < r * 0.62) || (r > 130 && g < r * 0.4)
  function shade(ramp, light) {
    const at = Math.max(0, Math.min(3.999, ((light - 45) / 135) * 4))
    const i = Math.floor(at), k = at - i
    return ramp[i].map((v, n) => Math.round(v + (ramp[i + 1][n] - v) * k))
  }
  const lightOf = (r, g, b) => r * 0.3 + g * 0.59 + b * 0.11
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
      const c = shade(ramps[look], lightOf(r, g, b) * (look === 'summer' ? 1 : look === 'winter' ? 1.7 : 1.3))
      for (let n = 0; n < 3; n++) data[i + n] = c[n]
    }
  }
  function dress(sheet, g, look) {
    g.drawImage(sheet, 0, 0)
    try {
      const pixels = g.getImageData(0, 0, sheet.width, sheet.height)
      tree(pixels.data, look)
      g.putImageData(pixels, 0, 0)
    } catch {}
  }
  return { looks: Object.keys(leaves), tree, dress }
})()
if (typeof module !== 'undefined') module.exports = townTheme
