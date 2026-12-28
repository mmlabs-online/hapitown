const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')
const { Readable } = require('stream')
const { render, describe, models } = require('./tools/pixel-studio')
const { save, entries, server } = require('./tools/studio')
const png = require('./tools/png')
const dir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'pixel-studio-'))
assert.equal(describe('Đèn lồng đỏ').template, 'lantern')
assert.equal(describe('Cà phê nâu ảnh tĩnh').animated, false)
assert.throws(() => describe('Ô tô tím'))
assert.throws(() => render({ template: 'constructor' }))
assert.throws(() => render({ name: '../../' }))
assert.throws(() => render({ fps: 0 }))
assert.throws(() => render({ seed: 1.5 }))
assert.throws(() => render({ color: 'red' }))
for (const template in models) {
  const variants = new Set()
  for (let seed = 1; seed <= 100; seed++) {
    const art = render({ template, seed })
    assert.equal(art.w, 256)
    assert.equal(art.h, 32)
    variants.add(Buffer.from(art.data).toString('base64'))
  }
  assert.equal(variants.size, 100, template)
  const art = render({ template }),
    still = render({ template, animated: false })
  assert.equal(still.w, 32)
  assert(!still.meta.animation)
  const frames = new Set()
  for (let f = 0; f < 8; f++) {
    const data = png.make(32, 32)
    png.draw(data, art, 32 * f, 0, 32, 32, 0, 0)
    if (!f) assert(data.data.equals(Buffer.from(still.data)))
    assert(data.data.some((v) => v))
    frames.add(data.data.toString('base64'))
  }
  assert(frames.size >= 3, template)
}
let updated = 0
const local = server(dir, () => updated++)
const host = '127.0.0.1:3213'
function request(url, input, origin = 'http://' + host) {
  return new Promise((resolve, reject) => {
    const req = Readable.from(input ? [Buffer.from(JSON.stringify(input))] : [])
    Object.assign(req, {
      method: input ? 'POST' : 'GET',
      url,
      headers: { origin, host, 'content-type': 'application/json' },
      socket: { localPort: 3213 },
    })
    const res = {
      writeHead(code) {
        this.status = code
      },
      end(body) {
        resolve({ status: this.status, body: String(body) })
      },
    }
    local.emit('request', req, res)
  })
}
async function test() {
  try {
    const input = { template: 'radio', name: 'Đài của Lâm', tags: 'sân phố', seed: 99, color: '#123456' }
    const result = save(input, dir)
    const art = png.read(result.file)
    assert(art.data.equals(Buffer.from(render(input).data)))
    assert.equal(save(input, dir).existing, true)
    assert.throws(() => save({ ...input, tags: 'ghi đè' }, dir))
    assert.equal(entries([dir, dir]).length, 1)
    assert.equal(entries([dir])[0].id, result.id)
    assert(entries([dir])[0].tags.includes('pho'))
    for (const url of ['/', '/pixel-studio.js', '/studio-ui.js'])
      assert.equal((await request(url)).status, 200)
    assert.equal((await request('/../live.js')).status, 404)
    assert.equal((await request('/save', input, 'https://example.org')).status, 403)
    assert.equal((await request('/save', { template: 'other' })).status, 400)
    assert.equal((await request('/save', { template: 'coffee' })).status, 200)
    assert.equal(updated, 1)
    assert.equal(entries([dir]).length, 2)
    console.log('Studio: 700 variants, PNG, catalog, editor endpoints and overwrite checks OK')
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
}
test().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
