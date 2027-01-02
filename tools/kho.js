// Local only. Keep the original packs out of the game's HTTP allowlist.
const fs = require('fs')
const path = require('path')
const root = path.resolve(process.argv[2] || path.join(__dirname, '../assets/kho'))
const { packInfo, slug } = require('./asset-data')
const info = packInfo()
const groups = {
  'phuong-tien': 'Phương tiện',
  'am-thanh': 'Âm thanh',
  'le-hoi': 'Lễ hội',
  'giao-dien': 'Giao diện',
  thu: 'Thú',
  'nhan-vat': 'Nhân vật',
  'canh-vat': 'Cảnh vật',
  'vat-pham': 'Vật phẩm',
  'quai-vat': 'Quái vật',
}
const tags = {
  'office-arlantr': 'Nội thất · Bàn máy tính, ghế xoay, máy in, bếp, văn phòng',
  'retro-interior': 'Nhà retro · Cửa sổ, sàn, tường, đồ gia dụng',
  'modern-interiors': 'Nội thất hiện đại · Phòng ở, nhân vật, chỉ dành cho dự án phi thương mại',
  'tiny-swords-010': 'Tiny Swords bản 010 · Vùng đất, công trình, quân lính',
  'tiny-swords-free': 'Tiny Swords bản miễn phí · Cây, đá, nước, tài nguyên, hiệu ứng',
  'top-down-basic': 'Bản đồ nhìn từ trên · Cây, nền, tường, bóng đổ',
  'ui-bundle': 'Khung giao diện · Đời thường, cổ tích, kinh dị, pastel',
  'ui-essential': 'Giao diện phẳng · Nút, thanh trạng thái, biểu tượng, CC BY 4.0',
  'raven-fantasy': 'Biểu tượng RPG · Vật phẩm, trang bị, phép thuật',
  'tiny-rpg-demo': 'Lính và Orc · Bản mẫu',
  'tiny-rpg-102': 'Lính và Orc · Bản 1.02',
  'tiny-rpg-103b': 'Lính và Orc · Bản 1.03b',
  'tiny-rpg-200': 'Lính và Orc · Bản 2.0',

  'lunar-new-year': 'Tết · Đầu lân, trống, pháo hoa, cổng, quầy hàng, mâm cỗ',
  'spring-lanterns': 'Tết, Trung thu · Hoa đào, cá chép, bánh nướng, mặt nạ, đèn lồng',
  'shu-lunar-icons': 'Tết · Ấm trà và dây kết',
  'china-festival': 'Tết · Bao lì xì, đèn lồng, bánh Trung thu, khung hội thoại',
  'dia-de-muertos': 'Halloween · Nến, bướm, hoa cúc, đàn, đầu lâu',
  'india-festival': 'Diwali · Lễ hội ánh sáng, vòng tay, trà, trống',
  'indonesia-pasar-malam': 'Hội chợ đêm Indonesia · Quầy ẩm thực, thịt xiên, trà đá',
  'thai-night-market': 'Chợ đêm Thái Lan · Mì, xôi xoài, trà sữa, xe tuk tuk',
  'wafu-teahouse': 'Quán trà · Trà, đèn giấy, quạt, mèo may mắn',
  'age-of-sail': 'Hàng hải · Tàu buồm, la bàn, bản đồ, mỏ neo',
  retro: 'Giao diện pixel · Đồng hồ, rương, túi đồ, trò chuyện, nút bấm',
  'sprout-lands-ui': 'Biểu cảm, thời tiết, túi đồ',
  'minifolks-forest': 'Cáo, thỏ, gấu, nai, sói, heo rừng, chim sẻ',
  'dino-characters': 'Khủng long',
  fox: 'Cáo đỏ',
  cat: 'Mèo tuyết',
  chicken: 'Gà',
  'pipoya-32': 'Cư dân, trang phục, chó mèo',
  'christmas-icons': 'Noel · Giáng sinh',
  santa: 'Ông già Noel',
  'winter-free': 'Mùa đông, tuyết',
  'topdown-forest': 'Công viên, rừng, cây, nấm',
  'tiny-hero': 'Cú con, tinh linh biển, bé kẹo hồng',
}
const folders = (dir) =>
  fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith('_'))
    .map((e) => e.name)
    .sort()
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name)
    return e.isDirectory()
      ? walk(full)
      : e.isFile()
        ? [path.relative(root, full).split(path.sep).join('/')]
        : []
  })
}
// Read only the header. Do not decode thousands of sprites just to group them by size.
function dimensions(file) {
  const fd = fs.openSync(path.join(root, file), 'r')
  try {
    const data = Buffer.alloc(24)
    if (fs.readSync(fd, data, 0, 24, 0) < 10) return ''
    if (data.readUInt32BE(0) === 0x89504e47) return data.readUInt32BE(16) + '×' + data.readUInt32BE(20)
    if (data.toString('ascii', 0, 3) === 'GIF') return data.readUInt16LE(6) + '×' + data.readUInt16LE(8)
    return ''
  } finally {
    fs.closeSync(fd)
  }
}
const packs = []
for (const group of folders(root))
  for (const pack of folders(path.join(root, group))) {
    const files = walk(path.join(root, group, pack)).sort()
    const images = files.filter((f) => /\.(png|gif|webp)$/i.test(f))
    const sources = files.filter((f) => /\.(aseprite|ase|ogg|mp3|wav|ttf|psd)$/i.test(f))
    const license =
      files.find((f) => /\/[^/]*licen[sc]e[^/]*\.(txt|md|pdf)$/i.test(f)) ||
      files.find((f) => /\/read ?me\.(txt|md)$/i.test(f))
    packs.push({
      group,
      pack,
      label: groups[group] || group,
      tags: tags[pack] || info[pack]?.description || pack,
      terms: info[pack]?.terms || 'Chưa kiểm tra',
      license,
      images,
      sizes: images.map(dimensions),
      sources,
    })
  }
