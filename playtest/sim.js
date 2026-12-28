// A throwaway town on a virtual clock, for long playtests. It never touches a real save.
// Residents act through call(), the GM steers a running town through run/gm/inbox.jsonl.
const fs = require('node:fs')
const path = require('node:path')
const GAME = process.env.GAME_DIR || path.join(__dirname, '..')
const RUN = process.env.RUN_DIR || path.join(__dirname, 'run')
const START = Date.parse((process.env.START || '2027-01-01') + 'T00:00:00+07:00')
const DAY = 86400000
const HOUR = 3600000
const PACE = Number(process.env.PACE ?? 7) * 1000 // Real time that one virtual day takes at least.
const file = (name) => path.join(RUN, name)
const append = (name, row) => fs.appendFileSync(file(name), JSON.stringify(row) + '\n')
const read = (name, other) => (fs.existsSync(file(name)) ? JSON.parse(fs.readFileSync(file(name))) : other)
const write = (name, data) => {
  fs.writeFileSync(file(name) + '.tmp', JSON.stringify(data), { mode: 0o600 })
  fs.renameSync(file(name) + '.tmp', file(name))
}
const sleep = (ms) => ms > 0 && Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)
fs.mkdirSync(file('gm'), { recursive: true })
fs.mkdirSync(file('saves'), { recursive: true })

const kept = read('meta.json', { now: START, tokens: {}, inbox: 0 })
const realNow = Date.now.bind(Date)
let now = kept.now
Date.now = () => now
const R = require(path.join(GAME, 'rules.js'))
// The loaded state is the one the game goes on changing, so the books are right from the first call.
let db = read('town.json', null)
const town = require(path.join(GAME, 'live.js'))(db, (s) => (db = s), 'playtest')
town.settle()
const GM = 'GM Trực'
const stamp = (t = now) => new Date(t + 7 * HOUR).toISOString().slice(0, 19)
const today = () => stamp().slice(0, 10)

