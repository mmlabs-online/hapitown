// The nine games of the holiday guests: rules and scoring, shared by the town and the browser.
// The browser sends its moves as [ms, n], the town plays them again and counts the points itself.
// Scenes are 320 x 180. Which guest plays what: events.js. Drawing: trip-ui.js and trip-ui2.js.
const townTrips = (() => {
  const { dice, extra } = typeof module !== 'undefined' ? require('./center') : townCenter
  const view = { w: 320, h: 180 }
  const games = {
    order: { time: 32000, goals: [14, 28, 46] },
    deliver: { time: 30000, share: [0.22, 0.45, 0.7] },
    bells: { time: 50000, goals: [7, 18, 25] },
    trace: { time: 45000, goals: [9, 18, 26] },
    run: { time: 30000, share: [0.45, 0.65, 0.85] },
    beat: { time: 31000, share: [0.22, 0.45, 0.7] },
    climb: { time: 25000, goals: [22, 45, 72] },
    torch: { time: 30000, share: [0.22, 0.45, 0.68] },
    kite: { time: 30000, share: [0.3, 0.5, 0.72] },
  }
  // Rounds of one seed are asked for on every frame.
  const memo = new Map()
  const once = (key, make) => {
    if (!memo.has(key)) {
      if (memo.size > 90) memo.clear()
      memo.set(key, make())
    }
    return memo.get(key)
  }
  // A place in the scene as one number, and back.
  const pack = (x, y) => Math.max(0, Math.min(319, Math.round(x))) * 180 + Math.max(0, Math.min(179, Math.round(y)))
  const unpack = (n) => [Math.floor(n / 180), n % 180]
  const worth = { good: 1, gold: 3, bad: -2, miss: 0 }
  function tally() {
    const v = { points: 0, streak: 0, marks: [], taken: new Set(), over: false }
    v.add = (ms, kind, x, y, id, gain) => {
      const good = kind === 'good' || kind === 'gold'
      v.streak = good ? v.streak + 1 : 0
      gain = gain ?? worth[kind] + (good ? extra(v.streak) : 0)
      v.points = Math.max(0, v.points + gain)
      v.marks.push({ ms, kind, x, y, gain, streak: v.streak, id })
      if (id !== undefined) v.taken.add(id)
    }
    return v
  }

  // Orders: a guest wants two to four things, in that order. n is a place on the tray.
  const tray = [40, 88, 136, 184, 232, 280]
  const pause = 400
  const goods = (seed) => once('goods' + seed, () => {
    const roll = dice(seed), all = [0, 1, 2, 3, 4, 5, 6, 7]
    for (let i = 7; i > 0; i--) { const j = roll(i + 1); [all[i], all[j]] = [all[j], all[i]] }
    return all.slice(0, 6)
  })
  const wish = (seed, n) => once('wish' + seed + ':' + n, () => {
    const roll = dice(seed + 7919 * (n + 1)), list = []
    while (list.length < (n < 2 ? 2 : n < 7 ? 3 : 4)) { const i = roll(6); if (i !== list[list.length - 1]) list.push(i) }
    return { list, face: roll(8), patience: Math.max(5200, 9000 - n * 260) }
  })
  function order(seed, log, until) {
    const v = tally()
    Object.assign(v, { n: 0, got: 0, from: 500 })
    const next = (ms) => { v.n++; v.got = 0; v.from = ms + pause }
    const settle = (ms) => {
      for (;;) {
        const gone = v.from + wish(seed, v.n).patience
        if (gone > ms) return
        v.add(gone, 'miss', 160, 70, undefined, 0)
        next(gone)
      }
    }
    for (const [ms, i] of log) {
      if (ms > until) break
      settle(ms)
      if (ms < v.from || !(i < 6)) continue
      const { list } = wish(seed, v.n)
      if (list[v.got] !== i) { v.add(ms, 'bad', tray[i], 140, undefined, -1); continue }
      v.got++
      const done = v.got === list.length
      v.add(ms, done ? 'gold' : 'good', done ? 160 : tray[i], done ? 70 : 140, undefined, done ? 3 + extra(v.streak + 1) : 1)
      if (done) { v.served = { ms, n: v.n }; next(ms) }
    }
    settle(until)
    return v
  }

  // Deliveries: the street rolls by, whatever is dropped keeps some of the speed.
  const rider = 84, thrown = 620, carry = 34, doorway = 14, reload = 330
  const rolled = (ms) => 0.082 * ms + (ms * ms) / 1100000
  const doors = (seed) => once('doors' + seed, () => {
    const roll = dice(seed), list = [], end = rolled(games.deliver.time - thrown - 300) + rider + carry
    for (let x = 300; x < end; x += 84 + roll(52)) {
      const luck = roll(100)
      list.push({ x, kind: luck < 14 ? 'gold' : luck < 36 && list.length > 2 ? 'bad' : 'good', look: roll(5) })
    }
    return list
  })
  function deliver(seed, log, until) {
    const v = tally(), list = doors(seed)
    v.flying = []
    let last = -reload
    for (const [ms] of log) {
      const land = ms + thrown, x = rolled(ms) + rider + carry
      if (ms > until || ms < last + reload || land > games.deliver.time) continue
      last = ms
      if (land > until) { v.flying.push({ ms, x: rolled(ms) + rider, to: x }); continue }
      const i = list.findIndex((o, n) => Math.abs(o.x - x) <= doorway && !v.taken.has(n))
      if (i < 0) v.add(land, 'miss', x, 150, undefined, -1)
      else v.add(land, list[i].kind, list[i].x, 128, i)
    }
    v.last = last
    return v
  }

  // Bells: listen, then ring the same tune. Three mistakes end the round.
  const bellX = [48, 104, 160, 216, 272]
  const step = (n) => Math.max(330, 560 - n * 35)
  const tune = (seed, n, wrong) => once('tune' + seed + ':' + n + ':' + wrong, () => {
    const roll = dice(seed + n * 104729 + wrong * 15485863), list = []
    while (list.length < 3 + n) { const i = roll(5); if (i !== list[list.length - 1]) list.push(i) }
    return list
  })
  function bells(seed, log, until) {
    const v = tally()
    Object.assign(v, { n: 0, wrong: 0, got: 0, from: 700, rung: [] })
    const ready = () => v.from + (3 + v.n) * step(v.n)
    for (const [ms, i] of log) {
      if (ms > until || v.over) break
      if (ms < ready() || !(i < 5)) continue
      const list = tune(seed, v.n, v.wrong), right = list[v.got] === i
      v.rung.push({ ms, i, right })
      if (!right) {
        v.wrong++
        v.got = 0
        v.from = ms + 1100
        v.add(ms, 'bad', bellX[i], 96, undefined, 0)
        v.over = v.wrong >= 3
      } else if (++v.got === list.length) {
        v.add(ms, 'gold', 160, 70, undefined, list.length)
        v.n++
        v.got = 0
        v.from = ms + 900
      }
    }
    v.tune = tune(seed, v.n, v.wrong)
    v.ready = ready()
    return v
  }

  // Tracing: strokes to follow with a brush or a knife. n is pack(x, y), plus DOWN where the tip touches the paper.
  const DOWN = 60000
  const ring = (x, y, r, n = 10) => Array.from({ length: n + 1 }, (_, i) => [x + r * Math.cos((i * 2 * Math.PI) / n), y + r * Math.sin((i * 2 * Math.PI) / n)])
  const letters = {
    A: [10, [[0, 14], [5, 0], [10, 14]], [[2, 9], [8, 9]]],
    C: [9, [[9, 2], [5, 0], [1.5, 2], [0, 7], [1.5, 12], [5, 14], [9, 12]]],
    H: [9, [[0, 0], [0, 14]], [[9, 0], [9, 14]], [[0, 7], [9, 7]]],
    I: [1, [[0.5, 0], [0.5, 14]]],
    L: [8, [[0, 0], [0, 14], [8, 14]]],
    N: [9, [[0, 14], [0, 0], [9, 14], [9, 0]]],
    O: [10, [[5, 0], [1.5, 2], [0, 7], [1.5, 12], [5, 14], [8.5, 12], [10, 7], [8.5, 2], [5, 0]]],
    P: [9, [[0, 14], [0, 0], [6, 0], [9, 3.5], [6, 7], [0, 7]]],
    T: [10, [[0, 0], [10, 0]], [[5, 0], [5, 14]]],
    U: [9, [[0, 0], [0, 10], [2.5, 14], [6.5, 14], [9, 10], [9, 0]]],
    X: [10, [[0, 0], [10, 14]], [[10, 0], [0, 14]]],
  }
  const accents = { '^': [[2, -2], [5, -4.6], [8, -2]], '/': [[4, -2], [7, -4.6]], '\\': [[3, -4.6], [6, -2]], '.': [[5, 17], [5, 18.4]] }
  // An accent follows the letter it belongs to.
  const words = [['AN', 'AN'], ['TÀI', 'TA\\I'], ['LỘC', 'LO^.C'], ['THỌ', 'THO.'], ['PHÚC', 'PHU/C'], ['XUÂN', 'XUA^N']]
  function lettering(code) {
    const k = 5, wide = [...code].reduce((n, c) => n + (letters[c] ? letters[c][0] + 4 : 0), -4), strokes = []
    let x = 160 - (wide * k) / 2, from = x
    for (const c of code) {
      const put = (list) => strokes.push(list.map(([a, b]) => [from + a * k, 58 + b * k]))
      if (letters[c]) { from = x; letters[c].slice(1).forEach(put); x += (letters[c][0] + 4) * k }
      else put(accents[c])
    }
    return strokes
  }
  const both = (list) => [list, list.map(([x, y]) => [320 - x, y])]
  const faces = [
    [...both([[116, 88], [130, 66], [144, 88], [116, 88]]), [[153, 104], [160, 93], [167, 104], [153, 104]], [[110, 114], [126, 126], [135, 117], [147, 132], [160, 121], [173, 132], [185, 117], [194, 126], [210, 114]]],
    [...both(ring(130, 78, 13)), [[108, 108], [122, 126], [142, 136], [160, 139], [178, 136], [198, 126], [212, 108], [108, 108]]],
    [...both([[112, 68], [146, 84], [138, 94], [118, 88], [112, 68]]), [[112, 124], [124, 112], [136, 124], [148, 112], [160, 124], [172, 112], [184, 124], [196, 112], [208, 124]]],
  ]
  const length = (strokes) => strokes.reduce((n, list) => n + list.slice(1).reduce((m, [x, y], i) => m + Math.hypot(x - list[i][0], y - list[i][1]), 0), 0)
  function dots(strokes) {
    const list = []
    for (const line of strokes) {
      list.push(line[0])
      for (let i = 1; i < line.length; i++) {
        const [a, b] = line[i - 1], [x, y] = line[i], n = Math.max(1, Math.round(Math.hypot(x - a, y - b) / 5))
        for (let j = 1; j <= n; j++) list.push([a + ((x - a) * j) / n, b + ((y - b) * j) / n])
      }
    }
    return list
  }
  const shapes = (seed, key) => once('shapes' + seed + key, () => {
    const roll = dice(seed)
    const three = key === 'tet' ? [0, 2, 4].map((i) => words[i + roll(2)]).map(([name, code]) => ({ name, strokes: lettering(code) }))
      : [0, 1, 2].map((i) => ({ name: 'Mặt ' + (i + 1), strokes: faces[(i + (seed % 3)) % 3] }))
    return three.map((v) => ({ ...v, dots: dots(v.strokes), length: length(v.strokes) }))
  })
  function trace(seed, log, until, key) {
    const v = tally(), list = shapes(seed, key)
    let tip = null
    Object.assign(v, { n: 0, off: 0, covered: new Set(), ink: [], base: 0 })
    const smear = () => Math.min(6, Math.round((v.off / list[v.n].length) * 14))
    for (const [ms, n] of log) {
      if (ms > until || v.over) break
      const down = n >= DOWN, at = unpack(n % DOWN)
      // After a finished shape the tip has to be lifted first.
      if (!down && !tip) continue
      const from = down ? at : tip, far = Math.hypot(at[0] - from[0], at[1] - from[1]), n2 = Math.max(1, Math.ceil(far / 3))
      for (let j = down ? n2 : 1; j <= n2; j++) {
        const x = from[0] + ((at[0] - from[0]) * j) / n2, y = from[1] + ((at[1] - from[1]) * j) / n2
        let best = Infinity
        list[v.n].dots.forEach(([a, b], i) => {
          const d = Math.hypot(a - x, b - y)
          if (d < best) best = d
          if (d <= 8) v.covered.add(i)
        })
        if (best > 11) v.off += far / n2
      }
      v.ink.push(down ? [at] : at)
      tip = at
      if (v.covered.size >= list[v.n].dots.length * 0.95) {
        const gain = 10 - smear()
        v.add(ms, gain >= 9 ? 'gold' : 'good', 160, 80, undefined, gain)
        v.finished = { ms, n: v.n, ink: v.ink }
        v.n++
        tip = null
        v.over = v.n === list.length
        Object.assign(v, { off: 0, covered: new Set(), ink: [] })
      }
    }
    v.base = v.points
    v.part = v.over ? 0 : v.covered.size / list[v.n].dots.length
    // Unfinished work still counts, clean work more than smears.
    if (!v.over) v.points += Math.max(0, Math.floor(9 * v.part) - smear())
    return v
  }

  // Running: three lanes, a row comes every half second. There is always a free lane.
  const lanes = [70, 106, 142]
  const runner = 62
  const rows = (seed) => once('rows' + seed, () => {
    const roll = dice(seed), list = []
    let safe = 1, n = 0
    for (let at = 1500; at < games.run.time - 400; at += Math.round(800 - (330 * at) / games.run.time), n++) {
      if (roll(100) < 62) safe = safe === 1 ? roll(2) * 2 : 1
      const others = [0, 1, 2].filter((i) => i !== safe)
      if (roll(100) < 84) list.push({ at, lane: safe, kind: roll(100) < 14 ? 'gold' : 'good', look: roll(4), row: n })
      for (const lane of others) if (roll(100) < (n < 3 ? 25 : 58)) list.push({ at, lane, kind: 'bad', look: roll(3), row: n })
    }
    return list
  })
  function run(seed, log, until) {
    const v = tally()
    let i = 0
    v.lane = 1
    v.moved = -999
    v.before = 1
    const steer = (ms) => {
      for (; i < log.length && log[i][0] <= ms; i++) if (log[i][1] < 3 && log[i][1] !== v.lane) { v.before = v.lane; v.lane = log[i][1]; v.moved = log[i][0] }
    }
    rows(seed).forEach((o, id) => {
      if (o.at > until) return
      steer(o.at)
      if (o.lane === v.lane) v.add(o.at, o.kind, runner, lanes[o.lane], id)
    })
    steer(until)
    return v
  }

  // Drums: hit the pad when the note reaches the line.
  const pads = [88, 136, 184, 232]
  const sharp = 75, loose = 150, tempo = 500
  const notes = (seed) => once('notes' + seed, () => {
    const roll = dice(seed), list = []
    let lane = roll(4)
    for (let at = 2000; at < games.beat.time - 1000; at += tempo) {
      const k = at / games.beat.time
      for (const [ms, luck] of [[at, 88], [at + tempo / 2, 12 + 34 * k]]) if (roll(100) < luck) {
        lane = (lane + 1 + roll(3)) % 4
        list.push({ at: ms, lane })
      }
    }
    return list
  })
  function beat(seed, log, until) {
    const v = tally(), list = notes(seed)
    let gone = 0
    v.hits = []
    const settle = (ms) => {
      for (; gone < list.length && list[gone].at + loose < ms; gone++) if (!v.taken.has(gone)) v.add(list[gone].at + loose, 'miss', pads[list[gone].lane], 140, gone, 0)
    }
    for (const [ms, lane] of log) {
      if (ms > until) break
      if (!(lane < 4)) continue
      settle(ms)
      v.hits.push({ ms, lane })
      const i = list.findIndex((o, n) => o.lane === lane && Math.abs(o.at - ms) <= loose && !v.taken.has(n))
      if (i < 0) v.add(ms, 'bad', pads[lane], 140, undefined, -1)
      else {
        const gold = Math.abs(list[i].at - ms) <= sharp
        v.add(ms, gold ? 'gold' : 'good', pads[lane], 140, i, (gold ? 2 : 1) + extra(v.streak + 1))
      }
    }
    settle(until)
    return v
  }

  // Climbing: left or right of the trunk, one step a press. 1 is a branch on the left, 2 on the right.
  const stun = 800, quick = 90
  const trunk = (seed) => once('trunk' + seed, () => {
    const roll = dice(seed), list = [{ branch: 0 }, { branch: 0 }, { branch: 0 }]
    while (list.length < 320) {
      const branch = roll(100) < 58 ? 1 + roll(2) : 0
      // Stars hang on the free side.
      list.push({ branch, star: roll(100) < 9 ? (branch ? 2 - branch : roll(2)) : undefined, look: roll(3) })
    }
    return list
  })
  function climb(seed, log, until) {
    const v = tally(), list = trunk(seed)
    Object.assign(v, { level: 0, side: 0, from: 0, moved: -999 })
    for (const [ms, side] of log) {
      if (ms > until || v.level >= 318) break
      if (ms < v.from || side > 1) continue
      const next = list[v.level + 1]
      v.side = side
      v.moved = ms
      if (next.branch === side + 1) {
        v.add(ms, 'bad', side ? 200 : 120, 110)
        v.from = ms + stun
        v.stunned = ms
        continue
      }
      v.level++
      v.from = ms + quick
      const gold = next.star === side
      v.add(ms, gold ? 'gold' : 'good', side ? 200 : 120, 110, gold ? v.level : undefined, gold ? 4 : 1)
    }
    return v
  }

  // Torch: something hides in the dark, only its eyes blink. n is pack(x, y).
  const light = 36, touch = 19
  const shades = (seed) => once('shades' + seed, () => {
    const roll = dice(seed), list = []
    for (let at = 700; at < games.torch.time - 2200; ) {
      const k = at / games.torch.time, busy = list.filter((o) => o.at + o.hold + 200 > at)
      let x, y, tries = 0
      do { x = 26 + roll(268); y = 54 + roll(96) } while (busy.some((o) => Math.hypot(o.x - x, o.y - y) < 46) && ++tries < 30)
      const luck = roll(100)
      if (tries < 30) list.push({ at: Math.round(at), x, y, kind: luck < 12 ? 'gold' : luck < 36 && list.length > 2 ? 'bad' : 'good', look: roll(4), hold: Math.round(3700 - 1100 * k) })
      at += 1050 - 380 * k
    }
    return list
  })
  function torch(seed, log, until) {
    const v = tally(), list = shades(seed)
    let last = -200
    for (const [ms, n] of log) {
      if (ms > until) break
      if (ms < last + 200) continue
      last = ms
      const [x, y] = unpack(n)
      let best = -1, far = touch
      list.forEach((o, i) => {
        const d = Math.hypot(o.x - x, o.y - y)
        if (ms >= o.at && ms <= o.at + o.hold && !v.taken.has(i) && d <= far) { best = i; far = d }
      })
      if (best < 0) v.add(ms, 'miss', x, y)
      else v.add(ms, list[best].kind, list[best].x, list[best].y, best)
    }
    return v
  }

  // Kite: hold to rise, let go to sink. n is 1 while the string is pulled.
  const flyer = 78, tick = 20, sky = [40, 146], grab = 20
  // The speed eases towards rising or sinking, so short pulls keep it level.
  const drift = (vy, pull) => vy + ((pull ? -1.7 : 1.5) - vy) * 0.14
  const winds = (seed) => once('winds' + seed, () => {
    const roll = dice(seed), list = []
    let y = 92
    for (let at = 1800; at < games.kite.time - 400; at += Math.round(700 - (190 * at) / games.kite.time)) {
      y = Math.max(50, Math.min(136, y + roll(57) - 28))
      if (roll(100) < 80) list.push({ at, y, kind: roll(100) < 14 ? 'gold' : 'good', look: roll(4) })
      const off = y > 92 ? y - 44 - roll(14) : y + 44 + roll(14)
      if (list.length > 2 && roll(100) < 46) list.push({ at, y: Math.max(42, Math.min(144, off)), kind: 'bad', look: roll(3) })
    }
    return list
  })
  function kite(seed, log, until) {
    const v = tally(), list = winds(seed)
    let i = 0, id = 0
    Object.assign(v, { y: 92, vy: 0, pull: 0, trail: [] })
    for (let ms = 0; ms <= until; ms += tick) {
      for (; i < log.length && log[i][0] <= ms; i++) v.pull = log[i][1] ? 1 : 0
      // It hangs still until the first pull, for two seconds at most.
      if (i || ms > 1200) {
        v.vy = drift(v.vy, v.pull)
        v.y += v.vy
        if (v.y < sky[0]) { v.y = sky[0]; v.vy = 0 }
        if (v.y > sky[1]) { v.y = sky[1]; v.vy = 0 }
      }
      for (; id < list.length && list[id].at <= ms; id++) if (Math.abs(list[id].y - v.y) <= grab) v.add(list[id].at, list[id].kind, flyer, list[id].y, id)
      if (ms % 60 === 0) v.trail.push(v.y)
    }
    return v
  }

  const rules = { order, deliver, bells, trace, run, beat, climb, torch, kite }
  const play = (kind, seed, log, until = Infinity, key = '') => rules[kind](seed, log, Math.min(until, games[kind].time), key)
  // What an untiring player with a steady hand would do. Goals of some games are a share of it.
  const ideal = {
    order(seed) {
      const log = []
      for (let n = 0, ms = 500; ; n++) {
        for (const i of wish(seed, n).list) { ms += 450; if (ms > games.order.time) return log; log.push([ms, i]) }
        ms += pause
      }
    },
    deliver(seed) {
      const log = []
      let ms = 0
      for (const o of doors(seed)) if (o.kind !== 'bad') { while (rolled(ms) + rider + carry < o.x - 1) ms++; if (!log.length || ms >= log[log.length - 1][0] + reload) log.push([ms, 0]) }
      return log
    },
    bells(seed) {
      const log = []
      for (let n = 0, from = 700; ; n++) {
        let ms = from + (3 + n) * step(n)
        for (const i of tune(seed, n, 0)) { ms += 420; if (ms > games.bells.time || n > 8) return log; log.push([ms, i]) }
        from = ms + 900
      }
    },
    trace(seed, key) {
      const log = []
      let ms = 500
      for (const shape of shapes(seed, key)) {
        for (const line of shape.strokes) line.forEach(([x, y], i) => log.push([(ms += 160), pack(x, y) + (i ? 0 : DOWN)]))
        ms += 400
      }
      return log
    },
    run: (seed) => rows(seed).filter((o) => o.kind !== 'bad').map((o) => [o.at - 200, o.lane]).concat(rows(seed).filter((o) => o.kind === 'bad' && !rows(seed).some((b) => b.row === o.row && b.kind !== 'bad')).map((o) => [o.at - 200, [0, 1, 2].find((i) => !rows(seed).some((b) => b.row === o.row && b.lane === i))])).sort((a, b) => a[0] - b[0]),
    beat: (seed) => notes(seed).map((o) => [o.at, o.lane]),
    climb(seed) {
      const list = trunk(seed), log = []
      for (let n = 1, ms = 400; ms < games.climb.time; n++, ms += 200) log.push([ms, list[n].star ?? (list[n].branch === 1 ? 1 : 0)])
      return log
    },
    torch: (seed) => shades(seed).filter((o) => o.kind !== 'bad').map((o) => [o.at + 600, pack(o.x, o.y)]).sort((a, b) => a[0] - b[0]),
    kite(seed) {
      const log = [], list = winds(seed).filter((o) => o.kind !== 'bad')
      let y = 92, vy = 0, pull = 0
      for (let ms = 0; ms < games.kite.time; ms += tick) {
        const aim = list.find((o) => o.at > ms)
        const want = aim && y + vy * 9 > aim.y ? 1 : 0
        // Ten decisions a second.
        if (want !== pull && ms % 100 === 0) log.push([ms, (pull = want)])
        if (!log.length && ms <= 1200) continue
        vy = drift(vy, pull)
        y = Math.max(sky[0], Math.min(sky[1], y + vy))
      }
      return log
    },
  }
  const best = (kind, seed, key) => once('best' + kind + seed + key, () => play(kind, seed, ideal[kind](seed, key), Infinity, key).points)
  const goals = (kind, seed, key = '') => games[kind].goals || games[kind].share.map((n) => Math.round(best(kind, seed, key) * n))
  const stars = (kind, seed, points, key) => goals(kind, seed, key).filter((n) => points >= n).length
  const score = (kind, seed, log, key) => stars(kind, seed, play(kind, seed, log, Infinity, key).points, key)
  // How long a round with these moves must have taken.
  const spent = (kind, seed, log, key) => (play(kind, seed, log, Infinity, key).over ? log[log.length - 1][0] : games[kind].time)
  const valid = (log) =>
    Array.isArray(log) &&
    log.length <= 600 &&
    log.every((v, i) => Array.isArray(v) && v.length === 2 && v.every((n) => Number.isInteger(n) && n >= 0 && n < 200000) && (!i || v[0] >= log[i - 1][0]))
  return {
    view, games, dice, pack, unpack, DOWN, tray, pause, goods, wish, rider, thrown, carry, doorway, reload, rolled, doors, bellX, step, tune,
    shapes, lanes, runner, rows, pads, sharp, loose, tempo, notes, stun, trunk, light, touch, shades, flyer, winds, grab, sky,
    play, ideal, best, goals, stars, score, spent, valid,
  }
})()
if (typeof module !== 'undefined') module.exports = townTrips
