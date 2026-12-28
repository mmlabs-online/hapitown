// Decorating on a grid. Shared by the server, the editor and every picture of a home or of the square.
// A piece in its place is [column, row, turns]: turns 0 faces the viewer, 1 right, 2 away, 3 left.
const townDecor = (() => {
  const CELL = 32
  // width and depth in cells, facing the viewer; then the group on the shelf.
  const floor = {
    pcDesk: [2, 1, 'study'], studyDesk: [2, 1, 'study'], swivelChair: [1, 1, 'study'], fileCabinet: [1, 1, 'study'], printer: [1, 1, 'study'],
    bookshelf: [2, 1, 'study'], sofa: [3, 1, 'living'], armchair: [1, 1, 'living'], teaSet: [2, 1, 'living'], tvSet: [2, 1, 'living'],
    coffeeBar: [2, 1, 'kitchen'], waterCooler: [1, 1, 'kitchen'], washBasin: [2, 1, 'kitchen'], fridge: [1, 1, 'kitchen'], stove: [2, 1, 'kitchen'],
    washer: [1, 1, 'kitchen'], roundTable: [2, 2, 'kitchen'], stool: [1, 1, 'kitchen'], cabinet: [2, 1, 'bedroom'], wardrobe: [2, 1, 'bedroom'],
    bed: [2, 2, 'bedroom'], fan: [1, 1, 'bedroom'], housePlant: [1, 1, 'living'], floorLamp: [1, 1, 'bedroom'], aquarium: [2, 1, 'living'],
    altar: [2, 1, 'living'], piano: [2, 1, 'living'], arcade: [1, 1, 'living'],
  }
  const outdoor = {
    bench: [2, 1], streetLight: [1, 1], fence: [2, 1], planter: [1, 1], flowers: [2, 1], stoneTable: [2, 2], flowerArch: [3, 1],
    statue: [2, 2], lanternPole: [1, 1], swing: [3, 1], bikeRack: [2, 1], hedge: [2, 1], pond: [3, 2],
  }
  const rugs = { rugRound: [3, 2], rugFlower: [3, 2], mat: [2, 2], rugPersian: [3, 2] }
  // Hung on the wall, never turned. Order of the pictures in decor-wall-items.png.
  const walls = {
    painting: [2, 1], calendar: [1, 1], wallClock: [1, 2], windowBox: [2, 2], ovalMirror: [1, 2], fairyLights: [3, 1], poster: [1, 1], lanternPair: [1, 2],
    wallShelf: [2, 1], palmHat: [1, 1], paperFan: [2, 1], diploma1: [1, 1], diploma2: [1, 1], diploma3: [1, 1],
  }
  const cups = { cup1: [1, 1], cup2: [1, 1], cup3: [1, 1] }
  const kinds = {}
  const add = (list, layer, group) => {
    Object.entries(list).forEach(([k, [w, d, own]], i) => (kinds[k] = { w, d, layer, group: own || group, at: i }))
  }
  add(floor, 'floor')
  add(outdoor, 'floor', 'outdoor')
  add(rugs, 'rug', 'rug')
  add(walls, 'wall', 'wall')
  add(cups, 'floor', 'honour')
  for (const k of ['diploma1', 'diploma2', 'diploma3']) kinds[k].group = 'honour'
  const groups = { living: 'Phòng khách', bedroom: 'Phòng ngủ', kitchen: 'Góc bếp', study: 'Góc học tập', rug: 'Thảm', wall: 'Treo tường', honour: 'Bằng khen & cúp', outdoor: 'Ngoài trời' }

  // Wallpaper and flooring: name, price. The first ones come with every home.
  const paper = [['Hồng phấn', 0], ['Xanh ngọc', 0], ['Vàng kem', 0], ['Gỗ ốp', 25], ['Gạch bông', 30], ['Giấy hoa nhí', 25], ['Sọc xanh', 20], ['Trời sao', 45]]
  const tiles = [['Gỗ sáng', 0], ['Gỗ sẫm', 0], ['Gạch bông', 35], ['Gạch men', 20], ['Gạch tàu', 25], ['Chiếu cói', 20], ['Thảm rêu', 30], ['Đá ca rô', 45]]
  const finishes = {}
  paper.forEach(([name, price], i) => (finishes['wall' + i] = [name, price]))
  tiles.forEach(([name, price], i) => (finishes['floor' + i] = [name, price]))

  // A bigger home holds more pieces. The room itself has the same grid, so moving keeps everything in place.
  const room = { cols: 24, rows: 10, x: 16, y: 104, width: 800, height: 450, limit: { flat: 30, house: 45, villa: 60 }, blocked: () => false }
  const wall = { cols: 24, rows: 2, x: 16, y: 14 }
  // Spots of the square kept free, in its own pixels: neighbours, stalls, the stage and the middle.
  const busy = [
    [0, 0, 1600, 206], [0, 0, 448, 236], [0, 236, 176, 780], [0, 768, 1240, 900], [736, 740, 864, 900], [1376, 0, 1600, 268], [1408, 268, 1600, 900],
    [1240, 690, 1600, 900], [672, 300, 928, 532],
  ]
  const yard = {
    cols: 50, rows: 28, x: 0, y: 0, width: 1600, height: 900, limit: { yard: 80 },
    blocked: (x, y) => busy.some(([l, t, r, b]) => (x + 1) * CELL > l && x * CELL < r && (y + 1) * CELL > t && y * CELL < b),
  }
  const space = (outside) => (outside ? yard : room)
  const plane = (k, outside) => (kinds[k].layer === 'wall' ? wall : space(outside))
  const size = (k, turn = 0) => {
    const { w, d, layer } = kinds[k]
    return turn % 2 && layer !== 'wall' ? [d, w] : [w, d]
  }
  const belongs = (k, outside) => !!kinds[k] && (kinds[k].group === 'outdoor') === !!outside
  function inside(k, [x, y, turn], outside) {
    const area = plane(k, outside), [w, h] = size(k, turn)
    if (x < 0 || y < 0 || x + w > area.cols || y + h > area.rows) return false
    if (area.blocked) for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) if (area.blocked(x + i, y + j)) return false
    return true
  }
  // Rugs lie under furniture, so only pieces of one layer get in each other's way.
  function clash(a, b) {
    if (kinds[a.k].layer !== kinds[b.k].layer) return false
    const [w, h] = size(a.k, a.placed[2]), [v, g] = size(b.k, b.placed[2])
    return a.placed[0] < b.placed[0] + v && b.placed[0] < a.placed[0] + w && a.placed[1] < b.placed[1] + g && b.placed[1] < a.placed[1] + h
  }
  const fits = (o, others, outside) => inside(o.k, o.placed, outside) && !others.some((x) => x !== o && x.placed && clash(o, x))
  // The free place nearest to a wish, sooner to the side than to the front.
  function nearest(k, turn, others, outside, wish) {
    const area = plane(k, outside)
    let best = null, score = Infinity
    for (let y = 0; y < area.rows; y++)
      for (let x = 0; x < area.cols; x++) {
        const far = Math.hypot(x - wish[0], 2 * (y - wish[1]))
        if (far < score && fits({ k, placed: [x, y, turn] }, others, outside)) {
          best = [x, y, turn]
          score = far
        }
      }
    return best
  }
  // Older towns kept the number of a fixed spot. The nearest cells take over; what finds no room goes back to the bag.
  function upgrade(list, spots, outside) {
    const done = list.filter((o) => Array.isArray(o.placed))
    for (const o of list) {
      if (o.placed == null || Array.isArray(o.placed)) continue
      const spot = spots[o.placed], area = space(outside)
      delete o.placed
      const place = spot && kinds[o.k] && nearest(o.k, 0, done, outside, [(spot[0] - area.x) / CELL - 1, (spot[1] - area.y) / CELL - 1])
      if (!place) continue
      o.placed = place
      done.push(o)
    }
  }
  // Rooms were 14 cells wide. The new cells were added on both sides, so everything keeps its place in the middle.
  function widen(users) {
    const move = (place) => Array.isArray(place) && (place[0] += 5)
    for (const u of users) {
      for (const o of u.items || []) move(o.placed)
      for (const h of u.honours || []) { move(h.wall); move(h.shelf) }
    }
  }
  // How a home is judged: many different things, corners with a purpose, walls and floor looked after. 100 at most.
  function beauty(list, look = {}) {
    const own = [...new Set(list.map((o) => o.k))].filter((k) => kinds[k])
    const count = (group) => own.filter((k) => kinds[k].group === group).length
    const parts = [
      ['Đồ khác nhau', Math.min(50, own.length * 3), 50, 'bày thêm món khác loại'],
      ...['living', 'bedroom', 'kitchen', 'study'].map((g) => [groups[g], count(g) >= 3 ? 7 : 0, 7, 'đủ 3 món ' + groups[g].toLowerCase()]),
      ['Thảm', count('rug') ? 4 : 0, 4, 'trải một tấm thảm'],
      ['Treo tường', count('wall') >= 3 ? 8 : 0, 8, 'treo 3 món lên tường'],
      ['Tường và sàn', (look.wall > 2 ? 5 : 0) + (look.floor > 1 ? 5 : 0), 10, 'đổi giấy dán tường và sàn'],
    ]
    return { total: parts.reduce((sum, x) => sum + x[1], 0), parts }
  }
  return { CELL, kinds, groups, finishes, paper, tiles, room, wall, yard, space, plane, size, belongs, inside, clash, fits, nearest, upgrade, widen, beauty }
})()
if (typeof module !== 'undefined') module.exports = townDecor