// Preserve original filenames in the archives. The lookup IDs are relative to the pack.
const mart = {
  aluminum_foil:'giấy bạc', american_cheese:'phô mai Mỹ', bacon:'thịt xông khói',
  baking_powder:'bột nở', ball_pen:'bút bi', banana:'chuối', bandage_box:'hộp băng cá nhân',
  barbeque_sauce:'sốt nướng', basket_metal:'giỏ kim loại', basket_yellow:'giỏ vàng',
  bathroom_cleaner:'nước tẩy rửa', batteries:'pin', bell_pepper:'ớt chuông', body_lotion:'sữa dưỡng thể',
  bowl:'bát tô', bubble_gum:'kẹo cao su', butter:'bơ', cabbage:'bắp cải', candy_bar:'thanh kẹo',
  cereal:'ngũ cốc', chopping_board:'thớt', cleaning_brush:'bàn chải', cleaning_gloves:'găng tay',
  coffee_bag:'túi cà phê', cookies:'bánh quy', cooking_oil:'dầu ăn', credit_card:'thẻ tín dụng',
  detergent:'chất tẩy rửa', dry_dog_food:'thức ăn cho chó', egg_box:'hộp trứng', egg_brown:'trứng nâu',
  egg_white:'trứng trắng', energy_bar:'thanh năng lượng', eraser:'cục tẩy gôm', fish:'cá', flour:'bột mì',
  fruit_cocktail_can:'trái cây đóng hộp', frying_pan:'chảo', glue:'keo dán', glue_stick:'hồ khô',
  grape_soda:'nước ngọt nho', green_apple:'táo xanh', green_grape:'nho xanh', hand_sanitiser:'nước rửa tay',
  hot_cocoa_mix:'bột ca cao', jam_strawberry:'mứt dâu', ketchup:'tương cà', kitchen_knife_set:'bộ dao bếp',
  kitchen_soap:'nước rửa chén', light_bulb:'bóng đèn', light_bulb_box:'hộp bóng đèn', marshmallows:'kẹo dẻo',
  meat:'thịt', milk_bottle:'chai sữa', milk_chocolate:'sô cô la sữa', milk_gallon:'can sữa', milk_pack:'hộp sữa',
  milk_plastic:'sữa', mushroom_white:'nấm trắng', mustard:'mù tạt', olive_oil:'dầu ô liu', orange_juice:'nước cam',
  paper_bag:'túi giấy', peanut_butter:'bơ đậu phộng', pencil_box:'hộp bút', plain_yogurt:'sữa chua',
  potato:'khoai tây', potatochip:'khoai tây chiên', power_strip:'ổ cắm điện', receipt:'hóa đơn',
  red_apple:'táo đỏ', red_grape:'nho đỏ', rolling_pin:'cây cán bột', rubber_duck:'vịt cao su',
  rubber_ducktopus:'vịt bạch tuộc', salmon:'cá hồi', salt:'muối', sausage:'xúc xích', scissors:'kéo',
  scrub_brush:'bàn chải', scrub_sponge:'miếng rửa chén', shampoo:'dầu gội', sliced_bread:'bánh mì lát',
  snack:'bánh ăn vặt', soap:'xà phòng', soap_box:'hộp xà phòng', soft_drink:'nước ngọt', spatula:'xẻng nấu ăn',
  strawberry:'dâu tây', strawberry_ice_cream:'kem dâu', strawberry_jam:'mứt dâu', sugar:'đường',
  sun_cream_tube:'kem chống nắng', teakettle:'ấm trà', toilet_paper:'giấy vệ sinh', toothbrush:'bàn chải đánh răng',
  toothbrush_set:'bộ bàn chải đánh răng', toothpaste:'kem đánh răng', toothpaste_box:'hộp kem đánh răng',
  tuna_can:'cá ngừ đóng hộp', vanilla_or_lemon_ice_cream:'kem vani chanh', water:'nước', watermelon:'dưa hấu',
  wax:'sáp', wet_wipe:'khăn ướt', whisk:'phới đánh trứng', white_cheese:'phô mai trắng',
  white_cheese_piece:'miếng phô mai trắng', wine_red:'rượu vang đỏ', wine_white:'rượu vang trắng',
}
function martItem(file) {
  const key = path.parse(file).name.toLowerCase().replaceAll(' ', '_')
    .replace(/_p$/, '').replace(/_?\d+$/, '').replace(/^(potatochip|power_strip|soft_drink)_.+$/, '$1')
  return { label: mart[key] }
}
const synonyms = {
  runing: 'chạy',
  walking: 'đi bộ',
  hurt: 'bị thương',
  portraits: 'chân dung',
  outlined: 'có viền',
  resources: 'nguyên liệu chế tạo',
  'building-tiles': 'nhà phố công trình',
  'city-background': 'phông nền thành phố',
  sky: 'bầu trời',
  decoration: 'đồ trang trí',
  'police-lines': 'dây cảnh giới công an',
  'old-man': 'ông cụ',
  'old-woman': 'bà cụ',
  villager: 'cư dân',
  peasant: 'nông dân',
  girl: 'bé gái',
  boy: 'bé trai',
  chop: 'đốn cây',
  run: 'chạy',
  dash: 'lướt',
  attack: 'tấn công',
  campfire: 'lửa trại',
  ogg: 'nhạc âm thanh',
  wav: 'âm thanh',
  mp3: 'nhạc âm thanh',
  'desk-with-pc': 'bàn máy tính CRT',
  'writing-table': 'bàn viết bàn học',
  chair: 'ghế xoay',
  'coffee-maker': 'tủ pha cà phê',
  printer: 'máy in',
  sink: 'bồn rửa',
  'water-cooler': 'bình nước nóng lạnh',
  'mini-fox': 'cáo lửa',
  'mini-wolf': 'sói xám',
  'mini-bear': 'gấu nâu',
  'mini-bunny': 'thỏ tuyết',
  lantern: 'đèn lồng',
  mooncake: 'bánh trung thu',
  teapot: 'ấm trà',
  red_envelope: 'bao lì xì',
  tree: 'cây',
  grass: 'cỏ',
  clock: 'đồng hồ',
  sword: 'kiếm',
  potion: 'bình thuốc',
  flower: 'hoa',
  button: 'nút bấm',
  banner: 'biển hiệu',
  arrow: 'mũi tên',
  walk: 'đi bộ',
  idle: 'đứng yên',
}
const { iconMeta } = require('./icon-tags')
const { transport } = require('./transport-tags')
const raw = []
const ids = new Set()
for (const pack of packs) {
  pack.keywords = {}
  for (const [index, file] of [...pack.images, ...pack.sources].entries()) {
    const size = pack.sizes[index]
    const stem = file.split('/').slice(2).join('/')
    const meta = pack.pack === 'topdown-vehicles' ? transport(stem, size) : pack.pack === 'pixel-mart' ? martItem(file) : iconMeta(pack.pack, file)
    if (meta?.sheet && !fs.existsSync(path.join(root, meta.sheet))) {
      delete meta.sheet
      delete meta.rect
    }
    const id =
      'raw/' +
      pack.pack +
      '/' +
      slug(stem) +
      '-' +
      require('crypto').createHash('sha256').update(file).digest('hex').slice(0, 10)
    if (ids.has(id)) throw Error('ID trùng: ' + id)
    ids.add(id)
    const leaf = '-' + slug(path.basename(stem)) + '-'
    const words = meta?.model
      ? []
      : Object.entries(synonyms)
          .filter(([key]) => leaf.includes('-' + slug(key) + '-'))
          .map(([, value]) => value)
    if (meta?.label) words.push(meta.label)
    if (words.length) pack.keywords[index] = words.join(' ')
    const tags = [
      ...new Set(slug([pack.group, pack.pack, pack.label, stem, ...words].join(' ')).split('-')),
    ]
    raw.push(JSON.stringify({ id, file, source: pack.pack, group: pack.group, size, tags, ...meta }))
  }
}
fs.writeFileSync(path.join(root, 'catalog.jsonl'), raw.join('\n') + '\n')
const data = JSON.stringify(packs).replace(/</g, '\\u003c')
const html = fs.readFileSync(path.join(__dirname, 'kho.html'), 'utf8').replace('/*PACKS*/', () => data)
const local = root === path.resolve(__dirname, '../assets/kho')
if (local) {
  const { ready, build } = require('./assets')
  build(ready(), false)
}
fs.writeFileSync(
  path.join(root, 'index.html'),
  local ? html : html.replace(/<a href="ready.html".*?<\/a>/, ''),
)
console.log(
  packs.length +
    ' gói · ' +
    packs.reduce((n, p) => n + p.images.length, 0) +
    ' hình · ' +
    path.join(root, 'index.html'),
)
