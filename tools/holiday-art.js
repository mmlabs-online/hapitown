// Offline art tool. PNGJS is only needed to rebuild the image, never by the game.
const { PNG } = require('pngjs')
const fs = require('fs'),
  path = require('path')
const root = path.join(__dirname, '../assets')
const sheet = new PNG({ width: 256, height: 184 })
function place(id, src) {
  const w = src.width,
    h = src.height
  for (let y = 0; y < 32; y++)
    for (let x = 0; x < 32; x++) {
      const i = 4 * (Math.floor(((y + 0.5) * h) / 32) * w + Math.floor(((x + 0.5) * w) / 32))
      const j = 4 * ((Math.floor(id / 8) * 32 + y) * 256 + (id % 8) * 32 + x)
      src.data.copy(sheet.data, j, i, i + 4)
    }
}
const lunar = 'le-hoi/lunar-new-year/LunarNewYear_Pixel_Pack/images/'
const lanterns = 'le-hoi/spring-lanterns/Pixel-Lanterns-Spring-Festival-Icons-Lite-Free/png/1x/'
const ui = (name, k) => 'giao-dien/' + name + '/' + name + '-pixel-ui-free-sample/sprites/icons/' + k
const sources = {
  0: ui('china-festival', 'red_envelope'),
  3: lanterns + 'blossoms-nature/plum_blossom',
  4: lunar + 'Effects/Firework_Gold',
  6: lunar + 'Props/Lion_Dance_Head',
  7: ui('china-festival', 'lantern'),
  8: lanterns + 'feast-tea/mooncake',
  9: lanterns + 'lanterns-lights/lotus_lantern',
  14: lunar + 'Props/Big_Drum',
  15: lanterns + 'festival-luck/lion_mask',
  22: ui('dia-de-muertos', 'candle'),
  30: 'le-hoi/shu-lunar-icons/ShuPixel_LunarNewYearIcons_Vol1_Free_v1.0/icons/32x32/teapot',
  31: 'giao-dien/retro/retro-pixel-ui-free-sample/sprites/amber/icons/clock',
}
for (const [id, file] of Object.entries(sources))
  place(+id, PNG.sync.read(fs.readFileSync(path.join(root, 'kho', file + '.png'))))

