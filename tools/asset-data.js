// Build metadata from the same ordered lists as the renderer. No browser or save file needed.
const path = require('path')
const fs = require('fs')
const R = require('../rules'), commons = require('../commons')
const { hosts } = require('../events'), { centerIsoData: centers } = require('../center-iso-data')
const root = path.resolve(__dirname, '..')
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8')
const slug = (value) =>
  String(value)
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
const walk = { cell: [32, 32], rows: ['down', 'left', 'right', 'up'], idle: 1, steps: [0, 1, 2, 1] }
const tags = {
  pet: 'thú cưng pet animal đồng hành',
  skin: 'ngoại hình skin nhân vật',
  resident: 'cư dân player character áo',
  portrait: 'chân dung avatar profile',
  npc: 'nhân vật npc',
  outfit: 'thời trang quần áo wearable layer',
  furniture: 'nội thất trang trí nhà furniture',
  outside: 'ngoại thất sân khu phố outdoor decoration',
  item: 'vật phẩm icon inventory',
  shelf: 'tạp hóa cửa hàng shop icon',
  award: 'huy chương',
  drink: 'nước tăng lực potion animated',
  chest: 'hộp giám định chest box',
  hall: 'sảnh phòng interior background',
  landmark: 'địa điểm building map icon',
  festival: 'sự kiện lễ hội collectible',
  park: 'công viên sở thú zoo park',
  tree: 'cây tree cảnh vật',
  vehicle: 'phương tiện di chuyển xe vehicle',
  relic: 'siêu hiếm relic',
  gear: 'trang bị cầm tay sau lưng gear',
  hud: 'biểu tượng giao diện gỗ icon ui',
  scene: 'bối cảnh background',
  preview: 'tham khảo minh họa preview',
}
const labels = {
  thread: 'cưới marriage wedding thread',
  scissors: 'ly hôn divorce scissors',
  betel: 'lễ vật cưới wedding betel',
  ring: 'hôn nhân wedding ring',
  pastry: 'lễ vật cưới wedding cake',
  tea: 'lễ vật cưới wedding tea',
  candles: 'lễ vật cưới wedding candles',
  pcDesk: 'computer desk máy vi tính',
  studyDesk: 'writing desk bàn học',
  swivelChair: 'office chair ghế văn phòng',
  coffeeBar: 'coffee maker',
  washBasin: 'sink',
  waterCooler: 'water dispenser',
  fileCabinet: 'filing cabinet',
  starLantern: 'đèn ông sao lantern trung thu',
  flashlight: 'đèn pin torch',
  minerHat: 'mũ thợ mỏ helmet headlamp',
  fox: 'thu phục bắt thú tamer',
  dinoLeaf: 'thu phục bắt thú tamer',
  lasso: 'rope bắt thú thu phục',
  santaHat: 'christmas giáng sinh',
  hen: 'chicken',
  rooster: 'chicken con gà',
  pig: 'con heo lợn',
  horse: 'con ngựa',
  buffalo: 'con trâu',
  dogRide: 'con chó dog',
  cyclo: 'xich lo',
  paperPlane: 'paper plane airplane',
  cloud: 'đám mây',
  moon: 'trung thu moon festival',
  tet: 'tết mùa xuân lunar new year',
  ween: 'halloween',
  noel: 'giáng sinh christmas mùa đông',
}
function metadata(library) {
  const rows = []
  const art = read('art.js')
  const sites = JSON.parse(
    read('district.js')
      .match(/const sites=(\[.*?\])/)[1]
      .replaceAll("'", '"'),
  )
  const list = (key) => art.match(new RegExp('const ' + key + " =\\s*'([^']+)'\\.split"))[1].split(' ')
  function add(kind, key, name, file, rect, source, render, extra = '', animation) {
    const id =
      kind +
      '/' +
      slug(key) +
      (['resident', 'npc', 'skin', 'landmark', 'hall', 'festival'].includes(kind) ? '-' + slug(name) : '')
    const tagsList = [
      ...new Set(slug([tags[kind], key, name, labels[key], extra].filter(Boolean).join(' ')).split('-')),
    ]
    rows.push({
      id,
      key,
      name,
      tags: tagsList,
      source,
      render,
      ...(file ? { file: 'assets/retro/' + file + '.png', rect } : {}),
      ...(animation ? { animation } : {}),
    })
  }
  function grid(kind, keys, file, cols, w, h, source, render, animation, extra) {
    keys.forEach((entry, i) => {
      const [key, name] = Array.isArray(entry)
        ? entry
        : [entry, R.goods[entry]?.[0] || R.supplies[entry]?.[0]]
      add(
        kind,
        key,
        name,
        file,
        [(i % cols) * w, Math.floor(i / cols) * h, w, h],
        typeof source === 'function' ? source(i) : source,
        render,
        typeof extra === 'function' ? extra(i) : extra,
        animation,
      )
    })
  }
  const { medalTitles, medalRect } = require('../achievements')
  const engraved = new Map(require('./medal-patterns').map(([title, key]) => [title, key]))
  medalTitles(R, require('../events')).forEach((title, index) => {
    for (let rank = 1; rank <= 5; rank++)
      add('award', engraved.get(title) + '-' + rank, title + ' · ' + R.rankName(title, rank), 'medals', medalRect(index, rank),
        'hapitown', 'art.js#paintItem', 'huy chương thành tích danh hiệu medal ' + (R.ladders[title]?.[rank] || ''))
  })
  for (const [group, names, y, keys] of [
    ['category', R.bags, 64, ['items', 'fashion', 'medals', 'pets', 'vehicles', 'materials', 'property']],
    ['stat', R.stats, 80, ['luck', 'strength', 'intelligence', 'agility', 'dexterity']],
  ])
    names.forEach((name, i) =>
      add(
        group,
        keys[i],
        name,
        'shelf',
        [i * 16, y, 16, 16],
        'hapitown',
        'art.js#characterIcon',
        group === 'stat' ? 'chỉ số nhân vật' : 'túi hành trang',
      ),
    )
  const numbered = (names) => names.map((name, i) => [String(i + 1).padStart(2, '0'), name])
  const petSource = (i) =>
    i > 29
      ? 'hapitown'
      : i < 6
      ? 'pipoya-32'
      : i < 14
        ? 'minifolks-forest'
        : i < 18
          ? 'dino-characters'
          : i < 22
            ? 'chicken'
            : i < 25
              ? 'tiny-hero'
              : i === 25
                ? 'cat'
                : i === 26
                  ? 'fox'
                  : 'basic-vermin'
  grid(
    'pet',
    R.pets,
    'pets',
    R.pets.length,
    96,
    128,
    petSource,
    'art.js#paintItem · ui.js#drawCompanion',
    walk,
    (i) => (i > 29 ? 'thú sự kiện ' + R.festiveNames[R.festive[R.pets[i]][3]] : i < 6 ? 'thú nhà shop' : 'thú hoang công viên wild T' + R.tierOf(R.pets[i])),
  )
  grid('skin', numbered(R.skins.slice(1)), 'skins', 4, 96, 128, 'pipoya-32', 'art.js#figure', walk)
  const bodySexes = ['nam', 'nữ']
  grid('character', bodySexes.map((v) => 'Thân ' + v + ' đồ bơi').flatMap((v, row) => R.body.tones.map(([tone], i) => ['body' + (row * R.body.tones.length + i + 1), v + ' · da ' + tone])), 'bodies', R.body.tones.length, 96, 128, 'pipoya-generator', 'art.js#bodyArt', walk)
  grid('character', bodySexes.flatMap((v, row) => R.body.swims.map(([color], i) => ['swim' + (row * R.body.swims.length + i + 1), (row ? 'Bikini ' : 'Quần bơi ') + color])), 'swimwear', R.body.swims.length, 96, 128, 'pipoya-generator', 'art.js#bodyArt', walk)
  grid('character', bodySexes.flatMap((v, row) => R.body.eyes.map(([color], i) => ['eyes' + (row * R.body.eyes.length + i + 1), 'Mắt ' + (row ? 'nữ ' : 'nam ') + color])), 'eyes', R.body.eyes.length, 96, 128, 'pipoya-generator', 'art.js#bodyArt', walk)
  const marks = [['Râu', R.body.beards], ['Má', R.body.cheeks], ['Trán', R.body.brows], ['Sẹo', R.body.scars]].flatMap(([kind, list]) => list.slice(1).map((v) => kind + ' · ' + v))
  grid('character', marks.map((v, i) => ['mark' + (i + 1), v]), 'marks', marks.length, 96, 128, 'pipoya-generator', 'art.js#bodyArt', walk)
  grid('character', [['legs1', 'Quần bò mặc trên người'], ['legs2', 'Giày vải mặc trên người']], 'legwear', 2, 96, 128, 'pipoya-generator', 'art.js#bodyArt', walk)
  grid('character', Array.from({ length: 33 }, (_, i) => ['hair' + (i + 1), 'Kiểu tóc ' + (i < 19 ? 'nữ ' + (i + 1) : 'nam ' + (i - 18))]), 'hair', 4, 384, 128, 'pipoya-generator', 'art.js#bodyArt')
  grid(
    'resident',
    numbered(
      ['Nam', 'Nữ']
        .flatMap((sex) => ['cam', 'xanh ngọc', 'tím', 'vàng'].map((c) => sex + ' áo ' + c))
        .concat(['Bà Mơ', 'Hộ tịch', 'Chú An', 'Cô Hai', 'Sao đỏ', 'Bảng tin', 'Bác Bưu', 'Ủy ban']),
    ),
    'people',
    4,
    96,
    128,
    'pipoya-32',
    'art.js#figure',
    walk,
    (i) => (i < 8 ? 'player' : 'npc'),
  )
  grid(
    'portrait',
    numbered(Array.from({ length: 24 }, (_, i) => 'Ảnh đại diện ' + (i + 1))),
    'faces',
    4,
    96,
    96,
    'vx-heroes',
    'ui.js',
  )
  grid(
    'npc',
    numbered(['Sóc', 'Chú Sáu', 'Chủ tiệm thú cưng', 'Bác sĩ thú y', 'Bác Ba']),
    'neighbors',
    5,
    96,
    128,
    'pipoya-32',
    'art.js#figure',
    walk,
  )
  grid(
    'outfit',
    list('outfits'),
    'wardrobe',
    6,
    96,
    128,
    (i) => (i === 18 ? 'christmas-icons' : 'pipoya-generator'),
    'art.js#fitLayer',
    walk,
  )
  grid(
    'shelf',
    list('shelfKeys'),
    'shelf',
    10,
    16,
    16,
    (i) => (i < 35 && (i < 24 || i > 30) ? '250-icons' : 'hapitown'),
    'art.js#paintItem',
  )
  grid(
    'chest',
    ['wood', 'bronze', 'silver', 'gold'],
    'extras',
    4,
    16,
    16,
    'flicks-pixels-3',
    'art.js#paintItem',
  )
  for (const [i, k] of ['cat', 'dog'].entries())
    add(
      'item',
      k,
      i ? 'Chó' : 'Mèo',
      'extras',
      [64 + i * 32, 0, 32, 32],
      'mixed',
      'art.js#paintItem',
      'icon thú cưng',
    )
  const itemKeys = Array.from(
    art
      .split('const items = [')[1]
      .split('...')[0]
      .matchAll(/'([^']+)'/g),
    (m) => m[1],
  )
  grid(
    'item',
    itemKeys.map((k, i) => [
      k,
      R.goods[k]?.[0] ||
        [
          'Tem',
          '',
          '',
          '',
          '',
          'Bình thuốc',
          'Nhà riêng',
          'Căn hộ',
          'Khách sạn',
          'Vé số',
          'Bóng đá',
          'Túi đồ',
          'Âm nhạc',
          'Đào cát',
          'Quà tặng',
          '',
        ][i],
    ]),
    'items',
    4,
    16,
    16,
    'mixed',
    'art.js#paintItem',
  )
  R.tonics.forEach((k, i) => {
    const frames = [6, 6, 4, 6, 9][i]
    add(
      'drink',
      k,
      R.goods[k][0],
      'drinks',
      [0, i * 16, 16 * frames, 16],
      'potions-16-animated',
      'art.js#itemIcon',
      '',
      { cell: [16, 16], frames },
    )
  })
  // Front, side and back of every piece in one row; rugs lie or stand; things for the wall have one picture.
  const decor = require('../decor'), races = require('../ranking')
  const nice = { diploma1: 'Bằng khen vàng', diploma2: 'Bằng khen bạc', diploma3: 'Bằng khen đồng', cup1: 'Cúp vàng', cup2: 'Cúp bạc', cup3: 'Cúp đồng' }
  for (const [key, kind] of Object.entries(decor.kinds)) {
    const outside = kind.group === 'outdoor', cup = key.startsWith('cup'), type = outside ? 'outside' : 'furniture'
    const at = kind.layer === 'wall' ? ['wall-items', kind.at % 8, Math.floor(kind.at / 8), 96, 64]
      : kind.layer === 'rug' ? ['rugs', 0, kind.at, 96, 96]
      : cup ? ['c', kind.at, 8, 96, 128]
      : outside ? ['out', 0, kind.at, 96, 144] : ['abc'[Math.floor(kind.at / 10)], 0, kind.at % 10, 96, 128]
    const [sheet, col, row, w, h] = at, frames = outside ? 4 : kind.layer === 'wall' || cup ? 1 : kind.layer === 'rug' ? 2 : 3
    add(type, key, nice[key] || R.supplies[key][0], 'decor-' + sheet, [col * w, row * h, w * frames, h], 'hapitown-ui', 'decor-ui.js#sprite',
      decor.groups[kind.group], frames > 1 ? { cell: [w, h], frames } : undefined)
  }
  grid('scene', decor.paper.map(([v], i) => ['paper' + (i + 1), 'Giấy dán tường ' + v]), 'decor-walls', 1, 800, 96, 'hapitown-ui', 'decor-ui.js#shell')
  grid('scene', decor.tiles.map(([v], i) => ['flooring' + (i + 1), 'Sàn nhà ' + v]), 'decor-floors', 8, 64, 64, 'hapitown-ui', 'decor-ui.js#shell')
  grid('scene', ['bình trà', 'tivi', 'radio', 'máy may'].map((v, i) => ['cabinet' + (i + 1), 'Tủ ' + v]), 'decor-cabinets', 4, 72, 64, 'hapitown-ui', 'decor-ui.js#shell')
  grid('scene', [['podiumback', 'Sân khấu trao giải']], 'awards-back', 1, 480, 200, 'hapitown-ui', 'ranking-ui.js#podium')
  grid('scene', ['vàng', 'bạc', 'đồng'].map((v, i) => ['certificate' + (i + 1), 'Tờ bằng khen ' + v]), 'awards-diploma', 1, 360, 240, 'hapitown-ui', 'ranking-ui.js#diplomas')
  grid('scene', races.keys.map((k) => ['race-' + k, 'Hạng mục ' + races.titles[k]]), 'awards-icons', 9, 32, 32, 'hapitown-ui', 'ranking-ui.js#icon')
  grid('item', [...R.flowerKeys, ['vase', 'Lọ hoa sứ']], 'flowers', 8, 32, 32, 'hapitown-ui', 'art.js#paintItem', null, 'hoa flower')
  const keepers = list('counterKeys'), counters = [0, 8].flatMap((n) => ['down-left', 'down-right'].flatMap((way) => keepers.slice(n, n + 8).map((k) => ['counter-' + k + '-' + way, 'Quầy ' + R.npcs[k][1]])))
  grid('scene', counters, 'npc-counters', 8, 30, 36, 'hapitown-ui', 'art.js#drawCounter', null, 'quầy bàn npc isometric')
  grid('item', list('shelfKeys').map((k) => ['drop-' + k, (R.goods[k]?.[0] || k) + ' rơi trên sân']), 'drops-iso', 10, 24, 24, 'hapitown-ui', 'art.js#paintDrop', null, 'đồ rơi isometric')
  grid('item', art.match(/const dropKeys = `([^`]+)`/)[1].trim().split(/\s+/).map((k) => ['drop-' + k, (R.goods[k]?.[0] || k) + ' rơi trên sân']), 'drops-more', 10, 24, 24, 'hapitown-ui', 'art.js#paintDrop', null, 'đồ rơi isometric')
  grid('item', R.suitKeys, 'suit-icons', 7, 48, 48, 'hapitown-ui', 'art.js#suitArt', null, 'trang phục thợ may mùa')
  const suitRides = R.suitKeys.filter((k) => R.vehicleKeys.includes(k))
  grid('vehicle', suitRides, 'suit-rides', 1, 48, 32, 'hapitown-ui', 'art.js#drawRide', null, (i) => 'tiệm may bộ mùa' + (R.mounts.includes(suitRides[i]) ? ' thú cưỡi mount animal' : ''))
  grid('vehicle', Object.keys({ ...require('./ride-models'), ...require('./ride-models-2') }).map((k) => ['ride-' + k, R.goods[k][0] + ' tám hướng']), 'rides-iso', 1, 1920, 64, 'hapitown-ui', 'art.js#drawRide', null, 'phương tiện thú cưỡi isometric')
  grid('character', R.suitKeys.filter((k) => !suitRides.includes(k)), 'suits', 6, 144, 192, 'hapitown-ui', 'art.js#suitArt', null, 'trang phục mặc trên người')
  grid('ui', R.emoji.map((v, i) => ['face' + (i + 1), 'Biểu cảm ' + v]), 'emoji', 8, 20, 20, 'hapitown-ui', 'ui.js#faceIcon', null, 'chat cảm xúc emotion')
  grid('ui', ['Hành động', 'Nhảy', 'Hát', 'Cười', 'Khóc', 'Ngủ', 'Thiền', 'Vẫy tay', 'Vỗ tay', 'Thả tim', 'Giận', 'Slay', 'Selfie'].map((v, i) => ['act' + i, v]), 'emote-icons', 13, 24, 24, 'hapitown-ui', 'ui.js#actIcon')
  grid('ui', ['Nốt nhạc bay', 'Tiếng cười', 'Nước mắt', 'Zzz', 'Tim bay'].map((v, i) => ['emoteFx' + i, v]), 'emote-fx', 1, 192, 32, 'hapitown-ui', 'play.js#drawEmote')
  grid('ui', [['zenLotus', 'Tòa sen thiền']], 'zen', 1, 288, 48, 'hapitown-ui', 'play.js#drawEmote')
  grid('scene', ['Đất mới xới', 'Mầm hoa', 'Cây hoa có lá', 'Nụ hoa', 'Luống hoa nở'].map((v, i) => ['bed' + (i + 1), v]), 'camp-flowers', 5, 24, 32, 'hapitown-ui', 'ui.js#growBed')
  // Same order as rideArt in art.js. Column 0 stands still, 1 and 2 are the steps.
  const rides = [...art.match(/const rideArt = \{([^}]+)\}/)[1].matchAll(/^\s*(\w+):/gm)].map((m) => m[1])
  grid('vehicle', rides, 'rides', 1, 48, 32, 'hapitown-ui', 'art.js#drawRide', null, (i) =>
    R.mounts.includes(rides[i]) ? 'thú cưỡi mount animal' : '',
  )
  for (const [kind, keys, render] of [
    ['relic', R.relics, 'art.js#paintRelic'],
    ['gear', R.carried, 'gear-art.js'],
  ])
    for (const k of keys) add(kind, k, R.goods[k][0], null, null, 'hapitown', render)
  grid('item', [...R.pranks, ['bananaPeel', 'Vỏ chuối'], ['pigCharm', 'Bùa heo'], ['bubble', 'Bong bóng']], 'pranks', 9, 16, 16, 'hapitown-ui', 'art.js#paintItem', null, 'đồ nghịch prank')
  for (const [k, name] of Object.entries({ pine: 'Cây thông Noel', fountain: 'Đài phun nước', tet: 'Cây mai ngày Tết', newyear: 'Sân pháo hoa', hung: 'Đền thờ Tổ', moon: 'Mâm cỗ trông trăng', ween: 'Bí ngô Halloween', flag: 'Cột cờ ngày lễ', kids: 'Nhà phao thiếu nhi', pool: 'Hồ bơi mùa hè', fire: 'Đống lửa trại' }))
    add('scene', 'center-' + k, name, 'centers-iso', centers[k].slice(0, 4), 'hapitown-ui', 'center-iso.js')
  grid('scene', ['Ụ cát 1', 'Ụ cát 2', 'Ụ cát 3', 'Ụ cát 4', 'Cát xẹp 1', 'Cát xẹp 2', 'Hố cát trống', 'Hố có rương mở', 'Hố có rương lún', 'Cờ đỏ', 'Cờ cam', 'Cờ xanh', 'Cát bắn 1', 'Cát bắn 2', 'Cát bắn 3', 'Cát bắn 4', 'Xẻng', 'Xẻng đang xúc', 'Xẻng còn lại', 'Xẻng đã dùng', 'Sao đào khéo', 'Sao trống', 'Vỏ sò', 'Sao biển'].map((v, i) => ['dig' + (i + 1), v]), 'dig-tiles', 8, 56, 48, 'hapitown-ui', 'yard.js#openSand')
  grid('item', ['platinum', 'diamond', ...Object.keys(R.festBoxes), ...R.keyKinds, ['seal', 'Phong ấn']], 'antique', 14, 16, 16, 'hapitown-ui', 'art.js#paintItem', null, 'hộp chìa khoá phong ấn sự kiện chest box key seal')
  const eggNames = ['Trứng cỏ', 'Trứng mây', 'Trứng rồng']
  grid('item', [...R.eggs.flatMap((k, i) => [[k, eggNames[i]], [k + 'Crack', eggNames[i] + ' nứt'], [k + 'Split', eggNames[i] + ' sắp nở'], [k + 'Shell', 'Vỏ ' + eggNames[i].toLowerCase()]]), ['hammer', 'Búa gỗ đập trứng'], ['sparkle', 'Tia lấp lánh']], 'wonder', 14, 32, 32, 'hapitown-ui', 'wonder-ui.js#eggIcon', null, 'trứng egg đập nở hatch')
  Object.keys(R.clovers).forEach((k, i) => add('item', k, R.goods[k][0], 'wonder', [384 + (i % 2) * 32, 32 + (i >> 1) * 32, 32, 32], 'hapitown-ui', 'wonder-ui.js#eggIcon', 'cỏ may mắn clover luck'))
  add('item', 'fishBone', R.goods.fishBone[0], 'wonder', [416, 96, 32, 32], 'hapitown-ui', 'wonder-ui.js#cloverIcon', 'hũ lọ xương cá phân rã nguyên liệu jar fish bone')
  add('scene', 'genie-well', 'Giếng Thần', 'wonder', [0, 32, 256, 72], 'hapitown-ui', 'wonder-ui.js#wellSprite', 'giếng well ước dung hợp hiến tế')
  add('scene', 'genie-spirit', 'Ông Bụt', 'wonder', [256, 32, 128, 80], 'hapitown-ui', 'wonder-ui.js#spirit', 'ông bụt tiên wizard genie spirit')
  add('scene', 'genie-back', 'Rừng tre đêm trăng', 'wonder-back', [0, 0, 320, 160], 'hapitown-ui', 'wonder-ui.js#scene', 'nền rừng tre bamboo night')
  grid('scene', [['digback', 'Bãi cát trò đào kho báu']], 'dig-back-tall', 1, 480, 440, 'hapitown-ui', 'yard.js#openSand')
  grid('scene', ['Ụ cát 1', 'Ụ cát 2', 'Ụ cát 3', 'Ụ cát 4', 'Cát xẹp 1', 'Cát xẹp 2', 'Hố cát trống', 'Hố có rương mở', 'Hố có rương lún', 'Cát bắn 1', 'Cát bắn 2', 'Cát bắn 3', 'Cát bắn 4', 'Vỏ sò', 'Xẻng đang xúc', 'Xẻng'].map((v, i) => ['digsmall' + (i + 1), v + ' (ô nhỏ)']), 'dig-tiles-small', 8, 36, 32, 'hapitown-ui', 'yard.js#openSand')
  grid('scene', [['treeback', 'Dưới gốc phượng']], 'tree-back', 1, 480, 270, 'hapitown-ui', 'yard.js#openTree')
  grid('scene', [['treefront', 'Mép tán phượng']], 'tree-front', 1, 480, 60, 'hapitown-ui', 'yard.js#openTree')
  grid('scene', [['treetrunk', 'Thân phượng để khắc chữ']], 'tree-trunk', 1, 480, 270, 'hapitown-ui', 'yard.js#openTree')
  grid('scene', ['Hoa phượng đỏ 1', 'Hoa phượng đỏ 2', 'Hoa phượng vàng 1', 'Hoa phượng vàng 2', 'Sâu treo tơ 1', 'Sâu treo tơ 2', 'Nón lá hứng hoa', 'Lấp lánh khi hứng'].map((v, i) => ['treebit' + (i + 1), v]), 'tree-bits', 8, 40, 40, 'hapitown-ui', 'yard.js#openTree')
  grid('scene', [['binback', 'Băng chuyền phân loại rác']], 'bin-back', 1, 480, 270, 'hapitown-ui', 'yard.js#openBin')
  grid('scene', ['Thùng hữu cơ', 'Thùng hữu cơ mở', 'Thùng tái chế', 'Thùng tái chế mở', 'Thùng rác khác', 'Thùng rác khác mở'].map((v, i) => ['bincan' + (i + 1), v]), 'bin-cans', 6, 104, 128, 'hapitown-ui', 'yard.js#openBin')
  grid('scene', [...Object.values(require('../square').yardGames.rubbish).map((v) => v[0]), 'Mèo mướp ngồi ngó', 'Mèo mướp ngó'].map((v, i) => ['junk' + (i + 1), v]), 'bin-junk', 10, 40, 40, 'hapitown-ui', 'yard.js#openBin')
  grid('scene', [['ringback1', 'Gian ném vòng'], ['ringback2', 'Gian ném vòng ngày Tết']], 'ring-back', 2, 480, 300, 'hapitown-ui', 'fair.js#rings')
  grid('scene', ['Chai xanh thấp', 'Chai hồng thấp', 'Chai tím cao', 'Chai lam cao', 'Vịt vàng', 'Vịt vàng lấp lánh', 'Sao trúng vòng', 'Bụi trượt vòng'].map((v, i) => ['ringbit' + (i + 1), v]), 'ring-bits', 8, 48, 64, 'hapitown-ui', 'fair.js#rings')
  grid('scene', ['Vòng mây', 'Vòng mây nửa sau', 'Vòng mây nửa trước', 'Bóng vòng mây'].map((v, i) => ['hoop' + (i + 1), v]), 'ring-hoop', 4, 48, 32, 'hapitown-ui', 'fair.js#rings')
  grid('scene', [['memoback', 'Bếp làm lễ vật cưới']], 'memo-back', 1, 480, 180, 'hapitown-ui', 'fair.js#challenge')
  grid('scene', ['Lá trầu', 'Quả cau', 'Bình vôi', 'Dây đỏ', 'Vỏ chay', 'Khăn đỏ', 'Gạo nếp', 'Đậu xanh', 'Dừa', 'Lá dứa', 'Hộp lá', 'Mè đen', 'Bông sen', 'Trà khô', 'Hộp thiếc', 'Ấm nước', 'Gạo sen', 'Giấy gói', 'Sáp đỏ', 'Bấc nến', 'Khuôn nến', 'Nhũ vàng', 'Đế đồng', 'Que diêm'].map((v, i) => ['memo' + (i + 1), v]), 'memo-tiles', 6, 48, 48, 'hapitown-ui', 'fair.js#challenge')
  grid('scene', ['Mâm trầu cau', 'Mâm bánh phu thê', 'Mâm trà sen', 'Mâm nến song hỷ'].map((v, i) => ['gift' + (i + 1), v]), 'memo-gifts', 4, 96, 96, 'hapitown-ui', 'fair.js#challenge')
  grid('scene', [['triviaback', 'Bảng đố vui']], 'trivia-back', 1, 480, 200, 'hapitown-ui', 'fair.js#trivia')
  grid('scene', ['Sóc chỉ bảng', 'Sóc đang nghĩ', 'Sóc vui mừng', 'Sóc tiếc nuối'].map((v, i) => ['soc' + (i + 1), v]), 'trivia-soc', 4, 96, 96, 'hapitown-ui', 'fair.js#trivia')
  const effects = [
    ['work', 'Làm công ích', 'mầm cây sprout'],
    ['waiting', 'Đang chờ', 'đồng hồ cát hourglass'],
    ['music', 'Nghe nhạc', 'nốt nhạc note'],
    ['away', 'Đang ở sảnh khác', 'ghim vị trí map pin'],
    ['bored', 'Buồn chán', 'bong bóng dấu chấm idle'],
    ['sleep', 'Ngủ gật', 'buồn ngủ zzz idle'],
    ['tired', 'Thú cưng mệt', 'yếu thú y pet sức khỏe'],
    ['pickup', 'Nhặt vật phẩm', 'lóe sáng spark burst'],
  ]
  effects.forEach(([key,name,tags], i) => add('effect',key,name,'prank-fx',[0,48+i*20,160,20],
    'hapitown',key==='pickup'?'ui.js#pickup':'art.js#paintStatus','hiệu ứng trạng thái animation '+tags,
    {cell:[20,20],frames:8,fps:key==='pickup'?1000/60:5,idle:3,loop:key!=='pickup'}))
  grid('scene', [['garden', 'Vườn cây trại cải tạo']], 'garden', 1, 320, 128, 'hapitown-ui', 'ui.js#garden')
  grid('scene', ['Hướng dương', 'Cà chua', 'Hoa hồng'].map((n, i) => ['plant' + i, n]), 'garden-plants', 1, 120, 32, 'hapitown-ui', 'ui.js#garden')
  grid('scene', [['wateringCan', 'Bình tưới']], 'watering-can', 1, 48, 24, 'hapitown-ui', 'ui.js#garden')
  const locations = sites.map((name, i) => [String(i).padStart(2, '0'), name])
  for (const [i, [key, name]] of locations.entries())
    // Homes are put together from walls, floors and the owner's furniture.
    if (![2, 3, 7, 8, 9, 30].includes(i)) grid('hall', [[key, name]], 'room-' + i, 1, 800, 450, 'hapitown-ui', 'neighborhood.js#interior')
  grid('scene', ['xuân', 'hè', 'thu', 'đông', 'ban đêm, cửa sổ sáng đèn'].map((v, i) => ['yard' + (i + 1), 'Sân chính isometric ' + v]), 'yard-iso', 1, 800, 450, 'hapitown-ui', 'district.js#squareSlice', null, 'sân khu phố square')
  // Everything that stands on the square, by its place in yard-iso-data.js.
  const yardNames = { 'stage-closed': 'Sân khấu đóng màn', 'stage-meeting': 'Sân khấu họp phố', 'stage-party': 'Sân khấu sinh nhật', podium: 'Bục vinh danh', board: 'Bảng tin khu phố', radio: 'Góc nhạc ở sân', lotto: 'Quầy vé số ở sân', fairBack: 'Khu vui chơi, phần sau', fairFront: 'Khu vui chơi, phần trước', fairBackTet: 'Hội chợ Xuân, phần sau', fairFrontTet: 'Hội chợ Xuân, phần trước', bin: 'Thùng rác ở sân', sand: 'Hố cát ở sân', genie: 'Giếng của thần giếng', 'tree-spring': 'Cây phượng xuân', 'tree-summer': 'Cây phượng hè', 'tree-autumn': 'Cây phượng thu', 'tree-winter': 'Cây phượng đông' }
  const yardCells = new Function(fs.readFileSync(path.join(root, 'yard-iso-data.js'), 'utf8') + ';return yardIsoData')()
  for (const [key, cell] of Object.entries(yardCells)) add('scene', 'yard-' + key, yardNames[key] || 'Quầy khách mùa lễ ' + key.slice(6), 'yard-props', cell.slice(0, 4), 'hapitown-ui', 'props.js#iso')
  grid('scene', [['mapisosheet', 'Nhà, cây, xe và người của bản đồ isometric']], 'map-iso', 1, 1280, 3329, 'hapitown-ui', 'map-iso.js#draw')
  grid('scene', [['mapisosheetwinter', 'Nhà, cây, xe và người của bản đồ isometric mùa đông']], 'map-iso-winter', 1, 1280, 3329, 'hapitown-ui', 'map-iso.js#draw')
  grid('scene', [['mapisosheetspring', 'Nhà, cây, xe và người của bản đồ isometric mùa xuân']], 'map-iso-spring', 1, 1280, 3329, 'hapitown-ui', 'map-iso.js#draw')
  grid('scene', [['mapisosheetautumn', 'Nhà, cây, xe và người của bản đồ isometric mùa thu']], 'map-iso-autumn', 1, 1280, 3329, 'hapitown-ui', 'map-iso.js#draw')
  grid('scene', [['mapiso', 'Nền bản đồ isometric']], 'map-iso-ground', 1, 1280, 720, 'hapitown-ui', 'map-iso.js#draw')
  grid('scene', [['mapisowinter', 'Nền bản đồ isometric mùa đông']], 'map-iso-ground-winter', 1, 1280, 720, 'hapitown-ui', 'map-iso.js#draw')
  grid('scene', [['mapisospring', 'Nền bản đồ isometric mùa xuân']], 'map-iso-ground-spring', 1, 1280, 720, 'hapitown-ui', 'map-iso.js#draw')
  grid('scene', [['mapisoautumn', 'Nền bản đồ isometric mùa thu']], 'map-iso-ground-autumn', 1, 1280, 720, 'hapitown-ui', 'map-iso.js#draw')
  grid('scene', [...['noel', 'tet', 'moon', 'ween', 'picnic'].flatMap((k) => commons.themes[k].gifts.map((v) => [k, v, '', 'trong quảng trường'])), ...['noel', 'tet', 'moon', 'ween', 'picnic'].flatMap((k) => commons.themes[k].gifts.map((v) => [k, v, 'map', 'trên bản đồ']))].map(([k, v, size, where], i) => ['commons' + k + size + (i % 5 + 1), v + ' · món góp ' + where]), 'commons', 25, 60, 64, 'hapitown-ui', 'commons-ui.js#stamp')
  grid('scene', Object.keys(commons.themes).map((k) => ['festival' + k, commons.themes[k].name + ' · giữa quảng trường lễ hội']), 'festival', 5, 180, 250, 'hapitown-ui', 'commons-ui.js#drawRoom')
  grid('scene', [['mapback', 'Tranh khu phố trong rạp chiếu']], 'map-back', 1, 1280, 720, 'hapitown-ui', 'neighborhood.js#openVenue')
  grid('landmark', locations, 'landmarks', 9, 32, 32, 'farm-sim', 'ui.js')
  const sources = {
    0: 'china-festival',
    3: 'spring-lanterns',
    4: 'lunar-new-year',
    6: 'lunar-new-year',
    7: 'china-festival',
    8: 'spring-lanterns',
    9: 'spring-lanterns',
    14: 'lunar-new-year',
    15: 'spring-lanterns',
    22: 'dia-de-muertos',
    30: 'shu-lunar-icons',
    31: 'retro',
  }
  const aliases = [
    'red envelope',
    'banh chung rice cake',
    'yellow blossom',
    'peach blossom',
    'firework',
    'mandarin',
    'lion dance',
    'lantern',
    'mooncake',
    'lotus lantern',
    'rabbit',
    'moon',
    'star lantern',
    'pomelo',
    'drum',
    'mask',
    'pumpkin',
    'candy',
    'ghost',
    'bat',
    'web',
    'black cat',
    'candle',
    'lollipop',
  ]
  for (const [r, key] of ['tet', 'moon', 'ween', 'noel'].entries()) {
    const host = hosts.find((v) => v.key === key),
      winter = key === 'noel'
    host.pieces.forEach(([name], i) => {
      const n = r * 8 + i
      add(
        'festival',
        key + '-' + i,
        name,
        winter ? 'xmas' : 'festivals',
        [(i % (winter ? 4 : 8)) * 32, (winter ? Math.floor(i / 4) : r) * 32, 32, 32],
        winter ? 'christmas-icons' : sources[n] || 'hapitown',
        'event-ui.js#piece',
        labels[key] + ' ' + (winter ? '' : aliases[n]),
      )
    })
  }
  for (const [i, key] of ['tet', 'moon', 'ween'].entries()) {
    const host = hosts.find((h) => h.key === key)
    add(
      'scene',
      key + '-stall',
      'Quầy ' + host.name,
      'festivals',
      [i * 64, 128, 64, 56],
      'hapitown',
      'event-ui.js#stall',
      labels[key] + ' gian hàng lễ hội stall',
    )
  }
  const park = ['lasso', 'paw', 'ticket', 'heart', 'kennel', 'bowl', 'tea', 'clock']
  ;['Dây thừng', 'Dấu chân', 'Vé xiếc', 'Tim', 'Nhà thú', 'Bát ăn', 'Ấm trà', 'Đồng hồ'].forEach(
    (name, i) =>
      add(
        'park',
        park[i],
        name,
        'festivals',
        [i * 32, 96, 32, 32],
        sources[24 + i] || 'hapitown',
        i === 6 ? 'event-ui.js#stall' : i ? 'art.js#parkIcon' : 'art.js#paintItem',
      ),
  )
  add(
    'scene',
    'movie',
    'Bản đồ cũ, nền màn hình đăng nhập',
    'khupho',
    [0, 0, 640, 360],
    'mixed',
    'index.html',
    'legacy login',
  )
  add('scene', 'map', 'Bản đồ khu phố', '', null, 'hapitown', 'townmap.js', 'map')
  add(
    'npc',
    'santa',
    'Ông già Noel',
    'xmas',
    [0, 128, 160, 48],
    'santa',
    'event-ui.js#guest',
    'christmas',
    { cell: [40, 48], frames: 4 },
  )
  add(
    'scene',
    'winter-stall',
    'Quầy Noel',
    'xmas',
    [128, 12, 47, 52],
    'winter-free',
    'event-ui.js#stall',
    'winter christmas',
  )
  for (const [file, name] of [
    ['details', 'Cảnh cận cũ'],
    ['collection', 'Phối đồ mẫu'],
    ['pet-preview', 'Thú nhà mẫu'],
  ]) {
    const png = fs.readFileSync(path.join(root, 'assets/retro/' + file + '.png'))
    add(
      'preview',
      file,
      name,
      file,
      [0, 0, png.readUInt32BE(16), png.readUInt32BE(20)],
      'mixed',
      'assets/retro/README.md',
    )
  }
  // Index local wooden UI artwork separately from game sheets. Keep the same IDs if hud.png is installed.
  const uiKeys =
    'hands ring medal id-card invite gavel wrench bike plant sofa sign mic deed police bowl aid calendar camera chart ballot water rope piggy broom shirt basket paint search jar junk circus lock rain rain-night snow-day snow-night wind wind-night'.split(
      ' ',
    )
  const uiNames =
    'Bắt tay|Hộp nhẫn cưới mở|Huy chương ruy băng đỏ|Căn cước có ảnh|Thiệp cưới trái tim|Búa đấu giá|Cờ lê|Xe máy|Chậu cây|Ghế bành|Biển gỗ treo|Micro đứng|Sổ đỏ|Phù hiệu công an|Bát thức ăn thú cưng|Hộp cứu thương|Lịch treo tường|Máy ảnh|Biểu đồ cột|Thùng phiếu|Bình tưới cây|Dây nhảy|Heo đất|Chổi|Áo thun|Giỏ hàng|Lọ sơn và cọ|Kính lúp|Chum gốm cổ|Thùng ve chai|Rạp xiếc|Ổ khóa|Mưa ngày|Mưa đêm|Tuyết ngày|Tuyết đêm|Gió ngày|Gió đêm'.split(
      '|',
    )
  const hud = fs.existsSync(path.join(root, 'assets/retro/hud.png'))
  uiKeys.forEach((key, i) => {
    const weather = i >= 32
    const original =
      library && path.join(library, 'giao-dien/hapitown-ui', weather ? 'weather.png' : 'icons.png')
    if (!hud && (!original || !fs.existsSync(original))) return
    add(
      'hud',
      key,
      uiNames[i],
      'hud',
      [(i % 8) * 18, (weather && !hud ? 0 : Math.floor(i / 8) + (hud ? 5 : 0)) * 18, 18, 18],
      'hapitown-ui',
      hud ? 'art.js#hudIcon' : 'assets/kho/README.md',
      weather ? 'thời tiết weather' : '',
    )
    if (!hud)
      Object.assign(rows.at(-1), {
        file: path.relative(root, original).split(path.sep).join('/'),
        local: true,
      })
  })
  if (hud) {
    const names =
      'Nhiệm vụ|Hộp thư|Bạn bè|Túi|Bàn|Chat|Bản đồ|Nhân vật|Điểm danh|Tập thể dục|Công việc|Trái tim|Quà|Trò chơi|Mục tiêu|Đào cát|Tái chế|Nhẫn cưới|Kỷ niệm|Hoàn tất|Tham quan|Tuyết|Nước|Địa cầu|Mặt trời|Mây ngày|Trăng|Mây đêm|Hoàng hôn|Mây chiều|Lướt|Đi|Vé|Cúp|Loa phường|Bánh kem|Nhà|Ví|Thú cưng'.split(
        '|',
      )
    const keys = art.match(/const hudIcons\s*=\s*\[([^\]]+)\]/)?.[1].match(/'[^']*'/g)
    if (!keys || keys.length < names.length) throw Error('Kiểm tra thứ tự hudIcons')
    names.forEach((name, i) =>
      add(
        'hud',
        keys[i].slice(1, -1),
        name,
        'hud',
        [(i % 8) * 18, Math.floor(i / 8) * 18, 18, 18],
        'mixed',
        'art.js#hudIcon',
      ),
    )
    const panels = {
      bar: 'Thanh tiến độ',
      go: 'Nút đồng ý',
      no: 'Nút từ chối',
      off: 'Nút tắt',
      panel: 'Khung nền',
      photo: 'Khung ảnh',
      slot: 'Ô vật phẩm',
      'slot-on': 'Ô đã chọn',
      window: 'Cửa sổ',
    }
    for (const [key, name] of Object.entries(panels)) {
      const file = 'hud-' + key,
        src = path.join(root, 'assets/retro/' + file + '.png')
      if (!fs.existsSync(src)) continue
      const png = fs.readFileSync(src)
      add(
        'hud',
        key + '-frame',
        name,
        file,
        [0, 0, png.readUInt32BE(16), png.readUInt32BE(20)],
        'mixed',
        'live.css',
      )
    }
  }
  const buildings = library && path.join(library, 'giao-dien/hapitown-ui/buildings.png')
  if (buildings && fs.existsSync(buildings)) {
    for (const [i, key] of ['apartment', 'social-housing'].entries()) {
      add(
        'hud',
        key,
        i ? 'Nhà ở xã hội' : 'Chung cư 4 tầng',
        'buildings',
        [i * 32, 0, 32, 32],
        'hapitown-ui',
        'assets/kho/README.md',
        'bất động sản nhà đất building',
      )
      Object.assign(rows.at(-1), {
        file: path.relative(root, buildings).split(path.sep).join('/'),
        local: true,
      })
    }
  }
  if (library) {
    function localSample(group, key, name, source, relative, extra, rect, animation) {
      const original = path.join(library, relative)
      if (!fs.existsSync(original)) return
      const png = fs.readFileSync(original)
      const area = rect || [0, 0, png.readUInt32BE(16), png.readUInt32BE(20)]
      add(group, key, name, 'sample', area, source, 'assets/kho/README.md', extra, animation)
      Object.assign(rows.at(-1), {
        file: path.relative(root, original).split(path.sep).join('/'),
        local: true,
      })
    }
    const city = {
      'Building Tiles 32x32': 'Nhà phố',
      'City background layer1': 'Nền đô thị lớp 1',
      'City background layer2': 'Nền đô thị lớp 2',
      'City background sky': 'Bầu trời thành phố',
      'City background': 'Toàn cảnh thành phố',
      'Decoration 32x32': 'Đồ trang trí đường phố',
      'GandalfHardcore city tiles 32x32': 'Ô cảnh đô thị',
      'Police lines 16x16': 'Dây cảnh giới công an',
    }
    for (const [key, name] of Object.entries(city))
      localSample(
        'city',
        key,
        name,
        'gandalf-city',
        'canh-vat/gandalf-city/GandalfHardcore City Tiles/' + key + '.png',
        'đô thị thành phố',
      )
    const animals = [
      ['snake', 'Rắn', 0, 144],
      ['small', 'Thú nhỏ', 144, 96],
      ['bird', 'Chim', 240, 48],
      ['bear', 'Gấu và gấu trúc', 288, 96],
      ['wild', 'Thú bốn chân', 384, 96],
    ]
    for (const [key, name, y, h] of animals)
      localSample(
        'animal',
        key,
        name,
        'tiny-heroes-animals',
        'thu/tiny-heroes-animals/spritesheet.png',
        'động vật thú cưng pet 16px',
        [0, y, 256, h],
      )
    // One motion sheet per model in the quick picker. Other directions and paints remain in --raw.
    const base = 'phuong-tien/topdown-vehicles'
    const { transport } = require('./transport-tags')
    if (fs.existsSync(path.join(library, base)))
      for (const folder of fs.readdirSync(path.join(library, base)).sort()) {
        if (!/TOP ?DOWN$/.test(folder)) continue
        const paint = fs.existsSync(path.join(library, base, folder, 'Red')) ? 'Red' : ''
        const dir = path.posix.join(base, folder, paint, 'MOVE/SOUTH')
        const full = path.join(library, dir)
        if (!fs.existsSync(full)) continue
        const file = fs.readdirSync(full).find((f) => f.endsWith('-sheet.png'))
        if (!file) continue
        const png = fs.readFileSync(path.join(full, file))
        const meta = transport(
          [folder, paint, 'MOVE', 'SOUTH', file].filter(Boolean).join('/'),
          png.readUInt32BE(16) + '×' + png.readUInt32BE(20),
        )
        localSample(
          'transport',
          meta.model,
          meta.label,
          'topdown-vehicles',
          dir + '/' + file,
          'xe phương tiện vehicle south',
          null,
          meta.animation,
        )
      }
  }
  return rows
}
module.exports = { metadata, root, slug }

// Reuse the maintained rights and source descriptions rather than duplicating them.
function packInfo() {
  const info = {}
  for (const line of read('assets/kho/README.md').split('\n')) {
    if (!/^\| [a-z0-9]/.test(line)) continue
    const [, names, description, usage, terms] = line.split('|').map((c) => c.trim())
    for (const name of names.split(', ')) info[name] = { description, usage, terms }
  }
  return info
}
module.exports.packInfo = packInfo
