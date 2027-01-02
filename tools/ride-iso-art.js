// Rides seen from every side, rendered from tools/ride-models.js: node tools/ride-iso-art.js [key ...] [--out folder]
// rides-iso.png: one row a ride in the order of ride-models.js. The left half is what the rider hides, the right half
// what hides the rider; in each half three frames for every direction of COLUMNS in ride-kit.js.
const path = require('path'), png = require('./png'), kit = require('./ride-kit')
const models = { ...require('./ride-models'), ...require('./ride-models-2') }
const args = process.argv.slice(2), cut = args.indexOf('--out'), out = cut < 0 ? path.join(__dirname, '../assets/retro') : args.splice(cut, 2)[1]
const keys = args.length ? args : Object.keys(models), { W, H, COLUMNS } = kit, half = W * 3 * COLUMNS.length
const sheet = png.make(half * 2, H * keys.length), seats = {}
keys.forEach((key, row) => {
  const { seat, make } = models[key]
  seats[key] = COLUMNS.map((dir, n) => {
    let at
    for (let frame = 0; frame < 3; frame++) {
      const v = kit.view(make(frame), dir, seat), x = (n * 3 + frame) * W
      png.draw(sheet, v.back, 0, 0, W, H, x, row * H)
      png.draw(sheet, v.front, 0, 0, W, H, half + x, row * H)
      at = v.at
    }
    return at
  })
})
png.write(path.join(out, 'rides-iso.png'), sheet)
console.log(JSON.stringify(seats))
