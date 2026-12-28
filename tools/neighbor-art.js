// Five neighbours of the square with every direction and step: node tools/neighbor-art.js <kho folder>
// 480 x 128, one 96 x 128 sheet each: rows down, left, right, up. Columns step, stand, step.
const path = require('path'), png = require('./png.js')
const from = path.join(process.argv[2] || path.join(__dirname, '../assets/kho'), 'nhan-vat/pipoya-32/PIPOYA FREE RPG Character Sprites 32x32')
const out = png.make(480, 128)
;['Female/Female 21-3', 'Male/Male 16-3', 'Female/Female 18-2', 'Female/Female 14-1', 'Male/Male 12-1'].forEach((name, i) =>
  png.draw(out, png.read(path.join(from, name + '.png')), 0, 0, 96, 128, i * 96, 0, 1))
png.write(path.join(__dirname, '../assets/retro/neighbors.png'), out)
