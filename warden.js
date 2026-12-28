// What a GM may do to a resident: warn, mute, send to the camp, lock out, rename or remove.
// The server runs the rules. The browser only reads the labels and limits.
const townWarden = (() => {
  const MINUTE = 60000,
    LOG = 200,
    CAMP_MAX = 7 * 1440,
    TIME_MAX = 365 * 1440,
    CODE_LIFE = 24 * 60 * MINUTE,
    // No 0, O, 1, I or L, which look alike when read out.
    CODE_LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789',
    CODE_LENGTH = 8,
    // Wrong codes allowed in one minute, for the whole town.
    TRIES = 10
  const labels = {
    warn: 'Nhắc nhở',
    mute: 'Cấm chat',
    unmute: 'Cho chat lại',
    camp: 'Đưa đi cải tạo',
    release: 'Ân xá',
    ban: 'Khoá',
    unban: 'Mở khoá',
    clear: 'Xoá thẻ và tiền án',
    rename: 'Đổi tên',
    square: 'Đưa về sân',
    purge: 'Xoá tin nhắn',
    recover: 'Cấp mã khôi phục',
    recovered: 'Đã dùng mã khôi phục',
    remove: 'Xoá nhân vật',
  }
  // These leave a mark on the resident, so they always need a reason to show them.
  const needReason = ['warn', 'mute', 'camp', 'ban']
  // Everything that puts one's own words in front of others.
  const spoken = ['chat', 'post', 'speaker', 'letter', 'wish', 'card', 'quiz', 'project', 'meetingCall', 'townSlogan', 'profile', 'petName', 'homeName', 'hotelName']
  const active = (x, now) => !!x && (!x.end || x.end > now)

  function duration(minutes) {
    if (!minutes) return 'không thời hạn'
    const parts = [[Math.floor(minutes / 1440), 'ngày'], [Math.floor(minutes / 60) % 24, 'giờ'], [minutes % 60, 'phút']]
    return parts.filter(([n]) => n).map(([n, unit]) => n + ' ' + unit).join(' ')
  }
  const until = (end) =>
    end
      ? 'đến ' + new Date(end).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' })
      : 'không thời hạn'

  function create(t) {
    const { w, users, check, integer, clean, person } = t
    w.discipline ||= []
    // By resident id: { code, end }. One code each, used once.
    w.recovery ||= {}
    let misses = { since: 0, count: 0 }
    const muted = (u, now) => active(u.mute, now)
    const banned = (u, now) => active(u.ban, now)

    function record(by, v, act, now, reason, minutes) {
      w.discipline.unshift({ at: now, by: by.name, id: v.id, name: v.name, act, reason, minutes })
      w.discipline.length = Math.min(LOG, w.discipline.length)
    }
    function tell(v, text) {
      t.inform(v, 'gm', text)
      v.notices ||= []
      v.notices.push({ id: t.uid(), text })
      if (v.notices.length > 10) v.notices.shift()
    }
    const why = (reason) => (reason ? ' Lý do: ' + reason : '')

    // Residents are looked up by position, so a removed one leaves an empty record behind.
    function remove(v) {
      if (w.chief === v.id) t.appoint(null, v)
      t.unfriend(v.id)
      const mate = person(v.partner)
      if (mate) {
        const wedding = w.weddings.find((e) => e.id === mate.pair)
        if (wedding) wedding.closed = t.today()
        mate.partner = 0
        tell(mate, v.name + ' đã rời khu phố. Hôn nhân của hai bạn đã khép lại.')
      }
      for (const x of users) {
        for (const key of ['offer', 'engaged', 'accepted']) if (x[key] === v.id) delete x[key]
        if (x.invited) x.invited = x.invited.filter((id) => id !== v.id)
        if (x.vote === v.id) x.vote = 0
      }
      // Whoever was outbid already has their stamps back, so the sale simply waits for a new bid.
      for (const e of t.sales.slice()) {
        if (e.bidder === v.id) delete e.bidder
        if (e.seller !== v.id) continue
        if (e.bidder) person(e.bidder).coins += e.price
        if (e.lot) delete t.lots.find((l) => l.id === e.lot).listing
        t.sales.splice(t.sales.indexOf(e), 1)
      }
      for (const l of t.lots) {
        l.leases = l.leases.filter((x) => x.id !== v.id)
        if (l.owner !== v.id) continue
        // Tenants who paid ahead stay until their lease ends.
        l.owner = 0
        delete l.title
        delete l.end
        delete l.purchased
        l.sale = t.homePrice(l.kind)
        l.rates.fill(0)
        l.version++
      }
      w.zoo = w.zoo.filter((e) => e.owner !== v.id)
      w.tickets = w.tickets.filter((x) => x.id !== v.id)
      w.quizzes = w.quizzes.filter((q) => q.owner !== v.id)
      if (w.fines) w.fines = w.fines.filter((f) => f.user !== v.id)
      if (w.project) w.project.contributors = w.project.contributors.filter((id) => id !== v.id)
      if (w.petals?.id === v.id) w.petals = null
      if (w.game) w.game.players = w.game.players.filter((p) => p.id !== v.id)
      if (w.party?.host === v.id) w.party = null
      if (w.party) w.party.guests = w.party.guests.filter((id) => id !== v.id)
      if (w.meeting) {
        w.meeting.guests = w.meeting.guests.filter((id) => id !== v.id)
        delete w.meeting.votes[v.id]
      }
      if (w.election) {
        w.election.voters = w.election.voters.filter((id) => id !== v.id)
        w.election.candidates = w.election.candidates.filter((c) => c.id !== v.id)
        if (w.election.winner?.id === v.id) w.election.winner = w.election.candidates.find((c) => c.votes)
      }
      delete w.recovery[v.id]
      const blank = t.blank()
      const { id, token, sx, sy } = v
      for (const key of Object.keys(v)) delete v[key]
      Object.assign(v, blank, { id, token, sx, sy, name: 'Cư dân cũ #' + id, gone: true, seen: 0, coins: 0 })
      t.forget(v)
    }

    function judge(by, v, b, now) {
      const { act } = b
      check(typeof act === 'string' && Object.hasOwn(labels, act) && act !== 'recovered', 'Thao tác không hợp lệ.')
      check(v && !v.gone, 'Không tìm thấy cư dân.')
      check(v !== by, 'Không thể tự xử lý chính mình.')
      check(!t.isGM(v), v.name + ' đang có quyền GM. Người này cần thoát quyền GM trước.')
      check(b.reason === undefined || typeof b.reason === 'string')
      const reason = clean(b.reason || '', 120)
      check(reason || !needReason.includes(act), 'Hãy ghi lý do để người chơi biết.')
      const timed = ['mute', 'ban', 'camp'].includes(act)
      const minutes = timed ? integer(b.minutes, act === 'camp' ? 1 : 0, act === 'camp' ? CAMP_MAX : TIME_MAX) : undefined
      const end = minutes ? now + minutes * MINUTE : 0
      const name = v.name
      let done
      if (act === 'warn') {
        v.warned = (v.warned || 0) + 1
        tell(v, 'GM nhắc nhở bạn (lần ' + v.warned + ').' + why(reason))
        done = 'Đã nhắc nhở ' + name + '.'
      }
      if (act === 'mute') {
        v.mute = { start: now, end, reason }
        tell(v, 'Bạn bị cấm chat ' + until(end) + '.' + why(reason))
        done = 'Đã cấm chat ' + name + ' · ' + duration(minutes) + '.'
      }
      if (act === 'unmute') {
        check(muted(v, now), name + ' đang không bị cấm chat.')
        delete v.mute
        tell(v, 'Bạn đã được trò chuyện trở lại.')
        done = name + ' đã được chat lại.'
      }
      if (act === 'camp') {
        t.jail(v, { start: now, end, duration: minutes * MINUTE, fine: 0, paid: 0, gm: true, reason })
        t.announce(name + ' bị GM đưa đi cải tạo ' + duration(minutes) + '.' + why(reason))
        done = 'Đã đưa ' + name + ' đi cải tạo ' + duration(minutes) + '.'
      }
      if (act === 'release') {
        check(v.rehab, name + ' không ở trại cải tạo.')
        t.release(v)
        tell(v, 'Bạn được GM ân xá và ra trại sớm.' + why(reason))
        done = 'Đã ân xá ' + name + '.'
      }
      if (act === 'ban') {
        v.ban = { start: now, end, reason }
        v.seen = 0
        v.listening = false
        t.forget(v)
        done = 'Đã khoá ' + name + ' · ' + duration(minutes) + '.'
      }
      if (act === 'unban') {
        check(banned(v, now), name + ' đang không bị khoá.')
        delete v.ban
        tell(v, 'Nhân vật của bạn đã được mở khoá.' + why(reason))
        done = 'Đã mở khoá ' + name + '.'
      }
      if (act === 'clear') {
        v.strikes = 0
        v.convictions = 0
        delete v.jailed
        v.warned = 0
        done = 'Đã xoá thẻ, tiền án và số lần nhắc nhở của ' + name + '.'
      }
      if (act === 'rename') {
        check(typeof b.name === 'string')
        const next = t.freeName(b.name, v)
        check(next !== name, 'Tên mới giống tên cũ.')
        v.name = next
        tell(v, 'GM đã đổi tên bạn từ “' + name + '” thành “' + next + '”.' + why(reason))
        done = 'Đã đổi tên ' + name + ' thành ' + next + '.'
      }
      if (act === 'square') {
        check(!v.rehab, name + ' đang ở trại cải tạo.')
        t.toSquare(v)
        tell(v, 'GM đã đưa bạn về sân khu phố.')
        done = 'Đã đưa ' + name + ' về sân.'
      }
      if (act === 'purge') {
        const count = t.purge(v)
        check(count, name + ' không còn tin nào trên kênh chung hay bảng tin.')
        done = 'Đã xoá ' + count + ' tin của ' + name + '.'
      }
      if (act === 'recover') {
        check(!v.test, 'Nhân vật test không cần mã khôi phục.')
        const code = Array.from({ length: CODE_LENGTH }, () => CODE_LETTERS[t.rand(CODE_LETTERS.length)]).join('')
        w.recovery[v.id] = { code, end: now + CODE_LIFE }
        // Whoever still holds the character learns about it at once.
        tell(v, 'GM vừa cấp mã khôi phục cho nhân vật này. Nếu bạn không yêu cầu, hãy báo GM ngay.')
        done = 'Đã cấp mã khôi phục cho ' + name + '. Mã dùng một lần, hết hạn sau 24 giờ.'
      }
      if (act === 'remove') {
        check(b.confirm === name, 'Gõ đúng tên nhân vật để xác nhận xoá.')
        remove(v)
        done = 'Đã xoá nhân vật ' + name + '.'
      }
      record(by, { id: v.id, name }, act, now, act === 'rename' ? '→ ' + v.name + (reason ? ' · ' + reason : '') : reason, minutes)
      return done
    }
    const recovery = (v, now) => {
      const x = w.recovery[v.id]
      return x && x.end > now ? x : undefined
    }
    // Hands the character to whoever has the code. The device that held it before is signed out.
    function recover(text, now) {
      if (now - misses.since >= MINUTE) misses = { since: now, count: 0 }
      check(misses.count < TRIES, 'Có quá nhiều lần nhập sai. Hãy thử lại sau một phút.')
      const code = clean(text, 40).toUpperCase().replace(/[^A-Z0-9]/g, '')
      const v = users.find((x) => recovery(x, now)?.code === code)
      if (!v) {
        misses.count++
        throw Error('Mã khôi phục sai hoặc đã hết hạn. Hãy xin GM mã mới.')
      }
      if (banned(v, now)) return v
      delete w.recovery[v.id]
      v.lastToken = v.token
      v.token = t.newToken()
      v.notices = []
      t.forget(v)
      record(v, v, 'recovered', now, '')
      return v
    }
    function removeTests(by, now) {
      const list = users.filter((x) => x.test && !x.gone)
      check(list.length, 'Không có nhân vật test.')
      for (const v of list) remove(v)
      record(by, { id: 0, name: list.length + ' nhân vật test' }, 'remove', now, '')
      return 'Đã xoá ' + list.length + ' nhân vật test.'
    }
    return { judge, removeTests, muted, banned, recovery, recover }
  }
  return { create, labels, needReason, spoken, active, duration, until, CAMP_MAX, TIME_MAX }
})()
if (typeof module !== 'undefined') module.exports = townWarden
