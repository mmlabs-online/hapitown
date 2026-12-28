// The three stalls of the fair: rings, the memory game and the squirrel's quiz. Rules live in rules.js and live.js.
// Pictures are 480 pixels wide. The kit comes from ui.js, like the one for places.js.
const townFair = (() => {
  const real = () => Date.now() + (typeof offset === 'undefined' ? 0 : offset)
  const art = Object.fromEntries(
    ['ring-back', 'ring-bits', 'ring-hoop', 'memo-back', 'memo-tiles', 'memo-gifts', 'trivia-back', 'trivia-soc'].map((k) => [k, scenery('assets/retro/' + k + '.png')]),
  )
  const still = () => typeof motionPreference !== 'undefined' && motionPreference?.matches
  function tile(g, key, w, h, i, x, y, k = 1) {
    const sheet = art[key]
    if (!sheet?.naturalWidth) return
    const cols = Math.floor(sheet.naturalWidth / w)
    g.drawImage(sheet, (i % cols) * w, Math.floor(i / cols) * h, w, h, Math.round(x), Math.round(y), w * k, h * k)
  }
  function back(g, key, h, x = 0) {
    g.fillStyle = '#e3b277'
    g.fillRect(0, 0, 480, h)
    if (art[key]?.naturalWidth) g.drawImage(art[key], x, 0, 480, h, 0, 0, 480, h)
  }
  function words(g, text, x, y, size = 15, color = '#fff4e6') {
    g.font = '800 ' + size + 'px system-ui'
    g.textAlign = 'center'
    g.lineJoin = 'round'
    g.lineWidth = 4
    g.strokeStyle = '#3b2418'
    g.fillStyle = color
    g.strokeText(text, x, y)
    g.fillText(text, x, y)
  }
  function picture(parent, ui, h) {
    const canvas = ui.el(parent, 'canvas', undefined, 'fairScreen')
    canvas.width = 480
    canvas.height = h
    return canvas
  }
  function moving(canvas, draw) {
    const g = canvas.getContext('2d')
    const frame = () => {
      if (!canvas.isConnected) return
      g.imageSmoothingEnabled = false
      draw(g)
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  }
  // Runs until the page closes, then says goodbye once.
  function ticking(node, run, every = 200, closed) {
    run()
    const timer = setInterval(() => {
      if (node.isConnected) return run()
      clearInterval(timer)
      closed?.()
    }, every)
  }
  // Turns left, my best and the best of the whole town today.
  function scores(p, ui) {
    const box = ui.el(p, 'div', undefined, 'fairChips')
    return (game, unit, ...texts) => {
      const top = s.fairDay?.[game], mine = s.fairMine?.[game]
      const list = [...texts, mine ? 'Hôm nay của bạn: ' + mine + ' ' + unit : '', top ? '★ Dẫn đầu: ' + ui.name(top.id) + ' · ' + top.n + ' ' + unit : 'Hôm nay chưa có ai dẫn đầu'].filter(Boolean)
      const state = list.join('|')
      if (box.dataset.state === state) return
      box.dataset.state = state
      box.replaceChildren()
      for (const text of list) ui.el(box, 'span', text)
    }
  }

  // --- Rings. One tap stops the ring from side to side, the next one throws it.
  function rings(p, ui) {
    const F = townRules.fair
    const press = ui.el(p, 'button', undefined, 'fairPress')
    press.type = 'button'
    press.setAttribute('aria-label', 'Ném vòng')
    const canvas = picture(press, ui, 300)
    const status = ui.el(p, 'p', '', 'fairStatus')
    status.setAttribute('role', 'status')
    const chips = scores(p, ui)
    const spring = townSky.seasonOf(townSky.parts(gameNow()).month) === 'spring'
    let at = 0, shot = null, sending = false, duckX = townRules.duckAt(real())
    const usual = 'Chạm lần một để chọn hướng, chạm lần hai để ném.'
    status.textContent = usual
    press.onclick = async () => {
      const now = real()
      if (sending || (shot && now - shot.to < F.delay) || now < (s.me.nextRing || 0)) return
      if (!at) {
        at = now
        shot = null
        status.textContent = 'Vòng tới đúng chỗ thì chạm để ném!'
        return
      }
      if (now - at < 120) return
      const from = at
      at = 0
      sending = true
      // The ring flies at once. Where it falls is settled by the server.
      shot = { at: from, to: now, ...townRules.ringHit(from, now, s.me.stats[4]) }
      status.textContent = 'Vòng đang bay…'
      const v = await api('rings', { at: from, to: now })
      sending = false
      if (!canvas.isConnected) return
      if (!v) {
        shot = null
        status.textContent = $('note')?.textContent || 'Chưa ném được. Thử lại nhé!'
        return
      }
      Object.assign(shot, { x: v.me.ringShot.x, y: v.me.ringShot.y, peg: v.me.ringShot.peg, words: v.feedback })
      ui.note('')
    }
    ticking(canvas, () => {
      const bonus = s.contests?.rings
      chips('rings', 'điểm', s.turns.rings ? 'Còn ' + s.turns.rings + ' lượt có thưởng' : 'Hết lượt có thưởng, vẫn ném chơi được', bonus ? 'Vịt vàng: thêm ' + ui.exactTem(bonus.amount) + ', còn ' + bonus.left + ' giải' : '')
    })
    const LANDING = 620
    moving(canvas, (g) => {
      const now = real()
      back(g, 'ring-back', 300, spring ? 480 : 0)
      if (shot && now - shot.to > 2600) {
        if (shot.words) status.textContent = shot.words
        else if (!sending) status.textContent = usual
        shot = null
      }
      const age = shot ? now - shot.to : 9999
      const flying = age < LANDING, landed = shot && !flying
      if (landed && shot.words) {
        status.textContent = shot.words
        shot.words = ''
      }
      // The duck holds its breath while the ring is in the air, then catches up.
      const goal = shot && age < F.delay ? townRules.duckAt(shot.to) : townRules.duckAt(now)
      duckX = Math.abs(goal - duckX) < 1.5 ? goal : duckX + (goal - duckX) * 0.25
      const over = shot && shot.peg >= 0 ? F.prizes[shot.peg] : null
      const multiplier = s.turns.rings ? (s.me.items.some((o) => o.k === 'dragonPack' && o.worn) ? s.cfg.relicGames : 1) : 0
      const aiming = !shot && now >= (s.me.nextRing || 0)
      const x = at ? townRules.ringAim(at) : townRules.ringAim(now)
      if (aiming) {
        g.fillStyle = '#fff3b0'
        for (let y = 256; y > 128; y -= 10) g.fillRect(Math.round(x) - 1, y, 3, 4)
      }
      const drawHoop = (part, cx, cy, k = 1) => tile(g, 'ring-hoop', 48, 32, part, cx - 24 * k, cy - 16 * k, k)
      if (at) {
        const y = townRules.ringReach(now, at)
        drawHoop(3, x, y)
        g.globalAlpha = 0.65
        drawHoop(0, x, y)
        g.globalAlpha = 1
      }
      const drop = landed ? Math.min(1, (age - LANDING) / 130) : 0
      F.prizes.forEach((prize, i) => {
        const px = prize.x ?? duckX, hooped = landed && over === prize
        const cell = prize.k === 'duck' ? (hooped ? 5 : 4) : prize.k === 'tall' ? (i === 1 ? 2 : 3) : i === 4 ? 1 : 0
        const ringY = prize.y - 34 + 32 * drop
        const bob = prize.k === 'duck' && !still() ? Math.round(Math.sin(now / 260)) : 0
        if (hooped) drawHoop(1, px, ringY)
        tile(g, 'ring-bits', 48, 64, cell, px - 24, prize.y - 60 + bob)
        if (hooped) drawHoop(2, px, ringY)
        if (multiplier) words(g, '+' + prize.worth * multiplier, px, prize.y + 17, 13, prize.k === 'duck' ? '#ffe36b' : '#fff4e6')
      })
      if (flying) {
        const k = age / LANDING
        const endX = over ? over.x ?? duckX : shot.x, endY = over ? over.y - 34 : shot.y
        const cx = 240 + (endX - 240) * k, cy = 290 + (endY - 290) * k - Math.sin(k * Math.PI) * 60
        drawHoop(3, 240 + (endX - 240) * k, 280 + ((over ? over.y : shot.y) - 280) * k)
        drawHoop(0, cx, cy, 1.4 - 0.4 * k)
      } else if (landed) {
        if (!over) {
          drawHoop(3, shot.x, shot.y + 2)
          drawHoop(0, shot.x, shot.y)
          if (age < LANDING + 300) tile(g, 'ring-bits', 48, 64, 7, shot.x - 24, shot.y - 46)
        } else {
          if (age < LANDING + 700) tile(g, 'ring-bits', 48, 64, 6, (over.x ?? duckX) - 24, over.y - 84 - (age - LANDING) / 50)
          words(g, over.k === 'duck' ? 'VỊT VÀNG!' : 'TRÚNG RỒI!', 240, 92, 24, '#ffe36b')
        }
      }
      if (!shot) {
        const y = 278
        drawHoop(0, at ? x : townRules.ringAim(now), y)
      }
    })
  }

  // --- Remembering what goes into a wedding gift. The list grows by one ingredient a round.
  const gifts = [
    ['betel', 'Têm trầu cau', ['Lá trầu', 'Quả cau', 'Bình vôi', 'Dây đỏ', 'Vỏ chay', 'Khăn đỏ']],
    ['pastry', 'Gói bánh phu thê', ['Gạo nếp', 'Đậu xanh', 'Dừa', 'Lá dứa', 'Hộp lá', 'Mè đen']],
    ['tea', 'Ướp trà sen', ['Bông sen', 'Trà khô', 'Hộp thiếc', 'Ấm nước', 'Gạo sen', 'Giấy gói']],
    ['candles', 'Đúc nến song hỷ', ['Sáp đỏ', 'Bấc nến', 'Khuôn', 'Nhũ vàng', 'Đế đồng', 'Que diêm']],
  ]
  function sprite(parent, ui, key, w, h, i, size) {
    const node = ui.el(parent, 'canvas', undefined, 'fairIcon')
    node.width = w
    node.height = h
    node.style.width = size + 'px'
    const draw = () => {
      const g = node.getContext('2d')
      g.imageSmoothingEnabled = false
      tile(g, key, w, h, i, 0, 0)
    }
    if (art[key]?.naturalWidth) draw()
    else art[key]?.addEventListener?.('load', draw, { once: true })
    return node
  }
  function challenge(p, ui) {
    const F = townRules.fair
    const canvas = picture(p, ui, 180)
    const status = ui.el(p, 'p', '', 'fairStatus')
    status.setAttribute('role', 'status')
    const desk = ui.el(p, 'div')
    const chips = scores(p, ui)
    let row = 0, game = null
    const start = 'Nguyên liệu hiện lần lượt, bạn chạm lại đúng thứ tự. Nhớ đủ ' + F.memoGift + ' món là có lễ vật.'
    function menu(text) {
      game = null
      status.textContent = text || start
      desk.className = 'fairGifts'
      desk.replaceChildren()
      gifts.forEach(([key, label], i) => {
        const b = ui.button(desk, '', () => begin(i), 'fairGift')
        sprite(b, ui, 'memo-gifts', 96, 96, i, 64)
        ui.el(b, 'strong', label)
        ui.el(b, 'small', '')
        b.dataset.key = key
      })
      wait()
    }
    // The next go opens a few seconds after the last one began.
    function wait() {
      if (game) return
      const left = Math.ceil(((s.me.challengeNext || 0) - real()) / 1000)
      for (const b of desk.children) {
        b.disabled = left > 0
        const small = b.querySelector('small')
        if (small) small.textContent = left > 0 ? 'Chờ ' + left + ' giây' : '+' + townRules.stats[F.memoStat[b.dataset.key]]
      }
    }
    async function begin(i) {
      for (const b of desk.children) b.disabled = true
      const v = await api('challenge', { key: gifts[i][0] })
      if (!canvas.isConnected) return
      if (!v?.challenge) return menu()
      ui.note('')
      row = i
      game = { task: v.challenge, size: F.memoFrom, done: 0, typed: 0, from: 0, show: 0 }
      desk.className = 'fairTiles'
      desk.replaceChildren()
      gifts[i][2].forEach((label, n) => {
        const b = ui.button(desk, '', () => tap(n + 1), 'fairTile')
        sprite(b, ui, 'memo-tiles', 48, 48, i * 6 + n, 48)
        ui.el(b, 'span', label)
      })
      const stop = ui.button(desk, 'Dừng và nhận lễ vật', () => finish(), 'kpMain fairStop')
      stop.hidden = true
      play()
    }
    function play() {
      game.show = real() + 500
      game.typed = 0
      game.wrong = 0
      lock(true)
      status.textContent = 'Nhìn kỹ ' + game.size + ' món…'
    }
    function lock(on) {
      for (const b of desk.querySelectorAll('.fairTile')) b.disabled = on
    }
    function tap(n) {
      if (!game || game.show || game.ending) return
      const right = game.task.seq[game.typed]
      game.flash = { n, at: real(), ok: n === right }
      if (n !== right) {
        game.wrong = right
        status.textContent = 'Nhầm rồi, món đúng là ' + gifts[row][2][right - 1].toLowerCase() + '.'
        return finish(1500)
      }
      if (++game.typed < game.size) {
        status.textContent = 'Đúng rồi, còn ' + (game.size - game.typed) + ' món.'
        return
      }
      game.done = game.size
      if (game.size >= F.memoMost) return finish(600)
      game.size++
      desk.querySelector('.fairStop').hidden = game.done < F.memoGift
      const mine = game
      lock(true)
      status.textContent = game.done === F.memoGift ? 'Đủ ' + F.memoGift + ' món, có lễ vật rồi! Nhớ tiếp để lập kỷ lục.' : 'Đúng hết! Thêm một món nữa.'
      setTimeout(() => game === mine && !mine.ending && canvas.isConnected && play(), 900)
    }
    async function finish(pause = 0) {
      const mine = game
      if (!mine || mine.ending) return
      mine.ending = true
      lock(true)
      desk.querySelector('.fairStop').hidden = true
      const reply = api('attempt', { seq: mine.task.seq.slice(0, mine.done) })
      if (pause) await new Promise((done) => setTimeout(done, pause))
      const v = await reply
      if (!canvas.isConnected) return
      ui.note('')
      menu(v?.feedback || 'Chưa ghi được lượt này. Thử lại nhé!')
    }
    ticking(canvas, () => {
      wait()
      if (game && !game.ending && real() > game.task.end - 4000) finish()
      chips('fair', 'món', s.turns.fair ? 'Còn ' + s.turns.fair + ' lượt có lễ vật' : 'Đã nhận đủ lễ vật hôm nay', s.contests?.attempt ? 'Giải thưởng thêm ' + ui.exactTem(s.contests.attempt.amount) : '')
    }, 200, () => {
      // Closing the window in the middle does not lose a gift already earned.
      if (game && !game.ending && game.done >= F.memoGift) api('attempt', { seq: game.task.seq.slice(0, game.done) })
    })
    moving(canvas, (g) => {
      const now = real()
      back(g, 'memo-back', 180)
      if (!game) {
        const i = still() ? 0 : Math.floor(now / 1800) % 4
        return tile(g, 'memo-gifts', 96, 96, i, 192, 66)
      }
      const step = Math.max(F.memoStep, 760 - game.size * 20)
      if (game.show) {
        const t = now - game.show, n = Math.floor(t / step)
        if (n >= game.size) {
          game.show = 0
          lock(false)
          status.textContent = 'Tới lượt bạn!'
        } else if (t >= 0 && t % step < step - 110) tile(g, 'memo-tiles', 48, 48, row * 6 + game.task.seq[n] - 1, 192, 60 - (still() ? 0 : Math.round(Math.sin(((t % step) / step) * Math.PI) * 5)), 2)
      } else {
        const list = game.task.seq.slice(0, game.typed || (game.done >= game.size - 1 && !game.wrong ? 0 : game.typed))
        const wide = Math.min(48, 340 / Math.max(1, list.length))
        list.forEach((n, i) => tile(g, 'memo-tiles', 48, 48, row * 6 + n - 1, 240 - (list.length * wide) / 2 + i * wide + (wide - 48) / 2, 92))
        if (game.wrong) tile(g, 'memo-tiles', 48, 48, row * 6 + game.wrong - 1, 192, 30, 2)
      }
      const size = game.show || !game.typed ? game.size : Math.max(game.size, game.typed)
      for (let i = 0; i < size; i++) {
        const x = 240 - size * 9 + i * 18
        g.fillStyle = '#3b2418'
        g.fillRect(x, 158, 14, 14)
        g.fillStyle = i < game.typed ? '#7ed36b' : i < F.memoGift ? '#fff0cf' : '#ffd75e'
        g.fillRect(x + 2, 160, 10, 10)
      }
    })
    menu()
  }

  // --- The squirrel's quiz, the same questions for everybody that day, and riddles sent by neighbours.
  function quiz(p, ui) {
    if (s.cfg.triviaTurns) trivia(p, ui)
    const hint = (parent, text, max, area) => {
      const field = ui.el(parent, area ? 'textarea' : 'input')
      field.placeholder = text
      field.setAttribute('aria-label', text)
      field.maxLength = max
      return field
    }
    const open = s.quizzes.filter((q) => !q.mine && !q.done)
    const a = ui.el(p, 'details', undefined, 'kpCard')
    // Folded while the squirrel still has questions, so the window leaves the square in sight.
    a.open = !s.turns.trivia
    ui.el(a, 'summary', 'Câu đố của hàng xóm' + (open.length ? ' · ' + open.length + ' câu chưa giải' : ''))
    ui.line(a, 'Giải đúng một câu được ' + ui.exactTem(s.cfg.quiz) + ' trở lên.')
    if (!open.length) ui.line(a, 'Bạn đã giải hết. Gửi một câu để đố cả phố nhé!')
    for (const q of open) {
      const row = ui.el(a, 'form', undefined, 'fairRiddle')
      ui.el(row, 'strong', q.question)
      ui.el(row, 'small', q.author + ' đố · ' + (q.count ? q.count + ' người giải được' : 'chưa ai giải được') + (q.hint ? ' · Gợi ý: ' + q.hint : ''))
      const answer = hint(row, 'Đáp án của bạn', 100)
      const b = ui.button(row, 'Trả lời', () => {})
      b.type = 'submit'
      row.onsubmit = (e) => {
        e.preventDefault()
        if (answer.value.trim()) ui.send('solve', { id: q.id, answer: answer.value })
      }
    }
    const closed = s.quizzes.filter((q) => q.mine || q.done).slice(0, 10)
    if (closed.length) {
      const more = ui.el(p, 'details', undefined, 'kpCard')
      ui.el(more, 'summary', 'Câu đã giải và câu của bạn')
      for (const q of closed) ui.line(more, (q.mine ? 'Của bạn · ' : '✓ ') + q.question + ' · ' + q.count + ' người giải được')
    }
    const make = ui.el(p, 'details', undefined, 'kpCard')
    ui.el(make, 'summary', 'Gửi câu đố cho cả phố')
    const form = ui.el(make, 'div', undefined, 'fairRiddle')
    const question = hint(form, 'Câu hỏi', 220, true), solution = hint(form, 'Đáp án, viết ngắn thôi', 100), clue = hint(form, 'Gợi ý, hiện sau 30 giây (không bắt buộc)', 180)
    ui.button(form, 'Đố cả phố', () => {
      if (!question.value.trim() || !solution.value.trim()) return ui.note('Cần có câu hỏi và đáp án.')
      ui.send('quiz', { question: question.value, answer: solution.value, hint: clue.value })
    }, 'kpMain')
  }
  function trivia(p, ui) {
    const stage = ui.el(p, 'div', undefined, 'fairStage')
    const canvas = picture(stage, ui, 200)
    const board = ui.el(stage, 'p', '', 'fairBoard')
    board.setAttribute('role', 'status')
    const bar = ui.el(p, 'progress', undefined, 'fairTime')
    bar.setAttribute('aria-label', 'Thời gian còn lại')
    const answers = ui.el(p, 'div', undefined, 'fairAnswers')
    const status = ui.el(p, 'p', '', 'fairStatus')
    const next = ui.button(p, '', async () => {
      next.disabled = true
      await api('trivia')
      next.disabled = false
      ui.note('')
      draw()
    }, 'kpMain fairNext')
    const chips = scores(p, ui)
    const keeper = townRules.npcName(s.npc, 'quiz')
    let busy = false, said = '', fresh = 0
    async function pick(n) {
      if (busy) return
      busy = true
      for (const b of answers.children) b.disabled = true
      const v = await api('triviaPick', { pick: n })
      busy = false
      if (!canvas.isConnected) return
      if (v) {
        said = v.feedback
        fresh = real()
        ui.note('')
      }
      draw()
    }
    function draw() {
      if (!canvas.isConnected) return
      const v = s.trivia, left = s.turns.trivia, show = v.now || (fresh ? v.last : null)
      answers.replaceChildren()
      if (show) {
        board.textContent = show.question
        show.answers.forEach((text, i) => {
          const b = ui.button(answers, text, () => pick(i))
          if (v.now) return
          b.disabled = true
          if (i === show.right) b.className = 'right'
          else if (i === show.pick) b.className = 'wrong'
        })
      } else board.textContent = left ? 'Mỗi ngày ' + keeper + ' có ' + s.cfg.triviaTurns + ' câu, cả phố chung một đề. Mỗi câu 20 giây.' : 'Hôm nay bạn đúng ' + v.right + '/' + v.n + ' câu. Mai ghé ' + keeper + ' nhé!'
      status.textContent = v.now ? '' : fresh ? said + (v.last?.more ? ' ' + v.last.more : '') : ''
      next.hidden = !!v.now || !left
      next.textContent = v.n ? 'Câu tiếp theo' : 'Bắt đầu'
      bar.hidden = !v.now
    }
    draw()
    ticking(canvas, () => {
      const v = s.trivia
      chips('trivia', 'câu đúng', s.turns.trivia ? 'Còn ' + s.turns.trivia + ' câu, mỗi câu đúng ' + ui.exactTem(s.cfg.triviaTem) : 'Đã trả lời hết hôm nay')
      if (!v.now) return
      const left = v.now.end - real()
      bar.max = 20
      bar.value = Math.max(0, left / 1000)
      bar.classList.toggle('hurry', left < 6000)
      if (left <= 0) pick(null)
    }, 100)
    moving(canvas, (g) => {
      back(g, 'trivia-back', 200)
      const v = s.trivia, won = fresh && v.last && v.last.pick === v.last.right
      const pose = v.now ? 1 : fresh ? (won ? 2 : 3) : 0
      const hop = pose === 2 && !still() ? Math.abs(Math.sin(real() / 160)) * 6 : 0
      tile(g, 'trivia-soc', 96, 96, pose, 10, 176 - 92 - hop)
    })
  }
  return { pages: { rings, challenge, quiz } }
})()
if (typeof module !== 'undefined') module.exports = townFair
