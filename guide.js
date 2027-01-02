// The player's guide: short cards by subject, each with a picture made of the game's own art.
// Numbers come from the settings of the town, so the words stay true when the GM changes them.
const townGuide = (() => {
  const R = townRules, W = townWonder
  let ui, open = 'start'
  const box = (cls) => { const node = document.createElement('div'); node.className = cls; return node }
  // One picture with a word below it. what: an item key, [key, grade, stars], '#name' of the game bar, or a node.
  function piece(what, word) {
    const cell = box('guidePiece'), slot = ui.el(cell, 'span', undefined, 'guideSlot')
    const [k, grade = 0, star = 0] = Array.isArray(what) ? what : [what]
    if (k instanceof Node) slot.append(k)
    else if (k[0] === '#') slot.append(hudIcon(k.slice(1)))
    else {
      slot.append(itemIcon(k, 38, grade))
      if (R.goods[k]?.[4]) slot.style.setProperty('--quality', grade ? R.colors[grade] : '#b9a78c')
      if (star) ui.el(slot, 'span', '★'.repeat(star), 'guideStar')
    }
    if (word) ui.el(cell, 'small', word)
    return cell
  }
  // Pieces in a line. Words of one sign stand between them.
  function flow(...parts) {
    const line = box('guideFlow')
    for (const v of parts) typeof v === 'string' && v.length === 1 ? ui.el(line, 'i', v) : line.append(v instanceof Node ? v : piece(...v))
    return line
  }
  const keys = (...list) => { const line = box('guideKeys'); for (const v of list) ui.el(line, 'kbd', v); return line }
  function canvas(w, h, paint, name) {
    const node = document.createElement('canvas')
    node.width = w
    node.height = h
    node.className = 'guideShot'
    node.setAttribute('role', 'img')
    node.setAttribute('aria-label', name)
    const g = node.getContext('2d')
    // Pictures may still be loading when the page opens.
    const draw = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.clearRect(0, 0, w, h); paint(g) }
    draw()
    for (const ms of [300, 1200]) setTimeout(() => node.isConnected && draw(), ms)
    return node
  }
  const game = (key, name) => canvas(320, 180, (g) => centerArt.draw(g, 0, { key, round: { seed: 11 }, log: [], ms: 6000 }), name)
  const face = (role) => ui.bust({ sprite: squareLife.roles.find((t) => t.role === role)?.sprite || 0 })
  const well = () => canvas(64, 72, (g) => wonderUI.wellSprite(g, 32, 70, 0), 'Giếng Thần')
  const tem = (n) => ui.exactTem(n)

  // [name, picture on the tab, cards]. A card: title, picture, lines, page to open.
  const parts = {
    start: ['Bắt đầu', 'go', (c) => [
      ['Đi lại', () => keys('W', 'A', 'S', 'D', 'E'), ['Bấm W A S D, phím mũi tên hoặc chạm vào chỗ muốn đến.', 'Đứng gần hàng xóm hoặc đồ vật, bấm E để mở.', 'Bấm Esc để đóng cửa sổ.']],
      ['Tìm chỗ ở', () => flow([face('homes'), 'Nhà đất'], '→', ['#house', 'Phòng của bạn']), ['Có chỗ ở mới vào sân chơi được.', 'Thuê phòng theo ngày ở Nhà đất. Bật tự gia hạn để khỏi quên.'], 'homes'],
      ['Việc mỗi ngày', () => flow(['#daily', 'Điểm danh'], ['#work', 'Việc chung'], ['#game', 'Trò chơi']), ['Mở Nhiệm vụ để xem hôm nay còn việc gì.', 'Bấm Đi để nhân vật tự chạy tới chỗ làm.'], 'quests'],
      ['Các nút phía dưới', () => flow(['#quests', 'Nhiệm vụ'], ['#inbox', 'Hộp thư'], ['#bag', 'Nhân vật'], ['#desk', 'Sổ phố'], ['#map', 'Bản đồ']), ['Nhân vật: túi đồ và chỉ số.', 'Sổ phố: tìm việc hoặc tìm người, bấm là tự chạy tới.', 'Bản đồ: ra khỏi sân để thăm nơi khác.']],
    ]],
    money: ['Kiếm tem', 'purse', (c) => [
      ['Ở trong phố', () => flow(['#calendar', c.onlineMinutes + ' phút'], '→', ['tem', '1 tem']), ['Cứ ' + c.onlineMinutes + ' phút online được 1 tem.', 'Ăn quà vặt để nhận gấp đôi trong ít phút.'], 'shop'],
      ['Điểm danh, công ích', () => flow([face('daily'), 'Trực Ban'], '→', ['tem', '+' + c.daily], ['#work', 'Công ích'], '→', ['tem', '+' + c.work]), ['Điểm danh mỗi ngày: ' + tem(c.daily) + '.', 'Công ích cũng ở Trực Ban: ' + tem(c.work) + ' mỗi lượt, ' + c.workTurns + ' lượt mỗi ngày.']],
      ['Bán đồ thừa', () => flow(['watch', 'Đồ thừa'], '→', [face('depot'), 'Vựa đồ cũ'], '→', ['tem', 'Tem']), ['Vựa đồ cũ mua ngay nhưng giá thấp.', 'Chợ: bạn tự đặt giá và chờ người mua.', 'Đấu giá ở tiệm Đồ cổ cho món quý.'], 'depot'],
      ['Vé số', () => flow(['#ticket', '3 chữ số'], '→', ['tem', 'Giải lớn']), ['Mỗi vé ' + tem(c.ticket) + ', quay một kỳ mỗi ngày.', 'Đúng 2 số: ' + tem(c.lottoSmall) + '. Đúng cả 3 số: chia giải lớn.'], 'lottery'],
    ]],
    hero: ['Nhân vật và đồ', 'bag', (c) => [
      ['Năm chỉ số', () => flow(...R.tonics.map((k, i) => [k, R.stats[i]])), ['May mắn: mở hộp, dung hợp, tránh sét. Sức mạnh: ẩu đả, công ích nhanh.', 'Trí tuệ: giải đố, nuôi thú. Nhanh nhẹn: chạy nhanh.', 'Khéo léo: bắt thú, né đòn, ném vòng.'], 'bag'],
      ['Sáu phẩm chất', () => flow(...R.grades.map((name, i) => [['shirt', i], name])), ['Nhìn màu viền: đỏ là Thần thoại, quý nhất.', 'Phẩm cao thì cộng nhiều chỉ số hơn và bán được giá hơn.']],
      ['Mặc đồ', () => flow(['hat', 'Mũ'], ['shirt', 'Áo'], ['shoes', 'Giày'], ['pack', 'Lưng'], ['guitar', 'Tay']), ['Mở Nhân vật, chọn món rồi bấm Mặc.', 'Đồ mặc cộng chỉ số và hiện trên người.'], 'fashion'],
      ['Dòng bị phong ấn', () => flow([['crown', 3], 'Đồ có ấn'], '→', [face('antique'), 'Đồ cổ'], '→', [['crown', 3], 'Hiện dòng ẩn']), ['Đồ mặc có thể mang dòng ẩn, chưa giải thì chưa có hiệu lực.', 'Giải phong ấn ở tiệm Đồ cổ để biết đó là dòng gì.', 'Thất bại chỉ mất phí, món đồ vẫn nguyên.'], 'unseal'],
      ['Hộp sự kiện', () => flow(['boxNoel', 'Noel'], ['boxTet', 'Tết'], ['boxMoon', 'Trung thu'], ['boxWeen', 'Halloween']), ['Lần điểm danh đầu của dịp lễ chắc chắn có, các ngày sau thì tuỳ may mắn.', 'Chơi với khách mời cũng có thể nhận.', 'Mở ra thú cưng và đồ của dịp đó, không cần chìa.']],
      ['Chìa khoá', () => flow(...R.keyKinds.map((k, i) => [k, ['Đồng', 'Bạc', 'Vàng', 'Bạch kim', 'Kim cương'][i]])), ['Có khi điểm danh, đào cát, bới rác, thắng trò chơi.', 'Tạp hoá có trưng nhưng không bán.', 'Ba chìa giống nhau dung hợp thành chìa bậc trên.'], 'fuse'],
      ['Mở hộp bí ẩn', () => flow(['diamond', 'Hộp'], '+', ['keyDiamond', 'Chìa'], '→', [['gem', 3], 'Quà']), ['Thắng trò chơi có thể ra hộp đồng, bạc, vàng.', 'Dẫn đầu trò giữa sân cả tuần được hộp bạch kim, cả tháng được hộp kim cương.', 'Có chìa cùng loại thì mở miễn phí, không có thì giám định ở tiệm Đồ cổ, có phí.'], 'antique'],
      ['Vật phẩm siêu hiếm', () => flow(...R.relics.map((k) => [[k, 5]])), ['Có trong hộp vàng, hố cát, Giếng Thần hoặc rơi ở sân.', 'Mỗi món một sức mạnh riêng. Đeo đủ 5 món có hào quang.']],
      ['Túi đầy', () => flow(['#bag', 'Đầy'], '→', ['tem', tem(c.bagGrow)], '→', ['#bag', 'Rộng hơn']), ['Bấm Nới túi trong Nhân vật để có thêm chỗ.', 'Mỗi ngăn nới được tới ' + R.bagMax + ' ô. Giá gấp đôi trong ' + R.bagSteps + ' lần đầu, sau đó giữ nguyên.'], 'bag'],
    ]],
    pets: ['Thú cưng', 'pet', (c) => [
      ['Bắt ở công viên', () => flow(['lasso', 'Dây thừng'], '+', ['fox', 'Bé hoang'], '→', ['#heart', 'Về nhà']), ['Mua dây thừng ở Tạp hóa, giá ' + tem(c.lassoPrice) + '.', 'Vào Công viên trên bản đồ, chạm vào một bé rồi thả dây.', 'Khéo léo cao thì dễ bắt hơn.'], 'shop'],
      ['Đập trứng', () => flow(...R.eggs.map((k) => [k, tem(R.goods[k][2])]), '→', ['dinoRose', 'Thú con']), ['Mua trứng ở Tiệm thú cưng, gõ búa 3 lần là nở.', 'Trứng đắt hơn dễ ra thú quý hơn.'], 'eggs'],
      ['Chăm sóc', () => flow(['kibble', 'Hạt'], ['pate', 'Pa-tê'], ['petMilk', 'Sữa'], '→', ['cat', 'Lên cấp']), ['Cho ăn để tăng kinh nghiệm và hồi sức khỏe.', 'Bé yếu thì đưa đến Bác sĩ thú y, phí ' + tem(townLandmark.off(c.vetFee, s.landmarks, 'vet')) + '.'], 'petCare'],
      ['Dẫn theo và thi đấu', () => flow(['redFox', 'Bé đi cùng'], '→', ['#exercise', 'Đua'], '→', ['tem', 'Thưởng']), ['Mỗi lần dẫn một bé. Bé cộng chỉ số cho bạn.', 'Thi đấu ở Tiệm thú cưng, bé mất sức sau mỗi trận.'], 'petRace'],
    ]],
    well: ['Giếng Thần', 'splash', (c) => [
      ['Dung hợp', () => flow([['shirt', 1], 'Món chính'], '+', [['shirt', 0], (c.fuseWear - 1) + ' món kèm'], '→', [['shirt', 1, 1], 'Thêm sao']), ['Món kèm phải cùng loại, không cao hơn món chính. Hũ xương cá thay được món kèm.', 'Đồ mặc cần ' + c.fuseWear + ' món, thú cưng và xe ' + c.fusePets + ' món, các thứ khác 3 món.', 'Món chính được nâng, món kèm mất đi.'], 'fuse'],
      ['Phân rã', () => flow([['shirt', 2], 'Đồ dư'], '→', [['shirt', 1], 'Hạ 1 phẩm'], '+', ['fishBone', '3 hũ']), ['Tách đồ mặc hoặc xe từ phẩm Tốt trở lên, không mất phí.', 'Hũ xương cá dùng làm nguyên liệu dung hợp và hiến tế.'], 'split'],
      ['Thứ tự lên bậc', () => flow([['shirt', 0]], '→', [['shirt', 0, 1]], '→', [['shirt', 0, 2]], '→', [['shirt', 0, 3]], '→', [['shirt', 1], R.grades[1]]), ['Đủ 3 sao thì lần sau lên phẩm kế tiếp.', 'Mỗi sao cộng thêm sức mạnh và không mất khi lên phẩm.']],
      ['Khi thất bại', () => flow([['fox', 1, 2], 'Vẫn còn'], [['fox', 1], 'Mất'], [['fox', 1], 'Mất'], ['tem', 'Mất phí']), ['Món chính luôn an toàn, không tụt sao.', 'Phẩm và sao càng cao thì càng khó. Tỉ lệ hiện trước khi ném.']],
      ['Cỏ may mắn', () => flow(...Object.entries(R.clovers).map(([k, n]) => [k, '+' + n + '%'])), ['Ném kèm một ngọn để tăng tỉ lệ thành công.', 'Chỉ số May mắn cũng giúp: 100 điểm thêm ' + c.fuseLuck + '%.'], 'shop'],
      ['Hiến tế', () => flow(['watch'], '+', ['hat'], '+', ['apple'], '→', [well(), 'Giếng'], '→', ['#gift', 'Ngẫu nhiên']), ['Ném 3 món bất kỳ để đổi lấy 1 món ngẫu nhiên. Thiếu thì thêm hũ xương cá.', 'Đồ ném xuống càng quý thì quà càng quý.', '3 bé thú đổi được 1 bé thú khác.'], 'offer'],
    ]],
    games: ['Trò chơi', 'game', (c) => [
      ['Hái lộc · dịp Tết', () => game('mai', 'Hái lộc đầu xuân'), ['Chạm vào lộc trước khi biến mất, tránh pháo.', 'Trò giữa sân đổi theo dịp lễ, mỗi sao ' + tem(c.centerStar) + '.']],
      ['Bắn súng nước · hội hè', () => game('pool', 'Bắn súng nước'), ['Bắn trúng vịt đang bơi, tránh cua.']],
      ['Nướng bánh · Trung thu', () => game('fire', 'Nướng bánh đêm trại'), ['Lấy bánh khi kim vào vùng xanh.']],
      ['Xếp tháp quà · Giáng sinh', () => game('pine', 'Xếp tháp quà'), ['Chạm để thả hộp. Thả càng khít càng nhiều điểm.', c.wellTurns + ' lượt chung mỗi ngày. Có bảng dẫn đầu tuần, tháng, năm.']],
      ['Quanh sân', () => flow(['#dig', 'Đào cát'], ['#recycle', 'Phân loại rác'], ['#plant', 'Hứng hoa']), ['Chạm vào hố cát, thùng rác hoặc cây phượng để chơi.', 'Mỗi trò có vài lượt nhận quà mỗi ngày.']],
      ['Khu vui chơi', () => flow(['#target', 'Ném vòng'], ['#memory', 'Nhớ nhanh'], ['#game', 'Đố vui']), ['Ở góc phải phía trên sân.', 'Nhớ nhanh cho lễ vật cưới, đố vui cho tem.']],
      ['Ngày lễ', () => flow(['santaPal', 'Giáng sinh'], ['zodDragon', 'Tết'], ['jadeRabbit', 'Trung thu'], ['ghostPal', 'Halloween']), ['Đến lễ, sân có khách mời, quà và thú riêng.', 'Gom đủ bộ sưu tập để nhận thưởng lớn.']],
    ]],
    home: ['Nhà cửa', 'house', (c) => [
      ['Mua nhà', () => flow(['#house', 'Căn hộ ' + R.compactTem(c.flat)], ['#house', 'Nhà ' + R.compactTem(c.house)], ['#house', 'Biệt thự ' + R.compactTem(c.villa)]), ['Mỗi người sở hữu một nhà.', 'Lên nhà lớn hơn chỉ cần bù phần chênh lệch.'], 'homes'],
      ['Cho thuê phòng', () => flow(['#house', 'Nhà của bạn'], '→', ['#person', 'Khách thuê'], '→', ['tem', 'Tiền phòng']), ['Nhà riêng, biệt thự có phòng cho thuê.', 'Bạn tự đặt giá, khách trả theo ngày.']],
      ['Trang trí', () => flow(['bed', 'Giường'], ['sofa', 'Sofa'], ['aquarium', 'Bể cá'], ['rugRound', 'Thảm']), ['Mua ở Cửa hàng vật tư.', 'Kéo để dời, bấm Xoay để đổi hướng, tự lưu.'], 'indoor'],
    ]],
    town: ['Hàng xóm', 'friends', (c) => [
      ['Kết bạn', () => flow(['#person', 'Bạn'], ['#heart', 'Thả tim'], ['#person', 'Hàng xóm']), ['Chạm vào một người để mở hồ sơ, rồi kết bạn, thả tim hoặc gửi thư.', 'Cùng làm việc với bạn bè được thêm tem và tim.'], 'friends'],
      ['Tặng quà', () => flow(['rose', 'Hoa'], '→', ['#gift', 'Gói quà'], '→', ['#inbox', 'Hộp thư']), ['Chọn món trong túi rồi chuyển cho cư dân.', 'Hoa được tặng hiện trong hồ sơ người nhận.']],
      ['Kết hôn', () => flow(...R.vows.map((k) => [k, R.goods[k][0]])), ['Gom đủ 5 lễ vật và mời ' + c.inviteCount + ' khách.', 'Nộp đơn ở Hộ tịch, lệ phí ' + tem(c.marriage) + '.'], 'family'],
      ['Trêu nhau', () => flow(['iceBall', 'Bóng băng'], ['glue', 'Keo dán'], '→', ['#police', 'Thẻ vàng'], '→', ['#plant', 'Trại']), ['Mua đồ nghịch ở Tạp hóa rồi ném hàng xóm.', 'Mỗi lần được 1 thẻ vàng, đủ ' + c.cardLimit + ' thẻ phải vào trại tưới cây.']],
      ['Khu phố trưởng', () => flow(['#ballot', 'Bỏ phiếu'], '→', ['#tour', 'Trưởng phố'], '→', ['#house', 'Landmark']), ['Cả phố bầu người đứng đầu mỗi tháng.', 'Trưởng phố chọn landmark, cả phố cùng xây và cùng hưởng buff.'], 'landmarks'],
      ['Quảng trường lễ hội', () => flow(['santaPal', 'Giáng sinh'], ['zodDragon', 'Tết'], ['jadeRabbit', 'Trung thu'], ['#gift', 'Góp món'], '→', ['tem', 'Quà chung']), ['Mỗi ngày góp ' + c.festivalTurns + ' món, quảng trường đổi theo từng dịp lễ.', 'Cả phố đủ mốc thì ai góp cũng có quà.']],
      ['Vườn chung', () => flow(['#plant', 'Gieo hạt'], '→', ['#friends', 'Hàng xóm tưới'], '→', ['tem', 'Thu hoạch']), ['Mỗi người một luống. Càng nhiều người tưới, cây càng mau lớn.', 'Tưới giúp mỗi lượt được ' + c.gardenWage + ' tem, ngày ' + c.gardenTurns + ' lượt.']],
      ['Xây landmark', () => flow(['#tour', 'Khởi công'], '→', ['#gift', 'Góp tem'], ['#work', 'Góp công'], '→', ['#house', 'Khánh thành']), ['Mỗi nhiệm kỳ, khu phố trưởng được chọn landmark ' + c.landmarkPicks + ' lần, bấm vào ô đất giữa bản đồ.', 'Góp tem, vật liệu hoặc công: chơi trò xây 30 giây hay làm ca ' + c.landmarkShift + ' phút.', 'Mỗi cấp thêm một buff cho cả phố. Giải câu đố ẩn thì mở buff đặc biệt.'], 'landmarks'],
    ]],
  }
  function page(p, kit) {
    ui = kit
    p.classList.add('guide')
    const tabs = ui.el(p, 'div', undefined, 'guideTabs')
    for (const [key, [name, icon]] of Object.entries(parts)) {
      const tab = ui.button(tabs, '', () => { open = key; ui.show('guide') }, key === open ? 'kpMain' : '')
      tab.append(hudIcon(icon))
      ui.el(tab, 'span', name)
      tab.setAttribute('aria-pressed', String(key === open))
    }
    const grid = ui.el(p, 'div', undefined, 'guideGrid')
    for (const [title, picture, lines, go] of parts[open][2](s.cfg)) {
      const card = ui.el(grid, 'article', undefined, 'guideCard')
      const frame = ui.el(card, 'div', undefined, 'guidePicture')
      frame.append(picture())
      ui.el(card, 'h3', title)
      const list = ui.el(card, 'ul')
      for (const v of lines) ui.el(list, 'li', v)
      if (go) ui.link(card, go, null, 'Mở ' + (squareLife.tabs[go] || { bag: 'Nhân vật', quests: 'Nhiệm vụ' }[go]))
    }
  }
  return { parts, pages: { guide: page } }
})()
