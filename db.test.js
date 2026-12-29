// db/ against a real Postgres. Reads only TEST_DATABASE_URL, never DATABASE_URL, and works in its own database.
const assert = require('node:assert/strict'),
  crypto = require('node:crypto'),
  fs = require('fs'),
  os = require('os'),
  path = require('path'),
  { Readable, Writable } = require('stream')

const base = process.env.TEST_DATABASE_URL
if (!base) {
  console.log('db.test.js SKIPPED: TEST_DATABASE_URL is not set')
  process.exit(0)
}
const url = new URL(base)
assert(['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname) && !url.search, 'TEST_DATABASE_URL must be a loopback database')
assert(url.port !== '15432', 'port 15432 is the tunnel to production')

const { Client } = require('pg'),
  { runMigrations } = require('./db/migrator'),
  openTownStore = require('./db/town-store'),
  createTownServer = require('./server'),
  { packItems } = require('./rules')

const name = 'hapitown_test_' + crypto.randomBytes(6).toString('hex')
url.pathname = '/' + name
const testUrl = url.href
const migrations = path.join(__dirname, 'db/migrations')
const serialize = (w) => JSON.stringify({ ...w, users: w.users?.map((u) => (u.items ? { ...u, items: packItems(u.items) } : u)) })

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
async function until(check, ms, what) {
  const end = Date.now() + ms
  for (;;) {
    const found = await check()
    if (found) return found
    assert(Date.now() < end, 'timed out: ' + what)
    await sleep(20)
  }
}
let admin, sql
const row = async () => (await sql.query('select revision, writer, state, state::text as text, saved_at from town_state')).rows[0]
const stores = []
async function openStore(options) {
  const fatal = []
  const store = await openTownStore({ url: testUrl, serialize, onFatal: () => fatal.push(1), log: () => {}, ...options })
  stores.push(store)
  return Object.assign(store, { fatal })
}
const terminate = () =>
  sql.query("select pg_terminate_backend(pid) from pg_stat_activity where datname = $1 and application_name = 'hapitown'", [name])

function api(server, body) {
  return new Promise((resolve, reject) => {
    const req = Object.assign(Readable.from([Buffer.from(JSON.stringify(body))]), {
      method: 'POST',
      url: '/api',
      headers: { 'content-type': 'application/json' },
    })
    const chunks = []
    const res = new Writable({
      write(c, e, cb) {
        chunks.push(c)
        cb()
      },
    })
    res.setHeader = res.writeHead = () => {}
    res.on('error', reject)
    res.on('finish', () => resolve(JSON.parse(Buffer.concat(chunks))))
    server.emit('request', req, res)
  })
}

const tests = {
  async migrations() {
    await assert.rejects(openStore(), /node db\/migrate\.js/)
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'migrations-'))
    const scratch = new URL(testUrl)
    scratch.pathname += '_m'
    await admin.query(`create database ${name}_m`)
    try {
      const lines = []
      const run = () => runMigrations({ connectionString: scratch.href, dir, log: (l) => lines.push(l) })
      // The second file needs the first one.
      fs.writeFileSync(path.join(dir, '20260102000000_second.sql'), 'alter table one add b int;')
      fs.writeFileSync(path.join(dir, '20260101000000_first.sql'), 'create table one (a int);')
      await run()
      assert.deepEqual(lines.map((l) => l.split(' ')[1]), ['20260101000000_first', '20260102000000_second'])
      await run()
      assert.equal(lines.at(-1), 'up to date')
      fs.writeFileSync(path.join(dir, '20260101000000_first.sql'), 'create table one (a bigint);')
      await assert.rejects(run(), /checksum mismatch/)
    } finally {
      fs.rmSync(dir, { recursive: true, force: true })
      await admin.query(`drop database ${name}_m with (force)`)
    }
    const lines = []
    await runMigrations({ connectionString: testUrl, dir: migrations, log: (l) => lines.push(l) })
    assert.match(lines[0], /^applied 20261229000000_town/)
    // The server and the store never migrate by themselves.
    for (const file of ['server.js', 'db/town-store.js']) assert(!/require\([^)]*migrat/.test(fs.readFileSync(path.join(__dirname, file), 'utf8')), file)
  },
  async restart() {
    let store = await openStore()
    assert.equal(store.state, null)
    let live
    const save = store.save
    store.save = (w) => save((live = w))
    let server = createTownServer(store, 'special')
    const { token } = (await api(server, { a: 'join', name: 'Kho', birth: '1999-03-03' })).me
    await api(server, { a: 'rent', token, id: 6, version: 0, room: 0, days: 1 })
    const changed = Date.now()
    const saved = await until(async () => {
      const r = await row()
      return r?.state.users[0].coins === 35 && r
    }, 1000, 'saved within 1 s')
    assert(Date.now() - changed <= 1000)
    // Changes that call no save (moves, chat) are written on close. Equal items are stored packed, as in the file.
    const items = [1, 2, 3, 4, 5].map((i) => ({ id: 900 + i, k: 'hat', grade: 'Thường' }))
    live.users[0].items = items
    server.emit('close')
    assert(await store.close())
    const closed = await row()
    assert.match(closed.text, /"ids"/)
    assert(Number(closed.revision) > Number(saved.revision))

    store = await openStore()
    assert.equal(serialize(store.state), closed.text, 'same town, same key order')
    server = createTownServer(store, 'special')
    const restored = await api(server, { a: 'poll', token })
    assert.equal(restored.error, undefined)
    assert.equal(restored.me.name, 'Kho')
    assert.equal(restored.me.coins, 35)
    assert.equal(restored.level, 'resident')
    assert.deepEqual(restored.me.items, items)
    server.emit('close')
    await store.close()
  },
  async 'second process'() {
    const first = await openStore()
    await assert.rejects(openStore({ lockWaitMs: 600 }), /máy chủ khác/)
    await first.close()
    const second = await openStore({ lockWaitMs: 600 })
    await second.close()
  },
  async 'killed connection'() {
    const store = await openStore()
    store.save({ n: 1 })
    await until(async () => (await row()).state.n === 1, 2000, 'first save')
    await terminate()
    store.save({ n: 2 })
    store.save({ n: 3 })
    await until(async () => (await row()).state.n === 3, 5000, 'saved after the connection was killed')
    assert.equal(store.fatal.length, 0)
    assert.equal(store.blocked(), false)
    await store.close()
  },
  async takeover() {
    // The old server cannot reconnect until the new one has taken the town.
    let cut = false
    const createClient = () => {
      const client = new Client({ connectionString: testUrl, application_name: 'hapitown' })
      client.destroy = () => client.connection.stream.destroy()
      if (cut) client.connect = () => Promise.reject(new Error('cut'))
      return client
    }
    const old = await openStore({ createClient })
    cut = true
    await terminate()
    const next = await openStore()
    next.save({ n: 'new' })
    await until(async () => (await row()).state.n === 'new', 2000, 'the new server saves')
    old.save({ n: 'old' })
    const before = await row()
    cut = false
    await until(() => old.fatal.length, 8000, 'the old server gives up')
    assert.equal(old.blocked(), true)
    await old.close()
    assert.deepEqual(await row(), before)
    await next.close()

    // A writer that changes under a live connection is caught by the save itself.
    const stale = await openStore()
    await sql.query('update town_state set writer = gen_random_uuid()')
    const kept = await row()
    stale.save({ n: 'stale' })
    await until(() => stale.fatal.length, 2000, 'the stale server gives up')
    assert.deepEqual(await row(), kept)
    await stale.close()
  },
  async history() {
    await sql.query('delete from town_history')
    let store = await openStore()
    // 14 older copies, a long break before the last save, and that save was two days ago.
    await sql.query(`insert into town_history (day, revision, state, saved_at)
      select date '2020-01-01' + i, i, '{}', timestamptz '2020-01-01' + i * interval '1 day' from generate_series(1, 14) i`)
    await sql.query(`update town_state set saved_at = now() - interval '2 days', state = '{"z":1,"a":2}'`)
    const last = await row()
    const history = async () =>
      (await sql.query('select day::text, revision, state::text as text, saved_at from town_history order by day')).rows
    const save = async (n) => {
      store.save({ n })
      await until(async () => (await row()).state.n === n, 2000, 'saved')
    }
    await save(1)
    const copies = await history()
    assert.equal(copies.length, 14)
    assert.equal(copies[0].day, '2020-01-03', 'the oldest one is gone')
    const newest = copies.at(-1)
    const { day } = (await sql.query("select ($1::timestamptz at time zone 'Asia/Ho_Chi_Minh')::date::text as day", [last.saved_at])).rows[0]
    assert.deepEqual([newest.day, newest.revision, newest.text], [day, last.revision, '{"z":1,"a":2}'])
    await save(2)
    assert.deepEqual(await history(), copies)
    await store.close()
  },
}

async function test() {
  admin = new Client({ connectionString: base })
  await admin.connect()
  await admin.query(`create database ${name}`)
  try {
    sql = new Client({ connectionString: testUrl })
    await sql.connect()
    for (const [title, run] of Object.entries(tests)) {
      try {
        await run()
      } catch (e) {
        console.error('db: ' + title)
        throw e
      }
    }
    console.log('Database: migrations, restart, lock, reconnect, takeover and daily history OK')
  } finally {
    for (const store of stores) await store.close()
    await sql?.end()
    await admin.query(`drop database ${name} with (force)`)
    await admin.end()
  }
}
test().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
