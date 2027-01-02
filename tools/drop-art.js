// Things lying on the square, at the angle of its paving: node tools/drop-art.js
// drops-more.png: cells of 24 x 24, ten in a row, in the order of dropKeys in art.js.
const path = require('path'), p = require('./png')
const cells = [require('./drop-things'), require('./drop-home')].flatMap(({ keys, sheet }) => keys.map((key, i) => ({ key, sheet, i })))
const out = p.make(240, Math.ceil(cells.length / 10) * 24)
cells.forEach(({ sheet, i }, n) => p.draw(out, sheet, (i % 10) * 24, Math.floor(i / 10) * 24, 24, 24, (n % 10) * 24, Math.floor(n / 10) * 24, 1))
if (require.main === module) p.write(path.join(__dirname, '../assets/retro/drops-more.png'), out)
module.exports = { keys: cells.map((c) => c.key), sheet: out }
