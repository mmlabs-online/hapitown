// Forward-only migration runner, ported from simap db/migrator.js.
// Never logs the connection string, SQL text, config or whole error objects.
const { createHash } = require('node:crypto'),
  { readdir, readFile } = require('node:fs/promises'),
  path = require('node:path')

// Differs from the server's own lock in town-store.js.
const LOCK_KEY = '7410512021'
const FILENAME_RE = /^(\d{14})_([a-z0-9_]+)\.sql$/

class MigrationError extends Error {
  // exitCode: 1 = runtime failure, 2 = configuration error. code: database error code, if any.
  constructor(message, exitCode = 1, code) {
    super(message)
    this.name = 'MigrationError'
    this.exitCode = exitCode
    this.code = code
  }
}

function parseMigrationFilename(filename) {
  const m = FILENAME_RE.exec(filename)
  return m ? { version: m[1], name: m[2] } : null
}

// sha256 hex, CRLF normalised to LF
const checksum = (content) => createHash('sha256').update(content.toString('utf8').replace(/\r\n/g, '\n')).digest('hex')

function planMigrations(local, applied) {
  const sortedLocal = [...local].sort((a, b) => a.version.localeCompare(b.version))
  const seen = new Set()
  for (const m of sortedLocal) {
    if (seen.has(m.version)) throw new MigrationError(`duplicate migration version ${m.version}`, 2)
    seen.add(m.version)
  }
  const newestLocal = sortedLocal.length ? sortedLocal[sortedLocal.length - 1].version : ''
  const localByVersion = new Map(sortedLocal.map((m) => [m.version, m]))
  const appliedVersions = new Set(applied.map((a) => a.version))

  const ahead = []
  let newestAppliedKnown = ''
  for (const a of [...applied].sort((x, y) => x.version.localeCompare(y.version))) {
    const l = localByVersion.get(a.version)
    if (!l) {
      if (a.version > newestLocal) ahead.push(a.version)
      else throw new MigrationError(`applied migration ${a.version} is missing locally`)
      continue
    }
    if (l.checksum !== a.checksum) throw new MigrationError(`checksum mismatch for applied migration ${a.version}`)
    newestAppliedKnown = a.version
  }

  const pending = sortedLocal.filter((m) => !appliedVersions.has(m.version))
  for (const m of pending) {
    if (m.version < newestAppliedKnown)
      throw new MigrationError(`migration ${m.version} is older than the newest applied one`)
  }
  return { pending, ahead }
}

async function readMigrationFiles(dir) {
  let entries
  try {
    entries = await readdir(dir)
  } catch {
    throw new MigrationError('migrations directory not found', 2)
  }
  const files = []
  for (const f of entries.filter((e) => e.endsWith('.sql')).sort()) {
    const parsed = parseMigrationFilename(f)
    if (!parsed) throw new MigrationError(`invalid migration file name: ${f}`, 2)
    const sql = await readFile(path.join(dir, f), 'utf8')
    files.push({ ...parsed, sql, checksum: checksum(sql) })
  }
  return files
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function runMigrations({ connectionString, dir, log = () => {}, lockWaitMs = 30000 }) {
  const files = await readMigrationFiles(dir)
  const { Client } = require('pg')

  let client
  try {
    client = new Client({ connectionString, connectionTimeoutMillis: 5000, application_name: 'hapitown-migrate' })
    // Without a listener a dropped connection would throw an unhandled error event.
    client.on('error', () => {})
    await client.connect()
  } catch (err) {
    throw new MigrationError('cannot connect to the database (DATABASE_URL not printed)', 1, err?.code)
  }

  let locked = false
  try {
    const deadline = Date.now() + lockWaitMs
    for (;;) {
      const r = await client.query(`select pg_try_advisory_lock(${LOCK_KEY}) as ok`)
      if (r.rows[0].ok) {
        locked = true
        break
      }
      if (Date.now() >= deadline) throw new MigrationError('another migration is running')
      await sleep(Math.min(500, Math.max(10, lockWaitMs / 4)))
    }

    await client.query(
      `create table if not exists schema_migrations (
         version text primary key,
         name text not null,
         checksum text not null,
         applied_at timestamptz not null default now()
       )`,
    )
    const { rows } = await client.query('select version, name, checksum from schema_migrations')
    const { pending, ahead } = planMigrations(files, rows)

    if (ahead.length) return log(`warning: database is ahead of this image (${ahead.join(', ')}); nothing applied`)
    if (!pending.length) return log('up to date')

    for (const file of pending) {
      const started = Date.now()
      try {
        await client.query('begin')
        await client.query("set local lock_timeout = '10s'")
        await client.query("set local statement_timeout = '5min'")
        await client.query("set local hapitown.migrating = 'on'")
        await client.query(file.sql)
        // A transaction-control statement in the file would have dropped the transaction-local setting.
        const guard = await client.query("select current_setting('hapitown.migrating', true) = 'on' as ok")
        if (!guard.rows[0].ok) throw new Error('migration ended the transaction itself')
        await client.query('insert into schema_migrations (version, name, checksum) values ($1, $2, $3)', [
          file.version,
          file.name,
          file.checksum,
        ])
        await client.query('commit')
      } catch (err) {
        await client.query('rollback').catch(() => {})
        // Only the message is printed, never the PG `detail` (it can carry row values).
        throw new MigrationError(`migration ${file.version} failed: ${err?.message || 'unknown error'}`, 1, err?.code)
      }
      log(`applied ${file.version}_${file.name} (${Date.now() - started} ms)`)
    }
  } finally {
    if (locked) await client.query(`select pg_advisory_unlock(${LOCK_KEY})`).catch(() => {})
    await client.end().catch(() => {})
  }
}

module.exports = { MigrationError, runMigrations }
