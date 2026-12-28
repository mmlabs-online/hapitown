// Quick fun on the square: water guns, snowballs, the snow globe, gliding on wings and the shared snowman.
// The server runs the rules. Effects live in memory for a few seconds and every browser draws them from the same start time.
const squarePlay = (() => {
  // In the page the rules are loaded after this file.
  const rules = () => (typeof townRules !== 'undefined' ? townRules : require('./rules'))
  const REACH = 230,
    KEEP = 12000,
    FLIGHT = 450
  const kinds = {
    splash: { name: 'Té nước', icon: '🔫', wait: 1500, life: 8000 },
    snow: { name: 'Ném tuyết', icon: '❄️', wait: 1500, life: 6000 },
    globe: { name: 'Lắc cầu tuyết', icon: '🔮', wait: 20000, life: 10000 },
    glide: { name: 'Bay lượn', icon: '🪽', wait: 3000, life: 1700 },
    // Bought and used up. Each throw also earns a yellow card.
    glue: { name: 'Keo dán', icon: '🧴', wait: 1500, life: 300000, item: true, slow: 0.5 },
    iceBall: { name: 'Bóng băng', icon: '🧊', wait: 1500, life: 15000, item: true, slow: 0 },
    danceCandy: { name: 'Kẹo nhảy', icon: '🍬', wait: 1500, life: 10000, item: true, slow: 0 },
    // A plain attack: both roll in a cloud of dust, then the weaker one (`loser`) stands there seeing stars. Only the server starts it.
    hexCharm: { name: 'Bùa xui', icon: '📜', wait: 1500, life: 180000, item: true },
    // The unlucky ones: a cloud gathers, the bolt lands after `lead`, then they stand there charred for a while.
    bolt: { name: 'Sét đánh', icon: '⚡', wait: 0, lead: 1500, stuck: 3000, life: 12500, pair: true, slow: 0 },
    // The one attacked was quick enough to step aside.
    dodge: { name: 'Né đòn', icon: '💨', wait: 0, life: 900, stuck: 0, pair: true, slow: 0 },
    brawl: { name: 'Ẩu đả', icon: '💥', wait: 0, life: 7000, stuck: 2000, stun: 5000, pair: true, slow: 0 },
  }
  Object.assign(kinds, {
    // Only in a whole outfit from the tailor: it shines for three seconds.
    slay: { name: 'Slay', icon: '👑', wait: 10000, life: 3000 },
    // Something the resident does alone until it is over or they walk away.
    emote: { name: 'Hành động', wait: 700, life: 300000, solo: true },
  })
  // name, how long it lasts, column in emote-icons.png, row in emote-fx.png
  const emotes = {
    dance: ['Nhảy', 24000, 1, 0],
    sing: ['Hát', 20000, 2, 0],
    laugh: ['Cười', 5000, 3, 1],
    cry: ['Khóc', 9000, 4, 2],
    sleep: ['Ngủ', 300000, 5, 3],
    zen: ['Thiền', 300000, 6],
    wave: ['Vẫy tay', 4000, 7],
    clap: ['Vỗ tay', 5000, 8],
    love: ['Thả tim', 5000, 9, 4],
    angry: ['Giận', 5000, 10],
  }
  const lifeOf = (e) => (e.kind === 'emote' ? emotes[e.what][1] : kinds[e.kind].life)
  const emote = (effects, id, now) => effects.find((e) => e.kind === 'emote' && e.from === id && now >= e.at && now - e.at < lifeOf(e))
  // After a prank wears off the neighbour is left alone for this long, and hit only so often a day.
  const REST = 60000,
    HITS = 5
  const SAFE = 5000 // Nobody can be hit again this soon.
  const wings = ['angelWings', 'devilWings', 'fairyWings', 'butterflyWings']
  const thrown = (kind) => kind === 'splash' || kind === 'snow' || !!kinds[kind].item
  // What holds this resident right now: { kind, slow, end }. slow is 0 for somebody who cannot walk.
  // Standing still counts before walking slowly, whichever came last.
  function hold(effects, id, now) {
    let slowed = null
    for (let i = (effects || []).length - 1; i >= 0; i--) {
      const e = effects[i],
        k = kinds[e.kind]
      if (k.pair && (e.from === id || e.to === id)) {
        const start = e.at + (k.lead || 0), end = start + k.stuck + (e.loser === id ? k.stun : 0)
        if (now >= start && now < end) return { kind: e.kind, slow: 0, end }
      }
      if (k.item && k.slow !== undefined && e.to === id && now >= e.at + FLIGHT && now - e.at < k.life) {
        const found = { kind: e.kind, slow: k.slow, end: e.at + k.life }
        if (!found.slow) return found
        slowed ||= found
      }
    }
    return slowed
  }
  // Between the gate and the antique keeper, off the open paving.
  const spot = { id: 'snowman', x: 860, y: 826, w: 22, h: 28, atX: 860, atY: 788, label: 'Đắp người tuyết' }
  const SCOOPS = 6,
    EACH = 3
  const count = (man) => (man ? Object.values(man.by).reduce((n, v) => n + v, 0) : 0)
  // What the resident could do right now, before looking for somebody to hit.
  const ready = (kind, gear, weather, bag = []) =>
    !kinds[kind].pair && !kinds[kind].solo && (kinds[kind].item ? bag.includes(kind) : kind === 'slay' ? !!rules().fullSuit(gear) : kind === 'splash' ? gear.includes('waterGun') : kind === 'snow' ? weather === 'snow' : kind === 'globe' ? gear.includes('snowGlobe') : gear.some((k) => wings.includes(k)))
  const apart = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)

  // The chance in percent, each minute on the square, that the thunder god picks somebody with this much luck.
  const thunderOdds = (luck, cfg, rain = false) => Math.min(100, Math.max(0, 1 - luck / cfg.thunderLuck) ** 2 * cfg.thunderMax * (rain ? 2 : 1))
  const LOOK = 10000 // How often he looks down.
  const hexed = (effects, id, now) => (effects || []).some((e) => e.kind === 'hexCharm' && e.to === id && now >= e.at + FLIGHT && now - e.at < kinds.hexCharm.life)

  function create(t) {
    const { w, check, person, online, gear, weather, friends, announce, spend, offend, earn, struck, mirrored, busy, users, luck, strength, dodges, thundered } = t
    let effects = []
    let last = 0
    const recent = (now) => (effects = effects.filter((e) => now - e.at < (e.kind === 'emote' ? lifeOf(e) : Math.max(KEEP, kinds[e.kind].item ? kinds[e.kind].life : 0))))

    function act(u, b, now) {
      if (b.a === 'playAllow') {
        check(typeof b.on === 'boolean')
        u.noSplash = !b.on
        return b.on ? 'Hàng xóm có thể té nước, ném tuyết và ném đồ nghịch vào bạn.' : 'Đã tắt. Không ai té nước hay ném gì vào bạn, và bạn cũng không ném được.'
      }
      check(u.area === 9 && !u.hidden, 'Hãy ra sân khu phố.')
      if (b.a === 'snowman') return scoop(u)
      if (b.a === 'playClean') return wipe(u, now)
      if (b.a === 'emote') return express(u, b, now)
      const kind = b.kind
      check(typeof kind === 'string' && Object.hasOwn(kinds, kind) && !kinds[kind].pair && !kinds[kind].solo)
      if (kinds[kind].item) return prank(u, b, now)
      check(ready(kind, gear(u), weather(now)), kind === 'snow' ? 'Chờ trời có tuyết nhé.' : kind === 'slay' ? 'Mặc đủ ' + rules().suitSlots.length + ' món cùng bộ của tiệm may mới slay được.' : 'Bạn cần mang món đồ này trên người.')
      const before = recent(now)
      check(!before.some((e) => e.from === u.id && e.kind === kind && now - e.at < kinds[kind].wait), 'Chờ một chút nhé.')
      if (kind === 'slay') {
        check(held(u, now)?.slow !== 0, 'Bạn đang không cử động được.')
        rest(u.id)
      }
      const effect = { id: ++last, kind, from: u.id, at: now }
      let text = ''
      if (thrown(kind)) {
        const v = person(b.id)
        check(!u.noSplash, 'Bạn đang tắt té nước và ném tuyết. Bật lại ở Căn cước.')
        check(v && v !== u && online(v) && v.area === 9 && !v.hidden && !v.rehab, 'Không thấy bạn ấy trên sân.')
        check(!v.noSplash, v.name + ' đang không muốn chơi.')
        check(apart(u, v) <= REACH, 'Hãy đến gần hơn.')
        check(!before.some((e) => e.to === v.id && now - e.at < SAFE), v.name + ' vừa bị trúng, tha cho bạn ấy một chút.')
        effect.to = v.id
        friends.together([u.id, v.id], 'splash')
        earn(u, 'Đại chiến té nước')
        text = kind === 'splash' ? '💦 ' + v.name + ' ướt rồi!' : '❄️ Trúng ' + v.name + '!'
      }
      effects.push(effect)
      return text
    }

    // Doing the same thing again stops it.
    function express(u, b, now) {
      check(typeof b.what === 'string' && Object.hasOwn(emotes, b.what))
      check(held(u, now)?.slow !== 0, 'Bạn đang không cử động được.')
      const old = emote(recent(now), u.id, now)
      check(!old || now - old.at >= kinds.emote.wait, 'Chờ một chút nhé.')
      rest(u.id)
      // A dancer may go straight on to another dance. Without a wish the town picks one.
      const dancing = b.what === 'dance'
      check(b.style === undefined || (dancing && typeof b.style === 'string' && Object.hasOwn(dances, b.style)))
      const names = Object.keys(dances)
      const again = old?.what === b.what && (!b.style || b.style === old.style)
      if (!again) effects.push({ id: ++last, kind: 'emote', what: b.what, from: u.id, at: now, ...(dancing ? { style: b.style || names[Math.floor(Math.random() * names.length)] } : {}) })
      return ''
    }
    const rest = (id) => (effects = effects.filter((e) => e.kind !== 'emote' || e.from !== id))

    function prank(u, b, now) {
      const kind = b.kind,
        { name, wait, life } = kinds[kind],
        v = person(b.id)
      const before = recent(now)
      check(!u.noSplash, 'Bạn đang tắt trò vui trên sân. Bật lại ở Căn cước.')
      check(!before.some((e) => e.from === u.id && kinds[e.kind].item && now - e.at < wait), 'Chờ một chút nhé.')
      check(!hold(before, u.id, now) || hold(before, u.id, now).slow, 'Bạn đang không cử động được.')
      check(v && v !== u && online(v) && v.area === 9 && !v.hidden && !v.rehab, 'Không thấy bạn ấy trên sân.')
      check(!v.noSplash, v.name + ' đang không muốn chơi.')
      check(!busy(v), v.name + ' đang bận việc, để lúc khác nhé.')
      check(apart(u, v) <= REACH, 'Hãy đến gần hơn.')
      check((v.prankSafe || 0) <= now, v.name + ' vừa bị nghịch, tha cho bạn ấy một lúc.')
      const hits = v.pranked?.day === w.date ? v.pranked.n : 0
      check(hits < HITS, v.name + ' đã bị nghịch đủ ' + HITS + ' lần hôm nay.')
      check(spend(u, kind), 'Bạn không còn ' + name + '.')
      // A mirror in the bag sends it back and breaks.
      const back = spend(v, 'mirror')
      const hit = back ? u : v
      // Bad luck holds nobody down, so it only gives the usual rest.
      const mild = kinds[kind].slow === undefined
      hit.prankSafe = now + (mild ? 0 : life) + REST
      if (!back) {
        v.pranked = { day: w.date, n: hits + 1 }
        struck(u, v, now)
        earn(u, 'Nhất quỷ nhì ma')
      } else {
        mirrored(u)
        earn(v, 'Gương kia ngự ở trên tường')
      }
      effects = effects.filter((e) => !(kinds[e.kind].item && e.to === hit.id && (kinds[e.kind].slow === undefined) === mild))
      effects.push({ id: ++last, kind, from: u.id, to: hit.id, at: now, ...(back && { via: v.id }) })
      const card = offend(u, u.name + ' ném ' + name + ' vào ' + v.name + (back ? ' nhưng bị gương dội lại' : '') + '. ')
      return (back ? '🪞 ' + v.name + ' có gương! ' + name + ' dội lại bạn. ' : name + ' trúng ' + v.name + '! ') + card
    }
    function wipe(u, now) {
      const held = hold(recent(now), u.id, now)
      check(held?.kind === 'glue', 'Bạn không dính keo.')
      check(spend(u, 'towel'), 'Bạn không có Khăn lau.')
      effects = effects.filter((e) => !(e.kind === 'glue' && e.to === u.id))
      u.prankSafe = now + REST
      return 'Đã lau sạch keo.'
    }
    const held = (u, now) => hold(recent(now), u.id, now)
    function brawl(u, v, now) {
      check(held(u, now)?.slow !== 0, 'Bạn đang không cử động được.')
      check(held(v, now)?.kind !== 'brawl', v.name + ' đang ẩu đả hoặc còn choáng, tha cho bạn ấy đã.')
      // Nobody steps aside with frozen feet. An empty answer means the blow missed.
      if (held(v, now)?.slow !== 0 && dodges(v)) {
        effects.push({ id: ++last, kind: 'dodge', from: u.id, to: v.id, at: now, x: u.x, y: u.y, tx: v.x })
        return ''
      }
      // Equal strength is a draw: nobody is left dizzy.
      const gap = strength(u) - strength(v), loser = gap > 0 ? v : gap < 0 ? u : null
      effects.push({ id: ++last, kind: 'brawl', from: u.id, to: v.id, at: now, ...(loser && { loser: loser.id }), x: Math.round((u.x + v.x) / 2), y: Math.round((u.y + v.y) / 2) })
      return loser ? (loser === v ? v.name + ' yếu hơn nên choáng' : 'Bạn yếu hơn nên choáng') + ' 5 giây. ' : 'Hai bên ngang sức. '
    }
    function scoop(u) {
      check(apart(u, { x: spot.atX, y: spot.atY }) <= 70, 'Hãy đến gần chỗ đắp người tuyết.')
      check(!w.snowman?.done, 'Người tuyết đã xong rồi!')
      check(weather(Date.now()) === 'snow', 'Chờ trời có tuyết nhé.')
      w.snowman ||= { on: w.date, by: {} }
      const by = w.snowman.by
      check((by[u.id] || 0) < EACH, 'Bạn đã góp đủ ' + EACH + ' nắm. Rủ thêm hàng xóm nhé!')
      by[u.id] = (by[u.id] || 0) + 1
      const n = count(w.snowman)
      if (n < SCOOPS) return 'Đã đắp ' + n + '/' + SCOOPS + ' nắm tuyết.'
      w.snowman.done = true
      w.snowman.on = w.date
      const ids = Object.keys(by).map(Number)
      friends.together(ids, 'snowman')
      for (const id of ids) earn(person(id), 'Tay lấm tuyết, miệng cười')
      announce('⛄ Người tuyết đã xong! Công của ' + ids.map((id) => person(id).name).join(', ') + '.')
      return 'Người tuyết đã xong!'
    }
    // It stands through the next day, then melts. An unfinished one goes the same way.
    function newDay() {
      if (w.snowman && w.date > w.snowman.on + 1) w.snowman = null
    }
    function forget(id) {
      if (w.snowman) delete w.snowman.by[id]
      effects = effects.filter((e) => e.from !== id && e.to !== id)
    }
    let looked = 0,
      waved = -Infinity
    const spared = new Map()
    const falling = []
    // Called every second. True when somebody was just struck.
    function thunder(now) {
      const landed = []
      while (falling.length && now >= falling[0].at + kinds.bolt.lead) {
        const v = person(falling.shift().to)
        if (v && !v.gone) landed.push(v)
      }
      if (landed.length) thundered(landed)
      if (now - looked >= LOOK) {
        looked = now
        if (now - waved >= w.cfg.thunderWave * 60000) wave(now)
      }
      return landed.length > 0
    }
    // Once he has picked somebody, everybody else short of luck may well be struck at the same moment.
    function wave(now) {
      const rain = weather(now) === 'rain'
      const open = users.filter((u) =>
        !u.test && !u.gone && u.area === 9 && !u.hidden && !u.rehab && !u.noSplash && online(u) && !busy(u) &&
        now - (spared.get(u.id) ?? -Infinity) >= w.cfg.thunderGap * 60000 && held(u, now)?.slow !== 0)
      const picked = new Set(open.filter((u) => Math.random() * 100 < (thunderOdds(luck(u), w.cfg, rain) * LOOK) / 60000))
      if (!picked.size) return
      for (const u of open) if (Math.random() < 1 - luck(u) / w.cfg.thunderLuck) picked.add(u)
      waved = now
      for (const u of picked) smite(u, now)
    }
    function smite(u, now) {
      spared.set(u.id, now)
      const e = { id: ++last, kind: 'bolt', from: u.id, to: u.id, at: now }
      effects.push(e)
      falling.push(e)
    }
    return { act, rest, newDay, forget, recent, held, brawl, thunder, smite, hexed: (u, now) => hexed(effects, u.id, now) }
  }

  // --- Drawing. e.at is a server time, now is the same clock. ---
  const box = (g, x, y, w, h, color) => {
    g.fillStyle = color
    g.fillRect(Math.round(x), Math.round(y), w, h)
  }
  // How high a gliding resident floats.
  function lift(effects, id, now) {
    const e = effects.find((x) => x.kind === 'glide' && x.from === id && now >= x.at && now - x.at < kinds.glide.life)
    return e ? Math.sin((Math.PI * (now - e.at)) / kinds.glide.life) * 46 : 0
  }
  // Where somebody in a brawl is drawn: pulled into the cloud, turning about, then back on their own spot.
  function tumble(effects, v, now, still) {
    const miss = still ? null : effects.find((x) => x.kind === 'dodge' && (x.from === v.id || x.to === v.id) && now >= x.at && now - x.at < 600)
    if (miss) {
      // One lunges, the other hops out of the way, then both are back on their spots.
      const swing = Math.sin((Math.PI * (now - miss.at)) / 600), way = miss.tx >= miss.x ? 1 : -1, target = miss.to === v.id
      return { x: Math.round(v.x + way * (target ? 24 : 16) * swing), y: v.y, up: target ? Math.round(swing * 12) : 0, facing: (way > 0) === target ? 1 : 2, stride: swing > 0.3 ? 2 : 0 }
    }
    const e = effects.find((x) => x.kind === 'brawl' && (x.from === v.id || x.to === v.id) && now >= x.at && now - x.at < kinds.brawl.stuck + 200)
    if (!e) return null
    const age = now - e.at, pull = still ? 1 : Math.max(0, Math.min(1, age / 160, (kinds.brawl.stuck + 200 - age) / 200))
    const side = e.from === v.id ? -1 : 1, beat = still ? 0 : Math.floor(age / 110)
    return {
      x: Math.round(v.x + (e.x + side * 13 - v.x) * pull),
      y: Math.round(v.y + (e.y + side - v.y) * pull),
      up: still || pull < 1 ? 0 : Math.round(Math.abs(Math.sin(age / 95 + side)) * 5),
      facing: [side < 0 ? 2 : 1, 0, side < 0 ? 1 : 2, 3][beat % 4],
      stride: beat % 2 ? 2 : -2,
    }
  }
  let brawlSheet, dizzySheet
  function drawBrawl(g, e, at, age, still) {
    const to = at(e.loser), k = to?.size || at(e.to)?.size || at(e.from)?.size || 1
    const smooth = g.imageSmoothingEnabled
    g.imageSmoothingEnabled = false
    if (age < kinds.brawl.stuck + 160) {
      brawlSheet ||= scenery('assets/retro/brawl.png')
      const left = kinds.brawl.stuck + 160 - age
      // It puffs up, rolls, and blows away.
      const grow = still ? k : k * Math.min(1, 0.45 + age / 220) * (left < 160 ? 1.12 : 1)
      const shake = still ? 0 : Math.round(Math.sin(age / 31) * 1.5)
      g.globalAlpha = Math.min(1, left / 160)
      if (brawlSheet?.naturalWidth)
        g.drawImage(brawlSheet, (still ? 0 : Math.floor(age / 110) % 6) * 96, 0, 96, 72, Math.round(e.x - 48 * grow) + shake, Math.round(e.y + 8 - 70 * grow), Math.round(96 * grow), Math.round(72 * grow))
    } else if (to) {
      dizzySheet ||= scenery('assets/retro/brawl-dizzy.png')
      g.globalAlpha = Math.min(1, (kinds.brawl.life - age) / 400)
      if (dizzySheet?.naturalWidth)
        g.drawImage(dizzySheet, (still ? 0 : Math.floor(age / 130) % 4) * 32, 0, 32, 16, Math.round(to.x - 16 * k), Math.round(to.ground - 46 * k), Math.round(32 * k), Math.round(16 * k))
    }
    g.imageSmoothingEnabled = smooth
  }
  // How charred somebody looks, from 0 to 1.
  function burnt(effects, id, now) {
    const e = effects.find((x) => x.kind === 'bolt' && x.to === id && now >= x.at + kinds.bolt.lead && now - x.at < kinds.bolt.life)
    return e ? Math.min(1, (kinds.bolt.life - (now - e.at)) / 1500) : 0
  }
  let godSheet, boltSheet, smokeSheet, hexSheet
  const cut = (g, image, x, w, h, dx, dy, k = 1) => {
    if (image?.naturalWidth) g.drawImage(image, x * w, 0, w, h, Math.round(dx), Math.round(dy), Math.round(w * k), Math.round(h * k))
  }
  function drawBolt(g, v, age, still, flash) {
    godSheet ||= scenery('assets/retro/thunder-god.png')
    boltSheet ||= scenery('assets/retro/thunder-bolt.png')
    smokeSheet ||= scenery('assets/retro/thunder-smoke.png')
    const { lead, life } = kinds.bolt, k = v.size, smooth = g.imageSmoothingEnabled
    g.imageSmoothingEnabled = false
    // The cloud stays inside the picture for somebody at the top of the yard.
    const base = Math.max(74, v.ground - 118)
    const hit = age - lead
    if (hit >= 0 && hit < 380) {
      const frame = still ? 0 : [0, 1, 0, 2, 3][Math.min(4, Math.floor(hit / 76))]
      if (flash && !still && hit < 90) {
        g.globalAlpha = 0.22
        box(g, v.x - 900, 0, 1800, 1000, '#fff6cf')
        g.globalAlpha = 1
      }
      if (boltSheet?.naturalWidth) g.drawImage(boltSheet, frame * 64, 0, 64, 192, Math.round(v.x - 32), Math.round(base - 24), 64, Math.round(((v.ground - base + 24) * 192) / 184))
    }
    if (hit < 900) {
      g.globalAlpha = Math.min(1, (900 - hit) / 400)
      cut(g, godSheet, hit > -250 ? 5 : Math.min(4, Math.max(0, Math.floor(age / 250))), 64, 56, v.x - 40, base - 70, 1.25)
    }
    if (hit > 250) {
      g.globalAlpha = Math.min(1, (hit - 250) / 300, (life - age) / 1500)
      cut(g, smokeSheet, still ? 0 : Math.floor(age / 170) % 4, 32, 40, v.x - 16 * k, v.ground - 76 * k, k)
    }
    g.imageSmoothingEnabled = smooth
  }
  let sheet
  function drawPrank(g, e, at, age, now, still) {
    if (age < 0 || age > kinds[e.kind].life) return
    const to = at(e.to)
    if (!to) return
    if (age < FLIGHT) {
      // A mirror turns it round halfway.
      const from = at(e.from), far = e.via ? at(e.via) : to
      if (still || !from || !far) return
      const p = age / FLIGHT, q = e.via ? 1 - Math.abs(1 - p * 2) : p
      paintItem(g, e.kind, from.x + (far.x - from.x) * q - 9, from.y - 32 + (far.y - from.y) * q - Math.sin(Math.PI * q) * 30, 18)
      return
    }
    const k = to.size || 1, frame = still ? 0 : Math.floor(now / 420) % 2
    const cell = (n) => {
      sheet ||= scenery('assets/retro/prank-fx.png')
      if (!sheet?.naturalWidth) return
      const smooth = g.imageSmoothingEnabled
      g.imageSmoothingEnabled = false
      g.drawImage(sheet, n * 40, 0, 40, 48, Math.round(to.x - (n < 2 ? 21 : 23) * k), Math.round(to.ground - (n < 2 ? 47 : 52) * k), Math.round((n < 2 ? 42 : 46) * k), Math.round((n < 2 ? 50 : 55) * k))
      g.imageSmoothingEnabled = smooth
    }
    const left = kinds[e.kind].life - age
    if (e.kind === 'glue') {
      g.globalAlpha = Math.min(1, left / 1500)
      cell(2 + frame)
    } else if (e.kind === 'iceBall') {
      // It shakes just before it breaks.
      if (!still && left < 1200) g.translate(Math.round(Math.sin(now / 28) * 1.5), 0)
      cell(frame)
      if (!still && left < 1200) g.translate(-Math.round(Math.sin(now / 28) * 1.5), 0)
    } else if (e.kind === 'hexCharm') {
      hexSheet ||= scenery('assets/retro/hex.png')
      const smooth = g.imageSmoothingEnabled
      g.imageSmoothingEnabled = false
      g.globalAlpha = Math.min(1, left / 1500)
      // Gloom drifts round the head.
      for (let i = 0; i < 3; i++) {
        const a = (still ? 0 : now / 900) + i * 2.1
        box(g, to.x + Math.cos(a) * 19 * k, to.ground - 34 * k + Math.sin(a) * 6 * k, 5, 3, '#4b3a63')
        box(g, to.x + Math.cos(a) * 19 * k + 1, to.ground - 35 * k + Math.sin(a) * 6 * k, 3, 2, '#8f79b0')
      }
      cut(g, hexSheet, 1 + frame, 16, 16, to.x - 8 * k, to.ground - 39 * k, k)
      g.imageSmoothingEnabled = smooth
    } else if (e.kind === 'danceCandy')
      for (let i = 0; i < 4; i++) {
        const rise = still ? i * 9 : (age / 34 + i * 11) % 44
        const x = to.x + [-22, 16, -14, 24][i] * k + (still ? 0 : Math.sin(age / 260 + i) * 3), y = to.ground - 18 * k - rise
        g.globalAlpha = Math.min(1, (44 - rise) / 14)
        const color = ['#ff7bac', '#ffd257', '#6fd0ff', '#9be36b'][i]
        for (const [d, c] of [[1, '#2e1b29'], [0, color]]) {
          box(g, x - d, y - d, 5 + d * 2, 4 + d * 2, c)
          box(g, x + 3 - d, y - 9 - d, 2 + d * 2, 10 + d * 2, c)
          box(g, x + 3 - d, y - 9 - d, 6 + d * 2, 2 + d * 2, c)
        }
        box(g, x, y, 5, 4, color)
        box(g, x + 3, y - 9, 2, 10, color)
      }
  }
  // The dance of somebody who ate the candy: which way they look and how high they hop.
  const dance = (now, still) => (still ? { facing: 0, stride: 0, up: 0 } : { facing: [0, 1, 3, 2][Math.floor(now / 210) % 4], stride: Math.floor(now / 105) % 2 ? 2 : -2, up: Math.abs(Math.sin(now / 210)) * 7 })
  // Every dance: name and the pose at a moment, in milliseconds since it began.
  // facing 0 front, 1 left, 2 right, 3 back. tilt turns the body around its feet, or around its middle with `roll`.
  const turn = [0, 1, 3, 2]
  const step = (t, ms) => (Math.floor(t / ms) % 2 ? 2 : -2)
  const ease = (p) => (p <= 0 ? 0 : p >= 1 ? 1 : p * p * (3 - 2 * p))
  const dances = {
    free: ['Quẩy', (t) => dance(t, false)],
    // Gliding backwards, a spin, the same the other way, then the deep lean and up on the toes.
    moonwalk: ['Moonwalk', (t) => {
      const at = t % 8000, spin = (from) => ({ facing: turn[Math.floor((at - from) / 70) % 4], stride: 0, up: 3 })
      if (at < 2400) return { facing: 2, stride: step(at, 170), up: 0, dx: Math.round(22 - (44 * at) / 2400), tilt: 0.07, glove: true }
      if (at < 3200) return { ...spin(2400), dx: -22 }
      if (at < 5600) return { facing: 1, stride: step(at, 170), up: 0, dx: Math.round(-22 + (44 * (at - 3200)) / 2400), tilt: -0.07, glove: true }
      if (at < 6160) return { ...spin(5600), dx: 22 }
      if (at < 7300) return { facing: 1, stride: 0, up: 0, dx: 22, tilt: -0.7 * Math.min(ease((at - 6160) / 350), ease((7300 - at) / 300)) }
      return { facing: 0, stride: 0, up: 5, dx: 22, glove: true }
    }],
    // Stiff and jerky, every move held for a moment.
    robot: ['Robot', (t) => {
      const i = Math.floor(t / 380) % 8
      return { facing: [0, 0, 2, 2, 0, 0, 1, 1][i], stride: [0, 2, 0, -2, 0, -2, 0, 2][i], up: 0, dx: [0, 6, 12, 12, 0, -6, -12, -12][i], tilt: [0, 0.14, 0, -0.14, 0, -0.14, 0, 0.14][i] }
    }],
    // Steps, a spin on the floor, then a headstand.
    breakdance: ['Breakdance', (t) => {
      const at = t % 5000
      if (at < 1300) return { facing: 0, stride: step(at, 120), up: Math.abs(Math.sin(at / 120)) * 4, dx: Math.round(Math.sin(at / 207) * 10) }
      if (at < 3700) return { facing: 0, stride: 0, up: -7, roll: true, tilt: (Math.floor((at - 1300) / 60) * Math.PI) / 4 }
      if (at < 4750) return { facing: 0, stride: step(at, 200), up: 0, roll: true, tilt: Math.PI + Math.sin(at / 160) * 0.12 }
      return { facing: 0, stride: 0, up: 8 * Math.sin((Math.PI * (at - 4750)) / 250) }
    }],
    chacha: ['Cha cha cha', (t) => {
      const i = Math.floor(t / 230) % 10, back = Math.floor(t / 2300) % 4 === 3
      return { facing: back ? 3 : 0, stride: i % 2 ? 2 : -2, up: i % 5 === 4 ? 3 : 0, dx: [0, 8, 14, 9, 12, 6, -4, -12, -7, -10][i], tilt: i < 5 ? 0.1 : -0.1 }
    }],
    horse: ['Phi ngựa', (t) => {
      const side = [0, 2, 0, 1][Math.floor(t / 1600) % 4]
      return { facing: side, stride: step(t, 130), up: Math.abs(Math.sin(t / 130)) * 6, dx: Math.round(Math.sin(t / 509) * 12), tilt: Math.sin(t / 260) * 0.12 }
    }],
    ballet: ['Ba lê', (t) => {
      const at = t % 4200, right = Math.floor(t / 4200) % 2 === 0, side = right ? 1 : -1
      if (at < 2900) return { facing: turn[Math.floor(at / 110) % 4], stride: 0, up: 5 + Math.sin(at / 300) * 2, dx: -16 * side }
      const p = Math.min(1, (at - 2900) / 900)
      return { facing: right ? 2 : 1, stride: p < 1 ? 2 : 0, up: Math.sin(Math.PI * p) * 20, dx: Math.round((-16 + 32 * p) * side), tilt: (p < 1 ? 0.16 : 0) * side }
    }],
    bunny: ['Thỏ nhảy', (t) => {
      const p = (t % 3264) / 3264, right = p < 0.5
      return { facing: right ? 2 : 1, stride: 0, up: Math.abs(Math.sin((Math.PI * t) / 408)) * 13, dx: Math.round(right ? -20 + 80 * p : 20 - 80 * (p - 0.5)) }
    }],
  }
  // Vehicles stay behind, and the moonwalk brings its own hat.
  const danceGear = (gear, style) => {
    const on = gear.filter((k) => !rules().vehicleKeys.includes(k))
    return style === 'moonwalk' ? [...on.filter((k) => rules().goods[k]?.[4] !== 'Mũ'), 'blackhat'] : on
  }
  // The one white glove, on the hand where gear-art.js puts what is carried.
  function drawGlove(g, v, facing) {
    const [x, y] = [[33, 40], [16, 41], [32, 41], [15, 40]][facing], k = 1.25 * v.size, at = (n, m) => [Math.round(v.x + (n - 24) * k), Math.round(v.y + (m - 48) * k)]
    g.fillStyle = INK; g.fillRect(...at(x - 2, y - 2), Math.round(5 * k), Math.round(5 * k))
    g.fillStyle = '#ffffff'; g.fillRect(...at(x - 1, y - 1), Math.round(3 * k), Math.round(3 * k))
  }
  // How somebody holds themselves while it lasts.
  function emotePose(e, now, still) {
    const age = now - e.at, beat = (ms) => (still ? 0 : Math.floor(age / ms))
    if (e.what === 'dance') return still ? { facing: 0, stride: 0, up: 0 } : (dances[e.style] || dances.free)[1](Math.max(0, age))
    if (e.what === 'sing') return { facing: 0, stride: 0, up: 0, dx: still ? 0 : Math.round(Math.sin(age / 330) * 3) }
    if (e.what === 'laugh') return { facing: 0, stride: 0, up: beat(90) % 2 ? 3 : 0 }
    if (e.what === 'cry') return { facing: 0, stride: 0, up: 0, dx: beat(120) % 2 }
    if (e.what === 'sleep') return { facing: 0, stride: 0, up: 0, lie: true }
    if (e.what === 'zen') return { facing: 0, stride: 0, up: 10 + (still ? 0 : Math.round(Math.sin(age / 620) * 3)) }
    if (e.what === 'love') return { facing: 0, stride: 0, up: beat(260) % 2 ? 2 : 0 }
    if (e.what === 'angry') return { facing: 0, stride: beat(130) % 2 ? 2 : -2, up: 0 }
    return { facing: 0, stride: 0, up: beat(170) % 2 ? 3 : 0 }
  }
  let emoteSheet, emoteIcons, zenSheet
  // Dancing and singing get a stage light from above. Dancers get changing colours, singers a steady warm one.
  const spotlit = (e) => e.what === 'dance' || e.what === 'sing'
  const stageColors = ['255,226,120', '255,138,190', '126,214,255', '172,246,140']
  const spotOf = (e, now, still) => {
    const age = now - e.at, power = Math.max(0, Math.min(1, age / 300, (lifeOf(e) - age) / 500))
    return [e.what === 'sing' || still ? '255,240,184' : stageColors[Math.floor(age / 900) % stageColors.length], power]
  }
  // Every song picks its own instrument. The number of the action decides, so the whole town sees the same one.
  const BOX = 12
  const instruments = ['guitar', 'stand', 'mic']
  const instrument = (e) => (e.what === 'sing' ? instruments[(Math.imul(e.id, 2654435761) >>> 11) % instruments.length] : null)
  const INK = '#3b2430'
  // A wooden crate for the singer, a red carpet for the dancer. Feet stand at (x, y) of the ground.
  function drawStage(g, e, v) {
    if (!spotlit(e)) return
    const k = v.size * 1.25, smooth = g.imageSmoothingEnabled
    g.imageSmoothingEnabled = false
    if (e.what === 'sing') {
      const sheet = propArt.cached('singBox', 32, 19, (p) => {
        p(1, 0, 30, 19, INK); p(0, 1, 32, 17, INK)
        p(1, 1, 30, 6, '#d99a55'); p(1, 1, 30, 1, '#f0bd7c'); p(1, 4, 30, 1, '#b97a3d')
        p(1, 8, 30, 10, '#a9653a'); p(1, 8, 30, 1, '#c98649'); p(1, 12, 30, 1, '#7c4527'); p(1, 17, 30, 1, '#7c4527')
        for (const x of [1, 27]) { p(x, 8, 4, 10, '#c98649'); p(x + 3, 8, 1, 10, '#7c4527'); p(x + 1, 9, 1, 1, '#f3e0b5'); p(x + 1, 16, 1, 1, '#f3e0b5') }
      })
      g.drawImage(sheet, Math.round(v.x - 16 * k), Math.round(v.ground - BOX * v.size - 4 * k), Math.round(32 * k), Math.round(19 * k))
    } else {
      const sheet = propArt.cached('danceCarpet', 84, 22, (p) => {
        for (let j = 2; j < 20; j += 2) { p(0, j, 2, 1, '#ffe08a'); p(82, j, 2, 1, '#ffe08a') }
        p(2, 0, 80, 22, '#6d1420'); p(3, 1, 78, 19, '#c9202f'); p(3, 1, 78, 1, '#ee5560')
        p(5, 3, 74, 1, '#ffd35a'); p(5, 17, 74, 1, '#ffd35a'); p(5, 3, 1, 15, '#ffd35a'); p(78, 3, 1, 15, '#ffd35a')
        for (const x of [10, 73]) for (let i = 0; i < 3; i++) { p(x - i, 10 - 2 + i, 1 + i * 2, 1, '#e8a93a'); p(x - i, 12 - i, 1 + i * 2, 1, '#e8a93a') }
      })
      g.drawImage(sheet, Math.round(v.x - 42 * k), Math.round(v.ground - 11 * k), Math.round(84 * k), Math.round(22 * k))
    }
    g.imageSmoothingEnabled = smooth
  }
  // Drawn over the singer, on the same 48 x 48 frame as gear-art.js: the resident fills (8, 16) to (40, 48).
  function drawInstrument(g, e, v, now, still) {
    const kind = instrument(e)
    if (!kind) return
    const frame = still ? 0 : Math.floor((now - e.at) / 190) % 2, smooth = g.imageSmoothingEnabled, size = 60 * v.size
    const sheet = propArt.cached('sing:' + kind + frame, 48, 48, (p) => {
      const { disc } = propArt
      if (kind === 'guitar') {
        for (let i = 0; i < 11; i++) { p(25 + i, 40 - Math.floor(i * 0.6), 2, 4, INK); p(25 + i, 41 - Math.floor(i * 0.6), 2, 2, '#8a4a24') }
        p(35, 32, 5, 5, INK); p(36, 33, 3, 3, '#c98a4a')
        disc(p, 19, 42, 5, 5, INK); disc(p, 25, 41, 4, 4, INK); disc(p, 19, 42, 4, 4, '#e08a3a'); disc(p, 25, 41, 3, 3, '#f0a552')
        disc(p, 22, 42, 2, 2, INK); p(17, 41, 1, 3, INK)
        // Strumming hand and the hand on the neck.
        p(21, 39 + frame * 3, 3, 3, INK); p(21, 39 + frame * 3, 2, 2, '#f6c79c')
        p(31 + frame, 36, 3, 3, INK); p(31 + frame, 36, 2, 2, '#f6c79c')
      } else if (kind === 'stand') {
        p(31, 35, 3, 12, INK); p(32, 35, 1, 12, '#b9c0cc'); p(28, 46, 9, 2, INK); p(29, 46, 7, 1, '#8a90a0')
        for (let i = 0; i < 4; i++) p(28 + i, 33 + Math.floor(i / 2), 2, 2, INK)
        disc(p, 27, 33, 2, 2, INK); p(26, 32, 3, 3, '#c9ced8'); p(26, 32, 1, 1, '#ffffff')
        p(30, 38 + frame, 3, 3, INK); p(30, 38 + frame, 2, 2, '#f6c79c')
      } else {
        const y = 33 + frame
        p(28, y + 2, 3, 6, INK); p(29, y + 2, 1, 5, '#5b6274')
        disc(p, 28, y, 2, 2, INK); p(27, y - 1, 3, 3, '#c9ced8'); p(27, y - 1, 1, 1, '#ffffff')
        p(28, y + 4, 4, 3, INK); p(29, y + 4, 2, 2, '#f6c79c')
      }
    })
    g.imageSmoothingEnabled = false
    g.drawImage(sheet, Math.round(v.x - size / 2), Math.round(v.y - size), size, size)
    g.imageSmoothingEnabled = smooth
  }
  // The round patch on the floor, drawn before the resident.
  function drawSpotFloor(g, e, v, now, still) {
    if (!spotlit(e)) return
    const [color, power] = spotOf(e, now, still)
    for (const [size, alpha] of [[1, 0.28], [0.8, 0.3], [0.55, 0.34]]) {
      const w = 40 * v.size * size, h = 14 * v.size * size
      g.fillStyle = 'rgba(' + color + ',' + (alpha * power).toFixed(3) + ')'
      for (let dy = -Math.floor(h / 2) * 2; dy < h; dy += 2) {
        const half = Math.round((Math.sqrt(Math.max(0, 1 - ((dy + 1) / h) ** 2)) * w) / 2) * 2
        if (half) g.fillRect(Math.round(v.x) - half, Math.round(v.ground) + dy, half * 2, 2)
      }
    }
  }
  // The beam itself, over the night: narrow at the lamp above the head, as wide as the patch at the feet.
  function drawSpotBeam(g, e, v, now, still) {
    if (!spotlit(e)) return
    const [color, power] = spotOf(e, now, still), k = v.size, x = Math.round(v.x), foot = Math.round(v.ground), tall = Math.round((e.what === 'sing' ? 47 : 42) * k) * 2
    const sway = still || e.what === 'sing' ? 0 : Math.sin((now - e.at) / 700) * 16 * k
    for (const [size, alpha] of [[1, 0.16], [0.55, 0.16]])
      for (let i = 0; i < tall; i += 2) {
        const p = i / tall, half = Math.round(((7 + (40 * k - 7) * p) * size) / 2) * 2, mid = x + Math.round((sway * (1 - p)) / 2) * 2
        g.fillStyle = 'rgba(' + color + ',' + (alpha * power * (v.night ? 1 : 1.5) * (1 - 0.7 * p)).toFixed(3) + ')'
        g.fillRect(mid - half, foot - tall + i, half * 2, 2)
      }
    // The lamp.
    const lx = x + Math.round(sway / 2) * 2, ly = foot - tall
    g.globalAlpha = power
    g.fillStyle = '#2b1d2e'; g.fillRect(lx - 10, ly - 14, 20, 14); g.fillRect(lx - 3, ly - 20, 6, 6)
    g.fillStyle = '#6a5a78'; g.fillRect(lx - 8, ly - 12, 16, 8)
    g.fillStyle = 'rgb(' + color + ')'; g.fillRect(lx - 8, ly - 4, 16, 4)
    // Dust in the light.
    if (!still) for (let i = 0; i < 7; i++) {
      const p = ((now - e.at) / 2600 + i * 0.37) % 1, wide = 7 + (32 * k - 7) * p
      g.globalAlpha = power * Math.sin(Math.PI * p) * 0.9
      g.fillStyle = '#fffbe0'
      g.fillRect(Math.round(x + sway * (1 - p) + Math.sin(i * 2.4 + p * 3) * wide * 0.8), Math.round(foot - tall + tall * p), 2, 2)
    }
    g.globalAlpha = 1
  }
  function drawEmote(g, e, v, now, still) {
    const age = now - e.at, left = lifeOf(e) - age, k = v.size
    if (age < 0 || left <= 0) return
    const [, , icon, row] = emotes[e.what], frame = (ms) => (still ? 2 : Math.floor(age / ms) % 6), smooth = g.imageSmoothingEnabled
    g.imageSmoothingEnabled = false
    g.globalAlpha = Math.min(1, left / 400)
    if (e.what === 'zen') {
      zenSheet ||= scenery('assets/retro/zen.png')
      if (zenSheet?.naturalWidth) g.drawImage(zenSheet, frame(170) * 48, 0, 48, 48, Math.round(v.x - 27 * k), Math.round(v.y - 47 * k), Math.round(54 * k), Math.round(54 * k))
    } else if (row === undefined) {
      emoteIcons ||= scenery('assets/retro/emote-icons.png')
      const hop = still ? 0 : Math.abs(Math.sin(age / 150)) * 5
      if (emoteIcons?.naturalWidth) g.drawImage(emoteIcons, icon * 24, 0, 24, 24, Math.round(v.x + 9 * k), Math.round(v.y - 48 * k - hop), Math.round(24 * k), Math.round(24 * k))
    } else {
      emoteSheet ||= scenery('assets/retro/emote-fx.png')
      // Tears start at the eyes, everything else rises beside the head.
      const [dx, dy] = e.what === 'cry' ? [-20, -38] : e.what === 'sleep' ? [-34, -46] : [2, -62]
      if (emoteSheet?.naturalWidth) g.drawImage(emoteSheet, frame(140) * 32, row * 32, 32, 32, Math.round(v.x + dx * k), Math.round(v.y + dy * k), Math.round(40 * k), Math.round(40 * k))
    }
    g.imageSmoothingEnabled = smooth
  }
  const slay = (effects, id, now) => effects.find((e) => e.kind === 'slay' && e.from === id && now >= e.at && now - e.at < kinds.slay.life)
  // Beams turn slowly behind the outfit, drawn before the resident.
  function drawBeams(g, v, age, color, still) {
    const k = v.size, y = v.ground - 22 * k, power = Math.min(1, age / 250, (kinds.slay.life - age) / 500)
    g.save()
    const glow = g.createRadialGradient(v.x, y, 4, v.x, y, 74 * k)
    glow.addColorStop(0, color + 'e0')
    glow.addColorStop(0.45, color + '70')
    glow.addColorStop(1, color + '00')
    g.globalAlpha = Math.max(0, power)
    g.fillStyle = glow
    g.fillRect(v.x - 74 * k, y - 74 * k, 148 * k, 148 * k)
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + (still ? 0 : age / 1400), reach = (i % 2 ? 46 : 66) * k * power
      g.globalAlpha = (i % 2 ? 0.55 : 0.35) * power
      g.fillStyle = i % 2 ? '#fffbe0' : color
      g.beginPath()
      g.moveTo(v.x, y)
      g.lineTo(v.x + Math.cos(a - 0.12) * reach, y + Math.sin(a - 0.12) * reach)
      g.lineTo(v.x + Math.cos(a + 0.12) * reach, y + Math.sin(a + 0.12) * reach)
      g.fill()
    }
    g.restore()
  }
  function drawSlay(g, v, age, still) {
    const k = v.size, end = Math.min(1, age / 200, (kinds.slay.life - age) / 400)
    for (let i = 0; i < 14; i++) {
      const p = still ? (i % 5) / 5 : (age / 900 + i * 0.37) % 1, a = i * 2.4
      const x = v.x + Math.cos(a) * (22 + p * 26) * k, y = v.ground - 24 * k + Math.sin(a) * (26 + p * 18) * k, n = i % 3 ? 1 : 2
      g.globalAlpha = Math.sin(Math.PI * p) * end
      box(g, x - n * 2, y, n * 4 + 1, 1, '#fff6c8')
      box(g, x, y - n * 2, 1, n * 4 + 1, '#fff6c8')
      box(g, x - n / 2, y - n / 2, n + 1, n + 1, '#ffffff')
    }
  }
  function draw(g, effects, at, now, still) {
    g.save()
    for (const e of effects) {
      const age = now - e.at
      const from = at(e.from)
      if (e.kind === 'emote' || e.kind === 'slay') {
        if (from && e.kind === 'emote' && !from.moving && !hold(effects, e.from, now)) {
          drawSpotBeam(g, e, from, now, still)
          drawEmote(g, e, from, now, still)
        }
        if (from && e.kind === 'slay' && age >= 0 && age < kinds.slay.life) drawSlay(g, from, age, still)
        g.globalAlpha = 1
        continue
      }
      if (kinds[e.kind].pair) {
        if (e.kind === 'bolt') {
          const v = at(e.to)
          // Several bolts at once still make one flash.
          if (v && age >= 0 && age < kinds.bolt.life) drawBolt(g, v, age, still, effects.find((x) => x.kind === 'bolt' && x.at === e.at) === e)
        } else if (e.kind === 'dodge') {
          const v = at(e.to)
          if (v && age >= 0 && age < kinds.dodge.life) {
            g.globalAlpha = Math.min(1, (kinds.dodge.life - age) / 250)
            g.font = '900 15px system-ui, sans-serif'
            g.textAlign = 'center'
            g.lineJoin = 'round'
            g.lineWidth = 4
            g.strokeStyle = '#2b1d2e'
            g.fillStyle = '#ffe36b'
            const y = v.ground - 62 * v.size - (still ? 0 : Math.min(8, age / 40))
            g.strokeText('Hụt!', v.x, y)
            g.fillText('Hụt!', v.x, y)
          }
        } else if (age >= 0 && age < kinds.brawl.life) drawBrawl(g, e, at, age, still)
        g.globalAlpha = 1
        continue
      }
      if (kinds[e.kind].item) {
        drawPrank(g, e, at, age, now, still)
        g.globalAlpha = 1
        continue
      }
      if (age < 0 || age > kinds[e.kind].life || !from) continue
      if (e.kind === 'globe') {
        const fade = Math.min(1, age / 500, (kinds.globe.life - age) / 1500)
        for (let i = 0; i < 34; i++) {
          const fall = still ? (i * 37) % 100 : (i * 37 + age * 0.03) % 100
          const x = from.x + Math.sin(i * 2.4) * 66 + (still ? 0 : Math.sin(age / 700 + i) * 6)
          g.globalAlpha = fade * (fall > 80 ? (100 - fall) / 20 : 1)
          box(g, x - 1, from.y - 92 + fall, i % 3 ? 4 : 6, i % 3 ? 4 : 6, '#7fb0d6')
          box(g, x, from.y - 91 + fall, i % 3 ? 2 : 4, i % 3 ? 2 : 4, '#ffffff')
        }
      } else if (e.kind === 'glide') {
        if (still) continue
        for (let i = 0; i < 12; i++) {
          const p = age / kinds.glide.life - i * 0.05
          if (p < 0 || p > 1) continue
          g.globalAlpha = 1 - i / 12
          box(g, from.x + Math.sin(i * 2.1) * 20, from.y - Math.sin(Math.PI * p) * 46 + i * 2 - 8, i % 3 ? 3 : 4, i % 3 ? 3 : 4, i % 2 ? '#fff6c8' : '#9fe8ff')
        }
      } else {
        const to = at(e.to)
        if (!to) continue
        const wet = e.kind === 'splash'
        if (age < FLIGHT) {
          if (still) continue
          const p = age / FLIGHT
          for (let i = 0; i < (wet ? 7 : 1); i++) {
            const q = Math.max(0, p - i * 0.05)
            const x = from.x + (to.x - from.x) * q
            const y = from.y - 22 + (to.y - from.y) * q - Math.sin(Math.PI * q) * (wet ? 16 : 34)
            if (wet) {
              box(g, x - 3, y - 3, 6, 6, '#3f93c4')
              box(g, x - 2, y - 2, 4, 4, '#c9f2ff')
            } else {
              box(g, x - 5, y - 4, 10, 8, '#8fb4d2')
              box(g, x - 4, y - 5, 8, 10, '#8fb4d2')
              box(g, x - 4, y - 4, 8, 8, '#ffffff')
            }
          }
          continue
        }
        const hit = age - FLIGHT
        if (hit < 420 && !still)
          for (let i = 0; i < 12; i++) {
            const a = (i / 12) * Math.PI * 2
            g.globalAlpha = 1 - hit / 420
            box(g, to.x + Math.cos(a) * (6 + hit * 0.06), to.y - 24 + Math.sin(a) * (5 + hit * 0.04), 4, 4, wet ? (i % 2 ? '#bdeeff' : '#58aedb') : i % 2 ? '#ffffff' : '#b6d3ea')
          }
        g.globalAlpha = Math.min(1, (kinds[e.kind].life - age) / 1200)
        if (wet)
          for (let i = 0; i < 6; i++) {
            const drop = still ? i * 5 : (i * 11 + hit * 0.045) % 34
            box(g, to.x - 13 + i * 5, to.y - 36 + drop, 2, 5, '#4b9fcd')
            box(g, to.x - 13 + i * 5, to.y - 36 + drop, 1, 3, '#dff8ff')
          }
        else {
          box(g, to.x - 11, to.y - 41, 22, 3, '#ffffff')
          box(g, to.x - 8, to.y - 43, 15, 3, '#ffffff')
          box(g, to.x - 11, to.y - 38, 22, 1, '#a9cbe4')
          box(g, to.x - 12, to.y - 16, 6, 3, '#ffffff')
          box(g, to.x + 6, to.y - 16, 6, 3, '#ffffff')
        }
      }
      g.globalAlpha = 1
    }
    g.restore()
  }
  // Grows from a heap into a snowman. (x, y) is the middle of its foot.
  function drawSnowman(g, man, x = spot.x, y = spot.y + 26) {
    const n = count(man)
    const ball = (cy, rx, ry) => {
      for (const [d, color] of [[2, '#7f9fbd'], [0, '#dcebf7'], [-2, '#ffffff']])
        for (let j = -ry - d; j <= ry + d; j++) {
          const half = Math.round((rx + d) * Math.sqrt(Math.max(0, 1 - (j / (ry + d + 0.3)) ** 2)))
          box(g, x - half + (d < 0 ? -1 : 0), cy + j + (d < 0 ? -1 : 0), half * 2, 1, color)
        }
    }
    box(g, x - 20, y - 1, 40, 4, '#3b2a4433')
    if (n < 3) return ball(y - 5, 13 + n * 2, 4 + n * 2)
    ball(y - 12, 17, 13)
    if (n < 5) return ball(y - 27, 7 + n, 3 + n)
    ball(y - 35, 12, 10)
    if (n < SCOOPS) return
    for (const side of [-5, 3]) box(g, x + side, y - 39, 3, 4, '#2c2030')
    box(g, x - 1, y - 34, 9, 3, '#f08a2c')
    for (const by of [-18, -11]) box(g, x - 1, y + by, 3, 3, '#2c2030')
    box(g, x - 13, y - 26, 26, 5, '#c8324f')
    box(g, x + 6, y - 22, 5, 11, '#a3243f')
    box(g, x - 13, y - 46, 26, 3, '#2c2030')
    box(g, x - 9, y - 57, 18, 12, '#2c2030')
    box(g, x - 9, y - 49, 18, 3, '#c8324f')
    for (let i = 0; i < 10; i++) {
      box(g, x - 18 - i, y - 18 - i, 2, 2, '#6b4227')
      box(g, x + 17 + i, y - 18 - i, 2, 2, '#6b4227')
    }
  }
  return { kinds, wings, spot, REACH, SCOOPS, EACH, SAFE, HITS, REST, actions: ['play', 'playAllow', 'playClean', 'snowman', 'emote'], emotes, dances, danceGear, drawGlove, emote, emotePose, slay, drawBeams, drawSpotFloor, drawStage, drawInstrument, instrument, BOX, hold, dance, tumble, burnt, hexed, thunderOdds, thrown, ready, count, create, lift, draw, drawSnowman }
})()
if (typeof module !== 'undefined') module.exports = squarePlay
