// Run before the server starts: node db/migrate.js
// Exit codes: 0 ok or no-op, 1 runtime failure, 2 configuration error. Never prints DATABASE_URL.
// Env: DATABASE_URL (required).
const path = require('node:path'),
  { MigrationError, runMigrations } = require('./migrator')

function crash() {
  console.error('migrate failed: unexpected error')
  process.exit(1)
}
process.on('unhandledRejection', crash)
process.on('uncaughtException', crash)

const connectionString = process.env.DATABASE_URL
if (!connectionString) {
  console.error('DATABASE_URL is not set')
  process.exitCode = 2
} else {
  const dir = path.join(__dirname, 'migrations')
  runMigrations({ connectionString, dir, log: (line) => console.log(line) }).catch((err) => {
    if (!(err instanceof MigrationError)) crash()
    console.error(`migrate failed: ${err.message}${err.code ? ` [${err.code}]` : ''}`)
    process.exitCode = err.exitCode
  })
}
