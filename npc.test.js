const assert = require('node:assert/strict')
const R = require('./rules')
let saved
const make = require('./live')
const api = make(null, (w) => (saved = JSON.parse(JSON.stringify(w))), 'key')
const gm = api({ a: 'join', birth: '1999-03-03', name: 'GM' }).me.token
const an = api({ a: 'join', birth: '1999-03-03', name: 'An' }).me.token
const view = (token = an) => api({ a: 'poll', token })
const rename = (names, token = gm) => api({ a: 'npcNames', token, names })

assert.equal(R.npcLabel(undefined, 'homes'), 'Bà Mơ · Nhà đất')
assert.equal(R.npcLabel(undefined, 'vet'), 'Bác sĩ thú y')
assert.equal(R.npcInline(undefined, 'homes'), 'bà Mơ')
assert.equal(R.npcInline({ homes: 'Bảo Ngọc' }, 'homes'), 'Bảo Ngọc')
assert.equal(R.npcSelf({ garage: 'Anh Tí' }, 'garage'), 'anh')
assert.equal(R.npcSelf({ garage: 'Robot' }, 'garage'), 'mình')

// Only the GM can rename, with short, distinct names.
assert.throws(() => rename({ homes: 'Cô Đào' }, an))
api({ a: 'gmLogin', token: gm, key: 'key' })
assert.throws(() => rename({ homes: 'x'.repeat(R.npcNameMax + 1) }))
assert.throws(() => rename({ homes: 'Cô Hai' }))
assert.throws(() => rename({ homes: 'an' }))
assert.throws(() => rename({ homes: 'A · B' }))
assert.throws(() => rename(null))
assert.throws(() => rename({ homes: 5 }))

rename({ homes: '  Cô   Đào ', police: 'Anh Tí', quiz: 'Thỏ', vet: 'Dì Út', stranger: 'X' })
assert.deepEqual(view().npc, { homes: 'Cô Đào', police: 'Anh Tí', quiz: 'Thỏ', vet: 'Dì Út' })
assert.equal(R.npcLabel(view().npc, 'vet'), 'Dì Út · Bác sĩ thú y')
assert.equal(view().quizzes.at(-1).author, 'Thỏ')

// Messages use the new name, and it survives a restart.
api({ a: 'config', token: gm, cfg: { ...view(gm).cfg, start: 500 } })
const lan = api({ a: 'join', birth: '1999-03-03', name: 'Lan' }).me.token
const home = api({ a: 'flat', token: lan, tower: 1, price: 300 }).lots.find((l) => l.kind === 'flat')
const sold = api({ a: 'sellHome', token: lan, id: home.id, version: home.version, price: R.homeQuote('flat', view().cfg).offer, confirm: true })
assert.match(sold.feedback, /cho cô Đào/)
assert.equal(make(saved, () => {}, 'key')({ a: 'poll', token: an }).npc.homes, 'Cô Đào')

// Residents cannot take a neighbour's name, current or original, on entry or at the registry.
const enter = (name, token) => api({ a: 'join', birth: '1999-03-03', name, token })
for (const name of ['Cô Đào', 'cô  đào', 'Bà Mơ', 'BÀ MƠ!', 'Bà Mơ · Nhà đất', 'Hộ tịch', 'Bà\u200b Mơ'])
  assert.throws(() => enter(name), /NPC/)
api({ a: 'flat', token: lan, tower: 1, price: 300 })
const papers = (name) => api({ a: 'profile', token: lan, name })
assert.throws(() => papers('Chú An'), /NPC/)
assert.equal(view(lan).me.name, 'Lan')
assert.equal(papers('Mơ').me.name, 'Mơ')

// Someone who already had such a name keeps it and can still come in.
const old = JSON.parse(JSON.stringify(saved))
Object.assign(old.users.find((x) => x.name === 'An'), { name: 'Chú Tư', coins: 1000 })
const later = make(old, () => {}, 'key')
assert.equal(later({ a: 'join', birth: '1999-03-03', name: 'Chú Tư', token: an }).me.name, 'Chú Tư')
later({ a: 'flat', token: an, tower: 1, price: 300 })
assert.equal(later({ a: 'profile', token: an, name: 'Chú Tư', gender: 1 }).me.name, 'Chú Tư')

// Blank restores the original.
rename({ homes: '', vet: '  ' })
assert.deepEqual(view().npc, {})
console.log('NPC names OK')
