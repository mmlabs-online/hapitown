// The town in Postgres: one connection, one writer, saves coalesced. Never logs the URL, SQL or state.
// Tables come from `node db/migrate.js`; this file never creates them.
const crypto = require('node:crypto')

const LOCK = 'select pg_try_advisory_lock(7410512022) as ok'
// So a dead connection does not hold the lock for hours.
const KEEPALIVE = 'set tcp_keepalives_idle = 30; set tcp_keepalives_interval = 10; set tcp_keepalives_count = 3'
const FIRST = `insert into town_state (id, revision, writer, state) values (1, $2::bigint + 1, $3, $1::json)
  on conflict do nothing returning revision`
// The first save of a new Vietnam day also copies the town as it was last saved, and keeps the newest 14 copies.
const SAVE = `with old as (
    select revision, state, saved_at from town_state
    where id = 1 and revision = $2 and writer = $3
      and (saved_at at time zone 'Asia/Ho_Chi_Minh')::date < (now() at time zone 'Asia/Ho_Chi_Minh')::date),
  h as (
    insert into town_history (day, revision, state, saved_at)
    select (saved_at at time zone 'Asia/Ho_Chi_Minh')::date, revision, state, saved_at from old
    on conflict (day) do nothing returning day),
  p as (
    delete from town_history where exists (select 1 from h)
      and day not in (select day from town_history order by day desc limit 13))
  update town_state set revision = revision + 1, state = $1::json, saved_at = now()
  where id = 1 and revision = $2 and writer = $3 returning revision`

function pgClient(url) {
  const { Client } = require('pg')
  const client = new Client({
    connectionString: url,
    application_name: 'hapitown',
    connectionTimeoutMillis: 5000,
    statement_timeout: 10000,
    keepAlive: true,
    keepAliveInitialDelayMillis: 10000,
  })
  client.destroy = () => client.connection.stream.destroy()
  return client
}

const realClock = { now: Date.now, setTimeout, clearTimeout }
const failure = (code) => Object.assign(new Error(code), { code })

