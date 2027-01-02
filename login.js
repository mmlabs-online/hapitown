// Sign-in through any OpenID Connect provider: Google now, a company's own system later.
// Server only. Authorization code flow with PKCE; the ID token is checked here, signature included.
const crypto = require('node:crypto')
const http = require('node:http')
const https = require('node:https')
const HOUR = 3600000, WAIT = 10 * 60000, MOST = 500, SKEW = 60
const local = (host) => ['localhost', '127.0.0.1', '[::1]'].includes(host)
const random = () => crypto.randomBytes(32).toString('base64url')
const need = (ok, text) => {
  if (!ok) throw Error(text)
}
// Plain http is only for a provider running on this very machine.
function safe(text) {
  const url = new URL(text)
  need(url.protocol === 'https:' || (url.protocol === 'http:' && local(url.hostname)), 'Địa chỉ phải dùng https: ' + url.origin)
  return url
}
function call(address, form) {
  return new Promise((resolve, reject) => {
    const url = safe(address)
    const body = form && new URLSearchParams(form).toString()
    const req = (url.protocol === 'https:' ? https : http).request(
      url,
      {
        method: body ? 'POST' : 'GET',
        timeout: 10000,
        headers: { accept: 'application/json', ...(body && { 'content-type': 'application/x-www-form-urlencoded', 'content-length': Buffer.byteLength(body) }) },
      },
      (res) => {
        let text = ''
        res.setEncoding('utf8')
        res.on('data', (c) => {
          text += c
          if (text.length > 500000) req.destroy(Error('Trả lời quá dài.'))
        })
        res.on('error', reject)
        res.on('end', () => {
          if (res.statusCode !== 200) return reject(Error(url.host + ' trả lời ' + res.statusCode))
          try {
            resolve(JSON.parse(text))
          } catch (e) {
            reject(e)
          }
        })
      },
    )
    req.on('timeout', () => req.destroy(Error(url.host + ' không trả lời.')))
    req.on('error', reject)
    req.end(body)
  })
}
const part = (text) => JSON.parse(Buffer.from(text, 'base64url'))
function checkToken(token, keys, { issuer, clientId, nonce }, now = Date.now()) {
  need(typeof token === 'string', 'Thiếu mã xác nhận.')
  const [head, body, sign, extra] = token.split('.')
  need(head && body && sign && extra === undefined, 'Mã xác nhận sai dạng.')
  const { alg, kid } = part(head)
  // Only these two. "none" and shared-secret signatures are refused here.
  need(alg === 'RS256' || alg === 'ES256', 'Kiểu chữ ký không được nhận.')
  const jwk = keys.find((k) => (kid ? k.kid === kid : true) && k.kty === (alg === 'RS256' ? 'RSA' : 'EC') && (!k.use || k.use === 'sig'))
  need(jwk, 'unknown key')
  const key = crypto.createPublicKey({ key: jwk, format: 'jwk' })
  need(crypto.verify('sha256', Buffer.from(head + '.' + body), alg === 'ES256' ? { key, dsaEncoding: 'ieee-p1363' } : key, Buffer.from(sign, 'base64url')), 'Chữ ký không đúng.')
  const x = part(body), t = now / 1000
  need(x.iss === issuer, 'Sai nơi cấp.')
  need([].concat(x.aud).includes(clientId) && (x.azp === undefined || x.azp === clientId), 'Mã dành cho ứng dụng khác.')
  need(Array.isArray(x.aud) ? x.aud.length === 1 || x.azp === clientId : true, 'Mã dành cho ứng dụng khác.')
  need(x.exp > t - SKEW && !(x.iat > t + SKEW), 'Mã đã hết hạn.')
  need(x.nonce === nonce, 'Mã không thuộc lần đăng nhập này.')
  need(typeof x.sub === 'string' && x.sub, 'Thiếu mã người dùng.')
  return x
}
const lower = (list) => (list || []).map((x) => String(x).trim().toLowerCase())
// Who may come in. An empty list lets nobody in.
function invited(provider, claims) {
  const email = String(claims.email || '').toLowerCase()
  if (!email || claims.email_verified !== true) return false
  if (lower(provider.emails).includes(email)) return true
  // A private Google account may carry a company address, so Google vouches for the company in "hd".
  const domain = provider.issuer === 'https://accounts.google.com' ? String(claims.hd || '').toLowerCase() : email.split('@').pop()
  return !!domain && lower(provider.domains).includes(domain)
}
function readConfig(c) {
  need(c && Array.isArray(c.urls) && c.urls.length, 'Thiếu "urls".')
  for (const url of c.urls) need(safe(url).origin === url, '"urls" chỉ ghi phần đầu địa chỉ, ví dụ https://hapitown.example.com')
  need(Array.isArray(c.providers) && c.providers.length, 'Thiếu "providers".')
  for (const p of c.providers) {
    need(/^[a-z0-9-]{1,20}$/.test(p.id || ''), 'Mỗi nơi đăng nhập cần "id" bằng chữ thường.')
    need(p.name && p.issuer && p.clientId && p.clientSecret, 'Nơi đăng nhập ' + p.id + ' cần name, issuer, clientId, clientSecret.')
    safe(p.issuer)
  }
  return c
}
// read: gives the settings afresh, so a new invitation works without a restart.
module.exports = function login(read) {
  const first = readConfig(read())
  const waiting = new Map(), known = new Map()
  const baseFor = (c, host) => c.urls.find((u) => new URL(u).host === host) || c.urls[0]
  const list = () => first.providers.map(({ id, name }) => ({ id, name }))
  async function discover(p) {
    const old = known.get(p.issuer)
    if (old?.until > Date.now()) return old
    const about = await call(p.issuer.replace(/\/$/, '') + '/.well-known/openid-configuration')
    need(about.issuer === p.issuer, 'Nơi cấp không khớp cấu hình.')
    const found = { ...about, keys: (await call(about.jwks_uri)).keys, until: Date.now() + HOUR }
    known.set(p.issuer, found)
    return found
  }
  async function start(id, host) {
    const c = readConfig(read()), p = c.providers.find((x) => x.id === id)
    need(p, 'Không có nơi đăng nhập này.')
    const about = await discover(p), now = Date.now()
    for (const [k, x] of waiting) if (x.end <= now || waiting.size >= MOST) waiting.delete(k)
    const ticket = random(), state = random(), nonce = random(), verifier = random(), back = baseFor(c, host) + '/login/' + id + '/back'
    waiting.set(ticket, { id, state, nonce, verifier, back, end: now + WAIT })
    const url = safe(about.authorization_endpoint)
    for (const [k, v] of Object.entries({
      response_type: 'code', client_id: p.clientId, redirect_uri: back, scope: 'openid email', state, nonce,
      code_challenge: crypto.createHash('sha256').update(verifier).digest('base64url'), code_challenge_method: 'S256', prompt: 'select_account',
    })) url.searchParams.set(k, v)
    return { url: url.href, ticket }
  }
  // Gives the person, or a short word saying why not.
  async function finish(id, ticket, query) {
    const x = waiting.get(ticket)
    waiting.delete(ticket)
    if (!x || x.id !== id || x.end <= Date.now() || query.get('state') !== x.state) return { error: 'expired' }
    if (query.get('error')) return { error: query.get('error') === 'access_denied' ? 'cancelled' : 'failed' }
    const c = readConfig(read()), p = c.providers.find((v) => v.id === id)
    need(p, 'Không có nơi đăng nhập này.')
    let about = await discover(p)
    const reply = await call(about.token_endpoint, {
      grant_type: 'authorization_code', code: query.get('code') || '', redirect_uri: x.back,
      client_id: p.clientId, client_secret: p.clientSecret, code_verifier: x.verifier,
    })
    const wanted = { issuer: p.issuer, clientId: p.clientId, nonce: x.nonce }
    let claims
    try {
      claims = checkToken(reply.id_token, about.keys, wanted)
    } catch (e) {
      if (e.message !== 'unknown key') throw e
      // The provider changed its keys since they were read.
      known.delete(p.issuer)
      about = await discover(p)
      claims = checkToken(reply.id_token, about.keys, wanted)
    }
    if (!invited(p, claims)) return { error: 'uninvited' }
    const email = claims.email.toLowerCase()
    return { who: { issuer: p.issuer, sub: claims.sub, email, owner: lower(c.owners).includes(email) } }
  }
  return { start, finish, list, days: first.days || 7, baseFor: (host) => baseFor(first, host) }
}
Object.assign(module.exports, { checkToken, invited, readConfig })
