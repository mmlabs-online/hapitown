// Inclusive, one-based ranges in items_sheet.png (36 columns). Prefer a broad tag to an invented item name.
const rows = [
  [1, 20, 'kiếm sword'],
  [21, 36, 'rìu cuốc axe pickaxe'],
  [37, 72, 'rìu búa axe hammer'],
  [73, 108, 'vũ khí cận chiến weapon'],
  [109, 144, 'vũ khí gậy weapon staff'],
  [145, 165, 'vũ khí weapon'],
  [166, 170, 'huy chương medal'],
  [171, 185, 'đinh ba giáo trident spear'],
  [186, 191, 'cần câu fishing rod'],
  [192, 196, 'mũi tên arrow'],
  [197, 200, 'khiên shield'],
  [201, 219, 'mũ giáp helmet'],
  [220, 252, 'quần áo giáp armor'],
  [253, 288, 'trang phục giáp boots armor'],
  [289, 324, 'trang bị phụ kiện equipment'],
  [325, 325, 'phụ kiện accessory'],
  [326, 360, 'đồ ăn food'],
  [361, 396, 'đồ ăn rau quả food produce'],
  [397, 432, 'đồ ăn món ăn food dish'],
  [433, 468, 'đồ ăn thịt cá food meat fish'],
  [469, 504, 'đồ ăn bánh food snack'],
  [505, 530, 'đồ ăn food'],
  [531, 540, 'đá quý gem'],
  [541, 576, 'khoáng sản đá quý gem ore'],
  [577, 594, 'nguyên liệu khoáng sản material'],
  [595, 601, 'vật liệu material'],
  [602, 610, 'hộp quà gift'],
  [611, 611, 'ngôi sao star'],
  [612, 648, 'vật liệu vật dụng material'],
  [649, 684, 'sách đồ dùng vật liệu supply'],
  [685, 687, 'vật dụng tool'],
  [688, 688, 'trái tim heart'],
  [689, 690, 'bùa may mắn charm'],
  [691, 694, 'chìa khóa key'],
  [695, 720, 'vật dụng tool'],
  [721, 792, 'công cụ vật dụng tool'],
  [793, 828, 'vật dụng phụ kiện accessory'],
  [829, 936, 'vũ khí công cụ weapon tool'],
  [937, 972, 'vật dụng tool'],
  [973, 993, 'vật liệu đồ dùng supply'],
  [994, 1008, 'lá cây thảo mộc herb leaf'],
  [1009, 1043, 'thực vật cây hoa plant flower'],
  [1044, 1080, 'nguyên liệu thiên nhiên nature'],
  [1081, 1116, 'nguyên liệu sinh vật creature material'],
  [1117, 1145, 'vật liệu material'],
  [1146, 1152, 'nhẫn ring'],
  [1153, 1155, 'nhẫn ring'],
  [1156, 1188, 'nguyên liệu quái vật monster material'],
  [1189, 1244, 'nguyên liệu sinh vật creature material'],
]
const sheets = {
  'item-icons': ['items_sheet.png', 36, 'item'],
  'item-icons-legacy': ['items_outdated_sheet.png', 11, 'item_outdated'],
  'potion-icons': ['potions-Sheet.png', 29, 'potion'],
}
function iconMeta(pack, file) {
  const sheet = sheets[pack]
  if (!sheet) return
  const [name, cols, prefix] = sheet
  const match = file.match(new RegExp('/' + prefix + '([0-9]+)\\.png$'))
  if (!match) return
  const n = Number(match[1])
  const label =
    pack === 'item-icons'
      ? rows.find(([a, b]) => n >= a && n <= b)?.[2]
      : pack === 'potion-icons'
        ? 'bình thuốc potion'
        : 'vật phẩm bản cũ legacy'
  return {
    label,
    sheet: file.slice(0, file.lastIndexOf('/') + 1) + name,
    rect: [((n - 1) % cols) * 16, Math.floor((n - 1) / cols) * 16, 16, 16],
  }
}
module.exports = { iconMeta }
