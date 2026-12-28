// Adds the flats and the social housing Codex drew to the fourth row of landmarks.png: node tools/landmarks.js [kho folder]
const path = require('path'), png = require('./png.js')
const file = path.join(__dirname, '../assets/retro/landmarks.png')
const kho = process.argv[2] || path.join(__dirname, '../assets/kho')
const old = png.read(file), homes = png.read(path.join(kho, 'giao-dien/hapitown-ui/buildings.png'))
const sheet = png.make(288, 128)
png.draw(sheet, old, 0, 0, 288, 96, 0, 0)
png.draw(sheet, homes, 0, 0, 64, 32, 0, 96)
png.write(file, sheet)
