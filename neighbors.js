// The same positions drive drawing, path destinations, hit tests and keyboard interaction.
const squareLife = (() => {
  const layer = $('npcLayer'),
    panel = $('streetService')
  const stations = [
    // x, feet, character sheet cell, role, service pages.
    // Every page has exactly one keeper, so nobody sends a resident to somebody else.
    // Top edge, left to right: stage, podium, notice board, the holiday guest with a stall, the town's name board,
    // the chief and the registry, then radio, lottery stall and the fair. The stalls are in props.js.
    // Left edge: police, post and homes, then trade, going on along the bottom. Right edge: animals and vehicles.
    // What never moves lines the hedge right of the gate: wishing well, bins, sandpit and phoenix tree.
    // Everybody stands in the middle of a paving tile, see tile() in decor.js.
    [896, 162, 15, 'chief', ['chief', 'board', 'budget', 'landmarks', 'money']],
    [1024, 162, 9, 'registrar', ['profile', 'family']],
    [64, 514, 8, 'homes', ['estate', 'homes', 'home']],
    // The duty officer waits by the gate: the roll call, then community work.
    [672, 850, 12, 'daily', ['jobs']],
    [townRules.contractor.x, townRules.contractor.y, 3, 'contractor', ['townSign', 'outdoor']],
    // A notice board, not a person. Drawn with the square in scene.js.
    [townRules.board.x, townRules.board.y, 0, 'bulletin', ['news', 'paper', 'townStats', 'album']],
    [64, 322, 10, 'police', ['police']],
    [64, 418, 14, 'mail', ['mail', 'people', 'friends']],
    [townRules.fair.x, townRules.fair.y, 16, 'quiz', ['rings', 'challenge', 'quiz']],
    // Holiday guest left of the name board. Not there on ordinary days.
    [townEvents.spot.x, townEvents.spot.y, 8, 'event', ['event', 'eventSet']],
    [64, 610, 11, 'shop', ['shop', 'fashion', 'flair', 'market']],
    [townRules.supplier.x, townRules.supplier.y, 6, 'supplier', ['indoor']],
    // A well, not a person: the spirit shows himself in the window.
    [townRules.genie.x, townRules.genie.y, 0, 'genie', ['fuse', 'offer', 'split']],
    [1536, 322, 18, 'petShop', ['petShop', 'eggs', 'petCare', 'petRace']],
    [townRules.zoo.x, townRules.zoo.y, 8, 'zoo', ['zoo', 'boarding']],
    [townRules.vet.x, townRules.vet.y, 19, 'vet', ['vet']],
    [64, 706, 17, 'antique', ['antique', 'unseal', 'auction']],
    [townRules.depot.x, townRules.depot.y, 20, 'depot', ['depot', 'secondhand']],
    [townRules.tailor.x, townRules.tailor.y, 0, 'tailor', ['tailor']],
    [townRules.salon.x, townRules.salon.y, 0, 'salon', ['salon']],
    [townRules.garage.x, townRules.garage.y, 7, 'garage', ['garage', 'repair']],
    // Nobody stands there, the cups speak for themselves.
    [townRules.awards.x, townRules.awards.y, 0, 'awards', ['ranking', 'honours', 'diplomas']],
  ]
  // The make-up artist wears what residents can have too.
  const artist = { sprite: undefined, hair: 1, skin: [0, 12, 7, 0, 5, 0], gear: ['silk', 'beret'] }
  // The building site beside the architect, only while the town is building: a wall that grows and how far it is.
  function site(r, x, feet, part) {
    r(x - 23, feet - 5, 46, 6, '#8a5230')
    r(x - 22, feet - 5, 44, 3, '#d9a066')
    const rows = Math.ceil(part * 4)
    for (let row = 0; row < rows; row++)
      for (let i = 0; i < 3; i++) {
        const left = x - 16 + i * 11 - (row % 2 ? 3 : 0), top = feet - 11 - row * 6
        r(left, top, 11, 7, '#7a2f22')
        r(left + 1, top + 1, 9, 5, '#dc6243')
        r(left + 2, top + 1, 4, 1, '#ffac75')
      }
    for (const dx of [-22, 19]) r(x + dx, feet - 38, 3, 34, '#c9861f')
    r(x - 24, feet - 41, 48, 3, '#ffc93a')
    r(x - 19, feet - 38, 38, 6, '#432d40')
    r(x - 18, feet - 37, 36, 4, '#fff5d6')
    r(x - 18, feet - 37, Math.round(36 * part), 4, '#45c27e')
  }
  const tabs = {
    indoor:'Nội thất',outdoor:'Ngoại thất',budget:'Ngân sách',
    garage: 'Mua',
    repair: 'Sửa & chăm sóc',
    depot: 'Bán cho vựa',
    tailor: 'Bộ theo mùa',
    salon: 'Đổi ngoại hình',
    secondhand: 'Mua đồ cũ',
    petShop: 'Cửa hàng',
    eggs: 'Đập trứng',
    fuse: 'Dung hợp',
    offer: 'Hiến tế',
    split: 'Phân rã',
    landmarks: 'Landmark',
    petCare: 'Chăm sóc',
    petRace: 'Thi đấu',
    zoo: 'Xiếc thú', boarding: 'Ký gửi',
    event: 'Quà & trò chơi', eventSet: 'Bộ sưu tập',
    vet: 'Khám bệnh',
    meeting: 'Họp khu phố',
    shop: 'Tạp hóa',
    fashion: 'Thời trang',
    flair: 'Xí xọn',
    market: 'Chợ cư dân',
    profile: 'Giấy tờ',
    family: 'Cưới hỏi',
    people: 'Danh bạ',
    friends: 'Bạn bè',
    news: 'Tin mới',
    paper: 'Báo tường',
    board: 'Bầu cử',
    townStats: 'Chỉ số khu phố',
    album: 'Album',
    chief: 'Chính sách',
    money: 'Quỹ & loa',
    townSign: 'Biển hiệu',
    police: 'Biên bản',
    estate: 'Nhà đất',
    homes: 'Nhà đang rao',
    home: 'Chỗ ở',
    mail: 'Thư',
    rings: 'Ném vòng',
    quiz: 'Đố vui',
    challenge: 'Nhớ nhanh',
    antique: 'Mở hộp',
    unseal: 'Giám định phong ấn',
    auction: 'Đấu giá vật phẩm',
    lottery: 'Vé số',
    loto: 'Lô tô',
    ranking: 'Tuần này',
    honours: 'Các tuần trước',
    diplomas: 'Bằng khen của tôi',
  }
  Object.assign(tabs, { film: 'Phim', play: 'Kịch', kick: 'Sút bóng', temple: 'Chùa', festival: 'Lễ hội', garden: 'Vườn', park: 'Thú hoang', beach: 'Bãi biển', jobs: 'Việc chung', social: 'Nhà ở xã hội', terms: 'Các nhiệm kỳ', record: 'Bảng vàng', badges: 'Huy chương', music: 'Nhạc' })
  const roles = stations.map(([x, feet, sprite, role, pages]) => ({
    id: 'npc',
    role,
    label: role === 'event' ? 'Khách mời · Sự kiện' : townRules.npcLabel(null, role),
    pages,
    feet,
    x,
    y: feet - 28,
    sprite,
    w: role === 'bulletin' ? 88 : role === 'awards' || role === 'genie' ? 46 : 25,
    h: role === 'bulletin' || role === 'awards' || role === 'genie' ? 50 : 32,
    atX: role === 'quiz' ? townRules.fair.atX : feet < 200 ? x : x < 200 ? x + 45 : x - 45,
    atY: role === 'quiz' ? townRules.fair.atY : feet < 200 ? Math.max(190, feet + 34) : Math.min(858, feet + 8),
  }))
  let current = null,
    previousChief,
    notifying = false,
    tipTimer
  const buttons = new Map()
  const guest = () => (s?.live ? townEvents.host(gameNow(), s.show) : null)
  const present = () => roles.filter((t) => t.role !== 'event' || guest())
  function enabled() {
    return !!s?.live && area === 9 && !district
  }
  // Inside a place on the map windows stand beside the room, the same as on the square.
  const indoors = () => !!s?.live && area >= 0 && area !== 9 && !district
  function clear() {
    if (!current) return
    current = null
    serviceWindow.enter(false)
    panel.hidden = true
    box.append(content, note)
    note.textContent = ''
    mode = ''
    originFrame = null
    for (const b of buttons.values()) b.classList.remove('talking')
  }
  function hint(t, text) {
    const tip = $('npcTip')
    tip.textContent = text
    tip.style.left = Math.max(14, Math.min(86, (100 * t.x) / plaza.width)) + '%'
    tip.style.top = (100 * (t.feet + 10)) / plaza.height + '%'
    tip.hidden = false
    clearTimeout(tipTimer)
    tipTimer = setTimeout(() => (tip.hidden = true), 3200)
  }
  function walkTo(t) {
    if (box.open || join.open || s.forced || !enabled()) return
    clear()
    approach(t)
  }
  function fairHit(x, y) {
    const booth = roles.find(t => t.role === 'quiz')
    // The roof and its shelves of prizes, then the two halves of the counter below.
    // Measured when the stall stood four to the right and ten lower.
    x += 4
    y += 10
    if (x < 1350 || x > 1540 || y < 66 || y > 244 || y > 150 + (x - 1350) / 1.6) return
    return { ...booth, requested: y < 150 ? 'rings' : x < 1444 ? 'challenge' : 'quiz' }
  }
  // Neighbours breathe, look around, shift their feet now and then and turn to a resident who comes near.
  // Everyone has a rhythm of their own, so the square never moves in step.
  let body
  function idle(t, i, turns) {
    // Turned to the middle of the square, along its paving.
    const rest = turns ? (t.x < plaza.width / 2 ? 5 : 4) : 0
    if (motionPreference?.matches) return { facing: rest, stride: 0, bob: 0 }
    const at = performance.now() / 1000 + i * 2.7
    const bob = at % 2.6 > 1.3 ? 1 : 0
    if (!turns) return { facing: 0, stride: 0, bob }
    const dx = pos.x - t.x
    if (Math.hypot(dx, pos.y - t.feet) < 120) return { facing: Math.abs(dx) < 14 ? 0 : facingOf(dx, pos.y - t.feet, true), stride: 0, bob }
    const beat = at % (11 + (i % 5))
    if (beat < 1.4) return { facing: 0, stride: 0, bob }
    if (beat > 2.2 && beat < 3.6) return { facing: 9 - rest, stride: 0, bob }
    if (beat > 6.5 && beat < 7.6) return { facing: rest, stride: Math.floor(beat * 4) % 2 ? 1 : -1, bob: 0 }
    return { facing: rest, stride: 0, bob }
  }
  // The feet stay on the ground while the rest sinks by one picture pixel. Returns how far it sank.
  const legs = () => (turned.able() ? 5 : 0)
  function stand(who, t, pose) {
    // As tall as a resident. Two sheets draw their person lower in the cell, so those are enlarged to match.
    const h = [16, 20].includes(who.sprite) ? 44 : 40, X = 40, FEET = 72, FINE = 4
    body ||= Object.assign(document.createElement('canvas'), { width: 80 * FINE, height: 78 * FINE })
    const b = body.getContext('2d')
    b.setTransform?.(FINE, 0, 0, FINE, 0, 0)
    b.clearRect(0, 0, 80, 78)
    if (!figure(b, { ...who, facing: pose.facing, stride: pose.stride }, X, FEET, h)) {
      player({ ...who, x: t.x, y: t.feet, name: '' })
      return 0
    }
    const low = FEET - Math.round((h * 6) / 32), sink = pose.bob * Math.round(h / 32)
    oval(t.x, t.feet, 11, 3, '#81432255')
    const smooth = c.imageSmoothingEnabled
    c.imageSmoothingEnabled = false
    c.drawImage(body, 0, low * FINE, 80 * FINE, (78 - low) * FINE, t.x - X, t.feet - FEET + low, 80, 78 - low)
    c.drawImage(body, 0, 0, 80 * FINE, low * FINE, t.x - X, t.feet - FEET + sink, 80, low)
    c.imageSmoothingEnabled = smooth
    return sink
  }
  function draw() {
    const spring = townSky.seasonOf(townSky.parts(gameNow()).month) === 'spring'
    const chief = s.roster.find((v) => v.id === s.chief)
    const host = guest()
    const size = (s.cfg?.npcFigure || 100) / 100
    // A sign stays inside the picture, even above a large neighbour of the top row.
    const signTop = (up, t, k) => (100 * Math.max(44, t.feet - (up === 49 ? up + legs() : up) * k)) / plaza.height + '%'
    for (const [i, t] of roles.entries()) {
      // Everybody but the keeper inside the fair grows from the feet, together with the things beside them.
      const thing = t.role === 'bulletin' || t.role === 'awards' || t.role === 'genie'
      const k = t.role === 'quiz' || thing ? 1 : size
      t.y = t.feet - (thing ? 50 : 28 * k)
      if (!thing) {
        t.w = Math.min(44, 25 * k)
        t.h = 32 * k
      }
      if (t.role === 'event') {
        const b = buttons.get(t.role)
        if (b) b.hidden = !host
        if (!host) {
          if (current?.role === 'event') clear()
          continue
        }
        t.label = host.name + ' · ' + host.job
        eventArt.stall(c, host, t.x - 96, t.feet - 18)
      } else t.label = townRules.npcLabel(s.npc, t.role)
      if (t.role === 'quiz') {
        t.label = spring ? 'Hội chợ Xuân' : 'Khu vui chơi'
        if (current?.role === 'quiz' && current.label !== t.label) {
          current.label = t.label
          if (current.pages.includes(panel.dataset.page)) $('npcName').textContent = t.label
        }
        propArt.fair(c, spring, false, motionPreference?.matches ? 0 : Date.now() + offset)
      }
      if (t.role === 'chief' && chief) t.label = 'TKP ' + chief.name
      if (t.role === 'daily' && s.claimed) t.label = townRules.npcName(s.npc, 'daily') + ' ✓'
      const who =
        t.role === 'chief' && chief ? { ...chief, name: '', sprite: undefined } : { sprite: t.sprite }
      if (t.role === 'zoo') { who.sprite = undefined; who.skin = 4 }
      if (t.role === 'tailor') { who.sprite = undefined; who.skin = 16 }
      if (t.role === 'salon') Object.assign(who, artist)
      if (t.role === 'event') { who.sprite = undefined; who.skin = host.skin }
      c.save()
      if (k !== 1) {
        c.translate(t.x, t.feet)
        c.scale(k, k)
        c.translate(-t.x, -t.feet)
      }
      // The hat and towel of the summer guest are drawn for the front only.
      const drawn = t.role === 'event' && host.drawn
      const pose = idle(t, i, !drawn)
      let sink = 0
      if (t.role === 'event' && host.art) eventArt.guest(c, t.x, t.feet)
      else if (t.role === 'awards') propArt.iso(c, 'podium', t.x, t.feet - 24)
      else if (t.role === 'genie') propArt.iso(c, 'genie', t.x, t.feet)
      else if (t.role !== 'bulletin') sink = stand(who, t, pose)
      if (drawn) eventArt.dress(c, t.x, t.feet + sink - legs(), 40 / 54)
      if (t.role === 'quiz') propArt.fair(c, spring, true, 0)
      if (t.role === 'petShop') {
        paintItem(c, 'gingerCat', t.x - 46, t.feet - 28, 30)
        paintItem(c, 'snowDog', t.x + 15, t.feet - 28, 30)
      }
      if (t.role === 'zoo') {
        paintItem(c, 'fox', t.x - 42, t.feet - 31, 32)
        paintItem(c, 'dinoLeaf', t.x + 12, t.feet - 31, 32)
      }
      // Their counter stands before them, on the side of the square they look to. It takes the place of loose things.
      const right = t.x < plaza.width / 2
      // The site of a landmark needs the room beside the architect.
      const busy = t.role === 'contractor' && townLandmark.site(s.landmarks)
      const counter = !busy && drawCounter(c, t.role, t.x + (right ? 19 : -19), t.feet + 7, 1.1, right)
      if (t.role === 'vet' && !counter) {
        r(t.x + 15, t.feet - 36, 18, 18, '#fff7df')
        r(t.x + 22, t.feet - 34, 4, 14, '#da3436')
        r(t.x + 17, t.feet - 29, 14, 4, '#da3436')
      }
      // Red band on the arm.
      if (t.role === 'daily' && !pose.facing) r(t.x - 10, t.feet - 13 + sink, 5, 3, '#da2a26')
      if(t.role==='supplier'&&!counter)homeDecor.icon(c,'planter',t.x+18,t.feet-35,36)
      if (t.role === 'contractor') {
        // Hard hat and a step ladder.
        const top = t.feet + sink - legs()
        r(t.x - 11, top - 34, 22, 4, '#7a4a0c')
        r(t.x - 9, top - 42, 18, 9, '#7a4a0c')
        r(t.x - 8, top - 41, 16, 7, '#ffc93a')
        r(t.x - 10, top - 34, 20, 2, '#ffdf6b')
        r(t.x - 2, top - 42, 4, 8, '#fff0a8')
        const now = townLandmark.site(s.landmarks)
        if (now) site(r, t.x + 38, t.feet, townLandmark.progress(now))
        else if (!counter) {
          for (const dx of [20, 33]) r(t.x + dx, t.feet - 44, 3, 45, '#8a5230')
          for (let dy = 38; dy > 0; dy -= 9) r(t.x + 20, t.feet - dy, 16, 3, '#c98e58')
        }
      }
      if (t.role === 'garage') paintItem(c, 'moto', t.x - 53, t.feet - 36, 40)
      // The top of the season hangs on her stand.
      if (t.role === 'tailor' && s.suitSeason) paintItem(c, s.suitSeason + 'Top', t.x - 47, t.feet - 34, 32)
      // A dressing table with an oval mirror and two pots of colour.
      if (t.role === 'salon' && !counter) {
        const x = t.x + 18, y = t.feet
        r(x + 3, y - 44, 18, 26, '#7a4a2a')
        r(x + 1, y - 40, 22, 18, '#7a4a2a')
        r(x + 5, y - 42, 14, 22, '#bfe6f2')
        r(x + 3, y - 38, 18, 14, '#bfe6f2')
        r(x + 6, y - 39, 4, 8, '#f4fdff')
        r(x - 1, y - 18, 26, 5, '#d9925a')
        r(x + 1, y - 13, 3, 13, '#8a5230')
        r(x + 20, y - 13, 3, 13, '#8a5230')
        r(x + 4, y - 13, 16, 6, '#b06f42')
        r(x + 1, y - 22, 5, 4, '#ff7fae')
        r(x + 18, y - 22, 5, 4, '#7a6cf0')
      }
      if (t.role === 'depot' && !counter) {
        paintItem(c, 'wood', t.x - 42, t.feet - 27, 30)
        paintItem(c, 'trash', t.x + 16, t.feet - 24, 22)
      }
      if (t.role === 'antique' && !counter) paintItem(c, 'pearl', t.x + 10, t.feet - 15, 17)
      if (t.role === 'registrar' && !counter) paintItem(c, 'flat', t.x + 10, t.feet - 15, 17)
      c.restore()
      let b = buttons.get(t.role)
      if (!b) {
        b = document.createElement('button')
        b.type = 'button'
        b.dataset.role = t.role
        b.style.left = (100 * t.x) / plaza.width + '%'
        if (t.role === 'quiz') {
          b.style.left = (100 * 1448) / plaza.width + '%'
          b.style.top = (100 * 52) / plaza.height + '%'
        }
        b.onclick = () => {
          b.blur()
          walkTo(t)
        }
        // The guest's name hangs over the stall, clear of the town's name board.
        if (t.role === 'event') b.style.left = (100 * (t.x - 96)) / plaza.width + '%'
        buttons.set(t.role, b)
        layer.append(b)
      }
      // Guests change during the day, so their sign moves with them: clear of a tall guest or the umbrella.
      if (t.role !== 'quiz') b.style.top = signTop(t.role === 'event' && (host.art || host.drawn) ? 112 : t.role === 'awards' ? 136 : t.role === 'bulletin' ? 116 : t.role === 'genie' ? 106 : 49, t, k)
      if (b.dataset.label !== t.label) {
        // Name over job, so long names do not cover the next neighbour.
        const [who, job] = t.label.split(' · ')
        b.dataset.label = t.label
        b.textContent = who
        if (job) {
          const small = document.createElement('small')
          small.textContent = job
          b.append(small)
        }
      }
      b.classList.toggle('headed', destination?.target?.role === t.role)
      b.classList.toggle('ready', distanceTo(t) < 37)
      const gift = s.me.event?.id === host?.id ? s.me.event?.gift : null
      b.classList.toggle('pending', (t.role === 'daily' && !s.claimed) || (t.role === 'event' && gift !== s.date))
    }
    if (current?.role === 'chief' && previousChief !== s.chief) clear()
    previousChief = s.chief
  }
  function open(t) {
    if (!enabled() || s.forced || distanceTo(t) > 45) return
    clear()
    const tour = s.me.welcome
    if (
      tour && (t.role !== 'daily' || s.claimed) && townRules.npcs[t.role] &&
      tour.met.length < townRules.welcomeMeets && !tour.met.includes(t.role)
    )
      api('meet', { role: t.role })
    if (t.role === 'daily') {
      // The roll call comes first and by itself, the window with the work opens either way.
      if (!s.claimed && !notifying) {
        notifying = true
        api('daily').then((v) => {
          notifying = false
          if (enabled()) hint(t, v?.feedback || 'Kiểm tra lại điểm danh nhé.')
        })
      }
    }
    if (
      s.level === 'social' &&
      ['event', 'supplier','garage', 'depot', 'tailor', 'salon', 'petShop', 'genie', 'zoo', 'vet', 'shop', 'antique', 'mail', 'lottery', 'music'].includes(
        t.role,
      )
    ) {
      hint(t, 'Bạn cần thuê hoặc mua nhà để tham gia.')
      return
    }
    mount(t)
    activate(t.role === 'quiz' && s.level === 'social' ? 'quiz' : t.pages.includes(t.requested) ? t.requested : t.pages[0])
  }
  function mount(t) {
    current = t
    buttons.get(t.role)?.classList.add('talking')
    const head = $('npcName')
    head.textContent = t.label
    const self = (role, usual) => (s.npc?.[role] ? townRules.npcSelf(s.npc, role) : usual)
    const upper = (text) => text[0].toUpperCase() + text.slice(1)
    $('npcGreeting').textContent = t.greeting ||
      {
        garage: 'Xe hỏng thì sửa, thú mệt thì chăm. Cứ mang qua ' + self('garage', 'chú') + ' nhé!',
        depot: upper(self('depot', 'bác')) + ' trả tem ngay. Kỷ vật có chữ ký được cộng thêm tiền đấy!',
        tailor: 'Mỗi mùa ' + self('tailor', 'chị') + ' chỉ may đúng một bộ. Đủ 7 món từ mũ tới xe là cả phố phải ngoái nhìn!',
        salon: 'Đổi màu tóc hay màu mắt thử xem? Thử thoải mái, ưng rồi hãy trả tem!',
        genie: 'Vì sao con đến đây? Ném xuống giếng ba món, ta sẽ trao lại cho con một món.',
        petShop: 'Đón một bé về nhà, chọn thức ăn hoặc thử đường đua nhé!',
        event: guest()?.greeting,
        zoo: 'Mời bạn xem xiếc! Bạn cũng có thể gửi bé lên sân khấu.',
        vet: 'Để ' + self('vet', 'bác') + ' khám cho bé đi cùng bạn nhé.',
        awards: 'Mỗi thứ Hai trao giải một lần. Ba người đầu mỗi hạng mục được lên bục!',
        contractor: 'Biển hiệu, băng rôn, ghế đá, đèn đường của phố cứ để ' + self('contractor', 'tôi') + ' lo!',
        shop: 'Cần gì cứ chọn nhé, ' + self('shop', 'cô') + ' bỏ thẳng vào túi cho!',
        registrar: 'Đổi tên, khai sinh nhật hay đăng ký kết hôn đây?',
        bulletin: 'Tin mới của cả phố đều dán ở đây.',
        chief: s.chief
          ? 'Mời bạn xem chính sách và góp ý cho tôi.'
          : 'Chưa có người đắc cử trong nhiệm kỳ này.',
        police: 'Có thắc mắc về biên bản, cứ nói ' + self('police', 'chú') + ' nghe.',
        homes: 'Mua, thuê hay đấu giá nhà đều ở đây nhé!',
        daily: 'Điểm danh xong thì chọn một việc giúp xóm nhé. Làm xong có tem!',
        mail: 'Tìm ai trong danh bạ, hay gửi thư cho ai đây?',
        quiz: townRules.npcName(s.npc,'quiz') + ' mời bạn thử tài! Chọn một trò ở quầy nhé.',
        antique: 'Có hộp cần mở, đồ bị phong ấn hay món muốn đấu giá thì ghé ' + self('antique', 'chú') + '.',
        stage: 'Nơi mở tiệc sinh nhật và họp khu phố.',
        party: 'Kéo ghế ngồi chơi, bánh kẹo có sẵn trên bàn nhé!',
        desk: 'Bấm một việc, bạn sẽ tự đi đến đúng người phụ trách.',
      }[t.role] || ''
    const tabsNode = $('streetTabs')
    tabsNode.replaceChildren()
    const list = t.tabs || t.pages.map((page) => ({ page }))
    // One page needs no tab indoors.
    if (!t.tabs || list.length > 1) for (const { page, id, label } of list) {
      const b = document.createElement('button')
      b.textContent = label || tabs[page] || page
      if (id != null) b.dataset.of = id
      if (t.role === 'quiz' && s.level === 'social' && page !== 'quiz') b.disabled = true
      b.dataset.page = page
      b.onclick = () => activate(page, id)
      tabsNode.append(b)
    }
    panel.append(content, note)
    panel.hidden = false
    panel.dataset.role = t.role
    panel.classList.toggle('upper', t.y > 350)
    panel.classList.toggle('east', t.x < plaza.width / 2)
    serviceWindow.enter(true, t.role)
  }
  function tray(key, label) {
    if (current?.role === key || owns(key)) return
    clear()
    mount({ role: key, label, pages: [], x: pos.x, y: pos.y })
  }
  // The window of a place on the map, opened by its counter.
  function enterPlace(i) {
    const place = indoors() && !s.forced && townPlaces.place(i, lotIds[i])
    if (!place) return false
    clear()
    if (box.open) box.close()
    const pages = [...new Set(place.tabs.map((t) => t.page))]
    mount({ ...place, role: 'place' + i, label: sites[i], pages, x: plaza.width / 4, y: plaza.height })
    activate(place.tabs[0].page, place.tabs[0].id)
    return true
  }
  function activate(page, id) {
    const plain = page === 'quiz' && !s.live
    if (plain) showPlace('quiz')
    else townUI.show(page, id ?? current?.focusItem)
    if (plain) mark(page)
    content.scrollTop = 0
  }
  // Pages opened from inside a window can belong to somebody else, so the header names what is shown.
  function mark(page, heading, id) {
    const same = [...$('streetTabs').children].filter((b) => page === b.dataset.page)
    // Two tabs may share a page, such as this house and the other houses.
    const on = same.find((b) => (b.dataset.of ?? '') === String(id ?? '')) || same.find((b) => !b.dataset.of) || same[0]
    for (const b of $('streetTabs').children) b.classList.toggle('selected', b === on)
    if (!current) return
    const own = current.pages.includes(page)
    $('npcName').textContent = (own ? current.label : heading) || current.label
    $('npcGreeting').hidden = !own && current.role !== page
    panel.dataset.page = page
  }
  // The first page of a window, where "back" has nowhere to go.
  function root(page) {
    return page === 'desk' || owns(page)
  }
  const owns = (page) => !!current?.pages.includes(page)
  // A window that belongs to a neighbour or a stall, unlike the bag or the town book.
  const atNPC = () => !!current?.pages.length
  const keeper = (page) =>
    page === 'party' ? 'bàn tiệc' : page === 'meeting' ? 'sân khấu' : page.startsWith('event') ? guest()?.name || 'khách mời sự kiện' : townRules.npcInline(s.npc, roles.find((v) => v.pages.includes(page)).role)
  function interactObject(t) {
    const role = { post: 'bulletin', lotto: 'lottery', music: 'music', party: 'party', stage: 'stage' }[t.id]
    if (!role) return false
    open({
      ...t,
      role,
      label: sceneTitles[t.id],
      pages:
        role === 'bulletin'
          ? roles.find((v) => v.role === 'bulletin').pages
          : role === 'lottery'
            ? ['lottery', 'loto']
            : role === 'stage' ? ['meeting'] : [role],
    })
    return true
  }
  function route(page, focusItem) {
    if (!enabled() || s.forced) return false
    const t = present().find((v) => v.pages.includes(page)) || present().find((v) => v.role === page)
    const target =
      t ||
      targets().find(
        (x) => ({ lottery: 'lotto', loto: 'lotto', music: 'music', party: 'party', meeting: 'stage' })[page] === x.id,
      )
    if (!target || (target.role === current?.role && target.role)) return false
    if (box.open) box.close()
    clear()
    approach({ ...target, requested: page, focusItem })
    return true
  }
  function isOpen() {
    return current !== null && !panel.hidden
  }
  function reset() {
    clear()
    $('npcTip').hidden = true
    clearTimeout(tipTimer)
  }
  return { artist, draw, fairHit, get roles() { return present() }, tabs, owns, atNPC, keeper, tray, open, clear, reset, mark, interactObject, route, isOpen, root, enabled, indoors, enterPlace, hint }
})()
