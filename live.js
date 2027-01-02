const runTown = (() => {
  const server = typeof module !== 'undefined'
  const crypto = server
    ? require('crypto')
    : { randomUUID: () => globalThis.crypto.randomUUID(), randomInt: (n) => Math.floor(Math.random() * n) }
  const R = server ? require('./rules') : townRules
  const square = server
    ? require('./square')
    : { room, plaza, yardObjects, tasks, yardGames, spawnInSquare, wishingWell }
  const trivia = server ? require('./trivia') : []
  const landmarkSecrets = server ? require('./landmark-secrets') : { solved: () => false, answer: () => '', known: () => ({}) }
  const landmarkQuiz = server ? require('./landmark-quiz') : {}
  const decor = server ? require('./decor') : townDecor
  const weekly = server ? require('./ranking') : townRanking
  const seasons = server ? require('./seasons') : townSeasons
  const events = server ? require('./events') : townEvents
  const center = server ? require('./center') : townCenter
  const building = server ? require('./build') : townBuild
  const wonder = server ? require('./wonder') : townWonder
  const landmark = server ? require('./landmark') : townLandmark
  const commons = server ? require('./commons') : townCommons
  const sky = server ? require('./sky') : townSky
  const feast = server ? require('./party') : birthdayParty
  const council = server ? require('./meeting') : townMeeting
  const wardens = server ? require('./warden') : townWarden
  const playground = server ? require('./play') : squarePlay
  const friendly = server ? require('./friends') : townFriends
  const diaries = server ? require('./diary') : townDiary
  const DAY = 86400000,
    HOUR = 3600000
  const date = (n) => new Date(n * DAY).toISOString().slice(0, 10)
  const day = (t) => Math.floor((t + 7 * HOUR) / DAY)
  const rand = (n) => crypto.randomInt(n)
  const pick = (a) => a[rand(a.length)]
  const chance = (p) => rand(1000000) < p * 10000
  const clean = (v, n = 60) => (typeof v === 'string' ? v.trim().normalize('NFC').slice(0, n) : '')
  function check(ok, msg = 'Thao tác không hợp lệ.') {
    if (!ok) throw Error(typeof msg === 'function' ? msg() : msg)
  }
  function integer(v, min = 1, max = 1000000) {
    check(Number.isSafeInteger(v) && v >= min && v <= max, 'Kiểm tra lại số lượng hoặc giá.')
    return v
  }
  function pay(u, n, v) {
    integer(n, 0, Number.MAX_SAFE_INTEGER)
    check(u.coins >= n, 'Bạn chưa đủ tem.')
    u.coins -= n
    if (v) v.coins += n
  }
  function initialStats() {
    let left = 190
    const values = []
    for (let i = 4; i >= 0; i--) {
      const min = Math.max(10, left - i * 60),
        max = Math.min(60, left - i * 10)
      const v = min + rand(max - min + 1)
      values.splice(rand(values.length + 1), 0, v)
      left -= v
    }
    return values
  }
  function validate(spec, input) {
    return Object.fromEntries(
      Object.entries(spec).map(([k, [, v, min = 0, max = 100000]]) => [k, integer(input?.[k], min, max)]),
    )
  }
  function settings(input) {
    const cfg = validate(R.config, input)
    check(cfg.chiefMark1 < cfg.chiefMark2 && cfg.chiefMark2 < cfg.chiefMark3, 'Các mốc hài lòng phải tăng dần: Đạt, Tốt, Xuất sắc.')
    for (const prefix of ['spawnT', 'wildGrade']) {
      const total = Object.keys(cfg).filter(k => k.startsWith(prefix)).reduce((sum,k) => sum + cfg[k], 0)
      check(total === 100, 'Tổng tỉ lệ ' + (prefix === 'spawnT' ? 'tier' : 'phẩm thú hoang') + ' phải bằng 100%.')
    }
    check(cfg.petDefeatLoss > cfg.petWinLoss, 'Thua phải mất nhiều sức khỏe hơn thắng.')
    check(
      (cfg.miniThread + cfg.miniScissors) * (1 + cfg.mmRate / 10) <= 100,
      'Tỉ lệ mini game vượt 100% khi MM tối đa.',
    )
    for (const k of ['dig', 'search', 'fee', 'rare', 'high', 'cursed']) {
      const a = input[k]
      check(Array.isArray(a) && a.length === R.defaults[k].length)
      for (const v of a) {
        if (k === 'fee') integer(v, 0)
        else check(Number.isFinite(v) && v >= 0 && v <= 100, 'Tỉ lệ ngoài khoảng 0–100%.')
      }
      if (a.length === R.loot.length) {
        check(Math.abs(a.reduce((x, y) => x + y, 0) - 100) < 1e-7, 'Mỗi cột đào và bới phải đủ 100%.')
        check(
          a[0] >= (a.slice(5).reduce((x, y) => x + y, 0) * cfg.mmRate) / 10,
          'Chưa đủ tỉ lệ vỏ lon cho May mắn.',
        )
        if (k === 'search') check(!a[5] && !a[6], 'Bới rác chỉ tìm lại lễ vật hoặc mở hộp.')
      }
      cfg[k] = a.slice()
    }
    return cfg
  }
  return function live(state, save, gmKey) {
    const now = Date.now()
    const w = state || {
      users: [],
      posts: [],
      chat: [],
      quizzes: [
        {
          id: 1,
          author: 'Sóc',
          owner: 0,
          question: 'Cái gì càng lấy đi càng lớn? (Hai từ)',
          answer: 'cái hố',
          solved: [],
        },
      ],
      writing: [],
      cfg: settings(R.defaults),
      audit: [],
      seq: 0,
      lots: [],
      serial: {},
      sales: [],
      drops: [],
      sand: [],
      bin: [],
      weddings: [],
      date: day(now),
      drawDay: day(now + 7 * HOUR),
      tickets: [],
      results: [],
      carry: 0,
      fund: 0,
      donations: 0,
      tax: 0,
      chief: 0,
      policy: { ...R.basePolicy },
      dailyPool: 10,
      extra: 0,
      track: 0,
      start: now,
    }
    const { users, lots, sales } = w
    // The save file keeps plain things that are alike in one entry.
    for (const u of users) if (u.items) u.items = R.unpackItems(u.items)
    // Two clocks. Real time runs games, chores, auctions, parties and waiting times. Town time (gameTime)
    // runs the calendar: days, rent, lottery, elections, training and birthdays. The GM sets its speed.
    // A fast calendar stops while the server is off, so nobody loses months overnight.
    if (w.clock && w.clock.speed !== 1) w.clock.real = now
    const gameTime = (t = Date.now()) => sky.toGame(w.clock, t)
    function setClock() {
      const speed = 1440 / w.cfg.dayMinutes
      if (speed === (w.clock?.speed || 1)) return
      const real = Date.now()
      w.clock = { real, game: gameTime(real), speed }
    }
    for (const entry of [w, ...users, ...(w.election?.candidates || [])])
      entry.policy = { ...R.basePolicy, ...entry.policy }
    const person = (id) => (Number.isInteger(id) && users[id - 1]?.id === id ? users[id - 1] : undefined)
    const lot = (id) => lots.find((l) => l.id === id)
    const uid = () => ++w.seq
    // A GM keeps the role with the character: 'owner' runs the town, 'gm' only looks after people.
    // gmOff hides the GM pages for somebody who wants to play as a plain resident.
    const roles = { owner: 'Chủ phố', gm: 'GM phụ' }
    const isGM = (u) => !!u.role && !u.gmOff,
      isOwner = (u) => u.role === 'owner' && !u.gmOff,
      challenges = new Map()
    let wrongKeys = { count: 0, until: 0 }
    // Revisions belong to a single server process. Old clients receive a full snapshot after restart.
    const epoch = crypto.randomUUID()
    let revision = 0,
      motion = 0,
      chatVersion = 0,
      presence = ''
    const moved = new Map()
    // GM-controlled actors have no browser heartbeat. Never fake seen or online earnings.
    const connected = (u) => Date.now() - u.seen < 8000
    const online = (u) => !u.gone && !wardens.active(u.ban, Date.now()) && (u.test ? u.testOnline !== false : connected(u))
    function placeTest(u) {
      u.idleSince = Date.now()
      u.area = 9
      u.x = u.sx
      u.y = u.sy
      u.hidden = false
    }
    for (const u of users) if (u.test && online(u) && !connected(u)) placeTest(u)
    const persist = () => {
      revision++
      if (w.clock && w.clock.speed !== 1) {
        const real = Date.now()
        w.clock = { ...w.clock, real, game: gameTime(real) }
      }
      save(w)
    }
    const activity = (v) =>
      v.work > Date.now() ? '🌱' : yard.jobs.has(v.id) ? '⏳' : v.listening && v.area === 20 ? '🎵' : undefined
    const npc = (role) => R.npcName(w.npc, role)
    const npcIn = (role) => R.npcInline(w.npc, role)
    // Case, spaces, punctuation and invisible characters do not make a name different.
    const plainName = (text) => text.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '')
    // Original names stay reserved too, because the GM can return to them.
    const isNPC = (name) =>
      events.hosts.some((h) => plainName(h.name) === plainName(name)) ||
      Object.keys(R.npcs).some((role) =>
        [w.npc, null].some((names) =>
          [R.npcName(names, role), R.npcLabel(names, role)].some((v) => plainName(v) === plainName(name)),
        ),
      )
    const say = (name, msg, details = {}) => {
      chatVersion++
      // The server names the kind of every line, so nobody can dress up as the town.
      const role = details.sender ? undefined : Object.keys(R.npcs).find((k) => npc(k) === name)
      const kind = details.sender ? 'resident' : role ? 'npc' : name === 'Loa phường' ? 'loa' : 'town'
      w.chatSeq = (w.chatSeq || 0) + 1
      const m = { name, msg, kind, role, ...details, n: w.chatSeq }
      w.chat.push(m)
      // Each channel keeps its own latest lines, so town news never pushes a conversation out.
      const channel = R.chatChannel(m)
      const same = w.chat.filter((x) => R.chatChannel(x) === channel)
      if (same.length > R.chatKeep) w.chat.splice(w.chat.indexOf(same[0]), 1)
    }
    let diary
    const officesHeld = (u) => [u.id === w.chief && 'chief', isGM(u) && 'gm'].filter(Boolean)
    const officeOf = (u) => R.topOffice(officesHeld(u))
    // Announcements keep the office they were made in. Ordinary chat shows the current one from the roster.
    const speaker = (u) => ({ sender: u.id, as: officeOf(u) })
    function announce(author, msg, details) {
      w.airSeq = (w.airSeq || 0) + 1
      say(author, msg, { ...details, airId: w.airSeq })
    }
    function eventNotice(key, author, msg, details) {
      diary?.hear(key, msg)
      if (key && w.cfg[key]) announce(author, msg, details)
      else say(author, msg, details)
    }
    function broadcast(body, author = npc('police'), key, details) {
      w.posts.unshift({ body, author, time: gameTime() })
      // The board keeps the newest 60 notices of the town and 120 of the residents.
      const room = [60, 120]
      w.posts = w.posts.filter((p) => room[isNPC(p.author) ? 0 : 1]-- > 0)
      eventNotice(key, author, body, details)
    }
    const friendsOf = (u) => w.friends.filter((f) => f.ids.includes(u.id)).map((f) => person(f.ids.find((id) => id !== u.id)))
    // Pay left lying around for long does not count as being at work.
    const working = (v, t) => !!v.work && t - v.work <= friendly.NEAR
    // Friends at work right now or just done. Each one counts once a day.
    function workTogether(u, t) {
      if (u.duoWork?.date !== w.date) u.duoWork = { date: w.date, ids: [] }
      const mates = friendsOf(u)
        .filter((v) => !u.duoWork.ids.includes(v.id) && online(v) && (working(v, t) || t - (v.workedAt || 0) <= friendly.NEAR))
        .slice(0, Math.max(0, w.cfg.duoWorkMost - u.duoWork.ids.length))
      for (const v of mates) {
        u.duoWork.ids.push(v.id)
        u.coins += w.cfg.duoWork + landmark.bonus(w.landmarks, 'duo')
        friends.together([u.id, v.id], 'work')
      }
      return mates
    }
    // A shut door still opens for friends. It keeps the owner's number, so the next owner starts with an open one.
    const welcomes = (l, u) => !l.owner || l.shut !== l.owner || l.owner === u.id || w.friends.some((f) => f.ids.includes(u.id) && f.ids.includes(l.owner))
    function addLot(kind, name, rooms, price) {
      const l = {
        id: lots.length + 1,
        kind,
        name,
        owner: 0,
        rates: Array(rooms).fill(0),
        leases: [],
        sale: price,
        version: 0,
      }
      lots.push(l)
      return l
    }
    // Lots 1-6 are drawn on the map. Everything else can be withdrawn while nobody uses it.
    const busy = (l) =>
      l.id <= 6 || !!l.owner || l.leases.length > 0 || sales.some((e) => e.lot === l.id && e.bidder)
    const standing = (kind) => lots.filter((l) => l.kind === kind && !l.closed)
    function checkStock(cfg) {
      for (const [kind, [count, rooms]] of Object.entries(R.homeStock)) {
        const label = R.config[count][0]
        const least = standing(kind).filter(busy).length
        check(cfg[count] >= least, label + ' tối thiểu là ' + least + ' vì các căn này đang được sử dụng.')
        if (rooms)
          check(
            standing(kind).every((l) => l.leases.every((x) => x.room < cfg[rooms])),
            R.config[rooms][0] + ': có khách đang thuê phòng sẽ bị bỏ.',
          )
      }
    }
    function expand() {
      if (!lots.length) {
        for (const n of ['Đào', 'Mơ', 'Trúc', 'Thông'])
          addLot('house', 'Nhà ' + n, w.cfg.houseRooms, w.cfg.house)
        addLot('hotel', 'Khách sạn Sao', w.cfg.rooms, 0)
        const starter = addLot('public', 'Nhà trọ khu phố', 0, 0)
        starter.rates = [5]
      }
      const labels = { house: 'Nhà số ', villa: 'Biệt thự ', hotel: 'Khách sạn ' }
      for (const [kind, [count, rooms]] of Object.entries(R.homeStock)) {
        // Lot ids are positions in the list, so withdrawn homes are hidden instead of removed.
        const spare = standing(kind).filter((l) => !busy(l))
        for (let extra = standing(kind).length - w.cfg[count]; extra > 0 && spare.length; extra--) {
          const l = spare.pop()
          const listing = sales.findIndex((e) => e.id === l.listing)
          if (listing >= 0) sales.splice(listing, 1)
          delete l.listing
          l.closed = true
          l.sale = 0
          l.version++
        }
        for (const l of lots) {
          if (l.kind !== kind || !l.closed || standing(kind).length >= w.cfg[count]) continue
          delete l.closed
          l.version++
        }
        // New flats are numbered when somebody buys one.
        if (kind !== 'flat')
          while (standing(kind).length < w.cfg[count])
            addLot(kind, labels[kind] + (lots.filter((l) => l.kind === kind).length + 1), 0, 0)
        for (const l of standing(kind)) {
          if (rooms && l.rates.length !== w.cfg[rooms]) {
            l.rates = Array.from({ length: w.cfg[rooms] }, (_, i) => l.rates[i] || 0)
            l.version++
          }
          if (kind !== 'hotel' && !l.owner && l.sale !== w.cfg[kind]) {
            l.sale = w.cfg[kind]
            l.version++
          }
        }
      }
    }
    // Attendance gave far more keys than there were boxes. A number a GM chose stays.
    if (w.cfg && w.cfg.boxGame === undefined && w.cfg.keyDaily === 25) delete w.cfg.keyDaily
    // Day, dusk and night used to be three fixed lights.
    if (w.cfg?.lightMode) w.cfg.skyTime ??= [-1, 720, 1050, 0][w.cfg.lightMode]
    if (w.cfg) delete w.cfg.lightMode
    w.cfg = R.fitTables({ ...R.defaults, ...w.cfg })
    // Pay used to be a share of the budget.
    delete w.cfg.chiefRate
    // Age follows from the date of birth.
    delete w.cfg.age
    // Ten places for pets were too few. Raised once, the GM may lower it again.
    if (!w.petRoom) {
      w.petRoom = true
      w.cfg.petLimit = Math.max(w.cfg.petLimit || 0, R.defaults.petLimit)
    }
    // Things on the ground used to be drawn too small. Raised once.
    if (!w.bigDrops) {
      w.bigDrops = true
      w.cfg.itemFigure = Math.max(w.cfg.itemFigure || 0, R.defaults.itemFigure)
    }
    // Titles that got a new name keep their rank, their medals and whoever wears them.
    const renamed = (title) => R.renamedTitles[title] || title
    for (const u of users) {
      const awards = {}
      for (const [title, rank] of Object.entries(u.awards || {}))
        awards[renamed(title)] = Math.max(rank, awards[renamed(title)] || 0)
      u.awards = awards
      if (u.title) u.title = renamed(u.title)
    }
    ;(function engrave(x) {
      if (!x || typeof x !== 'object') return
      if (x.k === 'medal' && x.title) x.title = renamed(x.title)
      for (const value of Object.values(x)) engrave(value)
    })([w, users, lots, sales])
    // Looks grew: eyes in colour, then beards and marks on the face.
    for (const u of users) {
      if (u.body) u.body = R.readBody(u.body, u.hair) || R.body.plain[u.hair ? 1 : 0].slice()
      if (u.makeup) u.makeup = R.body.parts.map((_, i) => u.makeup[i] || [])
    }
    // Preserve the end time of sentences already running in older saves.
    for (const u of users) {
      const shift = u.rehab
      if (shift && shift.duration == null) {
        shift.duration = shift.end - shift.start
        shift.fine = w.cfg.rehabFine * (u.convictions || 1)
        shift.paid = 0
      }
    }
    function release(u) {
      delete u.rehab
      u.strikes = 0
    }
    function newBudget() {
      return { auctionFees:0, homes:0, otherFees:0, resold:0, gifts:0, opening:0, spent:0, entries:[] }
    }
    w.budget = { ...newBudget(), ...w.budget }
    w.outdoors ||= []
    if (!w.wideRooms) decor.widen(users)
    w.wideRooms = 1
    if (!(w.yardTiles >= 3)) decor.pave(w.outdoors, !w.yardTiles)
    decor.upgrade(w.outdoors, R.streetSpots, true)
    for (const u of users) decor.upgrade(u.items || [], R.roomSpots, false)
    // The square turned to the angle of the map: whoever and whatever stands where a stall is now steps aside.
    w.drops ||= []
    const turned = !w.isoSquare || w.yardTiles !== 3
    if (turned) {
      decor.resettle(w.outdoors)
      const aside = (o, x = 'x', y = 'y') => {
        if (!Number.isFinite(o[x]) || !Number.isFinite(o[y])) return
        const p = square.keepInSquare(o[x], o[y])
        o[x] = Math.round(p.x)
        o[y] = Math.round(p.y)
      }
      for (const u of users) {
        aside(u, 'sx', 'sy')
        if (u.area === 9) aside(u)
      }
      w.drops.forEach((d) => aside(d))
      w.isoSquare = 1
      // 1: the pieces of the square stand on its paving tiles. 2: wishing well, bins, sand and tree went down to the hedge. 3: four cells to a tile.
      w.yardTiles = 3
    }
    // The town's name, banner and their effects outlive every chief.
    w.town = { name: '2K', slogan: '', name_look: [], slogan_look: [], ...w.town }
    w.town.owned = { name: [], slogan: [], ...w.town.owned }
    // The four old works made way for the landmark. What was given to an unfinished level goes back.
    for (const work of Object.values(w.works || {})) for (const [id, n] of Object.entries(work.by || {})) { const u = users.find((v) => v.id === +id); if (u) u.coins += n }
    delete w.works
    w.contests ||= {}
    for (const e of sales) if (e.end) e.step ??= w.cfg.bidStep
    function logBudget(u,amount,what) {
      w.budget.entries.unshift({at:gameTime(),by:u.name,amount,what})
      w.budget.entries.length=Math.min(30,w.budget.entries.length)
    }
    function fee(u, amount, auction=false) {
      pay(u,amount)
      w.tax+=amount
      w.budget[auction?'auctionFees':'otherFees']+=amount
    }
    function spend(u,amount,what) {
      check(u.id===w.chief,'Chỉ khu phố trưởng đương nhiệm được chi ngân sách.')
      integer(amount,1,Number.MAX_SAFE_INTEGER)
      check(w.tax>=amount,'Ngân sách khu phố không đủ tem.')
      w.tax-=amount
      w.budget.spent+=amount
      logBudget(u,-amount,what)
    }
    const monthStart = (d) => d - +date(d).slice(8) + 1
    w.chiefFrom ??= monthStart(w.date)
    const satisfied = () => R.satisfaction(users, w.cfg)
    // Fixed pay for the level reached, shared out by days served and never more than the budget holds.
    function chiefPay(until) {
      const start = monthStart(until - 1),
        length = new Date(Date.UTC(+date(start).slice(0, 4), +date(start).slice(5, 7), 0)).getUTCDate()
      const served = Math.max(0, until - Math.max(start, w.chief ? w.chiefFrom : start))
      const pay = w.chief ? satisfied().pay : w.cfg.chiefPay1
      return Math.min(w.tax, Math.floor((pay * served) / length))
    }
    function openReserve() {
      if (!w.reserve) return
      w.tax += w.reserve
      w.budget.opening += w.reserve
      logBudget({ name: 'Ủy ban khu phố' }, w.reserve, 'Khoản dự phòng khi chưa có trưởng khu phố')
      w.reserve = 0
    }
    // The GM may name or remove a chief at any time. The one leaving is paid for the days served.
    function appoint(v, by) {
      check((v?.id || 0) !== w.chief, v ? v.name + ' đang là khu phố trưởng.' : 'Khu phố chưa có trưởng.')
      if (v) check(!v.test && status(v) !== 'shelter' && !v.rehab, 'Khu phố trưởng phải là cư dân có chỗ ở và không ở trại cải tạo.')
      const last = person(w.chief)
      if (last) {
        const pay = chiefPay(w.date)
        if (pay) {
          last.coins += pay
          w.tax -= pay
          w.budget.spent += pay
          logBudget(by, -pay, 'Lương ' + last.name + ' theo số ngày tại nhiệm')
        }
      }
      w.chief = v?.id || 0
      w.chiefFrom = w.date
      for (const u of users) u.reviews = []
      if (v) {
        w.policy = { ...v.policy }
        openReserve()
      }
      broadcast(
        v ? v.name + ' được chỉ định làm khu phố trưởng.' : last.name + ' thôi giữ chức khu phố trưởng. Ủy ban tạm quản khu phố.',
        npc('police'),
        'airElection',
      )
      return v ? 'Đã chỉ định ' + v.name + '.' : 'Đã miễn nhiệm ' + last.name + '.'
    }
    // Selling town property pays the budget, never the chief's own pocket.
    function resell(u, price, offer, what) {
      check(offer === price, 'Giá thu mua đã thay đổi. Hãy xem lại báo giá.')
      w.tax += offer
      w.budget.resold += offer
      logBudget(u, offer, 'Bán ' + what)
      return 'Đã bán ' + what + ' · +' + offer.toLocaleString('vi-VN') + ' tem vào ngân sách.'
    }
    function sloganText(value) {
      check(typeof value === 'string' && value.trim().length <= R.sloganMax, 'Biểu ngữ tối đa ' + R.sloganMax + ' ký tự.')
      return clean(value.replace(/\s+/g, ' '), R.sloganMax)
    }
    function hang(text, by) {
      w.town.slogan = text
      if (text) say('Khu phố', by + ' vừa treo biểu ngữ: “' + text + '”')
    }
    function townSign(u, b) {
      check(u.id === w.chief, 'Chỉ khu phố trưởng đương nhiệm được chỉnh biển hiệu.')
      if (b.a === 'townSlogan') {
        const text = sloganText(b.text)
        check(text !== w.town.slogan, 'Biểu ngữ này đang được treo.')
        hang(text, u.name)
        return text ? 'Đã treo biểu ngữ.' : 'Đã gỡ biểu ngữ.'
      }
      check(b.a === 'townFlairSet' || atStation(u, R.contractor), 'Hãy tới gặp ' + npcIn('contractor') + '.')
      if (b.a === 'townSell') {
        const index = w.outdoors.findIndex((o) => o.id === b.id)
        check(index >= 0, 'Món đồ không còn trong kho khu phố.')
        const o = w.outdoors[index]
        check(o.placed == null, 'Hãy cất vật tư trước.')
        const [title, price] = R.supplies[o.k]
        // price is for one piece. Several of the same kind can go at once, those standing on the square stay.
        const n = integer(b.count ?? 1, 1, 500), offer = R.townResale(price, w.cfg)
        const gone = [o, ...w.outdoors.filter((v) => v !== o && v.k === o.k && v.placed == null)].slice(0, n)
        check(gone.length === n, 'Kho không đủ món này.')
        check(b.price === offer, 'Giá thu mua đã thay đổi. Hãy xem lại báo giá.')
        const message = resell(u, offer * n, offer * n, (n > 1 ? n + ' ' : '') + title)
        w.outdoors = w.outdoors.filter((v) => !gone.includes(v))
        return message
      }
      check(Object.hasOwn(R.townTargets, b.target ?? '') && Object.hasOwn(R.flair, b.key ?? ''))
      const owned = w.town.owned[b.target],
        look = b.target + '_look',
        price = R.flairPrice(b.key, null, w.cfg)
      const what = R.flair[b.key][0] + ' cho ' + R.townTargets[b.target].toLowerCase()
      if (b.a === 'townFlairBuy') {
        check(!owned.includes(b.key), 'Khu phố đã có hiệu ứng này.')
        check(price === b.price, 'Giá vừa thay đổi.')
        spend(u, price, 'Hiệu ứng · ' + what)
        owned.push(b.key)
        w.town[look] = R.flairWith(w.town[look], b.key, true)
        return 'Đã mua ' + what + '.'
      }
      check(owned.includes(b.key), 'Khu phố chưa có hiệu ứng này.')
      if (b.a === 'townFlairSell') {
        check(!w.town[look].includes(b.key), 'Hãy tắt hiệu ứng trước khi bán.')
        const message = resell(u, b.price, R.townResale(price, w.cfg), what)
        owned.splice(owned.indexOf(b.key), 1)
        return message
      }
      check(typeof b.on === 'boolean')
      w.town[look] = R.flairWith(w.town[look], b.key, b.on)
      return (b.on ? 'Đang dùng ' : 'Đã tắt ') + what + '.'
    }
    function program(u,b) {
      const amount=integer(b.amount)
      if (b.a==='townGift') {
        const recipients=users.filter(x=>!x.test&&!x.gone)
        check(b.count===recipients.length,'Dân số vừa thay đổi. Hãy mở lại ngân sách.')
        const cake=b.gift==='cake'
        if(cake)check(amount===R.goods.cake[2])
        const message='Tặng '+(cake?'1 bánh quy':amount+' tem')+' cho mỗi cư dân ('+recipients.length+' người)'
        spend(u,amount*recipients.length,message)
        for (const x of recipients) {if(cake)awardItem(x,item('cake'));else x.coins+=amount}
        broadcast(message,u.name,'airBudget',{...speaker(u),kind:'town'})
      } else {
        check(typeof b.game==='string' && Object.hasOwn(R.games,b.game))
        check(!w.contests[b.game],'Trò chơi này vẫn còn giải thưởng.')
        const count=integer(b.count,1,1000)
        const message=R.games[b.game]+' · '+count+' giải, mỗi giải '+amount+' tem'
        spend(u,amount*count,message)
        w.contests[b.game]={amount,left:count}
        broadcast(message,u.name,'airBudget',{...speaker(u),kind:'town'})
      }
      return 'Đã chi ngân sách khu phố.'
    }
    function prize(u,game) {
      const pool=w.contests[game]
      if (!pool) return ''
      u.coins+=pool.amount
      race.add('luck',u)
      if (--pool.left===0) delete w.contests[game]
      return ' Thưởng khu phố +'+pool.amount+' tem.'
    }
    function furnish(u,b) {
      if (b.a==='supplyBuy') {
        check(typeof b.key==='string'&&Object.hasOwn(R.supplies,b.key))
        const [title,price,publicItem]=R.supplies[b.key]
        check(atStation(u,publicItem?R.contractor:R.supplier),'Hãy tới gặp '+npcIn(publicItem?'contractor':'supplier')+'.')
        check(price===b.price,'Kiểm tra lại giá vật tư.')
        const count=integer(b.count??1,1,100)
        if(publicItem) {
          spend(u,price*count,'Ngoại thất · '+times(count)+title)
          for(let i=0;i<count;i++) w.outdoors.push({id:uid(),k:b.key})
        } else {
          spaceFor(u,{k:b.key},count)
          pay(u,price*count)
          for(let i=0;i<count;i++) u.items.push(item(b.key))
        }
        return 'Đã mua '+times(count)+title+'.'
      }
      if (b.a==='finishBuy') {
        const finish=Object.hasOwn(decor.finishes,b.key||'')&&decor.finishes[b.key]
        check(finish&&finish[1]&&b.price===finish[1],'Kiểm tra lại giá.')
        check(!u.finishes?.includes(b.key),'Bạn đã có mẫu này.')
        // Nothing to carry home, so it can be ordered from the decorating window as well.
        pay(u,finish[1])
        u.finishes=[...(u.finishes||[]),b.key]
        return 'Đã mua '+finish[0]+'. Dùng được ngay trong Trang trí nhà.'
      }
      return arrange(u,b)
    }
    // The whole layout comes at once: [id, column, row, turns]. What is not on the list goes back to the bag.
    // Certificates and cups are not in the bag. Their ids are w12 on the wall and s12 on the floor.
    function arrange(u,b) {
      const shared=b.outside===true
      if(shared) check(w.chief===u.id,'Chỉ khu phố trưởng được trang trí sân.')
      const place=shared?null:owner(u)
      check(shared||place&&place.id===b.lot,'Cần sở hữu căn hộ, nhà riêng hoặc biệt thự.')
      const pool=shared?w.outdoors:u.items
      const most=shared?decor.yard.limit.yard:decor.room.limit[place.kind]
      // Moving to a smaller home leaves more pieces out than it allows. Those may stay, only nothing is added.
      const shown=pool.filter(o=>o.placed).length+(shared?0:(u.honours||[]).reduce((n,h)=>n+!!h.wall+!!h.shelf,0))
      check(Array.isArray(b.items)&&b.items.length<=Math.max(most,shown),'Chỗ này bày được tối đa '+most+' món.')
      const seen=new Set(),list=[]
      for(const row of b.items) {
        check(Array.isArray(row)&&row.length===4&&!seen.has(row[0]))
        const [id,x,y,turn]=row
        seen.add(id)
        integer(x,0,decor.yard.cols);integer(y,0,decor.yard.rows);integer(turn,0,3)
        const honour=!shared&&typeof id==='string'&&/^[ws]\d+$/.test(id)&&u.honours?.find(h=>h.id===+id.slice(1))
        const obj=honour||pool.find(o=>o.id===id)
        const k=honour?(id[0]==='w'?'diploma':'cup')+(honour.place+1):obj?.k
        check(obj&&decor.belongs(k,shared),'Món đồ không còn trong túi.')
        const o={k,placed:[x,y,turn],obj,field:honour?(id[0]==='w'?'wall':'shelf'):'placed'}
        check(decor.fits(o,list,shared),'Món đồ bị vướng chỗ khác.')
        list.push(o)
      }
      if(!shared) {
        const look={}
        for(const [side,rows] of [['wall',decor.paper],['floor',decor.tiles]]) {
          const n=integer(b[side]??u.room?.[side]??0,0,rows.length-1)
          check(!rows[n][1]||u.finishes?.includes(side+n),'Bạn chưa mua mẫu này.')
          look[side]=n
        }
        u.room=look
        for(const h of u.honours||[]) {delete h.wall;delete h.shelf}
      }
      for(const o of pool) delete o.placed
      for(const {obj,field,placed} of list) obj[field]=placed
      race.touch()
      return ''
    }
    // Everything on show in a home, certificates and cups included.
    const furniture=(u)=>[
      ...u.items.filter(o=>o.placed).map(({k,placed})=>({k,placed})),
      ...(u.honours||[]).flatMap(h=>[h.wall&&{k:'diploma'+(h.place+1),placed:h.wall},h.shelf&&{k:'cup'+(h.place+1),placed:h.shelf}]).filter(Boolean),
    ]
    const charm=(u)=>owner(u)?decor.beauty(furniture(u),u.room).total:0
    const wealth=(u)=>u.coins+(owner(u)?R.homeQuote(owner(u).kind,w.cfg)?.base||0:0)+u.items.reduce((sum,o)=>sum+(R.depotQuote(o,w.cfg)?.offer||0),0)
    // Freeze election weights for the current month, even after a GM edit.
    const weights = () =>
      Object.fromEntries(
        ['workMax', 'workWeight', 'practiceMax', 'luckMax', 'votePercent'].map((k) => [k, w.cfg[k]]),
      )
    w.weights ||= weights()
    w.history ||= []
    w.prices ||= {}
    w.depot ||= []
    w.zoo ||= []
    w.park ||= { end: 0, animals: [] }
    w.petRolls ||= {}
    w.party ||= null
    w.album ||= []
    // Saves from before the limits may hold more homes or tenants than the current numbers allow.
    for (const [kind, [count, rooms]] of Object.entries(R.homeStock)) {
      w.cfg[count] = Math.max(w.cfg[count], standing(kind).filter(busy).length)
      if (rooms)
        for (const l of standing(kind)) for (const x of l.leases) w.cfg[rooms] = Math.max(w.cfg[rooms], x.room + 1)
    }
    expand()
    const owner = (u) => lots.find((l) => l.kind !== 'hotel' && l.owner === u.id)
    const staying = (u) => lots.find((l) => l.leases.some((t) => t.id === u.id))
    const home = (u) => owner(u) || staying(u)
    const status = (u) => (home(u) ? 'resident' : u.social ? 'social' : 'shelter')
    const name = (l) =>
      l.title ||
      (l.owner && l.kind !== 'hotel'
        ? { house: 'Nhà ', villa: 'Biệt thự ', flat: 'Căn hộ ' }[l.kind] + person(l.owner).name
        : l.name)
    const leading = (u) => sales.some((e) => e.lot && !e.hotel && e.bidder === u.id)
    function assign(l, u) {
      for (const x of lots) x.leases = x.leases.filter((t) => t.id !== u.id)
      if(l.owner) {
        for (const o of person(l.owner).items) delete o.placed
        for (const h of person(l.owner).honours || []) { delete h.wall; delete h.shelf }
      }
      if (l.kind === 'house') award(u, 29, 1, l.id)
      if (l.kind === 'villa') eventNotice('airVilla', 'Nhà đất', u.name + ' vừa mua ' + l.name + '!')
      delete l.title
      u.social = false
      l.owner = u.id
      l.sale = 0
      l.rates.fill(0)
      l.version++
    }
    // Tenants who asked for it stay on day by day. Never at a higher rate than they last paid,
    // and not while they have been away for days, so nobody comes back to an empty purse.
    function renew(l, limit, t) {
      for (const x of l.leases) {
        const u = person(x.id)
        const rate = l.rates[x.room]
        while (
          x.until <= limit && u?.autoRent && rate > 0 && rate * x.days <= x.total && u.coins >= rate &&
          t - u.seen < 3 * DAY && (!l.end || x.until + DAY <= l.end)
        ) {
          pay(u, rate, person(l.owner))
          x.until += DAY
          x.total += rate
          x.days++
        }
      }
    }
    // The office takes a home back. Paid leases run to their end, as with any other sale.
    function handBack(u, l, quote) {
      const title = name(l)
      l.owner = 0
      delete l.title
      l.sale = quote.base
      l.rates.fill(0)
      l.version++
      delete l.purchased
      w.tax += quote.margin
      w.budget.homes += quote.margin
      logBudget(u, quote.margin, 'Chênh lệch thu mua ' + title)
      return title
    }
    function canBuy(u) {
      const mine = owner(u)
      check(!mine, () => 'Bạn đang sở hữu ' + name(mine) + '. Hãy bán xong nhà này trước.')
      check(!leading(u), 'Bạn đang dẫn giá một nhà ở phiên đấu giá. Hãy chờ phiên kết thúc.')
    }
    // Everything that helps with prices and chances: the pet at the side and the open lines of what is worn. The same one counts once.
    function companion(u) {
      const on = u.items.filter((o) => o.worn && !o.broken)
      return { buffs: [...new Set([...(on.find((o) => o.pet)?.pet.buffs || []), ...on.flatMap((o) => (o.lines || []).flatMap((l) => l.buff || []))])] }
    }
    // Hides a few lines in a thing to wear. They stay in the town's own notes until the seal is broken.
    function sealUp(o) {
      if (!R.sealable(o) || o.seal || o.lines || !chance(w.cfg.sealChance)) return o
      const pool = [...R.sealBuffs.map((buff) => ({ buff })), ...R.stats.flatMap((_, stat) => [{ stat }, { stat }])], lines = []
      while (lines.length < R.sealLines(o.grade)) {
        const l = pick(pool)
        if (lines.some((x) => x.buff === l.buff && x.stat === l.stat)) continue
        lines.push(l.buff ? { buff: l.buff } : { stat: l.stat, n: 2 + (o.grade || 0) + rand(3) })
      }
      o.seal = lines.length
      w.secrets[o.id] = { lines }
      return o
    }
    // Boxes and keys have a metal instead of a grade.
    const rainItem = (k, grade) => (R.boxes.includes(k) || R.festBoxes[k] || R.keyKinds.includes(k) ? item(k) : sealUp(item(k, grade ?? rand(6))))
    // A box takes the notes about its prize along.
    function forget(o) {
      const inside = w.secrets[o.id]
      if (inside?.id) delete w.secrets[inside.id]
      delete w.secrets[o.id]
    }
    function wonKey(u, rate) {
      if (!chance(rate)) return ''
      let n = rand(100)
      const k = R.keyKinds[R.keyRates.findIndex((v) => (n -= v) < 0)]
      awardItem(u, item(k))
      return ' · Nhận ' + R.goods[k][0].toLowerCase()
    }
    // A locked box for a game won, the better the rarer.
    function wonChest(u, rate) {
      if (!chance(rate)) return ''
      const n = rand(100), k = n < 60 ? 'bronze' : n < 90 ? 'silver' : 'gold'
      awardItem(u, item(k))
      return ' · Nhận ' + R.goods[k][0].toLowerCase()
    }
    // The first attendance of a holiday always brings its box, the later days sometimes.
    function festDay(u, days, today) {
      if (!days.length) return ''
      const had = (u.festDays ||= {}), fresh = days.filter((k) => !(today - had[k] < 60))
      const day = pick(fresh.length ? fresh : days)
      if (!fresh.length && !chance(w.cfg.festDaily)) return ''
      had[day] = today
      return wonBox(u, day)
    }
    function wonBox(u, day) {
      const k = Object.keys(R.festBoxes).find((key) => R.festBoxes[key] === day)
      if (!k) return ''
      awardItem(u, item(k))
      return ' · Nhận ' + R.goods[k][0]
    }
    function festPrize(day) {
      if (chance(w.cfg.festSuit)) return item(R.festSuits[day] + pick(['Hat', 'Top', 'Legs', 'Shoes', 'Back', 'Hand']))
      const roll = rand(100), grade = [0, 1, 2, 3, 4, 5][[30, 30, 20, 13, 6, 1].findIndex((v, i, all) => roll < all.slice(0, i + 1).reduce((x, y) => x + y, 0))]
      if (chance(w.cfg.festPet)) return item(pick(Object.keys(R.festive).filter((k) => R.festive[k][3] === day)), grade)
      const k = pick(R.festTreats[day])
      return sealUp(item(k, R.goods[k][4] ? grade : 0))
    }
    const buff = (u, key) => R.effect(companion(u), key, w.cfg)
    function petRecord(o) {
      if (!o || !R.pets.includes(o.k)) return
      const p = (o.pet ??= { name: '', level: 1, xp: 0, hp: 100, stats: [12, 12, 12], wins: 0, losses: 0 })
      const count = R.buffCount(o.grade, o.k)
      if (count && !p.buffs) {
        const pool = Object.keys(R.buffs)
        p.buffs = []
        if (['fox', 'dinoLeaf'].includes(o.k)) p.buffs.push(pool.splice(pool.indexOf('tamer'), 1)[0])
        while (p.buffs.length < count) p.buffs.push(pool.splice(rand(pool.length), 1)[0])
      }
      if (p.bonuses) return p
      const grade = o.grade ?? 0
      const primary = R.goods[o.k][5]
      // Keep the last 12 combinations distinct within a species and grade, even across restarts.
      const recent = (w.petRolls[o.k + '-' + grade] ??= [])
      const options = []
      for (let i = 0; i < 36; i++) {
        if (i % 3 === recent.at(-1)?.roll % 3 || recent.some((x) => x.roll === i)) continue
        options.push(i)
      }
      const roll = pick(options)
      const secondary = (primary + 1 + (Math.floor(roll / 3) % 4)) % 5
      p.bonuses = R.stats.map(() => 0)
      p.bonuses[primary] = 1 + grade + (roll % 3)
      p.bonuses[secondary] = 1 + Math.floor(roll / 12)
      // Add to existing stats so migration preserves training and level gains.
      const first = rand(729)
      for (let j = 0; j < 729; j++) {
        const code = (first + j) % 729
        const stats = p.stats.map((v, i) => Math.min(100, v + (R.tierOf(o.k) - 1) * 9 + grade * 2 + (Math.floor(code / 9 ** i) % 9)))
        if (j < 728 && recent.some((x) => x.stats === stats.join(','))) continue
        p.stats = stats
        recent.push({ roll, stats: stats.join(',') })
        if (recent.length > 12) recent.shift()
        break
      }
      return p
    }
    function weighted(keys) {
      let roll = rand(100)
      return keys.findIndex(key => (roll -= w.cfg[key]) < 0)
    }
    // One of the pets of the holidays going on, or nothing. The animal of the year turns up more often.
    function festivePet(t, tier) {
      const days = events.petDays(gameTime(t), w.show), keys = Object.keys(R.festive)
      const list = keys.filter((k) => days.includes(R.festive[k][3]) && (!tier || R.tierOf(k) === tier))
      const year = keys.filter((k) => R.festive[k][3] === 'tet')[events.zodiac(gameTime(t))]
      if (list.includes(year)) list.push(year, year, year)
      return list.length ? pick(list) : undefined
    }
    function refreshPark(t) {
      w.park = {
        end: t + w.cfg.parkSeconds * 1000,
        animals: R.parkSpots.map((_, spot) => {
          const tier = weighted(['spawnT1','spawnT2','spawnT3','spawnT4']) + 1
          const k = (chance(w.cfg.festivePark) && festivePet(t, tier)) || pick(Object.keys(R.wildlife).filter(key => R.tierOf(key) === tier))
          const grade = weighted(R.grades.map((_,i) => 'wildGrade' + i))
          return { id: uid(), spot, k, grade }
        }),
      }
    }
    function capture(u, b, t) {
      const animal = w.park.animals.find(a => a.id === b.id)
      check(animal && w.park.end > t, 'Bé đã rời đi. Hãy tìm bé khác.')
      const [x,y] = R.parkSpots[animal.spot]
      check(u.area === 19 && Math.hypot(u.x-x,u.y-y) <= 36, 'Hãy đến gần bé trong công viên.')
      const index = u.items.findIndex(o => o.k === 'lasso' && !o.broken)
      check(index >= 0, 'Bạn cần mua dây thừng ở tạp hóa.')
      space(u, animal)
      const odds = R.catchOdds(animal.k, companion(u), w.cfg, attributes(u)[4], landmark.bonus(w.landmarks, 'tamer'))
      check(b.odds === odds, 'Tỉ lệ đã thay đổi, hãy chọn lại bé.')
      u.items.splice(index, 1)
      if (!chance(odds)) return 'Bé né được vòng dây! Đã dùng 1 dây thừng.'
      const o = item(animal.k, animal.grade)
      u.items.push(o)
      w.park.animals.splice(w.park.animals.indexOf(animal), 1)
      earn(u, 'Về đội của mình nhé')
      return 'Đã thu phục ' + R.goods[o.k][0] + ' · T' + R.tierOf(o.k) + ' · ' + R.grades[o.grade] + '!'
    }
    function visitZoo(u, b, t) {
      check(atStation(u, R.zoo), 'Hãy tới NPC Sở thú.')
      if (b.a === 'zooBoard') {
        const minutes = integer(b.minutes, 1, w.cfg.zooMinutes)
        const cost = R.zooPrice(minutes, w.cfg)
        check(b.price === cost, 'Phí ký gửi đã thay đổi.')
        check(w.zoo.filter(e => e.owner === u.id).length < w.cfg.zooLimit, 'Đã đạt giới hạn ký gửi.')
        const o = u.items.find(item => item.id === b.id)
        check(o?.pet && !o.worn && !o.broken, 'Hãy chọn thú cưng đang nghỉ trong túi.')
        fee(u, cost)
        u.items.splice(u.items.indexOf(o), 1)
        w.zoo.push({ id: uid(), owner: u.id, o, end: t + minutes * 60000, tips: 0 })
        return 'Đã ký gửi. Bé sẽ tự về túi khi hết hạn.'
      }
      const amount = integer(b.amount)
      if (b.id === 'zoo') {
        pay(u, amount)
        w.tax += amount
        w.budget.gifts += amount
        logBudget(u, amount, 'Ủng hộ sở thú')
        return 'Đã góp ' + amount + ' tem vào ngân sách khu phố.'
      }
      const entry = w.zoo.find(e => e.id === b.id)
      check(entry && entry.owner !== u.id, 'Chỉ có thể tặng thú đang ký gửi của người khác.')
      const owner = person(entry.owner)
      pay(u, amount, owner)
      entry.tips += amount
      return 'Đã chuyển ' + amount + ' tem cho ' + owner.name + '.'
    }
    function care(u, b, t) {
      const o = u.items.find((i) => i.id === b.id)
      check(o && o.worn && R.pets.includes(o.k) && !o.broken, 'Hãy dẫn thú cưng theo trước.')
      const p = petRecord(o),
        cfg = w.cfg
      if (b.a === 'petName') {
        const name = clean(b.name, 40)
        check(
          name && Array.from(name).length <= 16 && !/[\x00-\x1f]/.test(name),
          'Đặt tên từ 1 đến 16 ký tự.',
        )
        p.name = name
        return 'Tên mới của bé là ' + name + '.'
      }
      if (b.a === 'petHeal') {
        const { x, y } = R.vet
        check(
          u.area === 9 &&
            Math.min(Math.hypot(u.x - x, u.y - y), Math.hypot(u.x - x + 45, u.y - y - 8)) <= 45,
          'Hãy đến gặp bác sĩ thú y.',
        )
        check(p.hp < 100, 'Bé đang khỏe mạnh.')
        const cost = landmark.off(cfg.vetFee, w.landmarks, 'vet')
        check(b.fee === cost, 'Phí khám đã thay đổi.')
        fee(u, cost)
        p.hp = 100
        return 'Bé đã khỏe lại và có thể thi đấu.'
      }
      check(p.hp > cfg.petWeak, 'Bé đang yếu. Hãy đến bác sĩ thú y.')
      let xp, message
      if (b.a === 'petFeed') {
        const i = u.items.findIndex((v) => v.id === b.food)
        const meal = R.petFood[u.items[i]?.k]
        check(meal, 'Hãy chọn thức ăn cho thú cưng trong túi.')
        u.items.splice(i, 1)
        const gain = Math.min(100 - p.hp, meal.hp)
        p.hp += gain
        message = 'Đã cho ăn · +' + gain + ' sức khỏe'
        xp = meal.xp
      } else {
        const stat = integer(b.stat, 0, 2)
        check(!p.last || t >= p.last.at + 3000, 'Chờ hết lượt đua nhé.')
        const won = chance(R.petOdds(p, stat))
        const cost = R.raceCost(p, won, cfg)
        p.hp = Math.max(0, p.hp - cost)
        p[won ? 'wins' : 'losses']++
        if (won) earn(u, 'Nhanh như chó chạy ngoài đồng')
        p.last = { won, at: t, stat, cost }
        message = (won ? 'Thắng' : 'Thua') + ' · −' + cost + ' sức khỏe'
        xp = won ? 12 : 5
      }
      xp = Math.round(xp * R.petPace(attributes(u)[2]) * (1 + landmark.bonus(w.landmarks, 'petxp') / 100))
      p.xp += xp
      message += ' · +' + xp + ' KN'
      if (p.xp >= R.petXP(p.level)) {
        p.xp -= R.petXP(p.level)
        p.level++
        p.stats = p.stats.map((v) => Math.min(100, v + 1))
        message += ' · Lên cấp ' + p.level + '!'
      }
      if (p.hp <= cfg.petWeak) message += ' · Bé đã yếu, cần khám thú y.'
      return message
    }
    function item(k, grade = 0) {
      check(typeof k === 'string' && Object.hasOwn(R.goods, k))
      if (R.relics.includes(k)) grade = 5
      const obj = { id: uid(), k, grade }
      petRecord(obj)
      const i = R.boxes.indexOf(k)
      if (i >= 0) {
        if (i >= 3 && chance(w.cfg.relicGold * [1, 3, 8][i - 3])) {
          w.secrets[obj.id] = item(pick(R.relics))
          return obj
        }
        const rare = chance(w.cfg.rare[i])
        const key = rare
          ? chance(w.cfg.cutRate)
            ? 'scissors'
            : i > 3 ? (chance(20) ? ['eggCloud', 'eggDragon'][i - 4] : pick(['gem', 'watch', 'chain', 'crown', 'angelWings', 'devilWings', 'fairyWings', 'heroCape', 'guitar']))
            : pick(['gem', 'watch', 'chain', 'thread'])
          : pick(['cake', 'hat', 'pearl', 'shoes', 'shirt'])
        const roll = rand(100)
        const prize = item(
          key,
          !R.goods[key][4]
            ? 0
            : chance(w.cfg.high[i])
              ? roll < [75, 75, 75, 75, 60, 40][i]
                ? 3
                : roll < [95, 95, 95, 95, 90, 80][i]
                  ? 4
                  : 5
              : i > 3
                ? 2
              : roll < 60
                ? 0
                : roll < 90
                  ? 1
                  : 2,
        )
        if (R.goods[key][4] && chance(w.cfg.cursed[i])) prize.curse = w.cfg.curse
        w.secrets[obj.id] = sealUp(prize)
      }
      if (R.festBoxes[k]) w.secrets[obj.id] = festPrize(R.festBoxes[k])
      return obj
    }
    w.secrets ||= {}
    const label = (o) => o.title || R.goods[o.k][0]
    function medal(u, title, rank = 1) {
      if ((u.awards[title] || 0) >= rank) return
      u.awards[title] = rank
      awardItem(u, {
        ...item('medal', rank - 1),
        title,
        rank,
        signed: u.name,
        original: u.id,
        issued: date(w.date),
      })
      const detail = R.ladders[title] ? ' · ' + R.ladders[title][rank] : ''
      eventNotice(
        'airAchievement',
        'Loa phường',
        '🏅 ' +
          u.name +
          ' vừa đạt thành tựu “' +
          title +
          '” hạng ' +
          R.rankName(title, rank) +
          detail +
          '!',
      )
    }
    const badges = server ? require('./achievements') : { milestones, mysteries }
    const duoBadge = badges.milestones.findIndex(([title]) => title === friendly.title)
    const donationBadge = badges.milestones.findIndex(([title]) => title === 'Đập heo vì xóm')
    const relicBadge = badges.milestones.findIndex(([title]) => title === R.relicSetTitle)
    const convictionBadge = badges.milestones.findIndex(([title]) => title === R.recordTitle)
    const hitBadge = badges.milestones.findIndex(([title]) => title === R.hitTitle)
    function award(u, index, amount = 1, unique) {
      const [title, , steps] = badges.milestones[index]
      u.progression ||= {}
      u.collections ||= {}
      if (unique !== undefined) {
        const list = (u.collections[index] ||= [])
        if (list.includes(unique)) return
        list.push(unique)
      }
      const total = (u.progression[index] = (u.progression[index] || 0) + amount)
      const rank = steps.filter((n) => total >= n).length
      if (rank) medal(u, title, rank)
    }
    // The same by name, for titles tied to one action.
    const badgeOf = new Map(badges.milestones.map(([title], i) => [title, i]))
    function earn(u, title, amount = 1, unique) {
      award(u, badgeOf.get(title), amount, unique)
    }
    // Somebody was hit by a neighbour. Hitting back within a minute is a secret title.
    function struck(u, v, t) {
      award(v, hitBadge)
      if (u.struck?.by === v.id && t - u.struck.at <= 60000) {
        delete u.struck
        hidden(u, 22)
      }
      v.struck = { by: u.id, at: t }
    }
    function best(u, index, total) {
      award(u, index, Math.max(0, total - (u.progression?.[index] || 0)))
    }
    function hidden(u, n) {
      const records = (u.mysteryDays ||= {})
      const days = (records[n] ||= [])
      if (days.includes(w.date)) return
      days.push(w.date)
      medal(
        u,
        badges.mysteries[n - 1],
        n === 3 ? Math.min(5, u.streak - 2) : [1, 2, 3, 5, 10].filter((x) => days.length >= x).length,
      )
    }
    function match(u, t, goal, edge) {
      const game = (w.game ||= { end: t + 90000, players: [], score: [0, 0] })
      let entry = game.players.find((x) => x.id === u.id)
      if (!entry) {
        entry = { id: u.id, team: game.players.length % 2, goals: 0 }
        game.players.push(entry)
        if (game.players.length > 1) {
          const first = person(game.players[0].id)
          if (!u.firstGame) {
            award(first, 20, 1, u.id)
            u.firstGame = true
          }
        }
      }
      if (goal) {
        game.score[entry.team]++
        entry.goals++
        if (edge) hidden(u, 10)
        if (game.score[0] === game.score[1] && game.end - t <= 10000) hidden(u, 11)
      }
      return (entry.team ? 'Vàng' : 'Xanh') + ' · ' + game.score.join(' – ')
    }
    function requestSong(u, b, t) {
      const song = integer(b.track, 0, R.songs.length - 1)
      const to = person(b.to)
      if (to) check(to.share && birthday(to) && to !== u)
      const history = (w.tracks ||= [])
      const creator = history.find((x) => x.track === song && x.id !== u.id)
      if (creator) {
        const author = person(creator.id)
        award(author, 32, 1, song)
        const choices = (author.month.songs ||= [])
        if (!choices.includes(song)) choices.push(song)
      }
      w.track = song
      w.start = t
      history.unshift({ track: song, id: u.id, at: t })
      history.length = Math.min(16, history.length)
      const [a, b1, c, d] = history
      if (
        d &&
        a.id !== b1.id &&
        a.id === c.id &&
        b1.id === d.id &&
        a.track === c.track &&
        b1.track === d.track &&
        a.track !== b1.track
      ) {
        hidden(u, 19)
        hidden(person(b1.id), 19)
      }
      w.dedication = to ? { from: u.id, to: to.id, at: t } : null
      say(
        'Đài cassette',
        u.name + ' chọn ' + R.songs[song].name + (to ? ' tặng ' + to.name : ''),
      )
      return 'Đã phát bài hát.'
    }
    // Personal news, kept for people who were away. Only its owner receives it.
    function inform(v, kind, text, page, arg) {
      if (!v || v.gone) return
      v.inbox ||= []
      v.inbox.unshift({ id: uid(), at: Date.now(), on: gameTime(), kind, text, page, arg })
      v.inbox.length = Math.min(60, v.inbox.length)
    }
    function gave(u, v, t) {
      award(u, 18, 1, v.id)
      if (v.lastGift?.to === u.id && t - v.lastGift.at <= 60000) {
        hidden(v, 2)
        hidden(u, 2)
      }
      u.lastGift = { at: t, to: v.id }
      if (!u.round || t - u.round.at > 600000)
        u.round = { at: t, others: users.filter((x) => x !== u && online(x)).map((x) => x.id), sent: [] }
      u.round.sent.push(v.id)
      if (u.round.others.length >= 3 && u.round.others.every((i) => u.round.sent.includes(i))) hidden(u, 1)
    }
    // Residents who never said when they were born keep the age on their old papers.
    const ageOf = (u) => (u.born ? R.ageOn(u.born, u.birth, date(w.date)) : u.age)
    function readBorn(value) {
      const read = R.readBirth(value)
      check(read, 'Hãy chọn ngày, tháng và năm sinh.')
      const [born, birth] = read
      const age = R.ageOn(born, birth, date(w.date))
      check(age >= R.ageMin, 'Cư dân phải đủ ' + R.ageMin + ' tuổi.')
      check(age <= R.ageMax, 'Kiểm tra lại năm sinh.')
      return { born, birth }
    }
    function birthday(u, d = date(w.date)) {
      const md = d.slice(5)
      return (
        !!u.birth &&
        (u.birth === md || (u.birth === '02-29' && md === '02-28' && date(w.date + 1).endsWith('03-01')))
      )
    }
    function social(u, b, t, v) {
      const d = date(w.date),
        year = d.slice(0, 4)
      switch (b.a) {
        case 'birth': {
          // Declared when moving in; residents from before that say it here first. Only later changes count, for the town's current year.
          if (b.value !== undefined && b.value !== (u.born && u.born + '-' + u.birth)) {
            const papers = readBorn(b.value)
            if (u.born) {
              const used = u.birthEdits?.year === year ? u.birthEdits.used : 0
              check(
                used < w.cfg.birthEdits,
                w.cfg.birthEdits ? 'Bạn đã dùng hết ' + w.cfg.birthEdits + ' lần đổi ngày sinh của năm nay.' : 'Khu phố đang khóa đổi ngày sinh.',
              )
              u.birthEdits = { year, used: used + 1 }
            }
            Object.assign(u, papers)
          }
          check(u.born, 'Hãy chọn ngày, tháng và năm sinh.')
          u.share = b.share === true
          return 'Đã lưu sinh nhật.'
        }
        case 'wish': {
          check(v && v !== u && v.share && birthday(v) && clean(b.text))
          v.cards ||= []
          check(!v.cards.some((x) => x.day === d && x.id === u.id), 'Bạn đã ký thiệp này.')
          v.cards.unshift({ day: d, from: u.name, id: u.id, text: clean(b.text, 180) })
          const today = v.cards.filter((x) => x.day === d)
          if (today.length >= 5) for (const x of today) hidden(person(x.id), 7)
          if (birthday(u) && u.share && u.cards?.some((x) => x.id === v.id && x.day === d)) {
            hidden(u, 6)
            hidden(v, 6)
          }
          inform(v, 'gift', u.name + ' đã ký thiệp sinh nhật cho bạn.', 'mail')
          return 'Đã ký thiệp sinh nhật.'
        }
        case 'birthday':
          check(birthday(u) && u.present !== year)
          u.present = year
          u.coins += w.cfg.birthday
          awardItem(u, item('cake'))
          u.freeVoice = true
          awardItem(u, { ...item('hat'), expires: gameTime(t) + DAY, title: 'Mũ sinh nhật' })
          if (u.share)
            broadcast(
              'Chúc mừng sinh nhật ' + u.name + '! Mời cả phố cùng ký thiệp.',
              npc('police'),
              'airBirthday',
            )
          return 'Chúc mừng sinh nhật! Bạn nhận ' + w.cfg.birthday + ' tem, bánh, mũ và một lượt phát loa.'
        case 'meetingCall':
          check(u.id === w.chief || isGM(u), 'Chỉ Khu phố trưởng hoặc GM được gọi họp.')
          council.call(w, u, t, clean(b.topic || '', 80), integer(b.wait, 1, 60))
          broadcast(
            u.name + ' mời họp khu phố sau ' + b.wait + ' phút: “' + w.meeting.topic + '”. Mời bà con tới trước sân khấu!',
            npc('police'),
            'airMeeting',
          )
          return 'Đã gọi họp.'
        case 'meetingJoin':
          council.join(w, u, t)
          return w.meeting.host === u.id ? 'Mời bạn lên bục.' : 'Đã vào chỗ ngồi.'
        case 'meetingVote':
          council.vote(w, u, t, b.yes)
          return 'Đã ghi nhận: ' + (b.yes ? 'Đồng ý' : 'Không đồng ý') + '.'
        case 'meetingStop':
          check(w.meeting && (u.id === w.meeting.host || isGM(u)), 'Chỉ người gọi họp hoặc GM được dừng.')
          if (w.meeting.opened) {
            w.meeting.end = t
            return 'Đã chốt biểu quyết.'
          }
          w.meeting = null
          say('Khu phố', u.name + ' đã hoãn buổi họp.')
          return 'Đã hoãn buổi họp.'
        case 'partyOpen':
          check(!w.meeting, 'Sân khấu đang dành cho buổi họp. Chờ họp xong nhé.')
          feast.open(w, u, t, birthday(u), year)
          // Reopening an expired party never repeats the free announcement.
          if (u.partyAired !== year) {
            u.partyAired = year
            broadcast(
              u.name + ' mở tiệc sinh nhật trên sân khấu! Mời cả xóm kéo ghế ngồi chơi.',
              npc('police'),
              'airBirthday',
            )
          }
          return 'Đã bày bàn tiệc trên sân khấu.'
        case 'partyJoin':
          feast.join(w, u, t)
          return 'Đã kéo ghế ngồi. Chờ chủ tiệc thổi nến nhé!'
        case 'partyBlow':
          feast.blow(w, u, t)
          return 'Cả xóm cùng đếm ngược!'
        case 'letter': {
          check(v && v !== u && clean(b.text))
          u.mail ||= []
          v.mail ||= []
          const last = v.mail.find((x) => x.from === v.id && x.to === u.id)
          if (last && !last.answered) {
            last.answered = true
            award(v, 22, 1, day(gameTime(last.at)))
            if (t - last.at <= 600000 && day(gameTime(last.at)) !== day(gameTime(t))) hidden(v, 9)
          }
          const msg = { at: t, on: gameTime(t), from: u.id, to: v.id, text: clean(b.text, 280) }
          u.mail.unshift({ ...msg })
          v.mail.unshift({ ...msg })
          // Two people keep their newest hundred letters.
          for (const [x, y] of [[u, v], [v, u]]) {
            let room = 100
            x.mail = x.mail.filter((m) => (m.from !== y.id && m.to !== y.id) || room-- > 0)
          }
          return npc('mail') + ' đã chuyển thư.'
        }
        case 'project':
          check(w.chief === u.id && !w.project && clean(b.text) && !(u.projectNext > gameTime(t)))
          w.project = { name: clean(b.text), done: 0, contributors: [] }
          u.projectNext = gameTime(t) + 7 * DAY
          broadcast(
            'Công trình chung · ' + w.project.name + ' · Cần 20 lượt công ích.',
            npc('police'),
            'airProject',
          )
          return 'Đã khởi công.'
        case 'visitHouse': {
          const l = lot(b.id)
          check(l?.owner && l.owner !== u.id && l.kind !== 'hotel')
          check(welcomes(l, u), 'Chủ nhà đang đóng cửa.')
          check(u.calls?.date !== w.date || !u.calls.lots.includes(l.id), 'Hôm nay bạn đã ghé nhà này rồi.')
          if (u.calls?.date !== w.date) u.calls = { date: w.date, lots: [] }
          u.calls.lots.push(l.id)
          award(person(l.owner), 19, 1, u.id)
          inform(person(l.owner), 'friend', '🏠 ' + u.name + ' vừa ghé chơi nhà bạn.', 'person', u.id)
          say('Ghé nhà', u.name + ' ghé chơi ở ' + name(l))
          race.add('host', person(l.owner))
          return 'Đã ghi sổ khách của ' + name(l) + '.'
        }
        case 'praise': {
          const l = lot(b.id)
          check(l?.owner && l.owner !== u.id && l.kind !== 'hotel')
          check(welcomes(l, u), 'Chủ nhà đang đóng cửa.')
          if (u.praised?.day !== date(w.date)) u.praised = { day: date(w.date), lots: [] }
          check(!u.praised.lots.includes(l.id), 'Hôm nay bạn đã khen nhà này rồi.')
          check(furniture(person(l.owner)).length >= 3, 'Nhà còn trống quá. Đợi chủ nhà bày thêm đồ đã nhé.')
          u.praised.lots.push(l.id)
          race.add('house', person(l.owner))
          inform(person(l.owner), 'friend', '🏡 ' + u.name + ' khen nhà bạn xinh.', 'person', u.id)
          return 'Đã khen ' + name(l) + ' · +' + weekly.PRAISE + ' điểm Nhà Xinh.'
        }
        case 'homeDoor': {
          const l = lot(b.id)
          check(l?.owner === u.id && l.kind !== 'hotel' && typeof b.shut === 'boolean')
          l.shut = b.shut ? u.id : 0
          return b.shut ? 'Đã khép cửa. Chỉ bạn bè vào chơi được.' : 'Đã mở cửa đón cả phố.'
        }
        case 'autoRent': {
          check(typeof b.on === 'boolean')
          u.autoRent = b.on
          return b.on ? 'Phòng sẽ tự gia hạn từng ngày khi hết hạn.' : 'Đã tắt tự gia hạn.'
        }
        case 'bagGrow': {
          const i = integer(b.bag, 0, R.capacityKeys.length - 1)
          const level = u.bagLevels?.[i] || 0
          const more = R.bagMore(level, i, w.cfg)
          check(more > 0, 'Ngăn này đã nới hết cỡ.')
          const cost = R.bagPrice(level, w.cfg)
          check(b.price === cost, 'Giá nới túi đã thay đổi. Hãy xem lại.')
          pay(u, cost)
          u.bagLevels ||= R.capacityKeys.map(() => 0)
          u.bagLevels[i]++
          return 'Đã nới ngăn ' + R.bags[i] + ' · thêm ' + more + ' chỗ.'
        }
        case 'extend': {
          const l = staying(u)
          check(l && l.id === b.id && l.version === b.version)
          const stay = l.leases.find((x) => x.id === u.id)
          const rate = l.rates[stay.room],
            days = integer(b.days, 1, 365),
            until = stay.until + days * DAY
          check(rate && (!l.end || until <= l.end), 'Không thể gia hạn.')
          pay(u, rate * days, person(l.owner))
          stay.until = until
          stay.total += rate * days
          stay.days += days
          if (l.owner && l.kind === 'house') award(person(l.owner), 27, 1, u.id)
          return 'Đã gia hạn đến ' + date(day(until))
        }
        case 'flairBuy':
        case 'flairSet': {
          check(Object.hasOwn(R.flairTargets, b.target ?? '') && Object.hasOwn(R.flair, b.key ?? ''))
          u.flair ||= { owned: { name: [], title: [] }, name: [], title: [] }
          check(R.flairFits(b.target, b.key), 'Hiệu ứng này không dùng cho trò chuyện.')
          const { owned } = u.flair
          owned[b.target] ||= []
          u.flair[b.target] ||= []
          const has = owned[b.target].includes(b.key)
          if (b.a === 'flairBuy') {
            check(!has, 'Bạn đã có hiệu ứng này.')
            const price = R.flairPrice(b.key, companion(u), w.cfg)
            check(price === b.price, 'Giá vừa thay đổi.')
            pay(u, price)
            owned[b.target].push(b.key)
            earn(u, 'Nick chat đổi màu')
          } else check(has && typeof b.on === 'boolean', 'Bạn chưa có hiệu ứng này.')
          const on = b.a === 'flairBuy' || b.on
          u.flair[b.target] = R.flairWith(u.flair[b.target], b.key, on)
          const what = R.flair[b.key][0] + ' cho ' + R.flairTargets[b.target].toLowerCase()
          return b.a === 'flairBuy' ? 'Đã mua ' + what + '.' : on ? 'Đang dùng ' + what + '.' : 'Đã tắt ' + what + '.'
        }
        case 'title':
          check(typeof b.title === 'string' && (!b.title || Object.hasOwn(u.awards, b.title)))
          if (b.rank !== undefined) {
            check(R.ladders[b.title])
            u.titleRank = integer(b.rank, 1, u.awards[b.title])
          } else delete u.titleRank
          u.title = clean(b.title)
          return 'Đã chọn danh hiệu.'
        case 'loto': {
          integer(b.number, 1, 9)
          check(!(u.nextLoto > t), 'Mỗi lượt cách nhau 15 giây.')
          pay(u, 2)
          u.nextLoto = t + 15000
          w.loto = (w.loto || 0) + 2 * w.policy.loto
          w.tax += Math.floor(w.loto / 100)
          w.loto %= 100
          const result = 1 + rand(9)
          if (result === b.number) {
            u.coins += 15
            race.add('luck', u)
          }
          return 'Lô tô gọi số ' + result + (result === b.number ? ' · Trúng 15 tem!' : ' · Hẹn lượt sau!')
        }
        case 'fine': {
          check((isGM(u) || !server) && v && clean(b.text))
          pay(v, w.policy.fine)
          w.tax += w.policy.fine
          w.fines ||= []
          w.fines.unshift({
            id: uid(),
            at: gameTime(t),
            reason: clean(b.text),
            by: u.name,
            user: v.id,
            amount: w.policy.fine,
          })
          noteGM(u, 'Lập biên bản ' + v.name + ' · ' + w.policy.fine + ' tem · ' + clean(b.text), t)
          return 'Đã lập biên bản.'
        }
        case 'appeal':
        case 'review': {
          const f = w.fines?.find((x) => x.id === b.id)
          check(f && !f.closed && clean(b.text))
          if (b.a === 'appeal') {
            check(f.user === u.id && !f.appeal && gameTime(t) - f.at < 48 * HOUR)
            f.appeal = clean(b.text)
            f.due = gameTime(t) + 72 * HOUR
            return 'Đã gửi khiếu nại.'
          }
          check((isGM(u) || !server) && f.appeal)
          f.closed = clean(b.text)
          f.refund = b.refund === true
          if (f.refund) {
            person(f.user).coins += f.amount
            w.tax = Math.max(0, w.tax - f.amount)
          }
          noteGM(u, 'Trả lời khiếu nại của ' + person(f.user).name + (f.refund ? ' · hoàn ' + f.amount + ' tem' : ''), t)
          return 'Đã trả lời.'
        }
        default:
          throw Error('Không có thao tác này.')
      }
    }
    const gmActions = ['config', 'npcNames', 'townName', 'appoint', 'rain', 'restore', 'gmCreate', 'gmEdit', 'gmPresence', 'gmJudge', 'gmSky', 'gmLandmark', 'gmHotel', 'gmFigure', 'gmShow', 'gmClearTests', 'gmSceneNames', 'gmDig', 'gmRole']
    function noteGM(u, text, t) {
      w.gmLog ||= []
      w.gmLog.unshift({ at: t, by: u.name, id: u.id, text })
      w.gmLog.length = Math.min(300, w.gmLog.length)
    }
    function gmAction(u, b, t, a, v, c) {
      if (a === 'gmRole') {
        check(v && !v.gone && !v.test, 'Không tìm thấy cư dân.')
        check(v !== u, 'Không thể tự đổi quyền của mình.')
        check(b.role === 'gm' || b.role === '', 'Quyền không hợp lệ.')
        check((v.role || '') !== b.role, 'Quyền không có gì thay đổi.')
        const had = roles[v.role]
        if (b.role) v.role = b.role
        else delete v.role
        delete v.gmOff
        delete w.recovery[v.id]
        inform(v, 'gm', b.role ? 'Bạn được giao làm GM phụ. Mở Sổ phố → Điều hành khu phố để bắt đầu.' : 'Quyền ' + had + ' của bạn đã được thu lại.')
        return b.role ? v.name + ' giờ là GM phụ.' : 'Đã thu quyền ' + had + ' của ' + v.name + '.'
      }
      if (a === 'gmCreate') return createTests(b.count)
      if (a === 'appoint') {
        check(b.id === 0 || v, 'Không tìm thấy cư dân.')
        return appoint(b.id === 0 ? null : v, u)
      }
      if (a === 'townName') {
        check(typeof b.name === 'string')
        const slogan = b.slogan === undefined ? w.town.slogan : sloganText(b.slogan)
        // Typing the whole "Khu phố ..." works too.
        const name = b.name.normalize('NFC').replace(/\s+/g, ' ').trim().replace(/^khu phố( |$)/i, '')
        check(name && name.length <= R.townNameMax, 'Tên khu phố cần từ 1 đến ' + R.townNameMax + ' ký tự.')
        if (name !== w.town.name) {
          w.town.name = name
          say('Khu phố', 'Từ hôm nay phố mình mang tên ' + R.townTitle(w.town) + '!')
        }
        if (slogan !== w.town.slogan) hang(slogan, 'Ban quản lý')
        return 'Đã lưu biển hiệu ' + R.townTitle(w.town) + '.'
      }
      if (a === 'npcNames') {
        check(b.names && typeof b.names === 'object' && !Array.isArray(b.names))
        const names = {}
        for (const role of Object.keys(R.npcs)) {
          const value = b.names[role] ?? ''
          check(typeof value === 'string' && value.trim().length <= R.npcNameMax, 'Tên NPC tối đa ' + R.npcNameMax + ' ký tự.')
          // The dot separates the name from the job on a sign.
          check(!value.includes('·'), 'Tên NPC không dùng dấu ·.')
          const name = clean(value.replace(/\s+/g, ' '), R.npcNameMax)
          if (name && name !== R.npcs[role][0]) names[role] = name
        }
        const all = Object.keys(R.npcs).map((role) => R.npcName(names, role).toLowerCase())
        check(new Set(all).size === all.length, 'Hai NPC không thể trùng tên.')
        check(!users.some((x) => Object.values(names).some((n) => plainName(n) === plainName(x.name))), 'Tên này đang là tên của một cư dân.')
        w.npc = names
        return 'Đã lưu tên NPC.'
      }
      if (a === 'gmEdit') return editResident(v?.gone ? null : v, b)
      if (a === 'gmShow') {
        const old = w.show && seasons.shows[w.show.key]
        if (b.key) {
          check(typeof b.key === 'string' && Object.hasOwn(seasons.shows, b.key), 'Không có sự kiện này.')
          check(w.show?.key !== b.key, 'Sự kiện này đang diễn ra.')
        } else check(old, 'Không có sự kiện nào đang mở.')
        // Opening the same event twice in a day is one event, so nobody collects its gifts twice.
        w.show = b.key ? { key: b.key, start: w.date } : null
        const host = events.host(gameTime(t), w.show)
        w.guest = host?.id
        for (const x of users) meetGuest(x, host)
        const now = w.show && seasons.shows[b.key]
        eventNotice('airFestival', 'Loa phường', now ? now.icon + ' ' + now.name + ' đã bắt đầu ở sân khu phố! Ghé giữa sân nhận quà' + (now.guest ? ' và gặp ' + host.name : '') + ' nhé.' : old.icon + ' ' + old.name + ' đã khép lại. Cảm ơn bà con đã tham gia!')
        return now ? 'Đã mở ' + now.name + '.' : 'Đã kết thúc ' + old.name + '.'
      }
      if (a === 'gmSky') {
        // Takes effect at once and leaves every other setting alone.
        const weather = integer(b.weather, 0, sky.modes.length - 1)
        const time = integer(b.time, -1, 1440)
        const season = integer(b.season, 0, sky.seasonKeys.length - 1)
        w.cfg.weatherMode = weather
        w.cfg.seasonMode = season
        w.cfg.skyTime = time
        return weather || season || time >= 0 ? 'Đã đổi bầu trời của khu phố.' : 'Bầu trời đã trở lại bình thường.'
      }
      if (a === 'gmHotel') {
        // The auction itself opens with the next tick of the town.
        const l = lots.find((v) => v.id === b.id && v.kind === 'hotel' && !v.closed)
        check(l, 'Không tìm thấy khách sạn.')
        check(!l.owner, 'Khách sạn đang có người kinh doanh.')
        check(!l.listing, 'Phiên đấu giá đang mở rồi.')
        delete l.retry
        return 'Đang mở phiên đấu giá ' + name(l) + '.'
      }
      if (a === 'gmLandmark') {
        // Puts any landmark on the plot at once, with any number of stars. The choice of the chief stays unused.
        const state = (w.landmarks ||= { spot: null, term: null, built: {}, sites: {} }), { key } = b
        if (key === '') {
          check(state.spot, 'Ô landmark đang trống.')
          restSite(state, t)
          state.spot = null
          return 'Đã dọn trống ô landmark. Các landmark đã mở khoá vẫn được giữ.'
        }
        check(landmark.known(key), 'Không có landmark này.')
        const level = integer(b.level, 1, landmark.MOST)
        if (state.spot !== key) restSite(state, t)
        state.spot = key
        state.built[key] = { at: t, chief: '', names: [], ...state.built[key], level }
        delete state.sites[key]
        return 'Đã đặt ' + landmark.kinds[key].name + ' ' + '★'.repeat(level) + ' ở giữa khu phố.'
      }
      if (a === 'gmDig') {
        w.cfg.digLevel = integer(b.level, 0, square.yardGames.digBoards.length - 1)
        const [name, n] = square.yardGames.digBoards[w.cfg.digLevel]
        return 'Đào cát đã chuyển sang mức ' + name + ' · ' + n + '×' + n + ' ô.'
      }
      if (a === 'gmSceneNames') {
        check(typeof b.on === 'boolean')
        w.cfg.sceneNames = +b.on
        return b.on ? 'Đã hiện tên cảnh vật trên sân.' : 'Đã ẩn tên cảnh vật trên sân.'
      }
      if (a === 'gmFigure') {
        const names = { figure: 'Nhân vật trên sân', npcFigure: 'NPC trên sân', petFigure: 'Thú cưng', itemFigure: 'Vật phẩm trên sân' }
        const key = b.of ?? 'figure'
        check(typeof key === 'string' && Object.hasOwnProperty.call(names, key))
        const [, , low, high] = R.config[key]
        w.cfg[key] = integer(b.size, low, high)
        return names[key] + ' giờ cỡ x' + String(w.cfg[key] / 100).replace('.', ',') + '.'
      }
      if (a === 'gmJudge') return warden.judge(u, v, b, t)
      if (a === 'gmClearTests') return warden.removeTests(u, t)
      if (a === 'gmPresence') {
        check(typeof b.online === 'boolean')
        const all = b.all === true && b.id === undefined
        check(all || (b.all === undefined && v?.test), 'Chỉ áp dụng cho nhân vật test.')
        const targets = all ? users.filter((x) => x.test) : [v]
        check(all || !warden.banned(v, t), v?.name + ' đang bị khoá.')
        for (const target of targets) {
          target.testOnline = b.online
          if (b.online && !connected(target)) placeTest(target)
        }
        return (
          (all ? targets.length + ' nhân vật test' : v.name) + (b.online ? ' đã online.' : ' đã offline.')
        )
      }
      if (a === 'restore')
        check(
          w.audit.some((x) => x.id === b.id),
          'Bản lưu không còn tồn tại.',
        )
      if (a === 'rain') {
        check(
          !w.rain &&
            Array.isArray(b.keys) &&
            b.keys.length &&
            b.keys.every(
              (k) => typeof k === 'string' && R.goods[k]?.[0] && !['tem', 'ring', 'medal'].includes(k),
            ),
        )
        if (b.petGrade != null) {
          check(b.keys.every((k) => R.pets.includes(k)))
          integer(b.petGrade, 0, 5)
        }
        w.rain = {
          petGrade: b.petGrade,
          keys: b.keys,
          batch: c.batch,
          left: b.waves === undefined ? c.waves : integer(b.waves, 1, 50),
          next: t + integer(b.delay, 0, 86400) * 1000,
          gap: c.gap,
        }
        return 'Đã lên lịch Mưa vật phẩm.'
      }
      const cfg = settings(
        a === 'config' ? b.cfg : R.fitTables({ ...R.defaults, ...w.audit.find((x) => x.id === b.id).cfg }),
      )
      if (a === 'restore') {
        // Older versions never shrink the town below what residents use now.
        for (const [kind, [count, rooms]] of Object.entries(R.homeStock)) {
          cfg[count] = Math.max(cfg[count], standing(kind).filter(busy).length)
          if (rooms) cfg[rooms] = Math.max(cfg[rooms], c[rooms])
        }
      }
      for (const x of users)
        R.capacityKeys.forEach((k, i) => check(R.bagLimit(x, i, cfg) >= used(x, i), 'Sức chứa thấp hơn số ô đang dùng.'))
      checkStock(cfg)
      w.audit.unshift({ id: uid(), at: t, by: u.name, cfg: w.cfg })
      w.audit.length = Math.min(20, w.audit.length)
      w.cfg = cfg
      setClock()
      if (!w.budgetStarted) w.dailyPool = cfg.firstPool
      expand()
      return 'Đã cập nhật cấu hình.'
    }
    // Set once the playground below is ready.
    let hexed = () => false
    function attributes(u) {
      const a = u.base.slice(),
        medals = {}
      for (const o of u.items) {
        if (o.broken || o.expires <= gameTime()) continue
        if (o.k === 'medal') {
          const n = R.choreStrength[o.original === u.id ? 0 : 1][o.rank]
          medals[o.title] = Math.max(n, medals[o.title] || 0)
        }
        if (!o.worn || R.vehicleKeys.includes(o.k)) continue
        const [, , , , , stat, n] = R.goods[o.k]
        if (o.k === 'ring') {
          const v = person(u.partner)
          if (
            v &&
            online(v) &&
            v.items.some((i) => i.worn && !i.broken && i.pair === o.pair) &&
            o.pair === u.pair
          )
            a[0] += 2
        } else if (o.pet) {
          o.pet.bonuses.forEach((bonus, i) => {
            a[i] += bonus
          })
        } else a[stat] += n ? n + o.grade + (o.plus || 0) : 0
        if (o.curse) a[stat] -= o.curse
        for (const l of o.lines || []) if (l.n) a[l.stat] += l.n
      }
      a[1] += medals[R.choreTitle] || 0
      R.suitBonus(u.items.filter((o) => o.worn && !o.broken).map((o) => o.k), w.cfg).forEach((n, i) => (a[i] += n))
      if (fullSet(u)) for (let i = 0; i < a.length; i++) a[i] += w.cfg.relicSet
      if (u.title === 'Giáo sư đầu ngõ') a[2] += 3
      landmark.abilities.forEach((k, i) => (a[i] += landmark.bonus(w.landmarks, k)))
      for (const effect of u.tonics || []) if (effect.end > Date.now()) a[effect.stat] += effect.points
      for (const x of u.training) if (x.end > gameTime()) a[x.stat]++
      const total = a.map((v, i) => Math.min(u.base[i] + w.cfg.maxBonus, 100, Math.max(0, v)))
      if (hexed(u)) total[0] = Math.floor(total[0] / 2)
      return total
    }
    function drop(o, x, y, by = 0) {
      const at = Date.now()
      ;({ x, y } = square.keepInSquare(x, y))
      w.drops.push({ o, x: Math.round(x), y: Math.round(y), by, at, expiresAt: R.isSouvenir(o) ? null : at + w.cfg.dropMinutes * 60000 })
    }
    // Things exactly alike share one place in the bag, up to pileMax of them. What waits on the market still keeps its place.
    // extra are things about to come in, without is one about to leave.
    function used(u, i, extra = [], without) {
      const piles = new Map()
      let places = i === 3 ? w.zoo.filter((entry) => entry.owner === u.id).length : 0
      const count = (o) => {
        if (o === without || (R.goods[o.k][3] || 0) !== i) return
        const key = R.stockKey(o)
        if (key[0] === '#') places++
        else piles.set(key, (piles.get(key) || 0) + 1)
      }
      u.items.forEach(count)
      for (const x of sales) if (x.o && (x.seller === u.id || x.bidder === u.id)) count(x.o)
      extra.forEach(count)
      for (const n of piles.values()) places += Math.ceil(n / R.pileMax)
      return places
    }
    // A thing that joins its own pile always fits.
    function fits(u, list, without) {
      const i = R.goods[list[0].k][3] || 0
      const after = used(u, i, list, without)
      return after <= R.bagLimit(u, i, w.cfg) || after <= used(u, i, [], without)
    }
    const roomFor = (u, o, replace) => fits(u, [o], replace)
    // The chosen item and others just like it, so one action can cover several.
    function alike(u, o, count) {
      integer(count ?? 1, 1, 500)
      const key = R.stockKey(o)
      const list = [o, ...u.items.filter((x) => x !== o && R.stockKey(x) === key).slice(0, (count ?? 1) - 1)]
      check(list.length === (count ?? 1), 'Không đủ vật phẩm giống nhau.')
      return list
    }
    const take = (u, list) => (u.items = u.items.filter((x) => !list.includes(x)))
    function spaceFor(u, o, count) {
      check(fits(u, Array(count).fill(o)), count > 1 ? 'Túi không đủ chỗ cho ' + count + ' món.' : 'Túi đã đầy hoặc đang giữ chỗ cho phiên đấu giá.')
    }
    // Flowers come with what residents already do. Says what was found, to add to the message.
    function pluck(u, key, n = 1) {
      for (let i = 0; i < n; i++) awardItem(u, item(key))
      return ' · Nhận ' + (n > 1 ? n + ' ' : '') + R.flowers[key][0].toLowerCase()
    }
    const wonFlower = (u, key) => (chance(w.cfg.flowerGame) ? pluck(u, key) : '') + wonKey(u, w.cfg.keyGame) + wonChest(u, w.cfg.boxGame)
    const plantBed = ['daisy', 'daisy', 'daisy', 'sunflower', 'sunflower', 'rose']
    const times = (n) => (n > 1 ? n + ' × ' : '')
    function space(u, o, replace) {
      check(roomFor(u, o, replace), 'Túi đã đầy hoặc đang giữ chỗ cho phiên đấu giá.')
    }
    function awardItem(u, o) {
      if (roomFor(u, o)) u.items.push(o)
      else (u.pending ||= []).push(o)
    }
    const wearing = (u, key) => u.items.some((o) => o.k === key && o.worn && !o.broken)
    // Strength of a super-rare power, or the neutral value when its item is not worn.
    const power = (u, key, none = 1) => {
      const o = u.items.find((o) => o.k === key && o.worn && !o.broken)
      return o ? w.cfg[R.relicPowers[key][0]] + (o.star || 0) : none
    }
    const shopSeason = (t) => sky.inSeason(gameTime(t), w.cfg.seasonMode || seasons.shows[w.show?.key]?.season)
    const fullSet = (u) => R.relics.every((k) => wearing(u, k))
    // Titles for every super-rare item that has ever been in this resident's bag.
    function collectRelics(u) {
      const known = u.collections?.[relicBadge] || []
      const fresh = R.relics.filter((k) => !known.includes(k) && u.items.some((o) => o.k === k))
      for (const k of fresh) {
        medal(u, R.relicTitles[k], 4)
        award(u, relicBadge, 1, k)
        if (u.collections[relicBadge].length === R.relics.length)
          broadcast('🌟 ' + u.name + ' đã sưu tầm trọn bộ ' + R.relics.length + ' vật phẩm siêu hiếm!', npc('police'), 'airRelic')
      }
      return fresh.length > 0
    }
    // Digging favours what this resident still misses, so the set can be finished.
    function relicFor(u) {
      const missing = R.relics.filter((k) => !u.collections?.[relicBadge]?.includes(k))
      return item(pick(missing.length ? missing : R.relics))
    }
    function foundRelic(u, o, action) {
      if (!R.relics.includes(o.k) || o.discovered) return
      o.discovered = true
      eventNotice(
        'airRelic',
        'Loa phường',
        u.name + ' vừa ' + action + ' vật phẩm siêu hiếm “' + label(o) + '”!',
      )
    }
    function receive(u, d) {
      if (d.by !== u.id) foundRelic(u, d.o, 'nhặt được')
      u.items.push(d.o)
      if (d.by !== u.id && !u.month.picks.includes(d.o.id)) u.month.picks.push(d.o.id)
    }
    // Best results of the four games in the square by week, month and year. Each list starts afresh in its time.
    const spanNames = { week: 'tuần', month: 'tháng', year: 'năm' }
    const topBox = { week: 'platinum', month: 'diamond' }
    function rollTops(at) {
      const day = new Date(at + 7 * HOUR).toISOString().slice(0, 10)
      const from = { week: date(diaries.monday(Math.floor((at + 7 * HOUR) / DAY))), month: day.slice(0, 7), year: day.slice(0, 4) }
      let turned = false
      // From before there were three lists.
      if (!w.centerTops) {
        w.centerTops = {}
        if (w.centerMonth?.month === from.month) w.centerTops.month = { from: from.month, best: w.centerMonth.best }
        if (w.centerBest) w.centerTops.year = { from: from.year, best: w.centerBest }
        for (const u of users) {
          if (u.centerBest) u.centerYear = { from: from.year, best: u.centerBest }
          delete u.centerBest
        }
        delete w.centerBest
        delete w.centerMonth
      }
      const next = {}
      for (const span of Object.keys(spanNames)) {
        const old = w.centerTops[span]
        if (old?.from === from[span]) { next[span] = old; continue }
        turned = true
        next[span] = { from: from[span], best: {} }
        const leaders = Object.entries(old?.best || {}).filter(([, v]) => person(v.id))
        if (leaders.length)
          broadcast('🏆 Dẫn đầu trò giữa sân ' + spanNames[span] + ' qua: ' + leaders.map(([k, v]) => seasons.sites[k][1] + ' · ' + person(v.id).name + ' ' + v.points + ' điểm').join(', ') + '. ' + (topBox[span] ? 'Mỗi người nhận một ' + R.goods[topBox[span]][0].toLowerCase() + '. ' : '') + 'Bảng mới bắt đầu!', npc('quiz'))
        // One box each, also for somebody who leads two games.
        if (topBox[span])
          for (const id of new Set(leaders.map(([, v]) => v.id))) {
            awardItem(person(id), item(topBox[span]))
            inform(person(id), 'gift', '🏆 Bạn dẫn đầu trò giữa sân ' + spanNames[span] + ' qua. Phần thưởng: ' + R.goods[topBox[span]][0].toLowerCase() + '.', 'bag')
          }
      }
      w.centerTops = next
      return turned
    }
    // One step up for a thing or a pet: it stays the same one, with its name, level and record.
    function improve(o, [, grade, star]) {
      const step = star > (o.star || 0)
      if (step) {
        o.star = star
        o.plus = (o.plus || 0) + wonder.starGain(o)
      } else {
        o.grade = grade
        delete o.star
      }
      if (!o.pet) return
      const main = R.goods[o.k][5], old = o.pet
      old.bonuses[main]++
      old.stats = old.stats.map((n) => Math.min(100, n + 2))
      const more = R.buffCount(o.grade, o.k) - (old.buffs?.length || 0)
      if (more > 0) {
        const fresh = item(o.k, o.grade).pet.buffs.filter((k) => !old.buffs?.includes(k))
        old.buffs = [...(old.buffs || []), ...fresh.slice(0, more)]
      }
    }
    // Fusion: the first thing climbs one step, the others are used up. When it fails the first one stays as it was.
    function fuseAction(u, b, given) {
      const main = given[0], next = wonder.above(main), cost = wonder.fuseFee(main, w.cfg, landmark.bonus(w.landmarks, 'shrine'))
      const rest = given.slice(1)
      check(next, 'Món này đã ở bậc cao nhất.')
      check(rest.every((o) => wonder.bone(o) || wonder.same(o) === wonder.same(main)), 'Dung hợp cần các món cùng loại.')
      check(!rest.some((o) => wonder.higher(main, o)), 'Nguyên liệu không được cao hơn món chính.')
      check(rest.every((o) => wonder.goes(main, o)), 'Hũ xương cá chỉ dùng được cho đồ mặc, xe và thú cưng.')
      let clover
      if (b.clover) {
        check(Object.hasOwn(R.clovers, b.clover), 'Không có loại cỏ này.')
        clover = u.items.find((o) => o.k === b.clover)
        check(clover, 'Bạn chưa có ' + R.goods[b.clover][0] + '.')
      }
      check(b.price === cost, 'Phí đã thay đổi. Hãy xem lại.')
      check(u.coins >= cost, 'Bạn chưa đủ tem.')
      const odds = wonder.fuseOdds(main, attributes(u)[0], b.clover, w.cfg, landmark.bonus(w.landmarks, 'fuse')).total
      const won = chance(odds)
      pay(u, cost)
      const gone = [...given.slice(1), ...(clover ? [clover] : [])]
      let made = main
      if (won && next[0] === main.k) {
        improve(main, next)
        // Every star of a super-rare thing: its title turns to diamond.
        if (R.relics.includes(main.k) && main.star === wonder.STARS) medal(u, R.relicTitles[main.k], 5)
      }
      else if (won) {
        made = item(next[0])
        gone.push(main)
      }
      for (const o of gone) forget(o)
      u.items = u.items.filter((o) => !gone.includes(o))
      const kept = made === main || roomFor(u, made)
      if (made !== main) awardItem(u, made)
      const what = label(made) + (R.goods[made.k][4] ? ' · ' + R.gradeName(made) : '')
      if (won && (R.relics.includes(made.k) || made.grade >= 4)) say(npc('genie'), '✨ ' + u.name + ' vừa dung hợp thành công ' + what + '!')
      return {
        feedback: (won ? 'Dung hợp thành ' + what : 'Dung hợp thất bại (tỉ lệ ' + odds + '%). ' + label(main) + ' vẫn còn nguyên') + ' · −' + cost + ' tem.' + (kept ? '' : ' Túi đầy, quà nằm ở mục đồ chờ nhận.'),
        wonder: { o: made, fuse: true, won },
      }
    }
    // A few things go into the well and one comes back.
    function wellAction(u, b) {
      check(atStation(u, R.genie), 'Hãy đến Giếng Thần ở bên phải cổng sân.')
      const lead = Array.isArray(b.ids) && u.items.find((o) => o.id === b.ids[0])
      const need = b.a === 'wellFuse' && lead && R.goods[lead.k] ? wonder.need(lead, w.cfg) : wonder.NEED
      check(Array.isArray(b.ids) && b.ids.length === need && new Set(b.ids).size === need, 'Hãy chọn đủ ' + need + ' món.')
      const given = b.ids.map((id) => u.items.find((o) => o.id === id))
      check(given.every((o) => o && wonder.accepts(o)), 'Đồ đang dùng, đồ hỏng và kỷ vật không ném xuống giếng được.')
      if (b.a === 'wellFuse') return fuseAction(u, b, given)
      const cost = wonder.offerFee(given, w.cfg, landmark.bonus(w.landmarks, 'shrine'))
      check(b.price === cost, 'Phí đã thay đổi. Hãy xem lại.')
      check(u.coins >= cost, 'Bạn chưa đủ tem.')
      const grade = wonder.draw(wonder.offerOdds(given), rand(10000))
      const pets = wonder.pets(given)
      const made = grade === 5 && !pets && chance(w.cfg.offerRelic) ? item(pick(R.relics)) : sealUp(item(pick(wonder.pool(given, rand(100))), grade))
      pay(u, cost)
      for (const o of given) forget(o)
      u.items = u.items.filter((o) => !b.ids.includes(o.id))
      const kept = roomFor(u, made)
      awardItem(u, made)
      const what = label(made) + ' · ' + R.gradeName(made)
      if (made.grade >= 4) say(npc('genie'), '✨ ' + u.name + ' vừa nhận ' + what + ' từ giếng!')
      return { feedback: 'Giếng trao lại ' + what + ' · −' + cost + ' tem.' + (kept ? '' : ' Túi đầy, quà nằm ở mục đồ chờ nhận.'), wonder: { o: made, fuse: false, won: true } }
    }
    // Taken apart: the thing drops a whole grade and loses the points its three stars gave, and bones are left over.
    function splitAction(u, b) {
      check(atStation(u, R.genie), 'Hãy đến Giếng Thần ở bên phải cổng sân.')
      const o = u.items.find((o) => o.id === b.id)
      check(o && wonder.accepts(o), 'Đồ đang dùng, đồ hỏng và kỷ vật không phân rã được.')
      check(wonder.below(o), 'Món này không phân rã được.')
      check(b.grade === o.grade, 'Món đồ đã thay đổi. Hãy xem lại.')
      const before = R.gradeName(o)
      o.grade--
      o.plus = Math.max(0, (o.plus || 0) - wonder.STARS * wonder.starGain(o))
      if (!o.plus) delete o.plus
      const bones = Array.from({ length: wonder.BONES }, () => item('fishBone')), kept = fits(u, bones)
      for (const v of bones) awardItem(u, v)
      return {
        feedback: 'Đã phân rã ' + label(o) + ': ' + before + ' → ' + R.gradeName(o) + ' và ' + wonder.BONES + ' hũ xương cá.' + (kept ? '' : ' Túi đầy, phần còn lại nằm ở mục đồ chờ nhận.'),
        wonder: { o, split: true, won: true },
      }
    }
    function smashEgg(u, b, t) {
      const egg = u.items.find((o) => o.id === b.id)
      check(egg && R.eggs.includes(egg.k) && !egg.broken, 'Hãy chọn một quả trứng.')
      const odds = wonder.eggs[egg.k]
      const roll = (list) => { let n = rand(100); return list.findIndex((v) => (n -= v) < 0) }
      const tier = roll(odds.tiers) + 1
      const k = (chance(w.cfg.festivePark) && festivePet(t, tier)) || pick(Object.keys(R.wildlife).filter((key) => R.tierOf(key) === tier))
      const pet = item(k, roll(odds.grades))
      space(u, pet)
      u.items.splice(u.items.indexOf(egg), 1)
      u.items.push(pet)
      if (pet.grade >= 4 || tier === 4) say('Tiệm thú cưng', '🐾 ' + u.name + ' đập trứng ra ' + label(pet) + ' · ' + R.grades[pet.grade] + '!')
      return { feedback: 'Trứng nở ra ' + label(pet) + ' · T' + tier + ' · ' + R.grades[pet.grade] + '!', wonder: { o: pet, egg: egg.k } }
    }
    // The landmark on the plot is picked by the chief, as often in a term as the GM allows, then paid by the budget and the residents and raised in shifts.
    const termNow = () => w.chief + ':' + w.chiefFrom
    // How often this chief may still pick. Towns saved before the count had one pick for each term.
    const picksLeft = (state) => Math.max(0, w.cfg.landmarkPicks - (state.term === termNow() ? state.picks ?? 1 : 0))
    function openSite(state, key, level, t) {
      // A landmark with all its stars is only restored, for the price of the first one, to look for its hidden task again.
      const need = landmark.needs(key, landmark.level(state, key) === level ? 1 : level, w.cfg)
      return (state.sites[key] = { level, need, given: 0, work: 0, by: {}, tally: landmark.newTally(), from: t, until: t + need.days * DAY })
    }
    const nameOf = (key, level) => landmark.kinds[key].name + (level > 1 ? ' cấp ' + level : '')
    // When money and shifts are both there. The days may still have to pass.
    function filled(now, t) {
      if (now.given >= now.need.tem && now.work >= now.need.work) now.full ??= now.rest ?? t
    }
    // A site that leaves the plot stops its clock. Back on the plot it goes on from there, for the tasks that ask for hours.
    function restSite(state, t) {
      const now = landmark.site(state)
      if (now) now.rest ??= t
    }
    function wakeSite(state, t) {
      const now = landmark.site(state)
      if (!now?.rest) return
      const away = t - now.rest
      if (now.full === undefined) now.from += away
      now.until += away
      if (now.last) now.last += away
      delete now.rest
    }
    // Shifts on the site, with what the hidden tasks ask about them: how, when and in what weather.
    function addWork(u, now, n, t, how) {
      const game = gameTime(t), { hour } = sky.parts(game), tally = (now.tally ||= landmark.newTally())
      const add = Math.min(n, now.need.work - now.work)
      now.work += add
      now.last = t
      ;(now.by[u.id] ||= [0, 0])[1] += add
      if (how === 'perfect') tally.perfect++
      if (how === 'slow') tally.slow += add
      if (hour >= 21 || hour < 5) tally.night += add
      if (hour >= 5 && hour < 8) tally.dawn += add
      // The real Dragon Bridge breathes fire at nine on weekend evenings. The clock of the town is UTC+7.
      if (hour >= 21 && hour < 22 && [0, 6].includes(new Date(game + 7 * 3600000).getUTCDay())) tally.fire = (tally.fire || 0) + add
      if (['rain', 'snow'].includes(sky.weatherAt(game, w.cfg.weatherMode, w.clock?.speed, w.cfg.seasonMode || seasons.shows[w.show?.key]?.season))) tally.wet += add
      if (seasons.today(game, w.show).length || events.host(game, w.show)) tally.fest += add
      const day = (tally.days[w.date] ||= [])
      if (!day.includes(u.id)) day.push(u.id)
      filled(now, t)
      return thank(u, now)
    }
    // A box for everybody who reaches a good share of a site.
    function thank(u, now) {
      const paid = (now.paid ||= {}), mine = landmark.share(now, u.id)
      let words = ''
      while (landmark.thanks[paid[u.id] || 0]?.[0] <= mine) {
        const gift = item(landmark.thanks[paid[u.id] || 0][1])
        paid[u.id] = (paid[u.id] || 0) + 1
        awardItem(u, gift)
        words += ' 🎁 Quà góp công: ' + label(gift) + (u.items.includes(gift) ? '.' : ' (trong đồ chờ nhận).')
      }
      return words
    }
    // The special gift, once: by the hidden task or by the answers of the town.
    function foundSecret(key, t, words) {
      const built = w.landmarks.built[key]
      if (!built || built.secret) return
      built.secret = t
      broadcast('✨ ' + words + '! Buff đặc biệt cho cả phố: ' + landmark.special(key) + '.', npc('police'), 'airProject')
    }
    // The goal grows with the town: so many right answers for every resident with a home who came by this week.
    // A small town still needs a few people.
    const quizGoal = () => Math.max(5, users.filter((u) => !u.test && !u.gone && status(u) === 'resident' && Date.now() - u.seen < 7 * DAY).length) * w.cfg.landmarkQuizEach
    const quizDone = (key) => landmark.points(w.landmarks, key) >= quizGoal()
    const quizWords = (key) => 'Cả phố đã đủ ' + quizGoal() + ' điểm đố vui về ' + landmark.kinds[key].name
    // Questions about the landmark on the plot. No clock: looking things up is welcome.
    function quizLandmark(u, b, t) {
      const state = w.landmarks, key = state?.spot, list = key && landmarkQuiz[key]
      check(list, 'Chưa có landmark nào để đố vui.')
      const ask = () => {
        const left = landmark.open(state, key, u.id, w.date, w.cfg.landmarkQuizDaily)
        if (!left.length) return delete u.landmarkAsk, null
        if (u.landmarkAsk?.key !== key || !left.includes(u.landmarkAsk.q)) {
          const order = [0, 1, 2, 3]
          for (let i = 3; i; i--) { const j = rand(i + 1); [order[i], order[j]] = [order[j], order[i]] }
          u.landmarkAsk = { key, q: left[0], order }
        }
        const { q, order } = u.landmarkAsk
        return { key, q, text: list[q][0], options: order.map((i) => list[q][1][i]) }
      }
      if (b.a === 'landmarkAsk') return { feedback: '', quiz: { next: ask() } }
      const now = u.landmarkAsk
      check(now && now.key === key && now.q === b.q && landmark.open(state, key, u.id, w.date, w.cfg.landmarkQuizDaily).includes(now.q), 'Câu đố đã đổi. Hãy mở lại.')
      const right = now.order[integer(b.pick, 0, 3)] === 0, [, [answer], more] = list[now.q]
      const mine = (((state.quiz ||= {})[key] ||= {})[u.id] ||= { right: [], wrong: [], day: 0, today: 0 })
      if (mine.day !== w.date) Object.assign(mine, { day: w.date, wrong: [], today: 0 })
      mine.today = (mine.today || 0) + 1
      mine[right ? 'right' : 'wrong'].push(now.q)
      delete u.landmarkAsk
      const tem = right ? w.cfg.landmarkQuizTem : 0
      u.coins += tem
      if (quizDone(key)) foundSecret(key, t, quizWords(key))
      // After a wrong pick the answer stays secret: finding it out is the point of the game.
      return { feedback: '', quiz: { right, ...(right && { answer, more }), tem, next: ask() } }
    }
    function raiseLandmark(u, b, t) {
      const state = (w.landmarks ||= { spot: null, term: null, built: {}, sites: {} })
      const call = (now, key, words) => broadcast('🏗️ ' + words + ' ' + nameOf(key, now.level) + '! Cần ' + now.need.tem.toLocaleString('vi-VN') + ' tem và ' + now.need.work + ' công. Khi xong: ' + landmark.say(key, now.level) + '.', npc('police'), 'airProject')
      // The plan is on the map itself, so the chief decides from anywhere.
      if (b.a === 'landmarkPick' || b.a === 'landmarkUpgrade') check(u.id === w.chief, 'Chỉ khu phố trưởng đương nhiệm được quyết định landmark.')
      if (b.a === 'landmarkPick') {
        const { key } = b
        check(landmark.known(key), 'Không có landmark này.')
        check(state.spot !== key, landmark.kinds[key].name + ' đang ở giữa khu phố rồi.')
        check(picksLeft(state), 'Nhiệm kỳ này bạn đã hết lượt chọn landmark.')
        const busy = landmark.held(state, t, w.cfg)
        check(!busy, () => nameOf(state.spot, busy.level) + ' đã góp được ' + Math.floor(landmark.given(busy) * 100) + '%. Hãy cùng cả phố xây xong rồi mới đổi.')
        restSite(state, t)
        state.spot = key
        wakeSite(state, t)
        state.picks = state.term === termNow() ? (state.picks ?? 1) + 1 : 1
        state.term = termNow()
        const level = landmark.level(state, key)
        if (level) broadcast('🏛️ ' + nameOf(key, level) + ' về giữa khu phố! Cả phố được: ' + landmark.kinds[key].opens.slice(0, level).map((_, i) => landmark.say(key, i + 1)).join(', ') + '.', npc('police'), 'airProject')
        else call(state.sites[key] || openSite(state, key, 1, t), key, 'Xây')
        openLandmark(t)
        return (level ? 'Đã đặt ' : 'Đã khởi công ') + landmark.kinds[key].name + ' ở giữa khu phố.'
      }
      if (b.a === 'landmarkUpgrade') {
        const key = state.spot, level = landmark.level(state, key)
        check(level, 'Cần một landmark đã xây xong ở giữa khu phố.')
        check(!state.sites[key], 'Landmark đang được nâng cấp.')
        const renew = level === landmark.MOST
        check(b.level <= landmark.MOST && (!renew || !state.built[key].secret), 'Landmark đã đạt cấp cao nhất.')
        check(b.level === (renew ? level : level + 1), 'Landmark vừa thay đổi. Hãy mở lại trang.')
        const now = openSite(state, key, b.level, t)
        if (renew) {
          broadcast('🏗️ Trùng tu ' + nameOf(key, level) + ' để tìm buff đặc biệt! Cần ' + now.need.tem.toLocaleString('vi-VN') + ' tem và ' + now.need.work + ' công. Câu đố: ' + landmark.secrets[key][0], npc('police'), 'airProject')
          return 'Đã huy động cả phố trùng tu ' + landmark.kinds[key].name + '.'
        }
        call(now, key, 'Nâng cấp')
        return 'Đã huy động cả phố nâng cấp ' + landmark.kinds[key].name + '.'
      }
      if (b.a === 'landmarkWork' && u.build) {
        check(t >= u.build.end, 'Ca làm chưa xong.')
        const { key, level } = u.build, now = state.sites[key], wage = w.cfg.landmarkWage
        delete u.build
        u.coins += wage
        // The site may have filled up in the meantime. The pay stays.
        if (now?.level !== level || now.work >= now.need.work) return 'Công trình đã đủ công. Bạn vẫn nhận ' + wage + ' tem.'
        const extra = addWork(u, now, 1, t, 'slow')
        openLandmark(t)
        return 'Đã góp 1 công cho ' + nameOf(key, level) + '. Nhận ' + wage + ' tem.' + extra
      }
      // The end of a short game. Its moves are played again here, so nobody can send a score.
      if (b.a === 'landmarkPlayed') {
        const round = u.buildRound
        check(round && round.id === b.id && t < round.end, 'Lượt đã kết thúc. Mời chơi lại.')
        check(Array.isArray(b.log) && b.log.length <= 300)
        check(building.over(round.game, round.seed, b.log, t - round.start + 1500), 'Lượt chơi chưa kết thúc.')
        const { points, max } = building.play(round.game, round.seed, b.log), now = state.sites[round.key]
        delete u.buildRound
        const got = building.shifts(round.game, points, round.seed), wage = w.cfg.landmarkWage * got
        u.coins += wage
        const build = { points, max, got }
        if (now?.level !== round.level || now.work >= now.need.work) return { feedback: 'Công trình đã đủ công. Bạn vẫn nhận ' + wage + ' tem.', build }
        const extra = addWork(u, now, got, t, got === 3 && 'perfect')
        openLandmark(t)
        return { feedback: points + '/' + max + ' điểm · Góp ' + got + ' công cho ' + nameOf(round.key, round.level) + '. Nhận ' + wage + ' tem.' + extra, build }
      }
      const key = state.spot, now = landmark.site(state)
      check(now, 'Chưa có landmark nào đang xây.')
      const name = nameOf(key, now.level)
      if (b.a === 'landmarkGoods') {
        const worth = landmark.goods[b.k]
        check(typeof b.k === 'string' && Object.hasOwn(landmark.goods, b.k), 'Công trình không cần món này.')
        const room = now.need.tem - now.given
        check(room > 0, 'Công trình đã đủ tem và vật liệu.')
        const mine = u.items.filter((o) => o.k === b.k && !o.worn && !o.signed && !R.isSouvenir(o)), n = Math.min(integer(b.n, 1, 999), Math.ceil(room / worth))
        check(mine.length >= n, 'Bạn không đủ món này trong túi.')
        const gone = new Set(mine.slice(0, n).map((o) => o.id)), add = Math.min(room, n * worth)
        for (const id of gone) forget(u.items.find((o) => o.id === id))
        u.items = u.items.filter((o) => !gone.has(o.id))
        now.given += add
        now.last = t
        ;(now.by[u.id] ||= [0, 0])[0] += add
        const { goods } = (now.tally ||= landmark.newTally())
        goods[b.k] = (goods[b.k] || 0) + n
        const extra = thank(u, now)
        filled(now, t)
        openLandmark(t)
        return 'Đã góp ' + n + ' ' + R.goods[b.k][0].toLowerCase() + ', tính ' + add + ' tem.' + extra
      }
      if (b.a === 'landmarkPlay') {
        check(now.work < now.need.work, 'Công trình đã đủ công.')
        check(typeof b.game === 'string' && Object.hasOwn(building.games, b.game), 'Không có trò này.')
        check(!(u.buildRound?.end > t), 'Bạn đang chơi một lượt khác.')
        check(turnsLeft(u, 'landmark'), 'Hôm nay bạn đã góp công đủ lượt. Mai quay lại nhé.')
        useTurn(u, 'landmark')
        u.buildRound = { id: uid(), game: b.game, key, level: now.level, start: t, end: t + building.games[b.game].time + 10000, seed: rand(1e9) }
        return building.games[b.game].name + ' bắt đầu!'
      }
      if (b.a === 'landmarkWork') {
        check(now.work < now.need.work, 'Công trình đã đủ công.')
        check(turnsLeft(u, 'landmark'), 'Hôm nay bạn đã làm đủ ca. Mai quay lại nhé.')
        useTurn(u, 'landmark')
        u.build = { key, level: now.level, end: t + landmark.shift(w.cfg, attributes(u)[1]) }
        return 'Đã vào ca xây ' + name + '. Hết giờ quay lại nhận công.'
      }
      const left = now.need.tem - now.given
      check(left > 0, 'Công trình đã đủ tem.')
      const amount = Math.min(integer(b.amount, 1, 1000000), left)
      let extra = ''
      if (b.a === 'landmarkFund') {
        spend(u, amount, 'Xây ' + name)
        ;(now.tally ||= landmark.newTally()).budget += amount
      }
      else {
        pay(u, amount)
        ;(now.by[u.id] ||= [0, 0])[0] += amount
        u.month.donate += amount
        award(u, donationBadge, amount)
        if (w.chief === u.id) best(u, 2, u.month.donate)
      }
      now.given += amount
      now.last = t
      if (b.a === 'landmarkGive') extra = thank(u, now)
      filled(now, t)
      openLandmark(t)
      return (b.a === 'landmarkFund' ? 'Đã chi ' : 'Đã góp ') + amount.toLocaleString('vi-VN') + ' tem xây ' + name + '.' + extra
    }
    // The festival square: one thing a day from each resident. Every step the town reaches pays all who brought something.
    function festivalGive(u, b, t) {
      check(u.area === 28, 'Hãy đến Quảng trường lễ hội.')
      const now = commons.occasion(gameTime(t), w.show), theme = commons.themes[now.key]
      check(b.id === now.id, 'Quảng trường vừa đổi sang dịp mới. Hãy mở lại trang.')
      const kind = integer(b.kind, 0, theme.gifts.length - 1)
      check(turnsLeft(u, 'festival'), 'Hôm nay bạn đã góp rồi. Mai quay lại nhé.')
      if (w.festival?.id !== now.id) w.festival = { id: now.id, key: now.key, count: 0, by: {}, paid: {}, items: [] }
      const f = w.festival, before = commons.steps(f.count, w.cfg)
      useTurn(u, 'festival')
      f.count++
      f.by[u.id] = (f.by[u.id] || 0) + 1
      f.items.push([u.id, kind])
      // The square has room for so many; the oldest make way, the count stays.
      if (f.items.length > 40) f.items.shift()
      u.coins += w.cfg.festivalWage
      const step = commons.steps(f.count, w.cfg)
      let mine = 0
      // Who comes later still gets the steps already reached.
      for (const v of users) {
        if (!f.by[v.id] || v.gone) continue
        let sum = 0
        for (let n = (f.paid[v.id] || 0) + 1; n <= step; n++) {
          sum += commons.reward(n, w.cfg)
          if (n === commons.STEPS) awardItem(v, item(theme.treat))
        }
        f.paid[v.id] = Math.max(step, f.paid[v.id] || 0)
        if (!sum) continue
        v.coins += sum
        if (v === u) mine = sum
        else inform(v, 'daily', theme.icon + ' ' + theme.goals[step - 1] + '! Bạn đã góp tay nên nhận ' + sum + ' tem' + (step === commons.STEPS ? ' và ' + R.goods[theme.treat][0].toLowerCase() : '') + '.')
      }
      if (step > before) broadcast(theme.icon + ' ' + theme.goals[step - 1] + '! Quảng trường lễ hội đã đủ ' + f.count + ' món góp, ai góp cũng có quà.', npc('police'), 'airFestival')
      return 'Đã góp ' + theme.gifts[kind].toLowerCase() + '. Nhận ' + (w.cfg.festivalWage + mine) + ' tem' + (mine ? ', gồm quà mốc chung.' : '.')
    }
    // The shared garden: a bed for each resident. Neighbours water each other's plants.
    function gardening(u, b, t) {
      check(u.area === 29, 'Hãy đến Vườn chung.')
      const beds = (w.garden ||= {}), own = beds[u.id]
      if (b.a === 'gardenSow') {
        check(commons.known(b.k), 'Không có loại hạt này.')
        check(!own, 'Luống của bạn đang có cây.')
        const crop = commons.crops[b.k]
        pay(u, crop.seed)
        beds[u.id] = { k: b.k, at: t, drops: 0, day: null, by: [] }
        return 'Đã gieo ' + crop.name.toLowerCase() + '. Nhờ hàng xóm tưới giúp để cây lớn nhanh nhé.'
      }
      if (b.a === 'gardenPick') {
        check(own, 'Luống của bạn đang trống.')
        check(commons.ready(own, w.cfg) <= t, 'Cây chưa chín.')
        const crop = commons.crops[own.k]
        delete beds[u.id]
        if (crop.flower) return 'Đã hái ' + crop.name.toLowerCase() + '.' + pluck(u, crop.flower)
        const n = commons.gain(own.k, w.cfg)
        u.coins += n
        return 'Đã thu hoạch ' + crop.name.toLowerCase() + '. Nhận ' + n + ' tem.'
      }
      const host = person(b.id), bed = host && !host.gone && beds[host.id]
      check(bed, 'Luống này đang trống.')
      check(commons.ready(bed, w.cfg) > t, 'Cây đã chín rồi.')
      check(bed.drops < commons.MOST, 'Luống này đã đủ nước.')
      if (bed.day !== w.date) { bed.day = w.date; bed.by = [] }
      check(!bed.by.includes(u.id), 'Hôm nay bạn đã tưới luống này rồi.')
      // Your own bed takes no turn and pays nothing.
      if (host !== u) {
        check(turnsLeft(u, 'garden'), 'Hôm nay bạn đã tưới giúp đủ lượt.')
        useTurn(u, 'garden')
        u.coins += w.cfg.gardenWage
      }
      bed.by.push(u.id)
      bed.drops++
      return host === u ? 'Đã tưới luống của bạn.' : 'Đã tưới giúp ' + host.name + '. Nhận ' + w.cfg.gardenWage + ' tem.'
    }
    // Cuts the ribbon once money, shifts and days are all there. A site that is not on the plot waits.
    function openLandmark(t) {
      const state = w.landmarks, now = landmark.site(state)
      if (!now || !landmark.ready(now, t)) return false
      const key = state.spot, names = landmark.honours(now).map((id) => person(id)?.name).filter(Boolean).slice(0, 5), chief = person(w.chief)?.name || ''
      const old = state.built[key], found = !old?.secret && landmarkSecrets.solved(key, now, Object.fromEntries(Object.keys(now.by).map((id) => [id, person(+id) && person(+id).hair === 0])))
      state.built[key] = { level: now.level, at: t, chief, names, tries: (old?.tries || 0) + 1, ...(old?.secret && { secret: old.secret }) }
      delete state.sites[key]
      broadcast('🎉 Khánh thành ' + nameOf(key, now.level) + '!' + (old?.level === now.level ? '' : ' Mở buff cho cả phố: ' + landmark.say(key, now.level) + '.') + (names.length ? ' Ghi công: ' + names.join(', ') + '.' : ''), npc('police'), 'airProject')
      if (found) foundSecret(key, t, 'Cả phố đã giải được nhiệm vụ ẩn của ' + landmark.kinds[key].name + ': ' + landmarkSecrets.answer(key))
      else if (quizDone(key)) foundSecret(key, t, quizWords(key))
      return true
    }
    function seasonalAction(u, b, t) {
      const site = square.yardObjects.find(o => o.id === 'well')
      check(u.area === 9 && Math.hypot(u.x - site.atX, u.y - site.atY) <= 48, 'Hãy đến giữa sân khu phố.')
      const game = gameTime(t)
      if (b.a === 'festival') {
        const event = seasons.today(game, w.show).find(e => e.start === b.start)
        check(event, 'Sự kiện đã kết thúc.')
        u.festivals ||= {}
        check(u.festivals[event.name] !== event.start, 'Bạn đã nhận quà dịp này.')
        const gift = item(event.item)
        awardItem(u, gift)
        u.festivals[event.name] = event.start
        u.coins += w.cfg.festivalGift
        return event.name + ' · +' + w.cfg.festivalGift + ' tem và ' + label(gift) +
          (u.items.includes(gift) ? '.' : ' (trong đồ chờ nhận).')
      }
      const round = u.seasonRound
      if (b.a === 'seasonPlay') {
        check(round && round.id === b.id && t < round.end, 'Lượt đã kết thúc. Mời chơi lại.')
        const { key, seed } = round
        check(center.valid(key, b.log))
        // Nobody can send moves from the future. A small allowance covers a slow connection.
        check(t - round.start + 1500 >= (b.log.length ? b.log[b.log.length - 1][0] : 0), 'Lượt chơi chưa kết thúc.')
        const { points } = center.play(key, seed, b.log), stars = center.stars(key, seed, points)
        delete u.seasonRound
        const amount = stars * (w.cfg.centerStar + landmark.bonus(w.landmarks, 'star')) * power(u, 'dragonPack')
        u.coins += amount
        rollTops(gameTime(t))
        const year = w.centerTops.year.from
        if (u.centerYear?.from !== year) u.centerYear = { from: year, best: {} }
        const own = points > (u.centerYear.best[key] || 0)
        if (own) u.centerYear.best[key] = points
        // The longest list this result leads, for the words on the score card.
        let lead
        for (const [span, top] of Object.entries(w.centerTops)) {
          if (points <= (top.best[key]?.points || 0)) continue
          top.best[key] = { id: u.id, points }
          lead = span
        }
        return { feedback: points + ' điểm · ' + stars + '/3 sao · +' + amount + ' tem' + wonChest(u, (w.cfg.boxGame * stars) / 3), center: { points, stars, amount, own: own && points > 0, lead } }
      }
      const key = seasons.center(game, w.show)
      check(key === 'well' ? b.a === 'well' : b.a === 'seasonStart' && key === b.key, 'Sân đã đổi trò. Hãy mở lại điểm vui chơi.')
      check(!u.well && !(round?.end > t), 'Bạn đang chơi một lượt khác.')
      check(turnsLeft(u, 'well'), 'Đã hết lượt chơi giữa sân hôm nay. Mai quay lại nhé.')
      if (key === 'well') square.wishingWell.start(u, t, b.at)
      else u.seasonRound = { id:uid(), key, start:t, end:t+center.games[key].time+10000, seed:rand(1e9) }
      useTurn(u, 'well')
      earn(u, 'Một xu, một điều ước')
      return key === 'well' ? 'Đã thả 1 tem.' : seasons.sites[key][1] + ' bắt đầu!'
    }
    // Each guest has a collection of its own. The others are put aside, so an event opened by a GM never wipes one.
    function meetGuest(u, host) {
      if (!host || u.event?.id === host.id) return
      const aside = (u.eventBags ||= [])
      if (u.event) aside.unshift(u.event)
      const i = aside.findIndex((e) => e.id === host.id)
      u.event = i < 0 ? { id: host.id, have: {} } : aside.splice(i, 1)[0]
      aside.length = Math.min(4, aside.length)
    }
    // Holiday guests: a gift a day, trips of three games, and a collection to finish.
    function eventAction(u, b, t) {
      const host = events.host(gameTime(t), w.show)
      check(host, 'Khách mời sự kiện đã rời phố.')
      check(u.area === 9 && Math.hypot(u.x - events.spot.atX, u.y - events.spot.atY) <= 60, 'Hãy đến gặp ' + host.name + ' ở biên trên sân, cạnh biển tên phố.')
      meetGuest(u, host)
      const mine = u.event
      const total = host.pieces.length
      const missing = () => host.pieces.map((_, i) => i).filter((i) => !mine.have[i])
      const names = (list) => list.map((i) => host.pieces[i][0]).join(', ')
      const collect = (count) =>
        Array.from({ length: count }, () => {
          const left = missing()
          const i = left.length && rand(100) < 60 ? pick(left) : rand(total)
          mine.have[i] = (mine.have[i] || 0) + 1
          return i
        })
      if (b.a === 'eventGift') {
        check(mine.gift !== w.date, 'Bạn đã nhận quà hôm nay. Mai quay lại nhé.')
        mine.gift = w.date
        u.coins += w.cfg.eventGift
        const got = collect(1)
        return { feedback: host.name + ' tặng bạn ' + w.cfg.eventGift + ' tem và ' + names(got) + '!', event: { got } }
      }
      if (b.a === 'eventStart') {
        check(!mine.round, 'Bạn đang chơi dở một chuyến.')
        check(turnsLeft(u, 'event'), 'Đã hết lượt hôm nay. Mai quay lại nhé.')
        useTurn(u, 'event')
        mine.round = { id: uid(), seed: rand(1e9), stage: 0, stars: [], at: t }
        return ''
      }
      if (b.a === 'eventStage') {
        const round = mine.round
        check(round && round.id === b.id && round.stage === b.stage, 'Chặng này đã kết thúc.')
        check(events.trips.valid(b.log))
        const kind = host.stages[round.stage]
        // Nobody can send moves from the future. A small allowance covers a slow connection.
        const seed = events.seedOf(round), spent = events.trips.spent(kind, seed, b.log, host.key)
        check(t - round.at + 1500 >= spent, 'Chặng chơi chưa kết thúc.')
        const stars = events.trips.score(kind, seed, b.log, host.key)
        round.stars.push(stars)
        round.stage++
        round.at = t
        const text = events.game(host, kind).name + ' · ' + stars + '/3 sao'
        if (round.stage < host.stages.length) return { feedback: text + '. Sang chặng tiếp theo nào!', event: { stars } }
        const sum = round.stars.reduce((n, v) => n + v, 0)
        const coins = sum * w.cfg.eventStar
        delete mine.round
        u.coins += coins
        friends.joined(u, 'event')
        const got = collect(events.pieceGain(sum, host.stages.length * 3))
        return {
          feedback: text + '. Cả chuyến ' + sum + '/' + host.stages.length * 3 + ' sao · +' + coins + ' tem' + (got.length ? ' và ' + names(got) : '') + '!' + (chance((w.cfg.festBox * sum) / (host.stages.length * 3)) ? wonBox(u, host.key) : ''),
          event: { stars, sum, got },
        }
      }
      if (b.a === 'eventSwap') {
        const want = integer(b.piece, 0, total - 1)
        check(!mine.have[want], 'Bạn đã có món này.')
        check(events.spare(mine.have) >= w.cfg.eventSwap, 'Cần ' + w.cfg.eventSwap + ' món dư để đổi.')
        for (let n = 0; n < w.cfg.eventSwap; n++) {
          const most = Object.keys(mine.have).reduce((a, k) => (mine.have[k] > mine.have[a] ? k : a))
          mine.have[most]--
        }
        mine.have[want] = 1
        return { feedback: 'Đã đổi được ' + host.pieces[want][0] + '!', event: { got: [want] } }
      }
      check(!missing().length, 'Bộ sưu tập chưa đủ.')
      check(!mine.done, 'Bạn đã nhận thưởng bộ sưu tập.')
      mine.done = true
      u.coins += w.cfg.eventSet
      const prize = item(host.prize)
      awardItem(u, prize)
      // At Tết it is always the animal of the year.
      const kin = Object.keys(R.festive).filter((k) => R.festive[k][3] === host.key)
      const friend = item(host.key === 'tet' ? kin[events.zodiac(gameTime(t))] : pick(kin), 3)
      petRecord(friend)
      awardItem(u, friend)
      // A second whole collection, another year, is worth a diamond.
      medal(u, host.title, u.awards[host.title] >= 4 ? 5 : 4)
      const extra = wonBox(u, host.key)
      return 'Trọn bộ ' + total + ' món! +' + w.cfg.eventSet + ' tem, ' + label(friend) + (u.items.includes(friend) ? '' : ' (trong đồ chờ nhận)') + ' và ' + label(prize) + (u.items.includes(prize) ? '' : ' (trong đồ chờ nhận)') + extra + '.'
    }
    function wellPrize(u) {
      const o = item(pick(['cake', 'apple', 'kibble', 'pearl', 'hat', 'wood', 'bronze', 'lotus']))
      awardItem(u, o)
      const queued = !u.items.includes(o)
      return {
        k: o.k,
        id: o.id,
        text:
          'Giếng tặng bạn ' +
          label(o) +
          '! ' +
          (queued ? 'Túi đầy, quà đang ở mục đồ chờ nhận.' : 'Đã cất vào túi.'),
      }
    }
    // Daily limits that keep endless clicking from replacing the rest of the town.
    const turnsLeft = (u, key) =>
      Math.max(0, w.cfg[key + 'Turns'] + power(u, 'retroWatch', 0) + landmark.bonus(w.landmarks, key) - (u.turns?.day === w.date ? u.turns[key] || 0 : 0))
    function useTurn(u, key) {
      if (u.turns?.day !== w.date) u.turns = { day: w.date }
      u.turns[key] = (u.turns[key] || 0) + 1
    }
    // The fair's best of the day: points at the ring stall, the longest list, right answers.
    function today(u) {
      if (u.fair?.day !== w.date) u.fair = { day: w.date }
      return u.fair
    }
    function fairBest(u, game, n) {
      const mine = today(u)
      if (n <= (mine[game] || 0)) return ''
      mine[game] = n
      if (w.fair?.day !== w.date) w.fair = { day: w.date }
      const top = w.fair[game]
      if (top && n <= top.n) return ''
      const taken = top && top.id !== u.id
      w.fair[game] = { id: u.id, n }
      return taken ? ' Bạn đang dẫn đầu hôm nay!' : ''
    }
    // Everybody gets the same questions on the same day, with the answers in their own order.
    const quizOf = (u) => trivia[u.trivia.q]
    const triviaLeft = (u) => turnsLeft(u, 'trivia')
    function askTrivia(u, t) {
      check(trivia.length)
      if (u.trivia?.day !== w.date) u.trivia = { day: w.date, n: 0, right: 0 }
      const v = u.trivia
      if (v.end) return 'Trả lời câu này đã nhé.'
      check(triviaLeft(u), 'Hôm nay Sóc hết câu đố rồi. Mai ghé nhé!')
      const order = [0, 1, 2, 3]
      for (let i = 3; i; i--) {
        const k = rand(i + 1)
        ;[order[i], order[k]] = [order[k], order[i]]
      }
      Object.assign(v, { q: (w.date * w.cfg.triviaTurns + v.n) % trivia.length, order, end: t + 20000, last: undefined })
      return ''
    }
    function answerTrivia(u, b, t) {
      const v = u.trivia
      check(v?.day === w.date && v.end, 'Chưa có câu hỏi.')
      const [question, answers, more] = quizOf(u)
      const late = t > v.end + 1500
      const pick = late || b.pick === null ? -1 : integer(b.pick, 0, 3)
      const ok = pick >= 0 && v.order[pick] === 0
      v.last = { question, answers: v.order.map((i) => answers[i]), right: v.order.indexOf(0), pick, more }
      v.end = v.order = undefined
      v.n++
      useTurn(u, 'trivia')
      if (!ok) return (pick < 0 ? 'Hết giờ! ' : 'Chưa đúng. ') + 'Đáp án là ' + answers[0] + '.'
      v.right++
      u.coins += w.cfg.triviaTem
      race.add('brain', u)
      const all = !triviaLeft(u) && v.right === v.n
      return 'Đúng rồi!' + (w.cfg.triviaTem ? ' +' + w.cfg.triviaTem + ' tem' : '') + (all ? ' · Đúng hết hôm nay' + pluck(u, 'lotus') + train(u, 2, t) : '') + fairBest(u, 'trivia', v.right)
    }
    function viewTrivia(u) {
      const v = u.trivia?.day === w.date ? u.trivia : { n: 0, right: 0 }
      return {
        n: v.n, right: v.right, last: v.last,
        now: v.end ? { question: quizOf(u)[0], answers: v.order.map((i) => quizOf(u)[1][i]), end: v.end } : undefined,
      }
    }
    function reward(key, u, score) {
      if (key === 'catch') {
        const best = w.petals?.day === w.date ? w.petals : null
        if (score) earn(u, 'Nhặt hoa ép vở')
        if (score && (!best || score > best.score)) w.petals = { day: w.date, id: u.id, score }
        const turns = u.petals?.day === w.date ? u.petals.turns : 0
        const { one, two } = square.yardGames.petals
        let flower = ''
        const amount =
          (turns >= w.cfg.petalTurns + power(u, 'retroWatch', 0) ? 0 : score >= two ? 2 : score >= one ? 1 : 0) *
          power(u, 'dragonPack')
        if (amount) {
          u.petals = { day: w.date, turns: turns + 1 }
          u.coins += amount
          flower = pluck(u, 'phoenix', score >= two ? 2 : 1)
        }
        return {
          amount,
          item: amount ? 'tem' : undefined,
          message:
            'Hứng được ' + score + ' điểm hoa phượng' +
            (amount ? ' · +' + amount + ' tem' + flower : score >= one ? ' · Hôm nay đã nhận đủ quà' : ' · Từ ' + one + ' điểm có quà') + '.',
        }
      }
      earn(u, key === 'dig' ? 'Nhà khảo cổ hố cát' : 'Sao đỏ trực nhật')
      if (!turnsLeft(u, key)) return { message: 'Làm tốt lắm! Hôm nay bạn đã nhận đủ quà ở đây.' }
      useTurn(u, key)
      const found = (o, message) => ({ item: o.k, grade: o.grade, message: message + wonKey(u, w.cfg.keyFind) })
      const pool = key === 'dig' ? w.sand : w.bin
      if (pool.length && chance(w.cfg.recovery)) {
        const i = rand(pool.length)
        space(u, pool[i].o)
        const d = pool.splice(i, 1)[0]
        receive(u, d)
        return found(d.o, 'Tìm lại được ' + label(d.o) + '!')
      }
      if (key === 'dig' && chance(w.cfg.relicDig / 10)) {
        const o = relicFor(u)
        awardItem(u, o)
        foundRelic(u, o, 'đào được')
        return found(o, 'Đào được ' + label(o) + '!')
      }
      const rates = w.cfg[key].slice(),
        boost = (Math.floor(attributes(u)[0] / 10) * w.cfg.mmRate) / 100
      for (let j = 5; j < rates.length; j++) {
        rates[0] -= rates[j] * boost
        rates[j] *= 1 + boost
      }
      let n = rand(1000000) / 10000
      const k = R.loot[rates.findIndex((r) => (n -= r) < 0)] || 'trash'
      if (k === 'tem') u.coins += power(u, 'dragonPack')
      else awardItem(u, item(k))
      return found({ k }, 'Tìm được ' + R.goods[k][0] + '!')
    }
    const yard = (server ? require('./explore') : exploration)(square, w, crypto, reward)
    function finish(e, buyer, at, extras = []) {
      const count = 1 + extras.length
      const l = lot(e.lot),
        seller = person(e.seller)
      if (l) {
        delete l.listing
        l.version++
      }
      if (e.hotel) {
        if (buyer) {
          if (buyer.hotelGuest) hidden(buyer, 17)
          l.owner = buyer.id
          l.end = gameTime(at) + 7 * DAY
          l.rates.fill(0)
          broadcast(buyer.name + ' được kinh doanh ' + l.name + ' trong 7 ngày.', npc('police'), 'airHotel')
        } else l.retry = gameTime(at) + HOUR
      } else {
        if (e.o) (buyer || seller).items.push(e.o, ...extras.map((x) => x.o))
        if (buyer) {
          if (l) {
            assign(l, buyer)
            l.purchased = e.price
          }
          if (sky.parts(gameTime(at)).hour < 9) award(seller, 24, 1, day(gameTime(at)))
          if (e.minutes >= 15 && at - e.lastBid <= 60000) award(buyer, 26)
          const customers = (seller.month.customers ||= [])
          if (!customers.includes(buyer.id)) customers.push(buyer.id)
          if (e.o) {
            w.prices[e.o.k] = e.price
            e.o.lastPrice = e.price
            for (const x of extras) x.o.lastPrice = e.price
            buyer.purchases ||= {}
            const earlier = seller.purchases?.[buyer.id]
            if (earlier?.day === w.date && earlier.key !== e.o.k) {
              hidden(seller, 18)
              hidden(buyer, 18)
            }
            buyer.purchases[seller.id] = { day: w.date, key: e.o.k }
          }
          const prev = seller.month.revenue
          seller.month.revenue += e.price * count
          const tax =
            Math.floor((seller.month.revenue * w.policy.market) / 100) -
            Math.floor((prev * w.policy.market) / 100)
          seller.coins += e.price * count - tax
          w.tax += tax
          const sold = (count > 1 ? count + ' × ' : '') + e.name
          inform(seller, 'trade', buyer.name + ' đã mua ' + sold + '. Bạn nhận ' + (e.price * count - tax) + ' tem.')
          if (e.end) inform(buyer, 'trade', 'Bạn đã thắng đấu giá ' + sold + ' với ' + e.price + ' tem.')
          say(
            'Chợ phố',
            buyer.name +
              ' đã mua ' +
              (count > 1 ? count + ' × ' : '') +
              e.name +
              ' của ' +
              seller.name +
              '.',
          )
        }
      }
      sales.splice(sales.indexOf(e), 1)
      for (const x of extras) sales.splice(sales.indexOf(x), 1)
    }
    function trade(u, b, now) {
      const e = sales.find((v) => v.id === b.id)
      check(e, 'Tin đã đóng.')
      const count = integer(b.count ?? 1, 1, 500)
      check(count === 1 || (e.o && !e.end && b.action === 'buy'), 'Chỉ mua nhiều món ở chợ.')
      if (b.action === 'cancel') {
        check(u.id === e.seller && !e.bidder)
        finish(e, null, now)
        return 'Đã rút tin.'
      }
      check(u.id !== e.seller && e.bidder !== u.id)
      if (e.o) space(u, e.o)
      if (e.lot && !e.hotel) canBuy(u)
      if (e.end) {
        check(b.action === 'bid')
        integer(b.price, e.price + (e.bidder ? e.step : 0),Number.MAX_SAFE_INTEGER)
        check((b.price-e.price)%e.step===0,'Hãy trả giá theo bước '+e.step+' tem.')
        pay(u, b.price)
        if (e.bidder) {
          person(e.bidder).coins += e.price
          if (e.bidder !== u.id) inform(person(e.bidder), 'trade', u.name + ' đã trả giá cao hơn bạn cho ' + e.name + '. Bạn được hoàn ' + e.price + ' tem.', 'auction')
        }
        e.price = b.price
        e.bidder = u.id
        e.lastBid = now
        return 'Đang giữ ' + e.price + ' tem cho phiên này.'
      }
      check(b.action === 'buy')
      check(b.price === undefined || b.price === e.price, 'Giá đã thay đổi. Hãy xem lại tin bán.')
      let extras = []
      if (count > 1) {
        const key = R.marketKey(e)
        extras = sales.filter((x) => x !== e && R.marketKey(x) === key).slice(0, count - 1)
        check(extras.length === count - 1, 'Số lượng đã thay đổi. Vui lòng xem lại chợ.')
        check(fits(u, [e.o, ...extras.map((x) => x.o)]), 'Túi không đủ chỗ cho số lượng đã chọn.')
      }
      pay(u, e.price * count)
      finish(e, u, now, extras)
      return 'Đã mua ' + (count > 1 ? count + ' × ' : '') + e.name + '.'
    }
    function list(u, b, now, o, l) {
      integer(b.minutes,0,1440)
      const step=b.minutes?integer(b.step??w.cfg.bidStep,w.cfg.bidStep):0
      const cost=landmark.listingFee(R.listingFee(b.minutes,w.cfg),w.landmarks)
      check(b.fee===undefined||b.fee===cost,'Phí đăng đã đổi. Hãy mở lại tin.')
      if(!o) check(l && l.owner === u.id && !l.listing && l.kind !== 'hotel')
      const price=integer(b.price)
      if(cost) fee(u,cost,true)
      const e = {
        id: uid(),
        seller: u.id,
        minutes: b.minutes,
        price, step, fee:cost,
        end: b.minutes ? now + b.minutes * 60000 : 0,
      }
      if (o) {
        e.o = o
        e.name = label(o)
        u.items.splice(u.items.indexOf(o), 1)
      } else {
        e.lot = l.id
        e.name = name(l) + (l.kind === 'flat' ? ' · ' + l.name : '')
        l.listing = e.id
        l.version++
      }
      sales.push(e)
      return 'Đã đăng ' + e.name + '.'
    }
    function housing(u, b, now) {
      if (b.a === 'social') {
        check(
          !home(u) && !u.social && u.coins < w.cfg.social,
          'Cần chưa có chỗ ở và số dư dưới ' + w.cfg.social + ' tem.',
        )
        pay(u, w.policy.social)
        u.social = true
        return 'Đã nhận nhà ở xã hội.'
      }
      if (b.a === 'leave') {
        check(u.social || staying(u))
        u.social = false
        for (const l of lots) l.leases = l.leases.filter((t) => t.id !== u.id)
        return 'Đã trả phòng.'
      }
      if (b.a === 'flat') {
        canBuy(u)
        check(standing('flat').length < w.cfg.flats, 'Chung cư đã hết căn mới. Hãy tìm căn đang bán lại.')
        const tower = integer(b.tower, 1, 999)
        const cost = R.discounted(w.cfg.flat, companion(u), 'property', w.cfg)
        check(b.price === cost)
        pay(u, cost)
        const num = (w.serial[tower] = (w.serial[tower] || 0) + 1)
        const l = addLot('flat', 'CC' + tower + '-' + num, 0, 0)
        assign(l, u)
        l.purchased = cost
        return 'Đã nhận căn ' + l.name
      }
      const l = lot(b.id)
      check(l && l.version === b.version && !l.listing, 'Thông tin nhà đã thay đổi. Hãy mở lại.')
      if (b.a === 'listHome') return list(u, b, now, null, l)
      if (b.a === 'sellHome') {
        const quote = R.homeQuote(l.kind, w.cfg)
        check(quote && l.owner === u.id, 'Bạn không sở hữu nhà này.')
        check(b.price === quote.offer, 'Giá thu mua đã thay đổi. Hãy xem lại báo giá.')
        check(b.confirm === true, 'Hãy xác nhận bán nhà.')
        // Furniture stays in the bag.
        // Certificates and cups come off the walls too.
        for (const o of u.items) delete o.placed
        for (const h of u.honours || []) { delete h.wall; delete h.shelf }
        const title = handBack(u, l, quote)
        u.coins += quote.offer
        return 'Đã bán ' + title + ' cho ' + npcIn('homes') + ' · +' + quote.offer.toLocaleString('vi-VN') + ' tem.'
      }
      if (b.a === 'swapHome') {
        const old = owner(u)
        check(old && !old.listing, 'Bạn cần sở hữu một căn nhà không đang rao bán.')
        check(!leading(u), 'Bạn đang dẫn giá một nhà ở phiên đấu giá. Hãy chờ phiên kết thúc.')
        check(!l.owner && l.sale > 0)
        const quote = R.homeQuote(old.kind, w.cfg)
        const cost = R.discounted(l.sale, companion(u), 'property', w.cfg)
        const more = cost - quote.offer
        check(more > 0, 'Chỉ đổi sang căn có giá cao hơn.')
        check(b.price === more, 'Số tem bù đã thay đổi. Hãy xem lại.')
        check(b.confirm === true, 'Hãy xác nhận đổi nhà.')
        pay(u, more)
        const title = handBack(u, old, quote)
        // Everything the resident had set up stays in its place in the new home.
        assign(l, u)
        l.purchased = cost
        return 'Đã đổi ' + title + ' lấy ' + name(l) + ' · bù ' + more.toLocaleString('vi-VN') + ' tem.'
      }
      if (b.a === 'buyHome') {
        canBuy(u)
        check(!l.owner && l.sale > 0)
        const cost = R.discounted(l.sale, companion(u), 'property', w.cfg)
        check(b.price === undefined || b.price === cost, 'Hãy kiểm tra lại giá nhà.')
        pay(u, cost)
        l.purchased = cost
        assign(l, u)
        return 'Đã sang tên ' + name(l)
      }
      if (b.a === 'rent') {
        const days = integer(b.days, 1, 365),
          until = gameTime(now) + days * DAY
        check(
          !home(u) && l.owner !== u.id && l.rates[b.room] > 0 && Number.isInteger(b.room),
          'Phòng không hợp lệ.',
        )
        check(!l.end || until <= l.end, 'Vượt thời hạn kinh doanh.')
        check(l.kind === 'public' || !l.leases.some((t) => t.room === b.room), 'Phòng đã có khách.')
        const total = l.rates[b.room] * days
        pay(u, total, person(l.owner))
        l.leases.push({ id: u.id, room: b.room, until, total, days })
        if (l.kind === 'hotel') {
          u.hotelGuest = true
          if (l.leases.length === l.rates.length) award(person(l.owner), 28, 1, l.end)
        }
        l.version++
        u.social = false
        return 'Đã trả trước ' + total + ' tem.'
      }
      check(l.owner === u.id)
      if (b.a === 'homeName') {
        check(l.kind !== 'hotel', 'Khách sạn đổi tên ở mục Biển hiệu.')
        const title = clean(b.name, 60)
        check(
          Array.from(title).length <= R.homeNameMax && !/[\x00-\x1f]/.test(title),
          'Tên nhà tối đa ' + R.homeNameMax + ' ký tự.',
        )
        if (title) l.title = title
        else delete l.title
        l.version++
        return title ? 'Đã đổi tên nhà thành ' + title + '.' : 'Đã dùng lại tên mặc định · ' + name(l) + '.'
      }
      if (b.a === 'hotelName') {
        check(l.kind === 'hotel' && clean(b.name, 24))
        l.name = clean(b.name, 24)
      } else {
        integer(b.room, 0, l.rates.length - 1)
        l.rates[b.room] = integer(b.price, 0, 9999)
      }
      l.version++
      return 'Đã cập nhật.'
    }
    function month() {
      return {
        work: 0,
        wins: 0,
        prize: 0,
        correct: 0,
        exercise: 0,
        reminders: 0,
        revenue: 0,
        picks: [],
        donate: 0,
        speaker: 0,
      }
    }
    function townStats(active) {
      const owners = new Set(),
        tenants = new Set()
      for (const lot of lots) {
        if (lot.owner && lot.kind !== 'hotel') owners.add(lot.owner)
        for (const lease of lot.leases) tenants.add(lease.id)
      }
      const stats = {
        month: date(w.date).slice(0, 7),
        residents: users.filter((u) => !u.gone).length,
        online: active,
        male: 0,
        female: 0,
        couples: 0,
        checkedIn: 0,
        owners: 0,
        tenants: 0,
        social: 0,
        shelter: 0,
        work: 0,
        donations: 0,
        lotteryDonations: w.fund,
        monthWork: 0,
        monthDonations: 0,
        donors: 0,
        revenue: 0,
        exercise: 0,
        correct: 0,
      }
      for (const u of users) {
        if (u.gone) continue
        stats[u.hair === 1 ? 'female' : 'male']++
        if (u.partner && u.id < u.partner) stats.couples++
        if (u.day === w.date) stats.checkedIn++
        if (owners.has(u.id)) stats.owners++
        else if (tenants.has(u.id)) stats.tenants++
        else if (u.social) stats.social++
        else stats.shelter++
        stats.work += u.workCount || 0
        // Badge progress includes both donation funds, even after payouts.
        stats.donations += u.progression?.[donationBadge] || 0
        stats.monthWork += u.month.work
        stats.monthDonations += u.month.donate
        if (u.month.donate) stats.donors++
        stats.revenue += u.month.revenue
        stats.exercise += u.month.exercise
        stats.correct += u.month.correct
      }
      return stats
    }
    function meetingOpened(m) {
      eventNotice('airMeeting', 'Loa phường', '📣 Họp khu phố bắt đầu: “' + m.topic + '”. Mời bà con vào chỗ và biểu quyết!')
    }
    function meetingClosed(m, result, yes, no) {
      for (const id of Object.keys(m.votes)) {
        const u = users.find((x) => x.id === +id)
        // One meeting a day counts, so calling many meetings brings nothing.
        if (!u || u.meetingDay === w.date) continue
        u.meetingDay = w.date
        u.month.meet = (u.month.meet || 0) + w.cfg.meetingPoints
        earn(u, 'Đi họp có trà đá')
      }
      // Everybody still in place when the meeting closes is in the picture.
      const crowd = m.guests.map((id) => users.find((x) => x.id === id)).filter((u) => u && !u.rehab && council.near(u))
      friends.together(crowd.map((u) => u.id), 'meeting')
      const at = gameTime(m.end)
      if (crowd.length)
        feast.photograph(w, {
          id: uid(),
          kind: 'meeting',
          day: date(day(at)),
          at,
          topic: m.topic,
          verdict: result,
          yes,
          no,
          host: crowd.some((u) => u.id === m.host) ? portrait(person(m.host)) : null,
          guests: crowd.filter((u) => u.id !== m.host).map(portrait),
        })
      broadcast(
        'Kết quả họp khu phố · “' + m.topic + '”: ' + result + ' (' + yes + ' đồng ý, ' + no + ' không).',
        npc('police'),
        'airMeeting',
      )
    }
    // One resident's view of the chief, from -1 (one star) to +1 (five stars).
    function leaning(u) {
      if (!u.reviews?.length) return 0
      const all = u.reviews.flat()
      return (all.reduce((a, n) => a + n, 0) / all.length - 3) / 2
    }
    function score(u) {
      const m = u.month
      const work = Math.min(w.weights.workMax, w.weights.workWeight * m.work),
        training = Math.min(w.weights.practiceMax, m.correct + 2 * m.exercise + m.reminders + (m.meet || 0))
      const luck = Math.min(w.weights.luckMax, 2 * m.wins + Math.floor(m.prize / 100))
      const approval = w.chief === u.id ? Math.round(users.reduce((a, x) => a + leaning(x), 0)) : 0
      const pet = buff(u, 'citizen')
      return { work, training, luck, approval, pet, total: work + training + luck + approval + pet }
    }
    function ranking(a, b) {
      const x = score(a),
        y = score(b)
      return y.total - x.total || y.work - x.work || y.training - x.training || a.tie - b.tie
    }
    function election(d) {
      const voters = users.filter((u) => status(u) !== 'shelter')
      if (voters.length < 2) {
        w.election = null
        return
      }
      const candidates = voters
        .slice()
        .sort(ranking)
        .slice(0, Math.min(5, Math.max(2, Math.ceil((voters.length * w.weights.votePercent) / 100))))
      w.election = {
        voters: voters.map((u) => u.id),
        candidates: candidates.map((u) => ({ id: u.id, policy: u.policy, points: score(u).total })),
        lock: Date.UTC(+d.slice(0, 4), +d.slice(5, 7), 0) - 7 * HOUR,
      }
      broadcast('Đã mở bầu cử. Ghé bảng tin để xem cam kết và đổi phiếu.', npc('police'), 'airElection')
    }
    const mustVote = (u) =>
      !!(w.election && !w.election.locked && w.election.voters.includes(u.id) && !u.vote)
    function draw() {
      let number = [1, 2, 3].map(() => 1 + rand(9)).join('')
      // A small town would wait for months, so on Sundays the number is drawn among the tickets sold.
      // Not for one or two buyers, who would only be collecting the fund.
      if (w.cfg.lottoSunday && R.isSunday(date(w.drawDay)) && new Set(w.tickets.map((x) => x.id)).size >= w.cfg.lottoBuyers) {
        let n = rand(w.tickets.reduce((a, t) => a + t.count, 0))
        number = w.tickets.find((t) => (n -= t.count) < 0).number
      }
      const pool = w.dailyPool + (+date(w.drawDay).slice(-2) <= w.extra ? 1 : 0) + w.carry + w.fund
      const total = pool + w.tickets.reduce((a, t) => a + t.price * t.count, 0)
      const winners = w.tickets.filter((t) => t.number === number)
      const count = winners.reduce((a, t) => a + t.count, 0)
      // Two digits in the right place win a small prize. Together these never take more than half the fund.
      const close = w.tickets.filter((t) => [0, 1, 2].filter((i) => t.number[i] === number[i]).length === 2)
      const near = close.reduce((a, t) => a + t.count, 0),
        nearEach = near ? Math.min(w.cfg.lottoSmall, Math.floor(total / 2 / near)) : 0
      const lucky = new Map()
      if (nearEach)
        for (const t of close) {
          const u = person(t.id)
          u.coins += nearEach * t.count
          u.month.prize += nearEach * t.count
          race.add('luck', u, t.count)
          lucky.set(u.id, (lucky.get(u.id) || 0) + nearEach * t.count)
        }
      const main = total - near * nearEach,
        each = count ? Math.floor(main / count) : 0
      const prizes = new Map()
      for (const t of winners) {
        const u = person(t.id)
        u.coins += each * t.count
        u.month.prize += each * t.count
        if (!prizes.has(u.id)) {
          u.month.wins++
          award(u, 35)
        }
        race.add('luck', u, t.count)
        prizes.set(u.id, (prizes.get(u.id) || 0) + each * t.count)
        if (number === '777') hidden(u, 4)
      }
      w.results.unshift({ date: date(w.drawDay), number, total, count, each, pool, near: nearEach ? near : 0, nearEach })
      w.results.length = Math.min(31, w.results.length)
      broadcast(
        'Xổ số ' +
          date(w.drawDay) +
          ' · ' +
          number +
          ' · ' +
          (count
            ? count + ' vé trúng, mỗi vé ' + each + ' tem'
            : 'Chuyển ' + main + ' tem sang ngày mai.') +
          (nearEach ? ' · Giải nhì ' + near + ' vé, mỗi vé ' + nearEach + ' tem' : ''),
        npc('police'),
        'airLottery',
      )
      const names = Array.from(
        prizes,
        ([id, sum]) => person(id).name + ' (' + sum.toLocaleString('vi-VN') + ' tem)',
      )
      for (let i = 0; i < names.length; i += 4)
        eventNotice(
          'airLottery',
          'Loa phường',
          'Chúc mừng ' + names.slice(i, i + 4).join(', ') + ' trúng xổ số ' + number + '!',
        )
      const seconds = Array.from(lucky, ([id, sum]) => person(id).name + ' (+' + sum.toLocaleString('vi-VN') + ')')
      if (seconds.length)
        say('Vé số', 'Giải nhì kỳ ' + number + ': ' + seconds.slice(0, 6).join(', ') + (seconds.length > 6 ? ' và ' + (seconds.length - 6) + ' người nữa' : ''))
      w.drawDay++
      w.tickets = []
      w.carry = main - count * each
      w.fund = 0
    }
    function endMonth(d) {
      for (const l of lots)
        if (l.owner && l.kind !== 'hotel') {
          const u = person(l.owner),
            tax = Math.min(u.coins, w.policy[l.kind])
          pay(u, tax)
          w.tax += tax
        }
      const chief = person(w.chief),
        opinion = satisfied(),
        salary = chiefPay(w.date)
      if (chief) chief.coins += salary
      else w.reserve = (w.reserve || 0) + salary
      const days = new Date(Date.UTC(+d.slice(0, 4), +d.slice(5, 7), 0)).getUTCDate()
      w.budgetStarted = true
      w.dailyPool = Math.floor((w.tax - salary) / days)
      w.extra = (w.tax - salary) % days
      const needy = users.filter((u) => u.social),
        share = Math.floor(w.donations / (needy.length || 1))
      for (const u of needy) {
        if (share) u.assisted = true
        u.coins += share
        w.donations -= share
      }
      if (chief) {
        if (opinion.percent !== null && opinion.raters >= users.filter((x) => status(x) !== 'shelter').length / 2)
          best(chief, 1, opinion.percent)
      }
      for (const [title, value] of [
        ['Cây văn nghệ tổ dân phố', (u) => u.month.songs?.length || 0],
        ['Giáo sư đầu ngõ', (u) => u.month.solvers?.length || 0],
        ['Mát tay mở hàng', (u) => u.month.customers?.length || 0],
        ['Chân sút sân đất', (u) => u.month.goals || 0],
        ['Nhặt được của rơi', (u) => u.month.picks.length],
        ['Ông Tám / Bà Tám', (u) => u.month.speaker],
        ['Con nhà người ta', (u) => score(u).total],
      ]) {
        const best = Math.max(0, ...users.map(value))
        for (const u of users)
          if (best && value(u) === best) {
            const n = (u.records[title] = (u.records[title] || 0) + 1)
            medal(u, title, n >= 10 ? 5 : n >= 5 ? 4 : Math.min(3, n))
          }
      }
      broadcast(
        'Tổng thu ' + (w.tax + w.budget.spent - w.budget.opening) + ' tem · Đã chi '+w.budget.spent+' tem · Lương ' + (chief ? salary + ' (' + R.chiefTiers[opinion.tier] + ')' : 0) + ' · Quỹ xổ số ' + (w.tax - salary),
      )
      w.history.unshift({
        month: date(w.date - 1).slice(0, 7),
        chief: w.chief,
        income: w.tax + w.budget.spent - w.budget.opening, spent:w.budget.spent,
        salary: chief ? salary : 0,
        ...(chief && { percent: opinion.percent, tier: opinion.tier, raters: opinion.raters }),
        fund: w.tax - salary,
        policy: w.policy,
        leaders: users
          .slice()
          .sort(ranking)
          .slice(0, 5)
          .map((u) => ({ name: u.name, total: score(u).total })),
      })
      w.weights = weights()
      w.tax = 0
      w.budget=newBudget()
      const winner = w.election?.winner
      w.chief = winner?.id || 0
      w.chiefFrom = w.date
      if (winner) {
        w.policy = winner.policy
        // Pay saved while nobody led the town becomes the new chief's first budget.
        openReserve()
      }
      w.election = null
      for (const u of users) {
        u.month = month()
        u.reviews = []
        u.vote = 0
        u.tie = rand(100000000)
        u.streak = u.id === w.chief ? u.streak + 1 : 0
        best(u, 0, u.streak)
        if (u.streak >= 3) hidden(u, 3)
      }
    }
    // Expiry belongs to a stay on the shelf or ground, never to the item itself.
    function expireItems(entries, t) {
      let kept = 0
      for (const entry of entries) {
        if (entry.expiresAt != null && entry.expiresAt <= t && !R.isSouvenir(entry.o)) {
          forget(entry.o)
        } else entries[kept++] = entry
      }
      if (kept === entries.length) return false
      entries.length = kept
      return true
    }
    // A preset outfit is a number. A look of one's own is a list, see R.body.
    const skinOf = (u) => (u.body ? [...u.body] : u.skin || 0)
    // How a resident looked at that moment, for the album.
    const portrait = (u) => ({
      id: u.id,
      name: u.name,
      hair: u.hair,
      skin: skinOf(u),
      color: u.color,
      gear: R.looks(u.items).filter((k) => !R.pets.includes(k) && !R.vehicleKeys.includes(k)),
    })
    function candlesOut(host, guests, party) {
      const year = date(day(gameTime(party.blowAt))).slice(0, 4)
      host.partyYear = year
      feast.photograph(w, {
        id: uid(),
        day: date(day(gameTime(party.blowAt))),
        at: gameTime(party.blowAt),
        host: portrait(host),
        guests: guests.map(portrait),
      })
      for (const u of guests) {
        awardItem(u, item('sponge'))
        earn(u, 'Ăn cỗ đi trước')
      }
      friends.together([host.id, ...guests.map((u) => u.id)], 'party')
      eventNotice(
        'airBirthday',
        'Loa phường',
        '🎂 ' +
          host.name +
          ' đã thổi nến' +
          (guests.length ? ' cùng ' + guests.length + ' hàng xóm' : '') +
          '! Ảnh kỷ niệm đã dán ở album khu phố.',
      )
    }
    function finishWorkout(u) {
      const session = u.workout
      delete u.workout
      u.idleSince = session.end
      u.exercise = session.day
      u.month.exercise++
      award(u, 5)
      friends.joined(u, 'workout')
      if (session.remindedBy) award(person(session.remindedBy), 21, 1, u.id)
      if (session.early) {
        u.early = session.day
        const group = users.filter((x) => x.early === session.day)
        if (group.length >= 4) for (const x of group) hidden(x, 14)
      }
    }
    function settle() {
      const t = Date.now()
      let dirty = expireItems(w.depot, t)
      if (rollTops(gameTime(t))) dirty = true
      for (let i = w.zoo.length - 1; i >= 0; i--) {
        const entry = w.zoo[i]
        if (entry.end > t) continue
        w.zoo.splice(i, 1)
        awardItem(person(entry.owner), entry.o)
        dirty = true
      }
      if (feast.settle(w, t, person, candlesOut)) dirty = true
      if (council.settle(w, t, meetingOpened, meetingClosed)) dirty = true
      if (expireItems(w.drops, t)) dirty = true
      if (play.thunder(t)) dirty = true
      for (const u of users) {
        if (u.seasonRound?.end <= t) {
          delete u.seasonRound
          dirty = true
        }
        if (square.wishingWell.settle(u, t, crypto, wellPrize, power(u, 'dragonPack'))) dirty = true
        if (u.rehab && u.rehab.end <= t) {
          race.add('reform', u)
          release(u)
          // What grew in the camp garden goes home with whoever stayed to the end.
          for (let i = 0; i < w.cfg.flowerCamp; i++) awardItem(u, item(i % 2 ? 'rose' : 'sunflower'))
          if (w.cfg.flowerCamp) inform(u, 'gift', '🌻 Bạn mang về ' + w.cfg.flowerCamp + ' bông hoa tự tay trồng ở trại. Tặng hàng xóm nhé!', 'bag')
          dirty = true
        }
      }
      if (w.game && w.game.end <= t) {
        if (w.game.players.length >= 2)
          for (const p of w.game.players) {
            const player = person(p.id)
            award(player, 30)
            if (p.goals >= 3) award(player, 31)
          }
        say('Sân bóng', 'Hết giờ · Xanh ' + w.game.score[0] + ' – ' + w.game.score[1] + ' Vàng')
        w.game = null
        dirty = true
      }
      // The radio goes on by itself. Not worth writing the town to disk.
      if (t - w.start >= R.songs[w.track].seconds * 1000) {
        w.track = (w.track + 1) % R.songs.length
        w.start = t
      }
      if (w.dedication) {
        const from = person(w.dedication.from),
          to = person(w.dedication.to)
        if (![from, to].every((u) => u.listening && online(u) && u.area === 20)) w.dedication = null
        else if (t - w.dedication.at >= 2400) {
          hidden(from, 8)
          w.dedication = null
          dirty = true
        }
      }
      const today = gameTime(t)
      // Everything due before a midnight is settled before that day is closed, however late the server wakes up.
      function due(limit) {
        for (const u of users) {
          const end = u.workout?.end
          if (end <= t && (limit === today || gameTime(end) < limit)) {
            finishWorkout(u)
            dirty = true
          }
        }
        const ended = sales.filter((e) => e.end && e.end <= t && (limit === today || gameTime(e.end) < limit))
        for (const e of ended.sort((a, b) => a.end - b.end)) {
          finish(e, person(e.bidder), e.end)
          dirty = true
        }
        for (const l of lots) {
          if (l.leases.some((x) => x.until <= limit)) {
            renew(l, limit, t)
            dirty = true
          }
          if (l.leases.some((x) => x.until <= limit)) {
            for (const x of l.leases) if (x.until <= limit) inform(person(x.id), 'home', 'Hợp đồng thuê phòng ở ' + l.name + ' đã hết hạn.', 'home')
            l.leases = l.leases.filter((x) => x.until > limit)
            dirty = true
          }
          if (l.kind === 'hotel' && l.end && l.end <= limit) {
            l.owner = 0
            delete l.end
            l.rates.fill(0)
            l.version++
            dirty = true
          }
        }
      }
      if (openLandmark(t)) dirty = true
      // The goal of the quiz can also be reached by a landmark coming back, or by a town that got smaller.
      const shown = w.landmarks?.spot, stands = shown && w.landmarks.built[shown]
      if (stands && !stands.secret && w.landmarks.quiz?.[shown] && quizDone(shown)) { foundSecret(shown, t, quizWords(shown)); dirty = true }
      while (true) {
        const next = (w.date + 1) * DAY - 7 * HOUR
        const e = w.election,
          limit = Math.min(next, today)
        due(limit)
        if (e && !e.locked && limit >= e.lock) {
          e.locked = true
          for (const c of e.candidates) {
            c.votes = users.filter((u) => u.vote === c.id).length
            c.final = score(person(c.id)).total
          }
          e.candidates.sort((a, b) => b.votes - a.votes || ranking(person(a.id), person(b.id)))
          dirty = true
        }
        if (e?.locked && !e.winner && !e.void && limit >= e.lock + 16 * HOUR && !e.candidates.some((x) => x.votes)) {
          e.void = true
          dirty = true
          broadcast('Không ai bỏ phiếu bầu khu phố trưởng. Ủy ban tạm quản khu phố tháng tới.', npc('police'), 'airElection')
        }
        if (e?.locked && !e.winner && !e.void && limit >= e.lock + 16 * HOUR) {
          e.winner = e.candidates[0]
          dirty = true
          broadcast(
            person(e.winner.id).name + ' đắc cử khu phố trưởng với ' + e.winner.votes + ' phiếu.',
            npc('police'),
            'airElection',
          )
        }
        if (limit >= w.drawDay * DAY + 10 * HOUR) {
          draw()
          dirty = true
        }
        if (next > today) break
        const d = date(++w.date)
        friends.newDay()
        diary.newDay()
        race.newDay()
        play.newDay()
        if (d.endsWith('-01')) {
          endMonth(d)
          const season = sky.seasonOf(+d.slice(5, 7))
          if (season !== sky.seasonOf(+date(w.date - 1).slice(5, 7)))
            say('Khu phố', sky.seasons[season].icon + ' Mùa ' + sky.seasons[season].name.toLowerCase() + ' đã về.')
        }
        if (d.endsWith('01-01')) {
          const group = users.filter((u) => !u.rehab && u.area === 9 && Math.abs(next - gameTime(u.seen)) < 8000 * (w.clock?.speed || 1))
          if (group.length >= 3) for (const x of group) hidden(x, 20)
        }
        for (const event of w.weddings.filter((x) => !x.closed)) {
          const [year, month, day0] = event.day.split('-').map(Number)
          const elapsed = (Number(d.slice(0, 4)) - year) * 12 + Number(d.slice(5, 7)) - month
          if (
            +d.slice(-2) !==
            Math.min(day0, new Date(Date.UTC(+d.slice(0, 4), +d.slice(5, 7), 0)).getUTCDate())
          )
            continue
          for (const id of event.ids) {
            best(person(id), 8, elapsed)
            if ([1, 3, 6, 12].includes(elapsed))
              awardItem(person(id), {
                ...item('pearl'),
                original: id,
                signed: event.names,
                title: 'Kỷ niệm ' + elapsed + ' tháng',
              })
          }
        }
        if (d.endsWith('-26')) election(d)
        dirty = true
      }
      // Announce only ongoing holidays, never a backlog after a fast calendar jump.
      if (w.festivalDay !== w.date) {
        w.festivalDay = w.date
        const guest = events.host(today, w.show)
        if (guest && w.guest !== guest.id) {
          w.guest = guest.id
          eventNotice('airFestival', 'Loa phường', guest.icon + ' ' + guest.name + ' đã đến sân khu phố! Ghé nhận quà mỗi ngày và chơi trò sự kiện nhé.')
          dirty = true
        }
        for (const event of seasons.today(today)) {
          if (w.festivalAnnounced?.[event.name] === event.start) continue
          w.festivalAnnounced ||= {}
          w.festivalAnnounced[event.name] = event.start
          eventNotice('airFestival', 'Loa phường', event.icon + ' ' + event.name + ' · Ghé giữa sân để ' + event.action.toLowerCase() + ' và nhận quà!')
          dirty = true
        }
      }
      const opened = []
      for (const hotel of standing('hotel'))
        if (!hotel.owner && !hotel.listing && !(hotel.retry > today)) {
          hotel.listing = uid()
          sales.push({
            id: hotel.listing,
            hotel: true,
            lot: hotel.id,
            name: hotel.name + ' · 7 ngày',
            price: w.cfg.hotelBid, step:w.cfg.bidStep,
            end: t + w.cfg.minutes * 60000,
          })
          opened.push(hotel)
          dirty = true
        }
      // Without a buyer an auction comes back every hour, so the loudspeaker calls only for the first of the day
      // and for a hotel that has just come free. The others are told in the chat.
      if (opened.length) {
        const loud = w.hotelCall !== w.date || opened.some((l) => !l.retry)
        w.hotelCall = w.date
        for (const l of opened) delete l.retry
        eventNotice(loud ? 'airHotelOpen' : '', 'Loa phường', '🏨 Mở đấu giá ' + opened.map(name).join(' và ') + ': giá mở ' + w.cfg.hotelBid + ' tem, ' + w.cfg.minutes + ' phút nữa chốt. Vào Nhà đang rao để trả giá nhé!')
      }
      while (w.rain && w.rain.next <= t) {
        const rain = w.rain
        for (let j = 0; j < rain.batch; j++)
          drop(rainItem(pick(rain.keys), rain.petGrade), 80 + rand(1440), 190 + rand(630))
        eventNotice('airRain', 'Loa phường', 'Mưa vật phẩm! Ra sân nhặt quà nhé.')
        if (--rain.left) rain.next += rain.gap * 1000
        else w.rain = null
        dirty = true
      }
      for (const event of w.weddings)
        if (!event.paid && event.end <= t) {
          const share = Math.floor(event.total / 2)
          for (const id of event.ids) person(id).coins += share
          // An odd stamp goes to the first of the pair instead of vanishing.
          person(event.ids[0]).coins += event.total % 2
          event.paid = true
          dirty = true
          broadcast('Tiệc cưới kết thúc. Mỗi người nhận ' + share + ' tem mừng.')
        }
      if (dirty) persist()
    }
    // The main ride and the tailor's one may be out together: both add speed and both wear out.
    const ridesOf = (u) => u.items.filter((o) => o.worn && R.vehicleKeys.includes(o.k))
    // The one everybody sees.
    const vehicleOf = (u) => {
      const seen = R.looks(u.items)
      return ridesOf(u).find((o) => seen.includes(o.k))
    }
    function atStation(u, { x, y }) {
      return (
        u.area === 9 && Math.min(Math.hypot(u.x - x, u.y - y), Math.hypot(Math.abs(u.x - x) - 45, u.y - y - 8)) <= 45
      )
    }
    const atDepot = (u) => atStation(u, R.depot)
    function tradeAtDepot(u, b, t) {
      check(atDepot(u), 'Hãy đến gặp ' + npcIn('depot') + ' ở vựa đồ cũ.')
      if (b.a === 'depotSell') {
        const index = u.items.findIndex((o) => o.id === b.id)
        check(index >= 0, 'Món đồ không còn trong túi.')
        const o = u.items[index]
        check(o.placed==null,'Hãy cất vật tư trước.')
        check(!o.worn || b.a === 'unseal', 'Hãy tháo trang bị trước.')
        const quote = R.depotQuote(o, w.cfg)
        check(quote && quote.offer === b.price, 'Giá thu mua đã thay đổi. Hãy xem lại báo giá.')
        check(!quote.souvenir || b.confirm === true, 'Hãy xác nhận bán kỷ vật.')
        // Keep the original instance, including signatures and the key to sealed box contents.
        const sold = alike(u, o, b.count)
        take(u, sold)
        u.coins += quote.offer * sold.length
        earn(u, 'Ve chai, đồng nát đây!', sold.length)
        for (const x of sold)
          w.depot.unshift({
            id: uid(),
            o: x,
            offer: quote.offer,
            price: quote.price,
            soldAt: t,
            expiresAt: quote.souvenir ? null : t + DAY,
          })
        return 'Đã bán ' + times(sold.length) + label(o) + ' · +' + quote.offer * sold.length + ' tem.'
      }
      const index = w.depot.findIndex((entry) => entry.id === b.id)
      check(index >= 0, 'Món đồ đã hết hạn hoặc đã có người mua.')
      const entry = w.depot[index]
      const price = R.depotPrice(entry, companion(u), w.cfg)
      check(b.price === price, 'Hãy kiểm tra lại giá bán.')
      const count = integer(b.count ?? 1, 1, 500), pile = R.stockKey(entry.o)
      const bought = [entry, ...w.depot.filter((x) => x !== entry && R.depotPrice(x, companion(u), w.cfg) === price && R.stockKey(x.o) === pile).slice(0, count - 1)]
      check(bought.length === count, 'Trên kệ không còn đủ số lượng này.')
      check(fits(u, bought.map((x) => x.o)), 'Túi không đủ chỗ cho số lượng đã chọn.')
      pay(u, price * count)
      w.depot = w.depot.filter((x) => !bought.includes(x))
      u.items.push(...bought.map((x) => x.o))
      return 'Đã mua ' + times(count) + label(entry.o) + ' · −' + price * count + ' tem.'
    }
    function inventory(u, b, t) {
      const o = u.items.find((x) => x.id === b.id)
      check(o, 'Món đồ không còn trong túi.')
      check(o.placed==null,'Hãy cất vật tư trước.')
      const remove = () => u.items.splice(u.items.indexOf(o), 1)
      const [, , , , slot] = R.goods[o.k]
      if (b.a === 'equip') {
        check(slot && !o.broken && !(o.expires <= gameTime(t)))
        if (o.curse && !o.worn) check(b.confirm === true)
        if (!o.worn && R.vehicleKeys.includes(o.k))
          check(R.durability(o) > 0, R.mounts.includes(o.k) ? 'Bé đang mệt. Nhờ tiệm xe chăm sóc trước nhé.' : 'Xe cần sửa ở tiệm xe.')
        const on = !o.worn
        // The tailor's pieces lie over the main items and only take turns with each other.
        for (const x of u.items)
          if (R.goods[x.k][4] === slot && !R.suitOf[x.k] === !R.suitOf[o.k]) {
            x.worn = false
            delete x.off
          }
        o.worn = on
        if (on) {
          if (R.pets.includes(o.k)) earn(u, 'Sở thú tại gia', 1, o.k)
          else if (R.vehicleKeys.includes(o.k)) earn(u, 'Dân chơi xế xịn', 1, o.k)
          else earn(u, 'Hót boy hót girl đầu ngõ', 1, o.k)
        }
        return on ? 'Đã mặc.' : 'Đã tháo.'
      }
      if (b.a === 'look') {
        check(o.worn && R.suitOf[o.k], 'Chỉ ẩn hoặc hiện được đồ tiệm may đang mặc.')
        if (b.on === true) delete o.off
        else o.off = true
        return b.on === true ? 'Đã hiện ' + label(o) + '.' : 'Đã ẩn ' + label(o) + '. Buff vẫn giữ nguyên.'
      }
      check(!o.worn || b.a === 'unseal', 'Hãy tháo trang bị trước.')
      if (b.a === 'eat') {
        const stat = R.tonics.indexOf(o.k)
        if (stat >= 0) {
          check((b.count ?? 1) === 1, 'Mỗi lần chỉ uống một bình.')
          const points = w.cfg.tonicBonus ?? R.defaults.tonicBonus
          const minutes = w.cfg.tonicMinutes ?? R.defaults.tonicMinutes
          const active = (u.tonics || []).filter((x) => x.end > t)
          check(!active.some((x) => x.stat === stat), 'Bình này vẫn còn hiệu lực.')
          check(
            attributes(u)[stat] < Math.min(100, u.base[stat] + w.cfg.maxBonus),
            'Chỉ số đã đạt giới hạn.',
          )
          remove()
          u.tonics = [...active, { stat, points, end: t + minutes * 60000 }]
          return R.stats[stat] + ' tăng tối đa ' + points + ' điểm trong ' + minutes + ' phút.'
        }
        const minutes = R.snacks[o.k]
        check(minutes)
        const eaten = alike(u, o, b.count)
        take(u, eaten)
        earn(u, 'Ăn quà vặt cổng trường', eaten.length)
        if (o.k === 'noodles' && !u.coins) hidden(u, 24)
        u.snack = Math.max(t, u.snack || 0) + eaten.length * minutes * 60000
        return 'Thưởng online gấp đôi thêm ' + eaten.length * minutes + ' phút.'
      }
      if (b.a === 'open') {
        const i = R.boxes.indexOf(o.k), prize = w.secrets[o.id]
        check(prize && (i >= 0 || R.festBoxes[o.k]), 'Món này không mở được.')
        let key
        if (b.key === true) {
          check(R.boxKeys[o.k], 'Hộp này không có ổ khoá, mở được luôn.')
          key = u.items.find((x) => x.k === R.boxKeys[o.k])
          check(key, 'Bạn chưa có ' + R.goods[R.boxKeys[o.k]][0].toLowerCase() + '.')
        }
        const cost = key ? 0 : R.openFee(o.k, companion(u), w.cfg)
        check(key || b.fee === cost, 'Hãy kiểm tra lại phí.')
        space(u, prize, o)
        if (cost) fee(u, cost)
        remove()
        if (key) take(u, [key])
        delete w.secrets[o.id]
        u.items.push(prize)
        foundRelic(u, prize, 'mở hộp được')
        earn(u, 'Bóc tem xé túi')
        const extra = chance(w.cfg.flowerBox) ? pluck(u, ['sunflower', 'rose', 'lotus', 'orchid', 'orchid', 'bouquet'][i] || 'rose') : ''
        return {
          appraisal: { id: prize.id, box: o.k, fee: cost, ...(key && { key: key.k }) },
          feedback:
            'Mở được ' +
            label(prize) +
            ' · ' +
            R.grades[prize.grade] +
            (prize.curse ? ' · Có lời nguyền!' : '') + (prize.seal ? ' · Có dòng bị phong ấn!' : '') + extra,
        }
      }
      if (b.a === 'unseal') {
        const hidden = w.secrets[o.id]?.lines
        check(o.seal && hidden, 'Món này không có dòng nào bị phong ấn.')
        const cost = R.sealFee(o, companion(u), w.cfg)
        check(b.fee === cost, 'Phí đã thay đổi. Hãy xem lại.')
        const odds = R.sealOdds(o, attributes(u)[0], w.cfg)
        if (cost) fee(u, cost)
        const won = chance(odds)
        if (won) {
          o.lines = hidden
          delete o.seal
          delete w.secrets[o.id]
        }
        return {
          unseal: { id: o.id, won, odds, fee: cost },
          feedback: won
            ? 'Giải phong ấn thành công: ' + o.lines.map((l) => R.lineText(l, w.cfg)).join(', ') + '!'
            : 'Phong ấn chưa vỡ (tỉ lệ ' + odds + '%). Món đồ vẫn nguyên, chỉ mất phí.',
        }
      }
      if (b.a === 'eraseSouvenir') {
        check(
          R.isSouvenir(o) && o.original === u.id && b.confirm === true,
          'Chỉ người được trao kỷ vật ban đầu mới có thể tiêu huỷ vĩnh viễn.',
        )
        remove()
        return 'Đã tiêu huỷ vĩnh viễn kỷ vật.'
      }
      if (b.a === 'destroy') {
        check(b.confirm === true && !o.broken)
        if (R.isSouvenir(o)) {
          o.broken = 'Bị ' + u.name + ' phá huỷ'
          delete o.curse
          return 'Kỷ vật đã mất mọi hiệu ứng.'
        }
        const thrown = alike(u, o, b.count)
        take(u, thrown)
        for (const x of thrown) forget(x)
        return thrown.length > 1 ? 'Đã bỏ ' + times(thrown.length) + label(o) + '.' : 'Đã bỏ vật phẩm.'
      }
      if (b.a === 'drop') {
        check(u.area === 9 && ['ground', 'bin', 'sand'].includes(b.place), 'Hãy đến sân khu phố.')
        if (o.grade + 1 >= w.cfg.rainConfirm) check(b.confirm === true, 'Hãy xác nhận trước khi ném.')
        integer(b.count ?? 1, 1, R.throwMax)
        const thrown = alike(u, o, b.count)
        // A handful lands in a loose ring around the first one.
        if (b.place === 'ground')
          thrown.forEach((x, i) => {
            const far = i ? 14 + 10 * Math.floor((i - 1) / 8) : 0, turn = i * 0.785 + Math.floor((i - 1) / 8) * 0.4
            drop(x, Math.max(square.plaza.left, Math.min(square.plaza.right, u.x + Math.round(Math.cos(turn) * far))), Math.min(square.plaza.bottom - 21, u.y + 8 + Math.round(Math.sin(turn) * far * 0.6)), u.id)
          })
        else {
          const spot = square.yardObjects.find((v) => v.id === b.place)
          check(Math.hypot(u.x - spot.atX, u.y - spot.atY) < 49, 'Hãy đến gần hơn.')
          for (const x of thrown) w[b.place].push({ o: x, by: u.id })
        }
        take(u, thrown)
        return 'Đã ném ' + times(thrown.length) + label(o) + '.'
      }
      if (b.a === 'sell') {
        const count = integer(b.count ?? 1, 1, 500)
        if (count === 1) return list(u, b, t, o)
        check(b.minutes === 0, 'Chỉ đăng nhiều món khi bán ở chợ.')
        const key = R.stockKey(o)
        const others = u.items.filter((x) => x !== o && R.stockKey(x) === key).slice(0, count - 1)
        check(others.length === count - 1, 'Không đủ vật phẩm giống nhau.')
        for (const item of [o, ...others]) list(u, b, t, item)
        return 'Đã đăng ' + count + ' × ' + label(o) + '.'
      }
      const v = person(b.to)
      check(v && v !== u)
      const sent = alike(u, o, b.count)
      spaceFor(v, o, sent.length)
      if (b.amount) pay(u, b.amount, v)
      take(u, sent)
      v.items.push(...sent)
      gave(u, v, t)
      inform(v, 'gift', u.name + ' tặng bạn ' + (sent.length > 1 ? times(sent.length) : '') + label(o) + '.', 'person', u.id)
      return 'Đã chuyển ' + (sent.length > 1 ? times(sent.length) + label(o) + ' ' : '') + 'cho ' + v.name + '.'
    }
    function marriage(u, b, t) {
      const v = person(b.id)
      if (b.a === 'propose') {
        check(
          v &&
            v !== u &&
            !v.partner &&
            !u.partner &&
            !v.engaged &&
            !u.engaged &&
            !v.accepted &&
            !u.accepted &&
            status(v) === 'resident',
        )
        check(!v.offer || v.offer === u.id, 'Cư dân đang có lời mời khác.')
        v.offer = u.id
        return 'Đã gửi lời ngỏ.'
      }
      if (b.a === 'accept') {
        check(
          v &&
            u.offer === v.id &&
            (!b.yes ||
              (!u.partner && !v.partner && !v.engaged && !u.engaged && !v.accepted && !u.accepted)),
        )
        delete u.offer
        if (b.yes) {
          check(!v.engaged && !u.engaged && !u.accepted && !v.accepted, 'Đã có đơn khác.')
          v.engaged = u.id
          u.accepted = v.id
          v.invited = []
        }
        return 'Đã trả lời.'
      }
      if (b.a === 'withdraw') {
        const sender = u.engaged ? u : person(u.accepted)
        check(sender?.engaged)
        delete person(sender.engaged).accepted
        delete sender.invited
        delete sender.engaged
        return 'Đã hủy đơn.'
      }
      if (b.a === 'invite') {
        check(u.engaged && v && v !== u && v.id !== u.engaged && !u.invited.includes(v.id))
        u.invited.push(v.id)
        ;(v.mail ||= []).unshift({
          at: t,
          on: gameTime(t),
          from: u.id,
          to: v.id,
          text:
            'Mời bạn dự đám cưới ' +
            u.name +
            ' & ' +
            person(u.engaged).name +
            '. Xem mục Hộ tịch để gửi thiệp khi tiệc bắt đầu.',
        })
        return 'Đã gửi thiệp mời.'
      }
      if (b.a === 'marry') {
        check(
          v &&
            v.accepted === u.id &&
            v.id === u.engaged &&
            !u.partner &&
            !v.partner &&
            u.invited.length >= w.cfg.inviteCount,
          'Cần đồng thuận và mời ít nhất ' + w.cfg.inviteCount + ' người.',
        )
        const gifts = R.vows.map((k) => u.items.find((x) => x.k === k))
        check(gifts.every(Boolean), 'Chưa đủ lễ vật.')
        check(b.price === w.cfg.marriage)
        fee(u, b.price)
        u.items = u.items.filter((o) => !gifts.includes(o))
        const event = {
          id: uid(),
          ids: [u.id, v.id],
          names: u.name + ' & ' + v.name,
          day: date(w.date),
          guests: u.invited,
          cards: [],
          total: 0,
          end: t + w.cfg.partyMinutes * 60000,
        }
        w.weddings.push(event)
        for (const a of [u, v]) {
          a.partner = a === u ? v.id : u.id
          a.pair = event.id
          if (w.weddings.some((x) => x !== event && x.ids.includes(a.id) && x.ids.includes(a.partner)))
            award(a, 9)
          award(a, 10, 1, a.partner)
          awardItem(a, {
            ...item('ring'),
            original: a.id,
            pair: event.id,
            signed: event.names + ' · ' + event.day,
          })
          delete a.accepted
          delete a.engaged
          delete a.invited
          delete a.offer
        }
        broadcast(
          'Chúc mừng ' + event.names + '! Tiệc cưới diễn ra trong ' + w.cfg.partyMinutes + ' phút.',
          npc('police'),
          'airMarriage',
        )
        return 'Đã đăng ký kết hôn.'
      }
      if (b.a === 'card') {
        const event = w.weddings.find((x) => x.id === b.id)
        check(event && !event.paid && event.guests.includes(u.id))
        pay(u, integer(b.amount))
        event.total += b.amount
        event.cards.push({ from: u.name, text: clean(b.text), amount: b.amount })
        return 'Đã gửi thiệp mừng.'
      }
      const scissors = u.items.find((x) => x.k === 'scissors')
      check(u.partner && scissors && b.price === w.cfg.divorce, 'Cần có Kéo cắt duyên và đủ phí.')
      fee(u, b.price)
      u.items.splice(u.items.indexOf(scissors), 1)
      w.weddings.find((e) => e.id === u.pair).closed = date(w.date)
      eventNotice(
        'airDivorce',
        'Ủy ban',
        u.name + ' và ' + person(u.partner).name + ' đã hoàn tất thủ tục ly hôn.',
      )
      person(u.partner).partner = 0
      u.partner = 0
      return 'Đã ghi nhận ly hôn.'
    }
    function train(u, stat, t) {
      const c = w.cfg,
        n = rand(10000) / (1 + (Math.floor(attributes(u)[0] / 10) * c.mmRate) / 100)
      let message = ''
      if (n < (c.miniThread + c.miniScissors) * 100) {
        const o = item(n < c.miniScissors * 100 ? 'scissors' : 'thread')
        awardItem(u, o)
        message += ' · ' + label(o)
      }
      if (u.training.filter((x) => x.day === w.date).length < c.trainMax) {
        u.training.push({ stat, end: gameTime(t) + c.trainDays * DAY, day: w.date })
        message += ' · +1 ' + R.stats[stat]
      }
      return message
    }
    function action(u, b, t) {
      const a = b.a,
        c = w.cfg,
        v = person(b.id),
        m = u.month
      if (a === 'recover') return 'Đã khôi phục nhân vật ' + u.name + '.'
      if (a === 'gmRead') {
        u.notices = (u.notices || []).filter((x) => x.id > integer(b.id, 1, Number.MAX_SAFE_INTEGER))
        return ''
      }
      if (a === 'inboxSeen') {
        u.inboxSeen = t
        return ''
      }
      if (warden.muted(u, t) && wardens.spoken.includes(a))
        throw Error('Bạn đang bị cấm chat ' + wardens.until(u.mute.end) + '.' + (u.mute.reason ? ' Lý do: ' + u.mute.reason : ''))
      if (a === 'payRehab') {
        const shift = u.rehab
        check(!shift?.gm, 'Án do GM quyết định, không thể nộp phạt để ra sớm.')
        check(
          shift && shift.start === b.start && shift.paid === b.paid,
          'Án đã thay đổi. Hãy xem lại thời gian còn lại.',
        )
        check(!mustVote(u), 'Hãy bỏ phiếu trước.')
        const due = R.releaseCost(shift, t)
        const amount = Math.min(integer(b.amount, 1, shift.fine - shift.paid), due)
        check(amount > 0)
        pay(u, amount)
        w.tax += amount
        shift.end = R.releaseTime(shift, amount)
        shift.paid += amount
        if (amount === due || shift.end <= t) release(u)
        return 'Đã nộp ' + amount.toLocaleString('vi-VN') + ' tem vào ngân sách khu phố.'
      }
      if (u.rehab) {
        if (a === 'move') return ''
        check(['poll', 'join', 'vote', undefined].includes(a), 'Đang lao động công ích tại trại cải tạo.')
      }
      if (a === 'collect') {
        const i = u.pending?.findIndex((o) => o.id === b.id)
        check(i >= 0)
        space(u, u.pending[i])
        u.items.push(u.pending.splice(i, 1)[0])
        return 'Đã nhận vật phẩm.'
      }
      if (a === 'swap') {
        const i = u.items.findIndex((x) => x.id === b.id),
          j = u.items.findIndex((x) => x.id === b.target)
        check(i >= 0 && j >= 0 && R.goods[u.items[i].k][3] === R.goods[u.items[j].k][3])
        const first = u.items[i]
        u.items[i] = u.items[j]
        u.items[j] = first
        return 'Đã đổi chỗ.'
      }
      if (a === 'gmExit') {
        check(u.role, 'Bạn không có quyền GM.')
        u.gmOff = true
        return 'Đã tắt chế độ GM. Mở lại lúc nào cũng được.'
      }
      if (a === 'gmLogin') {
        if (!u.role) {
          // One count for the whole town: a new character must not bring new tries.
          check(wrongKeys.until <= t, 'Nhập sai quá nhiều lần. Hãy thử lại sau 15 phút.')
          if (!gmKey || b.key !== gmKey) {
            if (++wrongKeys.count >= 5) wrongKeys = { count: 0, until: t + 15 * 60000 }
            throw Error('Sai mã GM.')
          }
          wrongKeys = { count: 0, until: 0 }
          u.role = 'owner'
          noteGM(u, 'Nhận quyền chủ phố bằng mã.', t)
        }
        delete u.gmOff
        return 'Đã mở quyền GM.'
      }
      if (gmActions.includes(a)) {
        check(!server || isGM(u), 'Cần quyền GM.')
        const light = ['gmJudge', 'gmClearTests', 'gmPresence'].includes(a) && !['remove', 'recover'].includes(b.act)
        check(!server || light || isOwner(u), 'Việc này chỉ chủ phố làm được.')
        const said = gmAction(u, b, t, a, v, c)
        // The town file is written after this, by the same call.
        noteGM(u, typeof said === 'string' ? said : a, t)
        return said
      }
      if (['join', 'poll', 'move', undefined].includes(a)) {
        if (a === 'move') {
          const { x, y, area } = u
          // Frozen or dancing: nobody walks away from it.
          if (play.held(u, t)?.slow === 0) return ''
          // Past the fixed places, 100 + the number of a lot is the inside of a house or villa that has an owner.
          if (Number.isInteger(b.area) && ((b.area >= -1 && b.area <= 30) || lots.some((l) => l.id === b.area - 100 && ['house', 'villa'].includes(l.kind) && l.owner && !l.closed))) u.area = b.area
          const bounds = u.area === 9 ? square.plaza : square.room
          for (const [key, lo, hi] of [
            ['x', 'left', 'right'],
            ['y', 'top', 'bottom'],
          ])
            if (Number.isFinite(b[key]))
              u[key] = Math.round(Math.max(bounds[lo], Math.min(bounds[hi], b[key])))
          if (u.area === 9 && (Number.isFinite(b.x) || Number.isFinite(b.y))) Object.assign(u, square.keepInSquare(u.x, u.y))
          if (area !== u.area || x !== u.x || y !== u.y) {
            u.idleSince = t
            play.rest(u.id, t)
          }
          if (u.area === 9) {
            u.sx = u.x
            u.sy = u.y
          }
          if (u.hidden) revision++
          yard.handle(b, u, t)
          const out = area === u.area && area >= 0 ? ridesOf(u) : []
          let tired = ''
          for (const ride of out) {
            const dx = u.x - x,
              dy = u.y - y
            const before = R.durability(ride)
            ride.distance = (ride.distance || 0) + Math.hypot(dx, dy)
            if (dx) u.rideLeft = dx < 0
            if (before !== R.durability(ride)) {
              if (!R.durability(ride)) {
                ride.worn = false
                delete ride.off
              }
              persist()
              if (!ride.worn) tired ||= R.goods[ride.k][0] + (R.mounts.includes(ride.k) ? ' đã mệt. Ghé tiệm xe của ' + npcIn('garage') + ' để chăm sóc.' : ' hết độ bền. Ghé tiệm xe của ' + npcIn('garage') + ' để sửa.')
            }
          }
          return tired
        }
        return ''
      }
      if (a === 'meet') {
        check(typeof b.role === 'string' && Object.hasOwn(R.npcs, b.role) && u.area === 9)
        return ''
      }
      if (a === 'vote') {
        const e = w.election
        check(e && !e.locked && e.voters.includes(u.id) && e.candidates.some((x) => x.id === b.id))
        u.vote = b.id
        return 'Đã ghi nhận phiếu.'
      }
      check(!mustVote(u), 'Hãy bỏ phiếu trước.')
      if (friendly.actions.includes(a)) return friends.act(u, b)
      if (diaries.actions.includes(a)) return diary.act(u, b)
      if (playground.actions.includes(a)) return play.act(u, b, t)
      const level = status(u)
      if (a === 'daily') {
        check(u.day !== w.date, 'Hôm nay đã nhận quà.')
        u.day = w.date
        const gift = c.daily + landmark.bonus(w.landmarks, 'daily')
        u.coins += gift
        earn(u, 'Chuyên cần, có mặt!')
        const festive = events.petDays(gameTime(t), w.show)
        const pot = u.items.some((o) => o.placed && ['housePlant', 'windowBox'].includes(o.k))
        return 'Đã nhận ' + gift + ' tem.' + pluck(u, R.roseDays.includes(date(w.date).slice(5)) ? 'rose' : 'daisy') +
          (pot ? '. Chậu cây ở nhà vừa nở' + pluck(u, pick(plantBed)) : '') + wonKey(u, w.cfg.keyDaily) + festDay(u, festive, seasons.dayOf(gameTime(t)))
      }
      if (a === 'workCall') {
        const v = person(b.id)
        check(v && friendsOf(u).includes(v), 'Chỉ rủ được bạn bè.')
        check(online(v), v.name + ' đang ngoại tuyến.')
        if (u.workCalls?.date !== w.date) u.workCalls = { date: w.date, ids: [] }
        check(!u.workCalls.ids.includes(v.id), 'Hôm nay bạn đã rủ ' + v.name + ' rồi.')
        u.workCalls.ids.push(v.id)
        inform(v, 'friend', '💪 ' + u.name + ' rủ bạn cùng làm công ích. Hai người làm cùng lúc được thêm tem và tim.', 'jobs')
        return 'Đã rủ ' + v.name + '.'
      }
      if (a === 'work') {
        if (!u.work) {
          check(turnsLeft(u, 'work'), 'Hôm nay bạn đã làm đủ lượt công ích. Mai quay lại nhé.')
          const strength = attributes(u)[1]
          check(!b.heavy || strength >= 40, 'Cần 40 Sức mạnh để chuyển bàn ghế.')
          const skates = wearing(u, 'windSkates')
          u.work = t + Math.round((c.seconds * 1000 * (b.heavy ? 1.5 : 1) * (1 - strength / 500)) / (skates ? 2 : 1))
          // Planting pays half and gives a flower.
          u.planting = b.plant === true && !b.heavy
          u.workFrom = t
          u.wage = Math.max(1, Math.floor(c.work * (b.heavy ? 2 : u.planting ? 0.5 : 1))) * power(u, 'windSkates') + landmark.bonus(w.landmarks, 'wage')
          useTurn(u, 'work')
          return b.heavy ? 'Đang chuyển bàn ghế…' : u.planting ? 'Đang trồng hoa…' : 'Đang tưới cây…'
        }
        check(t >= u.work, 'Chưa hoàn thành.')
        u.work = 0
        u.coins += u.wage
        m.work++
        race.add('helper', u)
        u.workCount++
        u.workedAt = t
        award(u, 4)
        const mates = workTogether(u, t)
        if (w.project && status(u) !== 'shelter') {
          if (!w.project.contributors.includes(u.id)) w.project.contributors.push(u.id)
          if (++w.project.done >= 20) {
            for (const i of w.project.contributors) award(person(i), 23)
            hidden(u, 16)
            broadcast('Khánh thành ' + w.project.name, npc('police'), 'airProject')
            w.project = null
          }
        }
        const grown = u.planting ? pluck(u, pick(plantBed)) : ''
        u.planting = false
        return 'Đã nhận ' + u.wage + ' tem' + grown + '.' + (mates.length ? ' Làm cùng ' + mates.map((v) => v.name).join(', ') + ' nên được thêm ' + mates.length * (c.duoWork + landmark.bonus(w.landmarks, 'duo')) + ' tem!' : '')
      }
      if (['rent', 'flat', 'buyHome', 'swapHome', 'sellHome', 'social', 'leave', 'listHome', 'hotelName', 'homeName', 'rate'].includes(a))
        return housing(u, b, t)
      if (a === 'trade') {
        const e = sales.find((x) => x.id === b.id)
        check(level === 'resident' || (e?.lot && !e.hotel) || e?.seller === u.id, 'Chỉ được đấu giá nhà ở.')
        return trade(u, b, t)
      }
      // Open to newcomers too: a portrait costs nothing and gives nothing.
      if (a === 'avatar') {
        const face = integer(b.face, 0, R.faces)
        if (face) u.face = face
        else delete u.face
        return face ? 'Đã đổi ảnh đại diện.' : 'Đã dùng lại hình nhân vật.'
      }
      // A game that is already running counts to its end, even when the room is lost in between.
      if (level === 'shelter') {
        if (a === 'seasonPlay') return seasonalAction(u, b, t)
        if (a === 'eventStage') return eventAction(u, b, t)
        if (['digCell', 'finishTask', 'cancelTask'].includes(a)) return yard.handle(b, u, t)
      }
      check(level !== 'shelter', 'Bạn cần tìm chỗ ở tại văn phòng nhà đất.')
      if (a === 'chat') {
        const msg = clean(b.msg, 180)
        const look = u.flair?.chat?.length ? [...u.flair.chat] : undefined
        if (msg) {
          say(u.name, msg, { sender: u.id, look, area: 9, at: t })
          const { hour } = sky.parts(gameTime(t))
          if (hour >= 1 && hour < 4) hidden(u, 23)
        }
        return ''
      }
      if (a === 'trivia') return askTrivia(u, t)
      if (a === 'triviaPick') return answerTrivia(u, b, t)
      if (a === 'solve') {
        const q = w.quizzes.find((x) => x.id === b.id)
        check(q && q.owner !== u.id && !q.solved.includes(u.id), 'Không thể nhận thưởng.')
        q.missed ||= []
        if (clean(b.answer, 100).toLowerCase() !== q.answer) {
          if (!q.missed.includes(u.id)) q.missed.push(u.id)
          persist()
          throw Error('Chưa đúng, thử lại nhé!')
        }
        if (!q.missed.includes(u.id)) {
          if (u.perfectDay !== w.date) {
            u.perfectDay = w.date
            u.perfect = 0
          }
          if (++u.perfect === 3) award(u, 34)
        }
        if (!q.solved.length && t - q.at >= DAY) hidden(u, 13)
        q.solved.push(u.id)
        m.correct++
        race.add('brain', u)
        award(u, 6)
        const author = person(q.owner)
        if (author) {
          const solvers = (author.month.solvers ||= [])
          if (!solvers.includes(u.id)) solvers.push(u.id)
          if (q.solved.length === 3) award(author, 33)
          u.solvedBy ||= {}
          u.solvedBy[author.id] = w.date
          if (author.solvedBy?.[u.id] === w.date) {
            hidden(u, 12)
            hidden(author, 12)
          }
        }
        const n = (c.quiz + Math.floor(attributes(u)[2] / 25) + buff(u, 'scholar')) * power(u, 'cassette')
        u.coins += n
        return 'Đúng rồi! +' + n + ' tem.' + prize(u,'solve')
      }
      if (a==='festivalGive') return festivalGive(u,b,t)
      if (['gardenSow','gardenWater','gardenPick'].includes(a)) return gardening(u,b,t)
      if (a==='townGift'||a==='sponsor') return program(u,b)
      if (a==='arrange') return arrange(u,b)
      if (a==='podiums') return ''
      if (a==='flower') {
        const flower=Object.hasOwn(R.flowers,b.kind||'')&&R.flowers[b.kind]
        check(flower&&v&&v!==u&&!v.gone,'Không tặng được.')
        if(u.flowers?.day!==date(w.date)) u.flowers={day:date(w.date),to:[]}
        check(!u.flowers.to.includes(v.id),'Hôm nay bạn đã tặng hoa cho '+v.name+' rồi.')
        const o=u.items.find(o=>o.k===b.kind&&!o.broken)
        check(o,'Bạn chưa có '+flower[0].toLowerCase()+'.')
        take(u,[o])
        u.flowers.to.push(v.id)
        v.bloom=(v.bloom||0)+flower[3]
        inform(v,'friend','💐 '+u.name+' tặng bạn '+flower[0].toLowerCase()+' · +'+flower[3]+' bông.','person',u.id)
        return 'Đã tặng '+flower[0].toLowerCase()+' cho '+v.name+' · +'+flower[3]+' bông.'
      }
      if (a==='wrap') {
        const kinds=R.flowerKeys.filter(k=>k!=='bouquet').map(k=>u.items.find(o=>o.k===k&&!o.broken)).filter(Boolean)
        check(kinds.length>=R.wrapNeeds,'Cần '+R.wrapNeeds+' loại hoa khác nhau. Bạn đang có '+kinds.length+' loại.')
        take(u,kinds.slice(0,R.wrapNeeds))
        awardItem(u,item('bouquet'))
        return 'Đã gói một bó hoa lớn. Tặng ai cũng thích!'
      }
      if (a === 'policy') {
        check(+date(w.date).slice(-2) <= 25, 'Đã chốt danh sách.')
        u.policy = validate(R.policy, b.policy)
        return 'Đã lưu cam kết.'
      }
      if (a === 'rateChief') {
        check(w.chief && w.chief === b.id && w.chief !== u.id, 'Khu phố trưởng vừa thay đổi. Hãy mở lại phiếu khảo sát.')
        const questions = Object.keys(R.survey).length
        check(Array.isArray(b.stars) && b.stars.length === questions, 'Hãy chấm sao cho cả ' + questions + ' câu.')
        for (const n of b.stars) integer(n, 1, 5)
        u.reviews ||= []
        check(u.reviews.length < w.cfg.chiefReviews, 'Bạn đã dùng hết lượt khảo sát của nhiệm kỳ này.')
        u.reviews.push([...b.stars])
        return 'Cảm ơn bạn đã góp ý! Còn ' + (w.cfg.chiefReviews - u.reviews.length) + ' lượt trong nhiệm kỳ này.'
      }
      if (a === 'exercise' || a === 'remind') {
        check(u[a] !== w.date, 'Hôm nay đã tính điểm.')
        if (a === 'remind') {
          check(v && v !== u)
          say(u.name, v.name + ' ơi, tập thể dục nhé!', { ...speaker(u), kind: 'town', note: 'Nhắc tập thể dục' })
          m.reminders++
          v.reminded = { by: u.id, day: w.date }
        } else {
          check(!u.workout, 'Bạn đang tập thể dục.')
          const hour = sky.parts(gameTime(t)).hour
          check(hour < 12, 'Hãy quay lại buổi sáng.')
          u.workout = {
            start: t, end: t + c.exerciseSeconds * 1000, day: w.date,
            early: hour < 6, remindedBy: u.reminded?.day === w.date ? u.reminded.by : undefined,
          }
          return 'Bắt đầu nhảy dây! Bạn có thể đóng cửa sổ và theo dõi tiến độ dưới chân nhân vật.'
        }
        u[a] = w.date
        return 'Đã ghi điểm.'
      }
      if (a === 'post') {
        check(
          !server || u.id === w.chief || isGM(u),
          'Chỉ khu phố trưởng và GM được dán thông báo.',
        )
        check(clean(b.body))
        broadcast(clean(b.body, 400), u.name, undefined, { ...speaker(u), kind: 'town' })
        return 'Đã đăng tin.'
      }
      check(level === 'resident', 'Hoạt động này cần chỗ ở thông thường.')
      switch (a) {
        case 'supplyBuy':
        case 'finishBuy': return furnish(u,b)
        case 'wellSplit': return splitAction(u, b)
        case 'wellFuse':
        case 'wellOffer': return wellAction(u, b)
        case 'eggSmash': return smashEgg(u, b, t)
        case 'landmarkPick':
        case 'landmarkUpgrade':
        case 'landmarkFund':
        case 'landmarkGive':
        case 'landmarkGoods':
        case 'landmarkPlay':
        case 'landmarkPlayed': return raiseLandmark(u, b, t)
        case 'landmarkAsk':
        case 'landmarkAnswer': return quizLandmark(u, b, t)
        case 'landmarkWork': return raiseLandmark(u, b, t)
        case 'townSlogan':
        case 'townSell':
        case 'townFlairBuy':
        case 'townFlairSet':
        case 'townFlairSell':
          return townSign(u, b)
        case 'well':
        case 'seasonStart':
        case 'seasonPlay':
        case 'festival':
          return seasonalAction(u, b, t)
        case 'eventGift':
        case 'eventStart':
        case 'eventStage':
        case 'eventSwap':
        case 'eventReward':
          return eventAction(u, b, t)
        case 'beginTask':
        case 'digCell':
        case 'finishTask':
        case 'cancelTask':
          check(b.task !== 'discard')
          return yard.handle(b, u, t)
        case 'attack': {
          check(
            v && v !== u && online(v) && !v.hidden && !v.rehab && !u.hidden,
            'Không thể tấn công cư dân này.',
          )
          check(
            u.area === 9 && v.area === 9 && Math.hypot(u.x - v.x, u.y - v.y) <= 60,
            'Hãy đến gần người này ở sân khu phố.',
          )
          const outcome = play.brawl(u, v, t)
          if (!outcome) return v.name + ' né được! ' + offend(u, u.name + ' đánh hụt ' + v.name + '. ')
          struck(u, v, t)
          return outcome + offend(u, u.name + ' đã tấn công ' + v.name + '. ')
        }
        case 'quiz': {
          const question = clean(b.question, 220),
            answer = clean(b.answer, 100).toLowerCase()
          check(question && answer)
          w.quizzes.unshift({
            id: uid() + 1,
            at: t,
            author: u.name,
            owner: u.id,
            question,
            hint: clean(b.hint),
            answer,
            solved: [],
          })
          w.quizzes.splice(100)
          eventNotice('airQuiz', npc('quiz'), 'Có câu đố mới của ' + u.name + '!')
          return 'Đã gửi câu đố.'
        }
        case 'lotto': {
          check(typeof b.number === 'string' && /^[1-9]{3}$/.test(b.number) && b.price === c.ticket)
          integer(b.count, 1, Number.MAX_SAFE_INTEGER)
          pay(u, c.ticket * b.count)
          w.tickets.push({ id: u.id, number: b.number, count: b.count, price: c.ticket })
          earn(u, 'Mai là trúng', 1, w.date)
          return 'Đã mua ' + b.count + ' vé ' + b.number + '.'
        }
        case 'challenge': {
          check(['betel', 'pastry', 'tea', 'candles'].includes(b.key))
          check(!(u.challengeNext > t), 'Hãy nghỉ một chút trước lượt mới.')
          const seq = Array.from({ length: R.fair.memoMost }, () => 1 + rand(6))
          // No ingredient twice in a row, or two flashes look like one.
          for (let i = 1; i < seq.length; i++) if (seq[i] === seq[i - 1]) seq[i] = 1 + (seq[i] % 6)
          challenges.set(u.id, { seq, start: t, end: t + 240000, key: b.key })
          u.challengeNext = t + 15000
          return 'Nhìn kỹ thứ tự nguyên liệu nhé.'
        }
        // The list grows by one each round. The browser sends the longest one the player got right.
        case 'attempt': {
          const task = challenges.get(u.id)
          check(task && t <= task.end, 'Đã hết giờ hoặc chưa bắt đầu.')
          check(Array.isArray(b.seq) && b.seq.length <= task.seq.length)
          const n = b.seq.length
          check(t >= task.start + n * R.fair.memoStep, 'Xem hết nguyên liệu đã nhé.')
          challenges.delete(u.id)
          if (b.seq.some((x, i) => x !== task.seq[i]) || n < R.fair.memoFrom) return 'Chưa nhớ được. Thử lại lượt sau nhé!'
          const top = fairBest(u, 'fair', n)
          if (n < R.fair.memoGift) return 'Nhớ được ' + n + ' món. Nhớ đủ ' + R.fair.memoGift + ' món là có lễ vật.' + top
          const stat = R.fair.memoStat[task.key]
          if (!turnsLeft(u, 'fair')) return 'Nhớ được ' + n + ' món! Hôm nay đã nhận đủ lễ vật' + train(u, stat, t) + prize(u, 'attempt') + top
          useTurn(u, 'fair')
          race.add('gamer', u, n)
          awardItem(u, item(task.key))
          return 'Nhớ được ' + n + ' món! Nhận ' + R.goods[task.key][0] + wonFlower(u, 'orchid') + train(u, stat, t) + prize(u, 'attempt') + top
        }
        case 'capture':
          return capture(u, b, t)
        case 'zooBoard':
        case 'zooDonate':
          return visitZoo(u, b, t)
        case 'rings': {
          check(u.area === 9 && Math.min(Math.hypot(u.x - R.fair.atX, u.y - R.fair.atY), Math.hypot(u.x - R.fair.x, u.y - R.fair.y)) <= 45, 'Hãy đến gần quầy ném vòng.')
          check(t >= (u.nextRing || 0), 'Chờ vòng rơi xuống đã.')
          check(Number.isInteger(b.at) && Number.isInteger(b.to))
          const to = Math.min(t, Math.max(t - 1200, b.to))
          check(to - b.at >= 100 && to - b.at <= 15000, 'Canh lại hướng ném nhé.')
          const shot = R.ringHit(b.at, to, attributes(u)[4])
          const won = R.fair.prizes[shot.peg]
          const paid = turnsLeft(u,'rings') > 0
          u.nextRing = t + R.fair.delay
          u.ringShot = { ...shot, at: t }
          if (paid) useTurn(u,'rings')
          if (!won) return 'Trượt rồi! Canh lại một chút nhé.'
          earn(u, 'Ném vòng hội chợ')
          const amount = paid ? won.worth * power(u,'dragonPack') : 0
          if (paid) race.add('gamer', u, won.worth)
          u.coins += amount
          return (won.k === 'duck' ? 'Trúng vịt vàng!' : won.k === 'tall' ? 'Trúng chai cao!' : 'Trúng chai!') +
            (paid ? ' +' + amount + ' tem' : ' Đã hết lượt có thưởng hôm nay.') +
            (paid && won.k === 'duck' ? wonFlower(u, 'rose') + prize(u,'rings') : '') +
            (paid ? fairBest(u, 'rings', (today(u).rings || 0) + won.worth) : '')
        }
        case 'kick': {
          check(t >= u.next, 'Đợi lượt tiếp theo nhé.')
          u.next = t + 15000
          const distance = Math.abs((t % 2000) - 1000),
            goal = distance < 300 + attributes(u)[4]
          const paid = turnsLeft(u, 'kick') ? (goal ? 5 : 1) * power(u, 'dragonPack') : 0
          if (paid) useTurn(u, 'kick')
          u.coins += paid
          let message = (goal ? 'Ghi bàn!' : 'Sút chệch.') + (paid ? ' +' + paid + ' tem' : ' Hôm nay đã nhận đủ tem')
          if (goal) {
            message+=prize(u,'kick')
            if (paid) message += wonFlower(u, 'daisy')
            m.goals = (m.goals || 0) + 1
            message += train(u, 4, t)
          }
          if (goal && distance >= 300) message += ' · Bật cột!'
          message += ' · ' + match(u, t, goal, goal && distance >= 300)
          say(u.name, message, { ...speaker(u), kind: 'town', note: 'Sân bóng' })
          return message
        }
        case 'song':
          return requestSong(u, { track: (w.track + 1) % R.songs.length }, t)
        case 'requestSong':
          return requestSong(u, b, t)
        case 'listen':
          u.listening = b.on === true
          return ''
        case 'gift':
          check(v && v !== u)
          pay(u, integer(b.amount ?? 5), v)
          gave(u, v, t)
          inform(v, 'gift', u.name + ' tặng bạn ' + (b.amount ?? 5) + ' tem.', 'person', u.id)
          say('Quà tặng', u.name + ' tặng ' + v.name + ' ' + (b.amount ?? 5) + ' tem.')
          return 'Đã tặng.'
        case 'donate':
          pay(u, integer(b.amount))
          if(b.budget===true){
            w.tax+=b.amount
            w.budget.gifts+=b.amount
            logBudget(u,b.amount,'Đóng góp')
          } else w[b.social ? 'donations' : 'fund'] += b.amount
          m.donate += b.amount
          award(u, donationBadge, b.amount)
          if (w.chief === u.id) best(u, 2, m.donate)
          if (!b.budget && b.social && u.assisted) hidden(u, 15)
          return 'Cảm ơn bạn!'
        case 'speaker': {
          const msg = clean(b.text, 180)
          check(msg && !(t < u.voice), 'Mỗi lượt cách nhau 5 phút.')
          if (w.chief !== u.id) {
            if (u.freeVoice) u.freeVoice = false
            else {
              fee(u, c.speaker)
              m.speaker++
            }
          }
          u.spoke = w.date
          u.voice = t + c.speakerWait * 1000
          announce('📢 ' + u.name, msg, { ...speaker(u), kind: 'loa' })
          return 'Đã phát loa.'
        }
        case 'profile': {
          const name = clean(b.name, 18)
          check(b.age === undefined || b.age === ageOf(u), 'Tuổi tính theo ngày sinh, không sửa được.')
          check(name && !users.some((x) => x !== u && x.name === name), 'Tên đã có người dùng.')
          check(name === u.name || !isNPC(name), 'Tên này là của NPC trong khu phố. Hãy chọn tên khác.')
          const hair = b.gender ?? u.hair
          const color = b.color ?? u.color
          check([0, 1].includes(hair) && colors.includes(color), 'Kiểm tra lại giới tính hoặc màu áo.')
          const regender = hair !== u.hair
          check(b.body === undefined && (b.skin === undefined || b.skin === (u.skin || 0)), 'Đổi ngoại hình ở chỗ ' + npcIn('salon') + '.')
          // A new gender gets hair that suits.
          const body = u.body?.slice()
          if (body && regender) {
            body[1] = R.body.plain[hair][1]
            if (hair) body[5] = body[6] = 0
          }
          const n = (name !== u.name ? c.rename : 0) + (regender ? c.gender : 0)
          const registered = name !== u.name || regender
          check(registered || color !== u.color, 'Chưa có thông tin nào thay đổi.')
          check(b.fee === undefined || b.fee === n, 'Lệ phí đã thay đổi. Hãy kiểm tra lại.')
          fee(u, n)
          if (registered)
            u.changes.unshift({ at: gameTime(t), old: u.name, name, fee: n, ...(regender && { gender: hair }) })
          u.name = name
          u.hair = hair
          if (body) u.body = body
          u.color = color
          return 'Đã cập nhật hồ sơ.'
        }
        case 'repair': {
          check(atStation(u, R.garage), 'Hãy đến tiệm xe.')
          // One ride, or several at once: ids. The fee is the sum of the single fees.
          const ids = Array.isArray(b.ids) ? [...new Set(b.ids)] : [b.id]
          const rides = u.items.filter((o) => ids.includes(o.id)), [o] = rides
          check(o && rides.length === ids.length && rides.every((o) => R.vehicleKeys.includes(o.k) && R.durability(o) < 100), 'Không có gì cần sửa.')
          const cost = rides.reduce((n, o) => n + landmark.off(R.repairFee(o, c), w.landmarks, 'repair'), 0)
          check(b.price === cost, 'Phí sửa đã thay đổi. Hãy kiểm tra lại.')
          fee(u, cost)
          for (const o of rides) {
            o.distance = 0
            earn(u, 'Còn dùng tốt chán')
          }
          if (rides.length > 1) return 'Đã sửa và chăm sóc ' + rides.length + ' phương tiện. Tất cả khỏe như mới!'
          return R.mounts.includes(o.k) ? R.goods[o.k][0] + ' đã khỏe lại · Sức 100%.' : 'Đã sửa ' + R.goods[o.k][0] + ' · Độ bền 100%.'
        }
        case 'buy': {
          const key = b.key
          check(typeof key === 'string' && R.goods[key]?.[2])
          const vehicle = R.vehicleKeys.includes(key)
          if (vehicle) check(atStation(u, R.garage), 'Hãy đến tiệm xe.')
          const grade = vehicle ? integer(b.grade ?? 0, 0, R.grades.length - 1) : 0
          const cost = R.discounted(
            vehicle ? R.vehicleValue({ k: key, grade }) : key === 'thread' ? c.thread : key === 'lasso' ? c.lassoPrice : R.goods[key][2],
            companion(u),
            'bargain',
            c,
          )
          check(cost === b.price)
          const count = integer(b.count ?? 1, 1, 100)
          spaceFor(u, { k: key }, count)
          pay(u, cost * count)
          if (!R.goods[key][3]) award(u, 25, 1, w.date)
          for (let i = 0; i < count; i++) u.items.push(item(key, grade))
          return 'Đã mua ' + times(count) + R.goods[key][0] + (count > 1 ? ' · −' + cost * count + ' tem.' : '')
        }
        case 'suit': {
          const key = b.key
          check(typeof key === 'string' && Object.hasOwn(R.suitOf, key))
          check(atStation(u, R.tailor), 'Hãy đến gặp ' + npcIn('tailor') + ' ở tiệm may.')
          check(R.suitOf[key][0] === shopSeason(t), 'Bộ này chỉ bán đúng mùa.')
          const cost = R.discounted(R.suitPrice(key, c), companion(u), 'bargain', c)
          check(cost === b.price, 'Giá đã thay đổi. Hãy xem lại.')
          const count = integer(b.count ?? 1, 1, 100)
          spaceFor(u, { k: key }, count)
          pay(u, cost * count)
          for (let i = 0; i < count; i++) u.items.push(item(key, 0))
          return 'Đã mua ' + times(count) + R.goods[key][0] + ' · −' + cost * count + ' tem.'
        }
        case 'makeup': {
          check(atStation(u, R.salon), 'Hãy đến gặp ' + npcIn('salon') + '.')
          const next = R.readBody(b.body, u.hair)
          check(next, 'Hãy chọn lại kiểu tóc và màu da.')
          check(String(next) !== String(u.body), 'Bạn đang để đúng dáng này rồi.')
          const cost = R.makeupPrice(u, next, companion(u), c)
          check(cost === b.price, 'Giá đã thay đổi. Hãy xem lại.')
          pay(u, cost)
          u.makeup ||= R.body.parts.map(() => [])
          next.forEach((n, i) => (u.makeup[i] = [...new Set([...u.makeup[i], ...(u.body ? [u.body[i]] : []), n])]))
          u.body = next
          return 'Đã đổi ngoại hình' + (cost ? ' · −' + cost + ' tem.' : '.')
        }
        case 'pickup': {
          const i = w.drops.findIndex((d) => d.o.id === b.id),
            d = w.drops[i]
          check(
            d && u.area === 9 && Math.hypot(u.x - d.x, u.y - d.y) <= 50,
            'Đồ đã hết hạn, đã được nhặt hoặc bạn đứng quá xa.',
          )
          space(u, d.o)
          receive(u, d)
          w.drops.splice(i, 1)
          return 'Nhặt được ' + label(d.o)
        }
        case 'depotSell':
        case 'depotBuy':
          return tradeAtDepot(u, b, t)
        case 'petName':
        case 'petFeed':
        case 'petHeal':
        case 'petRace':
          return care(u, b, t)
        case 'eraseSouvenir':
        case 'destroy':
        case 'drop':
        case 'equip':
        case 'look':
        case 'send':
        case 'sell':
        case 'eat':
        case 'open':
        case 'unseal':
          return inventory(u, b, t)
        case 'withdraw':
        case 'propose':
        case 'accept':
        case 'invite':
        case 'marry':
        case 'divorce':
        case 'card':
          return marriage(u, b, t)
        default:
          return social(u, b, t, v)
      }
    }
    const colors = ['#ff744f', '#38b8bd', '#9b84ed', '#ffbf35']
    // Pays each welcome step once. Residents from before this feature have no welcome record.
    function greet(u, b) {
      const tour = u.welcome
      if (!tour || tour.done.length === Object.keys(R.welcomeSteps).length) return ''
      const role = b.a === 'daily' ? 'daily' : b.a === 'meet' && b.role
      let changed = false
      if (role && !tour.met.includes(role) && tour.met.length < R.welcomeMeets) {
        tour.met.push(role)
        changed = true
      }
      const passed = {
        home: status(u) !== 'shelter',
        meet: tour.met.length >= R.welcomeMeets,
        work: u.workCount > 0,
        game: b.a === 'rings' || b.a === 'well' || (b.a === 'seasonPlay' && !u.seasonRound) || (b.a === 'finishTask' && ['catch', 'search', 'dig'].includes(yard.view(u)?.key)),
      }
      const fresh = Object.keys(R.welcomeSteps).filter((k) => passed[k] && !tour.done.includes(k))
      if (!fresh.length) {
        if (changed) persist()
        return ''
      }
      tour.done.push(...fresh)
      u.coins += fresh.length * w.cfg.welcome
      const all = tour.done.length === Object.keys(R.welcomeSteps).length
      if (all) say('Khu phố', '🎉 ' + u.name + ' đã quen đường quen lối. Chào mừng hàng xóm mới!')
      persist()
      return (
        '🧭 Chào phố · ' + fresh.map((k) => R.welcomeSteps[k]).join(', ') + ' ✓ +' + fresh.length * w.cfg.welcome + ' tem' +
        (all ? ' · Đã xong cả ' + tour.done.length + ' bước!' : '')
      )
    }
    // One more yellow card. The last one is red and sends the resident to the camp.
    function offend(u, notice) {
      const c = w.cfg
      u.strikes = (u.strikes || 0) + 1
      if (u.strikes < c.cardLimit) {
        const warning = 'Thẻ vàng ' + u.strikes + '/' + c.cardLimit + '.'
        say(npc('police'), notice + warning)
        return warning
      }
      u.convictions = (u.convictions || 0) + 1
      u.jailed = { day: w.date, n: R.raisesToday(u, w.date) + 1 }
      const t = Date.now()
      const { minutes, fine } = R.sentence(c, w.policy, u.jailed.n)
      // The clever ones talk their way out sooner.
      const duration = Math.round(minutes * 60 * (1 - R.campCut(attributes(u)[2]) / 100)) * 1000
      jail(u, { start: t, end: t + duration, duration, fine, paid: 0 })
      best(u, convictionBadge, u.convictions)
      if (u.jailed.n >= 3) hidden(u, 25)
      say(npc('police'), notice + 'Thẻ đỏ! ' + u.name + ' vào trại cải tạo ' + (duration / 60000).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' phút.')
      return 'Thẻ đỏ!'
    }
    function jail(u, sentence) {
      u.rehab = sentence
      u.listening = false
      u.work = 0
      yard.jobs.delete(u.id)
    }
    // Everything a resident starts with, apart from who they are and where they stand.
    function blankResident() {
      return {
        age: 18,
        base: initialStats(),
        changes: [],
        month: month(),
        training: [],
        policy: { ...R.basePolicy },
        awards: {},
        records: {},
        reviews: [],
        streak: 0,
        workCount: 0,
        strikes: 0,
        convictions: 0,
        tie: rand(10000000),
        x: 240,
        y: 196,
        area: -1,
        next: 0,
        coins: w.cfg.start,
        items: [],
        progress: 0,
        welcome: { met: [], done: [] },
      }
    }
    function createResident(name) {
      const u = { id: users.length + 1, token: crypto.randomUUID(), name, ...blankResident() }
      const pos = square.spawnInSquare(
        u.id,
        users.filter((x) => !x.gone).map((x) => ({ area: 9, x: x.sx, y: x.sy })),
      )
      u.sx = pos.x
      u.sy = pos.y
      users.push(u)
      diary.arrived(u)
      return u
    }
    const friends = friendly.create({
      w, users, check, person, date,
      inform: (...news) => inform(...news),
      award: (u) => award(u, duoBadge),
      hearted: (u) => earn(u, 'Thả tim mỏi tay'),
      befriended: (u, n) => best(u, badgeOf.get('Quen hết cả xóm'), n),
      announce: (text) => eventNotice('airDuo', 'Loa phường', text),
    })
    const race = weekly.create({
      w, users, person, date,
      monday: diaries.monday,
      worth: wealth,
      home: charm,
      beauty: (u) => { const { dress, pet } = R.beauty(u.items); return dress + pet },
      inform: (...news) => inform(...news),
      announce: (text) => eventNotice('airRank', 'Loa phường', text),
    })
    diary = diaries.create({
      w, users, check, person, clean, date,
      housed: (u) => status(u) !== 'shelter',
      admin: (u) => isGM(u),
      inform: (...news) => inform(...news),
      announce: (text) => eventNotice('airPaper', 'Loa phường', text),
      bond: (ids) => friends.together(ids, 'keepsake'),
    })
    const play = playground.create({
      users,
      luck: (u) => attributes(u)[0],
      strength: (u) => attributes(u)[1],
      dodges: (u) => chance(R.dodgeOdds(attributes(u)[4], w.cfg)),
      thundered(struck) {
        for (const u of struck) earn(u, 'Cột thu lôi khu phố')
        say('Khu phố', '⚡ Thiên Lôi vừa điểm danh ' + struck.map((u) => u.name).join(', ') + '. Đen như cục than!')
      },
      w, check, person, online, friends,
      gear: (u) => u.items.filter((o) => o.worn).map((o) => o.k),
      weather: (t) => sky.weatherAt(gameTime(t), w.cfg.weatherMode, w.clock?.speed, w.cfg.seasonMode || seasons.shows[w.show?.key]?.season),
      announce: (text) => say('Khu phố', text),
      offend,
      earn,
      struck,
      mirrored: (u) => hidden(u, 21),
      // Uses up one of these. Things on sale or handed over are no longer in the bag.
      spend(u, k) {
        const i = u.items.findIndex((o) => o.k === k && !o.broken)
        return i >= 0 && !!u.items.splice(i, 1).length
      },
      busy: (v) => !!activity(v) || v.workout?.end > Date.now() || [w.party, w.meeting].some((x) => x && (x.host === v.id || x.guests.includes(v.id))),
    })
    hexed = (u) => play.hexed(u, Date.now())
    const warden = wardens.create({
      unfriend(id) {
        friends.forget(id)
        diary.forget(id)
        race.forget(id)
        play.forget(id)
      },
      inform: (...news) => inform(...news),
      w, users, lots, sales, check, integer, clean, person, uid, appoint, jail, release, rand,
      newToken: () => crypto.randomUUID(),
      today: () => date(w.date),
      blank: blankResident,
      isGM: (u) => !!u.role,
      homePrice: (kind) => R.homeQuote(kind, w.cfg)?.base || 0,
      announce: (text) => say(npc('police'), text),
      forget(u) {
        challenges.delete(u.id)
        yard.jobs.delete(u.id)
      },
      freeName(text, u) {
        const name = clean(text, 18)
        check(name && !users.some((x) => x !== u && x.name === name), 'Tên trống hoặc đã có người dùng.')
        check(!isNPC(name), 'Tên này là của NPC trong khu phố. Hãy chọn tên khác.')
        return name
      },
      toSquare(u) {
        const pos = square.spawnInSquare(u.id, users.filter((x) => x !== u && !x.gone).map((x) => ({ area: 9, x: x.sx, y: x.sy })))
        Object.assign(u, { area: 9, x: pos.x, y: pos.y, sx: pos.x, sy: pos.y, hidden: false, idleSince: Date.now() })
        yard.jobs.delete(u.id)
      },
      // Notices on the board carry only a name, chat lines carry the sender.
      purge(u) {
        const before = w.chat.length + w.posts.length
        w.chat = w.chat.filter((m) => m.sender !== u.id)
        w.posts = w.posts.filter((p) => p.author !== u.name)
        chatVersion++
        return before - w.chat.length - w.posts.length
      },
    })
    function createTests(count) {
      integer(count, 1, 200)
      const names = new Set(users.map((x) => x.name))
      let serial = users.length
      for (let i = 0; i < count; i++) {
        let name
        do name = 'Test ' + String(++serial).padStart(3, '0')
        while (names.has(name))
        const target = createResident(name)
        target.test = true
        delete target.welcome
        placeTest(target)
        target.hair = rand(2)
        target.body = R.randomBody(target.hair)
        target.color = pick(colors)
        target.born = +date(w.date).slice(0, 4) - 19 - rand(32)
        target.birth = String(1 + rand(12)).padStart(2, '0') + '-' + String(1 + rand(28)).padStart(2, '0')
      }
      return 'Đã tạo ' + count + ' nhân vật test.'
    }
    function editResident(target, b) {
      check(target, 'Không tìm thấy nhân vật.')
      const coins = b.coins === undefined ? target.coins : integer(b.coins, 0, R.maxGMCoins)
      if (b.coins !== undefined)
        check(target.coins === b.previousCoins, 'Số dư vừa thay đổi. Hãy làm mới trước khi lưu.')
      const base = target.base.slice()
      if (b.base !== undefined) {
        check(Array.isArray(b.base) && b.base.length === R.stats.length)
        for (let i = 0; i < base.length; i++) base[i] = integer(b.base[i], 0, 100)
      }
      let message = 'Đã cập nhật ' + target.name
      if (b.key !== undefined) {
        const k = b.key
        check(typeof k === 'string' && Object.hasOwn(R.goods, k) && !['tem', 'ring', 'medal'].includes(k))
        const grade = integer(b.grade, 0, R.goods[k][4] ? R.grades.length - 1 : 0)
        const count = integer(b.count, 1, 500)
        check(
          fits(target, Array(count).fill({ k, grade })),
          'Túi không đủ chỗ. Chưa lưu thay đổi.',
        )
        for (let i = 0; i < count; i++) target.items.push(item(k, grade))
        message += ' · +' + count + ' ' + R.goods[k][0]
      }
      if (coins !== target.coins) message += ' · ' + target.coins + ' → ' + coins + ' tem'
      if (b.base !== undefined) message += ' · chỉ số gốc'
      target.coins = coins
      target.base = base
      return message
    }
    // account is given when the server asks people to sign in. Then the browser's own code opens nothing.
    function api(b, account) {
      settle()
      const t = Date.now()
      const holder = () => users.find((v) => v.token === b.token)
      // A character from before the sign-in may be brought along once, by the browser that still holds it.
      const old = () => {
        const v = b.token && holder()
        return v && !v.gone && !v.test && !account.taken(v.id) ? v : undefined
      }
      let u = b.a === 'recover' ? warden.recover(b.code, t) : account ? person(account.resident) : holder()
      if (account && b.a === 'claim' && (!u || u.gone)) {
        u = old()
        check(u, 'Nhân vật này không nối được nữa. Hãy xin chủ phố mã khôi phục.')
        account.take(u.id)
        persist()
        b = { ...b, a: 'poll' }
      }
      if (u?.gone) {
        if (b.a !== 'join')
          throw Object.assign(Error('join'), { town: R.townTitle(w.town), today: date(w.date), notice: 'Nhân vật cũ đã bị GM xoá. Bạn có thể tạo nhân vật mới.' })
        u = undefined
      }
      if (u && warden.banned(u, t))
        throw Object.assign(Error('banned'), { town: R.townTitle(w.town), ban: { name: u.name, end: u.ban.end, reason: u.ban.reason } })
      if (account && b.a === 'recover') account.take(u.id)
      if (b.a === 'join') {
        const name = clean(b.name, 18)
        check(name && !users.some((v) => v !== u && v.name === name), 'Chọn tên khác nhé!')
        // Looks are chosen once here. Later changes go through the registry, like the name and age.
        check(!u || u.name === name, 'Hãy đến hộ tịch để đổi tên.')
        if (!u) {
          check(!isNPC(name), 'Tên này là của NPC trong khu phố. Hãy chọn tên khác.')
          const skin = integer(b.skin ?? 0, 0, R.skins.length - 1), gender = b.hair === 1 ? 1 : 0
          const body = b.body === undefined ? R.body.plain[gender].slice() : R.readBody(b.body, gender)
          check(body && !body.slice(5, 10).some(Boolean), 'Hãy chọn lại kiểu tóc và màu da.')
          const papers = readBorn(b.birth)
          u = Object.assign(createResident(name), papers)
          u.hair = gender
          if (b.skin === undefined) u.body = body
          else u.skin = skin
          u.color = colors.includes(b.color) ? b.color : '#ff744f'
          account?.take(u.id)
        }
        say('Khu phố', u.name + ' vừa vào phố.')
      }
      if (!u) {
        const mine = account && old()
        const moved = !account && b.token && users.some((v) => v.lastToken === b.token)
        throw Object.assign(Error('join'), {
          town: R.townTitle(w.town),
          today: date(w.date),
          old: mine && { name: mine.name },
          notice: moved ? 'Nhân vật này đã được chuyển sang thiết bị khác bằng mã khôi phục.' : undefined,
        })
      }
      if (account?.owner && u.role !== 'owner') {
        u.role = 'owner'
        noteGM(u, 'Nhận quyền chủ phố theo tài khoản.', t)
      }
      const elapsed = t - u.seen
      const newDay = u.loginDay !== w.date
      if (newDay) {
        u.quietDays = u.loginDay === w.date - 1 && !(u.spoke === w.date - 1) ? (u.quietDays || 0) + 1 : 1
        u.loginDay = w.date
        if (u.quietDays % 30 === 0) hidden(u, 5)
        u.training = u.training.filter((x) => x.end > gameTime(t))
        for (const o of u.items) if (o.expires <= gameTime(t)) o.worn = false
      }
      if (u.creditDay !== w.date) {
        u.creditDay = w.date
        u.credited = 0
        u.progress = 0
      }
      let earned = false
      if (
        !u.rehab &&
        elapsed > 0 &&
        elapsed <= 8000 &&
        status(u) === 'resident'
      ) {
        u.progress +=
          elapsed * power(u, 'flipPhone') + Math.min(elapsed, Math.max(0, (u.snack || 0) - u.seen))
        if (u.progress >= w.cfg.onlineMinutes * 60000) {
          u.progress -= w.cfg.onlineMinutes * 60000
          const reward = 1 + buff(u, 'extraTem') + landmark.bonus(w.landmarks, 'online')
          u.coins += reward
          u.credited += reward
          earned = true
        }
      }
      if (!u.rehab && elapsed > 0 && elapsed <= 8000) diary.stayed(u, elapsed)
      if (u.idleSince == null || elapsed >= 8000) u.idleSince = t
      u.seen = t
      const result = action(u, b, t)
      if (u.area === 19 && w.park.end <= t) {
        refreshPark(t)
        persist()
      }
      const collected = collectRelics(u)
      const greeting = greet(u, b)
      if (newDay || earned || collected || !['move', 'poll', 'beginTask', 'cancelTask', 'chat', undefined].includes(b.a))
        persist()
      if (['move', 'beginTask', 'cancelTask'].includes(b.a)) moved.set(u.id, ++motion)
      const gm = !server || isGM(u), owner = !server || isOwner(u)
      if (
        u.partner &&
        !u.rehab &&
        !person(u.partner).rehab &&
        u.area === 9 &&
        online(person(u.partner)) &&
        person(u.partner).area === 9 &&
        u.pairDay !== w.date
      ) {
        const wedding = w.weddings.find((x) => x.id === u.pair)
        if (wedding && w.date - Date.parse(wedding.day) / DAY < 30) {
          u.pairDay = w.date
          award(u, 7, 1, w.date)
          persist()
        }
      }
      // Presence changes invalidate the roster. Otherwise only send changed positions and chat.
      const current = users
        .filter(online)
        .map((x) => x.id)
        .join(',')
      if (current !== presence) {
        presence = current
        revision++
      }
      const sync = {
        version: [
          Number(atDepot(u)),
          epoch,
          revision,
          u.id,
          (u.tonics || []).filter((x) => x.end > t).length,
          Math.floor((t + u.id * 379) / 30000),
        ].join('/'),
        motion,
        chatVersion,
      }
      if ((b.a === 'poll' || b.a === 'move') && b.sync?.version === sync.version) {
        const moves = []
        for (const [id, seq] of moved)
          if (seq > b.sync.motion) {
            const x = person(id)
            if (online(x) && (!x.hidden || x === u))
              moves.push({
                id,
                x: x.x,
                y: x.y,
                sx: x.sx,
                sy: x.sy,
                area: x.area,
                idleSince: x.idleSince,
                rideLeft: !!x.rideLeft,
                activity: activity(x) || null,
              })
          }
        return {
          delta: true,
          sync,
          now: t,
          moves,
          fx: play.recent(t),
          chat: b.sync.chatVersion === chatVersion ? undefined : w.chat,
          // The radio changes songs without saving the town.
          track: w.track,
          start: w.start,
        }
      }
      const roster = users.filter((x) => !x.gone).map((x) => ({
        id: x.id,
        name: x.name,
        skin: skinOf(x),
        color: x.color,
        hair: x.hair,
        age: ageOf(x),
        bornOn: x.share ? x.birth : undefined,
        online: online(x),
        management: gm
          ? { test: !!x.test, housed: status(x) !== 'shelter' && !x.rehab, coins: x.coins, base: x.base, items: x.items.length,
              role: x.role, warned: x.warned || 0, mute: warden.muted(x, t) ? x.mute : undefined, ban: warden.banned(x, t) ? x.ban : undefined, recovery: warden.recovery(x, t) }
          : undefined,
        partner: x.partner,
        awards: x.awards,
        title: x.title,
        titleRank: x.titleRank,
        office: officeOf(x),
        look: x.flair && { name: x.flair.name, title: x.flair.title },
        face: x.face,
        strikes: x.strikes || 0,
        convictions: x.convictions || 0,
        bloom: x.bloom || 0,
        rehab: x.rehab,
        birthday: x.share && birthday(x) ? x.birth : undefined,
        picks: x.month.picks.length,
        score: score(x),
        size: (x.born ? R.sizeAt(ageOf(x)) : 1) * (1 + buff(x, 'giant') / 100),
        pet: petRecord(x.items.find((o) => o.worn && R.pets.includes(o.k))),
        rideLeft: !!x.rideLeft,
        vehicleGrade: vehicleOf(x)?.grade,
        gear: R.looks(x.items),
        // The set that is on in full, shown or not: a slay brings it out.
        suit: R.fullSuit(x.items.filter((o) => o.worn && !o.broken).map((o) => o.k)),
        aura: fullSet(x) || undefined,
        hat: R.looks(x.items).includes('hat'),
        snack: x.snack > t,
      }))
      const actors = roster
        .filter((x) => x.online)
        .map((x) => {
          const v = person(x.id)
          return {
            ...x,
            activity: activity(v),
            idleSince: v.idleSince,
            workout: v.workout && { start: v.workout.start, end: v.workout.end },
            area: v.area,
            x: v.x,
            y: v.y,
            sx: v.sx,
            sy: v.sy,
            hidden: v.hidden,
          }
        })
      const wheel = vehicleOf(u), rides = ridesOf(u)
      const stats = attributes(u)
      const mine = roster.find((x) => x.id === u.id)
      return {
        live: true,
        park: w.park,
        centerTops: Object.fromEntries(Object.entries(w.centerTops).map(([span, top]) =>
          [span, Object.fromEntries(Object.entries(top.best).map(([k, v]) => [k, { points: v.points, name: person(v.id)?.name || 'Cư dân cũ' }]))])),
        zoo: w.zoo,
        sync,
        history: w.history.slice(0, 12),
        prices: w.prices,
        me: {
          ...u,
          // The order of the answers would give the right one away.
          trivia: undefined,
          landmarkAsk: undefined,
          usage: R.capacityKeys.map((k, i) => used(u, i)),
          bagLimits: R.capacityKeys.map((k, i) => R.bagLimit(u, i, w.cfg)),
          bagLevels: R.capacityKeys.map((k, i) => u.bagLevels?.[i] || 0),
          autoRent: !!u.autoRent,
          // Pay for time spent in the town goes on all day, goal is only what the daily quest asks for.
          // The browser counts down from here by itself.
          pay: status(u) === 'resident' && {
            got: u.credited,
            goal: w.cfg.onlineMax,
            next: 1 + buff(u, 'extraTem') + landmark.bonus(w.landmarks, 'online'),
            left: Math.max(0, w.cfg.onlineMinutes * 60000 - u.progress),
            rate: power(u, 'flipPhone'),
            at: t,
          },
          stats,
          age: mine.age,
          skin: mine.skin,
          size: mine.size,
          look: mine.look,
          pet: mine.pet,
          perks: companion(u),
          vehicleGrade: wheel?.grade,
          gear: mine.gear,
          aura: mine.aura,
          suit: mine.suit,
          hat: mine.hat,
          speed:
            (1 + (buff(u, 'swift') + landmark.bonus(w.landmarks, 'walk')) / 100) *
            (R.pace(stats[3]) + rides.reduce((n, o) => n + R.vehicleSpeed(o) / 100, 0)),
        },
        townStats: townStats(actors.length),
        online: actors.filter((x) => !x.hidden || x.id === u.id),
        roster,
        now: t,
        clock: w.clock,
        turns: Object.fromEntries(['search', 'dig', 'well', 'work', 'kick', 'rings', 'fair', 'trivia', 'event', 'landmark', 'festival', 'garden'].map((k) => [k, turnsLeft(u, k)])),
        feedback: [result?.feedback ?? result, greeting].filter(Boolean).join(' · '),
        appraisal: result?.appraisal,
        unseal: result?.unseal,
        eventResult: result?.event,
        center: result?.center,
        build: result?.build,
        quiz: result?.quiz,
        wonder: result?.wonder,
        // left: how often the chief may still pick in this term.
        landmarks: w.landmarks && {
          ...w.landmarks,
          left: picksLeft(w.landmarks),
          quizGoal: quizGoal(),
          // The tally tells what the hidden tasks look at, so it stays here.
          sites: Object.fromEntries(Object.entries(w.landmarks.sites || {}).map(([k, v]) => [k, { ...v, tally: undefined }])),
        },
        landmarkTips: landmarkSecrets.known(w.landmarks, u.id === w.chief),
        festival: w.festival || null,
        garden: w.garden || {},
        diary: result?.diary,
        level: status(u),
        gm,
        gmOwner: owner,
        gmLog: gm ? w.gmLog || [] : undefined,
        audit: owner ? w.audit : undefined,
        discipline: gm ? w.discipline : undefined,
        cfg: w.cfg,
        challenge: b.a === 'challenge' ? challenges.get(u.id) : undefined,
        birthday: birthday(u),
        year: date(w.date).slice(0, 4),
        today: date(w.date),
        project: w.project,
        party: w.party,
        meeting: w.meeting,
        album: w.album,
        friends: friends.view(u),
        workmates: friendsOf(u).filter((v) => working(v, t) && online(v)).map((v) => v.id),
        keepsakes: Object.fromEntries(users.map((x) => [x.id, diary.count(x.id)]).filter(([, n]) => n)),
        fx: play.recent(t),
        snowman: w.snowman || null,
        show: w.show || null,
        fines: (w.fines || []).filter((f) => gm || f.user === u.id),
        election: w.election,
        forced: mustVote(u),
        policy: w.policy,
        chief: w.chief,
        tax: w.tax,
        reserve: w.reserve || 0,
        opinion: w.chief ? satisfied() : null,
        budget:w.budget,
        recipients:users.filter(x=>!x.test&&!x.gone).length,
        contests:w.contests,
        outdoors:w.outdoors,
        town: w.town,
        donations: w.donations,
        posts: w.posts,
        chat: w.chat,
        weddings: w.weddings.map(({ cards, ...e }) => ({
          ...e,
          cards: e.ids.includes(u.id) ? cards : undefined,
        })),
        game: w.game,
        tracks: w.tracks,
        track: w.track,
        start: w.start,
        date: w.date,
        claimed: u.day === w.date,
        exercised: u.exercise === w.date,
        job: yard.view(u),
        petals: w.petals?.day === w.date ? { name: person(w.petals.id)?.name, score: w.petals.score } : null,
        petalTurns: Math.max(0, w.cfg.petalTurns + power(u, 'retroWatch', 0) - (u.petals?.day === w.date ? u.petals.turns : 0)),
        writing: w.writing,
        npc: w.npc,
        trivia: viewTrivia(u),
        race: race.view(u),
        podiums: b.a === 'podiums' ? w.podiums : undefined,
        fairDay: w.fair?.day === w.date ? w.fair : {},
        fairMine: u.fair?.day === w.date ? u.fair : {},
        quizzes: w.quizzes.map(({ answer, owner, solved, missed, hint, ...q }) => ({
          ...q,
          // Owner 0 is the quiz keeper, who may have been renamed.
          author: owner ? q.author : npc('quiz'),
          hint: t - q.at >= 30000 ? hint : '',
          mine: u.id === owner,
          done: solved.includes(u.id),
          count: solved.length,
        })),
        drops: w.drops,
        rain: w.rain,
        listings: sales,
        depot: atDepot(u) ? w.depot : [],
        suitSeason: shopSeason(t),
        lots: lots.filter((l) => !l.closed).map(({ leases, advance, ...l }) => ({
          ...l,
          name: name(l),
          address: l.name,
          open: welcomes(l, u),
          furniture:l.owner && l.kind!=='hotel' && welcomes(l, u)?furniture(person(l.owner)):[],
          room:l.owner && l.kind!=='hotel'?person(l.owner).room:undefined,
          charm:l.owner && l.kind!=='hotel'?charm(person(l.owner)):undefined,
          praises:l.owner && l.kind!=='hotel'?race.praises(person(l.owner)):undefined,
          occupied: leases.map((t) => t.room),
          stay: leases.find((x) => x.id === u.id),
        })),
        lottery: {
          tickets: w.tickets.filter((x) => x.id === u.id),
          date: date(w.drawDay),
          fund: w.fund + w.carry + w.dailyPool + (+date(w.drawDay).slice(-2) <= w.extra ? 1 : 0),
          sales: w.tickets.reduce((a, x) => a + x.count * x.price, 0),
          buyers: new Set(w.tickets.map((x) => x.id)).size,
          results: w.results,
        },
      }
    }
    // Migrate owned pets as well as those waiting for pickup or a new owner.
    let upgraded = rollTops(gameTime()) || turned
    // Older depots did not record the sale time. Give those listings one full day on upgrade.
    for (const entry of w.depot) {
      if (entry.expiresAt !== undefined) continue
      entry.soldAt ??= now
      entry.expiresAt = R.isSouvenir(entry.o) ? null : entry.soldAt + DAY
      upgraded = true
    }
    for (const entry of w.drops) {
      if (entry.expiresAt !== undefined) continue
      entry.expiresAt = R.isSouvenir(entry.o) ? null : (entry.at ?? now) + w.cfg.dropMinutes * 60000
      upgraded = true
    }
    function upgradePet(o) {
      if (o && R.pets.includes(o.k) && (!o.pet?.bonuses || (R.buffCount(o.grade, o.k) && !o.pet?.buffs))) {
        petRecord(o)
        upgraded = true
      }
    }
    for (const user of users) {
      user.items.forEach(upgradePet)
      user.pending?.forEach(upgradePet)
    }
    for (const group of [sales, w.depot, w.drops, w.sand, w.bin]) {
      for (const entry of group) upgradePet(entry.o)
    }
    if (upgraded) persist()
    api.settle = settle
    api.book = w.accounts ||= {}
    api.persist = persist
    api.title = () => R.townTitle(w.town)
    return api
  }
})()
if (typeof module !== 'undefined') module.exports = runTown
