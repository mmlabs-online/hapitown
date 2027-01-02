// Shared replay. Bricks: [ms]. Mortar: [ms, 1..3] in keyboard order.
const townBuild = (() => {
  const view = { w: 320, h: 180 }
  const games = {
    bricks: { name: 'Xếp gạch', tip: 'Chạm hoặc nhấn Space / Enter để thả gạch vào ô sáng. Càng khít càng nhiều điểm!', time: 30000 },
    mortar: { name: 'Trộn hồ', tip: 'Khi kim vào vùng xanh, chạm đúng nút hoặc nhấn 1 (xi măng), 2 (cát), 3 (nước).', time: 30000 },
  }
  const turns = 20
  const maximum = { bricks: turns * 5, mortar: turns * 5 + turns - 3 }
  function plan(seed) {
    let a = Number.isSafeInteger(seed) ? seed >>> 0 : 0
    const roll = n => {
      a = (Math.imul(a, 1664525) + 1013904223) >>> 0
      return Math.floor(a / 4294967296 * n)
    }
    const list = []
    for (let row = 0; row < 4; row++) {
      const cols = [0, 1, 2, 3, 4]
      while (cols.length) {
        const col = cols.splice(roll(cols.length), 1)[0]
        list.push({ x: 70 + 40 * col + 20 * (row % 2), y: 148 - row * 17,
          need: 1 + roll(3), center: 84 + roll(153), radius: 32 - list.length })
      }
    }
    return list
  }
  // Keep the trolley moving through each release. A full sweep takes slightly less time each turn.
  function play(key, seed, log, until = Infinity) {
    const wall = key === 'bricks', valid = wall || key === 'mortar'
    const end = valid ? games[key].time : 0
    const now = until === Infinity ? end : Number.isFinite(until) ? Math.max(0, Math.min(until, end)) : 0
    const list = plan(seed), marks = []
    let points = 0, streak = 0, ready = 0, last = -1, phase = Number.isSafeInteger(seed) ? seed >>> 31 : 0
    const position = ms => phase + Math.max(0, ms - ready) / (1300 - marks.length * 15)
    const cursor = ms => Math.round(40 + 240 * (1 - Math.abs(position(ms) % 2 - 1)))
    if (valid && Array.isArray(log) && log.length <= 300) for (const move of log) {
      if (!Array.isArray(move) || move.length !== (wall ? 1 : 2)) continue
      const [ms, button] = move
      if (!Number.isInteger(ms) || ms < ready || ms <= last || ms >= end || ms > now) continue
      if (!wall && ![1, 2, 3].includes(button)) continue
      const target = list[marks.length], x = cursor(ms)
      const gap = Math.abs(x - (wall ? target.x : target.center))
      const hit = wall ? gap <= 20 : button === target.need && gap <= target.radius
      streak = hit ? streak + 1 : 0
      const gain = !hit ? 0 : wall ? (gap <= 8 ? 5 : gap <= 15 ? 4 : 2) : 5 + Number(streak >= 4)
      points += gain
      last = ms
      phase = position(ms)
      ready = ms + 320
      marks.push({ ms, x, target, gain, streak })
      if (marks.length === turns) break
    }
    return { points, max: valid ? maximum[key] : 0, marks, streak, ready, list,
      target: list[marks.length], cursor: cursor(now), over: marks.length === turns || now >= end }
  }
  const over = (key, seed, log, ms) => play(key, seed, log, ms).over
  function shifts(key, points, seed) {
    const ratio = Number.isFinite(points) ? points / maximum[key] : 0
    return ratio >= 0.8 ? 3 : ratio >= 0.5 ? 2 : 1
  }
  return { view, games, play, over, shifts }
})()
if (typeof module !== 'undefined') module.exports = townBuild
