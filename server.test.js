// Exercise the HTTP handlers without depending on an available TCP port.
const assert = require('node:assert/strict')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { Readable, Writable } = require('stream')
const create = require('./server')
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'town-'))
const file = path.join(dir, 'world.json')
let server
function request(url, data, extra = {}) {
  return new Promise((resolve, reject) => {
    const req = Readable.from(data ? [Buffer.from(JSON.stringify(data))] : [])
    Object.assign(req, {
      method: data ? 'POST' : 'GET',
      url,
      headers: { 'content-type': 'application/json', ...extra },
    })
    const chunks = []
    const res = new Writable({
      write(c, e, cb) {
        chunks.push(c)
        cb()
      },
    })
    res.status = 200
    res.setHeader = () => {}
    res.writeHead = (n) => (res.status = n)
    res.on('error', reject)
    res.on('finish', () => resolve({ status: res.status, raw: Buffer.concat(chunks), text: Buffer.concat(chunks).toString() }))
    server.emit('request', req, res)
  })
}
const action = async (body) => JSON.parse((await request('/api', body)).text)
async function test() {
  try {
    server = create(file, 'special')
    const html = (await request('/')).text
    // Browsers that can unpack get the town packed.
    const joined = await request('/api', { a: 'join', name: 'Nén', birth: '1990-01-01' }, { 'accept-encoding': 'gzip, br' })
    assert.deepEqual([...joined.raw.subarray(0, 2)], [0x1f, 0x8b])
    const unpacked = JSON.parse(require('zlib').gunzipSync(joined.raw))
    assert.equal(unpacked.me.name, 'Nén')
    const plain = (await request('/api', { a: 'poll', token: unpacked.me.token })).text
    assert.equal(JSON.parse(plain).me.name, 'Nén')
    for (const [, src] of html.matchAll(/<script src=([^>]+)><\/script>/g)) {
      const page = await request('/' + src)
      assert.equal(page.status, 200, src)
      assert(page.text.length > 100)
    }
    assert.equal((await request('/.town.live.json')).status, 404)
    assert.equal((await request('/live.css')).status, 200)
    assert.equal((await request('/wood.css')).status, 200)
    assert.equal((await request('/assets/retro/hud-window.png')).status, 200)
    for (const name of [
      'khupho',
      'people',
      'items',
      'extras',
      'details',
      'wardrobe',
      'xmas',
      'festivals',
      'rides',
      'pranks',
      'prank-fx',
      'medals',
      'centers-iso',
      'wonder',
      'antique',
      'wonder-back',
      'map-back',
      'map-iso',
      'map-iso-ground',
      'map-iso-spring',
      'map-iso-ground-spring',
      'map-iso-autumn',
      'map-iso-ground-autumn',
      'map-iso-winter',
      'map-iso-ground-winter',
      'room-0',
      'room-26',
      'room-27',
      'room-28',
      'room-29',
      'yard-iso',
      'yard-props',
      'commons',
      'festival',
      'dig-tiles',
      'dig-back-tall',
      'dig-tiles-small',
      'tree-back',
      'tree-front',
      'tree-trunk',
      'tree-bits',
      'bin-back',
      'bin-cans',
      'bin-junk',
      'decor-a',
      'decor-b',
      'decor-c',
      'decor-out',
      'decor-rugs',
      'decor-wall-items',
      'decor-walls',
      'decor-floors',
      'decor-cabinets',
      'awards-back',
      'awards-diploma',
      'awards-icons',
      'flowers',
      'npc-counters', 'drops-iso', 'drops-more',
      'suits', 'suit-icons', 'suit-rides', 'rides-iso', 'emoji', 'emote-icons', 'emote-fx', 'zen',
      'camp-flowers',
      'ring-back',
      'ring-bits',
      'ring-hoop',
      'memo-back',
      'memo-tiles',
      'memo-gifts',
      'trivia-back',
      'trivia-soc',
      'garden',
      'garden-plants',
      'watering-can',
      'faces',
      'shelf',
      'landmarks',
      'pets',
      'drinks',
      'neighbors',
      'skins',
      'bodies',
      'swimwear',
      'eyes',
      'marks',
      'legwear',
      'hair',
    ]) {
      const result = await request('/assets/retro/' + name + '.png')
      assert.equal(result.status, 200)
      assert.equal(result.text.slice(1, 4), 'PNG')
    }
    assert.equal((await request('/assets/retro/unused.png')).status, 404)
    // Every song of the radio is there, can be joined in the middle, and nothing else in the folder is served.
    for (const { file: song } of require('./rules').songs.filter((x) => x.file)) {
      const size = fs.statSync(path.join(__dirname, 'assets/music', song + '.m4a')).size
      const part = await request('/assets/music/' + song + '.m4a', null, { range: 'bytes=100-103' })
      assert.equal(part.text.length > 0 && part.text.length <= 4, true)
      const tail = await request('/assets/music/' + song + '.m4a', null, { range: 'bytes=' + size + '-' })
      assert.equal(tail.status, 416)
      assert.equal((await request('/assets/music/' + song + '.m4a')).text.slice(4, 8), 'ftyp')
    }
    assert.equal((await request('/assets/music/README.md')).status, 404)
    const first = await action({ a: 'join', birth: '1999-03-03', name: 'A' })
    const second = await action({ a: 'join', birth: '1999-03-03', name: 'B' })
    const token = first.me.token
    assert.equal(first.level, 'shelter')
    assert(!JSON.stringify(second).includes(token))
    assert((await action({ a: 'gmLogin', key: 'wrong', token })).error)
    assert((await action({ a: 'gmLogin', key: 'special', token })).gm)
    await action({ a: 'rent', token, id: 6, version: 0, room: 0, days: 1 })
    server.emit('close')
    server = create(file, 'new-key')
    const restored = await action({ a: 'poll', token })
    assert.equal(restored.me.coins, 35, 'five for the room, ten back for the first welcome step')
    assert.equal(restored.level, 'resident')
    assert(restored.gm, 'the role stays with the character')
    console.log('HTTP handlers, assets, sessions and persistence OK')
  } finally {
    server?.emit('close')
    fs.rmSync(dir, { recursive: true, force: true })
  }
}
test().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
