// Draws the two best boxes, the boxes of the holidays, five keys and the seal: 16 x 16 each, in the order of antiqueKeys in art.js.
// node tools/antique-art.js
// antique.png: the platinum and the diamond box are the gold box in new metals, the others are drawn from the maps below.
const path = require('path'), png = require('./png')
const file = (name) => path.join(__dirname, '../assets/retro', name)
const chest = png.read(file('extras.png')), sheet = png.make(16 * 14, 16)
const hex = (v) => [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16))
const put = (n, x, y, c) => sheet.data.set([...hex(c), 255], (y * sheet.w + n * 16 + x) * 4)
// Wood becomes coloured lacquer and gold becomes the new metal, by how light each dot is.
function metal(n, wood, trim) {
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const [r, g, b, a] = chest.data.subarray((y * chest.w + 48 + x) * 4, (y * chest.w + 48 + x) * 4 + 4)
    if (!a) continue
    const light = (r * 3 + g * 6 + b) / 10
    const tones = Math.max(r, g, b) - Math.min(r, g, b) < 60 ? trim : wood
    put(n, x, y, light < 58 ? '#2a1d33' : tones[Math.min(tones.length - 1, Math.floor((light - 38) / (170 / tones.length)))])
  }
}
metal(0, ['#24475a', '#2f6f86', '#4796a8', '#8fd8dc'], ['#5b8fa0', '#8fd3da', '#c9f6f6', '#ffffff'])
metal(1, ['#46206e', '#6b34a3', '#9455d0', '#cf9cf5'], ['#7a54c8', '#8fd2ff', '#c8f0ff', '#ffffff'])
function map(n, rows, colors) {
  rows.forEach((row, y) => [...row].forEach((v, x) => { if (v !== '.') put(n, x, y, colors[v]) }))
}
// A present with a ribbon. m is the sign of the holiday on its front.
const present = [
  '...ii....ii.....', '..irri..irri....', '..irRriirRri....', '...irrrrrri.....', '.iiiiirriiiiii..', 'illlllrrllllssi.', 'illlllrrllllssi.',
  '.iiiiiiiiiiiii..', '.iaaaammmaaadi..', '.iaaammmmmaadi..', '.iaaammmmmaadi..', '.iaaammmmmaadi..', '.iaaaammmaaddi..', '.iddddddddddii..', '..iiiiiiiiiii...',
]
const days = [
  ['#c8323c', '#8f1f36', '#e8545a', '#3fae5a', '#8be08a', '#ffffff'],
  ['#d8262b', '#961a2a', '#f0563e', '#ffc93a', '#fff0a0', '#ffe066'],
  ['#3d4f9e', '#28346f', '#6076cc', '#ff9d3a', '#ffd08a', '#ffe98a'],
  ['#5b2d7a', '#3a1b54', '#7f4aa6', '#f07a22', '#ffb060', '#ff9a2e'],
  ['#35b0c8', '#1f7d98', '#7fe0e8', '#ff7a8c', '#ffc0c8', '#fff3a8'],
  ['#cf2230', '#8f1628', '#ee4a4a', '#ffd23e', '#fff0a0', '#ffd23e'],
]
// The sign, five by five.
const signs = [
  ['..m..', 'm.m.m', '.mmm.', 'm.m.m', '..m..'], ['.mmm.', 'm.m.m', 'mmmmm', 'm.m.m', '.mmm.'], ['.mm..', 'mm...', 'mm...', 'mmm.m', '.mmm.'],
  ['.mmm.', 'm.m.m', 'mmmmm', '.m.m.', '.mmm.'], ['m.m.m', '.mmm.', 'mmmmm', '.mmm.', 'm.m.m'], ['..m..', '..m..', 'mmmmm', '.mmm.', '.m.m.'],
]
days.forEach(([a, d, l, r, R, m], n) => {
  map(2 + n, present.map((row) => row.replace(/m/g, 'a')), { i: '#33202e', a, d, l, s: a, r, R })
  signs[n].forEach((row, y) => [...row].forEach((v, x) => v === 'm' && put(2 + n, 4 + x, 8 + y, m)))
})
const key = [
  '....iiiii.......', '...iwllmmi......', '..iwliiimdi.....', '..ili...imi.....', '..ili...imi.....', '..imliiimdi.....', '...immmmdi......', '....iilmi.......',
  '.....ilmi.......', '.....ilmiii.....', '.....ilmmdi.....', '.....ilmii......', '.....ilmmdi.....', '.....immddi.....', '......iiii......',
]
const metals = [
  ['#ffce84', '#ef9054', '#c1673d', '#fff0d0'], ['#e8f2fb', '#c0cae2', '#8787aa', '#ffffff'], ['#fff1a3', '#ffba35', '#da801b', '#ffffff'],
  ['#c9ffff', '#6fdde0', '#3f9bb8', '#ffffff'], ['#f8dcff', '#d892f5', '#8a5fe0', '#ffffff'],
]
metals.forEach(([l, m, d, w], n) => map(8 + n, key.map((row) => '...' + row.slice(0, 13)), { i: '#33202e', l, m, d, w }))
// The seal: red wax on a strip of paper.
map(13, [
  '...iiiiiiiiii...', '...ippppppppi...', '...ipkpkkpkpi...', '...ippppppppi...', '...iirrrrrrii...', '..irrRRrrrrddi..', '..irRrrwwrrrdi..', '..irrrwrrwrrdi..', '..irrrwrrwrrdi..', '..irrrrwwrrddi..',
  '...iirrrrddii...', '...ippdddpppi...', '...ipkpkkpkpi...', '...ippppppppi...', '...iiiiiiiiii...',
], { i: '#33202e', p: '#ffe9a8', k: '#b0562a', r: '#d8323c', R: '#ff8a80', d: '#8f1f36', w: '#ffd8a0' })
png.write(file('antique.png'), sheet)
