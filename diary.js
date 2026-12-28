// Two things the town writes down: the keepsake pages neighbours leave for each other,
// and the wall paper that tells every Monday what happened during the week.
// The server runs the rules. The browser only reads the inks and limits.
const townDiary = (() => {
  const LONG = 200
  const PAGES = 100
  const PAPERS = 12
  const LINES = 80
  const inks = ['#2f4f9d', '#7a2f8f', '#b3324a', '#1f6b4a', '#4a2f1f']
  const inkNames = ['Mực xanh', 'Mực tím', 'Mực đỏ', 'Mực lục', 'Bút chì']
  // News worth printing, the biggest first. Break-ups, punishments and unlucky days never reach the wall.
  const topics = ['airMarriage', 'airRelic', 'airVilla', 'airElection', 'airDuo', 'airHotel', 'airLottery', 'airProject', 'airBirthday', 'airAchievement']
  // Daily draws without a winner, opening ballots and invitations are not news a week later.
  const stale = /^Xổ số |^Đã mở bầu cử|mở tiệc sinh nhật/
  const MOST_OF_ONE = 4
  const monday = (day) => day - ((((day - 4) % 7) + 7) % 7)

  function create(t) {
    const { w, users, check, person, clean, date, inform, announce, housed, admin, bond } = t
    w.keepsakes ||= []
    w.papers ||= []
    w.week ||= { from: monday(w.date), news: [], time: {}, fresh: [] }

    const book = (id) => w.keepsakes.filter((x) => x.to === id && !person(x.from)?.gone)
    const page = (to, from) => w.keepsakes.find((x) => x.to === to && x.from === from)

    function act(u, b) {
      if (b.a === 'keepsakes') {
        const v = person(b.id)
        check(v && !v.gone, 'Không tìm thấy cư dân này.')
        return { diary: { book: v.id, pages: book(v.id).map(({ from, text, ink, on }) => ({ from, text, ink, on: date(on) })) } }
      }
      if (b.a === 'paper') return { diary: { papers: w.papers, draft: print(), hidden: !!u.offPaper } }
      if (b.a === 'paperHide') {
        check(typeof b.on === 'boolean')
        u.offPaper = b.on
        return { feedback: b.on ? 'Báo tường sẽ không nhắc tên bạn trong các số tới.' : 'Báo tường được nhắc tên bạn trở lại.', diary: { papers: w.papers, draft: print(), hidden: b.on } }
      }
      const v = person(b.id)
      check(v && !v.gone, 'Không tìm thấy cư dân này.')
      if (b.a === 'keepsakeDrop') {
        // The owner of the book, the writer and a GM may tear a page out.
        const from = b.from ?? u.id
        const mine = page(v.id, from)
        check(mine && (u.id === v.id || u.id === from || admin(u)), 'Không tìm thấy trang lưu bút này.')
        w.keepsakes.splice(w.keepsakes.indexOf(mine), 1)
        return { feedback: 'Đã xoá trang lưu bút.', ...act(u, { a: 'keepsakes', id: v.id }) }
      }
      check(b.a === 'keepsakeWrite' && v !== u, 'Hãy để hàng xóm viết cho bạn nhé.')
      check(housed(u), 'Bạn cần có chỗ ở để viết lưu bút.')
      const text = clean(b.text, LONG)
      check(text, 'Hãy viết vài dòng nhé.')
      check(Number.isInteger(b.ink) && inks[b.ink])
      const old = page(v.id, u.id)
      if (old) Object.assign(old, { text, ink: b.ink })
      else {
        check(book(v.id).length < PAGES, 'Cuốn lưu bút này đã đầy.')
        w.keepsakes.unshift({ to: v.id, from: u.id, text, ink: b.ink, on: w.date })
        inform(v, 'friend', '✉️ ' + u.name + ' đã viết lưu bút cho bạn.', 'person', v.id)
        // Two friends who have now written to each other.
        if (page(u.id, v.id)) bond([u.id, v.id])
      }
      return { feedback: old ? 'Đã sửa trang lưu bút.' : 'Đã viết lưu bút cho ' + v.name + '.', ...act(u, { a: 'keepsakes', id: v.id }) }
    }

    // Every announcement passes here. Only the topics above are kept.
    function hear(key, text) {
      if (!topics.includes(key) || stale.test(text) || w.week.news.length >= LINES) return
      w.week.news.push({ key, text, on: w.date })
    }
    const arrived = (u) => w.week.fresh.push(u.id)
    const stayed = (u, ms) => (w.week.time[u.id] = (w.week.time[u.id] || 0) + ms)

    function print() {
      const quiet = users.filter((x) => x.offPaper || x.gone)
      const count = {}
      const news = w.week.news
        .filter((x) => !quiet.some((q) => x.text.includes(q.name)))
        .sort((a, b) => topics.indexOf(a.key) - topics.indexOf(b.key) || a.on - b.on)
        .filter((x) => (count[x.key] = (count[x.key] || 0) + 1) <= MOST_OF_ONE)
        .map(({ key, text, on }) => ({ key, text, on: date(on) }))
      const known = (id) => {
        const v = person(id)
        return v && !v.test && !quiet.includes(v) && v
      }
      return {
        from: date(w.week.from),
        to: date(w.week.from + 6),
        news,
        fresh: w.week.fresh.map(known).filter(Boolean).map((v) => v.name),
        // Who kept the town company, in minutes.
        time: Object.entries(w.week.time)
          .map(([id, ms]) => [known(+id)?.name, Math.floor(ms / 60000)])
          .filter(([name, minutes]) => name && minutes)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3),
      }
    }
    // Called at the start of each day, with w.date already moved on.
    function newDay() {
      const start = monday(w.date)
      if (start === w.week.from) return
      const paper = print()
      w.week = { from: start, news: [], time: {}, fresh: [] }
      // Nothing happened and nobody came: no paper that week.
      if (!paper.news.length && !paper.fresh.length && !paper.time.length) return
      w.papers.unshift({ no: (w.papers[0]?.no || 0) + 1, ...paper })
      w.papers.length = Math.min(PAPERS, w.papers.length)
      announce('📰 Báo tường số ' + w.papers[0].no + ' đã dán ở Bảng tin. Mời bà con ghé đọc!')
    }
    function forget(id) {
      w.keepsakes = w.keepsakes.filter((x) => x.to !== id && x.from !== id)
      delete w.week.time[id]
      w.week.fresh = w.week.fresh.filter((x) => x !== id)
    }
    return { act, hear, arrived, stayed, newDay, forget, count: (id) => book(id).length }
  }
  const actions = ['keepsakes', 'keepsakeWrite', 'keepsakeDrop', 'paper', 'paperHide']
  return { LONG, inks, inkNames, topics, monday, actions, create }
})()
if (typeof module !== 'undefined') module.exports = townDiary
