// Neighbours who come only for a holiday, with their daily gift, trip of three games and collection. Rules of the games: trips.js.
// Shared by the authoritative town and the browser, like seasons.js.
const townEvents = (() => {
  const seasons = typeof module !== 'undefined' ? require('./seasons') : townSeasons
  const trips = typeof module !== 'undefined' ? require('./trips') : townTrips
  const spot = { x: 704, y: 162, atX: 704, atY: 196 }
  const DAY = 86400000
  const lunar = (year, name) => seasons.calendar(year).find((e) => e.name === name).start
  const stay = (key) => ({ days: seasons.stays[key][0], from: seasons.stays[key][1] })
  // `from` gives the first civil day. Pieces are [name, emoji]; Christmas pieces come from xmas.png in this order.
  const hosts = [
    {
      key: 'noel',
      name: 'Ông già Noel',
      job: 'Sự kiện Giáng sinh',
      icon: '🎅',
      ...stay('noel'),
      art: true,
      greeting: 'Hô hô hô! Giúp ông phát quà rồi chọn đồ trang trí mang về nhé!',
      trip: 'Chuyến phát quà',
      stages: ['order', 'deliver', 'bells'],
      games: {
        order: ['Gói quà theo thư', 'Đọc thư của các bạn nhỏ, bấm đúng món theo thứ tự.'],
        deliver: ['Thả quà ống khói', 'Bấm để thả quà vào nhà sáng đèn. Tránh ống khói đang bốc lửa!'],
        bells: ['Rung chuông', 'Nghe chuông ngân, rồi rung lại đúng thứ tự. Sai 3 lần là hết.'],
      },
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
      ...stay('tet'),
      skin: 4,
      awning: ['#c62629', '#ffc83c'],
      greeting: 'Năm mới an khang! Vào hái lộc và nhận chữ đầu xuân nhé.',
      trip: 'Chuyến du xuân',
      stages: ['trace', 'run', 'beat'],
      games: {
        trace: ['Viết chữ đầu xuân', 'Đưa bút theo nét mờ. Càng gọn, càng nhiều điểm.'],
        run: ['Du xuân hái lộc', 'Đổi làn để hái lộc, né pháo và vũng nước.'],
        beat: ['Múa lân', 'Gõ trống khi nốt chạm vạch. Đúng nhịp thì lân múa càng hăng!'],
      },
      prize: 'gold',
      title: 'Phượng múa rồng bay',
      pieces: [['Bao lì xì', '🧧'], ['Bánh chưng', '🍱'], ['Hoa mai', '🌼'], ['Hoa đào', '🌸'], ['Pháo hoa', '🎆'], ['Quả quýt', '🍊'], ['Đầu lân', '🦁'], ['Đèn lồng', '🏮']],
    },
    {
      key: 'moon',
      name: 'Chú Cuội',
      job: 'Hội trăng rằm',
      icon: '🏮',
      ...stay('moon'),
      skin: 5,
      awning: ['#3d4f9e', '#ffb347'],
      greeting: 'Trăng tròn rồi! Rước đèn, phá cỗ với chú nào.',
      trip: 'Đêm phá cỗ',
      stages: ['order', 'climb', 'beat'],
      games: {
        order: ['Bày cỗ trông trăng', 'Các bé xin món nào, bấm đúng món đó theo thứ tự.'],
        climb: ['Leo cây đa', 'Bấm trái hoặc phải để leo lên. Đừng leo vào bên có cành!'],
        beat: ['Trống rước đèn', 'Gõ trống khi nốt chạm vạch để đoàn rước đi đều.'],
      },
      prize: 'gold',
      title: 'Rước đèn ông sao',
      pieces: [['Bánh trung thu', '🥮'], ['Đèn lồng', '🏮'], ['Thỏ ngọc', '🐇'], ['Vầng trăng', '🌕'], ['Ông sao', '⭐'], ['Trái bưởi', '🍈'], ['Trống lân', '🥁'], ['Mặt nạ', '🎭']],
    },
    {
      key: 'ween',
      name: 'Phù Thủy Bí Ngô',
      job: 'Đêm Halloween',
      icon: '🎃',
      ...stay('ween'),
      skin: 3,
      awning: ['#5b2d7a', '#f07a22'],
      greeting: 'Cho kẹo hay bị ghẹo? Vào chơi rồi tính tiếp nhé!',
      trip: 'Đêm xin kẹo',
      stages: ['trace', 'torch', 'run'],
      games: {
        trace: ['Khắc bí ngô', 'Đưa dao theo nét mờ. Lệch nhiều thì mất điểm.'],
        torch: ['Soi đèn tìm ma', 'Rọi đèn vào chỗ có mắt nhấp nháy. Bấm bắt ma, đừng bắt nhầm mèo đen!'],
        run: ['Cưỡi chổi xin kẹo', 'Đổi làn để hứng kẹo, né dơi và mạng nhện.'],
      },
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
    ...stay('cream'),
    skin: 5,
    // Drawn in event-ui.js: the guest, the bicycle, every piece and the games by daylight.
    drawn: true,
    greeting: 'Leng keng! Cà rem đây! Phụ chú một chuyến rồi chú đãi cây kem mát lạnh nghen!',
    trip: 'Chuyến bán kem',
    stages: ['order', 'deliver', 'kite'],
    games: {
      order: ['Bán đúng ý khách', 'Khách gọi món nào, bấm đúng món đó theo thứ tự.'],
      deliver: ['Giao kem dọc đường', 'Bấm để thả kem cho các bạn nhỏ. Đừng thả cho mấy chú chó!'],
      kite: ['Thả diều', 'Giữ để diều lên, buông để diều xuống. Né mây giông.'],
    },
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
  // The name and the hint of a game, as this guest tells them.
  const game = (h, kind) => ({ name: h.games[kind][0], tip: h.games[kind][1] })
  const seedOf = (round) => round.seed + round.stage * 7919
  const pieceGain = (total, max) => (total >= max * 0.75 ? 2 : total >= max * 0.45 ? 1 : 0)
  const spare = (have) => Object.values(have).reduce((n, v) => n + Math.max(0, v - 1), 0)
  return { spot, hosts, host, petDays, zodiac, game, trips, seedOf, pieceGain, spare }
})()
if (typeof module !== 'undefined') module.exports = townEvents
