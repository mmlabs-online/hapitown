// Diagnostic branches in fresh towns. Never use player saves for time-jump experiments.
const create = require('./live')
const original = Date.now
let now
const time = (date) => Date.parse('2026-' + date + ':00+07:00')
function testTown(date) {
  now = time(date)
  let db
  const save = (s) => (db = s)
  let api = create(null, save, 'diagnostic')
  function join(name) {
    const { token } = api({ a: 'join', birth: '1999-03-03', name }).me
    return (a = 'poll', args = {}) => api({ token, a, ...args })
  }
  const a = join('A'),
    b = join('B')
  a('gmLogin', { key: 'diagnostic' })
  for (const who of [a, b]) {
    a('gmEdit', { id: who().me.id, previousCoins: who().me.coins, coins: 500 })
    who('rent', { id: 6, version: who().lots.find((l) => l.id === 6).version, days: 10, room: 0 })
  }
  function tick(date, restart = false) {
    now = time(date)
    if (restart) api = create(JSON.parse(JSON.stringify(db)), save, 'diagnostic')
    api.settle()
    return db
  }
  return { a, b, tick }
}
function settlement(restart) {
  const { a, b, tick } = testTown('07-31T23:50')
  const o = a('buy', { key: 'cake', price: 2 }).me.items.find((o) => o.k === 'cake')
  const listing = a('sell', { id: o.id, minutes: 30, price: 100 }).listings.find((l) => l.o?.id === o.id)
  b('trade', { id: listing.id, action: 'bid', price: 100 })
  if (!restart) tick('08-01T00:00')
  const db = tick('08-01T00:25', restart)
  return { july: db.history[0].income, august: db.tax, augustSales: db.users[0].month.revenue }
}
function election() {
  const { a, tick } = testTown('07-25T12:00')
  const opening = tick('07-26T00:00').election
  const votesBeforeLock = opening.voters.length
  const e = tick('07-31T16:00').election
  const votes = e.candidates.reduce((n, c) => n + c.votes, 0)
  const appointed = tick('08-01T00:00').chief
  return { voters: votesBeforeLock, votes, winner: e.winner?.id, appointed }
}
function hotel() {
  const { a, b, tick } = testTown('07-01T08:00')
  const sale = a().listings.find((l) => l.hotel)
  a('trade', { id: sale.id, action: 'bid', price: sale.price })
  tick('07-01T08:16')
  const get = () => a().lots.find((l) => l.id === sale.lot)
  a('rate', { id: sale.lot, version: get().version, room: 0, price: 3 })
  b('leave')
  let limit
  try {
    b('rent', { id: sale.lot, version: get().version, room: 0, days: 7 })
  } catch (e) {
    limit = e.message
  }
  const days = b('rent', { id: sale.lot, version: get().version, room: 0, days: 6 }).level
  tick('07-08T08:15')
  return { limit, days, owner: get().owner, relists: a().listings.some((l) => l.lot === sale.lot) }
}
try {
  Date.now = () => now
  console.log(
    JSON.stringify(
      { continuous: settlement(false), restart: settlement(true), noVotes: election(), hotel: hotel() },
      null,
      2,
    ),
  )
} finally {
  Date.now = original
}
