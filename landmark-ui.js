// The architect's plans: the landmark in the middle of the town, the work on it, and the book of all landmarks.
// Rules are in landmark.js.
const landmarkUI = (() => {
  const L = townLandmark
  const real = () => Date.now() + (typeof offset === 'undefined' ? 0 : offset)
  const chief = () => s.chief === s.me.id
  const left = () => s.landmarks ? s.landmarks.left : s.cfg.landmarkPicks
  let clock
  // The picture of the map, as large as whole pixels allow.
  // The large picture is alive, for as long as it is on the page.
  function picture(parent, ui, key, stage, alive) {
    const node = ui.el(parent, 'canvas', undefined, 'landmarkPic')
    node.setAttribute('aria-hidden', 'true')
    const paint = (left) => { if (!isoTown.portrait(node, key, stage) && left) setTimeout(() => paint(left - 1), 250) }
    paint(20)
    if (alive && stage === 3 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      let last = 0
      const step = (now) => {
        if (!node.isConnected) return
        if (now - last > 40 && node.offsetParent !== null) { last = now; isoTown.portrait(node, key, stage, now / 1000) }
        requestAnimationFrame(step)
      }
      requestAnimationFrame(step)
    }
    return node
  }
  function wait(ms) {
    const m = Math.max(0, Math.ceil(ms / 60000)), d = Math.floor(m / 1440), h = Math.floor(m / 60) % 24
    const two = (a, x, b, y) => a + x + (b ? ' ' + b + y : '')
    return d ? two(d, ' ngày', h, ' giờ') : h ? two(h, ' giờ', m % 60, ' phút') : m + ' phút'
  }
  const cost = (ui, need) => ui.exactTem(need.tem) + ' · ' + need.work + ' công · ít nhất ' + wait(need.days * 24 * L.HOUR)
  function meter(a, ui, words, value, most) {
    const label = ui.el(a, 'label', words), bar = ui.el(label, 'progress')
    bar.max = most
    bar.value = Math.min(most, value)
  }
  // The hidden task: a riddle, the answer once the town found it or tried often enough, and the special gift.
  function secret(a, ui, key) {
    const done = s.landmarks?.built?.[key], [riddle] = L.secrets[key], { tip, answer } = s.landmarkTips?.[key] || {}, box = ui.el(a, 'div', undefined, 'landmarkSecret' + (done?.secret ? ' found' : ''))
    ui.el(box, 'strong', done?.secret ? '✨ Buff đặc biệt: ' + L.special(key) : '🔒 Buff đặc biệt')
    if (done?.secret) {
      ui.el(box, 'q', riddle)
      ui.el(box, 'small', 'Lời giải: ' + answer + '.')
    } else {
      ui.el(box, 'small', 'Phần thưởng thêm cho cả phố. Mở bằng 1 trong 2 cách:')
      ui.el(box, 'span', '1. Giải câu đố', 'way')
      ui.el(box, 'q', riddle)
      ui.el(box, 'small', 'Đoán xem cần làm gì, rồi làm trong một lần xây hoặc nâng cấp.')
      if (tip || answer) ui.el(box, 'small', 'Mẹo nhỏ: ' + (answer ? 'Lời giải là ' + answer.toLowerCase() + '.' : tip), 'chiefTip')
      ui.el(box, 'span', '2. Đố vui', 'way')
      const got = L.points(s.landmarks, key), most = s.landmarks?.quizGoal
      if (most) meter(box, ui, 'Cả phố trả lời đúng ' + got + ' / ' + most + ' câu', got, most)
    }
    if (s.landmarks?.spot !== key) return
    const left = L.open(s.landmarks, key, s.me.id, s.date, s.cfg.landmarkQuizDaily).length, mine = s.landmarks.quiz?.[key]?.[s.me.id]?.right.length || 0
    if (left) ui.button(ui.row(box), 'Đố vui về ' + L.kinds[key].name + ' · ' + left + ' câu hôm nay', () => quiz(ui), 'kpMain')
    ui.el(box, 'small', 'Bạn đã đúng ' + mine + '/' + L.QUESTIONS + ' câu.' + (mine < L.QUESTIONS ? ' Mỗi ngày ' + s.cfg.landmarkQuizDaily + ' câu, mỗi câu đúng được ' + ui.exactTem(s.cfg.landmarkQuizTem) + '. Câu sai hôm sau trả lời lại.' : ' Bạn là chuyên gia về nơi này!'))
  }
  // Ten questions about the real place, one at a time. The server keeps the answers.
  async function quiz(ui) {
    let reply = await api('landmarkAsk')
    if (!reply?.quiz?.next) return
    const view = document.createElement('dialog'), key = reply.quiz.next.key
    view.className = 'buildGame quizGame'
    view.setAttribute('aria-label', 'Đố vui về ' + L.kinds[key].name)
    document.body.append(view)
    view.onclose = () => { view.remove(); if (ui.showing('landmarks')) ui.show('landmarks') }
    const paint = (now) => {
      view.replaceChildren()
      ui.el(view, 'h3', 'Đố vui về ' + L.kinds[key].name)
      ui.el(view, 'small', 'Câu ' + (now.q + 1) + '/' + L.QUESTIONS + ' · Cả phố ' + L.points(s.landmarks, key) + '/' + s.landmarks.quizGoal + ' điểm')
      ui.el(view, 'p', now.text, 'quizAsk')
      const list = ui.el(view, 'div', undefined, 'quizPicks'), words = ui.el(view, 'p', '', 'quizWords'), r = ui.row(view)
      words.setAttribute('aria-live', 'polite')
      const picks = now.options.map((text, i) => ui.button(list, text, async () => {
        for (const b of picks) b.disabled = true
        const done = (await api('landmarkAnswer', { q: now.q, pick: i }))?.quiz
        if (!done) { for (const b of picks) b.disabled = false; return }
        picks[i].classList.add(done.right ? 'right' : 'wrong')
        words.textContent = (done.right ? '✓ Đúng rồi!' + (done.tem ? ' +' + ui.exactTem(done.tem) + '.' : '') : 'Chưa đúng. Tìm hiểu thêm rồi hôm sau thử lại nhé.') + (done.more ? ' ' + done.more : '')
        r.replaceChildren()
        if (done.next) ui.button(r, 'Câu tiếp', () => paint(done.next), 'kpMain').focus()
        ui.button(r, 'Đóng', () => view.close())
      }))
      ui.button(r, 'Để sau', () => view.close())
    }
    paint(reply.quiz.next)
    view.showModal()
  }
  // Things from the bag that the site takes instead of money.
  function goods(a, ui, left) {
    const have = Object.keys(L.goods).map((k) => [k, s.me.items.filter((o) => o.k === k && !o.worn && !townRules.isSouvenir(o)).length]).filter(([, n]) => n)
    ui.el(a, 'small', have.length ? 'Góp vật liệu trong túi' : 'Góp vật liệu: vỏ lon, hoa, hộp gỗ, hộp đồng, hộp bạc, bi ngọc nhặt được đều tính thành tem.')
    if (!have.length) return
    const r = ui.row(a)
    for (const [k, n] of have) {
      const most = Math.min(n, Math.ceil(left / L.goods[k])), name = townRules.goods[k][0]
      const b = ui.button(r, '', () => ui.askGame('Góp vật liệu', 'Góp ' + most + ' ' + name.toLowerCase() + ', tính ' + ui.exactTem(Math.min(left, most * L.goods[k])) + '?', () => ui.send('landmarkGoods', { k, n: most })), 'landmarkGood')
      b.append(itemIcon(k, 22, 0))
      ui.el(b, 'span', name + ' ×' + most)
    }
  }
  // One of the short building games, in a window of its own until the round is over.
  async function play(ui, game) {
    const reply = await api('landmarkPlay', { game }), round = s.me.buildRound
    if (!reply || !round) return
    const view = document.createElement('dialog'), G = townBuild.games[round.game]
    view.className = 'buildGame'
    view.setAttribute('aria-label', G.name)
    view.oncancel = (e) => e.preventDefault()
    ui.el(view, 'h3', G.name)
    const stage = ui.el(view, 'div', undefined, 'buildStage'), words = ui.el(view, 'p', G.tip)
    words.setAttribute('aria-live', 'polite')
    document.body.append(view)
    view.showModal()
    const close = (run) => { run.stop(); view.close(); view.remove(); if (ui.showing('landmarks')) ui.show('landmarks') }
    const run = buildUI.mount(stage, {
      key: round.game, seed: round.seed, start: round.start, now: real,
      send: async (log) => {
        let done
        // A dropped connection should not cost the turn, so the same moves are sent again.
        for (let n = 0; n < 3 && !done; n++) {
          if (n) await new Promise((next) => setTimeout(next, 900))
          done = await api('landmarkPlayed', { id: round.id, log })
        }
        words.textContent = done?.feedback || 'Không gửi được kết quả. Lượt này không được tính.'
        const r = ui.row(view)
        if (done && s.turns.landmark && L.site(s.landmarks) && L.site(s.landmarks).work < L.site(s.landmarks).need.work) ui.button(r, 'Chơi lượt nữa', () => { close(run); play(ui, round.game) }, 'kpMain')
        ui.button(r, 'Đóng', () => close(run)).focus()
      },
    })
  }
  // The gifts of a landmark. Those of the levels already built are open.
  function ladder(a, ui, key, level) {
    const list = ui.el(a, 'ol', undefined, 'landmarkGifts')
    L.kinds[key].opens.forEach((_, i) => ui.el(list, 'li', 'Cấp ' + (i + 1) + ': ' + L.say(key, i + 1), i < level ? 'open' : undefined))
  }
  function work(a, ui, now, name) {
    const t = real()
    ui.el(a, 'strong', L.level(s.landmarks, s.landmarks.spot) === now.level ? 'Đang trùng tu · Giải được câu đố thì mở buff đặc biệt' : (now.level > 1 ? 'Đang nâng lên cấp ' + now.level : 'Đang xây') + ' · Khi xong: ' + L.say(s.landmarks.spot, now.level))
    meter(a, ui, 'Tem: ' + ui.exactTem(now.given) + ' / ' + ui.exactTem(now.need.tem), now.given, now.need.tem)
    meter(a, ui, 'Công: ' + now.work + ' / ' + now.need.work, now.work, now.need.work)
    meter(a, ui, t >= now.until ? 'Đã đủ ngày thi công' : 'Còn ít nhất ' + wait(now.until - t), t - now.from, Math.max(1, now.until - now.from))
    const left = now.need.tem - now.given
    if (left > 0) {
      ui.el(a, 'small', 'Góp tem')
      const r = ui.row(a)
      for (const n of [...new Set([20, 100, 500, left])].filter((v) => v <= left)) {
        const give = () => ui.send('landmarkGive', { amount: n })
        ui.button(r, n === left ? 'Góp nốt ' + ui.exactTem(n) : 'Góp ' + n, () => (n >= 500 ? ui.askGame('Góp tem', 'Góp ' + ui.exactTem(n) + ' xây ' + name + '?', give) : give())).disabled = s.me.coins < n
      }
      if (chief()) {
        ui.el(a, 'small', 'Chi từ ngân sách · đang có ' + ui.exactTem(s.tax))
        const f = ui.row(a), most = Math.min(left, s.tax)
        for (const n of [...new Set([500, 2000, most])].filter((v) => v > 0 && v <= most))
          ui.button(f, n === most ? 'Chi tối đa ' + ui.exactTem(n) : 'Chi ' + ui.exactTem(n), () => ui.askGame('Chi ngân sách', 'Chi ' + ui.exactTem(n) + ' từ ngân sách để xây ' + name + '? Khoản này không lấy lại được.', () => ui.send('landmarkFund', { amount: n })))
      }
      goods(a, ui, left)
    } else ui.el(a, 'small', '✓ Đã đủ tem.')
    if (now.work < now.need.work) {
      const n = s.turns.landmark, r = ui.row(a)
      for (const [game, { name: title }] of Object.entries(townBuild.games)) ui.button(r, title + ' · 30 giây', () => play(ui, game), 'kpMain').disabled = !n
      ui.el(a, 'small', n ? 'Chơi khéo được tới 3 công mỗi lượt.' : 'Hôm nay bạn đã góp công đủ lượt. Mai quay lại nhé.')
    }
    if (!s.me.build) {
      if (now.work < now.need.work) {
        const n = s.turns.landmark
        ui.button(ui.row(a), 'Làm ca dài · ' + wait(L.shift(s.cfg, s.me.stats[1])), () => ui.send('landmarkWork')).disabled = !n
        if (n) ui.el(a, 'small', 'Ca dài được 1 công, không cần canh máy. Mỗi công được ' + ui.exactTem(s.cfg.landmarkWage) + '. Hôm nay còn ' + n + ' lượt góp công, tính chung cả trò và ca.')
      } else ui.el(a, 'small', '✓ Đã đủ công.')
    }
    const mine = now.by[s.me.id]
    if (mine) ui.el(a, 'small', 'Bạn đã góp ' + ui.exactTem(mine[0]) + ' và ' + mine[1] + ' công.')
    const got = now.paid?.[s.me.id] || 0, next = L.thanks[got], reach = (at) => at * 2 * now.need.work
    if (next) ui.el(a, 'small', '🎁 Quà góp công kế tiếp: ' + townRules.goods[next[1]][0].toLowerCase() + ', khi góp đủ ' + Math.ceil(reach(next[0])) + ' công hoặc ' + ui.exactTem(Math.ceil(next[0] * 2 * now.need.tem)) + '. Góp cả hai thì cộng dồn.')
    const top = L.honours(now).slice(0, 5).map((id) => s.roster.find((v) => v.id === id)?.name).filter(Boolean)
    if (top.length) ui.el(a, 'small', '🏅 Góp nhiều nhất: ' + top.join(', '))
  }
  // A shift belongs to the one who started it, even when the landmark has changed since.
  function shift(a, ui) {
    const job = s.me.build
    if (!job) return
    const go = ui.button(ui.row(a), '', () => ui.send('landmarkWork'), 'kpMain')
    const tick = () => { const rest = job.end - real(); go.disabled = rest > 0; const sec = Math.ceil(rest / 1000); go.textContent = rest > 0 ? 'Đang làm · còn ' + Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0') : 'Xong ca · nhận công'; if (!go.isConnected && clock) { clearInterval(clock); clock = null } }
    clearInterval(clock)
    tick()
    clock = setInterval(tick, 500)
    ui.el(a, 'small', 'Bạn cứ đi chơi, hết giờ quay lại nhận công.')
  }
  const stars = (parent, ui, level) => {
    const node = ui.el(parent, 'span', '★'.repeat(level), 'landmarkStars')
    ui.el(node, 'i', '★'.repeat(L.MOST - level))
    node.setAttribute('aria-label', level + ' trên ' + L.MOST + ' sao')
  }
  const part = (now) => Math.floor(L.given(now) * 100) + '%'
  // Where a landmark is on its way: on the plot, waiting, half built or only a plan.
  function state(key) {
    const all = s.landmarks, level = L.level(all, key), now = all?.sites?.[key], here = all?.spot === key
    return { level, now, here, text: here ? (now ? (level ? 'Đang nâng cấp ' : 'Đang xây ') + part(now) : 'Đang ở giữa phố') : level ? 'Đã mở khoá' : now ? 'Đang dở ' + part(now) : 'Chưa xây' }
  }
  const price = (ui, key) => cost(ui, state(key).now?.need || L.needs(key, Math.min(L.MOST, L.level(s.landmarks, key) + 1), s.cfg))
  function pick(parent, ui, key) {
    const { level, here } = state(key), { name } = L.kinds[key], spot = s.landmarks?.spot
    if (here || !chief() || !left() || held()) return
    ui.button(parent, level ? 'Chọn' : 'Xây dựng', () => ui.askGame('Chọn ' + name, 'Nhiệm kỳ này bạn còn ' + left() + ' lượt chọn.\n' + (spot ? leaving(spot) : '') + 'Chọn ' + name + '?', () => ui.send('landmarkPick', { key })), 'kpMain')
  }
  // The site that has to be finished before the chief may pick another landmark.
  const held = () => L.held(s.landmarks, real(), s.cfg)
  // What the town gives up for now when the landmark on the plot makes room for another.
  function leaving(spot) {
    const { name } = L.kinds[spot], { now, level } = state(spot), built = s.landmarks.built?.[spot], points = L.points(s.landmarks, spot)
    const buffs = [...L.kinds[spot].opens.slice(0, level).map((_, i) => L.say(spot, i + 1)), ...(built?.secret ? [L.special(spot)] : [])]
    const kept = [...(now ? ['công trình đang dở ' + part(now)] : []), ...(!built?.secret && points ? [points + ' điểm đố vui'] : [])]
    return name + ' sẽ nhường chỗ.\n' + (buffs.length ? 'Cả phố tạm mất: ' + buffs.join(', ') + '.\n' : '') + (kept.length ? 'Được cất lại chờ lần chọn sau: ' + kept.join(', ') + '.\n' : '')
  }
  // The large side: the picture, the story of the place, what it gives, and the work on it.
  function detail(a, ui, key) {
    const { name, about } = L.kinds[key], { level, now, here, text } = state(key)
    a.replaceChildren()
    picture(a, ui, key, here ? L.scene(s.landmarks).stage : 3, true)
    ui.el(a, 'h3', name)
    const head = ui.el(a, 'div', undefined, 'landmarkHead')
    stars(head, ui, level)
    ui.el(head, 'small', text, here ? 'here' : undefined)
    ui.el(a, 'p', about, 'landmarkAbout')
    ui.el(a, 'p', L.stories[key])
    if (here && now) work(a, ui, now, name)
    if (here) shift(a, ui)
    pick(ui.row(a), ui, key)
    if (here && !now && level === L.MOST && chief() && !s.landmarks.built[key].secret) ui.button(ui.row(a), 'Trùng tu', () => ui.askGame('Trùng tu ' + name, 'Cả phố góp ' + cost(ui, L.needs(key, 1, s.cfg)) + ' để thử giải nhiệm vụ ẩn. Các buff đang có vẫn giữ.', () => ui.send('landmarkUpgrade', { level })), 'kpMain')
    if (here && !now && level < L.MOST && chief()) ui.button(ui.row(a), 'Nâng cấp', () => ui.askGame('Nâng cấp ' + name, 'Huy động cả phố góp tem và góp công để lên cấp ' + (level + 1) + '? Buff đang có vẫn giữ trong lúc nâng cấp.', () => ui.send('landmarkUpgrade', { level: level + 1 })), 'kpMain')
    ui.el(a, 'h4', 'Buff cho cả phố')
    ladder(a, ui, key, level)
    secret(a, ui, key)
    if (!(here && now) && level < L.MOST) ui.el(a, 'small', (level ? 'Lên cấp ' + (level + 1) + ': ' : 'Xây mới: ') + price(ui, key))
    if (now && !here) ui.el(a, 'small', 'Đang dở: ' + ui.exactTem(now.given) + ' và ' + now.work + ' công. Chọn lại thì làm tiếp.')
    const done = s.landmarks?.built?.[key]
    if (done) ui.el(a, 'small', 'Khánh thành ' + new Date(done.at).toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }) + (done.chief ? ' · Khu phố trưởng ' + done.chief : ''))
    if (done?.names.length) ui.el(a, 'small', '🏅 ' + done.names.join(', '))
  }
  // What the pointer tells without a click.
  const hint = (ui, key) => {
    const { level, text } = state(key)
    return [L.kinds[key].name + ' · ' + text, ...L.kinds[key].opens.map((_, i) => (i < level ? '★ ' : '☆ ') + L.say(key, i + 1)), s.landmarks?.built?.[key]?.secret ? '✨ ' + L.special(key) : '🔒 Buff đặc biệt: “' + L.secrets[key][0] + '”', ...(level < L.MOST ? [(level ? 'Lên cấp ' + (level + 1) + ': ' : 'Xây mới: ') + price(ui, key)] : [])].join('\n')
  }
  let chosen
  // Where the page and its two columns were scrolled to: all is painted again after every shift or gift.
  const at = [0, 0, 0]
  function page(p, ui) {
    const spot = s.landmarks?.spot, root = ui.el(p, 'div', undefined, 'landmarkPage'), list = ui.el(root, 'div', undefined, 'landmarkList'), side = ui.el(root, 'section', undefined, 'kpCard landmarkDetail')
    if (!L.known(chosen)) chosen = spot || 'lamvien'
    const keys = Object.keys(L.kinds), built = keys.filter((key) => L.level(s.landmarks, key)).length, tally = ui.el(list, 'div', undefined, 'landmarkTally')
    ui.el(tally, 'b', 'Đã xây ' + built + '/' + keys.length + ' landmark')
    const bar = ui.el(tally, 'progress')
    bar.max = keys.length; bar.value = built
    bar.setAttribute('aria-label', 'Số landmark đã xây')
    ui.line(list, 'Mỗi lúc chỉ đặt một landmark giữa phố. ' + (chief() ? (left() ? (held() ? L.kinds[spot].name + ' đã góp được ' + part(held()) + ', xây xong rồi mới đổi được. ' : '') + 'Bạn còn ' + left() + ' lượt chọn trong nhiệm kỳ này.' : 'Bạn đã hết lượt chọn của nhiệm kỳ này.') : 'Khu phố trưởng được chọn ' + s.cfg.landmarkPicks + ' lần mỗi nhiệm kỳ.'))
    if (!spot && s.me.build) shift(ui.card(list, 'Ca xây landmark'), ui)
    const grid = ui.el(list, 'div', undefined, 'landmarkGrid'), rank = (key) => { const v = state(key); return v.here ? 0 : v.level ? 1 : v.now ? 2 : 3 }
    for (const key of keys.sort((a, b) => rank(a) - rank(b))) {
      const { level, here, text } = state(key), tile = ui.el(grid, 'div', undefined, 'landmarkTile' + (here ? ' here' : level ? '' : ' plan')), face = ui.el(tile, 'button', undefined, 'landmarkFace')
      face.type = 'button'
      face.dataset.tip = hint(ui, key)
      face.setAttribute('aria-pressed', key === chosen)
      if (here) ui.el(face, 'span', '✓ Đang chọn', 'landmarkMark')
      picture(face, ui, key, 3)
      ui.el(face, 'strong', L.kinds[key].name)
      stars(face, ui, level)
      face.onclick = () => {
        chosen = key
        for (const b of grid.querySelectorAll('.landmarkFace')) b.setAttribute('aria-pressed', b === face)
        detail(side, ui, key)
        side.scrollTop = 0
        // On a narrow window the large side lies above the list.
        if (side.offsetTop < list.offsetTop) side.scrollIntoView({ block: 'start' })
      }
      if (here || !chief() || !left() || held()) ui.el(tile, 'small', text)
      else pick(tile, ui, key)
    }
    detail(side, ui, chosen)
    for (const [i, part] of [root, list, side].entries()) {
      const top = at[i]
      requestAnimationFrame(() => { part.scrollTop = top })
      part.onscroll = () => { at[i] = part.scrollTop }
    }
  }
  // The cards under the arrow on the map: the plot, and the statue beside it.
  function facts(mark) {
    if (mark === 'statue') {
      const v = s.roster.find((u) => u.id === s.chief)
      return { title: v ? 'Tượng đài ' + v.name : 'Bệ tượng khu phố trưởng', sub: v ? 'Khu phố trưởng đương nhiệm' : 'Chờ bầu khu phố trưởng', rows: [] }
    }
    const state = s.landmarks, key = state?.spot
    if (!key) return { title: 'Đất xây landmark', sub: 'Chờ khu phố trưởng chọn', rows: [] }
    const level = L.level(state, key), now = L.site(state)
    return {
      title: L.kinds[key].name,
      sub: now ? (level ? 'Đang nâng lên cấp ' + now.level : 'Đang xây') : 'Cấp ' + level + ' · ' + L.say(key, level),
      rows: now ? [['Tem', Math.floor(now.given * 100 / now.need.tem) + '%'], ['Công', now.work + '/' + now.need.work]] : [],
    }
  }
  // The GM puts any landmark in the middle with any number of stars, at once.
  function gm(p, ui) {
    const state = s.landmarks, key = state?.spot, level = L.level(state, key)
    const a = ui.card(p, 'Landmark ngay bây giờ', 'Chọn là đổi ngay, không cần xây và không tính vào lượt chọn của khu phố trưởng. Đổi số sao sẽ bỏ công trình nâng cấp đang dở của landmark đó.')
    a.classList.add('whole')
    const r = ui.row(a), which = ui.select(r, 'Landmark', [['', 'Để trống'], ...Object.keys(L.kinds).map((k) => [k, L.kinds[k].name])])
    which.value = key || ''
    which.onchange = () => ui.send('gmLandmark', which.value ? { key: which.value, level: L.level(state, which.value) || 1 } : { key: '' })
    if (!key) return
    const stars = ui.select(r, 'Số sao', [...(level ? [] : [[0, 'Đang xây']]), ...Array.from({ length: L.MOST }, (_, i) => [i + 1, '★'.repeat(i + 1)])])
    stars.value = level
    stars.onchange = () => +stars.value && ui.send('gmLandmark', { key, level: +stars.value })
  }
  return { gm, pages: { landmarks: page }, facts }
})()
