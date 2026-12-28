// Shared, deterministic RGBA renderer for the browser and Node. All coordinates are native pixels.
const PixelStudio = (() => {
  const models = {
    cat: ['Mèo ngõ nhỏ', 'mèo pet cat chớp mắt vẫy đuôi', 'cam'],
    dog: ['Cún trông nhà', 'chó cún dog pet vẫy đuôi', 'nau'],
    chest: ['Rương kho báu', 'rương hộp quà chest treasure mở nắp', 'do'],
    lantern: ['Đèn lồng', 'đèn lồng lantern tết trung thu đung đưa', 'do'],
    radio: ['Đài cassette', 'nhạc radio cassette loa phát thanh', 'xanh'],
    tree: ['Cây đầu ngõ', 'cây lá tree công viên gió', 'la'],
    coffee: ['Cà phê vỉa hè', 'cà phê phin ly đá coffee đồ uống', 'nau'],
  }
  const colors = {
    cam: ['Cam quýt', '#f39842'],
    do: ['Đỏ son', '#e44346'],
    xanh: ['Xanh biển', '#4088c8'],
    la: ['Lá non', '#70b94b'],
    nau: ['Nâu đất', '#ad7048'],
    tim: ['Tím sim', '#9663ba'],
    hong: ['Hồng đào', '#ee7191'],
  }
  const slug = (s) =>
    String(s)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
  // Deliberately constrained vocabulary. Reject unmatched requests instead of guessing.
  function describe(text) {
    const words = '-' + slug(text) + '-'
    const has = (k) => words.includes('-' + k + '-')
    const aliases = {
      cat: ['meo', 'cat'],
      dog: ['cho', 'cun', 'dog'],
      chest: ['ruong', 'chest', 'hop-qua'],
      lantern: ['den-long', 'lantern'],
      radio: ['dai', 'radio', 'cassette'],
      tree: ['cay', 'tree'],
      coffee: ['ca-phe', 'coffee'],
    }
    const hits = Object.keys(aliases).filter((k) => aliases[k].some(has))
    if (hits.length !== 1)
      throw Error('Nhập một mẫu trong danh sách, chẳng hạn “mèo cam” hoặc “đèn lồng đỏ”.')
    const palette = {
      'xanh-la': 'la',
      'xanh-duong': 'xanh',
      'xanh-bien': 'xanh',
      do: 'do',
      hong: 'hong',
      tim: 'tim',
      cam: 'cam',
      nau: 'nau',
      xanh: 'xanh',
    }
    const match = Object.keys(palette).find(has)
    return spec({
      template: hits[0],
      name: text,
      color: match ? colors[palette[match]][1] : has('vang') ? '#ffbf32' : undefined,
      animated: !has('anh-tinh'),
    })
  }
  function spec(input = {}) {
    const { template = 'cat', seed = 1, fps = 6, animated = true } = input
    if (typeof template !== 'string' || !Object.hasOwn(models, template)) throw Error('Mẫu không hợp lệ')
    const [label, , palette] = models[template]
    const { color = colors[palette][1], name = label, tags = '' } = input
    if (typeof color !== 'string' || !/^#[0-9a-f]{6}$/i.test(color)) throw Error('Màu không hợp lệ')
    if (
      typeof name !== 'string' ||
      !slug(name) ||
      name.length > 60 ||
      typeof tags !== 'string' ||
      tags.length > 160
    )
      throw Error('Kiểm tra tên và từ khóa')
    if (
      !Number.isInteger(seed) ||
      seed < 1 ||
      seed > 999999 ||
      !Number.isInteger(fps) ||
      fps < 1 ||
      fps > 24 ||
      typeof animated !== 'boolean'
    )
      throw Error('Mã biến thể hoặc tốc độ không hợp lệ')
    return {
      template,
      name: name.trim(),
      tags: tags.trim(),
      color: color.toLowerCase(),
      seed,
      animated,
      fps,
    }
  }
  function render(input) {
    const recipe = spec(input),
      { template: key, seed, animated, fps } = recipe
    const n = animated ? 8 : 1,
      w = n * 32,
      h = 32,
      data = new Uint8ClampedArray(w * h * 4)
    const ink = 0x332139,
      milk = 0xfff1cc,
      white = 0xfffdf2,
      gold = 0xffc846,
      rose = 0xf67278,
      wood = 0x9e543c,
      sky = 0x8ae2ec
    const main = parseInt(recipe.color.slice(1), 16)
    function mix(a, b, k) {
      let out = 0
      for (const shift of [0, 8, 16])
        out |= Math.round(((a >> shift) & 255) * (1 - k) + ((b >> shift) & 255) * k) << shift
      return out
    }
    // Seed is stable across frames. Vary secondary tones without changing the chosen base.
    const variant = (seed * 37) % 100
    const shade = mix(main, ink, 0.38 + 0.012 * (variant % 10)),
      light = mix(main, white, 0.26 + 0.024 * Math.floor(variant / 10))
    const accent = mix([gold, rose, sky, 0xbade60, 0xd39beb][seed % 5], milk, (variant % 23) / 65)
    for (let t = 0; t < n; t++) {
      const dots = Array(1024)
      const p = (x, y, c) => {
        if (x < 1 || y < 1 || x > 30 || y > 30 || !Number.isInteger(x) || !Number.isInteger(y))
          throw Error('Vượt ô ' + key + ' ' + x + ',' + y)
        dots[32 * y + x] = c
      }
      const box = (x, y, a, b, c) => {
        for (let j = y; j < y + b; j++) for (let i = x; i < x + a; i++) p(i, j, c)
      }
      function oval(x, y, a, b, c) {
        for (let j = -b; j <= b; j++)
          for (let i = -a; i <= a; i++) if ((i * i) / a / a + (j * j) / b / b <= 1.08) p(x + i, y + j, c)
      }
      function spark(x, y, r, c = gold) {
        box(x - r, y, r * 2 + 1, 1, c)
        box(x, y - r, 1, r * 2 + 1, c)
        p(x, y, white)
      }
      const wave = [0, 1, 2, 1, 0, -1, -2, -1][t],
        lift = [0, 1, 1, 1, 0, 0, 0, 0][t]
      if (key === 'cat' || key === 'dog') {
        const cat = key === 'cat',
          y = 15 - lift
        // Tail, hindquarters, front paws, ears and face are separate moving layers.
        for (let i = 0; i < 10; i++) {
          const x = 21 + Math.min(6, i) + Math.round((wave * i) / 10),
            v = 24 - Math.floor((i * i) / 10)
          box(x - 1, v - 1, 3, 3, i > 6 ? milk : shade)
        }
        oval(16, 22, 8, 6, shade)
        oval(15, 22, 6, 6, main)
        oval(15, 23, 4, 5, milk)
        for (const x of [10, 17]) {
          box(x, 23, 3, 5, shade)
          box(x, 23, 2, 4, main)
          box(x - 1, 27, 5, 2, milk)
        }
        box(10, 20 - lift, 11, 3, ink)
        box(10, 20 - lift, 11, 2, accent)
        box(14, 22 - lift, 3, 2, gold)
        p(15, 22 - lift, white)
        for (const side of [-1, 1]) {
          const x = 15 + side * 7
          if (cat)
            for (let i = 0; i < 8; i++) {
              const l = x - (side === 1 ? i : 0)
              box(l, y - 10 + i, i + 1, 1, main)
              if (i > 2 && i < 7) box(l + 1, y - 10 + i, i - 1, 1, rose)
            }
          else {
            oval(x + side, y - 2 + lift, 3, 6, shade)
            box(x + side - 1, y - 5 + lift, 2, 4, light)
          }
        }
        oval(15, y, 9, 6, main)
        box(9, y - 6, 13, 3, main)
        box(10, y - 6, 6, 1, light)
        if (seed % 3 === 0) oval(10, y - 2, 3, 4, shade)
        if (seed % 3 === 1) for (let i = -1; i <= 1; i++) box(14 + i * 3, y - 5, 2, i === 0 ? 3 : 2, shade)
        if (seed % 3 === 2) box(14, y - 5, 3, 5, milk)
        for (const x of [10, 19]) {
          if (t === 5) box(x - 1, y, 4, 1, ink)
          else {
            box(x, y - 2, 2, 4, ink)
            p(x, y - 2, white)
          }
          box(x - 1, y + 2, 3, 1, rose)
        }
        oval(15, y + 3, 3, 2, milk)
        box(14, y + 1, 3, 1, ink)
        p(15, y + 2, ink)
        if (!cat) box(14, y + 4, 3, 1 + lift, rose)
        else
          for (const x of [5, 22]) {
            box(x, y + 2, 4, 1, ink)
            box(x, y + 4, 3, 1, ink)
          }
      } else if (key === 'chest') {
        const rise = [0, 0, 2, 5, 7, 7, 4, 1][t]
        box(4, 16, 24, 12, shade)
        box(5, 17, 22, 9, main)
        box(5, 24, 22, 2, shade)
        box(5, 14 - rise, 22, 4 + rise, ink)
        if (rise > 1)
          for (let i = 0; i < 6; i++) oval(7 + 3 * i, 17 - ((i + seed) % 3), 2, 1, i % 2 ? gold : milk)
        const y = 10 - rise
        box(4, y + 2, 24, 5, main)
        box(6, y, 20, 3, light)
        box(4, y + 6, 24, 2, ink)
        for (const x of [7, 22]) {
          box(x, y, 3, 6, gold)
          box(x, 18, 3, 9, gold)
          box(x, y, 1, 4, white)
          p(x + 1, 24, wood)
        }
        box(13, y + 5, 6, 5, gold)
        box(15, y + 6, 2, 3, ink)
        box(13, 21, 6, 2, accent)
        for (let i = 0; i < 1 + (seed % 3); i++) p(13 + i * 2, 24, light)
        if (rise > 2) {
          spark(4, y, 1)
          spark(26, 16, rise === 7 ? 2 : 1, accent)
          spark(15, 15, 1)
        }
      } else if (key === 'lantern') {
        const x = 16 + wave,
          y = 15 + lift
        for (let i = 0; i < 7; i++) p(16 + Math.round((wave * i) / 6), 2 + i, wood)
        box(x - 4, y - 9, 9, 3, wood)
        box(x - 3, y - 9, 7, 1, gold)
        oval(x, y, 10, 8, shade)
        oval(x, y, 8, 8, main)
        oval(x, y, 5, 8, light)
        for (let i = -6; i <= 6; i += 3) box(x + i, y - 5, 1, 11, main)
        oval(x, y, 4, 4, main)
        if (seed % 3 === 0) {
          box(x - 2, y - 2, 5, 5, accent)
          box(x - 1, y - 1, 3, 3, main)
          p(x, y, milk)
        } else if (seed % 3 === 1) spark(x, y, 2 + lift, accent)
        else {
          for (let i = -2; i <= 2; i++) {
            p(x + i, y + i, accent)
            p(x - i, y + i, accent)
          }
          p(x, y, white)
        }
        for (let i = 0; i < 5; i++)
          box(x - 1 + Math.round((i * wave) / 3), y + 9 + i, 3, 1, i % 2 ? gold : main)
        box(x - 4, y + 7, 9, 3, wood)
        box(x - 3, y + 7, 7, 1, gold)
        p(x - 6, y - 4, white)
      } else if (key === 'radio') {
        box(9, 6, 14, 6, ink)
        box(11, 8, 10, 4, milk)
        for (let i = 0; i < 7; i++) p(23 + i, 10 - i, ink)
        p(29, 3, accent)
        box(3, 11, 26, 15, shade)
        box(3, 10, 26, 14, main)
        box(4, 10, 24, 1, light)
        box(5, 12, 22, 3, ink)
        box(6, 13, 20, 1, sky)
        box(12 + (seed % 12), 12, 1, 3, gold)
        for (const x of [8, 23]) {
          oval(x, 20, 4, 4, ink)
          oval(x, 20, 2 + lift, 2 + lift, shade)
          oval(x, 20, 1, 1, milk)
        }
        box(13, 16, 6, 7, ink)
        box(14, 17, 4, 2, milk)
        p(14, 18, ink)
        p(17, 18, ink)
        for (let i = 0; i < 3; i++) {
          const b = ((t + i * 2) % 3) + 1
          box(13 + i * 2, 23 - b, 1, b, accent)
        }
        box(4, 5 + wave, 1, 4, accent)
        box(2, 8 + wave, 3, 2, accent)
        box(4, 5 + wave, 3, 1, accent)
      } else if (key === 'tree') {
        box(13, 15, 6, 14, wood)
        box(14, 19, 2, 9, gold)
        box(11, 28, 10, 1, wood)
        for (const [x, y, r] of [
          [9, 15, 6],
          [22, 15, 6],
          [16, 11, 8],
        ]) {
          const cx = x + Math.round((wave * (18 - y)) / 7)
          oval(cx, y, r, r, shade)
          oval(cx, y - 1, r - 1, r - 1, main)
          oval(cx - 2, y - 3, 2, 1, light)
          p(cx + 1, y - 4, light)
        }
        for (let i = 0; i < 6; i++)
          spark(7 + ((seed + 7 * i) % 18) + Math.sign(wave), 10 + ((i * 5 + seed) % 8), 1, accent)
        box(26 + wave, 8 + 3 * t, 2, 1, light)
      } else {
        box(6, 10, 19, 15, sky)
        box(7, 12, 17, 12, wood)
        box(8, 12, 15, 8, shade)
        box(8, 14, 1, 9, white)
        box(10, 21, 12, 3, milk)
        box(6, 25, 19, 2, main)
        box(3, 27, 25, 2, shade)
        box(5, 27, 21, 1, light)
        box(5, 8, 21, 2, main)
        box(8, 4, 15, 4, main)
        box(9, 4, 2, 4, light)
        box(7, 3, 17, 1, shade)
        box(14, 2, 3, 1, accent)
        for (let i = 0; i < 1 + (seed % 4); i++) box(13 + 2 * i, 5, 1, 2, light)
        box(12, 11, 8, 6, sky)
        if (t < 6) box(15, 11 + t, 2, 1, wood)
        if (t === 6) box(13, 16, 6, 1, light)
        box(25, 13, 3, 7, main)
        box(25, 14, 1, 5, white)
      }
      for (let i = 0; i < 1024; i++) {
        const c = dots[i] ?? ([i - 1, i + 1, i - 32, i + 32].some((j) => dots[j] != null) ? ink : null)
        if (c == null) continue
        const off = 4 * (Math.floor(i / 32) * w + t * 32 + (i % 32))
        data.set([c >> 16, (c >> 8) & 255, c & 255, 255], off)
      }
    }
    const keyName = slug(recipe.name).slice(0, 48).replace(/-+$/, '')
    const id =
      'studio/' +
      keyName +
      '-' +
      key +
      '-' +
      seed +
      '-' +
      recipe.color.slice(1) +
      (animated ? '-' + fps + 'fps' : '-still')
    const meta = {
      id,
      name: recipe.name,
      source: 'hapitown',
      render: 'tools/pixel-studio.js#render',
      tags: [
        ...new Set(
          slug(
            [models[key][1], recipe.name, recipe.tags, key, animated ? 'animation' : 'static'].join(' '),
          ).split('-'),
        ),
      ],
      rect: [0, 0, w, h],
      recipe,
    }
    if (animated) meta.animation = { cell: [32, 32], frames: n, fps, loop: true }
    return { data, w, h, meta }
  }
  return { models, colors, spec, render, describe }
})()
if (typeof module !== 'undefined') module.exports = PixelStudio
