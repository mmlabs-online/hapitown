const assert = require('node:assert/strict')
const sky = require('./sky')
const api = require('./live')(null, () => {}, 'local-test')
function player(name) {
  const { token } = api({ a: 'join', birth: '1999-03-03', name }).me
  return (a = 'poll', data = {}) => api({ token, a, ...data })
}
const gm = player('An'),
  other = player('Bình')
const config = (weatherMode) => ({ cfg: { ...gm().cfg, weatherMode } })
assert.equal(other().cfg.weatherMode, 0)
assert.throws(() => other('config', config(2)))
gm('gmLogin', { key: 'local-test' })
assert.throws(() => gm('config', config(5)))
for (const mode of [2, 3, 4, 1, 0]) {
  const sync = other().sync
  gm('config', config(mode))
  assert.equal(other('poll', { sync }).cfg.weatherMode, mode)
}

const noon = Date.parse('2026-12-26T12:00:00+07:00')
const forecasts = new Set()
for (let i = 0; i < 365 * 144; i++) {
  const t = noon + i * 10 * 60000
  const v = sky.view(t)
  // Snow lasts for its whole six-hour block, rain does not.
  const block = Math.floor((t + 7 * sky.HOUR) / (6 * sky.HOUR)) * 6 * sky.HOUR - 7 * sky.HOUR
  if (v.weather === 'snow') assert.equal(sky.weatherAt(block), 'snow')
  if (v.weather === 'snow') assert.equal(v.key, 'winter')
  forecasts.add(v.weather)
}
assert.deepEqual(forecasts, new Set(['clear', 'rain', 'snow', 'wind']))

// The GM switches weather and season effects at once, and puts them back.
{
  assert.throws(() => other('gmSky', { weather: 2, season: 0, time: -1 }))
  assert.throws(() => gm('gmSky', { weather: 5, season: 0, time: -1 }))
  assert.throws(() => gm('gmSky', { weather: 0 }))
  const before = gm().audit.length
  for (const time of [-2, 1441, 1.5, '60', undefined]) assert.throws(() => gm('gmSky', { weather: 0, season: 0, time }))
  // The chosen hour changes the light and nothing else.
  assert.deepEqual([720, 0, 1440].map((m) => sky.view(noon, 0, 1, 0, m).dark), [0, 1, 1])
  for (let m = 0; m < 1440; m += 15) {
    const shown = sky.view(noon, 0, 1, 0, m), then = sky.view(noon + (m - 720) * 60000, 0)
    assert.deepEqual([shown.dark, shown.shown, shown.hour, shown.day], [then.dark, then.hour, 12, then.day])
  }
  const { sync } = other()
  gm('gmSky', { weather: 4, season: 1, time: 0 })
  const seen = other('poll', { sync }).cfg
  assert.deepEqual([seen.weatherMode, seen.seasonMode, seen.skyTime], [4, 1, 0])
  gm('gmSky', { weather: 0, season: 0, time: -1 })
  assert.deepEqual([other().cfg.weatherMode, other().cfg.seasonMode, other().cfg.skyTime], [0, 0, -1])
  assert.equal(gm().audit.length, before)
  for (let i = 0; i < 365 * 24; i++) {
    const t = noon + i * sky.HOUR
    const spring = sky.view(t, 0, 1, 1)
    assert(['clear', 'wind'].includes(spring.weather))
    assert.equal(spring.look, 'spring')
    assert.equal(spring.key, sky.view(t).key)
    assert.equal(sky.weatherAt(t, 0, 1, 4), 'snow')
    assert.equal(sky.weatherAt(t, 2, 1, 4), 'rain')
  }
}

// The size of residents on the square: only the GM, within bounds, seen by everyone.
{
  assert.equal(other().cfg.figure, 100)
  assert.throws(() => other('gmFigure', { size: 200 }))
  for (const size of [99, 301, 150.5, '200', undefined]) assert.throws(() => gm('gmFigure', { size }))
  gm('gmFigure', { size: 150 })
  assert.equal(other().cfg.figure, 150)
  gm('gmFigure', { size: 100 })
  for (const b of [{ size: 201, of: 'npcFigure' }, { size: 150, of: 'start' }, { size: 150, of: 'constructor' }, { size: 301, of: 'petFigure' }, { size: 99, of: 'itemFigure' }]) assert.throws(() => gm('gmFigure', b))
  gm('gmFigure', { size: 200, of: 'npcFigure' })
  assert.deepEqual([other().cfg.petFigure, other().cfg.itemFigure], [150, 150])
  gm('gmFigure', { size: 250, of: 'petFigure' })
  gm('gmFigure', { size: 120, of: 'itemFigure' })
  assert.deepEqual([other().cfg.petFigure, other().cfg.itemFigure], [250, 120])
  assert.equal(gm('gmSceneNames', { on: false }).cfg.sceneNames, 0)
  assert.throws(() => gm('gmSceneNames', { on: 1 }))
  assert.throws(() => other('gmSceneNames', { on: true }))
  gm('gmSceneNames', { on: true })
  assert.deepEqual([other().cfg.figure, other().cfg.npcFigure], [100, 200])
  gm('gmFigure', { size: 100, of: 'npcFigure' })
}

