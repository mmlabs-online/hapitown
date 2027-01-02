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
    // Only in a whole outfit from the tailor. Each set has a show of its own in slay.js, as long as this.
    slay: { name: 'Slay', icon: '👑', wait: 10000, life: 4500 },
    // Something the resident does alone until it is over or they walk away.
    emote: { name: 'Hành động', wait: 700, life: 300000, solo: true },
  })
  // name, how long it lasts, column in emote-icons.png, row in emote-fx.png
  const emotes = {
    dance: ['Nhảy', 24000, 1, 0],
    sing: ['Hát', 20000, 2, 0],
    selfie: ['Selfie', 4500, 12],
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
  // Three shots of a selfie, then the pictures hang over the head for a while, also while walking on.
  const SHOT = 1500, SNAPS = [820, 1120], ALBUM = 7500
  const keepOf = (e) => lifeOf(e) + (e.what === 'selfie' ? ALBUM : 0)
  const album = (e, now) => e.kind === 'emote' && e.what === 'selfie' && now - e.at >= lifeOf(e) && now - e.at < keepOf(e)
  // Which picture to show: { id, shot }, or null.
  const photo = (effects, id, now, still) => {
    const e = effects.find((x) => x.from === id && album(x, now))
    return e ? { id: e.id, shot: still ? 0 : Math.floor(((now - e.at - lifeOf(e)) * 3) / ALBUM) } : null
  }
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
  // Along the bottom edge right of the gate, off the open paving.
  const spot = { id: 'snowman', x: 928, y: 836, w: 22, h: 28, atX: 928, atY: 798, label: 'Đắp người tuyết' }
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
    const recent = (now) => (effects = effects.filter((e) => now - e.at < (e.kind === 'emote' ? keepOf(e) : Math.max(KEEP, kinds[e.kind].item ? kinds[e.kind].life : 0))))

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
        rest(u.id, now)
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
      rest(u.id, now)
      if (b.what === 'selfie') effects = effects.filter((e) => e.from !== u.id || !album(e, now))
      // A dancer may go straight on to another dance. Without a wish the town picks one.
      const dancing = b.what === 'dance'
      check(b.style === undefined || (dancing && typeof b.style === 'string' && Object.hasOwn(dances, b.style)))
      const names = Object.keys(dances)
      const again = old?.what === b.what && (!b.style || b.style === old.style)
      if (!again) effects.push({ id: ++last, kind: 'emote', what: b.what, from: u.id, at: now, ...(dancing ? { style: b.style || names[Math.floor(Math.random() * names.length)] } : {}) })
      return ''
    }
    // Pictures already taken stay.
    const rest = (id, now) => (effects = effects.filter((e) => e.kind !== 'emote' || e.from !== id || album(e, now)))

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
      const far = way * (target ? 24 : 16) * swing
      return { x: Math.round(v.x + far), y: Math.round(v.y + far / 2), up: target ? Math.round(swing * 12) : 0, facing: (way > 0) === target ? 4 : 5, stride: swing > 0.3 ? 2 : 0, act: target ? { arms: ['up', 'up'], mouth: 'open' } : { arms: ['hip', 'upOut'], eyes: 'angry', mouth: 'flat' } }
    }
    const e = effects.find((x) => x.kind === 'brawl' && (x.from === v.id || x.to === v.id) && now >= x.at && now - x.at < kinds.brawl.stuck + 200)
    if (!e) return null
    const age = now - e.at, pull = still ? 1 : Math.max(0, Math.min(1, age / 160, (kinds.brawl.stuck + 200 - age) / 200))
    const side = e.from === v.id ? -1 : 1, beat = still ? 0 : Math.floor(age / 110)
    return {
      x: Math.round(v.x + (e.x + side * 13 - v.x) * pull),
      y: Math.round(v.y + (e.y + side - v.y) * pull),
      up: still || pull < 1 ? 0 : Math.round(Math.abs(Math.sin(age / 95 + side)) * 5),
      facing: [side < 0 ? 5 : 4, 6, side < 0 ? 4 : 5, 7][beat % 4],
      stride: beat % 2 ? 2 : -2,
      act: { arms: beat % 2 ? ['upOut', 'in'] : ['in', 'upOut'], eyes: 'angry', mouth: 'open' },
    }
  }
  function drawBrawl(g, e, at, age, still) {
    const to = at(e.loser), size = to?.size || at(e.to)?.size || at(e.from)?.size || 1, rolled = kinds.brawl.stuck + 260
    if (age < rolled) townBlows.fight(g, { x: e.x, ground: e.y, size }, age, rolled - age, still)
    else if (to) {
      g.globalAlpha = Math.min(1, (kinds.brawl.life - age) / 400)
      townBlows.orbit(g, to, age, still, true)
    }
  }
  // What lies on the ground under somebody hit, or passes behind them. Drawn before they are.
  function drawUnder(g, effects, v, now, still) {
    for (const e of effects) {
      const k = kinds[e.kind], age = now - e.at, hit = e.kind === 'brawl' ? e.loser : e.to
      if (hit !== v.id || !(k.item || ['snow', 'splash', 'bolt', 'brawl'].includes(e.kind)) || age < 0 || age >= k.life) continue
      const since = age - (k.item || !k.pair ? FLIGHT : e.kind === 'bolt' ? k.lead : k.stuck + 260)
      if (since < 0 && e.kind !== 'bolt') continue
      g.save()
      g.imageSmoothingEnabled = false
      g.globalAlpha = Math.min(1, (k.life - age) / 1200, still ? 1 : e.kind === 'bolt' ? 1 : since / 200)
      townBlows.under(g, e, v, since, e.kind === 'brawl' ? age : now, still)
      g.restore()
    }
  }
  // How somebody hit holds themselves: { act, facing }, or null.
  function struck(effects, v, now) {
    for (const e of effects) {
      const k = kinds[e.kind], age = now - e.at
      if (e.kind === 'brawl' && e.loser === v.id && age >= k.stuck + 200 && age < k.life) return { facing: 5, tilt: Math.sin(age / 300) * 0.08, act: { arms: ['down', 'down'], eyes: 'dizzy', mouth: 'open' } }
      if (e.to !== v.id || age < FLIGHT || age >= k.life) continue
      if (e.kind === 'iceBall') return { facing: [5, 4, 5, 5, 4, 5, 4, 5][v.facing || 0], act: { arms: ['up', 'upOut'], mouth: 'open' } }
      if ((e.kind === 'snow' || e.kind === 'splash') && age < FLIGHT + 1400) return { act: { arms: ['face', 'face'], eyes: 'closed', mouth: 'open' } }
      if (e.kind === 'glue' && age < FLIGHT + 2500) return { act: { arms: Math.floor(age / 260) % 2 ? ['up', 'hip'] : ['hip', 'up'], mouth: 'open' } }
    }
    return null
  }
  // How charred somebody looks, from 0 to 1.
  function burnt(effects, id, now) {
    const e = effects.find((x) => x.kind === 'bolt' && x.to === id && now >= x.at + kinds.bolt.lead && now - x.at < kinds.bolt.life)
    return e ? Math.min(1, (kinds.bolt.life - (now - e.at)) / 1500) : 0
  }
  function drawBolt(g, v, age, still, flash) {
    townBlows.thunder(g, v, age - kinds.bolt.lead, kinds.bolt.life - age, age, still, flash)
  }
  // Something thrown, and what it does to the one it hits.
  function drawHit(g, e, at, age, now, still) {
    const life = kinds[e.kind].life, to = at(e.to)
    if (age < 0 || age >= life || !to) return
    if (age < FLIGHT) {
      // A mirror turns it round halfway.
      const from = at(e.from), far = e.via ? at(e.via) : to
      if (still || !from || !far) return
      const p = age / FLIGHT
      return townBlows.flight(g, e.kind, from, far, e.via ? 1 - Math.abs(1 - p * 2) : p)
    }
    if (e.kind !== 'iceBall') g.globalAlpha = Math.min(1, (life - age) / 1200)
    townBlows.over[e.kind](g, e, to, age - FLIGHT, life - age, now, still)
  }
  // The dance of somebody who ate the candy: which way they look and how high they hop.
  const dance = (now, still) => (still ? { facing: 5, stride: 0, up: 0 } : dances.free[1](now))
  // Every dance: name and the pose at a moment, in milliseconds since it began.
  // facing 4 and 5 look at us along the paving, 6 and 7 away from us. slide(n) moves along one line of it, n to the lower
  // right. tilt turns the body around its feet, or around its middle with `roll`. act: arms and face, see turned.js.
  const turn = [5, 4, 6, 7]
  const step = (t, ms) => (Math.floor(t / ms) % 2 ? 2 : -2)
  const ease = (p) => (p <= 0 ? 0 : p >= 1 ? 1 : p * p * (3 - 2 * p))
  const slide = (n) => ({ dx: Math.round(n), dy: Math.round(n / 2) })
  const arms = (left, right, more) => ({ arms: [left, right], ...more })
  const glad = { eyes: 'happy', mouth: 'open' }
  const dances = {
    free: ['Quẩy', (t) => {
      const i = Math.floor(t / 210), up = Math.abs(Math.sin((Math.PI * t) / 210)) * 7
      return { facing: turn[Math.floor(i / 4) % 4], stride: step(t, 105), up, act: arms(i % 2 ? 'up' : 'hip', i % 2 ? 'hip' : 'up', glad) }
    }],
    // Gliding backwards, a spin, the same the other way, then the deep lean and up on the toes.
    moonwalk: ['Moonwalk', (t) => {
      const at = t % 8000, spin = (from) => ({ facing: turn[Math.floor((at - from) / 70) % 4], stride: 0, up: 3 })
      if (at < 2400) return { facing: 5, stride: step(at, 170), up: 0, ...slide(20 - (40 * at) / 2400), tilt: 0.07, glove: true, act: { eyes: 'closed' } }
      if (at < 3200) return { ...spin(2400), ...slide(-20) }
      if (at < 5600) return { facing: 6, stride: step(at, 170), up: 0, ...slide(-20 + (40 * (at - 3200)) / 2400), tilt: -0.07, glove: true }
      if (at < 6160) return { ...spin(5600), ...slide(20) }
      if (at < 7300) return { facing: 4, stride: 0, up: 0, ...slide(20), tilt: -0.7 * Math.min(ease((at - 6160) / 350), ease((7300 - at) / 300)) }
      return { facing: 5, stride: 0, up: 5, ...slide(20), act: arms('hip', 'upOut') }
    }],
    // Stiff and jerky, every move held for a moment.
    robot: ['Robot', (t) => {
      const i = Math.floor(t / 380) % 8
      const how = [['down', 'down'], ['up', 'down'], ['up', 'apart'], ['apart', 'up'], ['down', 'up'], ['hip', 'up'], ['hip', 'hip'], ['apart', 'apart']][i]
      return { facing: [5, 5, 4, 4, 5, 5, 4, 4][i], stride: [0, 2, 0, -2, 0, -2, 0, 2][i], up: 0, ...slide([0, 6, 12, 12, 0, -6, -12, -12][i]), act: arms(...how, { mouth: 'flat' }) }
    }],
    // Steps, a spin on the floor, then a headstand.
    breakdance: ['Breakdance', (t) => {
      const at = t % 5000
      if (at < 1300) return { facing: 5, stride: step(at, 120), up: Math.abs(Math.sin(at / 120)) * 4, ...slide(Math.sin(at / 207) * 10), act: arms(...(Math.floor(at / 240) % 2 ? ['in', 'up'] : ['up', 'in'])) }
      if (at < 3700) return { facing: 5, stride: 0, up: -7, roll: true, tilt: (Math.floor((at - 1300) / 60) * Math.PI) / 4, act: arms('upOut', 'upOut') }
      if (at < 4750) return { facing: 5, stride: step(at, 200), up: 0, roll: true, tilt: Math.PI + Math.sin(at / 160) * 0.12, act: arms('up', 'up') }
      return { facing: 5, stride: 0, up: 8 * Math.sin((Math.PI * (at - 4750)) / 250), act: arms('upOut', 'upOut', glad) }
    }],
    chacha: ['Cha cha cha', (t) => {
      const i = Math.floor(t / 230) % 10, left = Math.floor(t / 2300) % 2
      return { facing: left ? 4 : 5, stride: i % 2 ? 2 : -2, up: i % 5 === 4 ? 3 : 0, ...slide([0, 8, 14, 9, 12, 6, -4, -12, -7, -10][i]), act: arms(i < 5 ? 'up' : 'hip', i < 5 ? 'hip' : 'up', { eyes: 'happy' }) }
    }],
    horse: ['Phi ngựa', (t) => {
      const left = Math.floor(t / 1600) % 2
      return { facing: left ? 4 : 5, stride: step(t, 130), up: Math.abs(Math.sin(t / 130)) * 6, ...slide(Math.sin(t / 509) * 12), act: Math.floor(t / 800) % 2 ? arms('in', 'up', glad) : arms('in', 'in', { mouth: 'small' }) }
    }],
    ballet: ['Ba lê', (t) => {
      const at = t % 4200, right = Math.floor(t / 4200) % 2 === 0, side = right ? 1 : -1, act = arms('up', 'up', { eyes: 'closed' })
      if (at < 2900) return { facing: turn[Math.floor(at / 110) % 4], stride: 0, up: 5 + Math.sin(at / 300) * 2, ...slide(-15 * side), act }
      const p = Math.min(1, (at - 2900) / 900)
      return { facing: right ? 5 : 4, stride: p < 1 ? 2 : 0, up: Math.sin(Math.PI * p) * 20, ...slide((-15 + 30 * p) * side), act: arms('upOut', 'upOut', { eyes: 'closed' }) }
    }],
    bunny: ['Thỏ nhảy', (t) => {
      const p = (t % 3264) / 3264, right = p < 0.5
      return { facing: right ? 5 : 4, stride: 0, up: Math.abs(Math.sin((Math.PI * t) / 408)) * 13, ...slide(right ? -18 + 72 * p : 18 - 72 * (p - 0.5)), act: arms('in', 'in', { eyes: 'happy', cheeks: 'pink' }) }
    }],
  }
  // Vehicles stay behind, and the moonwalk brings its own hat.
  const danceGear = (gear, style) => {
    const on = gear.filter((k) => !rules().vehicleKeys.includes(k))
    return style === 'moonwalk' ? [...on.filter((k) => rules().goods[k]?.[4] !== 'Mũ'), 'blackhat'] : on
  }
  // The one white glove, on the hand where gear-art.js puts what is carried.
  function drawGlove(g, v, facing) {
    const [x, y] = [[33, 40], [16, 41], [32, 41], [15, 40], [15, 42], [32, 42], [15, 42], [32, 42]][facing], k = 1.25 * v.size, at = (n, m) => [Math.round(v.x + (n - 24) * k), Math.round(v.y + (m - 48) * k)]
    g.fillStyle = INK; g.fillRect(...at(x - 2, y - 2), Math.round(5 * k), Math.round(5 * k))
    g.fillStyle = '#ffffff'; g.fillRect(...at(x - 1, y - 1), Math.round(3 * k), Math.round(3 * k))
  }
  // The three poses: how the resident stands and where the phone is, right in the hand, in the 48 x 48 frame of gear-art.js.
  const shots = [
    { facing: 5, tilt: 0.06, phone: [37, 25], act: arms('down', 'upOut', { eyes: 'happy', mouth: 'small' }) },
    { facing: 4, tilt: -0.06, phone: [11, 25], act: arms('up', 'upOut', { eyes: 'happy', mouth: 'open', cheeks: 'pink' }) },
    { facing: 5, tilt: -0.08, phone: [37, 25], hop: 14, act: arms('upOut', 'upOut', glad) },
  ]
  const shotOf = (age) => Math.max(0, Math.min(2, Math.floor(age / SHOT)))
  function drawPhone(g, e, v, now) {
    const { phone: [px, py], tilt } = shots[shotOf(now - e.at)], k = 1.25 * v.size
    const p = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round((x - 24) * k), Math.round((y - 48) * k), Math.ceil(w * k), Math.ceil(h * k)) }
    g.save()
    g.translate(Math.round(v.x), Math.round(v.y))
    g.rotate(tilt)
    p(px - 4, py - 5, 8, 11, INK); p(px - 3, py - 4, 6, 9, '#ff7bac'); p(px - 3, py - 4, 6, 1, '#ffc2dc')
    p(px - 2, py - 3, 2, 2, INK); p(px - 2, py - 3, 1, 1, '#bfe6f2')
    // The fingers close round the lower half, in the resident's own skin.
    const skin = (Array.isArray(v.skin) && rules().body.tones[v.skin[0]]?.[1]) || '#f6c79c', side = px > 24 ? -5 : 1
    p(px + side, py + 2, 5, 5, INK); p(px + side + 1, py + 3, 3, 3, skin); p(px + side + (side < 0 ? 4 : -1), py + 3, 2, 1, skin); p(px + side + (side < 0 ? 4 : -1), py + 5, 2, 1, skin)
    g.restore()
  }
  // The flash of the phone, over the night. With less motion wished for there is none.
  function drawFlash(g, e, v, now, still) {
    const age = now - e.at, i = shotOf(age), t = age % SHOT - (age % SHOT < SNAPS[1] ? SNAPS[0] : SNAPS[1])
    // Two flashes for every picture.
    if (still || t < 0 || t > 200) return
    const { phone: [px, py], tilt } = shots[i], k = 1.25 * v.size, dx = (px - 24) * k, dy = (py - 51) * k, power = 1 - t / 200
    const x = Math.round(v.x + dx * Math.cos(tilt) - dy * Math.sin(tilt)), y = Math.round(v.y + dy * Math.cos(tilt) + dx * Math.sin(tilt) - emotePose(e, now, still).up)
    const r = Math.round((8 + (1 - power) * 12) * v.size)
    g.globalAlpha = power
    g.fillStyle = '#ffffff'
    for (const [w, h] of [[r * 2, 4], [4, r * 2], [r, 8], [8, r]]) g.fillRect(x - Math.round(w / 2), y - Math.round(h / 2), w, h)
    g.globalAlpha = 1
  }
  // One picture for the bubble, 88 x 76: a close-up in front of today's sky.
  const scenes = {
    spring: ['#9fdcf2', '#d3f2f4', '#7cc75c', '#ffd21f'], summer: ['#5cc3f0', '#b9ebf7', '#5fb84a', '#ff5a36'],
    autumn: ['#f6c98a', '#fdebc4', '#c98a3e', '#e0772a'], winter: ['#a9cdea', '#e2f0fa', '#f4faff', '#ffffff'],
  }
  function drawPhoto(canvas, v, shot, season, dark) {
    canvas.width = 88; canvas.height = 76
    const g = canvas.getContext('2d'), box = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h) }
    const [top, low, ground, bit] = scenes[season] || scenes.spring
    box(0, 0, 88, 76, dark ? '#2b2d5c' : top); box(0, 26, 88, 50, dark ? '#46458a' : low)
    for (let i = 0; i < 9; i++) box((i * 37 + shot * 13) % 84, (i * 17 + shot * 7) % 44, 2, 2, dark ? '#fff3b0' : '#ffffff')
    box(0, 58, 88, 18, ground); box(0, 58, 88, 2, dark ? '#46458a' : '#ffffff66')
    for (let i = 0; i < 7; i++) box((i * 29 + shot * 11) % 84, 62 + ((i * 5) % 12), 4, 4, bit)
    const { facing, tilt, act } = shots[shot], gear = (v.gear || []).filter((k) => !rules().vehicleKeys.includes(k))
    g.save()
    g.translate(44 + [-2, -4, 3][shot], 98)
    g.rotate(tilt)
    const drawn = figure(g, { ...v, gear, facing, stride: 0, act: gear.some((k) => rules().goods[k]?.[4] === 'Kính') ? { ...act, eyes: undefined } : act }, 0, 0, 64)
    g.restore()
    // A sticker on each: hearts, stars, sparkles.
    const heart = (x, y, c) => { box(x, y, 4, 4, c); box(x + 6, y, 4, 4, c); box(x, y + 2, 10, 4, c); box(x + 2, y + 6, 6, 2, c); box(x + 4, y + 8, 2, 2, c) }
    const star = (x, y, c) => { box(x + 4, y, 2, 10, c); box(x, y + 4, 10, 2, c); box(x + 2, y + 2, 6, 6, c) }
    if (shot === 0) { heart(72, 8, '#ff5a78'); heart(6, 20, '#ff9cc0') }
    else if (shot === 1) { star(72, 10, '#ffd23f'); star(64, 28, '#fff6b0'); star(8, 8, '#ffd23f') }
    else { heart(8, 8, '#ff5a78'); star(70, 14, '#ffd23f'); star(10, 34, '#fff6b0') }
    return drawn
  }
  // How somebody holds themselves while it lasts.
  function emotePose(e, now, still) {
    const age = now - e.at, beat = (ms) => (still ? 0 : Math.floor(age / ms))
    if (e.what === 'dance') return still ? { facing: 5, stride: 0, up: 0, act: arms('up', 'hip', { eyes: 'happy' }) } : (dances[e.style] || dances.free)[1](Math.max(0, age))
    if (e.what === 'sing') {
      const kind = instrument(e), wave = ['up', 'upOut'][beat(380) % 2]
      return { facing: 5, stride: 0, up: 0, dx: still ? 0 : Math.round(Math.sin(age / 330) * 3),
        act: arms(kind === 'guitar' ? 'gone' : kind === 'mic' ? wave : 'down', 'gone', { eyes: beat(1500) % 3 ? undefined : 'closed', mouth: beat(240) % 3 ? 'open' : 'small' }) }
    }
    if (e.what === 'selfie') {
      const { facing, tilt, hop, act } = shots[shotOf(age)], t = age % SHOT
      // In the last shot both flashes go off near the top of the jump.
      return { facing, tilt, act, stride: 0, up: hop && !still && Math.abs(t - 1020) < 380 ? Math.round(hop * Math.cos(((t - 1020) / 380) * (Math.PI / 2))) : 0 }
    }
    const stand = { facing: 5, stride: 0, up: 0 }
    if (e.what === 'laugh') return { ...stand, up: beat(110) % 2 ? 3 : 0, tilt: still ? 0 : Math.sin(age / 260) * 0.07, act: arms('in', beat(900) % 2 ? 'up' : 'in', { eyes: 'happy', mouth: beat(110) % 2 ? 'open' : 'small', cheeks: 'pink' }) }
    if (e.what === 'cry') return { ...stand, dx: beat(120) % 2, act: arms(...(beat(700) % 2 ? ['face', 'face'] : ['face', 'down']), { eyes: 'closed', mouth: beat(360) % 2 ? 'open' : 'flat' }) }
    if (e.what === 'sleep') return { ...stand, lie: true, breath: beat(1100) % 2, act: { eyes: 'closed', mouth: beat(1100) % 2 ? 'small' : undefined } }
    if (e.what === 'zen') return { ...stand, sitting: true, up: 6 + (still ? 0 : Math.round(Math.sin(age / 620) * 3)), act: arms('in', 'in', { eyes: 'closed' }) }
    if (e.what === 'wave') return { ...stand, act: arms('down', ['up', 'upOut'][beat(190) % 2], { eyes: beat(1400) % 2 ? 'happy' : undefined, mouth: 'open' }) }
    if (e.what === 'clap') return { ...stand, up: beat(170) % 2 ? 1 : 0, act: arms(...(beat(170) % 2 ? ['in', 'in'] : ['apart', 'apart']), glad) }
    if (e.what === 'love') return { ...stand, up: beat(260) % 2 ? 2 : 0, act: arms('in', 'in', { eyes: 'happy', mouth: 'small', cheeks: 'pink' }) }
    if (e.what === 'angry') return { ...stand, stride: beat(130) % 2 ? 2 : -2, act: arms('hip', beat(520) % 2 ? 'up' : 'hip', { eyes: 'angry', mouth: 'flat', cheeks: 'red' }) }
    return stand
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
  // A wooden crate for the singer, a red carpet for the dancer, both square to the paving. Feet stand at (x, y) of the ground.
  function drawStage(g, e, v) {
    if (!spotlit(e)) return
    const k = v.size * 1.25, smooth = g.imageSmoothingEnabled
    g.imageSmoothingEnabled = false
    if (e.what === 'sing') {
      const sheet = townMeeting.solid('singBox', 44, 38, (block) => {
        const plank = (i, j) => (i < 2 || i > 15 ? '#c98649' : j === 3 || j === 7 ? '#7c4527' : 0)
        block(21, 35, 18, 18, 11, ['#c98a4a', '#a9653a', '#7c4527'], plank)
        block(21, 25, 20, 20, 2, ['#efb878', '#d99a55', '#a9653a'])
      })
      // (21, 14) is the middle of the top.
      g.drawImage(sheet, Math.round(v.x - 21 * k), Math.round(v.ground - BOX * v.size - 14 * k), Math.round(44 * k), Math.round(38 * k))
    } else {
      const sheet = propArt.cached('danceCarpet', 92, 50, (p) => {
        const row = (y, half, color) => half > 0 && p(46 - half, y, half * 2, 1, color)
        for (const [inset, color, down] of [[0, '#5b0f1a', 2], [0, '#6d1420', 0], [1, '#c9202f', 0], [5, '#ffd35a', 0], [6, '#b51a2a', 0], [15, '#ffd35a', 0], [16, '#d8323f', 0]])
          for (let j = 0; j < 46; j++) row(j + 1 + down, 2 * Math.min(j, 45 - j) + 2 - inset * 2, color)
        for (let i = 0; i < 4; i++) { p(46 - 2 * i - 1, 21 + i, 4 * i + 2, 1, '#ffe9a8'); p(46 - 2 * i - 1, 27 - i, 4 * i + 2, 1, '#ffe9a8') }
      })
      g.drawImage(sheet, Math.round(v.x - 46 * k), Math.round(v.ground - 24 * k), Math.round(92 * k), Math.round(50 * k))
    }
    g.imageSmoothingEnabled = smooth
  }
  // Drawn over the singer, on the same 48 x 48 frame as gear-art.js: the resident fills (8, 16) to (40, 48).
  function drawInstrument(g, e, v, now, still) {
    const kind = instrument(e)
    if (!kind) return
    const frame = still ? 0 : Math.floor((now - e.at) / 190) % 2, smooth = g.imageSmoothingEnabled, size = 60 * v.size
    const skin = (Array.isArray(v.skin) && rules().body.tones[v.skin[0]]?.[1]) || '#f6c79c'
    const sheet = propArt.cached('sing:' + kind + frame + skin, 48, 48, (p) => {
      const { disc } = propArt
      if (kind === 'guitar') {
        for (let i = 0; i < 11; i++) { p(25 + i, 40 - Math.floor(i * 0.6), 2, 4, INK); p(25 + i, 41 - Math.floor(i * 0.6), 2, 2, '#8a4a24') }
        p(35, 32, 5, 5, INK); p(36, 33, 3, 3, '#c98a4a')
        disc(p, 19, 42, 5, 5, INK); disc(p, 25, 41, 4, 4, INK); disc(p, 19, 42, 4, 4, '#e08a3a'); disc(p, 25, 41, 3, 3, '#f0a552')
        disc(p, 22, 42, 2, 2, INK); p(17, 41, 1, 3, INK)
        // Strumming hand and the hand on the neck.
        p(21, 39 + frame * 3, 3, 3, INK); p(21, 39 + frame * 3, 2, 2, skin)
        p(31 + frame, 36, 3, 3, INK); p(31 + frame, 36, 2, 2, skin)
      } else if (kind === 'stand') {
        p(31, 35, 3, 12, INK); p(32, 35, 1, 12, '#b9c0cc'); p(28, 46, 9, 2, INK); p(29, 46, 7, 1, '#8a90a0')
        for (let i = 0; i < 4; i++) p(28 + i, 33 + Math.floor(i / 2), 2, 2, INK)
        disc(p, 27, 33, 2, 2, INK); p(26, 32, 3, 3, '#c9ced8'); p(26, 32, 1, 1, '#ffffff')
        p(30, 38 + frame, 3, 3, INK); p(30, 38 + frame, 2, 2, skin)
      } else {
        const y = 33 + frame
        p(28, y + 2, 3, 6, INK); p(29, y + 2, 1, 5, '#5b6274')
        disc(p, 28, y, 2, 2, INK); p(27, y - 1, 3, 3, '#c9ced8'); p(27, y - 1, 1, 1, '#ffffff')
        p(28, y + 4, 4, 3, INK); p(29, y + 4, 2, 2, skin)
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
    for (const [size, alpha] of [[1, 0.16], [0.8, 0.14], [0.55, 0.12]]) {
      const w = 40 * v.size * size, h = 14 * v.size * size
      g.fillStyle = 'rgba(' + color + ',' + (alpha * power).toFixed(3) + ')'
      for (let dy = -Math.floor(h / 2) * 2; dy < h; dy += 2) {
        const half = Math.round((Math.sqrt(Math.max(0, 1 - ((dy + 1) / h) ** 2)) * w) / 2) * 2
        if (half) g.fillRect(Math.round(v.x) - half, Math.round(v.ground) + dy, half * 2, 2)
      }
    }
  }
  // The beam itself, over the night: narrow at the lamp above the head, as wide as the patch at the feet.
  // It fades out above the head: the resident is lit by the night opening around them, never covered by light.
  function drawSpotBeam(g, e, v, now, still) {
    if (!spotlit(e)) return
    const [color, power] = spotOf(e, now, still), k = v.size, x = Math.round(v.x), foot = Math.round(v.ground), tall = Math.round((e.what === 'sing' ? 47 : 42) * k) * 2
    const sway = still || e.what === 'sing' ? 0 : Math.sin((now - e.at) / 700) * 16 * k
    const head = tall - (e.what === 'sing' ? 46 : 36) * k
    for (const [size, alpha] of [[1, 0.16], [0.55, 0.14]])
      for (let i = 0; i < tall; i += 2) {
        const p = i / tall, clear = Math.max(0.12, Math.min(1, (head - i) / (head * 0.6))), half = Math.round(((7 + (40 * k - 7) * p) * size) / 2) * 2, mid = x + Math.round((sway * (1 - p)) / 2) * 2
        g.fillStyle = 'rgba(' + color + ',' + (alpha * power * (v.night ? 1 : 1.5) * (1 - 0.4 * p) * clear).toFixed(3) + ')'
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
      g.globalAlpha = power * Math.sin(Math.PI * p) * (tall * p > head ? 0.35 : 0.9)
      g.fillStyle = '#fffbe0'
      g.fillRect(Math.round(x + sway * (1 - p) + Math.sin(i * 2.4 + p * 3) * wide * 0.8), Math.round(foot - tall + tall * p), 2, 2)
    }
    g.globalAlpha = 1
  }
  function drawEmote(g, e, v, now, still) {
    const age = now - e.at, left = lifeOf(e) - age, k = v.size
    if (age < 0 || left <= 0) return
    if (e.what === 'selfie') return drawFlash(g, e, v, now, still)
    const [, , icon, row] = emotes[e.what], frame = (ms) => (still ? 2 : Math.floor(age / ms) % 6), smooth = g.imageSmoothingEnabled
    g.imageSmoothingEnabled = false
    g.globalAlpha = Math.min(1, left / 400)
    if (e.what === 'zen') {
      zenSheet ||= scenery('assets/retro/zen.png')
      if (zenSheet?.naturalWidth) g.drawImage(zenSheet, frame(170) * 48, 0, 48, 48, Math.round(v.x - 27 * k), Math.round(v.y - 47 * k), Math.round(54 * k), Math.round(54 * k))
    } else if (e.what === 'wave' || e.what === 'clap') {
      // Short strokes around the hand that waves, or where the hands meet.
      const on = still || Math.floor(age / (e.what === 'wave' ? 190 : 170)) % 2
      const marks = e.what === 'wave' ? [[17, -33, 3, 1], [18, -29, 3, 1], [17, -25, 3, 1]] : [[-14, -18, 3, 1], [13, -18, 3, 1], [-13, -22, 2, 1], [13, -22, 2, 1]]
      g.fillStyle = '#fff2a8'
      if (on) for (const [dx, dy, w, h] of marks) g.fillRect(Math.round(v.x + dx * 1.25 * k), Math.round(v.y + dy * 1.25 * k), Math.ceil(w * 1.25 * k), Math.ceil(h * 1.25 * k))
    } else if (row === undefined) {
      emoteIcons ||= scenery('assets/retro/emote-icons.png')
      const hop = still ? 0 : Math.abs(Math.sin(age / 150)) * 5
      if (emoteIcons?.naturalWidth) g.drawImage(emoteIcons, icon * 24, 0, 24, 24, Math.round(v.x + 9 * k), Math.round(v.y - 48 * k - hop), Math.round(24 * k), Math.round(24 * k))
    } else {
      emoteSheet ||= scenery('assets/retro/emote-fx.png')
      // Tears start at the eyes, everything else rises beside the head.
      const [dx, dy] = e.what === 'cry' ? [-20, -38] : e.what === 'sleep' ? [-8, -66] : [2, -62]
      if (emoteSheet?.naturalWidth) g.drawImage(emoteSheet, frame(140) * 32, row * 32, 32, 32, Math.round(v.x + dx * k), Math.round(v.y + dy * k), Math.round(40 * k), Math.round(40 * k))
    }
    g.imageSmoothingEnabled = smooth
  }
  const slay = (effects, id, now) => effects.find((e) => e.kind === 'slay' && e.from === id && now >= e.at && now - e.at < kinds.slay.life)
  function draw(g, effects, at, now, still) {
    g.save()
    g.imageSmoothingEnabled = false
    for (const e of effects) {
      const age = now - e.at
      const from = at(e.from)
      if (e.kind === 'emote' || e.kind === 'slay') {
        if (from && e.kind === 'emote' && !from.moving && !hold(effects, e.from, now)) {
          drawSpotBeam(g, e, from, now, still)
          drawEmote(g, e, from, now, still)
        }
        if (from && e.kind === 'slay' && age >= 0 && age < kinds.slay.life) townSlay.front(g, from, from.suit, age, still)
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
            townBlows.miss(g, v, e.tx >= e.x ? 1 : -1, age, still)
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
        drawHit(g, e, at, age, now, still)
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
        drawHit(g, e, at, age, now, still)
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
  return { kinds, wings, spot, REACH, SCOOPS, EACH, SAFE, HITS, REST, actions: ['play', 'playAllow', 'playClean', 'snowman', 'emote'], emotes, dances, danceGear, drawGlove, drawPhone, drawPhoto, photo, emote, emotePose, slay, drawSpotFloor, drawStage, drawInstrument, instrument, BOX, hold, dance, tumble, drawUnder, struck, burnt, hexed, thunderOdds, thrown, ready, count, create, lift, draw, drawSnowman }
})()
if (typeof module !== 'undefined') module.exports = squarePlay
