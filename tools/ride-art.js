// Copies the rides Codex drew into the game and measures them: node tools/ride-art.js [kho folder]
// Prints the table for rideArt in art.js: seat x, seat y, then left, top, width, height of the standing picture.
const fs = require('fs'), path = require('path'), png = require('./png.js')
const from = path.join(process.argv[2] || path.join(__dirname, '../assets/kho'), 'giao-dien/hapitown-ui')
const sheet = png.read(path.join(from, 'rides.png'))
const rows = JSON.parse(fs.readFileSync(path.join(from, 'rides.json')))
if (sheet.w !== 144 || sheet.h !== rows.length * 32) throw Error('Sai kích thước rides.png: ' + sheet.w + 'x' + sheet.h)
rows.forEach(({ key, seat }, row) => {
  let l = 48, t = 32, r = -1, b = -1
  for (let y = 0; y < 32; y++) for (let x = 0; x < 48; x++)
    if (sheet.data[((row * 32 + y) * sheet.w + x) * 4 + 3]) {
      l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y)
    }
  console.log('  ' + key + ': [' + [...seat, l, t, r - l + 1, b - t + 1].join(', ') + '],')
})
png.write(path.join(__dirname, '../assets/retro/rides.png'), sheet)