let built = 0
global.document = {
  createElement() {
    built++
    const fills = []
    return {
      fills,
      getContext() {
        return {
          fillRect(...r) {
            fills.push([this.fillStyle, ...r])
          },
          clearRect() {}, drawImage() {}, save() {}, restore() {}, translate() {}, scale() {},
          createRadialGradient: () => ({ addColorStop() {} }),
        }
      },
    }
  },
}
function frame(mode, time, falling = true) {
  const view = sky.view(noon, mode)
  const pixels = [],
    layers = []
  const ctx = {
    save() {},
    restore() {},
    scale() {},
    beginPath() {},
    moveTo() {},
    lineTo() {},
    closePath() {},
    fill() {},
    drawImage(layer) {
      layers.push(layer)
    },
    fillRect(...r) {
      pixels.push([this.fillStyle, ...r])
    },
  }
  sky.ground(ctx, 1600, 900, view.weather, time)
  const ground = pixels.splice(0)
  sky.draw(ctx, 1600, 900, view, { time, falling })
  return { layers, ground, pixels }
}
const rain = frame(2, 0),
  later = frame(2, 300)
assert.equal(built, 1)
assert(rain.layers[0].fills.some(([color]) => color === '#82bace'))
assert.notDeepEqual(rain.ground, later.ground)
assert.notDeepEqual(rain.pixels, later.pixels)
const snow = frame(3, 0)
assert(snow.layers[0].fills.some(([color]) => color === '#f8fdff'))
assert.notDeepEqual(snow.pixels, frame(3, 500).pixels)
assert.equal(built, 2)
assert.equal(frame(1, 0).layers.length, 0)
assert.equal(frame(3, 0, false).pixels.length, 1)
assert.match(sky.label(sky.view(noon, 3)), /Tuyết/)
assert.match(sky.label(sky.view(noon, 4)), /Gió/)
assert.match(sky.label(sky.view(noon, 1)), /Nắng/)
assert.doesNotMatch(sky.label(sky.view(noon + 11 * sky.HOUR, 1)), /Nắng/)
assert.notDeepEqual(frame(4, 0).pixels, frame(4, 500).pixels)
// Summer: petals by day, fireflies by night, never both.
for (const [light, petals, glow] of [[720, true, false], [1020, true, false], [0, false, true]]) {
  const used = new Set()
  const g = new Proxy({}, {
    get: (_, k) => (/Gradient$/.test(String(k)) ? () => ({ addColorStop() {} }) : () => {}),
    set: (_, k, v) => (k === 'fillStyle' && used.add(v), true),
  })
  for (let time = 0; time < 9000; time += 300) sky.draw(g, 1600, 900, sky.view(noon, 1, 1, 2, light), { time, falling: true })
  const bits = sky.view(Date.parse('2026-06-10T12:00:00+07:00')).bits
  assert.equal(bits.some((c) => used.has(c)), petals, 'petals ' + light)
  assert.equal(used.has('#d8ff6a'), glow, 'fireflies ' + light)
}

// Night on the square: flat pools under whoever gives light, the middle one far wider than the rest.
{
  const g = { drawImage(layer) { this.last = layer }, save() {}, restore() {}, fillRect() {} }
  const night = sky.view(noon, 1, 1, 0, 0)
  const width = (list) => Math.max(...list.map(([, , , w]) => w)), high = (list) => Math.max(...list.map(([, , y, , h]) => y + h)) - Math.min(...list.map(([, , y]) => y))
  sky.groundNight(g, 1600, 900, night, { pools: [[800, 482, 270, 104, 1]] })
  const middle = g.last.fills.slice(1)
  assert(width(middle) > 500 && high(middle) < width(middle) / 2, 'an ellipse, not a circle')
  const still = g.last
  sky.groundNight(g, 1600, 900, night, { pools: [[800, 482, 270, 104, 1]] })
  assert.equal(g.last, still)
  assert.equal(still.fills.length, middle.length + 1, 'still lights are kept')
  sky.groundNight(g, 1600, 900, night, { pools: [[800, 482, 270, 104, 1]], moving: [[300, 300, 44, 10, 0.6]] })
  assert.notEqual(g.last, still)
  g.last = null
  sky.groundNight(g, 1600, 900, sky.view(noon, 1, 1, 0, 720), { pools: [[800, 482, 270, 104, 1]] })
  assert.equal(g.last, null, 'nothing by day')
}

console.log('Shared weather, seasonal constraints, puddles, snowfall, ground cache and reduced motion OK')
