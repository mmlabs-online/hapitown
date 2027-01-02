// Residents and neighbours as the square shows them: eight directions and longer legs, made in the browser from
// the four flat views in art.js. Directions: 0 down, 1 left, 2 right, 3 up, 4 down-left, 5 down-right, 6 up-left, 7 up-right.
const turned = (() => {
  // One picture is 48 wide with the resident's 32 in the middle and the feet on the last row.
  const N = 48, TALL = 4
  // Rows drawn twice while standing: chest, belt and twice in the legs. They make up the four rows of TALL.
  const twice = [38, 40, 44, 44]
  const flat = [0, 1, 2, 3, 1, 2, 1, 2]
  // Turning on the spot, one direction after the other: after 0 comes 5, after 5 comes 2, and so on.
  const next = [5, 4, 7, 6, 0, 2, 1, 3]
  const board = (h = N) => Object.assign(document.createElement('canvas'), { width: N, height: h })
  const pen = (canvas, read = false) => {
    const g = canvas.getContext('2d', read ? { willReadFrequently: true } : undefined)
    if (g) g.imageSmoothingEnabled = false
    return g
  }
  // Work tables, wiped before every use. Only the finished picture gets a canvas of its own.
  const tables = {}
  function table(name, read) {
    const t = (tables[name] ||= (() => {
      const canvas = board()
      return { canvas, g: pen(canvas, read) }
    })())
    t.g.clearRect(0, 0, N, N)
    return t
  }
  // Pictures opened straight from a file may not be read, then everybody keeps the four plain views.
  let readable = null
  const cache = new Map(), KEEP = 1800
  const solid = (v) => v >>> 24 > 99
  function span(im, y) {
    let a = -1, b = -1
    for (let x = 0; x < N; x++) if (solid(im[y * N + x])) {
      if (a < 0) a = x
      b = x
    }
    return a < 0 ? null : [a, b]
  }
  // The usual width of the head, so eyes and glasses stay level.
  function middle(im) {
    const rows = []
    for (let y = 27; y < 33; y++) {
      const row = span(im, y)
      if (row) rows.push(row)
    }
    return rows.length ? [0, 1].map((i) => rows.map((r) => r[i]).sort((a, b) => a - b)[rows.length >> 1]) : null
  }
  // A quarter to the left of the front (or back) picture. The outline stays, and so do the far cheek and the hair
  // beside it, or the face would stick out like a mask. The far eye gets a little narrower, the nose and the near eye
  // come over by two, and the hair behind the near ear fills the room they leave. The far foot stands a little higher.
  function turn(face, frame, back) {
    const out = new Uint32Array(N * N), sunk = frame === 1 ? 0 : 1, low = 35 + sunk, even = middle(face)
    for (let y = 0; y < N; y++) {
      const put = (x, from, Y = y) => {
        if (from < 0 || from >= N || Y >= N) return
        const v = face[Y * N + from]
        if (solid(v)) out[y * N + x] = v
      }
      if (y >= low) {
        for (let x = 0; x < N; x++) put(x, x >= 20 && x < 26 ? x + 1 : x, y >= low + 7 && x < 24 ? y + 1 : y)
        continue
      }
      // Ears, spikes and pompons that stand up from the head are too thin to turn. Eyes and glasses stay level.
      const row = y < 16 ? null : y >= 25 + sunk && even ? even : span(face, y)
      for (let x = 0; x < N; x++) {
        if (!solid(face[y * N + x])) continue
        let from = x
        if (row && x > row[0] && x < row[1]) {
          // Seen from behind it is the back of the head that moves, the other way.
          const u = (((x - row[0]) / (row[1] - row[0])) * 2 - 1) * (back ? -1 : 1)
          from += (u < -0.52 ? 0 : u < -0.1 ? 1 : u < 0.72 ? 2 : u < 0.86 ? 1 : 0) * (back ? -1 : 1)
        }
        put(x, solid(face[y * N + from]) ? from : x)
      }
    }
    return out
  }
  // Capes, wings and bags on the back of somebody who looks down-left, or up-left when seen from behind. They swing to
  // the other side: the far half gets narrow and partly hides behind the body, and a hem trails a little.
  function swing(flat, back, left) {
    const out = new Uint32Array(N * N), way = left ? 1 : -1
    const [shift, far, near] = back ? [2, 0.85, 0.85] : [3, 0.75, 0.95]
    for (let y = 0; y < N; y++) {
      const middle = shift + Math.max(0, y - 36) * 0.2
      for (let x = 0; x < N; x++) {
        const u = (x + 0.5 - N / 2) * way - middle, from = Math.floor(N / 2 + way * (u / (u < 0 ? far : near)))
        if (from >= 0 && from < N) out[y * N + x] = flat[y * N + from]
      }
    }
    return out
  }
  // What somebody does with arms and face while facing us at an angle: { arms: [left, right], eyes, mouth, cheeks }, as
  // seen in direction 5 and mirrored in 4. An arm is down, up, upOut (swung further out), in (hands meet before the chest), apart (just
  // before they meet), face (hands at the eyes), hip, or gone when something drawn over the body brings its own hand.
  // The sleeves and hands of the picture itself are moved, so every outfit fits.
  function act(px, pose) {
    // The work table looks to the lower left, the other way is its mirror image.
    const at = (x, y) => y * N + N - 1 - x, from = px.slice(), get = (x, y) => from[at(x, y)]
    const put = (x, y, v) => { if (x >= 0 && x < N && y >= 0 && y < N) px[at(x, y)] = v }
    const rgb = (r, g, b) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0
    const skin = get(24, 31), dark = rgb(52, 30, 38), hair = new Set()
    for (let y = 18; y < 25; y++) for (let x = 12; x < 36; x++) hair.add(get(x, y))
    // Nothing is painted over a fringe.
    const dab = (x, y, v) => { if (!hair.has(get(x, y)) && solid(get(x, y))) put(x, y, v) }
    if (pose.eyes) {
      if (pose.eyes !== 'angry') {
        for (let y = 30; y < 33; y++) for (const x of [20, 21, 22, 27, 28]) dab(x, y, skin)
        const line = pose.eyes === 'dizzy' ? [[20, 30], [22, 30], [21, 31], [20, 32], [22, 32], [27, 30], [28, 31], [27, 32]] : pose.eyes === 'happy' ? [[20, 31], [21, 30], [22, 31], [27, 30], [28, 31]] : [[20, 31], [21, 31], [22, 31], [27, 31], [28, 31]]
        for (const [x, y] of line) dab(x, y, dark)
      } else {
        for (const x of [20, 21, 22, 27, 28]) dab(x, 29, skin)
        for (const [x, y] of [[20, 28], [21, 29], [22, 30], [27, 30], [28, 29]]) dab(x, y, dark)
      }
    }
    if (pose.cheeks) for (const x of [19, 20, 28]) dab(x, 32, pose.cheeks === 'red' ? rgb(232, 92, 82) : rgb(255, 150, 160))
    if (pose.mouth) {
      const red = rgb(150, 44, 58)
      for (const x of pose.mouth === 'open' ? [23, 24, 25] : [24, 25]) put(x, 33, pose.mouth === 'flat' ? dark : red)
      if (pose.mouth === 'open') { put(23, 34, red); put(24, 34, rgb(238, 120, 120)); put(25, 34, red) }
    }
    // Arms: five columns on each side, from the sleeve at row 36 to the hand.
    for (const [n, side] of [[0, -1], [1, 1]]) {
      const how = pose.arms?.[n]
      if (!how || how === 'down') continue
      const X = (i) => (side < 0 ? 16 - i : 30 + i) // 0 next to the body, 4 outside
      const arm = []
      for (let y = 36; y < 46; y++) for (let i = 0; i < 5; i++) {
        const v = get(X(i), y)
        if (!solid(v)) continue
        arm.push([i, y - 36, v])
        if (y > 36) put(X(i), y, 0)
      }
      const long = Math.max(1, ...arm.map((a) => a[1]))
      if (how === 'gone') continue
      for (const [i, j, v] of arm) {
        if (how === 'up' || how === 'upOut') put(X(i) + side * Math.round(1 + j * (how === 'up' ? 0.25 : 0.6)), 36 - j, v)
        else if (how === 'face') put(X(i) - side * Math.round(Math.min(5, j * 0.8)), 38 - Math.round(j * 0.75), v)
        else if (how === 'hip') put(X(i) + side * (j < 3 ? j : Math.max(0, 6 - j)), 36 + j, v)
        else if (i < 4) put(X(0) - side * (Math.round((j * 7) / long) - (how === 'apart' ? 4 : 1)), 35 + i, v)
      }
    }
  }
  // paint(g, dir, layer): 'core' is the body, 'behind' and 'front' are around it, each once more with '-back' for what
  // hangs on the back. Without a layer everything comes at once.
  function make(paint, dir, frame, tall, pose) {
    const done = tall ? table('flat') : { canvas: board() }, sheet = done.canvas, g = done.g || pen(sheet)
    if (dir < 4) paint(g, dir)
    else {
      const back = dir > 5, base = back ? 3 : 0
      const read = (layer) => {
        const { g: q } = table('read', true)
        paint(q, base, layer)
        return new Uint32Array(q.getImageData(0, 0, N, N).data.buffer)
      }
      const hang = (layer) => {
        const { canvas, g: q } = table('back'), image = q.createImageData(N, N)
        new Uint32Array(image.data.buffer).set(swing(read(layer), back, !(dir % 2)))
        q.putImageData(image, 0, 0)
        g.drawImage(canvas, 0, 0)
      }
      const { canvas: core, g: q } = table('core'), image = q.createImageData(N, N)
      const body = turn(read('core'), frame, back)
      if (pose && !back) act(body, pose)
      new Uint32Array(image.data.buffer).set(body)
      q.putImageData(image, 0, 0)
      if (!back) hang('behind-back')
      paint(g, base, 'behind')
      g.save()
      if (dir % 2) {
        g.translate(N, 0)
        g.scale(-1, 1)
      }
      g.drawImage(core, 0, 0)
      g.restore()
      if (back) hang('front-back')
      else {
        // Straps lie on the chest, which has turned by one.
        g.save()
        g.translate(dir % 2 ? 1 : -1, 0)
        paint(g, base, 'front-back')
        g.restore()
      }
      paint(g, base, 'front')
    }
    if (!tall) return sheet
    const long = board(N + TALL), q = pen(long), sunk = frame === 1 ? 0 : 1
    let from = 0, to = 0
    // Whole strips at a time, the last row of a strip once more after it.
    for (const row of [...twice.map((y) => Math.min(N - 1, y + sunk)), N - 1]) {
      const h = row - from + 1
      if (h > 0) q.drawImage(sheet, 0, from, N, h, 0, to, N, h)
      to += Math.max(0, h)
      from = row + 1
      if (to < N + TALL && row < N - 1) q.drawImage(sheet, 0, row, N, 1, 0, to++, N, 1)
    }
    return long
  }
  function able() {
    if (readable !== null) return readable
    try {
      const g = pen(board(), true)
      if (typeof g?.getImageData !== 'function' || typeof g.createImageData !== 'function') return (readable = false)
      if (peopleArt?.naturalWidth) g.drawImage(peopleArt, 0, 0)
      const ok = g.getImageData(0, 0, N, N)?.data?.length === N * N * 4
      if (peopleArt?.naturalWidth) readable = ok
      return ok
    } catch {
      return (readable = false)
    }
  }
  // key: everything the picture depends on, or '' while a sheet is still on its way.
  function get(key, paint, dir, frame, tall, pose) {
    if (!key) return make(paint, dir, frame, tall, pose)
    key += '|' + dir + frame + (tall ? 't' : '') + (pose ? JSON.stringify(pose) : '')
    let sheet = cache.get(key)
    if (sheet) cache.delete(key)
    else sheet = make(paint, dir, frame, tall, pose)
    cache.set(key, sheet)
    if (cache.size > KEEP) cache.delete(cache.keys().next().value)
    return sheet
  }
  // Rides and animals seen from the side, laid along the paving: every column moves a little up or down, dy for each
  // pixel towards the right, and the whole gets a little narrower. The canvas has PAD more rows above and below.
  const PAD = 8, NARROW = 0.92, laid = new Map()
  function lay(sheet, X, Y, w, h, dy) {
    const key = [sheet.src, X, Y, dy].join()
    let canvas = laid.get(key)
    if (canvas) return canvas
    canvas = Object.assign(document.createElement('canvas'), { width: w, height: h + 2 * PAD })
    const g = pen(canvas)
    for (let x = 0; x < w; x++) {
      const from = Math.round((x - w / 2) / NARROW + w / 2)
      if (from >= 0 && from < w) g.drawImage(sheet, X + from, Y, 1, h, x, PAD + Math.round((x - w / 2) * dy), 1, h)
    }
    laid.set(key, canvas)
    return canvas
  }
  return { get, able, flat, next, turn, act, swing, lay, N, TALL, PAD, NARROW }
})()