let ledger = {}
let busy = 0
const count = (map, key, n = 1) => (map[key] = (map[key] || 0) + n)
const purse = () => db.users.reduce((n, u) => n + u.coins, 0)
function save() {
  if (!db) return
  write('town.json', db)
  write('meta.json', { ...kept, now })
}
function problem(kind, detail) {
  append('problems.jsonl', { at: stamp(), kind, ...detail })
}
function audit(after) {
  const bad = []
  for (const u of db.users) if (!Number.isSafeInteger(u.coins) || u.coins < 0) bad.push(u.name + ' có ' + u.coins + ' tem')
  if (!Number.isSafeInteger(db.tax) || db.tax < 0) bad.push('ngân sách ' + db.tax)
  const ids = db.users.flatMap((u) => u.items.map((o) => o.id))
  if (new Set(ids).size !== ids.length) bad.push('trùng mã vật phẩm')
  for (const u of db.users) {
    for (const o of [...u.items, ...(u.pending || [])]) if (!R.goods[o.k] && !['medal', 'badge'].includes(o.k)) bad.push(u.name + ' giữ món lạ ' + o.k)
    if ((u.pending || []).length > 200) bad.push(u.name + ' có ' + u.pending.length + ' món chờ nhận')
  }
  for (const what of bad) problem('broken', { after, what })
}
// Books what an action did to every purse, so each source and drain of tem can be named.
function booked(key, who, run) {
  const before = new Map(db ? db.users.map((u) => [u.id, u.coins]) : [])
  try {
    return run()
  } finally {
    const day = (ledger[today()] ||= { flow: {}, done: {}, refused: {} })
    for (const u of db?.users || []) {
      const diff = u.coins - (before.get(u.id) ?? 0)
      if (diff) count(day.flow, key + (u.name === who || !who ? '' : ' → người khác') + (diff > 0 ? ' +' : ' −'), diff)
    }
  }
}
// Returns the answer of the game. A refusal comes back as { error }, a bug in the game is also written down.
function call(name, a = 'poll', args = {}) {
  const began = process.hrtime.bigint()
  const day = (ledger[today()] ||= { flow: {}, done: {}, refused: {} })
  let answer
  try {
    answer = booked(a, name, () => town({ ...args, a, token: kept.tokens[name] }))
    count(day.done, a)
  } catch (e) {
    const internal = e.name !== 'Error' || /undefined|not a function|Cannot|is not/.test(e.message)
    if (internal) problem('crash', { who: name, a, args, message: e.message, stack: String(e.stack).split('\n').slice(1, 5) })
    count(day.refused, a + ': ' + e.message)
    answer = { error: e.message }
  }
  const ms = Number(process.hrtime.bigint() - began) / 1e6
  busy += ms
  if (ms > 150) problem('slow', { who: name, a, ms: Math.round(ms) })
  if (!['poll', 'move'].includes(a))
    append('actions.jsonl', { at: stamp(), who: name, a, args, ...(answer.error ? { error: answer.error } : {}), coins: answer.me?.coins })
  return answer
}
function join(name, more = {}) {
  if (kept.tokens[name]) return call(name)
  // Everybody is a grown-up with a birthday of their own, unless the script says otherwise.
  const n = Object.keys(kept.tokens).length
  const birth = 1980 + ((n * 7) % 26) + '-' + String((n % 12) + 1).padStart(2, '0') + '-' + String(((n * 5) % 27) + 1).padStart(2, '0')
  const v = booked('join', name, () => town({ a: 'join', name, hair: 0, birth, ...more }))
  kept.tokens[name] = v.me.token
  append('actions.jsonl', { at: stamp(), who: name, a: 'join', coins: v.me.coins })
  save()
  return v
}
// GM orders: one JSON object per line, { "a": "rain", ... }. "hold" and "go" stop and restart the clock.
let held = false
function orders() {
  if (!fs.existsSync(file('gm/inbox.jsonl'))) return
  const lines = fs.readFileSync(file('gm/inbox.jsonl'), 'utf8').split('\n').slice(0, -1)
  for (; kept.inbox < lines.length; kept.inbox++) {
    if (!lines[kept.inbox].trim()) continue
    let order, answer
    try {
      order = JSON.parse(lines[kept.inbox])
      if (order.a === 'hold' || order.a === 'go') held = order.a === 'hold'
      else {
        if (!kept.tokens[GM]) join(GM)
        call(GM, 'gmLogin', { key: 'playtest' })
        const { a, ...args } = order
        answer = call(GM, a, args)
      }
    } catch (e) {
      answer = { error: e.message }
    }
    append('gm/outbox.jsonl', { at: stamp(), order, result: answer?.error || answer?.feedback || 'ok' })
  }
}
function closeDay(date) {
  const people = db.users.filter((u) => u.name !== GM)
  append('days.jsonl', {
    date,
    purse: purse(),
    tax: db.tax,
    chief: db.users.find((u) => u.id === db.chief)?.name || null,
    coins: Object.fromEntries(people.map((u) => [u.name, u.coins])),
    items: Object.fromEntries(people.map((u) => [u.name, u.items.length])),
    homes: db.lots.filter((l) => l.owner && l.kind !== 'hotel').map((l) => [l.kind, db.users.find((u) => u.id === l.owner)?.name]),
    results: db.results?.[0],
    saveKB: Math.round(JSON.stringify(db).length / 1024),
    // What one phone downloads, and how long the town took to work through this day.
    pollKB: people[0] ? Math.round(JSON.stringify(town({ a: 'poll', token: kept.tokens[people[0].name] })).length / 1024) : 0,
    busyMs: Math.round(busy),
    ...ledger[date],
  })
  busy = 0
  delete ledger[date]
  save()
  // Once a month, how big each part of the save is. Something that only grows will show here.
  if (today().endsWith('-01')) {
    const size = (v) => Math.round(JSON.stringify(v ?? null).length / 1024)
    const parts = Object.entries(db).map(([k, v]) => [k, size(v)]).filter((x) => x[1] > 1)
    const user = {}
    for (const u of db.users) for (const k in u) user[k] = (user[k] || 0) + JSON.stringify(u[k] ?? null).length / 1024
    append('sizes.jsonl', { date: today(), town: Object.fromEntries(parts), users: Object.fromEntries(Object.entries(user).map(([k, v]) => [k, Math.round(v)]).filter((x) => x[1] > 1)) })
  }
  if (today().endsWith('-01')) write('saves/' + today() + '.json', db)
}
let dayBegan = realNow()
// The only way to let time pass. Steps are short so deadlines are met in order, as on the real server.
function advance(ms) {
  const end = now + ms
  while (now < end) {
    const date = today()
    const midnight = Date.parse(date + 'T00:00:00+07:00') + DAY
    now = Math.min(end, now + 60000, midnight)
    const began = realNow()
    try {
      booked('(tự động)', '', () => town.settle())
      busy += realNow() - began
    } catch (e) {
      problem('crash', { a: 'settle', message: e.message, stack: String(e.stack).split('\n').slice(1, 5) })
      throw e
    }
    if (now % HOUR === 0) audit('settle')
    orders()
    while (held) {
      sleep(500)
      orders()
    }
    sleep(PACE * ((now - midnight + DAY) / DAY) - (realNow() - dayBegan))
    if (now === midnight) {
      closeDay(date)
      dayBegan = realNow()
    }
  }
}
// Lets time pass until an hour of the current day, for example until(17.5).
const until = (hour) => {
  const at = Date.parse(today() + 'T00:00:00+07:00') + hour * HOUR
  if (at > now) advance(at - now)
}
process.on('exit', save)
module.exports = { R, call, join, advance, until, now: () => now, stamp, today, state: () => db, problem, save, GM, DAY, HOUR }
