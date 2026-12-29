// The save loop of db/town-store.js with a fake connection and clock: no database, no pg.
const assert = require('node:assert/strict')
const open = require('./db/town-store')

const tick = () => new Promise((r) => setImmediate(r))
function fakeClock() {
  let time = 0,
    ids = 0
  const timers = new Map()
  return {
    now: () => time,
    setTimeout(fn, ms) {
      timers.set(++ids, { at: time + ms, fn })
      return ids
    },
    clearTimeout: (id) => timers.delete(id),
    async advance(ms) {
      const end = time + ms
      for (;;) {
        await tick()
        const [id, timer] = [...timers].filter(([, t]) => t.at <= end).sort((a, b) => a[1].at - b[1].at)[0] || []
        if (!timer) break
        timers.delete(id)
        time = timer.at
        timer.fn()
      }
      time = end
      await tick()
    },
  }
}

// One row of town_state behind connections that can fail, hang or lose a reply.
async function setup() {
  const clock = fakeClock()
  const db = { row: null, down: false, hold: false, hang: false, loseReply: false, writes: [], waiting: [], flying: 0, most: 0, clients: [], fatal: 0 }
  function createClient() {
    const on = {}
    let broken = false
    const client = {
      on: (event, fn) => (on[event] = fn),
      async connect() {
        if (db.down) throw Object.assign(new Error(), { code: 'ECONNREFUSED' })
      },
      async query(sql, values) {
        if (broken || db.down) throw Object.assign(new Error(), { code: 'ECONNRESET' })
        if (sql.startsWith('set ')) return { rows: [] }
        if (sql.includes('pg_try_advisory_lock')) return { rows: [{ ok: true }] }
        if (sql.startsWith('select revision, writer')) return { rows: db.row ? [{ ...db.row }] : [] }
        if (sql.startsWith('update town_state set revision = revision + 1, writer')) return { rows: [] }
        db.writes.push({ at: clock.now(), state: JSON.parse(values[0]) })
        db.most = Math.max(db.most, ++db.flying)
        try {
          if (db.hang) await new Promise((_, reject) => (client.drop = reject))
          if (db.hold) await new Promise((r) => db.waiting.push(r))
        } finally {
          db.flying--
        }
        db.row = { revision: values[1] + 1, writer: values[2], state: JSON.parse(values[0]) }
        if (db.loseReply) {
          db.loseReply = false
          throw Object.assign(new Error(), { code: 'ECONNRESET' })
        }
        return { rows: [{ revision: String(db.row.revision) }] }
      },
      async end() {},
      destroy() {
        broken = true
        client.drop?.(Object.assign(new Error(), { code: 'ECONNRESET' }))
      },
      fail: () => on.error(new Error()),
    }
    db.clients.push(client)
    return client
  }
  const store = await open({ url: 'fake', serialize: JSON.stringify, onFatal: () => db.fatal++, createClient, clock, log: () => {} })
  const outage = () => {
    db.down = true
    db.clients.at(-1).fail()
  }
  return { clock, db, store, outage }
}

const tests = {
  async coalescing() {
    const { clock, db, store } = await setup()
    const w = { n: 0 }
    for (; w.n < 4; w.n++) {
      store.save(w)
      await clock.advance(100)
    }
    assert.equal(db.writes.length, 0)
    await clock.advance(100)
    assert.deepEqual(db.writes, [{ at: 500, state: { n: 4 } }])
    await clock.advance(5000)
    assert.equal(db.writes.length, 1)
    // Steady calls do not postpone the write.
    for (let i = 0; i < 20; i++) {
      store.save(w)
      await clock.advance(100)
    }
    assert.equal(db.writes.length, 5)
  },
  async 'change during a write'() {
    const { clock, db, store } = await setup()
    const w = { n: 1 }
    db.hold = true
    store.save(w)
    await clock.advance(500)
    w.n = 2
    store.save(w)
    w.n = 3
    store.save(w)
    await clock.advance(2000)
    assert.equal(db.writes.length, 1)
    db.hold = false
    db.waiting.shift()()
    await clock.advance(0)
    assert.deepEqual(db.writes.map((x) => x.state.n), [1, 3])
    assert.equal(db.most, 1)
    assert.equal(db.row.revision, 2)
  },
  async '10 s outage'() {
    const { clock, db, store, outage } = await setup()
    const w = { acts: [] }
    outage()
    for (let i = 0; i < 10; i++) {
      w.acts.push(i)
      store.save(w)
      await clock.advance(1000)
      assert.equal(store.blocked(), false)
    }
    db.down = false
    await clock.advance(5000)
    assert.equal(db.writes.length, 1)
    assert.deepEqual(db.row.state.acts, w.acts)
    assert.equal(db.fatal, 0)
  },
  async '30 s pause'() {
    const { clock, db, store, outage } = await setup()
    // Idle and connected: never paused.
    await clock.advance(3600000)
    assert.equal(store.blocked(), false)
    outage()
    await clock.advance(29999)
    assert.equal(store.blocked(), false, 'no change yet, and the connection is not lost long enough')
    store.save({ n: 1 })
    await clock.advance(1)
    assert.equal(store.blocked(), true)
    db.down = false
    await clock.advance(5000)
    assert.equal(store.blocked(), false)
    assert.equal(db.row.state.n, 1)
    // A query that never answers is dropped and sent again.
    db.hang = true
    store.save({ n: 2 })
    await clock.advance(500 + 14999)
    assert.equal(db.writes.length, 2)
    db.hang = false
    await clock.advance(1000)
    assert.equal(db.writes.length, 3)
    assert.equal(db.row.state.n, 2)
    // Connected, but every write hangs: the oldest unsaved change pauses the town.
    db.hang = true
    store.save({ n: 3 })
    await clock.advance(29999)
    assert.equal(store.blocked(), false)
    await clock.advance(1)
    assert.equal(store.blocked(), true)
    db.hang = false
    await clock.advance(25000)
    assert.equal(store.blocked(), false)
    assert.equal(db.row.state.n, 3)
  },
  async 'lost reply'() {
    const { clock, db, store } = await setup()
    // Both the first save of a new town and a later one.
    for (const n of [1, 2]) {
      db.loseReply = true
      store.save({ n })
      await clock.advance(2000)
      assert.equal(db.fatal, 0)
      assert.equal(db.row.state.n, n)
    }
    store.save({ n: 3 })
    await clock.advance(1000)
    assert.equal(db.row.state.n, 3)
    assert.equal(db.fatal, 0)
    assert.equal(store.blocked(), false)
  },
}

async function test() {
  for (const [name, run] of Object.entries(tests)) {
    try {
      await run()
    } catch (e) {
      console.error('town-store: ' + name)
      throw e
    }
  }
  console.log('Town store: coalescing, outage, pause and lost reply OK')
}
test().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
