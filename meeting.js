// The stage in the top left corner of the square, and town meetings. Guests use the open square in front of it.
// The server runs the rules, the browser draws the same layout.
const townMeeting = (() => {
  const site = { id: 'stage', label: 'Sân khấu', x: 128, y: 120, w: 110, h: 70, atX: 256, atY: 242 }
  const REACH = 375
  // Four rows of stools, along the front of the stage and turned to it, only put out for a meeting or a party.
  // One stool to a paving tile, five in a row. No neighbour stands in this block; the middle fills first.
  const seats = [0, 1, 2, 3].flatMap((row) => [3, 2, 4, 1, 5].map((n) => [128 + n * 32 + row * 32, 290 - n * 16 + row * 16]))
  // The host stands on the boards, behind the lectern.
  const desk = { x: 132, y: 176 }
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
  // A board that hangs along the front of the stage, which rises to the right. x and y: its upper left corner.
  function sign(g, x, y, w, h, color, lines, size, ink) {
    g.save()
    g.translate(x, y)
    g.transform(1, -0.5, 0, 1, 0, 0)
    g.fillStyle = '#3b2430'
    g.fillRect(0, 0, w, h)
    g.fillStyle = color
    g.fillRect(2, 2, w - 4, h - 4)
    lines.forEach((text, i) => write(g, text, w / 2, (h * (i + 0.5)) / lines.length + size * 0.36, size, Array.isArray(ink) ? ink[i] : ink, w - 8))
    g.restore()
  }
  // Long titles go on two lines, parted at the space nearest to the middle.
  function split(text) {
    if (text.length < 19) return [text]
    const gaps = [...text].map((c, i) => (c === ' ' ? i : -1)).filter((i) => i > 0), mid = text.length / 2
    const at = gaps.sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid))[0]
    return at ? [text.slice(0, at), text.slice(at + 1)] : [text]
  }
  // Blocks and round things that stand square to the paving, in one picture with a dark outline around it all.
  function solid(key, w, h, draw) {
    return propArt.cached(key, w, h, (p) => {
      const dots = new Map(), dot = (x, y, color) => dots.set(x + ',' + y, color)
      // x, y: the corner nearest to us. w runs up to the right, d up to the left, h up. face(i, j) may pattern the front.
      const block = (x, y, w, d, h, [top, front, side], face) => {
        for (let i = 0; i < w; i++) for (let j = 0; j <= d; j++) for (const e of [0, 1]) dot(x + i - j, y - h - (i >> 1) - (j >> 1) - e, top)
        for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) dot(x + i, y - (i >> 1) - j, face?.(i, j) || front)
        for (let i = 1; i <= d; i++) for (let j = 0; j < h; j++) dot(x - i, y - (i >> 1) - j, side)
      }
      // x, y: the middle of its foot.
      const drum = (x, y, r, h, [top, front, side], face) => {
        for (let i = -r; i <= r; i++) {
          const e = Math.round(Math.sqrt(1 - (i / (r + 0.5)) ** 2) * r * 0.5)
          for (let j = e; j > -h; j--) dot(x + i, y + j, face?.(i, e - j) || (i < -r / 3 ? side : front))
          for (let j = -e; j <= e; j++) dot(x + i, y - h + j, top)
        }
      }
      draw(block, drum, dot)
      for (const k of [...dots.keys()]) {
        const [x, y] = k.split(',').map(Number)
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!dots.has(x + a + ',' + (y + b))) p(x + a, y + b, 1, 1, '#3b2430')
      }
      for (const [k, color] of dots) p(...k.split(',').map(Number), 1, 1, color)
    })
  }
  const lectern = () => solid('meeting-lectern', 22, 30, (block, drum, dot) => {
    block(9, 27, 9, 4, 12, ['#c98a4f', '#a9633a', '#7d4529'], (i, j) => (i > 2 && i < 6 && j > 4 && j < 8 ? '#ffc85a' : j < 2 ? '#8a4f2e' : 0))
    block(9, 16, 11, 7, 2, ['#efb878', '#d08e52', '#a9633a'])
    for (let i = 0; i < 6; i++) dot(9 - (i > 3 ? 1 : 0), 9 - i, '#6d6478')
    for (const [x, y] of [[7, 3], [8, 3], [7, 2], [8, 2]]) dot(x, y, '#4b3a52')
  })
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
  // A wooden stool, square to the paving, at half its size.
  const stool = () => propArt.cached('meeting-stool', 18, 15, (p) => {
    for (let j = 0; j < 5; j++) { const half = [4, 6, 7, 6, 4][j]; p(10 - half, 9 + j, half * 2, 1, '#34285440') }
    for (const [x, y] of [[2, 5], [8, 8], [14, 5]]) { p(x, y, 2, 5, '#3b2430'); p(x, y, 1, 4, '#8a5230') }
    const row = (y, half, edge, fill) => { p(9 - half, y, half * 2, 1, edge); if (half > 1) p(10 - half, y, half * 2 - 2, 1, fill) }
    for (let j = 0; j < 9; j++) row(j + 2, [2, 4, 6, 8, 8, 6, 4, 2, 0][j], '#3b2430', '#a9633a')
    for (let j = 0; j < 9; j++) row(j, [2, 4, 6, 8, 8, 6, 4, 2, 0][j], j < 4 ? '#3b2430' : '#c07a45', j < 3 ? '#efb878' : '#dd9f63')
  })
  // A photo passes a meeting with its final result: { yes, no }.
  // state: { party, meeting, snow }. Only short events open the curtain; holidays and their guests do not.
  function paint(g, state, now) {
    const { meeting: m, party, snow } = state
    if (m || party)
      seats.forEach(([x, y]) => g.drawImage(stool(), x - 18, y - 19, 36, 30))
    propArt.iso(g, 'stage-' + (m ? 'meeting' : party ? 'party' : 'closed'), 128, 194)
    if (m) {
      // The topic in red, the count below it. Long topics are cut here, the window shows them in full.
      sign(g, 37, 92, 76, 26, '#c9333a', split(m.topic.length > 36 ? m.topic.slice(0, 35).trimEnd() + '…' : m.topic), 9, '#fff0c4')
      const { yes, no } = tally(m)
      sign(g, 37, 116, 76, 38, '#fff6dc', [m.result ? 'Kết quả' : live(m, now) ? 'Còn ' + clock(m.end - now) : 'Sau ' + clock(m.start - now), 'Đồng ý ' + yes, 'Không ' + no], 9.5, ['#8a1d2a', '#2f7049', '#75404a'])
      g.drawImage(lectern(), 158 - 18, 180 - 54, 44, 60)
    } else if (!party) {
      sign(g, 47, 112, 88, 24, '#fff0c4', ['TẠM ĐÓNG'], 13, '#8a1d2a')
    }
  }
  return { site, seats, seat, desk, near, joined, live, tally, call, join, vote, settle, paint, clock, sign, solid }
})()
if (typeof module !== 'undefined') module.exports = townMeeting
