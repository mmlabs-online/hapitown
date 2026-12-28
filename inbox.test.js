// Personal news: who gets it, what is unread, and that nobody else can see it.
const assert = require('node:assert/strict')
const real = Date.now
let now = Date.parse('2026-07-06T07:00:00+07:00')
Date.now = () => now
let db
const api = require('./live')(null, (s) => (db = s), 'k')
const join = (name) => {
  const { id, token } = api({ a: 'join', birth: '1999-03-03', name }).me
  return Object.assign((a = 'poll', args = {}) => { now += 1000; return api({ token, a, ...args }) }, { id })
}
try {
  const an = join('An'), binh = join('Bình'), chi = join('Chi')
  const news = (who) => (who().me.inbox || []).map((x) => x.text)
  for (const who of [an, binh, chi]) {
    const home = who().lots.find((l) => l.kind === 'public')
    who('rent', { id: home.id, version: home.version, room: 0, days: 1 })
  }
  an('friendAsk', { id: binh.id })
  assert.deepEqual(binh().friends.asks, [an.id])
  binh('friendAnswer', { id: an.id, yes: true })
  assert.match(news(an)[0], /Bình và bạn đã thành bạn bè/)
  an('heart', { id: binh.id })
  assert.match(news(binh)[0], /An đã thả tim/)
  an('gift', { id: binh.id, amount: 2 })
  assert.match(news(binh)[0], /An tặng bạn 2 tem/)
  assert.deepEqual(news(chi), [])
  assert(!JSON.stringify(chi().roster).includes('tặng bạn'), 'news stays private')

  // Reading moves the mark, later news is unread again.
  binh('inboxSeen')
  const unread = () => { const { me } = binh(); return me.inbox.filter((x) => x.at > me.inboxSeen).length }
  assert.equal(unread(), 0)
  an('gmLogin', { key: 'k' })
  an('gmJudge', { id: binh.id, act: 'warn', reason: 'ồn quá' })
  assert.equal(unread(), 1)
  assert.equal(binh().me.inbox[0].kind, 'gm')

  // An expired room.
  now += 25 * 3600000
  api.settle()
  assert(news(chi).some((x) => /hết hạn/.test(x)))
  // The list has a limit.
  for (let i = 0; i < 70; i++) { db.users.find((u) => u.id === an.id).inbox.unshift({ id: 1e6 + i, at: now, kind: 'gift', text: 'x' }) }
  binh('heart', { id: an.id })
  assert.equal(an().me.inbox.length, 60)
  console.log('inbox ok')
} finally {
  Date.now = real
}