async function openTownStore({
  url,
  serialize,
  onFatal,
  createClient = pgClient,
  clock = realClock,
  lockWaitMs = 30000,
  log = console.error,
}) {
  const me = crypto.randomUUID()
  let client = null,
    revision = 0,
    attempted = false, // a write was sent and its reply never came
    w = null,
    dirty = false,
    oldest = null, // time of the oldest change not yet known to be saved
    newer = null, // time of the first change since the last write started
    lostAt = null,
    timer = null,
    running = null,
    retries = 0,
    dead = false,
    closing = false,
    closed = false,
    ending = null

  const sleep = (ms) => {
    let id
    const done = new Promise((r) => (id = clock.setTimeout(r, ms)))
    return { done, cancel: () => clock.clearTimeout(id) }
  }
  // A query that never answers: drop the socket and count it as failed.
  const query = (c, sql, values) =>
    new Promise((resolve, reject) => {
      const limit = clock.setTimeout(() => {
        c.destroy()
        reject(failure('QUERY_TIMEOUT'))
      }, 15000)
      c.query(sql, values).then(resolve, reject).finally(() => clock.clearTimeout(limit))
    })
  async function connect() {
    const c = createClient(url)
    // Without a listener a dropped connection would throw an unhandled error event.
    const gone = () => c === client && lose()
    c.on('error', gone)
    c.on('end', gone)
    try {
      await c.connect()
      await query(c, KEEPALIVE)
    } catch (e) {
      c.destroy()
      throw e
    }
    return c
  }
  function lose() {
    const c = client
    client = null
    lostAt ??= clock.now()
    c?.destroy()
    if (!running) next()
  }
  function die() {
    dead = true
    clock.clearTimeout(timer)
    client?.destroy()
    client = null
    onFatal()
  }
  async function reconnect() {
    const c = await connect()
    try {
      const locked = (await query(c, LOCK)).rows[0].ok
      const row = (await query(c, 'select revision, writer from town_state where id = 1')).rows[0]
      // Another writer is final, whether or not it still holds the lock.
      if (row && row.writer !== me) return die()
      // Our own old connection may still hold it: try again later.
      if (!locked) throw failure('LOCKED')
      const found = row ? Number(row.revision) : 0
      if (found !== revision && !(attempted && found === revision + 1)) return die()
      revision = found
      attempted = false
      if (closed) return
      client = c
      lostAt = null
    } finally {
      if (client !== c) c.destroy()
    }
  }
  async function write() {
    const c = client
    const json = serialize(w)
    dirty = false
    attempted = true
    try {
      const { rows } = await query(c, revision ? SAVE : FIRST, [json, revision, me])
      if (!rows.length) return die()
      revision = Number(rows[0].revision)
      attempted = false
      oldest = dirty ? newer : null
    } catch (e) {
      dirty = true
      newer = oldest
      throw e
    }
  }
  async function run() {
    try {
      if (!client) await reconnect()
      if (dirty && client && !dead) await write()
      if (client) {
        if (retries) log('Đã lưu khu phố trở lại.')
        retries = 0
      }
    } catch (e) {
      log('Lưu khu phố lỗi:', e.code || e.name)
      lose()
    }
  }
  function pump() {
    timer = null
    running ||= run().finally(() => {
      running = null
      next()
    })
    return running
  }
  function wake(ms) {
    if (timer === null && !running && !dead && !closing) timer = clock.setTimeout(pump, ms)
  }
  function next() {
    if (!client) wake(Math.min(5000, 250 * 2 ** retries++))
    else if (dirty) wake(Math.max(0, newer + 500 - clock.now()))
  }

  // Startup. Any failure here must stop the server: never mistake an error for an empty town.
  let state = null
  try {
    const c = await connect()
    try {
      const deadline = clock.now() + lockWaitMs
      while (!(await query(c, LOCK)).rows[0].ok) {
        if (clock.now() >= deadline) throw failure('LOCKED')
        await sleep(Math.min(500, lockWaitMs)).done
      }
      const [row] = (
        await query(c, 'update town_state set revision = revision + 1, writer = $1 where id = 1 returning revision, state', [me])
      ).rows
      if (row) {
        revision = Number(row.revision)
        state = w = row.state
      }
      client = c
    } finally {
      if (client !== c) c.destroy()
    }
  } catch (e) {
    const why =
      e.code === 'LOCKED'
        ? 'một máy chủ khác đang giữ khu phố'
        : e.code === '42P01'
          ? 'chưa có bảng, hãy chạy node db/migrate.js'
          : 'lỗi ' + (e.code || e.name)
    throw Object.assign(new Error('Không mở được kho khu phố: ' + why + '.'), { code: e.code })
  }

  async function shut() {
    closing = true
    clock.clearTimeout(timer)
    let gaveUp = false,
      saved = !w
    const last = (async () => {
      await running
      if (!w) return
      dirty = true
      newer = clock.now()
      oldest ??= newer
      while (dirty && !dead && !gaveUp) {
        await pump()
        if (dirty && !gaveUp) await sleep(250).done
      }
      saved = !dirty && !dead
    })()
    const limit = sleep(10000)
    await Promise.race([last, limit.done])
    limit.cancel()
    gaveUp = closed = true
    const c = client
    client = null
    if (c) {
      const bye = sleep(1000)
      await Promise.race([c.end().catch(() => {}), bye.done])
      bye.cancel()
      c.destroy()
    }
    if (!saved) log('Chưa lưu được khu phố trước khi đóng.')
    return saved
  }

  return {
    state,
    save(latest) {
      w = latest
      if (!dirty) {
        dirty = true
        newer = clock.now()
        oldest ??= newer
      }
      if (client) wake(500)
    },
    // Counts from the oldest unsaved change or the lost connection, so a quiet town is not paused by mistake.
    blocked() {
      const since = Math.min(oldest ?? Infinity, lostAt ?? Infinity)
      return dead || closing || clock.now() - since >= 30000
    },
    // Writes the latest town even if nothing asked for it (moves and chat do not). False when it could not.
    close: () => (ending ||= shut()),
  }
}

module.exports = openTownStore
