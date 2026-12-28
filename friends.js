// Friends: requests, one heart a day each, hearts from shared activities, and the closest pair of the week.
// The server runs the rules. The browser only reads the levels and labels.
const townFriends = (() => {
  // Hearts needed for each step. A pair that never misses a day gives 14 hearts a week.
  const levels = [
    [0, 'Bạn mới'],
    [20, 'Bạn thân'],
    [80, 'Bạn chí cốt'],
    [200, 'Tri kỷ'],
  ]
  const title = 'Đôi bạn cùng tiến'
  // What two friends can do together, and the hearts it brings the pair.
  const kinds = {
    party: ['Cùng dự tiệc sinh nhật', 3],
    meeting: ['Cùng họp khu phố', 2],
    event: ['Cùng chơi trò của khách mời sự kiện', 2],
    snowman: ['Cùng đắp người tuyết', 2],
    splash: ['Té nước, ném tuyết vào nhau', 1],
    workout: ['Cùng tập thể dục', 1],
    work: ['Cùng làm công ích', 2],
    keepsake: ['Viết lưu bút cho nhau', 2],
  }
  const MOST = 50,
    ASKS = 20
  const level = (hearts) => levels.filter(([need]) => hearts >= need).length - 1
  const next = (hearts) => levels.find(([need]) => need > hearts)?.[0] || null
  // Days since 1970 started on a Thursday, so day 4 was a Monday.
  const monday = (day) => day - ((((day - 4) % 7) + 7) % 7)

  function create(t) {
    const { w, users, check, person, award, hearted, befriended, announce, inform, date } = t
    w.friends ||= []
    w.friendAsks ||= []
    w.duos ||= []
    w.friendWeek ??= monday(w.date)

    const between = (a, b) => w.friends.find((f) => f.ids.includes(a) && f.ids.includes(b))
    const of = (id) => w.friends.filter((f) => f.ids.includes(id))
    const drop = (list, test) => {
      for (let i = list.length - 1; i >= 0; i--) if (test(list[i])) list.splice(i, 1)
    }
    const asked = (from, to) => w.friendAsks.find((x) => x.from === from && x.to === to)

    function befriend(a, b) {
      check(of(a.id).length < MOST && of(b.id).length < MOST, 'Mỗi người có tối đa ' + MOST + ' bạn.')
      drop(w.friendAsks, (x) => [x.from, x.to].includes(a.id) && [x.from, x.to].includes(b.id))
      w.friends.push({ ids: [a.id, b.id].sort((x, y) => x - y), since: w.date, hearts: 0, week: 0, together: 0, gave: {} })
      for (const x of [a, b]) befriended(x, of(x.id).length)
      inform(b, 'friend', a.name + ' và bạn đã thành bạn bè.', 'person', a.id)
      return 'Bạn và ' + b.name + ' đã thành bạn bè!'
    }
    function give(u, f) {
      if (f.gave[u.id] === w.date) return false
      f.gave[u.id] = w.date
      inform(person(f.ids.find((id) => id !== u.id)), 'friend', '❤ ' + u.name + ' đã thả tim cho bạn.', 'person', u.id)
      f.hearts++
      f.week++
      hearted(u)
      return true
    }

    function act(u, b) {
      if (b.a === 'heartAll') {
        const count = of(u.id).filter((f) => give(u, f)).length
        check(count, 'Hôm nay bạn đã thả tim cho mọi người bạn.')
        return 'Đã thả tim cho ' + count + ' người bạn.'
      }
      const v = person(b.id)
      check(v && v !== u && !v.gone, 'Không tìm thấy cư dân này.')
      const f = between(u.id, v.id)
      if (b.a === 'friendAsk') {
        check(!f, 'Hai bạn đã là bạn bè.')
        const theirs = asked(v.id, u.id)
        // Both want it, even if this side said no earlier.
        if (theirs) return befriend(u, v)
        const mine = asked(u.id, v.id)
        // A refusal is not shown to the sender, who can ask again another day.
        check(!mine || (mine.no && mine.on !== w.date), 'Bạn đã gửi lời mời. Hãy chờ trả lời nhé.')
        check(of(u.id).length < MOST, 'Mỗi người có tối đa ' + MOST + ' bạn.')
        check(w.friendAsks.filter((x) => x.from === u.id && x !== mine).length < ASKS, 'Bạn đang chờ ' + ASKS + ' lời mời. Hãy rút bớt trước.')
        if (mine) drop(w.friendAsks, (x) => x === mine)
        w.friendAsks.push({ from: u.id, to: v.id, on: w.date })
        return 'Đã gửi lời mời kết bạn tới ' + v.name + '.'
      }
      if (b.a === 'friendCancel') {
        const mine = asked(u.id, v.id)
        check(mine)
        // A refused request stays on record until the day is over, so taking it back cannot reset it.
        check(!mine.no || mine.on !== w.date, 'Hãy thử lại vào ngày mai.')
        drop(w.friendAsks, (x) => x === mine)
        return 'Đã rút lời mời.'
      }
      if (b.a === 'friendAnswer') {
        const theirs = asked(v.id, u.id)
        check(theirs && !theirs.no, 'Lời mời không còn nữa.')
        if (b.yes === true) return befriend(u, v)
        theirs.no = true
        theirs.on = w.date
        return 'Đã từ chối lời mời.'
      }
      check(f, 'Hai bạn chưa là bạn bè.')
      if (b.a === 'friendDrop') {
        drop(w.friends, (x) => x === f)
        return 'Đã huỷ kết bạn với ' + v.name + '.'
      }
      check(b.a === 'heart')
      check(give(u, f), 'Hôm nay bạn đã thả tim cho ' + v.name + ' rồi.')
      return '❤ Đã thả tim cho ' + v.name + '.'
    }

    // Friends in the group get hearts once a day for each kind, up to the daily limit of the pair.
    function together(ids, kind) {
      for (const f of w.friends) {
        if (!f.ids.every((id) => ids.includes(id))) continue
        if (f.day?.date !== w.date) f.day = { date: w.date, kinds: [], hearts: 0 }
        if (f.day.kinds.includes(kind)) continue
        f.day.kinds.push(kind)
        const n = Math.min(kinds[kind][1], w.cfg.friendShared - f.day.hearts)
        if (n <= 0) continue
        f.day.hearts += n
        f.hearts += n
        f.week += n
        f.together += n
      }
    }
    // For things done one at a time: u has just finished, the others did it earlier today.
    function joined(u, kind) {
      u.sharedDays ||= {}
      u.sharedDays[kind] = w.date
      for (const v of users) if (v !== u && v.sharedDays?.[kind] === w.date) together([u.id, v.id], kind)
    }

    const order = (a, b) => b.week - a.week || b.together - a.together
    // Called at the start of each day, with w.date already moved on.
    function newDay() {
      const start = monday(w.date)
      if (start === w.friendWeek) return
      const first = w.friends.filter((f) => f.week >= w.cfg.duoMin).sort(order)[0]
      // A complete tie makes more than one winning pair.
      const winners = first ? w.friends.filter((f) => !order(f, first)) : []
      const names = winners.map((f) => f.ids.map((id) => person(id).name).join(' & '))
      if (first) {
        w.duos.unshift({ from: date(w.friendWeek), to: date(w.friendWeek + 6), hearts: first.week, pairs: winners.map((f, i) => ({ ids: [...f.ids], names: names[i] })) })
        w.duos.length = Math.min(20, w.duos.length)
        for (const id of new Set(winners.flatMap((f) => f.ids))) {
          award(person(id))
          inform(person(id), 'friend', '💞 Bạn vừa đạt ' + title + ' với ' + first.week + ' tim trong tuần.', 'friends')
        }
        announce('💞 ' + title + ' tuần này: ' + names.join(', ') + ' với ' + first.week + ' tim!')
      }
      for (const f of w.friends) f.week = f.together = 0
      w.friendWeek = start
    }

    function forget(id) {
      drop(w.friends, (f) => f.ids.includes(id))
      drop(w.friendAsks, (x) => x.from === id || x.to === id)
    }

    // Only the resident's own friendships. The weekly ranking is public.
    function view(u) {
      const today = (f, id) => f.gave[id] === w.date
      return {
        list: of(u.id).map((f) => {
          const id = f.ids.find((x) => x !== u.id)
          return {
            id, since: date(f.since), hearts: f.hearts, week: f.week,
            sent: today(f, u.id), got: today(f, id),
            shared: f.day?.date === w.date ? f.day.kinds : [],
          }
        }),
        asks: w.friendAsks.filter((x) => x.to === u.id && !x.no).map((x) => x.from),
        waiting: w.friendAsks.filter((x) => x.from === u.id).map((x) => x.to),
        top: w.friends.filter((f) => f.week).sort(order).slice(0, 5).map((f) => ({ ids: f.ids, hearts: f.week })),
        duos: w.duos.slice(0, 8),
        ends: date(w.friendWeek + 6),
      }
    }
    return { act, together, joined, newDay, forget, view }
  }
  // Two friends who water the plants within this time of each other did it together.
  const NEAR = 90000
  const actions = ['friendAsk', 'friendCancel', 'friendAnswer', 'friendDrop', 'heart', 'heartAll']
  return { NEAR, levels, title, kinds, level, next, monday, actions, create }
})()
if (typeof module !== 'undefined') module.exports = townFriends
