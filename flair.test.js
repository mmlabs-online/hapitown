// A fixed morning, so that no hourly loudspeaker bulletin lands between two messages.
const morning = Date.parse('2026-12-07T09:20:00+07:00') - Date.now(), clock = Date.now
Date.now = () => clock() + morning
const assert = require('node:assert/strict')
const R = require('./rules')
let saved
const api = require('./live')(null, (w) => (saved = w), 'key')
const join = (name) => api({ a: 'join', birth: '1999-03-03', name }).me.token
const gm = join('GM')
api({ a: 'gmLogin', token: gm, key: 'key' })
const view = (token) => api({ a: 'poll', token })
api({ a: 'config', token: gm, cfg: { ...view(gm).cfg, start: 1000 } })
const a = join('An')
const b = join('Bình')
const flat = (token) => api({ a: 'flat', token, tower: 1, price: 300 })
flat(a)
flat(b)
const me = () => view(a).me
const buy = (key, target = 'name', price = R.flairPrice(key, null, view(a).cfg)) => api({ a: 'flairBuy', token: a, key, target, price })
const set = (key, on, target = 'name') => api({ a: 'flairSet', token: a, key, target, on })

// Buying charges once, turns the effect on and shows it to everyone.
let coins = me().coins
buy('bold')
assert.equal(me().coins, coins - 20)
assert.deepEqual(view(b).roster.find((v) => v.name === 'An').look, { name: ['bold'], title: [] })
assert.throws(() => buy('bold'))
assert.throws(() => buy('italic', 'name', 1))
assert.throws(() => set('italic', true))
assert.throws(() => buy('bold', 'pet', 20))
assert.throws(() => buy('constructor', 'name', 20))
assert.equal(me().coins, coins - 20)

// Styles stack, colours replace each other, and the name does not affect the title.
buy('underline')
buy('red')
buy('sky')
assert.deepEqual(me().look.name, ['bold', 'underline', 'sky'])
set('red', true)
assert.deepEqual(me().look.name, ['bold', 'underline', 'red'])
set('red', false)
set('bold', false)
assert.deepEqual(me().look.name, ['underline'])
buy('bold', 'title')
assert.deepEqual(me().look, { name: ['underline'], title: ['bold'] })

// The GM scales every price together.
api({ a: 'config', token: gm, cfg: { ...view(gm).cfg, flair: 200 } })
assert.throws(() => buy('italic', 'name', 20))
coins = me().coins
buy('italic')
assert.equal(me().coins, coins - 40)
assert(JSON.stringify(saved).includes('"underline"'))

// Chat effects belong to the message, outlines are refused, and only the server decides who is talking.
const chat = (text, extra) => api({ a: 'chat', token: a, msg: text, ...extra })
const last = () => view(b).chat.at(-1)
const office = (name) => view(b).roster.find((v) => v.name === name).office
assert.equal(office('An'), undefined)
assert.equal(office('GM'), 'gm')
assert.deepEqual([R.officeShort('chief'), R.officeShort('gm')], ['KPT', 'Quản trò'])
const appoint = (id) => api({ a: 'appoint', token: gm, id })
appoint(me().id)
assert.equal(office('An'), 'chief')
// Holding two offices shows the higher one, leaving it falls back to the other.
api({ a: 'gmLogin', token: a, key: 'key' })
assert.equal(office('An'), 'chief')
appoint(0)
assert.equal(office('An'), 'gm')
chat('Chưa mua gì', { look: ['rainbow'], kind: 'npc', role: 'police', as: 'gm' })
assert.deepEqual([last().kind, last().look, last().as, last().role], ['resident', undefined, undefined, undefined])
assert.throws(() => buy('edgeRed', 'chat'), /trò chuyện/)
buy('red', 'chat')
assert(!me().flair.name.includes('red') || me().flair.chat.includes('red'))
chat('Màu đỏ')
assert.deepEqual(last().look, ['red'])
set('red', false, 'chat')
chat('Thôi')
assert.equal(last().look, undefined)
assert.deepEqual(view(b).chat.at(-2).look, ['red'])
// Residents who bought effects before chat was sold keep them and can still buy.
{
  const old = JSON.parse(JSON.stringify(saved))
  const u = old.users.find((v) => v.name === 'An')
  delete u.flair.chat
  delete u.flair.owned.chat
  const again = require('./live')(old, () => {}, 'key')
  const token = u.token
  again({ a: 'chat', token, msg: 'Xin chào' })
  const v = again({ a: 'flairBuy', token, key: 'sky', target: 'chat', price: R.flairPrice('sky', null, again({ a: 'poll', token }).cfg) })
  assert.deepEqual(v.me.flair.chat, ['sky'])
}
api({ a: 'post', token: a, body: 'Họp tổ dân phố' })
assert.deepEqual([last().kind, last().as], ['town', 'gm'])
assert(view(b).chat.some((m) => m.name === 'Khu phố' && m.kind === 'town' && !m.sender))
console.log('Name, title and chat effects OK')
