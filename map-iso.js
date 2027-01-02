// Paints the isometric town: the land, homes and trees, people and traffic, and the camera over them.
const isoTown = (() => {
  const D = isoMapData, W = 1280, H = 720
  const { sin, cos, PI, round, floor, hypot, min, max, sign } = Math
  const flat = (x, y) => { const p = townMap.spot(x, y); return [p.x, p.y] }
  // Four sets of pictures with the same layout, one for each season. Summer has the plain names.
  const sets = {}
  let sheet, land, season = 'summer', snowy = false
  // Some things are only there in some seasons, or by night. The same list is given until something changes,
  // so that the still parts are not painted again.
  let late = false, listed = {}
  // Fixed places never move, so they are looked up once: asking without the homes would build the whole list again.
  const fixed = {}, fixedAt = (site) => fixed[site] ||= townMap.anchor(site)
  const standing = (lots) => {
    const all = townMap.standing(lots), time = late ? 'night' : season
    if (listed.from !== all || listed.time !== time) listed = { from: all, time, list: all.filter((p) => !p.when || p.when.includes(time)) }
    return listed.list
  }
  const ready = () => {
    const tail = season === 'summer' ? '.png' : '-' + season + '.png', set = sets[tail] ||= [scenery('assets/retro/map-iso' + tail), scenery('assets/retro/map-iso-ground' + tail)]
    ;[sheet, land] = set
    return !!sheet?.naturalWidth && !!land?.naturalWidth
  }
  function canvas(w, h) { const el = document.createElement('canvas'); el.width = w; el.height = h; return el }
  const cell = (g, n, x, y) => { const [u, v, w, h] = D.at[n]; g.drawImage(sheet, u, v, w, h, x, y, w, h) }

  // ---- camera: the whole town, or twice as near
  const camera = { zoom: 1, x: 0, y: 0 }
  function keep() { camera.x = round(max(0, min(W - W / camera.zoom, camera.x))); camera.y = round(max(0, min(H - H / camera.zoom, camera.y))) }
  const toMap = (x, y) => ({ x: x / camera.zoom + camera.x, y: y / camera.zoom + camera.y })
  const toScreen = (x, y) => ({ x: (x - camera.x) * camera.zoom, y: (y - camera.y) * camera.zoom })
  // x and y stay under the pointer.
  function look(zoom, x = 700, y = 330) {
    const p = toMap(x, y)
    camera.zoom = zoom; camera.x = p.x - x / zoom; camera.y = p.y - y / zoom
    keep()
  }
  function pan(x, y) { camera.x = x; camera.y = y; keep() }

  // ---- traffic keeps to the right of the street centres and turns round at the edge of the land
  const SIDE = .42, V = D.avenue, [A, B, C, L, E] = D.streets, P = D.gap
  function tour(points) {
    const legs = points.map((a, i) => {
      const b = points[(i + 1) % points.length], dx = sign(b[0] - a[0]), dy = sign(b[1] - a[1])
      return { a: [a[0] - dy * SIDE, a[1] + dx * SIDE], b: [b[0] - dy * SIDE, b[1] + dx * SIDE], dx, dy }
    })
    return legs.flatMap((l, i) => {
      const m = legs[(i + 1) % legs.length]
      if (l.dx === -m.dx && l.dy === -m.dy) return [l.b, [(l.b[0] + m.a[0]) / 2 + l.dx * .45, (l.b[1] + m.a[1]) / 2 + l.dy * .45], m.a]
      const c = l.dx ? [m.a[0], l.a[1]] : [l.a[0], m.a[1]]
      return [[c[0] - l.dx * .3, c[1] - l.dy * .3], [c[0] + m.dx * .3, c[1] + m.dy * .3]]
    })
  }
  const ring = (x, y, rx, ry, n = 12, from = 0) => Array.from({ length: n }, (_, i) => [x + rx * cos(from + i / n * 2 * PI), y + ry * sin(from + i / n * 2 * PI)])
  // L is the street below the landmarks; the park and the last rows lie P further down.
  const far = 33, near = 1, pond = 30.4 + P
  const movers = [
    { k: 'bus', v: 1.9, car: 1, p: tour([[V, E], [V, A], [far, A], [V, A], [V, E], [far, E]]), s: 5 },
    { k: 'red', v: 2.6, car: 1, p: tour([[near, A], [V, A], [V, L], [far, L], [V, L], [V, A]]), s: 3 },
    { k: 'blue', v: 2.4, car: 1, day: 1, p: tour([[near, C], [V, C], [V, 1], [V, C]]), s: 20 },
    { k: 'white', v: 2.5, car: 1, p: tour([[near, E], [far, E]]), s: 30 },
    { k: 'cyclo', v: 1.2, car: 1, day: 1, p: tour([[near, B], [V, B], [V, E], [near, E], [V, E], [V, B]]), s: 2 },
    { k: 'human', v: .75, p: ring(21.6, 12.9, 2.45, 2.5), s: 0 },
    { k: 'grandma', v: .45, day: 1, p: ring(21.6, 12.9, 2.1, 2.1, 12, 2).reverse(), s: 3 },
    { k: 'child', v: 1.1, day: 1, p: ring(21.3, 12.9, 2.5, 2.9, 12, 4), s: 9 }, { k: 'dog', v: 1.1, day: 1, p: ring(21.3, 12.9, 2.5, 2.9, 12, 4), s: 8.1 },
    { k: 'farmer', v: .7, p: [[3, B + 1.15], [12.6, B + 1.15]], s: 2 }, { k: 'human', v: .7, p: [[16, L - 1.02], [far, L - 1.02]], s: 12 }, { k: 'child', v: .9, day: 1, p: [[1.5, L - 1.02], [13, L - 1.02]], s: 3 }, { k: 'human', v: .8, p: [[17, E + 1.2], [far, E + 1.2]], s: 6 },
    { k: 'grandma', v: .45, day: 1, p: [[2, C + 1.15], [12.5, C + 1.15]], s: 7 }, { k: 'human', v: .7, p: ring(21.4, pond, 4.35, 2.75, 18), s: 4 },
    { k: 'cat', v: .6, p: [[17.9, 14], [18, 15.4], [15.9, 15.2], [16.2, 13.9]], s: 0 },
    { k: 'child', v: 1, day: 1, p: [[29, 15.2 + P], [32.4, 15.6 + P], [31, 17.4 + P], [29.4, 16.8 + P]], s: 0, kite: ['diamond', 30, -100, '#e8452c', '#ffc62e'] }, { k: 'child', v: 1.1, day: 1, p: [[32, 17.2 + P], [30, 17.6 + P], [28.8, 15.8 + P], [31.4, 14.8 + P]], s: 2, kite: ['swallow', -34, -128, '#3f8fe0', '#fff1c4'] },
    { k: 'child', v: .5, day: 1, p: [[32.9, 14.8 + P], [33.1, 17.4 + P]], s: 1, kite: ['fish', 74, -62, '#8a5cd0', '#ffd75e'] },
    { k: 'human', v: .6, p: ring(29.4, 16, 3.1, 2.1, 16), s: 3 }, { k: 'child', v: 1, day: 1, p: ring(29.4, 16, 2.8, 1.95, 16, 2).reverse(), s: 8 }, { k: 'grandma', v: .4, day: 1, p: ring(29.4, 16, 3.4, 2.2, 16, 4), s: 12 }, { k: 'farmer', v: .5, day: 1, p: [[2.4, 25.62], [9.6, 25.62]], s: 0 },
    { k: 'stroll', v: .55, day: 1, warm: 1, p: [[36.9, 12], [36.9, 21], [36.8, 33], [36.6, 38], [36.8, 33], [36.9, 21]], s: 5 }, { k: 'swim', v: .5, hot: 1, day: 1, p: [[38.6, 18], [39.4, 22], [38.7, 26], [39.6, 24], [39.5, 19]], s: 1 }, { k: 'swim', v: .4, hot: 1, day: 1, p: [[38.8, 31], [39.6, 34], [38.8, 37], [39.4, 33]], s: 3 },
    { k: 'cano', v: 3.4, hot: 1, day: 1, sail: 1, p: [[42.1, 8], [42.2, 22], [42, 37], [41.4, 39.4], [40.9, 37], [41, 22], [41.1, 9], [41.6, 7]], s: 0 }, { k: 'jet', v: 2.8, hot: 1, day: 1, p: [[39, 12], [40, 16], [39, 20], [40.2, 25], [39.2, 31], [40.4, 35], [40.4, 24], [40.3, 14]], s: 12 },
    { k: 'boat', v: .32, p: [[39.7, 9], [39.9, 18], [39.6, 30.5], [40.4, 39], [40.8, 24]], s: 6 }, { k: 'crab', v: .4, p: [[35.9, 11.6], [36.1, 12.8], [35.6, 12.6]], s: 0 }, { k: 'crab', v: .35, day: 1, p: [[36, 21.4], [35.7, 22.6], [36.3, 22.2]], s: 1 },
    { k: 'human', v: .6, p: [[34.4, 1], [34.4, 42]], s: 3 }, { k: 'child', v: .9, day: 1, warm: 1, p: [[36.2, 11.2], [36, 18], [36.3, 25], [36, 38]], s: 4 }, { k: 'dog', v: .9, day: 1, warm: 1, p: [[36.2, 11.2], [36, 18], [36.3, 25], [36, 38]], s: 3 },
    { k: 'duck', v: .35, p: ring(21.4, pond, 2.35, 1.5, 16), s: 0 }, { k: 'duck', v: .35, p: ring(21.4, pond, 2.35, 1.5, 16), s: 1 }, { k: 'duck', v: .3, p: ring(21.4, pond, 2.5, 1.6, 16, 3).reverse(), s: 0 },
  ]
  function settle(m) {
    let s = m.s % m.total, i = 0
    while (s > m.len[i]) { s -= m.len[i]; i = (i + 1) % m.p.length }
    const a = m.p[i], b = m.p[(i + 1) % m.p.length], f = m.len[i] ? s / m.len[i] : 0
    m.x = a[0] + (b[0] - a[0]) * f; m.y = a[1] + (b[1] - a[1]) * f
    if (m.len[i] > .01) { m.hx = (b[0] - a[0]) / m.len[i]; m.hy = (b[1] - a[1]) / m.len[i]; m.d = (round(Math.atan2(m.hy, m.hx) / (PI / 4)) + 8) % 8 }
  }
  for (const m of movers) {
    m.len = m.p.map((a, i) => { const b = m.p[(i + 1) % m.p.length]; return hypot(b[0] - a[0], b[1] - a[1]) })
    m.total = m.len.reduce((a, b) => a + b); m.go = 1; settle(m)
  }
  const cars = movers.filter((m) => m.car)
  // Whoever comes later on the list gives way at the crossings.
  const crossings = D.streets.map((y) => [V, y]), inside = (m, [x, y], r) => Math.abs(m.x - x) < r && Math.abs(m.y - y) < r
  function clear(m) {
    for (const o of cars) if (o !== m) {
      const dx = o.x - m.x, dy = o.y - m.y, ahead = dx * m.hx + dy * m.hy, side = Math.abs(dx * m.hy - dy * m.hx)
      if (ahead > 0 && ahead < 2.4 && side < .6 && o.hx * m.hx + o.hy * m.hy > .3) return false
    }
    const c = crossings.find((q) => !inside(m, q, 1.35) && inside(m, q, 2.3) && (q[0] - m.x) * m.hx + (q[1] - m.y) * m.hy > 0)
    return !c || !cars.some((o) => o !== m && (inside(o, c, 1.35) || inside(o, c, 2.3) && (c[0] - o.x) * o.hx + (c[1] - o.y) * o.hy > 0 && cars.indexOf(o) < cars.indexOf(m) && o.go > .3))
  }
  function step(dt) {
    for (const m of movers) {
      const free = !m.car || clear(m)
      m.go = free ? min(1, m.go + dt * 4) : max(0, m.go - dt * 9)
      m.s += m.v * m.go * dt
      settle(m)
    }
  }

  // ---- the town floats in a black sky with stars, and one great moon goes round it
  let space, veil, shape, shaded
  const rough = (a, b) => { const v = sin(a * 127.1 + b * 311.7) * 43758.5453; return v - floor(v) }
  function cosmos() {
    const el = canvas(W, H), g = el.getContext('2d'), dot = (x, y, w, color) => { g.fillStyle = color; g.fillRect(round(x), round(y), w, w) }
    dot(0, 0, W, '#05060b')
    for (let i = 0; i < 760; i++) {
      const k = rough(i, 3)
      g.globalAlpha = .3 + .7 * k
      dot(rough(i, 1) * W, rough(i, 2) * H, k > .93 ? 2 : 1, ['#ffffff', '#cfe0ff', '#ffe9c4', '#ffffff'][i % 4])
    }
    g.globalAlpha = 1
    return el
  }
  // The moon circles the town, and we look on from the side of six o'clock. In the evening it comes in from the left,
  // near and large; at midnight it is behind the town, far and small; in the morning it leaves on the right, growing
  // again. By day it passes behind our backs. near is 1 at both sides of the town, less behind it.
  const EYE = .771
  function moonAt(hour) {
    const a = hour / 12 * PI, deep = EYE + cos(a)
    if (deep < .2) return null
    const near = EYE / deep
    return { x: round(640 + 436 * near * sin(a)), y: round(104 + 127 * (near - .435)), r: 2 * round(65 * near ** .31) }
  }
  // Its light is kept low, so the town stays the brightest thing in the picture. It is brightest behind the town and
  // grows darker towards both edges, as it grows larger.
  const shade = (r) => max(0, min(.5, (r - 100) * .008))
  function lunar(r) {
    const half = round(r * 1.36), el = canvas(half * 2, half * 2), g = el.getContext('2d'), dot = (x, y, w, color) => { g.fillStyle = color; g.fillRect(round(x), round(y), w, w) }
    const cx = half, cy = half, tones = ['#f7f0d8', '#e8e0c8', '#d1c9b3', '#bbb3a1', '#9d978c', '#7e7a75'], q = g.createRadialGradient(cx, cy, r * .85, cx, cy, r * 1.3)
    q.addColorStop(0, 'rgba(240,232,204,.34)'); q.addColorStop(1, 'rgba(214,208,184,0)'); g.fillStyle = q; g.fillRect(0, 0, half * 2, half * 2)
    // Craters: middle and size as shares of the moon. Their upper left rim lies in shade, the lower right one in light.
    const craters = [[-.4, -.32, .2], [.2, .1, .25], [-.14, .52, .15], [.5, -.4, .14], [-.68, .2, .11], [.05, -.62, .12], [.62, .3, .1], [-.3, .12, .08], [.3, .62, .09], [-.08, -.2, .06], [.36, -.14, .05], [-.52, -.62, .07], [.02, .84, .06]]
    for (let y = -r; y <= r; y += 2) for (let x = -r; x <= r; x += 2) {
      const d = hypot(x, y) / r
      if (d > 1) continue
      // The dark seas are broad and soft.
      let k = .18 + .5 * d ** 4 * max(0, (x + y) / r) + (sin(x / r * 5.2 + 1.4) * sin(y / r * 6 - x / r * 2.7 + .6) > .35 ? .2 : 0) + (rough(round(x / r * 70), round(y / r * 70)) - .5) * .1
      for (const [u, v, s] of craters) { const e = hypot(x - u * r, y - v * r) / (s * r), side = (x - u * r + y - v * r) / (s * r); if (e < 1) k += e > .8 ? (side < 0 ? .38 : -.2) : .2 }
      dot(cx + x, cy + y, 2, tones[max(0, min(5, floor(k * 6)))])
    }
    g.globalCompositeOperation = 'source-atop'; g.globalAlpha = shade(r); g.fillStyle = '#05060b'; g.fillRect(0, 0, half * 2, half * 2)
    return el
  }
  // The moon with the town cut out of it, painted anew when it has moved.
  // When the GM turns the hour it slides to its new place within a few seconds.
  let moon, moonOf, risen, risenAt, hand, place
  function rise(hour, dt) {
    // Counted from noon, the night lies in one piece. It enters at 3.7 (15:42) and is gone at 20.3 (8:18), both out of sight.
    const night = (h) => (h + 12) % 24, seen = moonAt(hour), up = hand !== undefined && moonAt(hand)
    const at = up ? night(hand) : 3.75, way = (seen ? night(hour) : 20.4) - at
    hand = !dt || hand === undefined || !up && !seen || Math.abs(way) < .03 ? hour : (at + sign(way) * min(Math.abs(way), max(1.5, Math.abs(way) * 1.6) * dt) + 12) % 24
    place = moonAt(hand)
    if (!place) return
    const { x, y, r } = place, key = [x, y, r, made.key].join()
    if (key === risenAt) return
    risenAt = key
    if (moonOf !== r) { moonOf = r; moon = lunar(r); risen = canvas(moon.width, moon.height) }
    const g = risen.getContext('2d')
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, moon.width, moon.height); g.drawImage(moon, 0, 0)
    g.globalCompositeOperation = 'destination-out'; g.drawImage(shape, moon.width / 2 - x, moon.height / 2 - y)
  }
  const moonlight = (g, k = 1) => { if (place) { g.globalAlpha = k; g.drawImage(risen, place.x - risen.width / 2, place.y - risen.height / 2); g.globalAlpha = 1 } }
  // The part of the moon beyond the edge of the map: the same picture on the page, under the map.
  let outside, outsideOf
  function overhang(map, stage) {
    if (!outside) { outside = canvas(1, 1); outside.className = 'skyMoon'; stage.prepend(outside) }
    const k = map.clientWidth / W, l = map.clientHeight / H, near = place && (place.x - place.r * 1.3 < 0 || place.x + place.r * 1.3 > W || camera.zoom > 1)
    outside.hidden = !near
    if (!near) return
    if (outsideOf !== moonOf) { outsideOf = moonOf; outside.width = moon.width; outside.height = moon.height; outside.getContext('2d').drawImage(moon, 0, 0) }
    const at = toScreen(place.x - moon.width / 2, place.y - moon.height / 2)
    Object.assign(outside.style, { left: map.offsetLeft + at.x * k + 'px', top: map.offsetTop + at.y * l + 'px', width: moon.width * camera.zoom * k + 'px', height: moon.height * camera.zoom * l + 'px' })
  }
  // The same sky for the strips beside the map, handed to the page once and fitted to the size of the map.
  let sent, fitted
  function surround(map) {
    const stage = map.closest?.('#stage'), size = [map.clientWidth, map.clientHeight, stage?.clientHeight].join()
    if (!stage?.style || !space?.toBlob) return
    overhang(map, stage)
    // The map keeps its shape inside its box, so the box says how large the picture really is.
    const k = min(map.clientWidth / W, map.clientHeight / H)
    if (!sent) { sent = true; space.toBlob((b) => b && stage.style.setProperty('--space', 'url(' + URL.createObjectURL(b) + ')')) }
    if (size !== fitted) { fitted = size
      // A tall phone gets one large sky instead of a moon under every map.
      stage.style.setProperty('--space-size', stage.clientHeight > H * k * 1.4 ? 'cover' : round(W * k) + 'px ' + round(H * k) + 'px')
    }
  }
  // Open sky: neither town nor moon. The town is remembered as one byte for each point of the map.
  let solid
  const open = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !solid?.[(floor(y) * W + floor(x)) * 4 + 3] && !(place && hypot(x - place.x, y - place.y) < place.r + 6)
  // Now and then a star flashes, each at its own pace.
  const stars = Array.from({ length: 150 }, (_, i) => ({ x: round(rough(i, 11) * W), y: round(rough(i, 12) * H), every: 6 + rough(i, 13) * 10, from: rough(i, 14) * 16, big: i % 3 === 0, color: i % 4 === 1 ? '#ffe9b8' : i % 4 === 2 ? '#cfe0ff' : '#ffffff' }))
  function twinkle(g, t) {
    for (const { x, y, every, from, big, color } of stars) {
      const at = (t + from) % every
      if (at > 1.4 || !open(x, y)) continue
      const k = sin(at / 1.4 * PI)
      g.globalAlpha = k; g.fillStyle = color
      g.fillRect(x, y, 2, 2)
      if (big && k > .45) { const l = k > .8 ? 4 : 2; g.globalAlpha = k * .7; g.fillRect(x - l, y, l * 2 + 2, 2); g.fillRect(x, y - l, 2, l * 2 + 2) }
    }
    g.globalAlpha = 1
  }
  // A shooting star crosses one of the upper corners, two or three times a minute.
  const SLOT = 13
  function meteor(t) {
    const n = floor(t / SLOT), at = t - n * SLOT - 2 - rough(n, 21) * 8, long = .9 + rough(n, 22) * .5
    if (rough(n, 20) > .55 || at < 0 || at > long) return null
    const left = rough(n, 23) < .5, x = 70 + rough(n, 24) * 330, way = 300 * at / long, down = .3 + rough(n, 25) * .25
    return { x: left ? x + way : W - x - way, y: 24 + rough(n, 26) * 110 + way * down, side: left ? 1 : -1, down, light: min(1, at * 6, (long - at) * 4) }
  }
  function shoot(g, t) {
    const m = meteor(t)
    if (!m) return
    for (let i = 0; i < 44; i++) {
      const x = 2 * round((m.x - m.side * i * 2) / 2), y = 2 * round((m.y - i * 2 * m.down) / 2)
      if (!open(x, y)) continue
      g.globalAlpha = m.light * (1 - i / 44) ** 1.6; g.fillStyle = i < 5 ? '#ffffff' : i < 18 ? '#dcebff' : '#9fc0ff'
      g.fillRect(x, y, 2, i < 3 ? 4 : 2)
    }
    g.globalAlpha = 1
  }

  // ---- the chief in stone: the resident as they look today, turned to grey rock
  let stone, stoneOf, stoneTry = 0, stoneAt = 0
  function sculpt(v, now) {
    const gear = (v?.gear || []).filter((k) => !townRules.pets.includes(k) && !townRules.vehicleKeys.includes(k)), of = v ? JSON.stringify([v.id, v.hair, v.skin, v.color, gear]) : ''
    if (of !== stoneOf) { stoneOf = of; stoneTry = 0; stone = undefined }
    // Clothes may still be on their way, so the first few seconds look again.
    if (!v || stoneTry > 8 || stoneTry && now - stoneAt < 900) return
    const el = canvas(96, 96), g = el.getContext('2d', { willReadFrequently: true })
    stoneAt = now
    if (!figure(g, { ...v, name: '', sprite: undefined, gear, hat: false, snack: false, facing: 0, stride: 0 }, 48, 92, 32)) return
    stoneTry++
    const im = g.getImageData(0, 0, 96, 96), d = im.data, ramp = [[58, 60, 74], [92, 95, 110], [126, 130, 144], [160, 164, 174], [192, 196, 202], [222, 225, 228]]
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 90) { d[i + 3] = 0; continue }
      const light = (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255, x = (i / 4) % 96, y = floor(i / 4 / 96)
      d.set(ramp[max(0, min(5, floor(light * 5.4 + .5 + (rough(x, y) > .9 ? -.6 : 0))))], i); d[i + 3] = 255
    }
    g.putImageData(im, 0, 0)
    stone = el
  }
  const stand = (g, p, dx = 0, dy = 0) => { if (p.top && stone) g.drawImage(stone, p.x + p.top[0] - 48 + dx, p.y + p.top[1] - 92 + dy) }

  // ---- the flag of Lũng Cú: every column of the cloth rides on the wind, further out the wider
  let cloth
  function flutter(g, [x, y, w, h], t) {
    if (!cloth) {
      cloth = canvas(w, h)
      const q = cloth.getContext('2d'), R = h * .33, inner = R * .382
      q.fillStyle = '#e02b20'; q.fillRect(0, 0, w, h); q.fillStyle = '#ffdf2e'
      for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) {
        // Folded into one tenth of the star, a point is inside when it lies below the line from tip to notch.
        const dx = a + .5 - w / 2, dy = b + .5 - h / 2 - R * .06, turn = PI / 5, k = Math.abs(((Math.atan2(dx, -dy) + turn * 11) % (turn * 2)) - turn), u = hypot(dx, dy) * cos(k), v = hypot(dx, dy) * sin(k)
        if ((inner * cos(turn) - R) * v - inner * sin(turn) * (u - R) >= 0) q.fillRect(a, b, 1, 1)
      }
    }
    const lift = (a) => round(min(1, a / 14) * (2.1 * sin(a * .19 - t * 5.2) + .9 * sin(a * .33 - t * 8.1 + 1)))
    g.fillStyle = '#2a1a33'
    for (let a = 0; a <= w; a++) g.fillRect(x + a, y + lift(min(a, w - 1)) - 1, 1, h + 2)
    for (let a = 0; a < w; a++) {
      const b = y + lift(a), slope = cos(a * .19 - t * 5.2) * min(1, a / 14)
      g.drawImage(cloth, a, 0, 1, h, x + a, b, 1, h)
      if (Math.abs(slope) > .45) { g.fillStyle = slope > 0 ? 'rgba(70,6,30,.24)' : 'rgba(255,214,150,.2)'; g.fillRect(x + a, b, 1, h) }
    }
  }
  const flag = (g, p, t) => p.mast && flutter(g, [p.x + p.mast[0], p.y + p.mast[1], p.mast[2], p.mast[3]], t)

  // What moves on the landmark, in its three passes. See landmark-life.js.
  const life = (g, p, pass, t, k = 0, a = 1) => { const key = p.mark === 'landmark' && townMap.alive(); if (key) landmarkLife.draw(g, key, pass, p.x, p.y, t, k, a) }

  // ---- still parts are painted once, until a home is built or taken away
  let back, windowsLit, made
  function prepare(lots, owned) {
    const all = standing(lots), key = all.map((p) => p.lot || (p.mark || p.feast ? p.f[0][0] : '')).join() + '|' + owned + season + late
    if (key === made?.key && made.all === all) return all
    made = { key, all }
    back ||= canvas(W, H); windowsLit ||= canvas(W, H)
    let g = back.getContext('2d')
    g.imageSmoothingEnabled = false
    g.clearRect(0, 0, W, H); g.drawImage(land, 0, 0)
    for (const p of all) if (p.empty) cell(g, D.earth[0], p.empty.x + D.earth[1], p.empty.y + D.earth[2])
    for (const p of all) cell(g, p.under[0], p.x + p.under[1], p.y + p.under[2])
    // The sky with the town cut out of it. Night darkens the whole picture, then this gives the stars their light back.
    veil ||= canvas(W, H); space ||= cosmos()
    g = veil.getContext('2d')
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.drawImage(space, 0, 0)
    g.globalCompositeOperation = 'destination-out'; g.drawImage(land, 0, 0)
    for (const p of all) { const [n, x, y] = p.f[0]; cell(g, n, p.x + x, p.y + y) }
    // The outline of the town, for the colour of the season: the stars keep their own.
    shape ||= canvas(W, H); shaded = ''
    g = shape.getContext('2d')
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.drawImage(land, 0, 0)
    for (const p of all) { const [n, x, y] = p.f[0]; cell(g, n, p.x + x, p.y + y) }
    solid = g.getImageData?.(0, 0, W, H)?.data
    // Light in the windows, cut out by whatever stands in front.
    g = windowsLit.getContext('2d')
    g.imageSmoothingEnabled = false; g.globalCompositeOperation = 'source-over'
    g.clearRect(0, 0, W, H)
    for (const p of all) {
      const [n, x, y] = p.f[0]
      g.globalCompositeOperation = 'destination-out'; cell(g, n, p.x + x, p.y + y)
      if (p.lit !== undefined && (!p.lot || owned.includes(',' + p.lot + ','))) { g.globalCompositeOperation = 'source-over'; cell(g, p.lit, p.x + x, p.y + y) }
    }
    return all
  }

  let last = 0, clock = 0
  const glints = Array.from({ length: 24 }, (_, i) => { const a = i * 2.399, r = .5 + .33 * (i * 7 % 11 / 11); return [21.4 + 3.9 * r * cos(a), pond + 2.3 * r * sin(a), i * .37] })
  // The town by day. Returns false until the pictures are here.
  function draw(g, now, { lots, owned = '', still, dark = 0, rain, look = 'summer', chief, hour = 0 }) {
    season = look; snowy = look === 'winter'; late = dark > .65
    g.fillStyle = '#05060b'; g.fillRect(0, 0, W, H)
    if (!ready()) return false
    sculpt(chief, now)
    const all = prepare(lots, owned), dt = still ? 0 : max(0, min(.1, (now - last) / 1000))
    last = now; clock += dt
    if (dt) step(dt)
    const t = clock
    g.imageSmoothingEnabled = false
    rise(hour, dt)
    g.drawImage(space, 0, 0); moonlight(g)
    g.drawImage(back, 0, 0)
    g.fillStyle = '#b9eefa'
    if (!snowy) for (const [x, y, o] of glints) { const k = (t * .6 + o) % 2, [a, b] = flat(x, y), w = k < .2 || k > .5 ? 3 : 6; if (k < .7) g.fillRect(a - (w >> 1), b, w, 1) }
    waves(g, t)
    if (season === 'summer') for (const m of movers) if (m.hot && !(m.day && dark > .65)) wake(g, m, t)
    if (typeof commonsUI !== 'undefined') commonsUI.ground(g, townMap.spot)
    // Travellers go right after the last thing they walk in front of.
    const slots = all.map(() => []), first = []
    for (const m of movers.filter((v) => !(v.day && dark > .65) && !(snowy && (v.k === 'duck' || v.warm)) && !(v.hot && season !== 'summer')).sort((a, b) => a.x + a.y - b.x - b.y)) {
      const frames = D.movers[m.k][m.d], [n, ox, oy] = frames[floor(t * (m.k === 'duck' ? 3 : 6 * max(.8, m.v))) % frames.length], [a, b] = flat(m.x, m.y)
      const x = a + ox, y = b + oy, [, , w, h] = D.at[n]
      let j = -1
      all.forEach((p, i) => {
        const q = townMap.box(p)
        if (q.x > x + w || q.x + q.w < x || q.y > y + h || q.y + q.h < y) return
        if (p.wall ? m.x >= p.tx - .1 || m.y >= p.ty - .1 : p.d <= m.x + m.y + (m.car ? .3 : 0)) j = i
      })
      ;(j < 0 ? first : slots[j]).push([n, x, y])
    }
    for (const a of first) cell(g, ...a)
    all.forEach((p, i) => {
      const n = p.f.length, k = n === 1 ? 0 : floor(p.b === 'flagpole' ? t * 7 : p.b === 'fountain' ? t * 8 : t * 2.2 + p.d * 1.7) % n, [c, x, y] = p.f[k]
      life(g, p, 'back', t); cell(g, c, p.x + x, p.y + y); stand(g, p); flag(g, p, t); life(g, p, 'front', t); life(g, p, 'light', t)
      if (p.feast && typeof commonsUI !== 'undefined') commonsUI.centre(g, p, t)
      for (const a of slots[i]) cell(g, ...a)
    })
    if (!rain) all.filter((p) => p.smoke).forEach((p, i) => {
      if (i % 2) return
      for (let n = 0; n < 4; n++) {
        const k = (t * .32 + n / 4 + p.d * .13) % 1, r = k < .25 ? 2 : k < .6 ? 3 : 4, x = round(p.x + p.smoke[0] + k * 12 + sin(k * 6 + p.d) * 2), y = round(p.y + p.smoke[1] - 3 - k * 24)
        g.globalAlpha = .75 * (1 - k); g.fillStyle = '#f4efe8'
        g.fillRect(x - r + 1, y - r, 2 * r - 2, 2 * r); g.fillRect(x - r, y - r + 1, 2 * r, 2 * r - 2)
      }
    })
    g.globalAlpha = 1
    if (!rain && dark < .5) play(g, t)
    return true
  }
  // Waves roll in, break along the beach and run up the sand. The outer sea falls over the edge.
  const { x0, x1, y0, y1, shore, isle } = D.beach
  const coast = (y) => { const k = max(0, min(shore.length - 1.001, (y - y0) * 5)), i = floor(k); return shore[i] + (shore[i + 1] - shore[i]) * (k - i) }
  const dry = (x, y) => hypot(x - isle.x, y - isle.y) < isle.r + .3 || x < 37.1 && Math.abs(y - isle.y) < .45
  function waves(g, t) {
    const sheer = .32 + .3 * sin(t * .9)
    for (let y = y0 + .05; y < y1 - .05; y += .055) {
      if (Math.abs(y - isle.y) < .45) continue
      const c = coast(y), [a, b] = flat(c - sheer + .12 * sin(y * 2.7 + t * .5), y), [e] = flat(c + .1, y)
      g.globalAlpha = .5; g.fillStyle = '#9fe9e4'; g.fillRect(a, b, max(1, e - a), 1)
      g.globalAlpha = .95; g.fillStyle = '#ffffff'; g.fillRect(a, b, 2, 1)
    }
    for (let n = 0; n < 3; n++) {
      const k = (t * .085 + n / 3) % 1, off = 5.2 * (1 - k)
      g.fillStyle = '#effdff'
      for (let y = y0 + .1; y < y1 - .1; y += .11) {
        const x = coast(y) + off + .16 * sin(y * 1.9 + n * 2), gap = sin(y * 1.3 + n * 2.1 + floor(t * .085 + n / 3) * 1.7)
        if (x > x1 - .1 || gap < -.15 || dry(x, y)) continue
        const [a, b] = flat(x, y)
        g.globalAlpha = min(1, k * 5) * min(1, gap + .4) * (k > .75 ? .95 : .6); g.fillRect(a, b, 3, k > .75 ? 2 : 1)
      }
    }
    g.fillStyle = '#ffffff'
    for (let i = 0; i < 92; i++) {
      const k = (t * .8 + i * .618) % 1, [a, b] = flat(x1, y0 + .3 + i * (y1 - y0 - .6) / 92)
      g.globalAlpha = .8 * (1 - k); g.fillRect(a, round(b + k * 24), 1, 4)
    }
    g.globalAlpha = 1
  }
  // The foam a motor boat leaves behind.
  function wake(g, m, t) {
    for (let i = 0; i < 26; i++) {
      const far = i * .13, side = i % 2 ? 1 : -1, w = .1 + far * .2, [a, b] = flat(m.x - m.hx * (.5 + far) - m.hy * w * side, m.y - m.hy * (.5 + far) + m.hx * w * side)
      g.globalAlpha = .9 * (1 - i / 27); g.fillStyle = floor(t * 14 + i) % 3 ? '#ffffff' : '#c9f4f4'; g.fillRect(a - 1, b, i < 8 ? 4 : 3, i < 8 ? 2 : 1)
    }
    g.globalAlpha = 1
  }
  // A parasail high above the sea, on the rope of the boat that pulls it.
  function parasail(g, m, t) {
    const [bx, by] = flat(m.x - m.hx * .7, m.y - m.hy * .7), [ax, ay] = flat(m.x - m.hx * 2.6, m.y - m.hy * 2.6), x = round(ax + 26 + 5 * sin(t * .7)), y = round(ay - 44 + 4 * sin(t * 1.1))
    g.fillStyle = '#f4ead0'
    for (let i = 0; i <= 40; i++) { const k = i / 40; g.fillRect(round(bx + (x - bx) * k), round(by - 6 + (y - by + 6) * k + 9 * sin(k * PI)), 1, 1) }
    const tones = ['#e8452c', '#ffd23f', '#3f8fe0', '#58b98a', '#ec6aa0']
    for (let u = -17; u <= 17; u++) {
      const c = Math.sqrt(1 - (u / 18) ** 2), top = round(y - 22 - 13 * c), low = round(y - 21 - 4 * c + (floor((u + 17) / 7) % 2 ? 0 : 1))
      g.fillStyle = '#4a2b3a'; g.fillRect(x + u, top - 1, 1, low - top + 2)
      g.fillStyle = tones[floor((u + 17) / 7)]; g.fillRect(x + u, top, 1, low - top)
      g.fillStyle = 'rgba(255,255,255,.35)'; if (u < 4) g.fillRect(x + u, top, 1, 3)
      if (u % 6 === 0) { g.fillStyle = '#f4ead0'; for (let i = 0; i < 16; i++) g.fillRect(round(x + u * (1 - i / 16)), low + 1 + round(i * (y - 4 - low) / 16), 1, 1) }
    }
    // The rider: an orange life vest, legs swinging.
    const swing = round(sin(t * 2.2))
    for (const [a, b, w, h, c] of [[-3, -7, 7, 7, '#4a2b3a'], [-2, -6, 5, 5, '#f3c29a'], [-3, -8, 7, 3, '#6b4226'], [-4, 0, 9, 6, '#4a2b3a'], [-3, 0, 7, 5, '#ff8a2a'], [-2 + swing, 5, 2, 5, '#e0a77c'], [1 + swing, 5, 2, 5, '#e0a77c']]) { g.fillStyle = c; g.fillRect(x + a, y + b, w, h) }
  }
  // A kite on the string of a child on the pitch: a diamond, a swallow or a round fish.
  function kite(g, t, hx, hy, kind, dx, dy, one, two) {
    const x = round(hx + dx + 16 * sin(t * .6)), y = round(hy + dy + 8 * sin(t * 1.1)), bar = (u, v, w, color, h = 1) => { g.fillStyle = color; g.fillRect(round(x + u), round(y + v), round(w), h) }
    g.strokeStyle = '#fff6dcb0'; g.lineWidth = 1; g.beginPath(); g.moveTo(hx, hy - 12); g.quadraticCurveTo((hx + x) / 2 + dx * .3, (hy + y) / 2 + 22, x, y); g.stroke()
    if (kind === 'diamond') for (let i = -8; i <= 8; i++) { const w = 7 - Math.abs(i) * .8; bar(-w, i, w, i < 0 ? one : two); bar(0, i, w, i < 0 ? two : one) }
    if (kind === 'swallow') {
      for (let i = 0; i < 7; i++) { bar(-12 + i, -5 + i, 12 - i, i < 2 ? two : one); bar(0, -5 + i, 12 - i, i < 2 ? two : one) }
      bar(-1, -8, 3, '#3b2a3a', 3); bar(-1, 0, 3, two, 6); bar(-4, 5, 3, one, 4); bar(3, 5, 3, one, 4)
    }
    if (kind === 'fish') {
      for (let i = -7; i <= 7; i++) { const w = 9 * Math.sqrt(1 - i * i / 60); bar(-w, i, 2 * w, i > 3 ? two : one) }
      for (let i = 0; i < 6; i++) { bar(-14 + i, -5 + i, 6 - i * .6, two); bar(8 + i * -.4, -5 + i, 6 - i * .6, two) }
      bar(-5, -3, 4, '#ffffff', 4); bar(2, -3, 4, '#ffffff', 4); bar(-3, -2, 2, '#3b2a3a', 2); bar(2, -2, 2, '#3b2a3a', 2); bar(-2, 3, 5, '#3b2a3a')
    }
    for (let i = 0; i < 5; i++) bar(-2 + 3 * sin(t * 3 - i), 11 + i * 4, 4, i % 2 ? two : one, 2)
  }
  // Small life of each season by day: butterflies, a kite over the pitch, leaves turning in the wind.
  const gardens = [[21, 27.6 + P], [26, 30 + P], [17.2, 30.6 + P], [7.3, 24.6], [19.6, 16.6], [24.2, 9.6], [3.6, 11.6], [17, 15.4]]
  function play(g, t) {
    if (season === 'spring' || season === 'summer') gardens.forEach(([x, y], i) => {
      const [a, b] = flat(x, y), u = round(a + 24 * sin(t * .5 + i * 2) + 8 * sin(t * 1.7 + i)), v = round(b - 14 + 9 * sin(t * .9 + i * 3)), open = floor(t * 7 + i) % 2
      g.fillStyle = '#3b2a3a'; g.fillRect(u, v - 1, 1, 3)
      g.fillStyle = ['#ff9ecb', '#ffd75e', '#8fc7ff', '#ffffff'][i % 4]
      if (open) { g.fillRect(u - 3, v - 2, 3, 3); g.fillRect(u + 1, v - 2, 3, 3); g.fillRect(u - 2, v + 1, 2, 1); g.fillRect(u + 1, v + 1, 2, 1) } else { g.fillRect(u - 1, v - 3, 1, 4); g.fillRect(u + 1, v - 3, 1, 4) }
    })
    if (season === 'summer') movers.filter((v) => v.sail).forEach((m) => parasail(g, m, t))
    if (season === 'summer') movers.filter((v) => v.kite).forEach((m, i) => kite(g, t + i * 2.3, ...flat(m.x, m.y), ...m.kite))
    if (season === 'autumn') for (let i = 0; i < 16; i++) {
      const k = (t * .11 + i * .618) % 1, [a, b] = flat(3 + i * 7 % 29 + k * 4, 3 + i * 11 % 38 - k * 2)
      g.globalAlpha = sin(k * PI); g.fillStyle = ['#e2782a', '#f0b83e', '#be3e26'][i % 3]
      g.fillRect(round(a + 5 * sin(k * 26 + i)), round(b - 4 - 7 * Math.abs(sin(k * 9 + i))), floor(t * 6 + i) % 2 ? 3 : 2, floor(t * 6 + i) % 2 ? 1 : 2)
    }
    g.globalAlpha = 1
  }
  // Where the night lets go: street lamps, homes, the square and the headlights.
  function lights(lots, dark) {
    const pools = [[...flat(21.6, 12.8), 118, 52, 1]], lifts = [[...flat(21, 12), 150, 110, .8]], moving = []
    for (const p of standing(lots)) {
      const b = townMap.box(p)
      if (p.b === 'streetlight') { pools.push([p.x, p.y, 34, 15, .85]); lifts.push([p.x, p.y - 24, 24, 24, .8]) }
      else if (p.b === 'glass') lifts.push([b.x + b.w / 2, b.y + b.h * .6, 44, 40, .5])
      else if (p.wall) { pools.push([p.x - 4, p.y - 2, 46, 20, .6]); lifts.push([b.x + b.w / 2, b.y + b.h * .55, b.w * 1.1, b.h * 1.1, .5]) }
    }
    if (dark > .2) for (const m of cars) if (!(m.day && dark > .65)) { const [x, y] = flat(m.x + m.hx * 1.5, m.y + m.hy * 1.5); moving.push([x, y, 26, 12, .9]) }
    return { pools, lifts, moving }
  }
  // After dark: windows, lamp heads, and sparks over the well at any hour.
  function glow(g, dark, still) {
    if (!made) return
    const k = max(0, min(1, (dark - .35) * 3)), t = still ? 1 : clock
    // The sky stays black from the first shade of evening on: only the town takes its colour.
    const sky = min(1, dark * 6)
    if (sky > 0) { g.globalAlpha = sky * (.95 - .15 * k); g.drawImage(veil, 0, 0); moonlight(g, sky) }
    // After the dark, so it does not dim them.
    if (!still) { twinkle(g, t); shoot(g, t) }
    if (k) {
      g.globalAlpha = k * .95; g.drawImage(windowsLit, 0, 0)
      // The flag has its own lamp.
      g.globalAlpha = k * .8; for (const p of made.all) { flag(g, p, clock); life(g, p, 'light', clock, k, k); if (p.feast && typeof commonsUI !== 'undefined') commonsUI.glow(g, p, clock, k) }
      if (!halo) {
        halo = canvas(44, 44)
        const q = halo.getContext('2d'), ball = q.createRadialGradient(22, 22, 1, 22, 22, 22)
        ball.addColorStop(0, 'rgba(255,232,160,.75)'); ball.addColorStop(.35, 'rgba(255,208,110,.3)'); ball.addColorStop(1, 'rgba(255,190,80,0)')
        q.fillStyle = ball; q.fillRect(0, 0, 44, 44)
      }
      g.globalAlpha = k
      for (const p of made.all) if (p.b === 'streetlight') g.drawImage(halo, p.x - 22, p.y - 50)
    }
    // The lighthouse turns its two beams over town and sea.
    const tower = k && made.all.find((p) => p.b === 'lighthouse')
    if (tower) {
      const x = tower.x + tower.lamp[0], y = tower.y + tower.lamp[1]
      g.save(); g.globalCompositeOperation = 'lighter'
      for (const side of [0, PI]) {
        const a = t * .55 + side, far = [440 * cos(a), 220 * sin(a)], wide = 15 + 30 * Math.abs(cos(a)), ray = g.createLinearGradient(x, y, x + far[0], y + far[1])
        ray.addColorStop(0, 'rgba(255,240,170,.55)'); ray.addColorStop(.35, 'rgba(255,232,150,.2)'); ray.addColorStop(1, 'rgba(255,232,150,0)')
        g.globalAlpha = k * (.75 + .25 * sin(a)); g.fillStyle = ray
        g.beginPath(); g.moveTo(x, y - 3); g.lineTo(x + far[0] - wide * sin(a), y + far[1] - wide * Math.abs(cos(a)) - 6); g.lineTo(x + far[0] + wide * sin(a), y + far[1] + wide * Math.abs(cos(a)) + 6); g.lineTo(x, y + 3); g.closePath(); g.fill()
      }
      g.restore()
      g.globalAlpha = k; g.drawImage(halo, x - 33, y - 33, 66, 66)
    }
    const { x, top } = fixedAt(9)
    for (let n = 0; n < 7; n++) {
      const s = (t * .35 + n / 7) % 1, a = round(x + sin(n * 2.3 + s * 3) * 17), b = round(top + 18 - s * 44)
      g.globalAlpha = sin(s * PI); g.fillStyle = n % 2 ? '#fff3b0' : '#9ff3ff'
      g.fillRect(a, b - 1, 1, 3); g.fillRect(a - 1, b, 3, 1)
    }
    g.globalAlpha = 1
  }

  // ---- the chosen place: its own shape again, inside a band of light
  let lifted, liftedKey, halo
  const PAD = 7
  function highlight(g, site, lots, now) {
    const own = standing(lots).filter((p) => p.site === site && p.b !== 'plastic-chair' && p.b !== 'glass'), beat = now === undefined ? .8 : .7 + .3 * sin(now / 190)
    const area = townMap.grounds[site]
    if (area && site !== 10) {
      const [l, r, t, b] = area, p = [[l, t], [r, t], [r, b], [l, b]].map((q) => flat(...q))
      g.save(); g.lineJoin = 'round'
      for (const [w, color, a] of [[7, '#ffd75e', .35 * beat], [4, '#4a2b1a', .8], [2, '#fff6dc', 1]]) { g.globalAlpha = a; g.lineWidth = w; g.strokeStyle = color; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.stroke() }
      g.restore()
    }
    if (!own.length || !ready()) return
    const key = site + '|' + (made?.key || '') + stoneOf + stoneTry
    if (key !== liftedKey) {
      liftedKey = key
      const boxes = own.map(townMap.box), x = min(...boxes.map((b) => b.x)) - PAD, y = min(...boxes.map((b) => b.y), ...own.filter((p) => p.top).map((p) => p.y + p.top[1] - 34)) - PAD
      const w = max(...boxes.map((b) => b.x + b.w)) - x + PAD, h = max(...boxes.map((b) => b.y + b.h)) - y + PAD
      const stamp = (q, dx, dy) => own.forEach((p) => { cell(q, p.f[0][0], p.x + p.f[0][1] - x + dx, p.y + p.f[0][2] - y + dy); stand(q, p, dx - x, dy - y) })
      const grown = (color, reach) => {
        const el = canvas(w, h), q = el.getContext('2d')
        for (let dx = -reach; dx <= reach; dx++) for (let dy = -reach; dy <= reach; dy++) if (hypot(dx, dy) <= reach + .3) stamp(q, dx, dy)
        q.globalCompositeOperation = 'source-in'; q.fillStyle = color; q.fillRect(0, 0, w, h)
        return el
      }
      const shape = canvas(w, h), q = shape.getContext('2d')
      q.imageSmoothingEnabled = false
      stamp(q, 0, 0)
      // A little brighter than its neighbours.
      q.globalCompositeOperation = 'lighter'; q.globalAlpha = .14; stamp(q, 0, 0)
      lifted = { x, y, shape, halo: grown('#ffc93c', 6), glow: grown('#ffe27a', 4), line: grown('#fffbe8', 2) }
      // The statue stands in front of the big plot, so the light stays behind it.
      const front = own[0].mark === 'landmark' && made?.all.find((p) => p.top)
      if (front) for (const el of [lifted.shape, lifted.halo, lifted.glow, lifted.line]) {
        const e = el.getContext('2d')
        e.globalAlpha = 1; e.globalCompositeOperation = 'destination-out'
        cell(e, front.f[0][0], front.x + front.f[0][1] - x, front.y + front.f[0][2] - y); stand(e, front, -x, -y)
      }
    }
    g.globalAlpha = .28 * beat; g.drawImage(lifted.halo, lifted.x, lifted.y)
    g.globalAlpha = .6 * beat; g.drawImage(lifted.glow, lifted.x, lifted.y)
    g.globalAlpha = 1; g.drawImage(lifted.line, lifted.x, lifted.y); g.drawImage(lifted.shape, lifted.x, lifted.y)
    for (const p of own) { flag(g, p, clock); life(g, p, 'front', clock); life(g, p, 'light', clock) }
  }
  // A golden pyramid on its point, turning above the name. (x, y) is its tip, age how long it has been there in milliseconds:
  // it drops in, bounces, then hovers with rings of light under it and sparks around it.
  function arrow(g, x, y, now, age = 9999) {
    const still = now === undefined, t = still ? 0 : now / 1000, k = still ? 1 : min(1, age / 420)
    const fall = 1 - k, land = k < 1 ? 34 * fall * fall * Math.abs(Math.cos(k * PI * 1.5)) : 0
    x = round(x); y = round(y - 5 - land - (still ? 0 : 3 + 3 * sin(t * 4)))
    const turn = still ? .5 : t * 2.2 + fall * 5, R = 13, FLAT = 5, TALL = 21, top = y - TALL
    const corner = [0, 1, 2, 3].map((i) => { const a = turn + i * PI / 2; return [x + R * cos(a), top + FLAT * sin(a), a] })
    const fill = (points, color, dx = 0, dy = 0) => {
      g.fillStyle = color
      const low = Math.ceil(max(...points.map((p) => p[1])))
      for (let v = floor(min(...points.map((p) => p[1]))); v <= low; v++) {
        const cut = []
        points.forEach(([x0, y0], i) => { const [x1, y1] = points[(i + 1) % points.length], h = v + .5; if (y0 <= h !== y1 <= h) cut.push(x0 + (h - y0) / (y1 - y0) * (x1 - x0)) })
        if (cut.length > 1) { const l = round(min(...cut)), r = round(max(...cut)); g.fillRect(l + dx, v + dy, max(1, r - l), 1) }
      }
    }
    g.save()
    if (!still) {
      // Light behind it, and rings that open under the tip.
      const halo = g.createRadialGradient(x, y - 14, 2, x, y - 14, 30)
      halo.addColorStop(0, 'rgba(255,226,110,.6)'); halo.addColorStop(1, 'rgba(255,200,60,0)')
      g.globalAlpha = k * (.75 + .25 * sin(t * 5)); g.fillStyle = halo; g.fillRect(x - 30, y - 44, 60, 60)
      for (let i = 0; i < 2; i++) { const q = (t * .9 + i / 2) % 1; g.globalAlpha = k * (1 - q) * .9; g.strokeStyle = '#ffe48a'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y + 3, 4 + q * 18, 2 + q * 6, 0, 0, 7); g.stroke() }
    }
    g.globalAlpha = still ? 1 : min(1, k * 2)
    const sides = corner.map((p, i) => { const q = corner[(i + 1) % 4], a = p[2] + PI / 4; return { points: [p, q, [x, y]], front: sin(a), lit: cos(a) } }).filter((v) => v.front > .02)
    for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, -1], [-1, 1], [1, 1]]) { fill(corner, '#4a2b1a', dx, dy); for (const v of sides) fill(v.points, '#4a2b1a', dx, dy) }
    for (const v of sides) fill(v.points, v.lit < -.55 ? '#ffe27a' : v.lit < .1 ? '#ffc62e' : v.lit < .6 ? '#ee9f1c' : '#cf7c12')
    fill(corner, '#fff3b4'); fill(corner.map(([a, b]) => [x + (a - x) * .5, top + (b - top) * .5]), '#ffd95a')
    if (!still) for (let i = 0; i < 5; i++) {
      const q = (t * .8 + i / 5) % 1, a = i * 2.4 + t, u = round(x + cos(a) * (12 + q * 10)), v = round(y - 10 - q * 26)
      g.globalAlpha = k * sin(q * PI); g.fillStyle = i % 2 ? '#ffffff' : '#ffe27a'; g.fillRect(u - 2, v, 5, 1); g.fillRect(u, v - 2, 1, 5)
    }
    g.restore()
  }
  // One landmark by itself, for the windows of the contractor. False until the pictures are here.
  // With a time the picture is alive, and has room round it for what flies.
  function portrait(node, key, stage, t) {
    if (!sheet?.naturalWidth) return false
    const { f: [[n, ox, oy]], mast } = townMap.plot({ key, stage }), [u, v, w, h] = D.at[n]
    const moving = t !== undefined && stage === 3, px = moving ? 14 : 0, py = moving ? 34 : 0, g = node.getContext('2d')
    if (node.width !== w + px * 2 || node.height !== h + py) { node.width = w + px * 2; node.height = h + py }
    g.imageSmoothingEnabled = false
    g.clearRect(0, 0, node.width, node.height)
    const pass = (name) => moving && landmarkLife.draw(g, key, name, px - ox, py - oy, t)
    pass('back'); g.globalAlpha = 1
    g.drawImage(sheet, u, v, w, h, px, py, w, h)
    if (mast) flutter(g, [px + mast[0] - ox, py + mast[1] - oy, mast[2], mast[3]], moving ? t : 1)
    pass('front'); pass('light')
    return true
  }
  // The gift of the landmark drifts down on the town: gold and blue sparks round it, more with every level.
  function blessing(g, level, still) {
    const p = level && made?.all.find((v) => v.mark === 'landmark')
    if (!p) return
    const b = townMap.box(p), t = still ? 1 : clock, cx = b.x + b.w / 2
    for (let n = 0; n < 6 + level * 4; n++) {
      const k = (t * (.1 + n % 5 * .012) + n * .618) % 1, a = n * 2.4 + t * .5, x = round(cx + b.w * .46 * cos(a)), y = round(p.y - 58 + 40 * sin(a) - k * b.h * .72)
      g.globalAlpha = sin(k * PI) * .95; g.fillStyle = ['#ffe27a', '#fff8d8', '#8fe8ff'][n % 3]
      g.fillRect(x, y - 2, 1, 5); g.fillRect(x - 2, y, 5, 1)
      if (n % 4 === 0) g.fillRect(x - 1, y - 1, 3, 3)
    }
    g.globalAlpha = 1
  }
  let tinted
  function wash(g, color) {
    if (shaded !== color) {
      tinted ||= canvas(W, H)
      const q = tinted.getContext('2d')
      q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, W, H); q.fillStyle = color; q.fillRect(0, 0, W, H)
      q.globalCompositeOperation = 'destination-in'; q.drawImage(shape, 0, 0)
      shaded = color
    }
    g.drawImage(tinted, 0, 0)
  }
  return { draw, moonAt, shade, meteor, blessing, wash, surround, portrait, lights, glow, highlight, arrow, camera, look, pan, toMap, toScreen, step, movers, cars }
})()
