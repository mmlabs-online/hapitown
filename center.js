// The four games in the middle of the square: rules and scoring, shared by the town and the browser.
// The browser sends its moves, the town plays them again and counts the points itself.
// A move is [ms, a, b]. Scenes are 320 x 180. Drawing is in center-ui.js.
const townCenter = (() => {
  const view = { w: 320, h: 180 }
  const games = {
    mai: { time: 27000, share: [0.28, 0.52, 0.78] },
    pool: { time: 27000, share: [0.3, 0.56, 0.82] },
    fire: { time: 30000, share: [0.28, 0.54, 0.8] },
    pine: { time: 45000, goals: [5, 12, 22] },
  }
  function dice(seed) {
    let a = seed >>> 0
    return (n) => {
      a = (a + 0x6d2b79f5) >>> 0
      let t = Math.imul(a ^ (a >>> 15), 1 | a)
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
      return ((t ^ (t >>> 14)) >>> 0) % n
    }
  }
  // Rounds of one seed are asked for on every frame.
  const memo = new Map()
  const once = (key, make) => {
    if (!memo.has(key)) {
      if (memo.size > 60) memo.clear()
      memo.set(key, make())
    }
    return memo.get(key)
  }
  // Four good moves in a row are worth one point more, eight are worth two.
  const extra = (streak) => (streak >= 8 ? 2 : streak >= 4 ? 1 : 0)
  const worth = { good: 1, gold: 3, bad: -2 }
  function tally() {
    const v = { points: 0, streak: 0, marks: [], taken: new Set() }
    v.add = (ms, kind, x, y, id) => {
      const good = kind === 'good' || kind === 'gold' || kind === 'soso'
      v.streak = good ? v.streak + 1 : 0
      const gain = good ? (kind === 'gold' ? 3 : 1) + extra(v.streak) : worth[kind] || 0
      v.points = Math.max(0, v.points + gain)
      v.marks.push({ ms, kind, x, y, gain, streak: v.streak, id })
      if (id !== undefined) v.taken.add(id)
    }
    return v
  }

  // Hái lộc: things swing on nine hooks for a moment. Take the good ones, leave the bad ones.
  const hooks = [[42, 62], [101, 54], [160, 50], [219, 54], [278, 62], [58, 118], [122, 108], [198, 108], [262, 118]]
  const near = 21
  const pops = (seed) => once('mai' + seed, () => {
    const roll = dice(seed), list = []
    let at = 700
    while (at < games.mai.time - 1300) {
      const k = at / games.mai.time, busy = new Set(list.filter((v) => v.at + v.hold + 250 > at).map((v) => v.hook))
      const free = hooks.map((_, i) => i).filter((i) => !busy.has(i))
      if (free.length) {
        const luck = roll(100), kind = luck < 13 ? 'gold' : luck < 33 && list.length > 2 ? 'bad' : 'good'
        list.push({ at: Math.round(at), hook: free[roll(free.length)], kind, look: roll(4), hold: Math.round((kind === 'gold' ? 1250 : 1900) - 500 * k) })
      }
      at += 720 - 300 * k
    }
    return list
  })
  function pick(seed, log, until) {
    const v = tally(), list = pops(seed)
    for (const [ms, hook] of log) {
      if (ms > until || !hooks[hook]) continue
      const i = list.findIndex((o, n) => o.hook === hook && ms >= o.at && ms <= o.at + o.hold && !v.taken.has(n))
      if (i < 0) v.add(ms, 'miss', ...hooks[hook])
      else v.add(ms, list[i].kind, ...hooks[hook], i)
    }
    return v
  }

  // Bắn súng nước: targets cross in three lanes.
  const lanes = [66, 96, 126]
  const reach = 17
  const reload = 260
  const swimmers = (seed) => once('pool' + seed, () => {
    const roll = dice(seed), list = [], clear = [0, 0, 0]
    let at = 300
    while (at < games.pool.time - 2200) {
      const k = at / games.pool.time, luck = roll(100), kind = luck < 14 ? 'gold' : luck < 32 && list.length > 2 ? 'bad' : 'good'
      const lane = [0, 1, 2].filter((i) => clear[i] <= at)
      if (lane.length) {
        const row = lane[roll(lane.length)], cross = Math.round((kind === 'gold' ? 3300 : 5200) - 1300 * k + roll(500))
        clear[row] = at + cross * 0.2
        list.push({ at: Math.round(at), lane: row, kind, look: roll(4), cross })
      }
      at += 640 - 200 * k
    }
    return list
  })
  // Where a target is, or nothing when it is not on its way.
  function swim(o, ms) {
    const k = (ms - o.at) / o.cross
    if (k < 0 || k > 1) return null
    const left = o.lane === 1
    return { x: left ? 344 - 368 * k : -24 + 368 * k, y: lanes[o.lane] + Math.sin(ms / 260 + o.at) * 3, left }
  }
  function shoot(seed, log, until) {
    const v = tally(), list = swimmers(seed)
    let last = -reload
    for (const [ms, x, y] of log) {
      if (ms > until || ms < last + reload) continue
      last = ms
      let best = -1, far = reach
      list.forEach((o, i) => {
        const p = v.taken.has(i) ? null : swim(o, ms), d = p && Math.hypot(p.x - x, p.y - y)
        if (p && d <= far) { best = i; far = d }
      })
      if (best < 0) v.add(ms, 'miss', x, y)
      else v.add(ms, list[best].kind, x, y, best)
    }
    v.last = last
    return v
  }

  // Nướng bánh: five places on the grill, each with its own fire. 1 is golden, 1.45 is burnt.
  const places = [48, 104, 160, 216, 272]
  const grillY = 112
  const burnt = 1.45
  const food = (seed, place, n) => {
    const roll = dice(seed + place * 7919 + n * 104729)
    roll(9)
    return { need: Math.max(1900, 3900 - n * 260 + roll(1300)), look: roll(4) }
  }
  function grill(seed, log, until) {
    const now = Math.min(until, games.fire.time), plates = places.map((_, i) => ({ n: 0, from: 300 + i * 420 })), events = []
    // Whatever nobody takes in time falls into the fire.
    const settle = (i, ms) => {
      const p = plates[i]
      for (;;) {
        const { need } = food(seed, i, p.n), gone = p.from + need * burnt
        if (gone > ms) return
        events.push([gone, 'burnt', i])
        p.n++
        p.from = gone + 500
      }
    }
    for (const [ms, i] of log) {
      if (ms > now || !plates[i]) continue
      settle(i, ms)
      const p = plates[i], heat = (ms - p.from) / food(seed, i, p.n).need
      if (heat < 0) continue
      events.push([ms, heat >= 1 ? 'gold' : heat >= 0.8 ? 'soso' : 'raw', i])
      p.n++
      p.from = ms + 450
    }
    plates.forEach((_, i) => settle(i, now))
    const v = tally()
    for (const [ms, kind, i] of events.sort((a, b) => a[0] - b[0])) v.add(ms, kind, places[i], grillY)
    v.plates = plates.map((p, i) => {
      const f = food(seed, i, p.n)
      return { ...f, heat: (now - p.from) / f.need }
    })
    return v
  }

  // Xếp tháp quà: a box swings above the tower. What hangs over the edge is cut off.
  const box = { wide: 84, high: 13, rest: 420, same: 3 }
  function swing(seed, n, since) {
    const cross = Math.max(950, 2100 - n * 62), lap = (since / cross + (dice(seed + n)(2) ? 0 : 1)) % 2
    return 62 + 196 * (lap < 1 ? lap : 2 - lap)
  }
  function stack(seed, log, until) {
    const v = tally(), tower = [{ x: 160, w: box.wide }]
    let from = 0
    v.over = false
    for (const [ms] of log) {
      if (v.over || ms > until || ms < from) continue
      const top = tower[tower.length - 1], x = swing(seed, tower.length, ms - from), off = x - top.x
      if (Math.abs(off) >= top.w - 3) {
        v.over = true
        v.fell = { ms, x, w: top.w }
        v.marks.push({ ms, kind: 'miss', x, y: 0, gain: 0, streak: 0 })
        break
      }
      const exact = Math.abs(off) <= box.same
      v.streak = exact ? v.streak + 1 : 0
      const gain = exact ? 2 + extra(v.streak * 2) : 1
      v.points += gain
      // Three exact boxes in a row give some of the width back.
      const w = exact ? Math.min(box.wide, top.w + (v.streak % 3 ? 0 : 10)) : top.w - Math.abs(off)
      tower.push({ x: exact ? top.x : top.x + off / 2, w, cut: exact ? 0 : off, ms })
      v.marks.push({ ms, kind: exact ? 'gold' : 'good', x, y: 0, gain, streak: v.streak })
      from = ms + box.rest
    }
    v.tower = tower
    v.from = from
    return v
  }

  const rules = { mai: pick, pool: shoot, fire: grill, pine: stack }
  const play = (key, seed, log, until = Infinity) => rules[key](seed, log, Math.min(until, games[key].time))
  // The most a perfect round could bring. Goals are a share of it, so every seed is equally hard.
  function best(key, seed) {
    if (key === 'mai') return pick(seed, pops(seed).filter((o) => o.kind !== 'bad').map((o) => [o.at, o.hook]), Infinity).points
    if (key === 'pool') {
      const v = tally()
      for (const o of swimmers(seed)) if (o.kind !== 'bad') v.add(o.at, o.kind)
      return v.points
    }
    const log = []
    places.forEach((_, i) => {
      for (let n = 0, from = 300 + i * 420; ; n++) {
        const ready = Math.ceil(from + food(seed, i, n).need)
        if (ready > games.fire.time) break
        log.push([ready, i])
        from = ready + 450
      }
    })
    return grill(seed, log.sort((a, b) => a[0] - b[0]), Infinity).points
  }
  const goals = (key, seed) => games[key].goals || once('goals' + key + seed, () => games[key].share.map((n) => Math.round(best(key, seed) * n)))
  const stars = (key, seed, points) => goals(key, seed).filter((n) => points >= n).length
  const over = (key, seed, log, ms) => ms >= games[key].time || (key === 'pine' && play(key, seed, log).over)
  const valid = (key, log) => Array.isArray(log) && log.length <= 300 && log.every((v, i) => Array.isArray(v) && v.length >= 1 && v.length <= 3 && v.every((n) => Number.isInteger(n) && n >= 0 && n < 100000) && (!i || v[0] >= log[i - 1][0]) && v[0] <= games[key].time)
  return { view, games, dice, extra, hooks, near, pops, lanes, reach, reload, swimmers, swim, places, grillY, burnt, box, swing, play, best, goals, stars, over, valid }
})()
if (typeof module !== 'undefined') module.exports = townCenter
