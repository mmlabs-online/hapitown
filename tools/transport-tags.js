const models = {
  ambulance: 'Xe cứu thương',
  boxtruck: 'Xe tải thùng',
  bus: 'Xe buýt',
  camper: 'Xe cắm trại',
  civic: 'Xe Civic',
  coupe: 'Xe coupe',
  hatchback: 'Xe hatchback',
  jeep: 'Xe địa hình Jeep',
  limo: 'Xe limousine',
  luxury: 'Xe sang',
  mediumtruck: 'Xe tải vừa',
  micro: 'Xe mini',
  minivan: 'Xe gia đình',
  musclecar: 'Xe cơ bắp',
  pickup: 'Xe bán tải',
  police: 'Xe cảnh sát công an',
  sedan: 'Xe sedan',
  sport: 'Xe thể thao',
  supercar: 'Siêu xe',
  suv: 'Xe SUV',
  taxi: 'Xe taxi',
  van: 'Xe tải nhỏ',
  wagon: 'Xe wagon',
}
const colors = {
  black: 'đen',
  blue: 'xanh dương',
  brown: 'nâu',
  green: 'xanh lá',
  magenta: 'hồng tím',
  red: 'đỏ',
  white: 'trắng',
  yellow: 'vàng',
}
const directions = {
  NORTH: 'bắc',
  SOUTH: 'nam',
  EAST: 'đông',
  WEST: 'tây',
  NORTHEAST: 'đông bắc',
  NORTHWEST: 'tây bắc',
  SOUTHEAST: 'đông nam',
  SOUTHWEST: 'tây nam',
}
function transport(stem, size) {
  const parts = stem.split('/')
  const wreck = parts[0] === 'Wreckage'
  const key = (wreck ? parts[2] : parts[0].replace(/ TOP ?DOWN$/, '')).toLowerCase().replaceAll(' ', '')
  const color = colors[parts[wreck ? 3 : 1]?.toLowerCase()]
  const dir = directions[parts[parts.indexOf('MOVE') + 1]]
  const sheet = stem.endsWith('-sheet.png')
  const state = wreck
    ? parts[1] === 'Burnt'
      ? 'cháy'
      : 'bỏ hoang'
    : dir
      ? 'chạy ' + dir
      : /_8D/i.test(stem)
        ? '8 hướng'
        : 'đa hướng'
  const label = [models[key], color, state, sheet ? 'bảng hình' : 'khung rời'].filter(Boolean).join(' ')
  const meta = { label, model: key }
  if (sheet && size) {
    const [w, h] = size.split('×').map(Number)
    const cols = dir ? 4 : wreck || state === '8 hướng' ? 3 : 7
    if (w % cols === 0 && w / cols === h / (dir ? 3 : cols)) {
      meta.cell = [w / cols, w / cols]
      if (dir) meta.animation = { cell: meta.cell, frames: 12, columns: 4, fps: 12 }
    }
  }
  return meta
}
module.exports = { transport, models }
