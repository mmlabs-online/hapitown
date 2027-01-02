// Birthday party on the town stage. The server runs the rules, the browser draws the same layout.
const birthdayParty = (() => {
  const site = { id: 'party', label: 'Tiệc sinh nhật', x: 149, y: 184, w: 56, h: 30, atX: 256, atY: 242 }
  const COUNTDOWN = 5000,
    AFTER = 60000,
    ALBUM = 24,
    REACH = 365
  // Feet positions. The host stands behind the cake with four guests along the stage, the rest sit on the stools before it.
  const stools = (typeof module !== 'undefined' ? require('./meeting') : townMeeting).seats
  const seats = [...[0, -1, 1, -2, 2].map((n) => [111 + n * 32, 182 - n * 16]), ...stools]
  function seat(i) {
    if (i < seats.length) return { x: seats[i][0], y: seats[i][1] }
    // Late arrivals squeeze in beside someone already on a stool.
    const n = i - seats.length
    const [x, y] = stools[n % stools.length]
    const lap = 1 + (Math.floor(n / stools.length) % 3)
    return { x: x + 7 * lap, y: y + 7 * lap }
  }
  const near = (u) => u.area === 9 && Math.hypot(u.x - site.x, u.y - site.y) <= REACH
  const joined = (party, id) => !!party && (party.host === id || party.guests.includes(id))
  function check(ok, message) {
    if (!ok) throw Error(message)
  }
  function sit(u, i, now) {
    Object.assign(u, seat(i), { hidden: false, idleSince: now })
    u.sx = u.x
    u.sy = u.y
  }
  function open(w, u, now, isBirthday, year) {
    check(isBirthday, 'Tiệc chỉ mở vào đúng ngày sinh nhật của bạn.')
    check(u.share, 'Hãy chuyển sinh nhật sang Công khai để mời cả xóm.')
    check(u.partyYear !== year, 'Bạn đã thổi nến năm nay rồi.')
    check(!w.party, 'Bàn tiệc đang có người dùng. Chờ tiệc này xong nhé.')
    w.party = { host: u.id, start: now, end: now + w.cfg.birthdayMinutes * 60000, guests: [], blowAt: 0, blown: false }
  }
  function join(w, u, now) {
    const party = w.party
    check(party && !party.blown, 'Tiệc đã kết thúc.')
    check(!joined(party, u.id), 'Bạn đã có ghế rồi.')
    check(near(u), 'Hãy đến gần bàn tiệc.')
    party.guests.push(u.id)
    sit(u, party.guests.length, now)
  }
  function blow(w, u, now) {
    const party = w.party
    check(party && party.host === u.id, 'Chỉ chủ tiệc được thổi nến.')
    check(!party.blowAt, 'Đang đếm ngược rồi!')
    check(near(u), 'Hãy đến gần bàn tiệc.')
    sit(u, 0, now)
    party.blowAt = now + COUNTDOWN
    party.end = Math.max(party.end, party.blowAt + AFTER)
  }
  // Returns the guests in the picture once the candles go out. Late settles use the same outcome.
  function settle(w, now, person, done) {
    const party = w.party
    if (!party) return false
    let dirty = false
    if (party.blowAt && !party.blown && party.blowAt <= now) {
      party.blown = true
      party.end = party.blowAt + AFTER
      done(person(party.host), party.guests.map(person).filter((u) => !u.rehab && near(u)), party)
      dirty = true
    }
    if (party.end <= now) {
      w.party = null
      dirty = true
    }
    return dirty
  }
  function photograph(w, photo) {
    // Every kind of event keeps its own latest photos, so meetings never push the birthdays out.
    const kind = photo.kind
    w.album.unshift(photo)
    let kept = 0
    w.album = w.album.filter((x) => x.kind !== kind || ++kept <= ALBUM)
  }

  const inks = { ink: '#402f37', cream: '#fff2d2', red: '#e2544c', gold: '#ffc64a', mint: '#4fb39a', pink: '#f59bb0' }
  const mix = [inks.red, inks.gold, inks.mint, inks.pink, '#6c8fe0']
  // now drives the sway, flames and confetti. A still picture passes a fixed time.
  function paint(g, party, name, now, still) {
    const { ink, cream, red, gold, mint, pink } = inks
    const block = (color, x, y, w, h) => {
      g.fillStyle = color
      g.fillRect(Math.round(x), Math.round(y), w, h)
    }
    const { x } = site, hall = typeof townMeeting === 'undefined' ? require('./meeting') : townMeeting
    // The table stands on the boards along the front of the stage, the cake in its middle.
    const table = hall.solid('party-table', 54, 52, (block, drum) => {
      const face = (i, j) => (j > 7 ? 0 : j > 1 ? 0 : (i >> 2) % 2 ? red : gold)
      block(14, 48, 36, 12, 9, ['#fffaf0', '#f3dfb4', '#d8bd8c'], face)
      for (const [dx, colors] of [[-14, [gold, '#e89a2e', '#c97a1e']], [14, [mint, '#3a9a84', '#2c7a69']]]) drum(26 + dx, 27 - dx / 2, 3, 3, colors)
      for (const [dx, colors] of [[-8, ['#ffffff', red, '#b73a36']], [9, ['#ffffff', '#6c8fe0', '#4f6fbe']]]) drum(26 + dx, 28 - dx / 2, 1, 5, colors)
      drum(26, 27, 7, 5, [cream, pink, '#e0839c'], (i, j) => (j > 3 - (i & 1) ? cream : 0))
      drum(26, 22, 4, 5, ['#ffffff', cream, '#ead7ae'], (i, j) => (j === 1 ? red : 0))
    })
    // (26, 17) of the picture is the middle of the top of the cake.
    const X = 112, Y = 104
    g.drawImage(table, X - 52, Y - 34, 108, 104)
    for (const [i, dx] of [-5, 0, 5].entries()) {
      const top = Y - 6 + (i === 1 ? 2 : 0)
      block(mix[i + 1], X + dx - 1, top, 2, 6)
      if (party.blown) {
        if (!still && now - party.blowAt < 4000) block('#ffffff99', X + dx + Math.round(Math.sin(now / 200 + i)), top - 7 - ((now / 120 + i) % 5), 2, 4)
      } else {
        const flick = still ? 0 : Math.floor(now / 160 + i) % 2
        block('#ff8b35', X + dx - 2, top - 5 - flick, 4, 5 + flick)
        block('#fff2a0', X + dx - 1, top - 4, 2, 3)
      }
    }
    g.save()
    // Confetti was laid out for a stage at y = 450.
    g.translate(x, site.y); g.scale(.75, .75); g.translate(-x, -450)
    const age = now - party.blowAt
    if (party.blown && (still || age < 12000)) {
      for (let i = 0; i < 80; i++) {
        const speed = 34 + ((i * 37) % 31)
        const fall = still ? (i * 61) % 215 : ((age / 1000) * speed + ((i * 61) % 215)) % 215
        if (!still && age > 9000 && i % 3) continue
        const drift = still ? 0 : Math.sin(now / 330 + i) * 5
        block(mix[i % mix.length], x - 136 + ((i * 47) % 272) + drift, 338 + fall, i % 2 ? 4 : 3, i % 2 ? 2 : 4)
      }
    }
    g.restore()
    hall.sign(g, 37, 93, 88, 19, red, ['Sinh nhật ' + name], 10, '#fff8df')
    if (party.blowAt && !party.blown) hall.sign(g, 37, 115, 26, 26, gold, [String(Math.max(1, Math.ceil((party.blowAt - now) / 1000)))], 19, ink)
  }
  return { site, seat, near, joined, open, join, blow, settle, photograph, paint, COUNTDOWN }
})()
if (typeof module !== 'undefined') module.exports = birthdayParty
