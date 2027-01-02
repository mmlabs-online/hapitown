// Shared catalogue and defaults. The server validates and resolves every transaction.
const townRules = (() => {
  // Slice integer digits so a balance just below a threshold never rounds up.
  function compactTem(amount) {
    const digits = String(amount)
    if (!Number.isSafeInteger(amount) || amount < 1000) return digits
    const tier = Math.min(4, Math.floor((digits.length - 1) / 3))
    const split = digits.length - tier * 3
    const fraction = digits.slice(split, split + 2).replace(/0+$/, '')
    return digits.slice(0, split) + (fraction ? ',' + fraction : '') + ' KMBT'[tier]
  }
  // The town radio, played one after another. Saves keep the number of a song, so new ones go at the end.
  // Songs with notes are hummed by the browser, the others are files in assets/music.
  const songs = [
    { name: 'Nắng sân nhà', seconds: 60, notes: [262, 330, 392, 523, 440, 392, 330, 294] },
    { name: 'Mưa đầu mùa', seconds: 60, notes: [330, 392, 494, 587, 494, 392, 294, 392] },
    { name: 'Joyful', by: 'ansimuz', seconds: 60, file: 'joyful' },
    { name: 'Summer Nights', by: 'ansimuz', seconds: 72, file: 'summer-nights' },
    { name: 'Synthwave Palms', by: 'ansimuz', seconds: 84, file: 'synthwave-palms' },
    { name: 'Happy Walking', by: 'ansimuz', seconds: 103, file: 'happy-walking' },
    { name: 'Exploration', by: 'ansimuz', seconds: 44, file: 'exploration' },
    { name: 'Magic Cliffs', by: 'ansimuz', seconds: 96, file: 'magic-cliffs' },
  ]
  const recordTitle = 'Tiền án tiền sự'
  const ranks = ['', 'Đồng', 'Bạc', 'Vàng', 'Bạch kim', 'Kim cương']
  const rankName = (title, n) => ranks[n]
  // Strength from the chore medal by rank: for whoever earned it, and for anybody else who holds it.
  const choreStrength = [[0, 3, 5, 8, 12, 16], [0, 1, 2, 4, 6, 8]]
  const recordRanks = ['', 'Đầu gấu học đường', 'Giang hồ mới nhú', 'Đại ca khu phố', 'Bố già Mafia', 'Huyền thoại trại cải tạo']
  // These titles read differently at every rank, and any rank reached can be worn.
  const hitTitle = 'Ăn đòn thay cơm'
  const ladders = {
    [recordTitle]: recordRanks,
    [hitTitle]: ['', 'Mít ướt', 'Về mách mẹ', 'Bao cát di động', 'Kim cang bất hoại', 'Bất tử giữa đời thường'],
  }
  const choreTitle = 'Kế hoạch nhỏ'
  // Titles are saved by name, so older saves are read through this list.
  const renamedTitles = {
    'Lao động': 'Kế hoạch nhỏ',
    'Cử tri tín nhiệm': 'Ghế này có chủ',
    'KPT được yêu thích': 'Cả xóm gật đầu',
    'KPT tận tâm': 'Móc túi nuôi xóm',
    'Tấm lòng vàng': 'Đập heo vì xóm',
    'Vì khu phố xanh': 'Kế hoạch nhỏ',
    'Dậy sớm cùng nhau': 'Động tác vươn thở',
    'Nhà thông thái': 'Mười vạn câu hỏi vì sao',
    'Khách quen cô tạp hóa': 'Cô ơi, ghi sổ!',
    'Chủ trọ mát tay': 'Trọ lâu thành người nhà',
    'Người vô hình': 'Im lặng là vàng',
    'Bạn của ông già Noel': 'Treo tất đầu giường',
    'Bạn của Ông Đồ': 'Phượng múa rồng bay',
    'Bạn của Chú Cuội': 'Rước đèn ông sao',
    'Bạn của Phù Thủy': 'Cho kẹo hay bị ghẹo',
  }
  const grades = ['Thường', 'Tốt', 'Hiếm', 'Sử thi', 'Huyền thoại', 'Thần thoại']
  const colors = ['#fff', '#64d883', '#54abff', '#be81ef', '#ff953b', '#f55254']
  const stats = ['May mắn', 'Sức mạnh', 'Trí tuệ', 'Nhanh nhẹn', 'Khéo léo']
  const bags = ['Vật dụng', 'Thời trang', 'Huy chương', 'Thú cưng', 'Phương tiện', 'Vật tư', 'Bất động sản']
  // Name, icon, price, bag, slot, attribute, base bonus
  const goods = {
    trash: ['Vỏ lon', '🥫'],
    tem: ['1 tem', '🪙'],
    cake: ['Bánh quy', '🍪', 2],
    pearl: ['Bi ngọc', '🔮'],
    hat: ['Mũ đỏ', '🧢', 5, 1, 'Mũ', 0, 3],
    shirt: ['Áo hoa', '👕', 8, 1, 'Áo', 1, 2],
    pants: ['Quần bò', '👖', 10, 1, 'Quần', 4, 2],
    shoes: ['Giày vải', '👟', 9, 1, 'Giày', 3, 2],
    watch: ['Đồng hồ', '⌚', 16, 1, 'Đồng hồ', 2, 3],
    pack: ['Ba lô', '🎒', 15, 1, 'Sau lưng', 1, 5],
    purse: ['Túi xách', '👜', 12, 1, 'Cầm tay', 4, 2],
    phone: ['Điện thoại', '📱', 32, 1, 'Điện thoại', 2, 4],
    player: ['Máy nghe nhạc', '🎧', 22, 1, 'Máy nghe nhạc', 4, 3],
    chain: ['Dây chuyền', '📿', 18, 1, 'Dây chuyền', 0, 2],
    ear: ['Bông tai', '💠', 12, 1, 'Bông tai', 3, 1],
    bracelet: ['Vòng tay', '🪬', 15, 1, 'Vòng tay', 4, 3],
    gem: ['Nhẫn may mắn', '💍', 0, 1, 'Nhẫn', 0, 4],
    dog: ['Cún con', '🐕', 30, 3, 'Thú cưng', 0, 1],
    cat: ['Mèo mướp', '🐈', 30, 3, 'Thú cưng', 4, 1],

    thread: ['Chỉ se duyên', '🧵', 100],
    scissors: ['Kéo cắt duyên', '✂️'],
    betel: ['Trầu cau', '🌿', 5],
    pastry: ['Cặp bánh phu thê', '🥮', 6],
    tea: ['Hộp trà sen', '🍵', 4],
    candles: ['Đôi nến song hỷ', '🕯️', 5],
    ring: ['Nhẫn cưới', '💍', 0, 1, 'Nhẫn', 0, 2],
    medal: ['Huy chương', '🏅', 0, 2],
    wood: ['Hộp gỗ', '📦'],
    bronze: ['Hộp đồng', '🟤'],
    silver: ['Hộp bạc', '🥈'],
    gold: ['Hộp vàng', '🥇'],
    platinum: ['Hộp bạch kim', '💠'],
    diamond: ['Hộp kim cương', '💎'],
  }
  // Flowers are earned, never sold in the shop. Name, icon, what the depot counts it as, points for the weekly race, where it grows.
  const flowers = {
    daisy: ['Hoa cúc', '🌼', 2, 1, 'Điểm danh mỗi ngày hoặc trồng hoa công ích.'],
    phoenix: ['Cành phượng', '🌺', 4, 2, 'Hứng hoa ở cây phượng.'],
    sunflower: ['Hoa hướng dương', '🌻', 4, 2, 'Trồng hoa công ích, trại cải tạo hoặc mở hộp gỗ.'],
    rose: ['Hoa hồng', '🌹', 6, 3, 'Trúng vịt vàng, trại cải tạo, mở hộp đồng hoặc điểm danh ngày lễ.'],
    lotus: ['Hoa sen', '🪷', 10, 5, 'Đúng hết đố vui trong ngày, giếng ước hoặc mở hộp bạc.'],
    orchid: ['Cành lan tím', '🪻', 15, 8, 'Nhớ nhanh ở khu vui chơi hoặc mở hộp vàng.'],
    bouquet: ['Bó hoa lớn', '💐', 40, 25, 'Gói từ 5 loại hoa khác nhau.'],
  }
  const flowerKeys = Object.keys(flowers)
  const wrapNeeds = 5
  for (const [k, [name, icon]] of Object.entries(flowers)) goods[k] = [name, icon]
  // A rose at the morning roll call: Valentine, women's days, teachers' day.
  const roseDays = ['02-14', '03-08', '10-20', '11-20']
  const garage = { x: 1536, y: 610 }
  const vehicles = {
    bike: ['Xe đạp', '🚲', 40, 20],
    iceCart: ['Xe kem', '🍦', 60, 25],
    moto: ['Xe máy', '🛵', 95, 35],
    scooter: ['Xe tay ga', '🛵', 140, 37],
    car: ['Ô tô', '🚗', 300, 40],
    sportBike: ['Mô tô', '🏍️', 360, 45],
    rooster: ['Gà trống', '🐓', 45, 21],
    pig: ['Heo', '🐖', 55, 24],
    cyclo: ['Xích lô', '🛺', 65, 26],
    buffalo: ['Trâu', '🐃', 70, 27],
    dogRide: ['Chó vàng', '🐕', 80, 32],
    horse: ['Ngựa', '🐎', 240, 39],
    paperPlane: ['Máy bay giấy', '✈️', 330, 42],
    cloud: ['Cân đẩu vân', '☁️', 500, 48],
  }
  // Living rides get tired and are looked after, the others wear out and are repaired.
  const mounts = ['rooster', 'pig', 'buffalo', 'dogRide', 'horse']
  const flyers = ['paperPlane', 'cloud']
  const vehicleKeys = Object.keys(vehicles)
  for (const [k, [name, icon, cost]] of Object.entries(vehicles)) goods[k] = [name, icon, cost, 4, 'Xe']
  // Walking speed by agility: 2% a point, so normal at 50 and double at 100. Never quite still.
  const pace = (agility) => Math.max(1, agility) / 50
  const vehicleSpeed = (o) => vehicles[o.k][3] + 3 * o.grade + (o.plus || 0)
  const vehicleValue = (o) => Math.ceil((vehicles[o.k][2] * rarityRates[o.grade]) / 100)
  const durability = (o) => Math.max(0, 100 - Math.floor((o.distance || 0) / 1000))
  const repairFee = (o, cfg) =>
    Math.ceil((vehicleValue(o) * cfg.repairPercent * (100 - durability(o))) / 10000)
  // Minutes of double online rewards. These share the cake timer.
  const snacks = { cake: 10 }
  for (const [key, label, icon, price] of [
    ['berry', 'Dâu tây', '🍓', 1],
    ['cherry', 'Anh đào', '🍒', 2],
    ['pear', 'Quả lê', '🍐', 1],
    ['noodles', 'Mì gói', '🍜', 3],
    ['sponge', 'Bánh kem', '🍰', 4],
    ['melon', 'Dưa hấu', '🍉', 2],
    ['grapes', 'Nho tím', '🍇', 2],
    ['candy', 'Kẹo giấy', '🍬', 1],
    ['banana', 'Chuối', '🍌', 1],
    ['apple', 'Táo đỏ', '🍎', 1],
    ['ice', 'Kem que', '🍦', 2],
    ['cream', 'Kem ly', '🍨', 3],
    ['burger', 'Bánh mì kẹp', '🍔', 5],
    ['pizza', 'Pizza miếng', '🍕', 4],
    ['bento', 'Cơm hộp', '🍱', 6],
  ]) {
    goods[key] = [label, icon, price]
    snacks[key] = price * 5
  }
  // These stand on two feet or are round, so they are not laid along the paving of the square.
  const uprightPets = 'dinoSky dinoRose dinoSun dinoLeaf pinkling owlet aquaImp beaver mole greenBat santaPal snowPal gingerPal zodSnake ghostPal pumpkinPal nightBat conePal crabPal melonPal'.split(' ')
  // Sprite order in pets.png. Each animal keeps its own record on the item.
  const pets = ['cat', 'dog', 'nightCat', 'pepperDog', 'gingerCat', 'snowDog']
  goods.nightCat = ['Mèo mun', '🐈‍⬛', 18, 3, 'Thú cưng', 2, 1]
  goods.pepperDog = ['Cún Tiêu', '🐕', 18, 3, 'Thú cưng', 1, 1]
  goods.gingerCat = ['Mèo vàng', '🐈', 12, 3, 'Thú cưng', 3, 1]
  goods.snowDog = ['Cún Bông', '🐩', 12, 3, 'Thú cưng', 4, 1]
  // The look every newcomer puts together: [skin, hair style, hair colour, swimwear colour, eye colour,
  // beard, beard colour, cheeks, forehead, scar, build]. The last six start at 0, which is nothing at all
  // or the usual build. tools/body-art.js draws the sheets.
  const body = {
    tones: [['Trắng hồng', '#ffdcc4'], ['Sáng', '#fbc99a'], ['Bánh mật', '#e3a56e'], ['Ngăm', '#c08150'], ['Nâu', '#94603f'], ['Nâu đậm', '#68412f']],
    dyes: [['Đen', '#6a6272'], ['Nâu đen', '#8a6a5c'], ['Nâu', '#b98254'], ['Hạt dẻ', '#c9694a'], ['Vàng', '#ffdc78'], ['Bạch kim', '#fffaf0'], ['Đỏ', '#ff5a50'], ['Hồng', '#ff9ec6'], ['Tím', '#b48cf0'], ['Xanh dương', '#6fa8ff'], ['Xanh lá', '#7ed08a']],
    swims: [['Đỏ', '#e0433f'], ['Cam', '#ff8a3c'], ['Vàng', '#ffcf3f'], ['Xanh lá', '#4fae5b'], ['Xanh ngọc', '#38b8bd'], ['Xanh dương', '#4a7fe0'], ['Tím', '#8f6ce0'], ['Hồng', '#ff7fae'], ['Đen', '#4a4452'], ['Trắng', '#f1eef5']],
    eyes: [['Nâu', '#a8641e'], ['Đen', '#4a3a40'], ['Xanh dương', '#2f7be0'], ['Xanh lá', '#2f9a4a'], ['Xám', '#8b95a6'], ['Tím', '#8a4fd8'], ['Hổ phách', '#e8a01c'], ['Đỏ', '#d8322f']],
    // Drawn in marks.png in this order, each list without its first entry.
    beards: ['Không râu', 'Ria mép', 'Râu quai nón', 'Ria rủ', 'Ria vểnh', 'Râu dê'],
    cheeks: ['Không', 'Má hồng', 'Tàn nhang', 'Ria mèo', 'Vệt chiến binh', 'Giọt lệ'],
    brows: ['Không', 'Dấu Ấn Độ', 'Tia chớp phù thuỷ', 'Trăng khuyết', 'Ngôi sao'],
    scars: ['Không', 'Sẹo chéo mặt', 'Sẹo dọc mắt', 'Sẹo chữ X', 'Băng dán mũi'],
    // The same for men and women: art.js draws everything below the neck a little narrower or wider.
    builds: ['Vừa', 'Mảnh', 'Đậm'],
    // Hair styles by gender, numbers in hair.png.
    cuts: [Array.from({ length: 14 }, (_, i) => 19 + i), Array.from({ length: 19 }, (_, i) => i)],
    plain: [[1, 25, 0, 5, 0, 0, 0, 0, 0, 0, 0], [1, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
    // What the make-up artist calls each number, and the setting with its price.
    parts: [['Màu da', 'salonSkin'], ['Kiểu tóc', 'salonHair'], ['Màu tóc', 'salonDye'], ['Màu đồ bơi', 'salonSwim'], ['Màu mắt', 'salonEyes'],
      ['Râu', 'salonBeard'], ['Màu râu', 'salonBeardDye'], ['Má', 'salonCheeks'], ['Trán', 'salonBrow'], ['Sẹo', 'salonScar'], ['Dáng người', 'salonBuild']],
  }
  const bodyLists = (gender) => [body.tones, body.cuts[gender] || [], body.dyes, body.swims, body.eyes, gender ? [0] : body.beards, body.dyes, body.cheeks, body.brows, body.scars, body.builds]
  // Whole numbers inside their lists, or nothing. A shorter list from an older save gets nothing on the face.
  const readBody = (v, gender) => {
    if (!Array.isArray(v) || v.length < 4 || v.length > 11 || !v.every(Number.isInteger)) return null
    const full = [...v, 0, 0, 0, 0, 0, 0, 0].slice(0, 11)
    return bodyLists(gender).every((list, i) => (i === 1 ? list.includes(full[i]) : full[i] >= 0 && full[i] < list.length)) ? full : null
  }
  // Each colour, haircut or mark is paid once and stays in the drawer. Nothing on the face costs nothing.
  // The first look of a resident with a preset outfit is free, without the extras.
  const makeupHas = (u, i, n) => (i > 4 && !n) || (u.body ? u.body[i] === n : i < 5 || i === 10) || !!u.makeup?.[i]?.includes(n)
  const makeupPrice = (u, next, pet, cfg) =>
    discounted(next.reduce((sum, n, i) => sum + (makeupHas(u, i, n) ? 0 : cfg[body.parts[i][1]]), 0), pet, 'bargain', cfg)
  // Newcomers start with a clean face.
  const randomBody = (gender) => body.plain[gender].map((v, i) => {
    if (i > 4 && i < 10) return 0
    const list = bodyLists(gender)[i], n = Math.floor(Math.random() * list.length)
    return i === 1 ? list[n] : n
  })
  // Birthdays: 'YYYY-MM-DD' becomes [year, 'MM-DD']. Nobody younger than eighteen moves in.
  const ageMin = 18, ageMax = 100
  const ageOn = (born, birth, today) => +today.slice(0, 4) - born - (today.slice(5) < birth ? 1 : 0)
  const readBirth = (value) => {
    if (typeof value !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(value)) return null
    const at = Date.parse(value)
    return Number.isFinite(at) && new Date(at).toISOString().slice(0, 10) === value ? [+value.slice(0, 4), value.slice(5)] : null
  }
  // The youngest are a little smaller, from twenty-one on everybody is of the usual size.
  const sizeAt = (age) => (age <= 20 ? 0.8 : 1)
  const skins = ['Mặc định','Nắng','Đất','Phù thủy lam','Lữ khách','Mộc','Tia chớp','Mây xám','Gió',
    'Khăn đỏ','Choco','Cỏ non','Kẹo bông','Thủy thủ','Tím','Hoa đào','Lá non']
  const zoo = { x: 1536, y: 418 }
  const parkSpots = [[215,290],[285,385],[520,265],[600,375]]
  const wildlife = {
    bear: ['Gấu nâu', 3, 1], sparrow: ['Chim sẻ', 1, 3], boar: ['Heo rừng', 2, 1],
    bunny: ['Thỏ tuyết', 1, 0], fawn: ['Nai con', 1, 4], stag: ['Hươu sao', 2, 2],
    fox: ['Cáo lửa', 2, 4], wolf: ['Sói xám', 3, 3], dinoSky: ['Khủng long mây', 3, 2],
    dinoRose: ['Khủng long hồng', 4, 0], dinoSun: ['Khủng long nắng', 4, 1], dinoLeaf: ['Khủng long lá', 4, 3],
    hen: ['Gà trắng', 1, 0], honeyHen: ['Gà mật ong', 1, 4], redHen: ['Gà nâu', 2, 1],
    blackHen: ['Gà mun', 2, 3], pinkling: ['Bé kẹo hồng', 2, 0], owlet: ['Cú con', 3, 2], aquaImp: ['Tinh linh biển', 4, 3],
    snowCat: ['Mèo tuyết', 1, 2], redFox: ['Cáo đỏ', 2, 3], beaver: ['Hải ly', 2, 1], mole: ['Chuột chũi', 1, 1], greenBat: ['Dơi xanh', 3, 3],
  }
  goods.lasso = ['Dây thừng', '🪢', 3]
  // Smashed at the pet shop, see wonder.js for what is inside.
  const eggs = ['eggGrass', 'eggCloud', 'eggDragon']
  goods.eggGrass = ['Trứng cỏ', '🥚', 40]
  goods.eggCloud = ['Trứng mây', '🥚', 120]
  goods.eggDragon = ['Trứng rồng', '🥚', 350]
  // One goes into the well with a fusion: percent added to its chance.
  const clovers = { clover3: 5, clover4: 10, clover5: 15, clover6: 20, cloverUS: 30 }
  goods.clover3 = ['Cỏ 3 lá', '☘️', 10]
  goods.clover4 = ['Cỏ 4 lá', '🍀', 25]
  goods.clover5 = ['Cỏ 5 lá', '🍀', 45]
  goods.clover6 = ['Cỏ 6 lá', '🍀', 70]
  goods.cloverUS = ['Cỏ Mỹ', '🍀', 150]
  // Left over when a thing is taken apart at the well. Goes along with a fusion or an offering in place of a real thing, see wonder.js.
  goods.fishBone = ['Hũ xương cá', '🐟']
  for (const [k, [name, , stat]] of Object.entries(wildlife)) {
    pets.push(k)
    goods[k] = [name, '🐾', 0, 3, 'Thú cưng', stat, 1]
  }
  // Pets that only come with a holiday: [name, tier, main stat, holiday]. tools/pet-art.js draws them in this order.
  const festive = {
    santaPal: ['Noel tí hon', 4, 0, 'noel'], snowPal: ['Người tuyết', 2, 1, 'noel'], reindeer: ['Tuần lộc mũi đỏ', 3, 3, 'noel'],
    gingerPal: ['Bé bánh gừng', 2, 4, 'noel'], penguinPal: ['Cánh cụt khăn đỏ', 1, 2, 'noel'],
    zodRat: ['Chuột Tý', 2, 4, 'tet'], zodOx: ['Trâu Sửu', 2, 1, 'tet'], zodTiger: ['Cọp Dần', 3, 1, 'tet'], zodCat: ['Mèo Mão', 2, 4, 'tet'],
    zodDragon: ['Rồng Thìn', 4, 0, 'tet'], zodSnake: ['Rắn Tỵ', 3, 2, 'tet'], zodHorse: ['Ngựa Ngọ', 3, 3, 'tet'], zodGoat: ['Dê Mùi', 2, 0, 'tet'],
    zodMonkey: ['Khỉ Thân', 3, 4, 'tet'], zodRooster: ['Gà Dậu', 2, 3, 'tet'], zodDog: ['Chó Tuất', 2, 3, 'tet'], zodPig: ['Heo Hợi', 2, 0, 'tet'],
    jadeRabbit: ['Thỏ ngọc', 4, 2, 'moon'], lionPup: ['Lân con', 3, 1, 'moon'], carpLantern: ['Đèn cá chép', 2, 0, 'moon'],
    ghostPal: ['Ma nhí', 3, 2, 'ween'], pumpkinPal: ['Bí ngô lon ton', 2, 1, 'ween'], nightBat: ['Dơi đêm', 3, 3, 'ween'],
    conePal: ['Bé kem ốc quế', 2, 0, 'cream'], crabPal: ['Cua càng đỏ', 2, 1, 'cream'], melonPal: ['Bé dưa hấu', 1, 4, 'cream'],
    lacBird: ['Chim Lạc', 4, 3, 'land'], peaceDove: ['Bồ câu hoà bình', 2, 2, 'land'],
  }
  const festiveNames = { noel: 'Giáng sinh', tet: 'Năm mới và Tết', moon: 'Trung thu', ween: 'Halloween', cream: 'Mùa hè', land: 'Lễ nước nhà' }
  for (const [k, [name, , stat]] of Object.entries(festive)) {
    pets.push(k)
    goods[k] = [name, '🐾', 0, 3, 'Thú cưng', stat, 1]
  }
  const tierOf = k => (wildlife[k] || festive[k])?.[1] || 1
  const zooPrice = (minutes, cfg) => Math.ceil(minutes / 15) * cfg.zooFee
  const catchOdds = (k, pet, cfg, craft = 0, more = 0) => Math.min(100, cfg['catchT' + tierOf(k)] + more + effect(pet, 'tamer', cfg) + Math.floor(craft / 5))
  // What Khéo léo and Trí tuệ are good for, besides football and quizzes.
  const dodgeOdds = (craft, cfg) => Math.floor((craft * cfg.dodgeMax) / 100)
  const petPace = (wits) => 1 + Math.floor(wits / 10) * 0.05
  const campCut = (wits) => Math.min(30, Math.floor(wits / 10) * 3)
  // One line for each stat, with what this many points give right now.
  const statNotes = (values, cfg) => [
    'Giám định đồ cổ dễ ra đồ quý hơn' + (cfg.thunderMax ? '. Dưới ' + cfg.thunderLuck + ' điểm thì dễ bị Thiên Lôi nhòm ngó' : ''),
    'Ẩu đả thắng người yếu hơn, làm công ích nhanh hơn ' + Math.round(values[1] / 5) + '%. Từ 40 điểm chuyển được bàn ghế',
    'Giải đố thêm ' + Math.floor(values[2] / 25) + ' tem, thú cưng thêm ' + Math.round((petPace(values[2]) - 1) * 100) + '% kinh nghiệm, ở trại ít hơn ' + campCut(values[2]) + '%',
    'Tốc độ đi bộ ' + Math.round(pace(values[3]) * 100) + '%',
    'Bắt thú thêm ' + Math.floor(values[4] / 5) + '%, né tấn công ' + dodgeOdds(values[4], cfg) + '%, sút bóng dễ vào hơn',
  ]
  const petFood = {
    kibble: { hp: 12, xp: 8 },
    pate: { hp: 25, xp: 14 },
    petMilk: { hp: 35, xp: 24 },
  }
  goods.kibble = ['Hạt giòn', '🥣', 2]
  goods.pate = ['Pa-tê', '🥫', 4]
  goods.petMilk = ['Sữa thú cưng', '🥛', 6]
  // Thrown at a neighbour on the square, or kept against it. See play.js for what each one does.
  const pranks = ['glue', 'iceBall', 'danceCandy', 'towel', 'mirror', 'hexCharm']
  goods.glue = ['Keo dán', '🧴', 15]
  goods.iceBall = ['Bóng băng', '🧊', 20]
  goods.danceCandy = ['Kẹo nhảy', '🍬', 15]
  goods.hexCharm = ['Bùa xui', '📜', 20]
  goods.towel = ['Khăn lau', '🧻', 5]
  goods.mirror = ['Gương phản đòn', '🪞', 30]
  const prankNotes = {
    glue: 'Ném vào hàng xóm trên sân: đi chậm còn một nửa trong 5 phút.',
    iceBall: 'Ném vào hàng xóm trên sân: đóng băng, không đi được trong 15 giây.',
    danceCandy: 'Ném vào hàng xóm trên sân: đứng nhảy múa trong 10 giây.',
    hexCharm: 'Dán vào hàng xóm trên sân: May mắn còn một nửa trong 3 phút, dễ bị Thiên Lôi nhòm ngó.',
    towel: 'Lau sạch keo dán trên người mình.',
    mirror: 'Để trong túi. Món đồ nghịch kế tiếp ném vào bạn sẽ dội lại người ném, rồi gương vỡ.',
  }
  const vet = { x: 1536, y: 514 }
  const petStats = ['Tốc độ', 'Sức bền', 'Tập trung']
  // Label, units, default, upper limit. A pet stores keys, never client-provided amounts.
  const buffs = {
    tamer: ['Thu phục thú hoang', ' điểm %', 10, 50],
    extraTem: ['Thưởng online', ' tem/lượt', 1, 5],
    swift: ['Tốc độ di chuyển', '%', 12, 30],
    giant: ['Kích thước chủ', '%', 25, 50],
    bargain: ['Giảm giá tiệm NPC', '%', 10, 10],
    property: ['Giảm giá mua nhà từ khu phố', '%', 5, 20],
    citizen: ['Điểm công dân', ' điểm', 3, 10],
    scholar: ['Thưởng giải đố', ' tem', 2, 10],
    appraiser: ['Giảm phí giám định', '%', 25, 80],
    endurance: ['Giảm hao sức khi đua', ' điểm', 3, 10],
  }
  const buffCount = (grade, k) => wildlife[k] || festive[k] ? grade : (grade === 5 ? 2 : grade === 4 ? 1 : 0)
  const effect = (pet, key, cfg) => (pet?.buffs?.includes(key) ? cfg[key] : 0)
  const discounted = (price, pet, key, cfg) => price - Math.floor((price * effect(pet, key, cfg)) / 100)
  const depotPrice = (entry, pet, cfg) =>
    Math.max(entry.offer + 1, discounted(entry.price, pet, 'bargain', cfg))
  const raceCost = (pet, won, cfg) =>
    (won ? cfg.petWinLoss : cfg.petDefeatLoss) - Math.min(cfg.petWinLoss - 1, effect(pet, 'endurance', cfg))
  const petXP = (level) => 20 + 10 * level
  const petOdds = (p, stat) => Math.min(90, 35 + p.stats[stat] + Math.floor(p.hp / 10))
  const tonics = ['fortune', 'power', 'focus', 'sprint', 'craft']
  tonics.forEach((key, i) => (goods[key] = ['Nước ' + stats[i].toLowerCase(), '🧪', 5]))
  for (const [slot, entries] of [
    [
      'Áo',
      [
        ['silk', 'Áo gấm', 2],
        ['sailor', 'Áo thủy thủ', 3],
        ['jacket', 'Áo khoác', 1],
        ['dress', 'Váy hồng', 0],
        ['vest', 'Áo ghi lê', 4],
      ],
    ],
    [
      'Kính',
      [
        ['specs', 'Kính gọng đỏ', 2],
        ['sunny', 'Kính đen', 3],
        ['stars', 'Kính ngôi sao', 0],
        ['aqua', 'Kính xanh', 4],
      ],
    ],
    [
      'Mũ',
      [
        ['sunhat', 'Mũ vành xanh', 4],
        ['rosehat', 'Mũ vành hồng', 0],
        ['beret', 'Băng đô trắng', 3],
        ['crown', 'Vương miện', 0],
        ['ribbon', 'Nơ đỏ', 4],
        ['chef', 'Mũ đầu bếp', 2],
        ['blackhat', 'Mũ phớt', 1],
      ],
    ],
  ])
    for (const [k, name, stat] of entries)
      goods[k] = [
        name,
        slot === 'Kính' ? '👓' : slot === 'Áo' ? '👕' : '🎩',
        k === 'crown' ? 35 : 9,
        1,
        slot,
        stat,
        k === 'crown' ? 5 : 3,
      ]
  // Worn on the back or carried in one hand. The pictures are in gear-art.js.
  const carried = []
  for (const [slot, entries] of [
    ['Mũ', [['minerHat', 'Mũ thợ mỏ', '⛑️', 18, 1, 3]]],
    [
      'Sau lưng',
      [
        ['angelWings', 'Cánh thiên thần', '🪽', 45, 0, 5],
        ['devilWings', 'Cánh ác quỷ', '🦇', 45, 1, 5],
        ['fairyWings', 'Cánh tiên', '🧚', 30, 2, 4],
        ['butterflyWings', 'Cánh bướm', '🦋', 28, 3, 4],
        ['heroCape', 'Áo choàng anh hùng', '🦸', 20, 1, 4],
        ['nightCape', 'Áo choàng đêm sao', '🌌', 24, 2, 4],
        ['guitar', 'Đàn ghi-ta', '🎸', 22, 4, 4],
      ],
    ],
    [
      'Cầm tay',
      [
        ['balloon', 'Bóng bay', '🎈', 6, 0, 1],
        ['snowGlobe', 'Cầu tuyết', '🔮', 14, 2, 3],
        ['pickleball', 'Vợt pickleball', '🏓', 16, 3, 3],
        ['badminton', 'Vợt cầu lông', '🏸', 14, 4, 3],
        ['waterGun', 'Súng nước', '🔫', 10, 3, 2],
        ['starLantern', 'Đèn ông sao', '🏮', 8, 0, 2],
        ['flashlight', 'Đèn pin', '🔦', 12, 4, 2],
        ['teddy', 'Gấu bông', '🧸', 12, 2, 2],
      ],
    ],
  ])
    for (const [k, name, icon, price, stat, power] of entries) {
      if (goods[k]) throw Error('Trùng vật phẩm ' + k)
      goods[k] = [name, icon, price, 1, slot, stat, power]
      carried.push(k)
    }
  // Worn things that shine at night: [half width, half height, strength, colour, 'beam' when it points ahead].
  const glows = {
    starLantern: [58, 19, 0.8, '255,150,84'],
    flashlight: [46, 15, 1, '255,240,190', 'beam'],
    minerHat: [54, 18, 1, '255,226,130', 'beam'],
    autumnBack: [60, 20, 0.75, '255,214,110'],
    fairyWings: [46, 15, 0.55, '140,255,214'],
    snowGlobe: [42, 14, 0.6, '150,214,255'],
    autumnHand: [58, 19, 0.8, '255,176,92'],
    winterHand: [42, 14, 0.6, '150,214,255'],
  }
  // Only holiday guests give this one.
  goods.santaHat = ['Mũ ông già Noel', '🎅', 0, 1, 'Mũ', 3, 5]
  // The tailor's outfits: one set a season, sold only while that season lasts. Each has seven pieces, from the hat to the ride, and all of them show.
  // name, two attributes that grow with the set, colour of its light, pieces
  const suitSlots = ['Mũ', 'Áo', 'Quần', 'Giày', 'Sau lưng', 'Cầm tay', 'Xe']
  const suits = {
    spring: ['Du Xuân', 0, 4, '#ffd95a', ['Khăn vấn Du Xuân', 'Áo dài Du Xuân', 'Quần lụa Du Xuân', 'Hài thêu Du Xuân', 'Cành mai Du Xuân', 'Quạt lụa Du Xuân', 'Lân Du Xuân']],
    summer: ['Sóng Biển', 3, 1, '#6ff0e6', ['Vương miện Sóng Biển', 'Áo Sóng Biển', 'Váy vảy Sóng Biển', 'Giày vỏ sò Sóng Biển', 'Vây cánh Sóng Biển', 'Đinh ba Sóng Biển', 'Cá heo Sóng Biển']],
    autumn: ['Trăng Rằm', 2, 0, '#ffc766', ['Trâm Trăng Rằm', 'Áo lụa Trăng Rằm', 'Váy mây Trăng Rằm', 'Hài mây Trăng Rằm', 'Vầng trăng Trăng Rằm', 'Đèn cá chép Trăng Rằm', 'Thỏ ngọc Trăng Rằm']],
    winter: ['Băng Tuyết', 4, 2, '#bfe6ff', ['Vương miện Băng Tuyết', 'Áo nhung Băng Tuyết', 'Quần Băng Tuyết', 'Ủng lông Băng Tuyết', 'Áo choàng Băng Tuyết', 'Quyền trượng Băng Tuyết', 'Xe trượt Băng Tuyết']],
  }
  const suitPrices = [140, 200, 130, 100, 260, 120, 420]
  // key of a piece: [season, place in the set]
  const suitOf = {}
  for (const [season, [, first, second, , names]] of Object.entries(suits))
    names.forEach((name, i) => {
      const k = season + ['Hat', 'Top', 'Legs', 'Shoes', 'Back', 'Hand', 'Ride'][i]
      suitOf[k] = [season, i]
      if (i < 6) return (goods[k] = [name, ['👑', '👘', '👖', '🥿', '✨', '🪭'][i], 0, 1, suitSlots[i], i % 2 ? second : first, 6])
      // The ride works like any other: it adds speed and wears out. Without a price of its own the garage never sells it.
      goods[k] = [name, '🎠', 0, 4, suitSlots[i]]
      vehicles[k] = [name, '🎠', suitPrices[i], 43]
      vehicleKeys.push(k)
      if (season !== 'winter') mounts.push(k)
    })
  const suitKeys = Object.keys(suitOf)
  const suitPrice = (k, cfg) => Math.max(1, Math.round((suitPrices[suitOf[k][1]] * cfg.suitPrice) / 100))
  // What each further piece of the same set adds, on top of the pieces themselves: [who gets it, points].
  const suitSteps = [['first', 2], ['second', 3], ['all', 2], ['first', 4], ['all', 5], ['second', 4], ['all', 4]]
  const suitStep = (season, i, cfg) => {
    const [who, n] = suitSteps[i], points = Math.round((n * cfg.suitBuff) / 100)
    return [who === 'all' ? null : suits[season][who === 'first' ? 1 : 2], points]
  }
  const suitCount = (gear, season) => new Set(gear.filter((k) => suitOf[k]?.[0] === season)).size
  function suitBonus(gear, cfg) {
    const sum = [0, 0, 0, 0, 0]
    for (const season of Object.keys(suits))
      for (let i = 0; i < suitCount(gear, season); i++) {
        const [stat, points] = suitStep(season, i, cfg)
        for (let j = 0; j < 5; j++) if (stat === null || stat === j) sum[j] += points
      }
    return sum
  }
  const fullSuit = (gear) => Object.keys(suits).find((season) => suitCount(gear, season) === suitSlots.length)
  // Every slot holds a main item and, over it, a piece from the tailor. Both count, only one of them is seen.
  // The look of a resident: the tailor's piece hides the main item, unless its owner hid the piece (off).
  function looks(items) {
    const worn = items.filter((o) => o.worn), skins = worn.filter((o) => suitOf[o.k] && !o.off), over = skins.map((o) => goods[o.k][4])
    return worn.filter((o) => (suitOf[o.k] ? !o.off : !over.includes(goods[o.k][4]))).map((o) => o.k)
  }
  // The same resident with one whole set showing, for the moment of a slay.
  const inSuit = (gear, season) => gear.filter((k) => !suitSlots.includes(goods[k]?.[4])).concat(suitKeys.filter((k) => suitOf[k][0] === season))
  // Points for the weekly beauty race: what is worn and the pet alongside.
  function beauty(items) {
    const worn = items.filter((o) => o.worn && !o.broken), dress = worn.filter((o) => goods[o.k][3] === 1 || suitOf[o.k])
    const pet = worn.find((o) => pets.includes(o.k))
    return {
      dress: dress.reduce((n, o) => n + 2 * ((goods[o.k][6] || 0) + (o.grade || 0) + (o.plus || 0)) + (suitOf[o.k] ? 8 : 0), 0) + (fullSuit(dress.map((o) => o.k)) ? 30 : 0),
      pet: pet ? 10 + 8 * (pet.grade || 0) + 2 * (pet.star || 0) + 2 * Math.min(20, pet.pet?.level || 1) : 0,
    }
  }
  // Faces for the chat, in the order of emoji.png, eight to a row.
  const emoji = '😀 😂 😊 😍 😘 😎 😋 😜 🤔 😳 😅 😴 😢 😭 😡 😱 🙄 🥺 😇 🤩 🥳 🤢 🤯 😈 👍 👎 👏 🙏 👋 💪 ❤️ 🔥'.split(' ')
  // Limited accessories have no NPC retail price and always use mythic stats.
  const relics = ['retroWatch', 'flipPhone', 'cassette', 'windSkates', 'dragonPack']
  // While worn: the setting that holds the strength, the name of the power and what it does.
  // Finding each one earns its title, the whole set earns relicSet.
  const relicPowers = {
    retroWatch: ['relicTurns', 'Ngưng đọng thời gian', (n) => 'Thêm ' + n + ' lượt mỗi ngày ở mọi trò và công ích'],
    flipPhone: ['relicPhone', 'Sóng căng cả ngày', (n) => 'Tem online tích nhanh gấp ' + n],
    cassette: ['relicQuiz', 'Bộ não phát lại', (n) => 'Thưởng giải đố gấp ' + n],
    windSkates: ['relicWork', 'Lướt như gió', (n) => 'Công ích trả gấp ' + n + ' và xong nhanh gấp đôi'],
    dragonPack: ['relicGames', 'Lửa chiến thắng', (n) => 'Tem từ hứng hoa, thùng rác, hố cát, trò giữa sân, ném vòng và sút bóng gấp ' + n],
  }
  const relicTitles = {
    retroWatch: 'Người giữ Sao Băng',
    flipPhone: 'Cánh én gọi xuân',
    cassette: 'Giai điệu mùa hè',
    windSkates: 'Tay lái Gió Lốc',
    dragonPack: 'Thủ lĩnh Rồng Lửa',
  }
  const relicSetTitle = 'Huyền thoại 2K'
  Object.assign(goods, {
    retroWatch: ['Đồng hồ Sao Băng', '⌚', 0, 1, 'Đồng hồ', 3, 7],
    flipPhone: ['Điện thoại nắp gập Cánh Én', '📱', 0, 1, 'Điện thoại', 0, 7],
    cassette: ['Máy nghe băng Mùa Hè', '📼', 0, 1, 'Máy nghe nhạc', 2, 7],
    windSkates: ['Giày patin Gió Lốc', '🛼', 0, 1, 'Giày', 4, 7],
    dragonPack: ['Ba lô Rồng Lửa', '🎒', 0, 1, 'Sau lưng', 1, 7],
  })
  const boxes = ['wood', 'bronze', 'silver', 'gold', 'platinum', 'diamond']
  // A wooden box and the boxes of the holidays have no lock. Every other box has a key of its own metal, never sold.
  const boxKeys = { bronze: 'keyBronze', silver: 'keySilver', gold: 'keyGold', platinum: 'keyPlatinum', diamond: 'keyDiamond' }
  const keyKinds = Object.values(boxKeys)
  keyKinds.forEach((k, i) => (goods[k] = ['Chìa khoá ' + ['đồng', 'bạc', 'vàng', 'bạch kim', 'kim cương'][i], '🗝️']))
  // How often each key turns up when one is found, in percent.
  const keyRates = [50, 28, 14, 6, 2]
  const keySources = 'Điểm danh, đào cát, bới rác, chơi trò chơi, hộp sự kiện. Ba chìa giống nhau dung hợp thành chìa bậc trên.'
  // A box for each holiday, filled with its pets and things.
  const festBoxes = { boxNoel: 'noel', boxTet: 'tet', boxMoon: 'moon', boxWeen: 'ween', boxCream: 'cream', boxLand: 'land' }
  for (const [k, day] of Object.entries(festBoxes)) goods[k] = ['Hộp ' + festiveNames[day], '🎁']
  const festTreats = {
    noel: ['santaHat', 'snowGlobe', 'teddy', 'iceBall'], tet: ['rosehat', 'silk', 'clover5', 'eggDragon'], moon: ['starLantern', 'balloon', 'cake', 'clover4'],
    ween: ['devilWings', 'nightCape', 'blackhat', 'danceCandy'], cream: ['waterGun', 'sunhat', 'aqua', 'sunny'], land: ['heroCape', 'flashlight', 'lotus', 'clover4'],
  }
  const festSuits = { noel: 'winter', tet: 'spring', moon: 'autumn', ween: 'autumn', cream: 'summer', land: 'autumn' }
  const openFee = (k, pet, cfg) => (boxes.includes(k) ? discounted(cfg.fee[boxes.indexOf(k)], pet, 'appraiser', cfg) : 0)
  // Things to wear may come with sealed lines. Nobody knows them before the antique keeper breaks the seal.
  const sealable = (o) => goods[o.k][3] === 1 && !!goods[o.k][4] && o.k !== 'ring' && !suitOf[o.k] && !relics.includes(o.k)
  const sealLines = (grade) => 1 + Math.floor((grade || 0) / 2)
  // The race looks at the pet alone, so that one is not among the lines.
  const sealBuffs = Object.keys(buffs).filter((k) => k !== 'endurance')
  const sealFee = (o, pet, cfg) => discounted(cfg.sealFee * ((o.grade || 0) + 1), pet, 'appraiser', cfg)
  const sealOdds = (o, luck, cfg) => Math.max(5, Math.min(95, cfg.sealOdds - cfg.sealHard * (o.grade || 0) + Math.floor((Math.max(0, luck) * cfg.sealLuck) / 100)))
  const lineText = (l, cfg) => (l.buff ? buffs[l.buff][0] + ' ' + cfg[l.buff] + buffs[l.buff][1] : stats[l.stat] + ' +' + l.n)
  const loot = ['trash', 'tem', 'cake', 'hat', 'pearl', 'thread', 'scissors', ...boxes]
  const vows = ['thread', 'betel', 'pastry', 'tea', 'candles']
  const depot = { x: 64, y: 802 }
  // Items without a retail price still have a fixed reference value in tem.
  const depotValues = {
    ...Object.fromEntries(Object.entries(flowers).map(([k, v]) => [k, v[2]])),
    ...Object.fromEntries(Object.keys({ ...wildlife, ...festive }).map(k => [k, 12 * tierOf(k)])),
    // The grade multiplies these. A super-rare item is always mythic, a medal has the grade of its rank.
    santaHat: 60,
    retroWatch: 50,
    flipPhone: 50,
    cassette: 50,
    windSkates: 50,
    dragonPack: 50,
    trash: 1,
    fishBone: 1,
    pearl: 20,
    gem: 40,
    scissors: 120,
    ring: 60,
    medal: 15,
    wood: 5,
    bronze: 12,
    silver: 25,
    gold: 60,
    platinum: 150,
    diamond: 400,
    ...Object.fromEntries(Object.keys(festBoxes).map((k) => [k, 40])),
  }
  const rarityRates = [100, 150, 200, 300, 500, 800]
  // The words for how good a thing is, with its stars.
  const gradeName = (o) => (relics.includes(o.k) ? 'Siêu hiếm' : grades[o.grade]) + (o.star ? ' ' + '★'.repeat(o.star) : '')
  const isSouvenir = (o) => !!o.signed || o.k === 'medal' || o.k === 'ring'
  // Only interchangeable, unequipped items may share a fixed-price listing.
  function stockKey(o) {
    if (
      isSouvenir(o) ||
      o.worn ||
      pets.includes(o.k) ||
      vehicleKeys.includes(o.k) ||
      Object.keys(o).some((k) => !['id', 'k', 'grade', 'worn', 'lastPrice'].includes(k))
    )
      return '#' + o.id
    return o.k + '/' + (o.grade ?? 0)
  }
  // For the save file and the way to the browser: plain things that are alike share one entry.
  // ids and at hold the steps from one number to the next, so everything keeps its own id and place.
  const steps = (list) => list.map((n, i) => n - (i ? list[i - 1] : 0))
  const sums = (list) => list.reduce((out, n) => [...out, n + (out.length ? out[out.length - 1] : 0)], [])
  function packItems(list) {
    const groups = new Map(), rest = []
    list.forEach((o, i) => {
      const plain = Number.isInteger(o.id) && Object.keys(o).join() === 'id,k,grade'
      const key = plain ? o.k + '/' + o.grade : i
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key).push([o, i])
    })
    for (const group of groups.values())
      if (group.length < 4) rest.push(...group)
      else rest.push([{ k: group[0][0].k, grade: group[0][0].grade, ids: steps(group.map(([o]) => o.id)), at: steps(group.map(([, i]) => i)) }, group[0][1]])
    return rest.sort((a, b) => a[1] - b[1]).map(([o]) => o)
  }
  function unpackItems(list) {
    if (!list.some((o) => o.ids)) return list
    const out = [], single = []
    for (const o of list) {
      if (!o.ids) { single.push(o); continue }
      const ids = sums(o.ids), at = sums(o.at)
      ids.forEach((id, i) => (out[at[i]] = { id, k: o.k, grade: o.grade }))
    }
    let free = 0
    for (const o of single) {
      while (out[free]) free++
      out[free] = o
    }
    return out
  }
  // How many things exactly alike lie in one place of the bag.
  const pileMax = 999
  // The most things thrown at once, so the square stays walkable.
  const throwMax = 30
  function marketKey(e) {
    return e.o && !e.end ? e.seller + '/' + e.price + '/' + stockKey(e.o) : '#' + e.id
  }
  function depotQuote(o, cfg) {
    if (o.k === 'tem' || !Object.hasOwn(goods, o.k)) return null
    const base = o.k === 'thread' ? cfg.thread : o.k === 'lasso' ? cfg.lassoPrice : suitOf[o.k] ? suitPrice(o.k, cfg) : goods[o.k][2] || depotValues[o.k]
    const grade = o.grade ?? 0
    if (!base || !Number.isInteger(grade) || !rarityRates[grade]) return null
    const common = Math.max(1, Math.floor((base * cfg.depotRate) / 100))
    const value = Math.ceil((Math.max(common + grade, Math.ceil((common * rarityRates[grade]) / 100)) * (10 + (o.star || 0))) / 10)
    const souvenir = isSouvenir(o)
    const offer = souvenir ? Math.ceil((value * (100 + cfg.depotBonus)) / 100) : value
    return { offer, price: offer + Math.ceil((offer * cfg.depotMargin) / 100), souvenir }
  }
  const fair = { x:1440, y:188, atX:1408, atY:226, delay:1050,
    // The prizes on the table, back to front, on a picture 480 wide. The duck swims, the bottles stand.
    prizes: [
      { k:'duck', y:150, worth:3, rx:17, ry:11 },
      { k:'tall', x:165, y:192, worth:2, rx:21, ry:12 }, { k:'tall', x:315, y:192, worth:2, rx:21, ry:12 },
      { k:'low', x:105, y:234, worth:1, rx:27, ry:14 }, { k:'low', x:240, y:234, worth:1, rx:27, ry:14 }, { k:'low', x:375, y:234, worth:1, rx:27, ry:14 },
    ],
    memoFrom:3, memoGift:5, memoMost:10, memoStep:600, memoStat:{ betel:4, pastry:2, tea:1, candles:3 },
  }
  const swing = (t,period) => 1 - Math.abs((t % period) / (period / 2) - 1)
  // The first tap stops the ring from side to side, the second one sets how far it flies.
  const ringAim = t => 60 + 360 * swing(t, 3600)
  const ringReach = (t,at) => 246 - 112 * swing(t - at, 2600)
  const duckAt = t => 240 + 135 * Math.sin(t / 1900)
  // Which prize the ring falls over. A steady hand (Khéo léo) forgives a few pixels more.
  const ringHit = (at,to,craft=0) => {
    const x = ringAim(at), y = ringReach(to,at), more = Math.min(8, craft / 10)
    let best = -1, near = 1
    fair.prizes.forEach((p,i) => {
      const d = Math.hypot((x - (p.x ?? duckAt(to))) / (p.rx + more), (y - p.y) / (p.ry + more / 2))
      if (d <= near) { best = i; near = d }
    })
    return { x, y, peg:best }
  }
  const games = {solve:'Giải đố',kick:'Ghi bàn',attempt:'Nhớ nhanh',rings:'Ném vòng · vịt vàng'}
  const listingFee = (minutes,cfg)=> Math.ceil(minutes/15)*cfg.auctionFee
  const homeNameMax = 12
  const homeKinds = {flat:'Căn hộ',house:'Nhà riêng',villa:'Biệt thự'}
  // Config keys for how many of each kind exist and how many rooms each one has.
  const homeStock = {flat:['flats'],house:['houses','houseRooms'],villa:['villas','villaRooms'],hotel:['hotels','rooms']}
  // The town keeps the difference between the base price and what the owner receives.
  const isSunday = date => new Date(date + 'T00:00:00Z').getUTCDay() === 0
  function homeQuote(kind,cfg) {
    if(!Object.hasOwn(homeKinds,kind))return null
    const base=cfg[kind], offer=Math.floor(base*cfg.homeRate/100)
    return {base,offer,margin:base-offer}
  }
  const supplier = {x:160,y:850}
  // Everything that decorates the town itself: signs, text effects and outdoor items.
  const contractor = {x:544,y:850}
  const tailor = {x:288,y:850}
  // The wishing spirit's well, along the hedge right of the gate, in a row with the bins, the sandpit and the phoenix tree.
  const genie = {x:1056,y:860}
  // The make-up artist, at the top of the left edge.
  const salon = {x:416,y:850}
  // The podium with the three cups, right of the notice board.
  const awards = {x:352,y:170}
  const board = {x:480,y:146}
  // Name, price, and whether it belongs to the town. Sizes on the grid are in decor.js.
  const supplies = {
    pcDesk:['Bàn máy tính CRT',65],studyDesk:['Bàn viết',26],swivelChair:['Ghế xoay',14],fileCabinet:['Tủ hồ sơ',29],
    printer:['Máy in',28],coffeeBar:['Tủ pha cà phê',38],waterCooler:['Bình nước nóng lạnh',22],washBasin:['Bồn rửa',20],
    teaSet:['Bàn trà gỗ',18],tvSet:['Tivi màu',45],fan:['Quạt cây',15],cabinet:['Tủ gỗ',32],
    bed:['Giường ngủ',38],housePlant:['Cây cảnh để sàn',12],
    bookshelf:['Kệ sách',40],sofa:['Sofa vải',48],armchair:['Ghế bành',22],fridge:['Tủ lạnh',50],stove:['Bếp ga',42],washer:['Máy giặt',45],
    roundTable:['Bàn ăn khăn caro',30],stool:['Ghế đẩu nhựa',5],wardrobe:['Tủ quần áo',45],floorLamp:['Đèn cây',20],aquarium:['Bể cá cảnh',55],
    altar:['Bàn thờ gia tiên',60],piano:['Đàn piano',120],arcade:['Máy game thùng',90],
    rugRound:['Thảm vải vụn',18],rugFlower:['Thảm hoa hồng',25],mat:['Chiếu cói hoa',10],rugPersian:['Thảm Ba Tư',40],
    painting:['Tranh làng quê',20],calendar:['Lịch bloc',6],wallClock:['Đồng hồ quả lắc',28],windowBox:['Cửa sổ chậu hoa',30],ovalMirror:['Gương bầu dục',18],
    fairyLights:['Dây đèn nháy',22],poster:['Áp phích ban nhạc',8],lanternPair:['Đèn lồng đôi',18],wallShelf:['Kệ treo tường',20],palmHat:['Nón lá treo',8],paperFan:['Quạt giấy lớn',15],
    bench:['Ghế công viên',40,true],streetLight:['Đèn đường',55,true],fence:['Hàng rào',25,true],
    planter:['Chậu cây',20,true],flowers:['Bồn hoa',30,true],
    stoneTable:['Bàn đá cờ tướng',60,true],flowerArch:['Cổng hoa giấy',90,true],statue:['Tượng vịt vàng',150,true],lanternPole:['Cột đèn lồng',45,true],
    swing:['Xích đu gỗ',110,true],bikeRack:['Giá để xe đạp',35,true],hedge:['Hàng cây cắt tỉa',25,true],pond:['Hồ sen nhỏ',130,true],
    snowmanHat:['Người tuyết đội mũ',60,true],
    snowmanScarf:['Người tuyết quàng khăn',60,true],
    giftPile:['Đống hộp quà',45,true],
    giftBig:['Hộp quà lớn',35,true],
    candyCane:['Cột kẹo gậy',30,true],
    reindeerLight:['Tuần lộc đèn',90,true],
    maiPot:['Chậu mai vàng',70,true],
    daoPot:['Chậu đào hồng',70,true],
    kumquatPot:['Chậu quất',55,true],
    neuPole:['Cây nêu',65,true],
    beachSet:['Dù và ghế nằm',75,true],
    surfboard:['Ván lướt sóng',30,true],
    iceCreamSign:['Cây kem lớn',40,true],
    starLamp:['Đèn ông sao',50,true],
    moonRabbit:['Thỏ ngọc phát sáng',80,true],
    pumpkinPile:['Đống bí ngô',45,true],
    ghostLamp:['Ma nhỏ phát sáng',40,true],
    hayBale:['Đống rơm mùa gặt',35,true],
  }
  for(const [k,[name,price,outside]] of Object.entries(supplies)) {
    if(outside)continue
    goods[k]=[name,'🪑',0,5]
    depotValues[k]=price
  }
  // Where furniture stood before the grid. Only used to move old towns over.
  const streetSpots=[[230,560],[230,690],[350,620],[470,690],[610,620],[740,250],[930,235],[1110,265],[1330,235],
    [590,380],[630,260],[1040,430],[1290,410],[690,680],[930,680],[1090,620]]
  const roomSpots=Array.from({length:18},(_,i)=>[214+74*(i%6),131+52*Math.floor(i/6)])
  const airEvents = {
    airMeeting: 'Họp khu phố',
    airDuo: 'Đôi bạn cùng tiến mỗi tuần',
    airPaper: 'Báo tường ra số mới',
    airRank: 'Trao giải thi đua mỗi tuần',
    airFestival: 'Mở hội giữa sân',
    airBudget:'Quà và giải thưởng khu phố',
    airAchievement: 'Thành tựu và thăng hạng',
    airLottery: 'Kết quả xổ số và người trúng',
    airMarriage: 'Kết hôn',
    airDivorce: 'Ly hôn',
    airVilla: 'Mua biệt thự',
    airRelic: 'Tìm được vật phẩm siêu hiếm',
    airRain: 'Mưa vật phẩm',
    airHotel: 'Trúng đấu giá khách sạn',
    airHotelOpen: 'Mở phiên đấu giá khách sạn',
    airElection: 'Mở bầu cử và công bố kết quả',
    airBirthday: 'Sinh nhật công khai',
    airProject: 'Khởi công và khánh thành',
    airQuiz: 'Câu đố mới',
  }
  const config = {
    zooLimit: ['Số thú ký gửi mỗi người', 2, 0, 50],
    zooFee: ['Phí ký gửi mỗi 15 phút (tem)', 1, 0, 10000],
    zooMinutes: ['Thời hạn ký gửi tối đa (phút)', 1440, 1, 1440],
    festivePark: ['Thú sự kiện ghé công viên khi có lễ (%)', 50, 0, 100],
    parkSeconds: ['Đổi đàn thú trong công viên (giây)', 90, 10, 3600],
    lassoPrice: ['Giá dây thừng (tem)', 3, 1, 10000],
    ...Object.fromEntries([1,2,3,4].flatMap((n,i) => [
      ['spawnT'+n, ['T'+n+' · Xuất hiện (%)', [55,28,13,4][i], 0, 100]],
      ['catchT'+n, ['T'+n+' · Thu phục (%)', [80,55,30,12][i], 0, 100]],
    ])),
    ...Object.fromEntries(grades.map((name,i) => ['wildGrade'+i, [name+' (%)', [40,26,17,10,5,2][i], 0, 100]])),
    auctionFee:['Phí đăng mỗi 15 phút (tem)',1,0,10000],
    bidStep:['Bước giá tối thiểu (tem)',1,1,1000000],
    relicGold: ['Hộp vàng · cơ hội siêu hiếm (%)', 1, 0, 100],
    relicDig: ['Đào cát · cơ hội siêu hiếm (‰)', 5, 0, 1000],
    relicTurns: ['Đồng hồ Sao Băng · thêm lượt mỗi ngày', 3, 0, 50],
    relicPhone: ['Điện thoại Cánh Én · nhân tốc độ tem online', 2, 1, 10],
    relicQuiz: ['Máy nghe băng Mùa Hè · nhân thưởng giải đố', 3, 1, 10],
    relicWork: ['Giày patin Gió Lốc · nhân tem công ích', 2, 1, 10],
    relicGames: ['Ba lô Rồng Lửa · nhân tem trò chơi', 2, 1, 10],
    relicSet: ['Đeo đủ bộ · cộng mỗi chỉ số', 10, 0, 40],
    suitPrice: ['Tiệm may · giá so với giá gốc (%)', 100, 10, 1000],
    suitBuff: ['Tiệm may · buff theo bộ (%)', 100, 0, 300],
    salonSkin: ['Hoá trang · màu da', 15, 0, 10000],
    salonHair: ['Hoá trang · kiểu tóc', 12, 0, 10000],
    salonDye: ['Hoá trang · màu tóc', 8, 0, 10000],
    salonEyes: ['Hoá trang · màu mắt', 8, 0, 10000],
    salonSwim: ['Hoá trang · màu đồ bơi', 4, 0, 10000],
    salonBeard: ['Hoá trang · râu', 8, 0, 10000],
    salonBeardDye: ['Hoá trang · màu râu', 5, 0, 10000],
    salonCheeks: ['Hoá trang · má', 6, 0, 10000],
    salonBrow: ['Hoá trang · dấu trên trán', 8, 0, 10000],
    salonScar: ['Hoá trang · sẹo', 8, 0, 10000],
    salonBuild: ['Hoá trang · dáng người', 10, 0, 10000],
    repairPercent: ['Tiệm xe · sửa từ 0% đến 100% (% giá xe)', 20, 1, 100],
    depotRate: ['Vựa đồ cũ · thu mua (% giá gốc)', 40, 1, 90],
    depotBonus: ['Vựa đồ cũ · cộng cho kỷ vật (%)', 100, 1, 500],
    depotMargin: ['Vựa đồ cũ · cộng khi bán lại (%)', 30, 1, 300],
    start: ['Tem khởi đầu', 30],
    rehabMinutes: ['Phút cơ bản (0 = theo TKP)', 0, 0, 60],
    rehabFine: ['Phạt cơ bản (tem)', 50, 1, 100000],
    cardLimit: ['Số thẻ để vào trại', 5, 1, 20],
    campRaises: ['Mức phạt cao nhất trong ngày (lần)', 3, 1, 10],
    thunderLuck: ['Bị nhòm ngó khi May mắn dưới', 50, 1, 100],
    thunderGap: ['Mỗi người cách nhau ít nhất (phút)', 5, 0, 1440],
    thunderWave: ['Giữa hai đợt sét ít nhất (phút)', 1, 0, 1440],
    dodgeMax: ['Né tấn công khi Khéo léo 100 (%)', 30, 0, 100],
    thunderMax: ['Khả năng cao nhất mỗi phút (%), 0 là tắt', 12, 0, 100],
    daily: ['Điểm danh', 5],
    work: ['Công ích', 3],
    seconds: ['Giây công ích', 30, 1],
    exerciseSeconds: ['Thời lượng tập thể dục (giây thực)', 120, 1, 3600],
    quiz: ['Giải đố', 2],
    petWeak: ['Ngưỡng sức khỏe yếu', 20, 1, 60],
    vetFee: ['Phí khám và hồi đầy sức khỏe', 5, 0, 500],
    petWinLoss: ['Sức khỏe mất khi thắng', 12, 1, 39],
    petDefeatLoss: ['Sức khỏe mất khi thua', 22, 2, 60],
    tonicBonus: ['Điểm mỗi bình nước', 5, 1, 20],
    tonicMinutes: ['Thời hạn bình nước (phút)', 15, 1, 120],
    social: ['Ngưỡng NOXH', 20, 11],
    flat: ['Giá căn hộ', 300, 1],
    house: ['Giá nhà', 1500, 1],
    villa: ['Giá biệt thự', 7500, 1],
    // Capped at 80 so the largest pet discount can never make a round trip profitable.
    homeRate: ['Thu mua lại nhà (% giá cơ sở)', 70, 1, 80],
    // The four oldest houses and the first hotel have a place on the map, so they always stay.
    flats: ['Số căn hộ', 50, 0, 5000],
    houses: ['Số nhà riêng', 10, 4, 200],
    villas: ['Số biệt thự', 7, 0, 60],
    hotels: ['Số khách sạn', 2, 1, 20],
    houseRooms: ['Phòng mỗi nhà riêng', 2, 1, 20],
    villaRooms: ['Phòng mỗi biệt thự', 4, 1, 20],
    rooms: ['Phòng mỗi khách sạn', 10, 1, 100],
    chiefReviews: ['Khảo sát · số lần mỗi cư dân đánh giá trong một nhiệm kỳ', 3, 1, 100],
    chiefRaters: ['Khảo sát · số người tối thiểu để tính hài lòng', 3, 1, 200],
    chiefPay0: ['Lương mức Chưa đạt (tem/nhiệm kỳ)', 50, 0, 1000000],
    chiefPay1: ['Lương mức Đạt (tem/nhiệm kỳ)', 100, 0, 1000000],
    chiefMark1: ['Mốc Đạt · hài lòng từ (%)', 50, 1, 100],
    chiefPay2: ['Lương mức Tốt (tem/nhiệm kỳ)', 200, 0, 1000000],
    chiefMark2: ['Mốc Tốt · hài lòng từ (%)', 70, 1, 100],
    chiefPay3: ['Lương mức Xuất sắc (tem/nhiệm kỳ)', 300, 0, 1000000],
    chiefMark3: ['Mốc Xuất sắc · hài lòng từ (%)', 90, 1, 100],
    hotelBid: ['Giá mở phiên khách sạn', 20, 1],
    minutes: ['Phút đấu giá khách sạn', 15, 1, 1440],
    ticket: ['Giá vé số', 2, 1],
    lottoSmall: ['Vé số · giải nhì, đúng 2 số (tem/vé)', 10, 0, 10000],
    lottoSunday: ['Vé số · kỳ chủ nhật quay trong các vé đã bán (1 = bật)', 1, 0, 1],
    welcome: ['Chào phố · thưởng mỗi bước cho người mới', 10, 0, 1000],
    speaker: ['Phát loa', 2],
    rename: ['Đổi tên', 10],
    gender: ['Đổi giới tính', 20],
    marriage: ['Kết hôn', 30],
    divorce: ['Ly hôn', 20],
    thread: ['Chỉ se duyên', 100, 1],
    recovery: ['Tìm lại đồ (%)', 10, 0, 100],
    // 1440 real minutes for one town day is real time, 1 is the fastest.
    dayMinutes: ['Số phút thật cho 1 ngày trong phố', 1440, 1, 1440],
    weatherMode: ['Thời tiết sân khu phố', 0, 0, 4],
    // Minute of the day the sky shows, -1 to follow the clock.
    skyTime: ['Giờ của bầu trời', -1, -1, 1440],
    figure: ['Cỡ nhân vật trên sân (%)', 100, 100, 300],
    npcFigure: ['Cỡ NPC trên sân (%)', 100, 100, 200],
    petFigure: ['Cỡ thú cưng (%)', 150, 100, 300],
    itemFigure: ['Cỡ vật phẩm rơi trên sân (%)', 150, 100, 300],
    digLevel: ['Đào cát · độ khó (0 dễ, 1 vừa, 2 khó, 3 rất khó)', 2, 0, 3],
    sceneNames: ['Tên cảnh vật trên sân (1 = hiện)', 1, 0, 1],
    seasonMode: ['Hiệu ứng mùa trên sân', 0, 0, 4],
    nightDark: ['Độ tối ban đêm (%, 0 = tắt)', 55, 0, 80],
    petalTurns: ['Hứng hoa phượng · lượt có quà mỗi ngày', 3, 0, 50],
    searchTurns: ['Phân loại rác · lượt có quà mỗi ngày', 5, 0, 500],
    digTurns: ['Đào cát · lượt có quà mỗi ngày', 5, 0, 500],
    festivalGift: ['Quà ngày lễ · tem mỗi dịp', 5, 0, 10000],
    meetingMinutes: ['Họp khu phố · phút biểu quyết', 5, 1, 60],
    meetingPoints: ['Họp khu phố · điểm công dân mỗi ngày dự', 2, 0, 20],
    eventGift: ['Khách mời sự kiện · tem quà mỗi ngày', 10, 0, 10000],
    eventTurns: ['Khách mời sự kiện · chuyến chơi mỗi ngày', 3, 0, 500],
    centerStar: ['Trò giữa sân · tem mỗi ngôi sao', 2, 0, 1000],
    eventStar: ['Khách mời sự kiện · tem mỗi ngôi sao', 1, 0, 1000],
    eventSwap: ['Số món dư đổi 1 món còn thiếu', 3, 2, 20],
    eventSet: ['Thưởng đủ bộ sưu tập sự kiện (tem)', 100, 0, 100000],
    wellTurns: ['Trò giữa sân · lượt chung mỗi ngày', 10, 0, 500],
    workTurns: ['Công ích · lượt mỗi ngày', 10, 0, 500],
    kickTurns: ['Sút bóng · lượt có tem mỗi ngày', 10, 0, 500],
    ringsTurns: ['Ném vòng · lượt có thưởng mỗi ngày', 10, 0, 500],
    fairTurns: ['Nhớ nhanh · lượt có lễ vật mỗi ngày', 5, 0, 500],
    triviaTurns: ['Đố vui của Sóc · số câu mỗi ngày', 5, 0, 20],
    race1: ['Thi đua tuần · tem giải Nhất', 10, 0, 100000],
    race2: ['Thi đua tuần · tem giải Nhì', 6, 0, 100000],
    race3: ['Thi đua tuần · tem giải Ba', 3, 0, 100000],
    flowerGame: ['Hoa · tỉ lệ nhận khi thắng trò chơi (%)', 35, 0, 100],
    flowerBox: ['Hoa · tỉ lệ kèm khi mở hộp (%)', 40, 0, 100],
    flowerCamp: ['Hoa · số hoa mang về khi mãn hạn cải tạo', 2, 0, 20],
    triviaTem: ['Đố vui của Sóc · tem mỗi câu đúng', 1, 0, 1000],
    curse: ['Điểm trừ lời nguyền', 3, 1, 40],
    flair: ['Xí xọn · giá hiệu ứng (% giá gốc)', 100, 1, 1000],
    batch: ['Món mỗi đợt', 10, 1, 50],
    waves: ['Số đợt mưa mặc định', 3, 1, 50],
    gap: ['Giây giữa các đợt', 30, 1, 600],
  }
  for (const [key, [label, unit, value, max]] of Object.entries(buffs))
    config[key] = ['Buff · ' + label + ' (' + unit.trim() + ')', value, 1, max]
  const capacityKeys = ['stuffLimit', 'wearLimit', 'medalLimit', 'petLimit', 'rideLimit', 'suppliesLimit']
  capacityKeys.forEach((k, i) => (config[k] = ['Ô túi ' + bags[i], [48, 40, 80, 48, 12, 40][i], 1, 500]))
  // A resident can enlarge each part of the bag a few times. Every step costs twice the one before.
  config.fuseFee = ['Dung hợp · phí bậc Thường, gấp đôi mỗi bậc (tem)', 20, 1, 1000000]
  config.fuseHigh = ['Dung hợp · phí từ Sử thi nhân thêm (lần)', 2, 1, 20]
  config.fuseWear = ['Dung hợp · số món mỗi lần với đồ mặc', 4, 2, 5]
  config.fusePets = ['Dung hợp · số món mỗi lần với thú và xe', 2, 2, 5]
  config.fuseRate = ['Dung hợp · tỉ lệ gốc ở bậc Thường, giảm 5 mỗi sao (%)', 90, 1, 100]
  config.fuseHard = ['Dung hợp · khó thêm mỗi bậc phẩm (%)', 8, 0, 20]
  config.fuseLuck = ['Dung hợp · 100 May mắn cộng thêm (%)', 20, 0, 100]
  config.fuseMax = ['Dung hợp · tỉ lệ cao nhất (%)', 95, 1, 100]
  config.fuseRelic = ['Dung hợp siêu hiếm · phí mỗi sao (tem)', 1000, 1, 1000000]
  config.keyFind = ['Chìa khoá · tỉ lệ khi đào cát, bới rác (%)', 8, 0, 100]
  config.keyDaily = ['Chìa khoá · tỉ lệ khi điểm danh (%)', 10, 0, 100]
  config.keyGame = ['Chìa khoá · tỉ lệ khi thắng trò chơi (%)', 10, 0, 100]
  config.boxGame = ['Hộp đồng, bạc, vàng · tỉ lệ khi thắng trò chơi (%)', 20, 0, 100]
  config.festDaily = ['Hộp sự kiện · tỉ lệ khi điểm danh, từ ngày thứ hai (%)', 30, 0, 100]
  config.festPet = ['Hộp sự kiện · tỉ lệ ra thú cưng (%)', 35, 0, 100]
  config.festBox = ['Hộp sự kiện · tỉ lệ khi trọn sao một chuyến (%)', 60, 0, 100]
  config.festSuit = ['Hộp sự kiện · tỉ lệ ra trang phục mùa (%)', 6, 0, 100]
  config.sealChance = ['Phong ấn · tỉ lệ đồ mặc từ hộp, giếng, mưa có dòng ẩn (%)', 35, 0, 100]
  config.sealFee = ['Giải phong ấn · phí, nhân theo phẩm (tem)', 25, 0, 1000000]
  config.sealOdds = ['Giải phong ấn · tỉ lệ gốc ở bậc Thường (%)', 75, 1, 100]
  config.sealHard = ['Giải phong ấn · khó thêm mỗi bậc phẩm (%)', 9, 0, 20]
  config.sealLuck = ['Giải phong ấn · 100 May mắn cộng thêm (%)', 20, 0, 100]
  config.offerFee = ['Hiến tế · phí bậc Thường, gấp đôi mỗi bậc (tem)', 20, 1, 1000000]
  config.offerRelic = ['Hiến tế ra Thần thoại · cơ hội là siêu hiếm (%)', 5, 0, 100]
  config.landmarkCost = ['Landmark · giá so với bảng giá (%)', 100, 1, 1000]
  config.landmarkWork = ['Landmark · số công so với bảng giá (%)', 100, 1, 1000]
  config.landmarkDays = ['Landmark · số ngày thi công tối thiểu so với bảng giá (%)', 100, 0, 1000]
  config.landmarkLock = ['Landmark · đã góp từ bao nhiêu phần trăm thì phải xây xong mới được đổi', 50, 1, 100]
  config.landmarkIdle = ['Landmark · số ngày không ai góp thì được đổi', 7, 1, 365]
  config.landmarkShift = ['Landmark · phút mỗi ca góp công', 10, 1, 240]
  config.landmarkPicks = ['Landmark · số lần KPT được chọn mỗi nhiệm kỳ', 1, 0, 100]
  config.landmarkTurns = ['Landmark · số ca mỗi ngày', 5, 0, 100]
  config.landmarkQuizEach = ['Landmark · số câu đố đúng trung bình mỗi cư dân để mở buff đặc biệt', 6, 1, 10]
  config.landmarkQuizDaily = ['Landmark · số câu đố mỗi người trả lời mỗi ngày', 1, 1, 10]
  config.landmarkQuizTem = ['Landmark · tem cho mỗi câu đố đúng', 1, 0, 1000]
  config.landmarkWage = ['Landmark · tem công mỗi ca', 1, 0, 1000]
  config.festivalTurns = ['Quảng trường lễ hội · số món góp mỗi ngày', 1, 0, 100]
  config.festivalWage = ['Quảng trường lễ hội · tem cho mỗi món góp', 3, 0, 1000]
  config.festivalGoal = ['Quảng trường lễ hội · số món cho mốc 1 (mốc 2 gấp 3, mốc 3 gấp 6)', 5, 1, 10000]
  config.festivalPrize = ['Quảng trường lễ hội · tem quà mốc 1 cho mỗi người góp (mốc 2 gấp 2, mốc 3 gấp 3)', 10, 0, 100000]
  config.gardenTurns = ['Vườn chung · số lượt tưới giúp mỗi ngày', 5, 0, 100]
  config.gardenWage = ['Vườn chung · tem cho mỗi lượt tưới giúp', 1, 0, 1000]
  config.gardenBoost = ['Vườn chung · mỗi lượt tưới giúp cây lớn nhanh hơn (%)', 5, 0, 15]
  config.gardenGain = ['Vườn chung · tem thu hoạch so với bảng giá (%)', 100, 0, 1000]
  config.lottoBuyers = ['Vé số · số người mua tối thiểu để chủ nhật chắc chắn có giải', 3, 1, 100]
  config.bagGrow = ['Nới túi · giá lần đầu mỗi ngăn (tem)', 100, 1, 1000000]
  // The first five steps double in price. After them every step adds 20 places for the price of the fifth, up to bagMax.
  const bagSteps = 5, bagMax = 200
  const bagStep = [8, 8, 16, 8, 2, 8]
  const bagPrice = (level, cfg) => cfg.bagGrow * 2 ** Math.min(level, bagSteps - 1)
  const bagRoom = (level, i, cfg) => {
    const early = cfg[capacityKeys[i]] + bagStep[i] * Math.min(level, bagSteps)
    return Math.max(early, Math.min(bagMax, early + 20 * Math.max(0, level - bagSteps)))
  }
  // Places the next step adds, 0 once a part is as large as it gets.
  const bagMore = (level, i, cfg) => bagRoom(level + 1, i, cfg) - bagRoom(level, i, cfg)
  const bagLimit = (u, i, cfg) => bagRoom(u.bagLevels?.[i] || 0, i, cfg)
  Object.assign(config, {
    onlineMinutes: ['Phút mỗi tem online', 10, 1, 240],
    onlineMax: ['Nhiệm vụ online · số tem cần đạt mỗi ngày', 6],
    mmRate: ['Tăng % mỗi 10 MM', 2, 0, 10],
    cutRate: ['Kéo trong nhóm hiếm (%)', 10, 0, 100],
    trainMax: ['Điểm mini game mỗi ngày', 2, 0, 30],
    trainDays: ['Ngày hiệu lực điểm', 7, 1, 365],
    maxBonus: ['Cộng tối đa mỗi chỉ số', 40, 1, 100],
    inviteCount: ['Số khách tối thiểu', 10, 1, 1000],
    partyMinutes: ['Thời gian tiệc (phút)', 60, 1, 1440],
    birthday: ['Tem sinh nhật', 50],
    duoWork: ['Nhiệm vụ đôi · tem thêm cho mỗi người', 3, 0, 1000],
    duoWorkMost: ['Nhiệm vụ đôi · số bạn được tính mỗi ngày', 3, 0, 20],
    friendShared: ['Bạn bè · số tim tối đa mỗi ngày từ hoạt động chung', 5, 0, 20],
    duoMin: ['Đôi bạn cùng tiến · số tim tối thiểu trong tuần', 7, 1, 100],
    birthEdits: ['Sinh nhật · số lần đổi ngày mỗi năm', 1, 0, 100],
    birthdayMinutes: ['Tiệc sinh nhật · chờ thổi nến (phút)', 30, 5, 240],
    dropMinutes: ['Đồ rơi trên sân · thời gian tồn tại (phút)', 1, 1, 1440],
    rainConfirm: ['Phẩm cần xác nhận khi ném đồ', 4, 1, 6],
    speakerWait: ['Giây chờ phát loa', 300, 1, 3600],
    workWeight: ['Điểm mỗi lượt công ích', 2, 0, 20],
    workMax: ['Trần điểm công ích', 40],
    luckMax: ['Trần điểm may mắn', 10],
    practiceMax: ['Trần rèn luyện', 50],
    votePercent: ['Tỉ lệ ứng viên (%)', 10, 1, 100],
    firstPool: ['Quỹ ngày đầu (tem/ngày)', 10],
    miniThread: ['Tỉ lệ chỉ khi thắng (%)', 2, 0, 80],
    miniScissors: ['Tỉ lệ kéo khi thắng (%)', 1, 0, 80],
  })
  for (const [key, label] of Object.entries(airEvents)) config[key] = [label, 1, 0, 1]
  // Default name and job of every neighbour. The GM renames the person, the job on the sign stays.
  const npcs = {
    shop: ['Cô Hai', 'Tạp hóa'],
    supplier: ['', 'Cửa hàng vật tư'],
    contractor: ['', 'Kiến Trúc Sư'],
    daily: ['', 'Trực Ban'],
    registrar: ['', 'Hộ tịch'],
    bulletin: ['', 'Bảng tin'],
    chief: ['', 'Ủy ban tạm quản'],
    police: ['Chú An', 'Công an'],
    homes: ['Bà Mơ', 'Nhà đất'],
    garage: ['Chú Tư', 'Xe & thú cưỡi'],
    mail: ['Bác Bưu', 'Bưu điện'],
    quiz: ['Sóc', 'Khu vui chơi'],
    zoo: ['Chú Bảy', 'Sở thú'],
    petShop: ['', 'Tiệm thú cưng'],
    vet: ['', 'Bác sĩ thú y'],
    depot: ['Bác Ba', 'Vựa đồ cũ'],
    tailor: ['Chị Lụa', 'Tiệm may'],
    salon: ['Cô Mây', 'Hoá trang'],
    antique: ['Chú Sáu', 'Đồ cổ'],
    awards: ['', 'Bảng xếp hạng'],
    genie: ['Ông Bụt', 'Giếng Thần'],
  }
  // One-time steps that show a new resident around. Each pays cfg.welcome.
  const welcomeMeets = 3
  const welcomeSteps = {
    home: 'Tìm chỗ ở',
    meet: 'Chào ' + welcomeMeets + ' người ở sân',
    work: 'Làm 1 lượt công ích',
    game: 'Chơi 1 trò ở sân',
  }
  const npcNameMax = 14
  const npcName = (names, role) => names?.[role] || npcs[role][0] || npcs[role][1]
  const npcLabel = (names, role) => {
    const own = names?.[role] || npcs[role][0]
    return (own ? own + ' · ' : '') + npcs[role][1]
  }
  const kinship = /^(ông|bà|cô|chú|bác|anh|chị|em|dì|cậu|mợ|thím|dượng|cụ)(?= )/i
  // "bà Mơ" inside a sentence, "Bà Mơ" on a sign.
  const npcInline = (names, role) => npcName(names, role).replace(kinship, (word) => word.toLowerCase())
  // How neighbours call themselves, following their current name.
  const npcSelf = (names, role) => npcName(names, role).match(kinship)?.[0].toLowerCase() || 'mình'
  // Text effects for a resident's name or title. Styles stack, every other group keeps one choice.
  const flairGroups = { style: 'Kiểu chữ', color: 'Màu chữ', edge: 'Viền chữ', effect: 'Hiệu ứng' }
  // label, group, price, colour or gradient
  const flair = {
    bold: ['In đậm', 'style', 20],
    italic: ['In nghiêng', 'style', 20],
    underline: ['Gạch chân', 'style', 15],
    strike: ['Gạch ngang', 'style', 15],
    red: ['Đỏ phượng', 'color', 30, ['#ff7a66']],
    orange: ['Cam nắng', 'color', 30, ['#ffab4a']],
    lemon: ['Vàng chanh', 'color', 30, ['#ffe74f']],
    leaf: ['Xanh lá', 'color', 30, ['#8df07a']],
    sky: ['Xanh trời', 'color', 30, ['#79d4ff']],
    violet: ['Tím mơ', 'color', 30, ['#cfa4ff']],
    pink: ['Hồng phấn', 'color', 30, ['#ff9fd2']],
    gold: ['Vàng kim', 'color', 120, ['#fff7c2', '#ffc93a', '#fff1a0']],
    sunset: ['Hoàng hôn', 'color', 120, ['#ffd15c', '#ff7f6b', '#d28bff']],
    rainbow: ['Cầu vồng chuyển động', 'color', 200, 'rainbow'],
    edgeWhite: ['Viền trắng', 'edge', 25, '#ffffff'],
    edgeRed: ['Viền đỏ', 'edge', 25, '#c42b2b'],
    edgeBlue: ['Viền xanh', 'edge', 25, '#1f5fd0'],
    edgeGreen: ['Viền lục', 'edge', 25, '#1f7a3f'],
    edgeViolet: ['Viền tím', 'edge', 25, '#7a35c0'],
    edgeGold: ['Viền vàng', 'edge', 40, '#e0a012'],
    shadow: ['Đổ bóng', 'effect', 30],
    glow: ['Phát sáng', 'effect', 80],
    wave: ['Nhấp nhô', 'effect', 90],
  }
  const flairTargets = { name: 'Tên', title: 'Danh hiệu', chat: 'Trò chuyện' }
  // Chat is written on light paper, so it has its own darker inks and no outlines.
  const chatInks = {
    red: ['#c2321f'],
    orange: ['#a85400'],
    lemon: ['#7d6400'],
    leaf: ['#2f7a1f'],
    sky: ['#0f65a0'],
    violet: ['#7a3fc4'],
    pink: ['#b8286f'],
    gold: ['#7a5200', '#b87a00', '#7a5200'],
    sunset: ['#a85400', '#c2321f', '#7a3fc4'],
    rainbow: ['#c2321f', '#a85400', '#2f7a1f', '#0f65a0', '#7a3fc4', '#c2321f'],
  }
  const flairFits = (target, key) => target !== 'chat' || flair[key][1] !== 'edge'
  const flairPrice = (key, pet, cfg) =>
    discounted(Math.max(1, Math.round((flair[key][2] * cfg.flair) / 100)), pet, 'bargain', cfg)
  // Residents answer each question with one to five stars.
  const survey = {
    policy: 'Thuế và chính sách',
    events: 'Quà tặng và hoạt động',
    care: 'Chăm lo, trang trí khu phố',
  }
  // Offices from the highest down. A resident holding several shows the first one.
  // A new office needs a line here and its holder in officesHeld() in live.js.
  const offices = { chief: 'Khu phố trưởng', gm: 'Quản trò' }
  // Chat has little room: names over 8 letters become their initials, "Khu phố trưởng" is "KPT".
  const officeShort = (key) => {
    const label = offices[key]
    return [...label].length > 8 ? label.split(' ').map((word) => [...word][0].toUpperCase()).join('') : label
  }
  const topOffice = (held) => Object.keys(offices).find((k) => held.includes(k))
  const chiefTiers = ['Chưa đạt', 'Đạt', 'Tốt', 'Xuất sắc']
  // Each resident counts once, however many times they answered. Five stars is 100%.
  function satisfaction(users, cfg) {
    const raters = users.filter((u) => u.reviews?.length)
    const mean = (list) => list.reduce((a, n) => a + n, 0) / list.length
    const stars = Object.keys(survey).map((_, i) => (raters.length ? mean(raters.map((u) => mean(u.reviews.map((r) => r[i])))) : 0))
    const enough = raters.length >= cfg.chiefRaters
    const percent = enough ? Math.round(mean(stars) * 20 * 10) / 10 : null
    // Too few answers count as the ordinary level, neither a bonus nor a penalty.
    const tier = enough ? [3, 2, 1].find((n) => percent >= cfg['chiefMark' + n]) || 0 : 1
    // Averages stay hidden until enough people answered, so nobody can be singled out.
    return { raters: raters.length, percent, stars: enough ? stars.map((n) => Math.round(n * 10) / 10) : null, tier, pay: cfg['chiefPay' + tier] }
  }
  // The town's own sign and banner use the same effects, paid from the budget.
  // Residents' words, spoken or by loudspeaker, are apart from news about the town.
  const chatChannel = (m) => (m.sender && m.kind !== 'town' ? 'talk' : 'town')
  const chatKeep = 50
  const townTargets = { name: 'Tên khu phố', slogan: 'Biểu ngữ' }
  const townNameMax = 16
  const sloganMax = 40
  // Portraits in faces.png, four to a row. 0 means the resident shows their own character.
  const faces = 24
  const townTitle = (town) => 'Khu phố ' + (town?.name || '2K')
  // What the budget gets back for a used effect or outdoor item, at the same rate as the depot.
  const townResale = (price, cfg) => Math.max(1, Math.floor((price * cfg.depotRate) / 100))
  // The look after turning one effect on or off.
  function flairWith(look, key, on) {
    const group = flair[key][1]
    const rest = look.filter((k) => k !== key && (!on || group === 'style' || flair[k][1] !== group))
    return on ? [...rest, key] : rest
  }
  const defaults = Object.fromEntries(Object.entries(config).map(([k, v]) => [k, v[1]]))
  Object.assign(defaults, {
    dig: [32.94, 40, 12, 4, 1, 1.5, 0.5, 5, 2, 0.8, 0.2, 0.05, 0.01],
    search: [47.975, 28, 13, 4, 1, 0, 0, 4, 1.5, 0.4, 0.1, 0.02, 0.005],
    fee: [0, 15, 40, 90, 200, 450],
    rare: [5, 12, 25, 45, 65, 85],
    high: [10, 20, 40, 65, 80, 92],
    cursed: [8, 6, 4, 2, 1, 0],
  })
  const boxTables = ['fee', 'rare', 'high', 'cursed']
  // Settings saved when gold was the best box. The former fees move to the new ones, a GM's own numbers stay.
  function fitTables(cfg) {
    if (cfg.fee?.length === 4 && cfg.fee.join() === '2,5,10,20') cfg.fee = defaults.fee.slice()
    for (const k of ['dig', 'search', ...boxTables]) {
      const list = cfg[k], full = defaults[k]
      if (Array.isArray(list) && list.length < full.length) cfg[k] = [...list, ...full.slice(list.length).map((v) => (boxTables.includes(k) ? v : 0))]
    }
    return cfg
  }
  // How often this resident was sent to the camp on the given day.
  const raisesToday = (u, date) => (u.jailed?.day === date ? u.jailed.n : 0)
  // Every time on the same day costs more, up to a limit. A new day starts at the first step again.
  function sentence(cfg, policy, times) {
    const count = Math.min(times, cfg.campRaises)
    return { minutes: (cfg.rehabMinutes || policy.rehabMinutes) * count, fine: cfg.rehabFine * count }
  }
  // Credit time served and past payments. Round once for the cumulative payment.
  function releaseCost(shift, now) {
    const served = Math.max(0, now - shift.start)
    return Math.max(0, shift.fine - shift.paid - Math.floor((served * shift.fine) / shift.duration))
  }
  function releaseTime(shift, amount) {
    return shift.start + shift.duration - Math.floor(((shift.paid + amount) * shift.duration) / shift.fine)
  }
  const policy = {
    rehabMinutes: ['Cải tạo (phút)', 5, 1, 60],
    social: ['Đăng ký NOXH', 5, 1, 10],
    market: ['Thuế chợ %', 3, 0, 8],
    loto: ['Thuế lô tô %', 5, 0, 10],
    flat: ['Thuế căn hộ', 2, 0, 5],
    house: ['Thuế nhà', 10, 0, 25],
    villa: ['Thuế biệt thự', 50, 0, 100],
    fine: ['Phạt', 5, 1, 30],
  }
  const basePolicy = Object.fromEntries(Object.entries(policy).map(([k, v]) => [k, v[1]]))
  return {
    npcs,
    npcNameMax,
    welcomeMeets,
    welcomeSteps,
    npcName,
    npcLabel,
    npcInline,
    npcSelf,
    flair,
    flairGroups,
    flairTargets,
    offices,
    topOffice,
    officeShort,
    flairFits,
    chatInks,
    flairPrice,
    flairWith,
    survey,
    chiefTiers,
    satisfaction,
    townTargets,
    townNameMax,
    sloganMax,
    faces,
    townTitle,
    townResale,
    garage,
    vehicleKeys,
    mounts,
    flyers,
    pranks,
    flowers,
    flowerKeys,
    wrapNeeds,
    roseDays,
    prankNotes,
    raisesToday,
    vehicleSpeed,
    pace,
    vehicleValue,
    durability,
    repairFee,
    depot,
    depotQuote,
    isSouvenir,
    stockKey,
    pileMax,
    throwMax,
    marketKey,
    sentence,
    releaseCost,
    releaseTime,
    recordTitle,
    hitTitle,
    ladders,
    choreTitle,
    renamedTitles,
    songs,
    recordRanks,
    rankName,
    homeNameMax, homeKinds, homeStock, homeQuote, isSunday,
    games, fair, ringAim, ringReach, ringHit, duckAt, listingFee, supplier, contractor, awards, board, supplies, streetSpots, roomSpots,
    airEvents,
    carried,
    glows,
    chatChannel,
    chatKeep,
    relics,
    eggs,
    genie,
    packItems,
    unpackItems,
    relicPowers,
    relicTitles,
    relicSetTitle,
    suits, suitSlots, suitOf, suitKeys, suitPrice, suitSteps, suitStep, suitCount, suitBonus, fullSuit, looks, inSuit, beauty, emoji, tailor, salon, makeupHas, makeupPrice, ageMin, ageMax, ageOn, readBirth, sizeAt,
    compactTem,
    maxGMCoins: 999_999_999_999_999,
    rarityRates,
    capacityKeys, bagSteps, bagStep, bagMax, bagPrice, bagMore, bagLimit,
    grades,
    colors,
    stats,
    bags,
    goods,
    snacks,
    tonics,
    skins, body, readBody, randomBody, wildlife, festive, festiveNames, tierOf, catchOdds, dodgeOdds, petPace, campCut, statNotes, parkSpots, zoo, zooPrice,
    pets, uprightPets,
    petFood,
    petStats,
    buffs,
    buffCount,
    clovers,
    gradeName,
    effect,
    discounted,
    depotPrice,
    raceCost,
    petXP,
    petOdds,
    vet,
    boxes, boxKeys, keyKinds, keyRates, keySources, festBoxes, festTreats, festSuits, openFee,
    sealable, sealLines, sealBuffs, sealFee, sealOdds, lineText, fitTables, choreStrength,
    loot,
    vows,
    config,
    defaults,
    policy,
    basePolicy,
  }
})()
if (typeof module !== 'undefined') module.exports = townRules
