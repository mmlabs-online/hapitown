// A few pretend players for the trial town: they sign in through tools/fake-sso.js like anybody else,
// then stroll round the square and chat until stopped (Ctrl+C signs them out).
//   node tools/testers.js            3 players at http://127.0.0.1:3211
//   node tools/testers.js 5          up to 6
//   TOWN=http://127.0.0.1:3214 node tools/testers.js
const http = require('node:http')
const { plaza, keepInSquare, aroundPlinth } = require('../square')
const people = [
  ['mai', 'Mai chơi thử', 1, '#38b8bd'],
  ['nam', 'Nam chơi thử', 0, '#ff744f'],
  ['lan', 'Lan chơi thử', 1, '#ffbf35'],
  ['huy', 'Huy chơi thử', 0, '#9b84ed'],
  ['thu', 'Thu chơi thử', 1, '#ff744f'],
  ['long', 'Long chơi thử', 0, '#38b8bd'],
]
const lines = ['Chào cả phố!', 'Hôm nay sân đông vui ghê.', 'Ai ra đài phun nước chơi không?', 'Mình đi dạo một vòng đây.', 'Đợi mình với!', 'Trời đẹp quá.', 'Có ai ở gốc phượng không?', 'Hihi, chào bạn nhé!']
const pick = (list) => list[Math.floor(Math.random() * list.length)]
const wait = (ms) => new Promise((done) => setTimeout(done, ms))
const STEP = 200, SPEED = 230

function ask(url, jar, body) {
  return new Promise((done, fail) => {
    const headers = { cookie: Object.entries(jar).map((x) => x.join('=')).join('; ') }
    if (body) headers['content-type'] = 'application/json'
    const req = http.request(url, { method: body ? 'POST' : 'GET', headers, timeout: 5000 }, (res) => {
      let text = ''
      res.setEncoding('utf8')
      res.on('data', (c) => (text += c)).on('end', () => {
        for (const c of res.headers['set-cookie'] || []) {
          const [, k, v] = /^([^=]+)=([^;]*)/.exec(c)
          if (/Max-Age=0/.test(c)) delete jar[k]
          else jar[k] = v
        }
        done({ to: res.headers.location, text })
      })
    })
    req.on('timeout', () => req.destroy(Error('Máy chủ không trả lời.')))
    req.on('error', fail)
    req.end(body && JSON.stringify(body))
  })
}

module.exports = function tester(town, [id, name, hair, color]) {
  const jar = {}
  let pos, stopped = false, sync
  const api = async (a, data) => {
    const v = JSON.parse((await ask(town + '/api', jar, { a, sync, pack: 1, ...data })).text)
    if (v.sync) sync = v.sync
    return v
  }
  async function enter() {
    const away = await ask(town + '/login/thu', jar)
    if (!away.to || !['localhost', '127.0.0.1'].includes(new URL(away.to, town).hostname)) throw Error('Phố này không dùng trang đăng nhập thử.')
    const back = await ask(away.to + '&as=' + id + '%40thu.test', {})
    await ask(back.to, jar)
    let v = await api('poll')
    if (v.error === 'join') v = await api('join', { name, hair, color, birth: '1998-05-1' + people.findIndex((p) => p[0] === id) })
    if (v.error) throw Error(name + ': ' + v.error)
    // Newcomers need a bed before they may chat.
    if (v.level === 'shelter') {
      const l = v.lots.find((x) => x.kind === 'public'), room = l.rates.findIndex((n) => n > 0)
      v = await api('rent', { id: l.id, version: l.version, room, days: 30 })
    }
    if (v.error) throw Error(name + ': ' + v.error)
    pos = keepInSquare(250 + Math.random() * 1100, 350 + Math.random() * 400)
    v = await api('move', { area: 9, ...pos })
    if (v.error) throw Error(name + ': ' + v.error)
    return v
  }
  async function stroll() {
    const to = keepInSquare(plaza.left + 80 + Math.random() * (plaza.width - 220), 320 + Math.random() * 480)
    while (!stopped) {
      const far = Math.hypot(to.x - pos.x, to.y - pos.y), step = SPEED * STEP / 1000
      if (far < 4) return
      const k = Math.min(1, step / far)
      pos = aroundPlinth(keepInSquare(pos.x + (to.x - pos.x) * k, pos.y + (to.y - pos.y) * k), to, step)
      await api('move', { area: 9, ...pos })
      await wait(STEP)
    }
  }
  async function play() {
    while (!stopped) {
      await stroll()
      if (!stopped && Math.random() < 0.2) {
        const v = await api('chat', { msg: pick(lines) })
        if (v.error) console.log(name + ' chưa chat được: ' + v.error)
      }
      // Standing still, but still online.
      for (let n = 2 + Math.floor(Math.random() * 5); n > 0 && !stopped; n--) {
        await wait(1000)
        await api('poll')
      }
    }
  }
  return { name, enter, play, stop: () => (stopped = true), leave: () => api('logout'), where: () => pos }
}

if (require.main === module) {
  const town = process.env.TOWN || 'http://127.0.0.1:3211'
  if (!['localhost', '127.0.0.1'].includes(new URL(town).hostname)) throw Error('Chỉ dùng trên máy này.')
  const count = Math.max(1, Math.min(people.length, Number(process.argv[2]) || 3))
  const all = people.slice(0, count).map((p) => module.exports(town, p))
  let stopping = false
  const stop = () => {
    stopping = true
    all.forEach((p) => p.stop())
  }
  process.on('SIGINT', stop).on('SIGTERM', stop)
  const main = async () => {
    const playing = []
    try {
      // One after another: two people cannot take the same room at the same moment.
      for (const p of all) {
        if (stopping) break
        await p.enter()
        console.log(p.name + ' đã vào sân.')
        playing.push(p.play())
      }
      await Promise.all(playing)
    } catch (e) {
      console.error(e.message)
      process.exitCode = 1
    }
    stop()
    await Promise.allSettled(playing)
    await Promise.allSettled(all.map((p) => p.leave()))
    console.log('Đã ra về.')
  }
  main()
}
