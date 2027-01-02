// Pixel construction site, drawn directly at the replay's logical resolution.
const buildUI = (() => {
  const ink = '#432d40', cream = '#fff5d6', gold = '#ffca39'
  const names = ['', 'Xi măng', 'Cát', 'Nước']
  const buttons = [58, 160, 262]
  function draw(g, wall, v, ms, still) {
    const p = (x, y, w, h, color) => {
      g.fillStyle = color
      g.fillRect(Math.round(x), Math.round(y), w, h)
    }
    const box = (x, y, w, h, color) => {
      p(x, y, w, h, ink)
      p(x + 2, y + 2, w - 4, h - 4, color)
      p(x + 2, y + 2, w - 4, 2, '#ffffff66')
      p(x + 2, y + h - 5, w - 4, 3, '#50234033')
    }
    const text = (s, x, y, size = 11, color = cream) => {
      g.font = '800 ' + size + 'px system-ui, sans-serif'
      g.textAlign = 'center'
      g.strokeStyle = ink
      g.lineJoin = 'round'
      g.lineWidth = 3
      g.strokeText(s, x, y)
      g.fillStyle = color
      g.fillText(s, x, y)
    }
    const bag = (x, y) => {
      box(x - 9, y - 20, 18, 20, '#e7d6b5')
      p(x - 10, y - 20, 20, 2, ink)
      p(x - 7, y - 14, 14, 7, '#bc5541')
      p(x - 3, y - 12, 6, 3, cream)
    }
    const worker = (x, y) => {
      p(x - 11, y - 3, 22, 4, ink)
      box(x - 9, y - 15, 18, 14, '#408cbc')
      for (const d of [-1, 1]) {
        box(x + d * 10 - 4, y - 14, 8, 10, gold)
        p(x + d * 5 - 1, y - 9, 2, 2, cream)
      }
      box(x - 13, y - 29, 26, 18, '#ffcb97')
      for (const d of [-1, 1]) {
        p(x + d * 5 - 1, y - 22, 3, 5, ink)
        p(x + d * 8 - 2, y - 17, 4, 2, '#ef8165')
      }
      p(x - 2, y - 16, 4, 2, ink)
      box(x - 12, y - 37, 24, 11, gold)
      box(x - 4, y - 40, 8, 10, gold)
      box(x - 16, y - 31, 32, 7, gold)
    }
    p(0, 0, 320, 180, '#83d6ef')
    p(0, 78, 320, 78, '#bceaf2')
    for (const x of [48, 208]) {
      p(x, 66, 66, 8, cream)
      p(x + 10, 59, 40, 10, cream)
      p(x + 26, 54, 16, 6, cream)
    }
    for (let i = 0; i < 14; i++) {
      const y = 86 + i * 17 % 30
      p(i * 24, y, 23, 70, '#88bdcd')
      for (let j = 0; j < 3; j++) p(i * 24 + 4 + 6 * j, y + 5, 3, 6, '#c9edf0')
    }
    p(0, 128, 320, 30, '#67ae87')
    p(0, 156, 320, 24, '#e8b575')
    p(0, 156, 320, 5, '#ffda91')
    for (const x of [5, 285]) {
      for (let y = 38; y < 150; y += 40) {
        for (let i = 0; i < 14; i++) {
          p(x + i * 2, y + i * 3, 4, 4, '#977878')
          p(x + 26 - i * 2, y + i * 3, 4, 4, '#977878')
        }
        box(x - 4, y, 38, 7, '#db8750')
      }
      for (const a of [x, x + 25]) box(a, 29, 6, 130, '#ffba43')
    }
    if (!wall) {
      p(0, 120, 320, 60, '#e8b575')
      p(0, 120, 320, 5, '#ffda91')
    }
    for (const x of [12, 45, 95, 208, 264, 309]) {
      p(x, 172 + x % 6, 6, 2, '#ca895d')
      p(x - 4, 167 + x % 5, 3, 2, '#fff2af')
    }
    const t = v.target, m = v.marks.at(-1), age = m ? ms - m.ms : Infinity
    if (wall) {
      const brick = (x, y) => {
        box(x - 20, y - 8, 40, 17, '#dc6243')
        p(x - 16, y - 4, 5, 2, '#ffac75')
        p(x + 10, y + 1, 4, 2, '#b14738')
      }
      box(45, 157, 230, 9, '#a2898e')
      p(8, 169, 34, 5, '#ad735e')
      p(272, 169, 43, 4, '#ad735e')
      worker(25, 172)
      bag(285, 171)
      bag(302, 171)
      for (const b of v.list) {
        p(b.x - 20, b.y - 8, 40, 17, '#39516950')
        p(b.x - 19, b.y - 7, 38, 15, '#fff9da44')
      }
      for (const a of v.marks) if (a.gain && (still || ms - a.ms >= 190)) brick(a.target.x, a.target.y)
      box(2, 28, 316, 10, gold)
      if (t) {
        p(t.x - 20, t.y - 8, 40, 17, '#fff368')
        p(t.x - 17, t.y - 5, 34, 11, '#389563')
        text('▼', t.x, t.y + 4, 10)
        const x = v.cursor
        box(x - 16, 26, 32, 15, '#ef932c')
        for (const dx of [-9, 9]) box(x + dx - 4, 29, 8, 8, '#988387')
        if (ms >= v.ready) {
          for (const dx of [-12, 12]) {
            p(x + dx, 39, 2, 13, ink)
            for (let y = 70; y < t.y - 9; y += 5) p(x + dx, y, 2, 3, cream)
          }
          brick(x, 60)
        }
      }
      if (age < 190 && !still) brick(m.x, 60 + (m.target.y - 60) * (age / 190) ** 2)
      if (age >= 190 && age < 450 && !still) {
        const k = (age - 190) / 260
        for (let i = -4; i <= 4; i++)
          p(m.x + i * (3 + 4 * k), m.target.y - 65 * k * (1 - k) + (i * i % 7), 5, 4, m.gain ? cream : '#be492d')
      }
    } else {
      for (const x of [77, 246]) p(x - 20, 122, 40, 4, '#ad735e')
      worker(77, 124)
      bag(237, 124)
      bag(255, 124)
      for (const x of [132, 177]) box(x, 115, 11, 11, '#817987')
      box(130, 97, 60, 23, '#d76c36')
      box(123, 83, 74, 31, '#e98439')
      p(128, 93, 5, 13, '#ffb952')
      p(188, 93, 5, 16, '#bc5338')
      box(116, 79, 88, 13, '#ffc74b')
      p(122, 82, 76, 5, '#817987')
      for (let i = 0; i < 4; i++) p(126 + (i * 17 + (still ? 0 : Math.floor(ms / 45))) % 64, 83, 5, 2, cream)
      text('×' + v.streak, 160, 107, 12)
      if (t) {
        text('Thêm ' + names[t.need].toLowerCase(), 160, 43, 14, gold)
        box(38, 51, 245, 17, '#ef9957')
        p(t.center - t.radius, 53, 2 * t.radius + 1, 13, '#45c27e')
        for (let x = 40; x <= 280; x += 10) p(x, 53, 1, 4, ink)
        p(v.cursor - 2, 48, 5, 24, ink)
        p(v.cursor, 49, 1, 22, cream)
        if (ms < v.ready) p(38, 48, 245, 24, '#432d4077')
      }
      buttons.forEach((x, i) => {
        box(x - 48, 129, 96, 47, ['#b69883', '#eaa544', '#409dcc'][i])
        if (!i) bag(x, 154)
        if (i === 1) {
          for (let j = 0; j < 6; j++) {
            p(x - 5 - 3 * j, 134 + j * 3, 10 + j * 6, 7, ink)
          }
          for (let j = 0; j < 6; j++) p(x - 3 - 3 * j, 136 + j * 3, 6 + j * 6, 3, '#ffed9f')
          for (const dx of [-9, 0, 5]) p(x + dx, 146 + dx % 4, 3, 2, '#d79144')
        }
        if (i === 2) {
          box(x - 8, 132, 16, 9, '#409dcc')
          box(x - 10, 136, 20, 18, '#73e4ff')
          p(x - 13, 136, 26, 4, ink)
          p(x - 6, 141, 3, 8, cream)
        }
        text((i + 1) + '  ' + names[i + 1], x, 168)
      })
    }
    if (age < 560 && (!wall || still || age >= 190)) {
      const label = !m.gain ? 'Lệch' : wall ? (m.gain === 5 ? 'Khít!' : 'Được!') : m.gain === 6 ? 'Chuỗi!' : 'Chuẩn!'
      text(label + (m.gain ? ' +' + m.gain : ''), wall ? m.x : 239, wall ? m.target.y - 14 : 90, 12, m.gain ? '#fff470' : '#ffab91')
    }
    box(3, 3, 314, 21, '#654457')
    p(10, 11, Math.ceil(60 * (30000 - ms) / 30000), 5, ms > 24000 ? '#ff8059' : '#7adfff')
    text(Math.ceil((30000 - ms) / 1000) + 's', 87, 18)
    text((wall ? 'Xếp gạch' : 'Trộn hồ') + '  ' + v.marks.length + '/20', 165, 18)
    text(v.points + ' điểm', 278, 18, 11, gold)
  }

  function mount(parent, { key, seed, start, now, send }) {
    const B = townBuild, game = B.games[key], wall = key === 'bricks', log = []
    const canvas = document.createElement('canvas'), g = canvas.getContext('2d')
    canvas.width = 320
    canvas.height = 180
    canvas.style.cssText = 'display:block;margin:auto;image-rendering:pixelated;touch-action:none;max-width:100%;height:auto'
    canvas.setAttribute('aria-label', game.name + '. ' + game.tip)
    canvas.tabIndex = 0
    parent.appendChild(canvas)
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame, stopped = false
    function resize() {
      // Measure the available height without the canvas sizing an auto-height parent.
      canvas.style.display = 'none'
      const height = parent.clientHeight || Infinity
      canvas.style.display = 'block'
      const scale = Math.max(1, Math.floor(Math.min(parent.clientWidth / 320, height / 180)))
      canvas.style.width = 320 * scale + 'px'
    }
    const observer = new ResizeObserver(resize)
    observer.observe(parent)
    resize()
    function stop() {
      stopped = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('keydown', keyboard)
      canvas.removeEventListener('pointerdown', press)
    }
    function add(button) {
      const ms = Math.floor(now() - start)
      if (!canvas.isConnected || stopped || ms < 0 || ms >= game.time) return
      const v = B.play(key, seed, log, ms)
      if (!v.over && ms >= v.ready) log.push(wall ? [ms] : [ms, button])
    }
    function keyboard(e) {
      if (e.ctrlKey || e.altKey || e.metaKey || e.target.closest?.('input,textarea,select,[contenteditable]')) return
      if (wall ? !['Space', 'Enter'].includes(e.code) : !/^(Digit|Numpad)[123]$/.test(e.code)) return
      e.preventDefault()
      if (!e.repeat) add(Number(e.code.slice(-1)))
    }
    function press(e) {
      if (e.button !== 0) return
      e.preventDefault()
      canvas.focus({ preventScroll: true })
      if (wall) return add()
      const r = canvas.getBoundingClientRect()
      const x = (e.clientX - r.left) * 320 / r.width, y = (e.clientY - r.top) * 180 / r.height
      const i = buttons.findIndex(a => Math.abs(a - x) <= 48)
      if (i >= 0 && y >= 129 && y < 176) add(i + 1)
    }
    function tick() {
      if (stopped || !canvas.isConnected) return stop()
      const ms = Math.max(0, Math.min(game.time, Math.floor(now() - start)))
      const v = B.play(key, seed, log, ms)
      draw(g, wall, v, ms, motion.matches || v.over)
      if (v.over) {
        stop()
        send(log)
      } else frame = requestAnimationFrame(tick)
    }
    window.addEventListener('keydown', keyboard)
    canvas.addEventListener('pointerdown', press)
    frame = requestAnimationFrame(tick)
    return { stop }
  }
  return { mount }
})()
