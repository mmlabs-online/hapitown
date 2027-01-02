// Shared by the authoritative town and the browser. Dates are civil days in UTC+7.
const townSeasons = (() => {
  const sky = typeof module !== 'undefined' ? require('./sky') : townSky
  const sites = {
    mai: ['Cây mai', 'Hái lộc'],
    pool: ['Hồ bơi', 'Bắn súng nước'],
    well: ['Đài phun nước', 'Thả xu'],
    fire: ['Lửa trại', 'Nướng bánh'],
    pine: ['Cây thông Noel', 'Xếp tháp quà'],
  }
  // How long the guests of events.js stay: days, and the first civil day of a year. Their scene stands in the middle all that time.
  const stays = {
    noel: [22, (y) => solar(y, 12, 15)],
    tet: [14, (y) => calendar(y).find((e) => e.name === 'Tết Nguyên đán').start - 7],
    moon: [9, (y) => calendar(y).find((e) => e.name === 'Tết Trung thu').start - 7],
    ween: [8, (y) => solar(y, 10, 25)],
    cream: [21, (y) => solar(y, 6, 1)],
  }
  // Events a GM may open on any day: the gift of the matching holiday, the game in the middle and the look.
  // One without a guest leaves the stall empty until it ends.
  // plain: the game alone stands in the middle, not the scene of the holiday.
  const shows = {
    newyear: { name: 'Năm mới', icon: '🎉', festival: 'Năm mới', center: 'pine', season: 4 },
    tet: { name: 'Tết', icon: '🧧', guest: 'tet', festival: 'Tết Nguyên đán', center: 'mai', season: 1 },
    hung: { name: 'Giỗ Tổ Hùng Vương', icon: '🪷', festival: 'Giỗ Tổ Hùng Vương', center: 'mai', season: 1 },
    flag: { name: 'Lễ 30/4 – 1/5', icon: '🇻🇳', festival: 'Ngày hội 30/4 – 1/5', center: 'mai', season: 1 },
    kids: { name: 'Quốc tế Thiếu nhi', icon: '🎈', guest: 'cream', festival: 'Quốc tế Thiếu nhi', center: 'pool', season: 2 },
    summer: { name: 'Hội hè', icon: '🏖️', guest: 'cream', festival: 'Quốc tế Thiếu nhi', center: 'pool', season: 2, plain: true, action: 'Vui hội hè' },
    national: { name: 'Quốc khánh', icon: '🇻🇳', festival: 'Quốc khánh', center: 'well', season: 3 },
    moon: { name: 'Trung thu', icon: '🏮', guest: 'moon', festival: 'Tết Trung thu', center: 'fire', season: 3 },
    ween: { name: 'Halloween', icon: '🎃', guest: 'ween', festival: 'Halloween', center: 'pool', season: 3 },
    fire: { name: 'Đêm lửa trại', icon: '🔥', festival: 'Tết Trung thu', center: 'fire', season: 3, plain: true, action: 'Quây quần bên lửa' },
    noel: { name: 'Giáng sinh', icon: '🎄', guest: 'noel', festival: 'Giáng sinh', center: 'pine', season: 4 },
  }
  // What stands in the middle on a holiday: [scene of center-iso.js, name]. The game played there is `center` of the show.
  const scenes = {
    'Năm mới': ['newyear', 'Sân pháo hoa'],
    'Tết Nguyên đán': ['tet', 'Cây mai ngày Tết'],
    'Giỗ Tổ Hùng Vương': ['hung', 'Đền thờ Tổ'],
    'Ngày hội 30/4 – 1/5': ['flag', 'Cột cờ'],
    'Quốc tế Thiếu nhi': ['kids', 'Nhà phao'],
    'Quốc khánh': ['flag', 'Cột cờ'],
    'Tết Trung thu': ['moon', 'Mâm cỗ trông trăng'],
    Halloween: ['ween', 'Bí ngô khổng lồ'],
  }
  // The same scenes dress up the plain games. On ordinary days the fountain stands there.
  const looks = { mai: 'tet', pool: 'pool', fire: 'fire', pine: 'pine', well: 'fountain' }
  const solar = (year, month, day) => Date.UTC(year, month - 1, day) / sky.DAY
  // The show whose guest is in town by the calendar.
  function staying(game) {
    const day = dayOf(game), year = sky.parts(game).year
    for (const y of [year, year - 1])
      for (const [guest, [days, from]] of Object.entries(stays)) {
        const start = from(y)
        if (start <= day && day < start + days) return Object.values(shows).find((v) => v.guest === guest && (guest !== 'cream' || v.plain))
      }
  }
  function scene(game, show) {
    const event = today(game, show)[0], key = center(game, show), run = show && shows[show.key]
    if (event && !(event.special && run.plain)) {
      const [art, label] = scenes[event.special ? run.festival : event.name] || []
      if (art) return { art, label: label + ' · ' + event.action }
    }
    const visit = !run && staying(game), dressed = visit && !visit.plain && scenes[visit.festival]
    return dressed ? { art: dressed[0], label: dressed[1] + ' · ' + sites[key][1] } : { art: looks[key], label: sites[key].join(' · ') }
  }
  // show: { key, start } while a GM runs one, otherwise nothing.
  function center(game, show) {
    if (show) return shows[show.key].center
    const day = today(game)[0]
    const own = day ? Object.values(shows).find((v) => v.festival === day.name && !v.plain) : staying(game)
    return own?.center || 'well'
  }
  const dayOf = (t) => Math.floor((t + 7 * sky.HOUR) / sky.DAY)
  // Approximate conjunction times (Meeus, Astronomical Algorithms, ch. 49).
  // A new month starts on the local civil day of the new moon, not at the instant of conjunction.
  const sin = (a) => Math.sin((a * Math.PI) / 180)
  function moon(k) {
    const t = k / 1236.85
    const m = 2.5534 + 29.1053567 * k - 0.0000014 * t * t
    const n = 201.5643 + 385.81693528 * k + 0.0107582 * t * t
    const f = 160.7108 + 390.67050284 * k - 0.0016118 * t * t
    const e = 1 - 0.002516 * t - 0.0000074 * t * t
    const correction =
      -0.4072 * sin(n) +
      0.17241 * e * sin(m) +
      0.01608 * sin(2 * n) +
      0.01039 * sin(2 * f) +
      0.00739 * e * sin(n - m) -
      0.00514 * e * sin(n + m) +
      0.00208 * e * e * sin(2 * m) -
      0.00111 * sin(n - 2 * f) -
      0.00057 * sin(n + 2 * f) +
      0.00056 * e * sin(2 * n + m) -
      0.00042 * sin(3 * n) +
      0.00042 * e * sin(m + 2 * f) +
      0.00038 * e * sin(m - 2 * f) -
      0.00024 * e * sin(2 * n - m) -
      0.00017 * sin(124.7746 - 1.5637558 * k) +
      0.000325 * sin(299.77 + 0.107408 * k)
    return Math.floor(
      2451550.09765 + 29.530588853 * k + 0.0001337 * t * t + correction - 2440587.5 + 7 / 24 - 70 / 86400,
    )
  }
  // The winter solstice belongs to month 11. In a 13-month year the first month
  // without a principal solar term repeats the previous number.
  function sector(day) {
    const t = (day + 2440587.5 - 7 / 24 - 2451545) / 36525
    const m = 357.52911 + 35999.05029 * t - 0.0001537 * t * t
    const longitude =
      280.46646 +
      36000.76983 * t +
      0.0003032 * t * t +
      (1.914602 - 0.004817 * t) * sin(m) +
      0.019993 * sin(2 * m) +
      0.000289 * sin(3 * m) -
      0.00569 -
      0.00478 * sin(125.04 - 1934.136 * t)
    return Math.floor((((longitude % 360) + 360) % 360) / 30)
  }
  function month11(year) {
    const k = Math.floor((Date.UTC(year, 11, 31) / sky.DAY - 10962) / 29.530588853)
    return sector(moon(k)) >= 9 ? k - 1 : k
  }
  const calendars = new Map()
  function calendar(year) {
    if (calendars.has(year)) return calendars.get(year)
    const first = month11(year - 1),
      last = month11(year)
    const lunar = {}
    let number = 11,
      leap = last - first === 13
    for (let k = first; k < last; k++) {
      const day = moon(k)
      if (k !== first && leap && sector(day) === sector(moon(k + 1))) {
        leap = false
        continue
      }
      lunar[number] = day
      number = (number % 12) + 1
    }
    const solar = (month, day) => Date.UTC(year, month - 1, day) / sky.DAY
    const events = [
      [solar(1, 1), 1, 'Năm mới', 'Đón năm mới', 'cake', '🎉', '#ffda57'],
      [lunar[1], 3, 'Tết Nguyên đán', 'Nhận lì xì', 'tea', '🧧', '#ed4434'],
      [lunar[3] + 9, 1, 'Giỗ Tổ Hùng Vương', 'Dâng hương tưởng nhớ', 'betel', '🪷', '#ffd86b'],
      [solar(4, 30), 2, 'Ngày hội 30/4 – 1/5', 'Treo cờ cùng xóm', 'apple', '🇻🇳', '#f34d43'],
      [solar(6, 1), 1, 'Quốc tế Thiếu nhi', 'Phá cỗ cùng xóm', 'cake', '🎈', '#4ac8ee'],
      [solar(9, 2), 1, 'Quốc khánh', 'Mừng Quốc khánh', 'bronze', '🇻🇳', '#ef4a30'],
      [lunar[8] + 14, 1, 'Tết Trung thu', 'Rước đèn', 'pastry', '🏮', '#ffa11d'],
      [solar(10, 31), 1, 'Halloween', 'Xin kẹo', 'cake', '🎃', '#fb8132'],
      [solar(12, 24), 2, 'Giáng sinh', 'Nhận quà Noel', 'silver', '🎄', '#50cf7d'],
    ].map(([start, length, name, action, item, icon, color]) => ({
      start,
      length,
      name,
      action,
      item,
      icon,
      color,
    }))
    events.sort((a, b) => a.start - b.start)
    if (calendars.size >= 6) calendars.clear()
    calendars.set(year, events)
    return events
  }
  function today(game, show) {
    const day = dayOf(game)
    const year = calendar(sky.parts(game).year)
    const list = year.filter((e) => e.start <= day && day < e.start + e.length)
    if (!show) return list
    // Its own name and a half day as its mark, so it never uses up the gift of the real holiday.
    const x = shows[show.key]
    const real = year.find((e) => e.name === x.festival)
    return [{ ...real, name: x.name + ' đặc biệt', icon: x.icon, action: x.action || real.action, start: show.start + 0.5, special: true }, ...list]
  }
  function upcoming(game) {
    const year = sky.parts(game).year
    return [...calendar(year), ...calendar(year + 1)]
      .filter((e) => e.start + e.length > dayOf(game))
      .slice(0, 9)
  }
  return { sites, shows, stays, scenes, scene, center, today, upcoming, calendar, dayOf }
})()
if (typeof module !== 'undefined') module.exports = townSeasons
