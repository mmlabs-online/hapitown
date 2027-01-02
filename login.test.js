// The whole way in, over real local ports: town -> pretend provider -> town.
const assert = require('node:assert/strict')
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http')
const createTown = require('./server'), createLogin = require('./login'), fake = require('./tools/fake-sso')
const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'town-')), '.town.json')
const listen = (server) => new Promise((done) => server.listen(0, 'localhost', () => done(server.address().port)))
const ask = (url, { body, jar = {}, headers = {} } = {}) =>
  new Promise((done, fail) => {
    const req = http.request(url, { method: body ? 'POST' : 'GET', headers: { 'content-type': 'application/json', cookie: Object.entries(jar).map((x) => x.join('=')).join('; '), ...headers } }, (res) => {
      let text = ''
      res.on('data', (c) => (text += c)).on('end', () => {
        for (const c of res.headers['set-cookie'] || []) {
          const [, k, v] = /^([^=]+)=([^;]*)/.exec(c)
          if (/Max-Age=0/.test(c)) delete jar[k]
          else jar[k] = v
        }
        done({ status: res.statusCode, to: res.headers.location, set: res.headers['set-cookie'] || [], text })
      })
    })
    req.on('error', fail)
    req.end(body && JSON.stringify(body))
  })
async function main() {
  const before = createTown(file, 'spare')
  const port0 = await listen(before)
  const post = async (port, body, jar, headers) => JSON.parse((await ask('http://localhost:' + port + '/api', { body, jar, headers })).text)
  const old = (await post(port0, { a: 'join', name: 'Cũ', birth: '1990-01-01' })).me
  const other = (await post(port0, { a: 'join', name: 'Kia', birth: '1990-01-01' })).me
  before.close()

  const holder = http.createServer(), ssoPort = await listen(holder)
  const issuer = 'http://localhost:' + ssoPort, sso = fake(issuer)
  holder.on('request', (...x) => sso.server.emit('request', ...x))
  const cfg = { urls: ['http://localhost:1'], owners: ['Chu@thu.test'], days: 7, providers: [{ id: 'thu', name: 'Thử', issuer, clientId: 'hapitown', clientSecret: 'chi-de-thu', domains: ['thu.test'], emails: [] }] }
  let town = createTown(file, 'spare', createLogin(() => cfg))
  const port = await listen(town), base = 'http://localhost:' + port
  cfg.urls[0] = base
  const enter = async (email, jar, change = (x) => x) => {
    const away = await ask(base + '/login/thu', { jar })
    assert.equal(away.status, 302)
    const back = await ask(away.to + '&as=' + encodeURIComponent(email))
    return ask(change(back.to), { jar })
  }
  const api = (body, jar, headers) => post(port, body, jar, headers)

  // Nobody gets in without signing in, not even with a browser code from before.
  let v = await api({ a: 'poll', token: old.token })
  assert.equal(v.error, 'login')
  assert.deepEqual(v.providers, [{ id: 'thu', name: 'Thử' }])
  assert.equal((await api({ a: 'join', name: 'Lén', birth: '1990-01-01' })).error, 'login')

  const an = {}
  const done = await enter('an@thu.test', an)
  assert.equal(done.to, '/')
  assert(done.set.some((c) => /HttpOnly; SameSite=Lax/.test(c)))
  v = await api({ a: 'poll', token: old.token }, an)
  assert.equal(v.error, 'join')
  assert.deepEqual(v.old, { name: 'Cũ' })
  assert.equal(v.email, 'an@thu.test')
  v = await api({ a: 'claim', token: old.token }, an)
  assert.equal(v.me.id, old.id)
  assert.equal(v.me.token, undefined)
  assert.equal(v.account.devices.length, 1)
  assert(!JSON.stringify(v.roster).includes('@'))
  assert(!v.gm)
  // The character is taken now.
  const binh = {}
  await enter('binh@thu.test', binh)
  v = await api({ a: 'poll', token: old.token }, binh)
  assert.equal(v.old, undefined)
  assert.match((await api({ a: 'claim', token: old.token }, binh)).error, /không nối được/)
  v = await api({ a: 'join', name: 'Bình', birth: '1990-01-01' }, binh)
  assert.equal(v.me.name, 'Bình')
  const binhId = v.me.id
  // Somebody with a character cannot swallow a second one, or make one.
  assert.equal((await api({ a: 'claim', token: other.token }, binh)).error !== undefined, true)
  assert((await api({ a: 'join', name: 'Bình 2', birth: '1990-01-01' }, binh)).error)

  // A second device plays the same character, and can be signed out from the first.
  const phone = {}
  await enter('an@thu.test', phone)
  assert.equal((await api({ a: 'poll' }, phone)).me.id, old.id)
  assert.equal((await api({ a: 'logoutOthers' }, an)).account.devices.length, 1)
  assert.equal((await api({ a: 'poll' }, phone)).error, 'login')
  assert.equal((await api({ a: 'poll' }, an)).me.id, old.id)

  // The owner is known by the address in the settings.
  const chu = {}
  await enter('chu@thu.test', chu)
  v = await api({ a: 'join', name: 'Chủ', birth: '1990-01-01' }, chu)
  assert(v.gm && v.gmOwner)
  // A code from the owner moves a character to another account.
  v = await api({ a: 'gmJudge', act: 'recover', id: other.id }, chu)
  const code = v.roster.find((x) => x.id === other.id).management.recovery.code
  v = await api({ a: 'recover', code }, binh)
  assert.equal(v.me.id, other.id)
  assert.equal((await api({ a: 'poll' }, binh)).me.id, other.id)
  assert.notEqual(binhId, other.id)

  // Strangers, forged answers and other pages stay out.
  const out = {}
  assert.equal((await enter('khach@ngoai.test', out)).to, '/?login=uninvited')
  assert.equal((await api({ a: 'poll' }, out)).error, 'login')
  assert.equal((await enter('an@thu.test', {}, (u) => u.replace(/state=[^&]+/, 'state=x'))).to, '/?login=expired')
  assert.equal((await enter('an@thu.test', {}, (u) => u.replace(/code=[^&]+/, 'code=x'))).to, '/?login=failed')
  const mine = await ask(base + '/login/thu', { jar: {} })
  const theirs = await ask(mine.to + '&as=an%40thu.test')
  assert.equal((await ask(theirs.to, { jar: {} })).to, '/?login=expired', 'an answer only works in the browser that asked')
  assert.match((await api({ a: 'poll' }, an, { origin: 'https://evil.example' })).error, /trang khác/)
  assert.equal((await api({ a: 'poll' }, an, { origin: base })).me.id, old.id)
  for (const name of ['login.js', 'accounts.js', '.town.login.json', '.town.key.json']) assert.equal((await ask(base + '/' + name)).status, 404)
  assert.equal((await ask(base + '/?login=failed')).status, 200)

  // Sessions outlive a restart and end by themselves; the file holds no usable session.
  await api({ a: 'claim' }, an)
  town.close()
  const state = JSON.parse(fs.readFileSync(file))
  for (const s of Object.values(an)) assert(!fs.readFileSync(file, 'utf8').includes(s))
  town = createTown(file, 'spare', createLogin(() => cfg))
  await new Promise((r) => town.listen(port, 'localhost', r))
  assert.equal((await api({ a: 'poll' }, an)).me.id, old.id)
  const book = require('./accounts')(state.accounts, () => {})
  assert.equal(book.find(Object.values(an)[0], Date.now() + 8 * 86400000), null)
  assert.equal((await api({ a: 'logout' }, an)).error, 'login')
  assert.equal((await api({ a: 'poll' }, an)).error, 'login')

  // Same address from another provider is the same person; a reused address at the same one is not.
  const list = {}, people = require('./accounts')(list, () => {})
  people.enter({ issuer: 'g', sub: '1', email: 'a@x' }, '')
  people.enter({ issuer: 'noi-bo', sub: '9', email: 'a@x' }, '')
  assert.equal(list.list.length, 1)
  people.enter({ issuer: 'g', sub: '2', email: 'a@x' }, '')
  assert.equal(list.list.length, 2)

  const { checkToken, invited, readConfig } = createLogin
  const now = Math.floor(Date.now() / 1000), want = { issuer, clientId: 'hapitown', nonce: 'n' }
  const good = { iss: issuer, aud: 'hapitown', sub: '1', nonce: 'n', iat: now, exp: now + 60 }
  assert.equal(checkToken(sso.sign(good), [sso.jwk], want).sub, '1')
  for (const bad of [{ iss: 'x' }, { aud: 'x' }, { aud: ['hapitown', 'x'] }, { nonce: 'x' }, { exp: now - 999 }, { iat: now + 999 }, { sub: '' }])
    assert.throws(() => checkToken(sso.sign({ ...good, ...bad }), [sso.jwk], want), JSON.stringify(bad))
  const stranger = require('crypto').generateKeyPairSync('rsa', { modulusLength: 2048 }).privateKey
  assert.throws(() => checkToken(sso.sign(good, stranger), [sso.jwk], want), /Chữ ký/)
  const none = Buffer.from('{"alg":"none"}').toString('base64url') + '.' + Buffer.from(JSON.stringify(good)).toString('base64url') + '.x'
  assert.throws(() => checkToken(none, [sso.jwk], want), /Kiểu chữ ký/)
  const google = { issuer: 'https://accounts.google.com', domains: ['x.vn'], emails: ['ban@gmail.com'] }
  assert(invited(google, { email: 'a@x.vn', email_verified: true, hd: 'x.vn' }))
  assert(!invited(google, { email: 'a@x.vn', email_verified: true }), 'a private account with a company address')
  assert(invited(google, { email: 'Ban@gmail.com', email_verified: true }))
  assert(!invited(google, { email: 'ban@gmail.com', email_verified: false }))
  assert(!invited({ issuer: 'https://a.b' }, { email: 'a@x.vn', email_verified: true }))
  assert.throws(() => readConfig({ ...cfg, urls: ['http://192.168.1.5:3210'] }), /https/)
  town.close()
  holder.close()
  console.log('Sign-in, linking, devices, sessions and forged answers OK')
  process.exit(0)
}
main().catch((e) => {
  console.error(e)
  process.exit(1)
})
