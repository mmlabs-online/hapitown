// The stage in the top left corner of the square, and town meetings. Guests use the open square in front of it.
// The server runs the rules, the browser draws the same layout.
const townMeeting = (() => {
  const site = { id: 'stage', label: 'Sân khấu', x: 230, y: 84, w: 180, h: 96, atX: 230, atY: 212 }
  // The stage was drawn around (400, 288). This moves it to its place in the corner.
  const shift = { x: site.x - 400, y: site.y - 288 }
  const REACH = 330
  // Four rows of stools, centred on the stage, only put out for a meeting or a party. No neighbour stands in this block; the middle fills first.
  const seats = [216, 260, 304, 348].flatMap((y) =>
    Array.from({ length: 6 }, (_, i) => [site.x - 140 + i * 56, y]).sort((a, b) => Math.abs(a[0] - site.x) - Math.abs(b[0] - site.x)),
  )
  const desk = { x: 202, y: 150 }
  const seat = (i) => {
    const [x, y] = seats[i % seats.length]
    const lap = Math.floor(i / seats.length)
    return { x: x + 9 * lap, y: y + 6 * lap }
  }
  const near = (u) => u.area === 9 && Math.hypot(u.x - site.x, u.y - site.atY) <= REACH
  const joined = (m, id) => !!m && m.guests.includes(id)
  const live = (m, now) => !!m && m.start <= now && now < m.end
  const tally = (m) => {
    if (m.result) return m.result
    const votes = Object.values(m.votes)
    const yes = votes.filter(Boolean).length
    return { yes, no: votes.length - yes }
  }
  function check(ok, message) {
    if (!ok) throw Error(message)
  }
  function call(w, u, now, topic, wait) {
    check(!w.party, 'Sân khấu đang có tiệc sinh nhật. Chờ tiệc xong nhé.')
    check(!w.meeting, 'Đã có một buổi họp được gọi.')
    check(topic, 'Hãy ghi nội dung cần bàn.')
    const start = now + wait * 60000
    w.meeting = { host: u.id, topic, start, end: start + w.cfg.meetingMinutes * 60000, guests: [], votes: {}, opened: false }
  }
  function join(w, u, now) {
    const m = w.meeting
    check(m && now < m.end, 'Buổi họp đã kết thúc.')
    check(near(u), 'Hãy đến trước sân khấu.')
    if (!joined(m, u.id)) m.guests.push(u.id)
    const place = m.host === u.id ? desk : seat(m.guests.filter((id) => id !== m.host).indexOf(u.id))
    Object.assign(u, { x: place.x, y: place.y, sx: place.x, sy: place.y, hidden: false, idleSince: now })
  }
  function vote(w, u, now, yes) {
    const m = w.meeting
    check(live(m, now), 'Chưa đến giờ biểu quyết hoặc đã hết giờ.')
    check(joined(m, u.id), 'Hãy vào chỗ ngồi trước.')
    check(near(u), 'Hãy quay lại trước sân khấu.')
    m.votes[u.id] = !!yes
  }
  // Tells the town once when a meeting opens and once when it closes.
  function settle(w, now, opened, closed) {
    const m = w.meeting
    if (!m) return false
    let dirty = false
    if (!m.opened && m.start <= now) {
      m.opened = true
      opened(m)
      dirty = true
    }
    if (m.end <= now) {
      w.meeting = null
      const { yes, no } = tally(m)
      closed(m, yes + no === 0 ? 'Không có ai biểu quyết' : yes > no ? 'Thông qua' : yes === no ? 'Ngang phiếu, chưa thông qua' : 'Không thông qua', yes, no)
      dirty = true
    }
    return dirty
  }

  // Browser drawing from here on.
  // The stage sheet is drawn at half size: 180 x 96, floor from 54, front skirt from 85.
  const W = 180, H = 96, FLOOR = 54, SKIRT = 85
  function show(g, sheet) {
    const before = g.imageSmoothingEnabled
    g.imageSmoothingEnabled = false
    g.drawImage(sheet, 400 - W, 204, W * 2, H * 2)
    g.imageSmoothingEnabled = before
  }
  function snowCaps(g) {
    show(g, propArt.cached('stageSnow', W, H, (p) => {
      for (let i = 0; i < W / 5; i++) {
        const h = 2 + ((i * 7) % 3)
        p(i * 5, 0, 5, h, '#f8fdff')
        p(i * 5, h, 5, 1, '#bbdaed')
      }
      for (let i = 0; i < 29; i++) if (i % 5 !== 3) p(2 + i * 6, SKIRT - 1, 5, 2 + (i % 2), i % 3 ? '#f8fdff' : '#dcefff')
      for (const y of [0, 4, 8]) p(W / 2 - 12, SKIRT + y, 24, 1, '#f8fdff')
    }))
  }
  // scene: 'closed', 'meeting' with a night sky, or 'party' with a bright wall so the decorations stand out.
  function stage(g, scene) {
    show(g, propArt.cached('stage:' + scene, W, H, (p) => {
      const fold = (x, y, w, h) => {
        for (let i = 0; i < w; i++) p(x + i, y, 1, h, ['#a9262f', '#c9333a', '#dd4a48', '#c9333a', '#8a1d2a'][i % 5])
        p(x, y + h - 2, w, 2, '#ffc85a')
      }
      p(3, H - 4, W - 6, 4, '#3b243044')
      p(2, 4, W - 4, FLOOR - 4, '#3b2430')
      p(4, 6, W - 8, FLOOR - 8, { closed: '#2a1b28', meeting: '#27305f', party: '#ffd9dc' }[scene])
      if (scene === 'meeting')
        for (let i = 0; i < 30; i++) p(30 + ((i * 37) % 120), 12 + ((i * 13) % 34), 1, 1, i % 3 ? '#8c97d8' : '#ffe9a8')
      if (scene === 'party') {
        for (let i = 0; i < 11; i++) p(26 + i * 12, 6, 6, FLOOR - 8, '#ffcbd1')
        for (let i = 0; i < 34; i++) p(28 + ((i * 41) % 124), 14 + ((i * 19) % 32), 2, 1, ['#fff6e0', '#f7a8b8', '#ffd98a', '#a9dccb'][i % 4])
        p(4, FLOOR - 5, W - 8, 3, '#ee8fa3')
      }
      p(0, FLOOR - 2, W, 34, '#3b2430')
      for (let i = 0; i < 5; i++) p(1, FLOOR - 1 + i * 6, W - 2, 5, i % 2 ? '#c98a52' : '#d79a60')
      for (let i = 0; i < 20; i++) p(6 + ((i * 41) % (W - 13)), FLOOR - 1 + (i % 5) * 6, 1, 5, '#a86d3f')
      p(0, SKIRT, W, 9, '#3b2430'); p(1, SKIRT + 1, W - 2, 7, '#8f2f3c')
      for (let i = 0; i < 22; i++) p(4 + i * 8, SKIRT + 3, 4, 3, '#ffc85a')
      // Steps.
      p(W / 2 - 14, SKIRT - 1, 28, 12, '#3b2430')
      p(W / 2 - 13, SKIRT, 26, 3, '#d79a60'); p(W / 2 - 13, SKIRT + 4, 26, 3, '#c98a52'); p(W / 2 - 13, SKIRT + 8, 26, 2, '#a86d3f')
      if (scene === 'closed') fold(4, 8, W - 8, SKIRT - 17)
      else { fold(4, 8, 20, SKIRT - 27); fold(W - 24, 8, 20, SKIRT - 27) }
      for (const x of [0, W - 4]) { p(x, 0, 4, SKIRT - 9, '#3b2430'); p(x + 1, 1, 2, SKIRT - 11, '#e09a4f') }
      p(0, 0, W, 8, '#3b2430'); p(1, 1, W - 2, 5, '#c9333a')
      for (let i = 0; i < 20; i++) { p(i * 9, 6, 7, 3, '#ffc85a'); p(2 + i * 9, 9, 3, 1, '#ffc85a') }
    }))
    // A potted plant on each side.
    for (const x of [400 - W - 45, 400 + W - 1]) {
      g.fillStyle = '#3b243040'
      g.fillRect(x + 8, 395, 30, 5)
      homeDecor.icon(g, 'planter', x, 352, 46)
    }
  }
  function board(g, x, y, w, h, color) {
    g.fillStyle = '#3b2430'
    g.fillRect(x, y, w, h)
    g.fillStyle = color
    g.fillRect(x + 2, y + 2, w - 4, h - 4)
  }
  function write(g, text, x, y, size, color, width) {
    g.font = 'bold ' + size + 'px system-ui, sans-serif'
    g.textAlign = 'center'
    g.fillStyle = color
    g.fillText(text, x, y, width)
  }
  const clock = (ms) => {
    const n = Math.max(0, Math.ceil(ms / 1000))
    return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0')
  }
  // A photo passes a meeting with its final result: { yes, no }.
  // state: { party, meeting, snow }. Only short events open the curtain; holidays and their guests do not.
  function paint(g, state, now) {
    const { meeting: m, party, snow } = state
    if (m || party)
      seats.forEach(([x, y]) => {
        g.fillStyle = '#3b243040'; g.fillRect(x - 13, y - 2, 26, 6)
        board(g, x - 12, y - 11, 24, 9, '#d79a60')
        g.fillStyle = '#3b2430'; g.fillRect(x - 10, y - 2, 3, 5); g.fillRect(x + 7, y - 2, 3, 5)
      })
    g.save()
    g.translate(shift.x, shift.y)
    stage(g, m ? 'meeting' : party ? 'party' : 'closed')
    if (snow) snowCaps(g)
    if (m) {
      // The banner carries the topic. Long ones are cut here, the window shows them in full.
      const topic = m.topic.length > 38 ? m.topic.slice(0, 37).trimEnd() + '…' : m.topic
      board(g, 272, 222, 256, 21, '#c9333a')
      write(g, topic, 400, 237, 12, '#fff0c4', 244)
      // Lectern and the counting board.
      board(g, 326, 310, 30, 8, '#e09a4f'); board(g, 330, 316, 22, 30, '#a9633a')
      g.fillStyle = '#ffc85a'; g.fillRect(338, 326, 6, 6)
      const { yes, no } = tally(m)
      board(g, 418, 254, 84, 66, '#fff6dc')
      write(g, m.result ? 'Kết quả' : live(m, now) ? 'Còn ' + clock(m.end - now) : 'Sau ' + clock(m.start - now), 460, 269, 11, '#8a1d2a')
      write(g, 'Đồng ý ' + yes, 460, 288, 11, '#2f7049')
      write(g, 'Không ' + no, 460, 305, 11, '#75404a')
      g.fillStyle = '#3b2430'; g.fillRect(430, 320, 4, 18); g.fillRect(486, 320, 4, 18)
    } else if (!party) {
      g.fillStyle = '#3b2430'; g.fillRect(352, 224, 2, 36); g.fillRect(446, 224, 2, 36)
      board(g, 332, 258, 136, 32, '#fff0c4')
      write(g, 'TẠM ĐÓNG', 400, 279, 16, '#8a1d2a')
    }
    g.restore()
  }
  return { site, seats, seat, desk, near, joined, live, tally, call, join, vote, settle, paint, clock }
})()
if (typeof module !== 'undefined') module.exports = townMeeting
