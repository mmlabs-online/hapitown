// Pictures larger than the 128 pixels the renderer of px-factory allows: the model is moved under
// the camera window by window, and the windows are laid side by side. All at one scale, in pixels per unit.
const png = require('./png')
module.exports = (engine) => function wide(art, params, scale, direction = 'west') {
  const cos = Math.cos(Math.PI / 6), sin = .5, W = 128, IN = 96, half = Math.SQRT1_2
  // Screen box of the model, from the corners of its parts, with room for turned ones.
  let l = 1e9, r = -1e9, t = -1e9, b = 1e9
  for (const { at: [x, y, z], size: [w, h, d], rotate } of art.parts) {
    const m = rotate ? Math.max(w, h, d) : 0, a = Math.max(w, m) / 2, c = Math.max(d, m) / 2, e = Math.max(h, m) / 2
    // For the direction "west" +x goes to the right and towards the viewer, +z to the left and towards the viewer.
    l = Math.min(l, (x - z - a - c) * half); r = Math.max(r, (x - z + a + c) * half)
    t = Math.max(t, (y + e) * cos - (x + z - a - c) * half * sin); b = Math.min(b, (y - e) * cos - (x + z + a + c) * half * sin)
  }
  const left = Math.floor(l * scale) - 3, right = Math.ceil(r * scale) + 3, top = Math.ceil(t * scale) + 3, low = Math.floor(b * scale) - 3
  const out = png.make(right - left, top - low), pad = (W - IN) / 2
  for (let oy = 0; oy < out.h; oy += IN) for (let ox = 0; ox < out.w; ox += IN) {
    // The window shows screen x from left + ox - pad and screen y downwards from top - oy + pad.
    const cx = (left + ox - pad + W / 2) / scale, cy = (top - oy + pad - W / 2) / scale, s = cx * half
    const parts = art.parts.map((p) => ({ ...p, at: [p.at[0] - s, p.at[1], p.at[2] + s] }))
    const { image } = engine.render({ art: { ...art, parts, ground: false, center: cy / cos, span: 60 }, params, worldScale: scale, view: 'iso', size: [W, W], directions: [direction], action: 'idle', frames: 1, style: { shadow: false } })
    for (let y = 0; y < IN && oy + y < out.h; y++) for (let x = 0; x < IN && ox + x < out.w; x++) { const i = ((y + pad) * W + x + pad) * 4; if (image.data[i + 3]) image.data.copy(out.data, ((oy + y) * out.w + ox + x) * 4, i, i + 4) }
  }
  // (cx, cy) is where the origin of the model lies in the picture.
  return { im: out, cx: -left, cy: top }
}
