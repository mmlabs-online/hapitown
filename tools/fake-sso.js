// A pretend company sign-in for trying the login on this machine. No passwords: press a name to be that person.
//   node tools/fake-sso.js            http://localhost:3215
const http = require('node:http'), crypto = require('node:crypto')
const people = [
  ['chu@thu.test', 'Chủ phố'],
  ['an@thu.test', 'An'],
  ['binh@thu.test', 'Bình'],
  ['chi@thu.test', 'Chi'],
  ['khach@ngoai.test', 'Người ngoài công ty'],
]
module.exports = function fake(issuer, client = { id: 'hapitown', secret: 'chi-de-thu' }) {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 })
  const jwk = { ...publicKey.export({ format: 'jwk' }), kid: 'thu', use: 'sig', alg: 'RS256' }
  const codes = new Map(), b64 = (x) => Buffer.from(JSON.stringify(x)).toString('base64url')
  const sign = (claims, key = privateKey) => {
    const text = b64({ alg: 'RS256', kid: 'thu' }) + '.' + b64(claims)
    return text + '.' + crypto.sign('sha256', Buffer.from(text), key).toString('base64url')
  }
  // Only ever sends people back to this machine.
  const home = (text) => {
    const url = new URL(text)
    if (!['localhost', '127.0.0.1'].includes(url.hostname)) throw Error('Chỉ dùng trên máy này.')
    return url
  }
  const esc = (x) => String(x).replace(/[&<>"]/g, (c) => '&#' + c.charCodeAt(0) + ';')
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, issuer), q = url.searchParams
    const json = (x, status = 200) => (res.writeHead(status, { 'content-type': 'application/json' }), res.end(JSON.stringify(x)))
    try {
      if (url.pathname === '/.well-known/openid-configuration')
        return json({ issuer, authorization_endpoint: issuer + '/authorize', token_endpoint: issuer + '/token', jwks_uri: issuer + '/keys' })
      if (url.pathname === '/keys') return json({ keys: [jwk] })
      if (url.pathname === '/authorize') {
        const back = home(q.get('redirect_uri'))
        const email = q.get('as')
        if (email) {
          const code = crypto.randomUUID()
          codes.set(code, { email, nonce: q.get('nonce'), challenge: q.get('code_challenge'), back: q.get('redirect_uri') })
          back.search = new URLSearchParams({ code, state: q.get('state') })
          res.writeHead(302, { location: back.href })
          return res.end()
        }
        res.setHeader('content-type', 'text/html; charset=utf-8')
        return res.end(`<!doctype html><meta name=viewport content="width=device-width"><title>Đăng nhập thử</title>
<style>body{font:16px system-ui;max-width:380px;margin:12vh auto;padding:0 16px}a{display:block;padding:12px 14px;margin:8px 0;border:1px solid #bbb;border-radius:12px;color:inherit;text-decoration:none}a:hover{background:#eef6ff}small{color:#666}</style>
<h2>Đăng nhập thử</h2><p>Trang giả trên máy này, chọn một người để vào.</p>` +
          people.map(([mail, name]) => `<a href="${esc(url.pathname + url.search + '&as=' + encodeURIComponent(mail))}">${esc(name)}<br><small>${esc(mail)}</small></a>`).join(''))
      }
      if (url.pathname === '/token' && req.method === 'POST') {
        let body = ''
        req.on('data', (c) => (body += c))
        req.on('end', () => {
          const f = new URLSearchParams(body), x = codes.get(f.get('code'))
          codes.delete(f.get('code'))
          const proof = crypto.createHash('sha256').update(f.get('code_verifier') || '').digest('base64url')
          if (!x || proof !== x.challenge || x.back !== f.get('redirect_uri') || f.get('client_id') !== client.id || f.get('client_secret') !== client.secret)
            return json({ error: 'invalid_grant' }, 400)
          const now = Math.floor(Date.now() / 1000)
          json({ access_token: 'x', token_type: 'Bearer', id_token: sign({ iss: issuer, aud: client.id, sub: 'thu-' + x.email, email: x.email, email_verified: true, nonce: x.nonce, iat: now, exp: now + 600 }) })
        })
        return
      }
      json({}, 404)
    } catch (e) {
      json({ error: e.message }, 400)
    }
  })
  return { server, sign, jwk }
}
if (require.main === module) {
  const port = Number(process.env.PORT || 3215), issuer = 'http://localhost:' + port
  module.exports(issuer).server.listen(port, 'localhost', () => console.log('Đăng nhập thử ' + issuer))
}
