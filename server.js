const http = require('http'),
  fs = require('fs'),
  zlib = require('zlib'),
  { songs, packItems } = require('./rules')
const packed = (v, key) => (v?.[key] ? { ...v, [key]: packItems(v[key]) } : v)
const serialize = (state) => JSON.stringify({ ...state, users: state.users.map((u) => packed(u, 'items')) })
const PAUSED = 'Khu phố tạm dừng để lưu dữ liệu. Vui lòng thử lại sau ít giây.'
const fileStore = (file) => ({
  state: fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : null,
  save(state) {
    fs.writeFileSync(file + '.tmp', serialize(state), { mode: 0o600 })
    fs.renameSync(file + '.tmp', file)
  },
  blocked: () => false,
})
// The target is the path of a town file, or a store that is already open (db/town-store.js).
function createTownServer(target, key) {
  const store = typeof target === 'string' ? fileStore(target) : target
  const api = require('./live')(store.state, store.save, key)
  // Settling pays and draws, so it waits too while the town cannot be saved.
  const timer = setInterval(() => store.blocked() || api.settle(), 1000)
  timer.unref()
  const server = http.createServer((req, res) => {
    res.setHeader('Cache-Control', 'no-store')
    if (req.url === '/index.html') req.url = '/'
    if (/^\/assets\/retro\/(people|items|antique|wonder|wonder-back|suits|suit-icons|suit-rides|emoji|emote-icons|emote-fx|zen|sanpho|khupho|extras|details|wardrobe|bodies|swimwear|eyes|marks|legwear|hair|shelf|landmarks|skins|pets|drinks|neighbors|faces|xmas|trees|festivals|rides|pranks|prank-fx|brawl|brawl-dizzy|grounds|ground-bits|centers|booth-lottery|booth-music|fair|map-back|map-places|room-\d\d?|dig-back-tall|dig-tiles|dig-tiles-small|tree-back|tree-front|tree-trunk|tree-bits|bin-back|bin-cans|bin-junk|decor-(a|b|c|out|rugs|wall-items|walls|floors|cabinets)|awards-(stand|back|diploma|icons)|flowers|camp-flowers|board-news|ring-back|ring-bits|ring-hoop|memo-back|memo-tiles|memo-gifts|trivia-back|trivia-soc|thunder-god|thunder-bolt|thunder-smoke|hex|medals|garden|garden-plants|watering-can|hud(-slot|-slot-on|-panel|-photo|-bar|-go|-no|-off|-window)?)\.png$/.test(req.url)) {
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
        '/sanpho.png',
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
        '/props.js',
        '/theme.js',
        '/sky.js',
        '/seasons.js',
        '/events.js',
        '/center.js',
        '/center-ui.js',
        '/wonder.js',
        '/wonder-ui.js',
        '/guide.js',
        '/antique.js',
        '/event-ui.js',
        '/party.js',
        '/meeting.js',
        '/warden.js',
        '/friends.js',
        '/diary.js',
        '/play.js',
        '/gear-art.js',
        '/channels.js',
        '/townmap.js',
        '/controls.js',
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
        if (store.blocked()) return res.end(JSON.stringify({ error: PAUSED }))
        const ask = JSON.parse(data), reply = api(ask)
        const answer = Buffer.from(JSON.stringify(ask.pack && reply.me ? { ...reply, me: packed(reply.me, 'items') } : reply))
        // A whole town shrinks to a tenth. Small answers are not worth the work.
        if (answer.length < 2000 || !/\bgzip\b/.test(req.headers['accept-encoding'] || '')) return res.end(answer)
        res.setHeader('Content-Encoding', 'gzip')
        res.end(zlib.gzipSync(answer, { level: 1 }))
      } catch (e) {
        res.end(JSON.stringify({ error: e.message, town: e.town, today: e.today, notice: e.notice, ban: e.ban }))
      }
    })
  })
  server.on('close', () => clearInterval(timer))
  return server
}
module.exports = createTownServer
async function main() {
  const url = process.env.DATABASE_URL
  if (!url && process.env.NODE_ENV === 'production') throw new Error('Thiếu DATABASE_URL: bản chạy thật không lưu vào tệp.')
  const key = process.env.GM_KEY || 'GM9999'
  const target = url
    ? await require('./db/town-store')({
        url,
        serialize,
        onFatal() {
          console.error('Một máy chủ khác đã nhận khu phố. Dừng.')
          process.exit(1)
        },
      })
    : process.env.TOWN_FILE || __dirname + '/.town.live.json'
  const server = createTownServer(target, key)
  server.on('error', (e) => {
    console.error('Không mở được máy chủ:', e.message)
    process.exitCode = 1
    // An open store would keep the process, and the lock, alive.
    target.close?.()
  })
  server.listen(Number(process.env.PORT || 3210), process.env.HOST || '127.0.0.1', function () {
    console.log('Hapitown http://' + this.address().address + ':' + this.address().port)
    if (!process.env.GM_KEY) {
      console.log('Mã GM mặc định:', key)
      // The default is public knowledge, so warn when other machines can reach the server.
      if (!['127.0.0.1', '::1'].includes(this.address().address))
        console.log('Máy khác vào được khu phố này. Hãy đặt GM_KEY riêng.')
    }
  })
}
if (require.main === module)
  main().catch((e) => {
    console.error(e.message)
    process.exit(1)
  })