const {ink,gold,light,orange,green,lime,red,pink,white,blue,plum,box,dot,blob,arc,icon}=require('./pixel-kit')
function draw(id,paint){place(id,icon(paint))}
function fruit(body, shade) {
  blob(8, 9, 6, 5, shade)
  blob(7, 8, 5, 4, body)
  box(4, 6, 2, 1, light)
  dot(3, 7, light)
  box(8, 2, 1, 3, ink)
  blob(10, 3, 2, 1, green)
  box(10, 2, 3, 1, lime)
}
draw(1, () => {
  box(2, 3, 12, 11, 0x21513d)
  box(2, 2, 12, 10, green)
  box(3, 3, 10, 2, lime)
  for (const i of [5, 10]) {
    box(i, 2, 1, 12, light)
    box(2, i, 12, 1, light)
  }
  box(5, 12, 1, 2, gold)
  box(10, 12, 1, 2, gold)
})
draw(2, () => {
  for (let i = 0; i < 5; i++) {
    const x = Math.round(8 + 4 * Math.sin(i * 1.257)),
      y = Math.round(8 - 4 * Math.cos(i * 1.257))
    blob(x, y, 3, 3, gold)
    blob(x, y - 1, 2, 2, light)
  }
  blob(8, 8, 2, 2, orange)
  dot(8, 7, red)
  dot(7, 9, red)
  dot(9, 9, red)
})
draw(5, () => fruit(gold, orange))
draw(10, () => {
  for (const x of [5, 10]) {
    blob(x, 5, 2, 4, white)
    box(x, 3, 1, 5, pink)
  }
  blob(7, 10, 6, 4, blue)
  blob(7, 9, 6, 4, white)
  for (const x of [4, 10]) box(x, 8, 1, 2, ink)
  dot(7, 10, red)
  dot(3, 10, pink)
  dot(11, 10, pink)
})
draw(11, () => {
  blob(8, 8, 6, 6, gold)
  blob(7, 7, 5, 5, light)
  blob(4, 8, 1, 1, gold)
  box(7, 3, 2, 1, white)
  box(8, 11, 2, 1, gold)
})
draw(12, () => {
  box(7, 11, 1, 4, orange)
  for (let i = 0; i < 5; i++) {
    const x = 7 + 6 * Math.sin(i * 1.257),
      y = 7 - 6 * Math.cos(i * 1.257)
    for (let j = 0; j <= 6; j++) dot(7 + ((x - 7) * j) / 6, 7 + ((y - 7) * j) / 6, gold)
    const a = (i + 2) * 1.257
    for (let j = 0; j <= 16; j++)
      dot(x + ((7 + 6 * Math.sin(a) - x) * j) / 16, y + ((7 - 6 * Math.cos(a) - y) * j) / 16, red)
  }
  blob(7, 7, 2, 2, light)
})
draw(13, () => fruit(lime, green))
draw(16, () => {
  box(7, 1, 2, 4, green)
  blob(8, 9, 6, 5, orange)
  blob(8, 9, 4, 5, gold)
  for (const x of [5, 10]) box(x, 7, 2, 2, ink)
  box(6, 11, 5, 1, ink)
  dot(8, 11, gold)
})
draw(17, () => {
  for (let i = 0; i < 4; i++) {
    box(1, 5 + i, i + 1, 7 - i * 2, pink)
    box(14 - i, 5 + i, i + 1, 7 - i * 2, pink)
  }
  blob(8, 8, 4, 4, red)
  for (let i = -2; i < 3; i++) box(7 + i, 8 - i, 2, 1, white)
})
draw(18, () => {
  blob(8, 7, 5, 5, white)
  box(3, 7, 11, 6, white)
  for (let i = 3; i <= 13; i += 4) box(i, 13, 2, 1, blue)
  for (const x of [5, 10]) box(x, 6, 2, 3, ink)
  dot(8, 10, ink)
  dot(4, 9, pink)
  dot(12, 9, pink)
})
draw(19, () => {
  for (let i = 0; i < 6; i++) {
    box(1 + i, 4 + i, i + 1, 3, plum)
    box(14 - 2 * i, 4 + i, i + 1, 3, plum)
  }
  box(5, 3, 1, 6, ink)
  box(10, 3, 1, 6, ink)
  blob(8, 8, 3, 4, ink)
  dot(6, 7, gold)
  dot(9, 7, gold)
})
draw(20, () => {
  for (let i = -6; i <= 6; i++) {
    dot(8 + i, 8, white)
    dot(8, 8 + i, white)
    dot(8 + i, 8 + i, blue)
    dot(8 + i, 8 - i, blue)
  }
  for (const n of [2, 5]) arc(8, 8, n, n, white)
})
draw(21, () => {
  for (let i = 0; i < 5; i++) {
    box(2, 2 + i, i + 1, 1, ink)
    box(13 - i, 2 + i, i + 1, 1, ink)
  }
  blob(8, 9, 6, 5, ink)
  for (const x of [5, 10]) box(x, 7, 1, 3, gold)
  dot(8, 10, pink)
  box(6, 13, 5, 1, red)
})
draw(23, () => {
  box(7, 9, 2, 6, light)
  blob(8, 6, 5, 5, red)
  arc(8, 6, 3, 3, white)
  box(8, 5, 4, 2, red)
  box(7, 5, 3, 1, pink)
  dot(7, 6, white)
})
draw(24, () => {
  for (const y of [7, 6, 5]) arc(6, y, 5, 4, y === 5 ? light : y === 6 ? gold : orange)
  box(8, 9, 2, 3, red)
  box(10, 11, 2, 2, gold)
  box(12, 12, 3, 2, orange)
  box(12, 12, 3, 1, light)
})
draw(25, () => {
  for (const [x, y] of [
    [2, 7],
    [6, 4],
    [10, 4],
    [13, 7],
  ])
    blob(x, y, 1, 2, gold)
  blob(8, 11, 4, 3, orange)
  blob(8, 10, 3, 2, gold)
  box(6, 10, 2, 1, light)
})
draw(26, () => {
  box(2, 4, 12, 8, orange)
  box(1, 5, 14, 6, gold)
  box(1, 7, 1, 2, ink)
  box(14, 7, 1, 2, ink)
  for (let y = 5; y < 12; y += 2) dot(10, y, red)
  blob(6, 8, 2, 2, red)
  dot(6, 8, light)
})
draw(27, () => {
  blob(5, 6, 3, 3, red)
  blob(11, 6, 3, 3, red)
  for (let i = 0; i < 7; i++) box(2 + i, 7 + i, 13 - 2 * i, 1, red)
  box(4, 4, 2, 1, white)
  box(3, 5, 1, 2, pink)
  box(10, 4, 3, 1, pink)
})
draw(28, () => {
  box(3, 7, 10, 7, orange)
  for (let i = 0; i <= 6; i++) box(8 - i, 2 + i, 1 + 2 * i, 1, red)
  box(6, 10, 5, 5, ink)
  box(5, 7, 6, 1, gold)
})
draw(29, () => {
  blob(8, 7, 5, 3, orange)
  box(2, 8, 12, 3, blue)
  box(1, 11, 14, 2, 0x418fa0)
  box(7, 9, 3, 2, white)
  dot(6, 6, light)
  dot(9, 5, gold)
})
require('./stall-art')(sheet)
fs.writeFileSync(path.join(root, 'retro/festivals.png'), PNG.sync.write(sheet, {filterType:0,deflateStrategy:0}))
