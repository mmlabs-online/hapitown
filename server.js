const http = require('http'),
  fs = require('fs'),
  path = require('path'),
  crypto = require('crypto'),
  zlib = require('zlib'),
  { songs, packItems } = require('./rules')
const packed = (v, key) => (v?.[key] ? { ...v, [key]: packItems(v[key]) } : v)
// login is made by login.js. Without it a browser is known by the code it keeps, as before.
function createTownServer(file, key, login) {
  const api = require('./live')(
    fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : null,
    (state) => {
      fs.writeFileSync(file + '.tmp', JSON.stringify({ ...state, users: state.users.map((u) => packed(u, 'items')) }), { mode: 0o600 })
      fs.renameSync(file + '.tmp', file)
    },
    key,
  )
  const timer = setInterval(api.settle, 1000)
  timer.unref()
  const accounts = login && require('./accounts')(api.book, api.persist, login.days)
  const cookie = (req, name) => (req.headers.cookie || '').split(/; */).find((x) => x.startsWith(name + '='))?.slice(name.length + 1)
  // Browsers share cookies between ports of one machine, so the port is part of the name.
  const jar = (req) => {
    const url = new URL(login.baseFor(req.headers.host))
    const safe = url.protocol === 'https:' ? '; Secure' : '', name = 'hapitown' + (url.port && '_' + url.port)
    return {
      session: name,
      ticket: name + '_go',
      put: (name, value, seconds, at = '/') => `${name}=${value}; Path=${at}; Max-Age=${seconds}; HttpOnly; SameSite=Lax${safe}`,
    }
  }
  async function signIn(req, res) {
    const url = new URL(req.url, 'http://town'), [, id, back] = /^\/login\/([a-z0-9-]+)(\/back)?$/.exec(url.pathname) || []
    const { session, ticket, put } = jar(req)
    const go = (to, cookies) => {
      res.writeHead(302, { Location: to, 'Referrer-Policy': 'no-referrer', ...(cookies && { 'Set-Cookie': cookies }) })
      res.end()
    }
    try {
      if (!id) return go('/')
      if (!back) {
        const x = await login.start(id, req.headers.host)
        return go(x.url, [put(ticket, x.ticket, 600, '/login')])
      }
      const done = await login.finish(id, cookie(req, ticket), url.searchParams)
      const clear = put(ticket, '', 0, '/login')
      if (done.error) return go('/?login=' + done.error, [clear])
      const secret = accounts.enter(done.who, req.headers['user-agent'])
      go('/', [clear, put(session, secret, Math.floor(accounts.life / 1000))])
    } catch (e) {
      console.error('Đăng nhập lỗi:', e.message)
      go('/?login=failed')
    }
  }
  // The request to the town, for whoever the cookie says.
  function signedIn(req, res, ask) {
    const { session, put } = jar(req), from = req.headers.origin
    if (from && from !== 'null' && new URL(from).host !== req.headers.host) throw Error('Yêu cầu từ trang khác.')
    const account = accounts.find(cookie(req, session))
    if (!account) throw Object.assign(Error('login'), { town: api.title(), providers: login.list() })
    if (ask.a === 'logout') {
      account.leave()
      res.setHeader('Set-Cookie', put(session, '', 0))
      throw Object.assign(Error('login'), { town: api.title(), providers: login.list() })
    }
    let said
    if (ask.a === 'logoutOthers') {
      account.leaveOthers()
      said = 'Đã thoát các máy khác.'
      ask = { a: 'poll' }
    }
    try {
      const reply = api(ask, account)
      if (reply.delta) return reply
      return { ...reply, feedback: said || reply.feedback, me: { ...reply.me, token: undefined, lastToken: undefined }, account: { email: account.email, devices: account.devices() } }
    } catch (e) {
      throw Object.assign(e, { email: account.email })
    }
  }
  const server = http.createServer((req, res) => {
    res.setHeader('Cache-Control', 'no-store')
    if (req.url === '/index.html' || /^\/\?login=\w+$/.test(req.url)) req.url = '/'
    if (login && req.method === 'GET' && req.url.startsWith('/login/')) return signIn(req, res)
    if (/^\/assets\/retro\/(commons|festival|people|items|antique|wonder|wonder-back|suits|suit-icons|suit-rides|rides-iso|emoji|emote-icons|emote-fx|zen|khupho|extras|details|wardrobe|bodies|swimwear|eyes|marks|legwear|hair|shelf|landmarks|skins|pets|drinks|neighbors|faces|xmas|festivals|rides|pranks|prank-fx|yard-iso|yard-props|npc-counters|drops-iso|drops-more|centers-iso|map-back|map-iso|map-iso-ground|map-iso-spring|map-iso-ground-spring|map-iso-autumn|map-iso-ground-autumn|map-iso-winter|map-iso-ground-winter|room-\d\d?|dig-back-tall|dig-tiles|dig-tiles-small|tree-back|tree-front|tree-trunk|tree-bits|bin-back|bin-cans|bin-junk|decor-(a|b|c|out|rugs|wall-items|walls|floors|cabinets)|awards-(back|diploma|icons)|flowers|camp-flowers|ring-back|ring-bits|ring-hoop|memo-back|memo-tiles|memo-gifts|trivia-back|trivia-soc|medals|garden|garden-plants|watering-can|hud(-slot|-slot-on|-panel|-photo|-bar|-go|-no|-off|-window)?)\.png$/.test(req.url)) {
      const path = __dirname + req.url
      if (!fs.existsSync(path)) {
        res.statusCode = 404
        return res.end()
      }
      res.setHeader('Content-Type', 'image/png')
      return res.end(fs.readFileSync(path))
    }
    // Songs are the only big files. A browser asks for a part of one when it joins in the middle.
    const music = /^\/assets\/music\/([a-z0-9-]+)\.m4a$/.exec(req.url)
    if (music && songs.some((x) => x.file === music[1])) {
      const path = __dirname + req.url
      if (!fs.existsSync(path)) {
        res.statusCode = 404
        return res.end()
      }
      const { size } = fs.statSync(path)
      const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '')
      let from = 0, to = size - 1
      if (range && (range[1] || range[2])) {
        from = range[1] ? +range[1] : Math.max(0, size - range[2])
        if (range[1] && range[2]) to = Math.min(to, +range[2])
        if (from > to) {
          res.writeHead(416, { 'Content-Range': 'bytes */' + size })
          return res.end()
        }
        res.statusCode = 206
        res.setHeader('Content-Range', `bytes ${from}-${to}/${size}`)
      }
      res.setHeader('Content-Type', 'audio/mp4')
      res.setHeader('Accept-Ranges', 'bytes')
      res.setHeader('Content-Length', to - from + 1)
      res.setHeader('Cache-Control', 'public, max-age=86400')
      return fs.createReadStream(path, { start: from, end: to }).pipe(res)
    }
    if (req.url === '/tem.svg') {
      res.setHeader('Content-Type', 'image/svg+xml')
      return res.end(fs.readFileSync(__dirname + '/tem.svg'))
    }
    if (
      [
        '/homes.png',
        '/shops.png',
        '/culture.png',
        '/rooms.png',
        '/khupho.png',
        '/closeups.png',
        '/people.png',
        '/items.png',
      ].includes(req.url)
    ) {
      res.setHeader('Content-Type', 'image/png')
      return fs.createReadStream(__dirname + req.url).pipe(res)
    }
    if (
      req.url === '/' ||
      req.url === '/town.js' ||
      [
        '/achievements.js',
        '/live.js',
        '/neighbors.js',
        '/music.js',
        '/assets/retro/pack.js',
        '/rules.js',
        '/ui.js',
        '/game.js',
        '/housing.js',
        '/floating-chat.js',
        '/district.js',
        '/market.js',
        '/bag.js',
        '/scene.js',
        '/square.js',
        '/explore.js',
        '/yard.js',
        '/places.js',
        '/fair.js',
        '/decor.js',
        '/decor-ui.js',
        '/ranking.js',
        '/ranking-ui.js',
        '/yard-iso-data.js',
        '/center-iso-data.js',
        '/center-iso.js',
        '/blows.js',
        '/props.js',
        '/theme.js',
        '/sky.js',
        '/seasons.js',
        '/trips.js',
        '/trip-ui.js',
        '/trip-ui2.js',
        '/events.js',
        '/center.js',
        '/center-ui.js',
        '/build.js',
        '/build-ui.js',
        '/wonder.js',
        '/wonder-ui.js',
        '/landmark.js',
        '/landmark-ui.js',
        '/guide.js',
        '/antique.js',
        '/event-ui.js',
        '/party.js',
        '/meeting.js',
        '/warden.js',
        '/friends.js',
        '/diary.js',
        '/play.js',
        '/slay.js',
        '/gear-art.js',
        '/channels.js',
        '/townmap.js',
        '/map-iso-data.js',
        '/map-iso.js',
        '/landmark-life.js',
        '/commons.js',
        '/commons-ui.js',
        '/controls.js',
        '/turned.js',
        '/art.js',
        '/neighborhood.js',
      ].includes(req.url)
    ) {
      res.setHeader('Content-Type', req.url === '/' ? 'text/html; charset=utf-8' : 'application/javascript')
      return res.end(fs.readFileSync(__dirname + (req.url === '/' ? '/index.html' : req.url)))
    }
    if (req.url === '/live.css' || req.url === '/wood.css') {
      res.setHeader('Content-Type', 'text/css')
      return res.end(fs.readFileSync(__dirname + req.url))
    }
    if (
      req.method !== 'POST' ||
      req.url !== '/api' ||
      req.headers['content-type']?.split(';')[0] !== 'application/json'
    ) {
      res.writeHead(404)
      return res.end()
    }
    res.setHeader('Content-Type', 'application/json')
    req.setEncoding('utf8')
    let data = ''
    req.on('data', (c) => {
      data += c
      if (data.length > 16384) req.destroy()
    })
    req.on('end', () => {
      try {
        const ask = JSON.parse(data), reply = login ? signedIn(req, res, ask) : api(ask)
        const answer = Buffer.from(JSON.stringify(ask.pack && reply.me ? { ...reply, me: packed(reply.me, 'items') } : reply))
        // A whole town shrinks to a tenth. Small answers are not worth the work.
        if (answer.length < 2000 || !/\bgzip\b/.test(req.headers['accept-encoding'] || '')) return res.end(answer)
        res.setHeader('Content-Encoding', 'gzip')
        res.end(zlib.gzipSync(answer, { level: 1 }))
      } catch (e) {
        res.end(JSON.stringify({ error: e.message, town: e.town, today: e.today, notice: e.notice, ban: e.ban, old: e.old, providers: e.providers, email: e.email }))
      }
    })
  })
  server.on('close', () => clearInterval(timer))
  return server
}
module.exports = createTownServer
if (require.main === module) {
  const file = process.env.TOWN_FILE || __dirname + '/.town.live.json'
  const beside = (name) => path.join(path.dirname(file), name)
  // The spare key of the town's owner. Made once, kept next to the town and never shown in the log.
  const keyFile = beside('.town.key.json')
  if (!process.env.GM_KEY && !fs.existsSync(keyFile))
    fs.writeFileSync(keyFile, JSON.stringify({ key: crypto.randomBytes(15).toString('base64url') }) + '\n', { mode: 0o600 })
  const key = process.env.GM_KEY || JSON.parse(fs.readFileSync(keyFile)).key
  // Signing in is on as soon as this file is there.
  const loginFile = process.env.TOWN_LOGIN || beside('.town.login.json')
  const login = fs.existsSync(loginFile) ? require('./login')(() => JSON.parse(fs.readFileSync(loginFile))) : undefined
  const server = createTownServer(file, key, login)
  server.on('error', (e) => {
    console.error('Không mở được máy chủ:', e.message)
    process.exitCode = 1
  })
  server.listen(Number(process.env.PORT || 3210), process.env.HOST || '127.0.0.1', function () {
    console.log('Hapitown http://' + this.address().address + ':' + this.address().port)
    console.log(login ? 'Đăng nhập bằng ' + login.list().map((x) => x.name).join(', ') : 'Chưa bật đăng nhập')
    if (!process.env.GM_KEY) console.log('Mã chủ phố nằm trong', keyFile)
  })
}
