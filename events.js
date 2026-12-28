// Neighbours who come only for a holiday, with their daily gift, games and collection.
// Shared by the authoritative town and the browser, like seasons.js.
const townEvents = (() => {
  const seasons = typeof module !== 'undefined' ? require('./seasons') : townSeasons
  const spot = { x: 708, y: 160, atX: 690, atY: 190 }
  const DAY = 86400000
  const solar = (year, month, day) => Date.UTC(year, month - 1, day) / DAY
  const lunar = (year, name) => seasons.calendar(year).find((e) => e.name === name).start
  // `from` gives the first civil day. Pieces are [name, emoji]; Christmas pieces come from xmas.png in this order.
  const hosts = [
    {
      key: 'noel',
      name: 'Ông già Noel',
      job: 'Sự kiện Giáng sinh',
      icon: '🎅',
      days: 22,
      from: (y) => solar(y, 12, 15),
      art: true,
      greeting: 'Hô hô hô! Giúp ông phát quà rồi chọn đồ trang trí mang về nhé!',
      trip: 'Chuyến phát quà',
      stages: ['catch', 'pairs', 'drop'],
      prize: 'santaHat',
      title: 'Treo tất đầu giường',
      pieces: [
        ['Mũ len đỏ', '🧶'], ['Bánh gừng ca cao', '🍪'], ['Cành quả đỏ', '🌿'], ['Cây thông nhỏ', '🌲'],
        ['Ngôi sao đỏ', '⭐'], ['Hộp quà', '🎁'], ['Quả châu ren', '🔴'], ['Bánh gừng mật', '🍪'],
        ['Găng tay len', '🧤'], ['Lá nhựa ruồi', '🍃'], ['Cây thông đèn', '🎄'], ['Mũ Noel nhỏ', '🎅'],
        ['Bánh gừng kem', '🍪'], ['Quả châu ấm', '🔴'], ['Kẹo gậy', '🍭'], ['Tất Noel', '🧦'],
      ],
    },
    {
      key: 'tet',
      name: 'Ông Đồ',
      job: 'Hội xuân',
      icon: '🧧',
      days: 14,
      from: (y) => lunar(y, 'Tết Nguyên đán') - 7,
      skin: 4,
      awning: ['#c62629', '#ffc83c'],
      greeting: 'Năm mới an khang! Vào hái lộc và nhận chữ đầu xuân nhé.',
      trip: 'Chuyến du xuân',
      stages: ['catch', 'pairs'],
      prize: 'gold',
      title: 'Phượng múa rồng bay',
      pieces: [['Bao lì xì', '🧧'], ['Bánh chưng', '🍱'], ['Hoa mai', '🌼'], ['Hoa đào', '🌸'], ['Pháo hoa', '🎆'], ['Quả quýt', '🍊'], ['Đầu lân', '🦁'], ['Đèn lồng', '🏮']],
    },
    {
      key: 'moon',
      name: 'Chú Cuội',
      job: 'Hội trăng rằm',
      icon: '🏮',
      days: 9,
      from: (y) => lunar(y, 'Tết Trung thu') - 7,
      skin: 5,
      awning: ['#3d4f9e', '#ffb347'],
      greeting: 'Trăng tròn rồi! Rước đèn, phá cỗ với chú nào.',
      trip: 'Đêm phá cỗ',
      stages: ['catch', 'pairs'],
      prize: 'gold',
      title: 'Rước đèn ông sao',
      pieces: [['Bánh trung thu', '🥮'], ['Đèn lồng', '🏮'], ['Thỏ ngọc', '🐇'], ['Vầng trăng', '🌕'], ['Ông sao', '⭐'], ['Trái bưởi', '🍈'], ['Trống lân', '🥁'], ['Mặt nạ', '🎭']],
    },
    {
      key: 'ween',
      name: 'Phù Thủy Bí Ngô',
      job: 'Đêm Halloween',
      icon: '🎃',
      days: 8,
      from: (y) => solar(y, 10, 25),
      skin: 3,
      awning: ['#5b2d7a', '#f07a22'],
      greeting: 'Cho kẹo hay bị ghẹo? Vào chơi rồi tính tiếp nhé!',
      trip: 'Đêm xin kẹo',
      stages: ['catch', 'pairs'],
      prize: 'gold',
      title: 'Cho kẹo hay bị ghẹo',
      pieces: [['Bí ngô', '🎃'], ['Kẹo ngọt', '🍬'], ['Bóng ma', '👻'], ['Con dơi', '🦇'], ['Mạng nhện', '🕸️'], ['Mèo đen', '🐈‍⬛'], ['Nến đêm', '🕯️'], ['Kẹo mút', '🍭']],
    },
  ]
  hosts.push({
    key: 'cream',
    name: 'Chú Cà Rem',
    job: 'Hội hè',
    icon: '🍦',
    days: 21,
    from: (y) => solar(y, 6, 1),
    skin: 5,
    // Drawn in event-ui.js: the guest, the bicycle, every piece and the games by daylight.
    drawn: true,
    greeting: 'Leng keng! Cà rem đây! Phụ chú một chuyến rồi chú đãi cây kem mát lạnh nghen!',
    trip: 'Chuyến bán kem',
    stages: ['catch', 'pairs', 'drop'],
    games: {
      catch: { name: 'Hứng kem', tip: 'Đưa thùng xốp hứng đồ mùa hè, né trái ớt cay. Dùng chuột, ngón tay hoặc phím ← →.' },
      drop: { name: 'Giao kem', tip: 'Bấm vào khung hoặc phím Space khi xe kem ở ngay trên đầu một bạn nhỏ.', unit: 'bạn', left: 'cây kem' },
    },
    throws: 0,
    prize: 'sunhat',
    title: 'Tuổi thơ mùa hạ',
    pieces: [['Kem que', '🍡'], ['Kem ốc quế', '🍦'], ['Dưa hấu', '🍉'], ['Nước mía', '🥤'], ['Con diều', '🪁'], ['Ve sầu', '🦗'], ['Hoa phượng', '🌺'], ['Kính bơi', '🥽']],
  })
  // show: the event a GM is running, see seasons.shows. Its guest takes the place of whoever the calendar brings.
  function host(game, show) {
    const usual = visiting(game)
    if (!show) return usual
    const key = seasons.shows[show.key].guest
    // An event without a guest of its own has nobody at the stall: Santa does not belong at a pool party.
    if (!key) return null
    if (usual?.key === key) return usual
    return { ...hosts.find((h) => h.key === key), id: key + ':gm:' + show.start, last: null }
  }
  function visiting(game) {
    const day = seasons.dayOf(game)
    const year = new Date(day * DAY).getUTCFullYear()
    for (const y of [year, year - 1])
      for (const h of hosts) {
        const start = h.from(y)
        if (start <= day && day < start + h.days) return { ...h, id: h.key + ':' + start, last: start + h.days - 1 }
      }
    return null
  }
  // Holidays whose pets are about, see R.festive. The day itself and three days around it, and as long as a guest stays.
  const holidays = { 'Năm mới': 'tet', 'Tết Nguyên đán': 'tet', 'Giỗ Tổ Hùng Vương': 'land', 'Ngày hội 30/4 – 1/5': 'land', 'Quốc khánh': 'land', 'Quốc tế Thiếu nhi': 'cream', 'Tết Trung thu': 'moon', Halloween: 'ween', 'Giáng sinh': 'noel' }
  function petDays(game, show) {
    if (show) {
      const { guest, festival, plain } = seasons.shows[show.key], key = guest || (!plain && holidays[festival])
      return key ? [key] : []
    }
    const day = seasons.dayOf(game), year = new Date(day * DAY).getUTCFullYear(), keys = new Set()
    const guest = visiting(game)
    if (guest) keys.add(guest.key)
    for (const y of [year, year + 1])
      for (const e of seasons.calendar(y)) if (holidays[e.name] && day >= e.start - 3 && day < e.start + e.length + 3) keys.add(holidays[e.name])
    return [...keys]
  }
  // 0 is the Rat. The year turns at Tết, but the week before it already belongs to the new animal.
  const zodiac = (game) => {
    const day = seasons.dayOf(game) + 7, year = new Date(day * DAY).getUTCFullYear()
    return (((day >= lunar(year, 'Tết Nguyên đán') ? year : year - 1) - 4) % 12 + 12) % 12
  }
  // The same small generator on both sides, so the browser shows exactly what the town scores.
  function dice(seed) {
    let a = seed >>> 0
    return (n) => {
      a = (a + 0x6d2b79f5) >>> 0
      let t = Math.imul(a ^ (a >>> 15), 1 | a)
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
      return ((t ^ (t >>> 14)) >>> 0) % n
    }
  }
  const view = { w: 320, h: 180 }
  const games = {
    catch: { name: 'Hứng quà', tip: 'Đưa túi hứng quà rơi, né cục than. Dùng chuột, ngón tay hoặc phím ← →.', goals: [4, 9, 13] },
    pairs: { name: 'Ghép đôi', tip: 'Lật hai thẻ giống nhau. Lật sai càng ít càng nhiều sao.', goals: [60000, 8, 4] },
    drop: { name: 'Thả quà ống khói', tip: 'Bấm vào khung hoặc phím Space khi xe tuần lộc ở ngay trên ống khói.', unit: 'nhà', left: 'hộp quà', goals: [1, 3, 5] },
  }
  // The words of a game, as this guest tells them.
  const game = (h, kind) => ({ ...games[kind], ...h.games?.[kind] })
  // Catch: twenty falling things. Coal costs two points.
  const fall = 1900
  const reach = 24
  function deal(seed) {
    const roll = dice(seed)
    // Four coals, never among the first two, so sixteen points are always there.
    const coals = new Set()
    while (coals.size < 4) coals.add(2 + roll(18))
    let x = 160
    return Array.from({ length: 20 }, (_, i) => {
      // Neighbouring drops stay close enough to run between.
      x = Math.max(24, Math.min(296, x + roll(191) - 95))
      return { at: 700 + i * 520, x, coal: coals.has(i), piece: roll(16) }
    })
  }
  const catchEnd = 700 + 19 * 520 + fall
  function sackAt(log, ms) {
    let x = 160
    for (const [t, at] of log) {
      if (t > ms) break
      x = at
    }
    return x
  }
  function caught(seed, log, until = Infinity) {
    let points = 0
    const taken = []
    deal(seed).forEach((d, i) => {
      const land = d.at + fall
      if (land > until || Math.abs(sackAt(log, land) - d.x) > reach) return
      points += d.coal ? -2 : 1
      taken.push(i)
    })
    return { points: Math.max(0, points), taken }
  }
  // Pairs: twelve cards, six kinds.
  const pairsTime = 75000
  function cards(seed, count) {
    const roll = dice(seed)
    const kinds = Array.from({ length: count }, (_, i) => i)
    const shuffle = (a) => {
      for (let i = a.length - 1; i > 0; i--) {
        const j = roll(i + 1)
        ;[a[i], a[j]] = [a[j], a[i]]
      }
      return a
    }
    const six = shuffle(kinds).slice(0, 6)
    return shuffle([...six, ...six])
  }
  function flipped(seed, count, log) {
    const table = cards(seed, count)
    const open = new Set()
    let first = -1,
      misses = 0
    for (const [ms, i] of log) {
      if (ms > pairsTime || !(i >= 0 && i < 12) || open.has(i) || i === first) continue
      if (first < 0) first = i
      else {
        if (table[first] === table[i]) open.add(first).add(i)
        else misses++
        first = -1
      }
    }
    return { open, misses, first, done: open.size === 12 }
  }
  // Chimneys: the sleigh speeds up a little on every crossing.
  const chimneys = [36, 98, 160, 222, 284]
  const dropTime = 26000
  const presents = 7
  const thrown = 650
  function sleigh(ms) {
    const phase = (ms / 5200) * (1 + ms / 90000)
    const lap = phase % 2
    return { x: Math.round(-20 + 360 * (lap < 1 ? lap : 2 - lap)), left: lap >= 1 }
  }
  function delivered(log) {
    const filled = new Set()
    let last = -Infinity
    const throws = []
    for (const [ms] of log) {
      if (throws.length >= presents || ms > dropTime || ms < last + 350) continue
      last = ms
      const x = sleigh(ms).x
      const house = chimneys.findIndex((c) => Math.abs(c - x) <= 10)
      const hit = house >= 0 && !filled.has(house)
      if (hit) filled.add(house)
      throws.push({ at: ms, x, house: hit ? house : -1 })
    }
    return { filled, throws }
  }
  const stars = (value, goals) => goals.filter((g) => value >= g).length
  function score(kind, seed, count, log) {
    if (kind === 'catch') return stars(caught(seed, log).points, games.catch.goals)
    if (kind === 'drop') return stars(delivered(log).filled.size, games.drop.goals)
    const end = flipped(seed, count, log)
    return !end.done ? 0 : end.misses <= 4 ? 3 : end.misses <= 8 ? 2 : 1
  }
  // What the browser sends is only a list of [time, place], in order.
  const valid = (log) =>
    Array.isArray(log) &&
    log.length <= 600 &&
    log.every((v, i) => Array.isArray(v) && v.length === 2 && v.every((n) => Number.isInteger(n) && n >= 0 && n < 200000) && (!i || v[0] >= log[i - 1][0]))
  const seedOf = (round) => round.seed + round.stage * 7919
  const pieceGain = (total, max) => (total >= max * 0.75 ? 2 : total >= max * 0.45 ? 1 : 0)
  const spare = (have) => Object.values(have).reduce((n, v) => n + Math.max(0, v - 1), 0)
  return {
    spot, hosts, host, petDays, zodiac, games, game, view, deal, fall, reach, catchEnd, sackAt, caught, cards, flipped, pairsTime,
    chimneys, dropTime, presents, thrown, sleigh, delivered, score, valid, seedOf, pieceGain, spare,
  }
})()
if (typeof module !== 'undefined') module.exports = townEvents
