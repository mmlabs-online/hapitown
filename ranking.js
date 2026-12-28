// The weekly race: nine lists, three winners each, every Monday. The server counts, the browser shows.
const townRanking = (() => {
  // key: [title, what is counted, how to climb, unit, page to go to]
  const races = {
    rich: ['Phú Hộ', 'Tổng tem, giá nhà và đồ đạc', 'Số tài sản được giữ kín, chỉ hiện thứ hạng.', '', 'estate'],
    flower: ['Hoa Khôi', 'Điểm trang phục và thú cưng đang đi cùng', 'Mặc đồ phẩm chất cao, gom đủ bộ ở tiệm may, nuôi thú cưng lên cấp.', 'điểm', 'tailor'],
    house: ['Nhà Xinh', 'Điểm trang trí và lời khen của khách', 'Bày nhiều món khác loại, đổi tường và sàn, mời khách ghé khen.', 'điểm', 'decor'],
    luck: ['Thần Tài', 'Số lần trúng số, lô tô và giải của khu phố', 'Mua vé số, chơi lô tô, chơi trò có giải tài trợ.', 'giải', 'lottery'],
    brain: ['Trí Thức', 'Câu đố trả lời đúng', 'Đố vui của Sóc mỗi ngày và câu đố của hàng xóm.', 'câu', 'quiz'],
    reform: ['Tái Hòa Nhập', 'Số lần làm xong việc ở trại cải tạo', 'Lỡ vào trại thì chăm cây cho xong rồi ra làm người tốt.', 'lần', 'police'],
    helper: ['Người Tốt Việc Tốt', 'Lượt công ích', 'Nhận việc chung mỗi ngày.', 'lượt', 'home'],
    gamer: ['Vua Trò Chơi', 'Điểm ném vòng và món nhớ được ở Khu vui chơi', 'Chơi ở Khu vui chơi mỗi ngày.', 'điểm', 'rings'],
    host: ['Chủ Nhà Mến Khách', 'Lượt khách ghi sổ ghé thăm', 'Mở cửa nhà và mời hàng xóm sang chơi.', 'lượt', 'decor'],
  }
  const keys = Object.keys(races)
  const titles = Object.fromEntries(keys.map((k) => [k, races[k][0]]))
  const places = ['Nhất', 'Nhì', 'Ba']
  const WEEKS = 12, HONOURS = 60, PRAISE = 5

  function create(t) {
    const { w, users, person, monday, date, worth, home, beauty, inform, announce } = t
    w.podiums ||= []
    const fresh = () => ({ from: monday(w.date), score: {} })
    w.race ||= fresh()
    // Later points rank behind earlier ones, so a tie goes to whoever got there first.
    function add(key, u, n = 1) {
      const list = (w.race.score[key] ||= {}), old = list[u.id]
      w.race.step = (w.race.step || 0) + 1
      list[u.id] = [(old?.[0] || 0) + n, w.race.step]
    }
    const praises = (u) => w.race.score.house?.[u.id]?.[0] || 0
    // Somebody who has not been in town all week does not take a place.
    const running = (u) => u && !u.gone && !u.test && Date.now() - (u.seen || 0) < 7 * 86400000
    function standing(key) {
      let list
      if (key === 'rich') list = users.map((u) => [u, worth(u), u.id])
      else if (key === 'flower') list = users.map((u) => [u, beauty(u), u.id])
      else if (key === 'house') list = users.map((u) => [u, home(u) ? home(u) + PRAISE * praises(u) : 0, w.race.score.house?.[u.id]?.[1] || 1e9 + u.id])
      else list = Object.entries(w.race.score[key] || {}).map(([id, [n, step]]) => [person(+id), n, step])
      return list.filter(([u, n]) => running(u) && n > 0).sort((a, b) => b[1] - a[1] || a[2] - b[2])
    }
    // Called at the start of each day, with w.date already moved on.
    function newDay() {
      const start = monday(w.date)
      if (start === w.race.from) return
      const from = date(w.race.from), to = date(w.race.from + 6), won = {}
      for (const key of keys) {
        const top = standing(key).slice(0, 3)
        if (!top.length) continue
        won[key] = top.map(([u, n], i) => {
          const prize = w.cfg['race' + (i + 1)]
          u.coins += prize
          u.honours ||= []
          u.honourSeq = (u.honourSeq || 0) + 1
          u.honours.unshift({ id: u.honourSeq, key, place: i, from, to, n: key === 'rich' ? undefined : n })
          // The newest ones stay, and any still hanging in the home.
          u.honours = u.honours.filter((x, at) => at < HONOURS || x.wall || x.shelf)
          const firsts = i ? 0 : u.honours.filter((x) => x.key === key && !x.place).length
          // The certificate and the cup are the keepsakes, so no medal lands in the bag.
          u.awards[titles[key]] = Math.max(u.awards[titles[key]] || 0, i ? 3 - i : firsts >= 8 ? 5 : firsts >= 3 ? 4 : 3)
          inform(u, 'news', '🏆 Bạn đạt giải ' + places[i] + ' “' + titles[key] + '” tuần này, thưởng ' + prize + ' tem. Bằng khen và cúp đã sẵn để bày trong nhà!', 'diplomas')
          return { id: u.id, name: u.name, n: key === 'rich' ? undefined : n }
        })
      }
      w.race = fresh()
      if (!Object.keys(won).length) return
      w.podiums.unshift({ from, to, won })
      w.podiums.length = Math.min(WEEKS, w.podiums.length)
      announce('🏆 Trao giải thi đua tuần! ' + keys.filter((k) => won[k]).map((k) => titles[k] + ': ' + won[k][0].name).join(' · '))
    }
    // Everybody asks several times a minute, so the lists are worked out at most every few seconds.
    let lists = null
    function view(u) {
      if (!lists || lists.step !== w.race.step || lists.from !== w.race.from || Date.now() - lists.at > 3000 || Date.now() < lists.at)
        lists = { step: w.race.step, from: w.race.from, at: Date.now(), of: Object.fromEntries(keys.map((k) => [k, standing(k)])) }
      const live = {}, mine = {}
      for (const key of keys) {
        const list = lists.of[key], at = list.findIndex(([x]) => x === u)
        live[key] = list.slice(0, 5).map(([x, n]) => ({ id: x.id, n: key === 'rich' ? undefined : n }))
        if (at >= 0) mine[key] = { at: at + 1, n: list[at][1] }
      }
      return { from: date(w.race.from), to: date(w.race.from + 6), days: w.race.from + 7 - w.date, live, mine, last: w.podiums[0] }
    }
    function forget(id) {
      for (const list of Object.values(w.race.score)) delete list[id]
      for (const p of w.podiums) for (const list of Object.values(p.won)) for (const x of list) if (x.id === id) x.name = 'Cư dân cũ'
    }
    return { add, touch: () => (lists = null), praises, standing, newDay, view, forget }
  }
  return { races, keys, titles, places, PRAISE, create }
})()
if (typeof module !== 'undefined') module.exports = townRanking
