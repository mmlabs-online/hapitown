// The villa: the two-storey tiled house of the factory, given a wing with a roof terrace, a porch
// on white columns, a pool and a hedge. Front is +z, the side that shows is +x. 33 x 36 units.
module.exports = function villa(house) {
  const parts = []
  const box = (material, x, y, z, w, h, d, more) => parts.push({ type: 'box', material, at: [x, y, z], size: [w, h, d], ...more })
  const ball = (material, x, y, z, s, h = s) => parts.push({ type: 'ellipsoid', material, at: [x, y, z], size: [s, h, s] })
  const post = (material, x, y, z, s, h) => parts.push({ type: 'cylinder', material, at: [x, y, z], size: [s, h, s] })
  const rail = (x, y, z, w, d) => { // white railing along x (w) or z (d)
    box('column', x, y + 3.6, z, Math.max(w, 1), .9, Math.max(d, 1))
    const n = Math.round(Math.max(w, d) / 2)
    for (let i = 0; i <= n; i++) box('column', x + (w > d ? (i / n - .5) * (w - 1) : 0), y + 1.7, z + (d > w ? (i / n - .5) * (d - 1) : 0), .8, 3.4, .8)
  }
  const window = (x, y, z, side) => {
    const at = (o, w, h, m, dy = 0) => side ? box(m, x + o, y + dy, z, .9, h, w) : box(m, x, y + dy, z + o, w, h, .9)
    at(.2, 5.4, 7.4, 'column'); at(.7, 4, 6, 'glass'); at(1, .6, 6, 'column'); at(1, 4, .6, 'column', .6); at(1.1, 6.4, 1, 'column', -4)
  }
  // the garden
  box('lawn', 0, .4, 0, 33, .8, 36); box('lawnshade', -1, .85, -6, 27, .3, 24)
  box('stone', -4, .95, 12, 5, .5, 12); for (let z = 8; z < 18; z += 3) box('joint', -4, 1.1, z, 5, .4, .5)
  box('stone', 8, 1, 9.5, 14, .9, 13); box('water', 8, 1.35, 9.5, 11, .5, 10); box('ripple', 6.5, 1.5, 7.5, 4, .4, .7); box('ripple', 10, 1.5, 11.5, 3.5, .4, .7)
  // the house itself, without its own step and flower pot
  for (const p of house.art.parts) {
    if (p.when && p.when !== 'secondFloor' || p.unless === 'secondFloor') continue
    const [x, y, z] = p.at
    if (z > 11 && y < 0 || ['ivy', 'leaf', 'bloom'].includes(p.material)) continue
    const { when, unless, ...rest } = p
    parts.push({ ...rest, at: [x - 4, y + 13, z - 6.5] })
  }
  // porch, balcony
  box('stone', -4, 1.6, 5.8, 15, 1.6, 6); box('stone', -4, 1, 9.4, 8, .8, 2.4)
  for (const x of [-10.3, -6.6, -1.4, 2.3]) { post('column', x, 8, 7.6, 1.9, 12); box('column', x, 2.8, 7.6, 2.8, 1, 2.8); box('column', x, 13.4, 7.6, 2.8, 1, 2.8) }
  box('column', -4, 14.6, 5.6, 16, 1.5, 6.6); rail(-4, 15, 8.3, 16, 0); rail(-11.5, 15, 5.6, 0, 6); rail(3.5, 15, 5.6, 0, 6)
  // wing with a terrace on its roof
  box('beam', 11, 1.6, -7, 9.6, 2, 17); box('wall', 11, 8, -7, 9, 12, 16); box('column', 11, 14.3, -7, 10.4, 1.4, 17.6)
  window(11, 8, 1, false); window(15.5, 8, -11, true); window(15.5, 8, -3.2, true)
  rail(11, 14.8, 1.2, 10, 0); rail(15.8, 14.8, -7, 0, 17)
  post('wood', 11.5, 20, -7.5, .8, 10); parts.push({ type: 'cone', material: 'roof', at: [11.5, 25.3, -7.5], size: [9.5, 3.6, 9.5] })
  ball('leaf', 13.6, 17.4, -1.6, 3.4); ball('bloom', 14.4, 18.4, -.8, 1.5)
  // hedge, gate posts, clipped trees, flowers
  box('ivy', -11.7, 2.3, 17, 9.6, 3.2, 2); box('ivy', 7.7, 2.3, 17, 17.6, 3.2, 2); box('ivy', 15.6, 2.3, 9.5, 1.8, 3.2, 17)
  box('leaf', -11.7, 4, 17, 9, .7, 1.4); box('leaf', 7.7, 4, 17, 17, .7, 1.4); box('leaf', 15.6, 4, 9.5, 1.2, .7, 16)
  for (let x = -15; x < 16; x += 3.1) if (Math.abs(x + 4) > 3.5) ball(x % 2 > 0 ? 'bloom' : 'leaf', x, 4, 17.3, 1.7)
  for (const x of [-7.3, -.7]) { box('column', x, 3.6, 17, 2.4, 6.4, 2.4); ball('gold', x, 7.8, 17, 2.2) }
  for (const [x, z] of [[-13, 11], [-9.2, 11.8]]) { post('wood', x, 2.6, z, 1, 3.4); ball('ivy', x, 6.2, z, 5); ball('leaf', x + .3, 7.6, z + .4, 3.6) }
  return {
    art: { kind: 'model', span: 58, center: 12, ground: true, parts,
      materials: { ...house.materials, wall: '#fff1d6', column: '#fffaf0', lawn: '#8fcb58', lawnshade: '#6fae48', stone: '#e6d3ae', joint: '#c3a97e', water: '#3fc0e4', ripple: '#b9f1fb' } },
    params: { roof: '#d9472f', wall: '#fff1d6', water: '#3fc0e4', ripple: '#b9f1fb' },
  }
}
