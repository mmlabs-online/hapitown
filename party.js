// Birthday party on the town stage. The server runs the rules, the browser draws the same layout.
const birthdayParty = (() => {
  const site = { id: 'party', label: 'Tiệc sinh nhật', x: 230, y: 138, w: 66, h: 32, atX: 230, atY: 206 }
  const COUNTDOWN = 5000,
    AFTER = 60000,
    ALBUM = 24,
    REACH = 345
  // Feet positions. The host stands behind the cake with four guests, the rest sit on the stools below the stage.
  const stools = (typeof module !== 'undefined' ? require('./meeting') : townMeeting).seats
  const seats = [...[0, -38, 38, -76, 76].map((x) => [site.x + x, site.y - 29]), ...stools]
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
    const box = (color, x, y, w, h) => {
      block(ink, x, y, w, h)
      block(color, x + 1, y + 1, w - 2, h - 2)
    }
    const { x } = site
    g.save()
    // The drawing below was laid out for a table at y = 450.
    g.translate(0, site.y - 450)
    // A bunch of balloons at each side, tied to the floor between the curtain and the guests.
    for (const side of [-1, 1]) {
      const foot = x + side * 112
      block('#49382e50', foot - 6, 428, 13, 3)
      for (const [i, dx] of [-9, 9, 0].entries()) {
        const sway = still ? 0 : Math.round(Math.sin(now / 700 + i + side) * 2)
        const bx = foot + dx + sway,
          by = 385 - (i === 2 ? 14 : 0)
        for (let j = 0; j < 17; j++) block('#8d5a5a', foot + ((bx - foot) * (16 - j)) / 16, by + 10 + (j * (420 - by)) / 17, 1, 3)
        const color = mix[(i + (side < 0 ? 0 : 2)) % mix.length]
        block(ink, bx - 6, by - 9, 13, 17)
        block(ink, bx - 8, by - 6, 17, 11)
        block(color, bx - 5, by - 8, 11, 15)
        block(color, bx - 7, by - 5, 15, 9)
        block('#ffffffaa', bx - 4, by - 6, 3, 4)
        block(ink, bx - 1, by + 8, 3, 2)
      }
    }
    const left = x - 126
    for (let i = 0; i <= 252; i++) {
      const dip = Math.round(Math.sin((Math.PI * i) / 252) * 12)
      block(ink, left + i, 338 + dip, 1, 2)
      if (i % 14 !== 0 || i > 242) continue
      for (let j = 0; j < 9; j++) block(mix[(i / 14) % mix.length], left + i + Math.floor(j / 2), 340 + dip + j, 9 - j, 1)
    }
    block('#49382e45', x - 60, 477, 122, 6)
    for (const dx of [-54, 48]) box('#ae5f37', x + dx, 462, 6, 18)
    box(cream, x - 60, 443, 120, 24)
    block('#ffe1a5', x - 59, 456, 118, 10)
    for (let i = 0; i < 10; i++) block(i % 2 ? red : cream, x - 59 + i * 12, 457, i === 9 ? 10 : 12, 8)
    // Sweets, soft drinks and a two-tier cake.
    for (const dx of [-44, 33]) {
      box('#e9f5f5', x + dx, 449, 16, 6)
      for (let i = 0; i < 4; i++) block(mix[i], x + dx + 2 + i * 3, 447, 3, 4)
    }
    for (const [i, dx] of [-52, -24, 22, 52].entries()) {
      box(i % 2 ? gold : red, x + dx - 2, 441, 5, 11)
      block(ink, x + dx - 1, 438, 3, 4)
    }
    box(pink, x - 15, 443, 31, 12)
    block(cream, x - 14, 444, 29, 3)
    for (let i = 0; i < 5; i++) block(cream, x - 12 + i * 6, 447, 3, 3)
    box(cream, x - 10, 435, 21, 9)
    block(red, x - 9, 440, 19, 2)
    for (const [i, dx] of [-6, 0, 6].entries()) {
      block(mix[i + 1], x + dx, 429, 2, 6)
      if (party.blown) {
        if (!still && now - party.blowAt < 4000) block('#ffffff99', x + dx + Math.round(Math.sin(now / 200 + i)), 422 - ((now / 120 + i) % 5), 2, 4)
      } else {
        const flick = still ? 0 : Math.floor(now / 160 + i) % 2
        block('#ff8b35', x + dx - 1, 424 - flick, 4, 5 + flick)
        block('#fff2a0', x + dx, 425, 2, 3)
      }
    }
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
    const title = 'Sinh nhật ' + name
    g.font = 'bold 12px system-ui'
    g.textAlign = 'center'
    box(red, x - 74, 331, 148, 18)
    g.fillStyle = '#fff8df'
    g.fillText(title, x, 344, 140)
    if (party.blowAt && !party.blown) {
      const n = Math.max(1, Math.ceil((party.blowAt - now) / 1000))
      box(gold, x + 78, 334, 28, 26)
      g.font = 'bold 21px system-ui'
      g.fillStyle = ink
      g.fillText(String(n), x + 92, 355)
    }
    g.restore()
  }
  return { site, seat, near, joined, open, join, blow, settle, photograph, paint, COUNTDOWN }
})()
if (typeof module !== 'undefined') module.exports = birthdayParty
