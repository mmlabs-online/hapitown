// What a resident can do inside each place on the town map: whose window it is, its pages and its words.
// Every place shows only business of its own. The kit comes from ui.js, so windows look the same everywhere.
const townPlaces = (() => {
  const real = () => Date.now() + (typeof offset === 'undefined' ? 0 : offset)
  const lotWords = (lot) => {
    const l = s.lots.find((x) => x.id === lot)
    if (!l) return ''
    if (l.kind === 'hotel') return 'Ai thắng phiên đấu giá được kinh doanh khách sạn trong 7 ngày.'
    if (l.owner === s.me.id) return 'Đây là nhà của bạn: trang trí, đổi tên, cho thuê phòng hoặc bán lại.'
    const owner = s.roster.find((v) => v.id === l.owner)?.name
    return owner ? 'Nhà của ' + owner + '. Bạn có thể vào chơi, hoặc thuê phòng nếu chủ nhà cho thuê.' : 'Nhà này chưa có chủ, mua là dọn vào ở ngay.'
  }
  const lotPages = [['estate', 'lot', 'Căn nhà này'], ['estate', null, 'Nhà khác']]
  // site: [words of the keeper, pages as [page, id, label]]
  const sites = {
    0: ['Mua nhà, thuê phòng theo ngày, hoặc xem nhà cư dân đang rao.', [['estate', null, 'Mua & thuê'], ['homes', null, 'Cư dân rao bán']]],
    1: ['Chọn số tòa rồi nhận căn hộ mới, hoặc xem các căn trong chung cư.', [['estate', 'flat', 'Nhận căn mới'], ['estate', 'flats', 'Các căn hộ']]],
    2: [lotWords, lotPages],
    3: [lotWords, lotPages],
    4: [lotWords, [['estate', 'lot', 'Khách sạn'], ['homes', null, 'Phiên đấu giá']]],
    5: ['Đồ ăn, nước uống, lễ vật và dây thừng. Mua xong đồ nằm trong Nhân vật → Hành trang.', [['shop']]],
    6: ['Mua quần áo ở đây, mặc ở Nhân vật.', [['fashion'], ['flair']]],
    7: [lotWords, lotPages],
    8: [lotWords, lotPages],
    10: ['Đồ cư dân bán cho nhau. Muốn bán, chọn món trong Nhân vật → Hành trang rồi bấm Rao bán.', [['market'], ['auction']]],
    11: ['Phim chiếu liên tục, cả phố xem cùng một suất.', [['film']]],
    12: ['Kịch diễn liên tục, cả phố xem cùng một suất.', [['play']]],
    13: ['Canh vạch vào vùng xanh rồi sút.', [['kick']]],
    14: ['Thắp nén hương cầu an, rồi gieo một quẻ cho ngày hôm nay.', [['temple']]],
    15: ['Giấy tờ, bầu cử và tiền chung của khu phố.', [['profile'], ['family'], ['chief'], ['board'], ['budget'], ['money']]],
    16: ['Xem biên bản, khiếu nại và số thẻ vàng của bạn.', [['police']]],
    17: ['Tin mới, báo tường và ảnh kỷ niệm của cả phố.', [['news'], ['paper'], ['album']]],
    18: ['Nơi ghi công cư dân và các đời trưởng khu phố.', [['record', null, 'Bảng vàng'], ['terms', null, 'Các nhiệm kỳ'], ['badges', null, 'Huy chương của tôi']]],
    19: ['Bắt thú hoang về nuôi, hoặc tưới cây nhận tem.', [['park', null, 'Thú hoang'], ['jobs', null, 'Tưới cây']]],
    20: ['Cả phố nghe chung một bài. Bạn chọn bài nào, mọi người nghe bài đó.', [['music']]],
    21: ['Xem chỗ ở hiện tại và nhận việc chung để kiếm tem.', [['home', null, 'Chỗ ở'], ['jobs', null, 'Việc chung']]],
    22: ['Chỗ ở cho cư dân chưa có nhà và còn ít tem.', [['social']]],
    23: ['Nhà cư dân đang rao bán và đấu giá.', [['homes', null, 'Nhà đang rao'], ['estate', null, 'Nhà của khu phố']]],
    24: ['Trả giá cao nhất khi hết giờ là được món đồ.', [['auction', null, 'Đang đấu giá'], ['market']]],
    25: ['Vé số quay mỗi ngày một kỳ. Lô tô có kết quả ngay.', [['lottery'], ['loto']]],
    26: ['Gửi thư cho hàng xóm, hoặc tìm người trong danh bạ.', [['mail', null, 'Gửi thư'], ['people', null, 'Danh bạ']]],
    27: ['Gió mát, cát mịn. Đi dạo, ngắm sóng, hoặc nhận việc dọn bãi kiếm tem.', [['beach', null, 'Ngắm biển'], ['jobs', null, 'Dọn bãi biển']]],
    28: ['Mỗi mùa lễ một dáng vẻ. Góp một món mỗi ngày để cả phố cùng có quà.', [['festival']]],
    30: [lotWords, [['estate', 'lot', 'Khách sạn'], ['homes', null, 'Phiên đấu giá']]],
    29: ['Mỗi người một luống nhỏ. Gieo hạt, rồi tưới giúp hàng xóm.', [['garden']]],
  }
  function place(i, lot) {
    const [words, pages] = sites[i] || (i >= 100 && lot ? [lotWords, lotPages] : [])
    if (!pages) return null
    return {
      greeting: typeof words === 'function' ? words(lot) : words,
      tabs: pages.map(([page, id, label]) => ({ page, id: id === 'lot' ? lot : id ?? null, label })),
    }
  }

  // --- Films and plays. The clock of the town picks the show, so everybody watches the same moment.
  // A line: [set, words, cast]. A set is [room, x, y, night]. Cast: [who, from, to, prop] in parts of the width.
  const films = [
    ['Chiều trên bến sông', [
      [[19, 130, 0], 'Chiều nào Tí cũng ra cầu sen đợi ba đi làm về.', [[{ sprite: 1 }, 0.2, 0.4]]],
      [[19, 130, 0], 'Hôm nay trời sắp tối mà vẫn chưa thấy ba đâu.', [[{ sprite: 1 }, 0.5, 0.5]]],
      [[5, 10, 40], 'Tí chạy sang tiệm tạp hóa hỏi thăm.', [[{ sprite: 1 }, 0.1, 0.4], [{ sprite: 11 }, 0.75, 0.75]]],
      [[26, 200, 40], 'Hóa ra ba ghé bưu điện lấy một gói quà.', [[{ sprite: 10 }, 0.3, 0.6], [{ item: 'cake' }, 0.8, 0.8]]],
      [[19, 130, 0], 'Hai cha con đi về, bánh quy chia làm đôi.', [[{ sprite: 10 }, 0.35, 0.65], [{ sprite: 1 }, 0.2, 0.5]]],
    ]],
    ['Chú mèo đi lạc', [
      [[2, 20, 40], 'Sáng ra, chỗ nằm của mèo vàng trống trơn.', [[{ sprite: 4 }, 0.3, 0.5]]],
      [[16, 130, 40], 'Bé Na chạy tới đồn công an báo mất mèo.', [[{ sprite: 4 }, 0.1, 0.4], [{ sprite: 10 }, 0.7, 0.7]]],
      [[10, 130, 40], 'Cả chợ dừng tay, chia nhau đi tìm.', [[{ sprite: 4 }, 0.2, 0.7], [{ sprite: 9 }, 0.5, 0.2], [{ sprite: 11 }, 0.8, 0.5]]],
      [[20, 130, 40], 'Có tiếng meo sau dàn trống phòng nhạc!', [[{ sprite: 4 }, 0.1, 0.45], [{ item: 'gingerCat' }, 0.75, 0.75]]],
      [[2, 20, 40], 'Mèo vàng chỉ đi nghe nhạc thôi mà.', [[{ sprite: 4 }, 0.4, 0.4], [{ item: 'gingerCat' }, 0.6, 0.6]]],
    ]],
    ['Đêm giao thừa', [
      [[0, 130, 40, 1], 'Ba mươi Tết, anh Tư còn đứng trực ở cơ quan.', [[{ sprite: 0 }, 0.5, 0.5]]],
      [[14, 130, 40, 1], 'Trong chùa, bà con đã thắp hương đón năm mới.', [[{ sprite: 14 }, 0.3, 0.4], [{ sprite: 15 }, 0.75, 0.65]]],
      [[0, 130, 40, 1], 'Có tiếng gõ cửa. Hàng xóm mang bánh chưng tới.', [[{ sprite: 0 }, 0.5, 0.5], [{ sprite: 11 }, 0.05, 0.3], [{ sprite: 9 }, 0.95, 0.7]]],
      [[19, 130, 0, 1], 'Pháo hoa nổ. Năm nay không ai đón Tết một mình.', [[{ sprite: 0 }, 0.4, 0.4], [{ sprite: 11 }, 0.25, 0.25], [{ sprite: 9 }, 0.55, 0.55], [{ sprite: 14 }, 0.7, 0.7]], 'sparks'],
    ]],
  ]
  const plays = [
    ['Cây khế', [
      [0, 'Người em nghèo chỉ có một cây khế trước nhà.', [[{ sprite: 1 }, 0.4, 0.55]]],
      [0, 'Chim lạ tới ăn khế: "Ăn một quả, trả cục vàng."', [[{ sprite: 1 }, 0.45, 0.45], [{ item: 'sparrow' }, 1, 0.65, 26]]],
      [0, 'Người em may túi vừa đủ, theo chim ra đảo.', [[{ sprite: 1 }, 0.4, 0.8], [{ item: 'sparrow' }, 0.5, 0.95, 34]]],
      [0, 'Người anh nghe chuyện, đổi cả nhà lấy cây khế.', [[{ sprite: 1 }, 0.35, 0.35], [{ sprite: 3 }, 0.9, 0.5]]],
      [0, 'Anh may túi thật to, chim chở không nổi, rơi xuống biển.', [[{ sprite: 3 }, 0.6, 0.75], [{ item: 'sparrow' }, 0.6, 0.95, 40]]],
    ]],
    ['Con cáo và chùm nho', [
      [0, 'Trưa nắng, Cáo đi ngang một giàn nho chín mọng.', [[{ item: 'fox' }, 0, 0.45], [{ item: 'grapes' }, 0.75, 0.75, 34]]],
      [0, 'Cáo nhảy lên hái, nhưng nho cao quá.', [[{ item: 'fox' }, 0.55, 0.7, 14], [{ item: 'grapes' }, 0.75, 0.75, 38]]],
      [0, 'Lấy đà nhảy lần nữa, vẫn không tới.', [[{ item: 'fox' }, 0.3, 0.7, 20], [{ item: 'grapes' }, 0.75, 0.75, 42]]],
      [0, 'Cáo bỏ đi: "Nho còn xanh lắm, ai mà thèm!"', [[{ item: 'fox' }, 0.6, 0.1], [{ item: 'grapes' }, 0.75, 0.75, 34]]],
      [0, 'Cô bé kê ghế lên hái: "Nho ngọt lắm, ăn chung nhé!"', [[{ sprite: 4 }, 0.95, 0.7], [{ item: 'fox' }, 0.1, 0.4], [{ item: 'grapes' }, 0.58, 0.58, 8]]],
    ]],
    ['Chú Cuội cung trăng', [
      [0, 'Cuội tìm được cây đa chữa lành mọi bệnh.', [[{ sprite: 2 }, 0.2, 0.5]]],
      [0, 'Cuội dặn cả nhà: chỉ tưới cây bằng nước sạch.', [[{ sprite: 2 }, 0.45, 0.45], [{ sprite: 4 }, 0.75, 0.65]]],
      [0, 'Một hôm vợ quên lời, cây đa bật rễ bay lên.', [[{ sprite: 4 }, 0.6, 0.6], [{ sprite: 2 }, 0.05, 0.4]]],
      [0, 'Cuội bám rễ kéo lại, bay theo cây lên tận cung trăng.', [[{ sprite: 2 }, 0.5, 0.55, 0, 44], [{ sprite: 4 }, 0.8, 0.8]]],
    ]],
  ]
  const OPEN = 5, SCENE = 8, END = 4
  const lasts = ([, scenes]) => OPEN + scenes.length * SCENE + END
  function showing(kind, now = real()) {
    const list = kind === 'film' ? films : plays
    let at = (now / 1000) % list.reduce((sum, x) => sum + lasts(x), 0)
    const index = list.findIndex((x) => at < lasts(x) || ((at -= lasts(x)), false))
    const [title, scenes] = list[index], length = lasts(list[index])
    const n = Math.floor((at - OPEN) / SCENE)
    const scene = at >= OPEN ? scenes[n] : null
    return {
      title, scene, at, length,
      next: list[(index + 1) % list.length][0],
      part: scene ? ((at - OPEN) % SCENE) / SCENE : 0,
      words: at < OPEN ? 'Sắp bắt đầu…' : scene ? scene[1] : 'Hết. Cảm ơn bà con đã xem!',
    }
  }
  function cast(g, v, feet, h, x0, wide) {
    for (const [who, from, to, lift = 0, rise = 0] of v.scene[2]) {
      const go = motionPreference?.matches ? 1 : Math.min(1, v.part / 0.6), moving = from !== to && go < 1
      const x = Math.round(x0 + (from + (to - from) * go) * wide)
      const y = feet - Math.round(rise * v.part)
      if (who.item) paintItem(g, who.item, x - h * 0.35, y - h * 0.68 - lift, Math.round(h * 0.7))
      else figure(g, { ...who, facing: moving ? (to < from ? 1 : 2) : 0, stride: moving ? (Math.floor(v.at * 6) % 2 ? 1 : -1) : 0 }, x, y, h)
    }
  }
  // The picture on the screen, 304 by 164.
  function drawFilm(g, now) {
    const v = showing('film', now)
    g.imageSmoothingEnabled = false
    g.fillStyle = '#17142a'
    g.fillRect(0, 0, 304, 164)
    if (!v.scene) {
      g.textAlign = 'center'
      g.fillStyle = '#ffe9b8'
      g.font = 'bold 22px Georgia, serif'
      g.fillText(v.at < OPEN ? v.title : 'HẾT', 152, 80)
      g.font = 'bold 11px system-ui'
      g.fillText(v.at < OPEN ? 'Hãng phim Hapitown' : 'Suất sau: ' + v.next, 152, 104)
      return v
    }
    const [room, x, y, night] = v.scene[0], home = homeRooms.indexOf(room), art = home < 0 && roomArt(room)
    // Homes have no picture of their own, only walls, a floor and a cabinet.
    if (home >= 0) {
      g.save()
      g.translate(-x - 119, -y)
      homeDecor.shell(g, { wall: home % 3, floor: 0 }, home)
      g.restore()
    } else if (art?.naturalWidth) g.drawImage(art, x + 119, y, 304, 164, 0, 0, 304, 164)
    if (night) {
      g.fillStyle = '#14143c80'
      g.fillRect(0, 0, 304, 164)
    }
    if (v.scene[3]) for (let i = 0; i < 30; i++) {
      const t = (v.at * 0.7 + (i % 3) / 3) % 1, turn = (i / 10) * Math.PI * 2
      g.fillStyle = ['#ffd75e', '#ff8a7a', '#9be0ff'][i % 3]
      g.globalAlpha = 1 - t
      g.fillRect(Math.round(60 + (i % 3) * 92 + Math.cos(turn) * t * 40), Math.round(36 + Math.sin(turn) * t * 30), 3, 3)
      g.globalAlpha = 1
    }
    cast(g, v, 156, 48, 20, 264)
    return v
  }
  // The actors stand on the boards of the theatre, in the measures of the room itself.
  function drawPlay(g, now) {
    const v = showing('play', now)
    if (v.scene) cast(g, v, 101, 48, 172, 180)
    return v
  }
  const smoking = { until: 0 }
  // What goes on in the room behind the window.
  function drawRoom(g, i, sign) {
    const now = real()
    if (i === 11) {
      g.save()
      g.beginPath(); g.rect(164, 14, 152, 82); g.clip()
      g.translate(164, 14); g.scale(0.5, 0.5)
      const v = drawFilm(g, now)
      g.restore()
      sign(v.words)
    } else if (i === 12) sign(drawPlay(g, now).words)
    else if (i === 14 && smoking.until > now) {
      for (let n = 0; n < 9; n++) {
        const t = motionPreference?.matches ? n / 9 : (now / 2600 + n / 9) % 1
        g.fillStyle = 'rgba(255,250,235,' + ((1 - t) * 0.6).toFixed(2) + ')'
        const size = 3 + Math.round(t * 5)
        g.fillRect(Math.round(240 + (n % 3 - 1) * 7 + Math.sin(t * 6 + n) * 5), Math.round(74 - t * 46), size, size)
      }
    } else return false
    return !motionPreference?.matches
  }
  // A picture in a window that keeps moving for as long as it is on the page.
  function moving(canvas, draw) {
    const g = canvas.getContext('2d')
    const frame = () => {
      if (!canvas.isConnected) return
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.clearRect(0, 0, canvas.width, canvas.height)
      g.imageSmoothingEnabled = false
      draw(g)
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  }
  // Runs once a second or faster while the page is open.
  function ticking(node, run, every = 500) {
    run()
    const timer = setInterval(() => (node.isConnected ? run() : clearInterval(timer)), every)
  }
  function screen(p, ui, cls = '') {
    const canvas = ui.el(p, 'canvas', undefined, 'placeScreen ' + cls)
    canvas.width = 608
    canvas.height = 328
    canvas.setAttribute('aria-hidden', 'true')
    return canvas
  }
  // The middle of a room, 304 pixels wide and twice as large, as the backdrop of a picture. x = 240 is the middle.
  function backdrop(g, room) {
    g.scale(2, 2)
    g.translate(-88, 0)
    const art = roomArt(room)
    if (art?.naturalWidth) g.drawImage(art, -160, 0)
  }
  function theatre(kind) {
    return (p, ui) => {
      const film = kind === 'film'
      const canvas = screen(p, ui)
      const words = ui.el(p, 'p', '', 'placeWords')
      const bar = ui.el(p, 'progress')
      const info = ui.line(p, '')
      const guests = ui.line(p, '')
      moving(canvas, (g) => {
        if (film) {
        g.scale(2, 2)
        return drawFilm(g, real())
      }
        backdrop(g, 12)
        drawPlay(g, real())
      })
      ticking(canvas, () => {
        const v = showing(kind), left = Math.ceil(v.length - v.at)
        words.textContent = v.words
        bar.max = v.length
        bar.value = v.at
        info.textContent = 'Đang ' + (film ? 'chiếu' : 'diễn') + ': ' + v.title + ' · Suất sau: ' + v.next + ', còn ' + left + ' giây'
        const here = s.online.filter((u) => u.area === area && u.id !== s.me.id).map((u) => u.name)
        guests.textContent = here.length ? 'Cùng xem với bạn: ' + here.join(', ') : 'Chưa có ai xem cùng bạn.'
      })
      const call = ui.button(ui.row(p), 'Rủ cả phố đến xem', async () => {
        call.disabled = true
        const place = sites[film ? 11 : 12] && (film ? 'Sân chiếu phim' : 'Nhà hát')
        if (await api('chat', { msg: 'Mời cả phố tới ' + place + ' xem "' + showing(kind).title + '" nhé!' })) call.textContent = 'Đã nhắn cả phố'
        else call.disabled = false
      })
    }
  }

  // --- Football. The marker takes two seconds to cross the bar, the same clock the server judges by.
  function kick(p, ui) {
    const canvas = screen(p, ui)
    const craft = s.me.stats[4]
    const aim = ui.el(p, 'div', undefined, 'aimBar')
    const zone = ui.el(aim, 'i', undefined, 'aimPost'), sure = ui.el(aim, 'i', undefined, 'aimGoal'), mark = ui.el(aim, 'b', '', 'aimMark')
    const half = Math.min(50, (300 + craft) / 20)
    Object.assign(zone.style, { left: 50 - half + '%', width: half * 2 + '%' })
    Object.assign(sure.style, { left: '35%', width: '30%' })
    let shot = null, resting = false
    const shoot = ui.button(p, 'Sút!', async () => {
      resting = true
      shoot.disabled = true
      const stop = (real() % 2000) / 20
      const v = await api('kick')
      resting = false
      if (!canvas.isConnected) return
      if (!v) return
      const goal = v.feedback.startsWith('Ghi bàn'), left = stop < 50
      shot = { at: performance.now(), stop, goal, post: v.feedback.includes('Bật cột'), side: left ? -1 : 1 }
      ui.note(v.feedback)
      refresh()
    }, 'kpMain')
    const hint = ui.el(p, 'small')
    const score = ui.card(p, 'Trận đang đá')
    const table = ui.el(score, 'strong', '', 'kickScore'), team = ui.line(score, '')
    function refresh() {
      const wait = Math.max(0, Math.ceil(((s.me.next || 0) - real()) / 1000))
      shoot.disabled = resting || wait > 0
      shoot.textContent = wait ? 'Lượt sau còn ' + wait + ' giây' : 'Sút!'
      hint.textContent = (s.turns.kick ? 'Ghi bàn được 5 tem, sút chệch 1 tem. Hôm nay còn ' + s.turns.kick + ' lượt có tem.' : 'Hôm nay đã hết lượt có tem. Bạn vẫn sút để ghi bàn cho đội được.') +
        ' Vùng nhạt hai bên là bóng bật cột vào lưới, càng Khéo léo càng rộng.'
      const g = s.game, left = g ? Math.ceil((g.end - real()) / 1000) : 0
      table.textContent = left > 0 ? 'Xanh ' + g.score[0] + ' – ' + g.score[1] + ' Vàng' : 'Chưa có trận'
      const mine = left > 0 && g.players?.find((x) => x.id === s.me.id)
      team.textContent = left > 0
        ? 'Còn ' + left + ' giây. ' + (mine ? 'Bạn đá cho đội ' + (mine.team ? 'Vàng' : 'Xanh') + '.' : 'Sút một quả là vào trận.')
        : 'Cú sút đầu tiên mở trận 90 giây. Người vào sau được chia đều vào hai đội Xanh và Vàng.'
    }
    ticking(canvas, refresh, 250)
    moving(canvas, (g) => {
      backdrop(g, 13)
      const time = shot ? (performance.now() - shot.at) / 1000 : 9
      if (time > 2.2) shot = null
      const fly = shot ? Math.min(1, time / 0.45) : 0
      const dive = shot ? -shot.side * Math.min(1, time / 0.35) * 46 : Math.sin(real() / 420) * 14
      figure(g, { sprite: 10, facing: 0, stride: shot ? 0 : Math.sin(real() / 210) > 0 ? 1 : -1 }, 240 + dive, 99, 42)
      let x = 240, y = 138
      if (shot) {
        const end = !shot.goal ? [240 + shot.side * 118, 22] : [240 + shot.side * (shot.post ? 87 : 62), 56]
        x += (end[0] - x) * fly
        y += (end[1] - y) * fly
        if (shot.goal && time > 0.45) {
          if (shot.post) x -= shot.side * Math.min(18, (time - 0.45) * 60)
          y = Math.min(90, y + (time - 0.45) * 90)
        }
      }
      const size = Math.round(20 - fly * 6)
      paintItem(g, 'kick', x - size / 2, y - size / 2, size)
      if (shot && time > 0.4) {
        g.font = 'bold 17px system-ui'
        g.textAlign = 'center'
        g.lineWidth = 4
        g.strokeStyle = '#3b2418'
        g.fillStyle = shot.goal ? '#ffe36b' : '#fff4e6'
        const text = shot.goal ? (shot.post ? 'BẬT CỘT… VÀO!' : 'VÀO!') : 'CHỆCH RỒI!'
        g.strokeText(text, 240, 20)
        g.fillText(text, 240, 20)
      }
      mark.style.left = (shot ? shot.stop : (real() % 2000) / 20) + '%'
    })
  }

  // --- The communal house. A lot of the day depends only on the resident and the date, so it cannot be drawn again.
  const lots = [
    ['Đại cát', 'Có bạn đồng hành, đường xa hóa gần.', 'Ném vòng cùng hàng xóm', 'rings'],
    ['Thượng cát', 'Việc nhỏ chăm làm, niềm vui sẽ đến.', 'nhận một việc chung', 'jobs'],
    ['Trung cát', 'Một lời hỏi thăm, ấm cả mùa đông.', 'gửi một lá thư', 'mail'],
    ['Tiểu cát', 'Chậm mà nhớ kỹ, hơn nhanh mà quên.', 'chơi Nhớ nhanh ở hội chợ', 'challenge'],
    ['Cát', 'Đồ cũ người chê, vào tay ta quý.', 'ghé tiệm đồ cổ', 'antique'],
    ['Bình', 'Nhường một bước, thêm một người bạn.', 'đọc tin mới của phố', 'news'],
    ['Bình an', 'Thú cưng khỏe mạnh, chủ nhà yên tâm.', 'đưa bé đi khám', 'vet'],
    ['Vui vẻ', 'Cười một tiếng, xua được cơn mưa.', 'xem xiếc thú', 'zoo'],
  ]
  const lotOf = (id, date) => {
    let n = id * 2654435761
    for (const ch of String(date)) n = (Math.imul(n ^ ch.charCodeAt(0), 16777619) >>> 0)
    return lots[(n >>> 7) % lots.length]
  }
  function temple(p, ui) {
    const pray = ui.card(p, 'Thắp hương cầu an', 'Chọn điều bạn muốn cầu.')
    const row = ui.row(pray), answer = ui.el(pray, 'p', '', 'placeWords')
    answer.hidden = true
    for (const [label, text] of [
      ['Bình an', 'Cầu cho gia đình bình an, đi đâu cũng về tới nơi.'],
      ['Sức khỏe', 'Cầu cho người nhà khỏe mạnh, ăn ngon ngủ yên.'],
      ['Công việc', 'Cầu cho công việc suôn sẻ, gặp người giúp đỡ.'],
      ['Tình duyên', 'Cầu cho gặp đúng người, thương nhau thật lòng.'],
    ])
      ui.button(row, label, () => {
        smoking.until = real() + 60000
        answer.hidden = false
        answer.textContent = 'Hương đã thắp. ' + text
        renderMap()
      })
    const today = ui.card(p, 'Quẻ hôm nay', 'Mỗi ngày một quẻ, gieo cho vui. Quẻ không làm thay đổi chỉ số May mắn.')
    const key = s.me.id + ':' + s.date
    const read = () => {
      const [rank, verse, act, page] = lotOf(s.me.id, s.date)
      ui.el(today, 'h3', 'Quẻ ' + rank, 'lotRank')
      ui.el(today, 'p', verse, 'placeWords')
      ui.line(today, 'Hôm nay hợp để ' + act[0].toLowerCase() + act.slice(1) + '.')
      ui.button(today, 'Đi luôn', () => ui.visitNPC(page), 'kpMain')
      ui.line(today, 'Mai ghé lại gieo quẻ mới nhé.')
    }
    if (localStorage.kpLot === key) read()
    else {
      const draw = ui.button(today, 'Gieo quẻ', () => {
        draw.remove()
        localStorage.kpLot = key
        read()
      }, 'kpMain')
    }
  }

  // --- The park.
  function park(p, ui) {
    const R = townRules
    const ropes = () => s.me.items.filter((o) => o.k === 'lasso' && !o.broken).length
    const rope = ui.card(p, 'Dây thừng', 'Mỗi lần thử bắt tốn 1 dây, bắt hụt vẫn mất dây.')
    const have = ui.line(rope, '')
    const price = R.discounted(s.cfg.lassoPrice, s.me.perks, 'bargain', s.cfg)
    ui.buyButton(rope, price, () => ui.buyCount({ k: 'lasso', grade: 0 }, price, (count) => ui.send('buy', { key: 'lasso', price, count })))
    const herd = ui.card(p, 'Thú đang ở công viên')
    const timer = ui.el(herd, 'small'), list = ui.el(herd, 'div', undefined, 'parkList')
    if (s.level !== 'resident') ui.line(herd, 'Bạn cần có chỗ ở mới bắt được thú.')
    let drawn = ''
    ticking(list, () => {
      const left = Math.max(0, Math.ceil(((s.park?.end || 0) - real()) / 1000))
      have.textContent = 'Bạn đang có ' + ropes() + ' dây.'
      timer.textContent = left ? 'Đàn mới tới sau ' + left + ' giây.' : 'Đàn mới đang tới…'
      const animals = left ? s.park.animals : [], state = animals.map((a) => a.id).join() + ropes()
      if (state === drawn && list.childElementCount) return
      drawn = state
      list.replaceChildren()
      for (const a of animals) {
        const r = ui.el(list, 'div')
        r.append(itemIcon(a.k, 40, a.grade))
        const text = ui.el(r, 'span')
        ui.el(text, 'b', R.goods[a.k][0], 'rowName')
        ui.el(text, 'small', 'Bậc ' + R.tierOf(a.k) + ' · ' + R.grades[a.grade] + ' · Cơ hội bắt ' + R.catchOdds(a.k, s.me.perks, s.cfg, s.me.stats[4], townLandmark.bonus(s.landmarks, 'tamer')) + '%')
        ui.button(r, 'Lại gần', () => {
          const t = targets().find((x) => x.id === 'wild' && x.key === a.id)
          if (t) approach(t)
        }, 'kpMain')
      }
      if (!animals.length) ui.line(list, 'Chưa có bé nào. Đợi một chút nhé.')
    })
  }

  // --- The beach: the tide follows the town clock, the waves follow the weather. Nothing here gives or takes stamps.
  const tide = (hour) => Math.cos((hour - 4) / 12 * 2 * Math.PI)
  function beach(p, ui) {
    const sky = skyNow(), now = tide(sky.hour), rising = tide(sky.hour + .25) > now
    const sea = { rain: 'Biển động, sóng lớn. Đứng trên bờ ngắm thôi nhé.', wind: 'Gió to, sóng bạc đầu. Hợp để thả diều.', snow: 'Nước lạnh buốt, chỉ hợp dạo bờ cát.' }[sky.weather] || (sky.dark > .5 ? 'Biển đêm lặng, nghe rõ tiếng sóng vỗ.' : 'Biển lặng, nước trong, nhìn thấy đáy cát.')
    const a = ui.card(p, 'Biển hôm nay')
    ui.line(a, sea)
    ui.line(a, (now > .6 ? 'Triều cao, nước lên sát hàng dừa.' : now < -.6 ? 'Triều thấp, bãi cát rộng nhất trong ngày.' : rising ? 'Nước đang lên.' : 'Nước đang rút.'))
    const b = ui.card(p, 'Rủ hàng xóm', 'Lời rủ hiện trong khung chat của cả phố.')
    ui.button(b, 'Mời cả phố ra biển', () => ui.send('chat', { msg: 'Mời cả phố ra bãi biển hóng gió nhé!' }), 'kpMain')
  }

  function social(p, ui) {
    const u = s.me, fee = s.policy.social
    const a = ui.card(p, 'Điều kiện đăng ký')
    const rules = [
      [s.level === 'shelter', 'Chưa có nhà, chưa thuê phòng'],
      [u.coins < s.cfg.social, 'Có dưới ' + ui.exactTem(s.cfg.social) + ' (bạn có ' + ui.exactTem(u.coins) + ')'],
      [u.coins >= fee, 'Đủ phí đăng ký ' + ui.exactTem(fee)],
    ]
    if (u.social) ui.line(a, '✓ Bạn đang ở nhà ở xã hội.')
    else for (const [ok, text] of rules) ui.el(a, 'p', (ok ? '✓ ' : '✗ ') + text, ok ? 'ruleOk' : 'ruleNo')
    if (u.social)
      ui.button(a, 'Trả chỗ ở', () => ui.askGame('Trả chỗ ở', 'Trả chỗ ở hiện tại?', () => ui.send('leave')))
    else ui.button(a, 'Đăng ký', () => ui.send('social'), 'kpMain').disabled = !rules.every(([ok]) => ok)
    ui.card(p, 'Ở đây thì sao?', 'Bạn có chỗ ở ngay và ra sân chơi được. Đổi lại, chưa được buôn bán, mua vé số và tham gia một số trò giải trí. Khi đủ tem, hãy thuê phòng hoặc mua nhà.')
  }

  function terms(p, ui) {
    const tem = townRules.compactTem
    if (!s.history.length) ui.line(p, 'Chưa có nhiệm kỳ nào kết thúc. Hết tháng, thu chi và người dẫn đầu của tháng được ghi lại ở đây.')
    for (const h of s.history) {
      const a = ui.card(p, 'Tháng ' + h.month.split('-').reverse().join('/') + ' · ' + ui.name(h.chief))
      ui.line(a, 'Ngân sách thu ' + tem(h.income) + ' tem · Quỹ xổ số ' + tem(h.fund) + ' tem')
      ui.line(a, 'Lương trưởng khu phố ' + tem(h.salary) + ' tem' +
        (h.tier === undefined ? '' : ' · Mức ' + townRules.chiefTiers[h.tier] + (h.percent === null ? '' : ', hài lòng ' + h.percent.toLocaleString('vi-VN') + '%')))
      if (h.leaders.length) ui.line(a, 'Dẫn đầu: ' + h.leaders.map((x) => x.name + ' (' + x.total + ' điểm)').join(', '))
    }
  }

  // --- The town radio.
  function music(p, ui) {
    const R = townRules
    const time = (n) => Math.floor(n / 60) + ':' + String(Math.floor(n % 60)).padStart(2, '0')
    const now = ui.card(p, 'Cả phố đang nghe')
    const title = ui.el(now, 'strong', '', 'songNow'), bar = ui.el(now, 'progress'), at = ui.el(now, 'small')
    const listen = ui.button(now, '', () => {
      townMusic.toggle()
      refresh()
    }, 'kpMain')
    const guests = s.roster.filter((v) => v.birthday && v.id !== s.me.id)
    const list = ui.card(p, 'Đổi bài cho cả phố')
    const to = guests.length ? ui.select(list, 'Tặng người có sinh nhật hôm nay', [[0, 'Không tặng riêng ai'], ...guests.map((v) => [v.id, v.name])]) : null
    const rows = R.songs.map((x, i) => {
      const r = ui.el(list, 'div', undefined, 'songRow')
      const text = ui.el(r, 'span')
      ui.el(text, 'b', x.name, 'rowName')
      ui.el(text, 'small', (x.by ? x.by + ' · ' : '') + time(x.seconds))
      const b = ui.button(r, 'Phát', async () => {
        const v = await api('requestSong', { track: i, to: +(to?.value || 0) })
        if (v && list.isConnected) {
          ui.note('Cả phố đang nghe ' + x.name + '.')
          refresh()
        }
      })
      return [r, b]
    })
    const past = ui.card(p, 'Vừa được chọn')
    const lines = ui.el(past, 'div')
    let drawn
    function refresh() {
      const song = R.songs[s.track] || R.songs[0], spent = Math.max(0, Math.min(song.seconds, (real() - s.start) / 1000))
      title.textContent = song.name + (song.by ? ' · ' + song.by : '')
      bar.max = song.seconds
      bar.value = spent
      at.textContent = time(spent) + ' / ' + time(song.seconds) + ' · Âm lượng chỉnh ở thanh nhạc cạnh đồng hồ'
      listen.textContent = townMusic.playing() ? 'Tắt nhạc ở máy bạn' : 'Bật nhạc ở máy bạn'
      rows.forEach(([r, b], i) => {
        r.classList.toggle('isPlaying', i === s.track)
        b.textContent = i === s.track ? 'Đang phát' : 'Phát'
        b.disabled = i === s.track
      })
      const history = (s.tracks || []).slice(0, 4), state = JSON.stringify(history)
      if (state === drawn) return
      drawn = state
      past.hidden = !history.length
      lines.replaceChildren()
      for (const x of history) ui.line(lines, ui.name(x.id) + ' chọn ' + R.songs[x.track]?.name)
    }
    ticking(list, refresh)
  }

  const pages = { film: theatre('film'), play: theatre('play'), kick, temple, park, beach, social, terms, music }
  return { sites, place, pages, showing, lotOf, drawRoom, films, plays }
})()
if (typeof module !== 'undefined') module.exports = townPlaces
