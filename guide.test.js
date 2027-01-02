// The guide: every card is short, has a picture made of things that exist, and opens a real page.
const assert = require('node:assert/strict')
const fs = require('fs')
const vm = require('vm')
const R = require('./rules')
const icons = [...fs.readFileSync('art.js', 'utf8').match(/const hudIcons = (\[[\s\S]*?\])/)[1].matchAll(/'(\w*)'/g)].map((v) => v[1])
const neighbors = fs.readFileSync('neighbors.js', 'utf8'), screens = fs.readFileSync('ui.js', 'utf8')
const used = []
class Node { constructor() { this.style = { setProperty() {} }; this.kids = [] } append(...v) { this.kids.push(...v) } setAttribute() {} getContext() { return new Proxy({}, { get: () => () => {}, set: () => true }) } }
const context = {
  townRules: R, townWonder: require('./wonder'), townLandmark: require('./landmark'), s: { cfg: R.defaults }, Node,
  document: { createElement: () => new Node() }, setTimeout() {},
  itemIcon: (k) => (used.push(k), new Node()), hudIcon: (k) => (used.push('#' + k), new Node()),
  squareLife: { roles: [], tabs: {} }, centerArt: { draw() {} }, wonderUI: { wellSprite() {} },
}
vm.runInNewContext(fs.readFileSync('guide.js', 'utf8') + ';this.guide = townGuide', context)
const opened = []
let shown = 0
const kit = {
  el: (p, tag, text) => { const n = new Node(); n.text = text; n.classList = { add() {} }; p.append(n); return n },
  button: (p, text, click) => { const n = new Node(); n.click = click; p.append(n); return n },
  link: (p, key) => opened.push(key), show: () => shown++, exactTem: (n) => n + ' tem', bust: () => new Node(),
}
const { parts, pages } = context.guide
const root = () => Object.assign(new Node(), { classList: { add() {} } })
let cards = 0
Object.keys(parts).forEach((key, i) => {
  const first = root()
  pages.guide(first, kit)
  first.kids[0].kids[i].click()
  pages.guide(root(), kit)
  for (const [title, picture, lines] of parts[key][2](R.defaults)) {
    cards++
    assert(title.length <= 30 && typeof picture === 'function')
    assert(lines.length && lines.length <= 3, title)
    for (const v of lines) assert(v.length <= 90 && !/undefined|NaN/.test(v), v)
  }
})
assert.equal(shown, 8)
assert(cards > 30)
for (const k of used) assert(k[0] === '#' ? icons.includes(k.slice(1)) : k === 'tem' || R.goods[k] || R.supplies[k], 'no picture for ' + k)
for (const k of opened) assert(neighbors.includes("'" + k + "'") || screens.includes("'" + k + "'"), 'no page ' + k)
console.log('Guide cards, pictures and links OK')
