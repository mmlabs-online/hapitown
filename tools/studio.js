// Offline generator and optional loopback-only editor. The game never serves the local art store.
const fs = require('fs'),
  path = require('path')
const { render, models, describe } = require('./pixel-studio')
const png = require('./png')
const root = path.resolve(__dirname, '..')
const here = path.join(root, 'assets/kho')
function save(input, dir = here) {
  const { w, h, data, meta } = render(input)
  const base = path.join(dir, '_studio')
  fs.mkdirSync(base, { recursive: true })
  const target = path.join(base, meta.id.slice(7))
  const result = { id: meta.id, file: path.join(target, 'sprite.png') }
  if (fs.existsSync(target)) {
    const recipe = JSON.parse(fs.readFileSync(path.join(target, 'recipe.json'), 'utf8'))
    if (JSON.stringify(recipe) !== JSON.stringify(meta.recipe) || !fs.existsSync(result.file))
      throw Error('Trùng mã. Hãy đổi tên hoặc mã biến thể.')
    return { ...result, existing: true }
  }
  const tmp = fs.mkdtempSync(path.join(base, '.draft-'))
  try {
    png.write(path.join(tmp, 'sprite.png'), { w, h, data: Buffer.from(data) })
    fs.writeFileSync(path.join(tmp, 'recipe.json'), JSON.stringify(meta.recipe, null, 2) + '\n')
    fs.renameSync(tmp, target)
  } finally {
    fs.rmSync(tmp, { force: true, recursive: true })
  }
  return result
}
function entries(libraries) {
  const found = new Map()
  for (const dir of new Set(libraries.filter(Boolean))) {
    const base = path.join(dir, '_studio')
    if (!fs.existsSync(base)) continue
    for (const item of fs.readdirSync(base, { withFileTypes: true })) {
      if (!item.isDirectory() || item.name.startsWith('.')) continue
      const folder = path.join(base, item.name),
        recipe = path.join(folder, 'recipe.json')
      if (!fs.existsSync(recipe)) continue
      const { meta } = render(JSON.parse(fs.readFileSync(recipe, 'utf8')))
      if (found.has(meta.id)) continue
      const file = path.relative(root, path.join(folder, 'sprite.png')).split(path.sep).join('/')
      found.set(meta.id, { ...meta, file, local: true })
    }
  }
  return [...found.values()]
}
function refresh() {
  const catalog = require('./assets')
  catalog.build(catalog.ready(), false)
}
function server(dir = here, onSaved = refresh) {
  const http = require('http')
  const allowed = new Map([
    ['/', 'studio.html'],
    ['/pixel-studio.js', 'pixel-studio.js'],
    ['/studio-ui.js', 'studio-ui.js'],
  ])
  return http.createServer(async (req, res) => {
    const host = '127.0.0.1:' + req.socket.localPort
    function send(code, data, type = 'application/json') {
      res.writeHead(code, {
        'Content-Type': type + '; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY',
      })
      res.end(type === 'application/json' ? JSON.stringify(data) : data)
    }
    if (req.headers.host !== host) return send(403, { error: 'Host không hợp lệ' })
    if (req.method === 'GET' && allowed.has(req.url)) {
      return send(
        200,
        fs.readFileSync(path.join(__dirname, allowed.get(req.url))),
        req.url === '/' ? 'text/html' : 'text/javascript',
      )
    }
    if (req.method !== 'POST' || req.url !== '/save') return send(404, {})
    if (req.headers.origin !== 'http://' + host || req.headers['content-type'] !== 'application/json')
      return send(403, { error: 'Chỉ lưu từ xưởng trên máy' })
    try {
      let body = ''
      req.setEncoding('utf8')
      for await (const chunk of req) {
        body += chunk
        if (body.length > 4096) return send(413, { error: 'Dữ liệu quá lớn' })
      }
      const result = save(JSON.parse(body), dir)
      onSaved()
      send(200, { id: result.id, existing: !!result.existing })
    } catch (err) {
      send(400, { error: err.message })
    }
  })
}
function main(args) {
  if (!args.length || args[0] === '--help')
    return console.log(
      'node tools/studio.js standalone\nnode tools/studio.js serve [port]\nnode tools/studio.js auto "mèo cam" --count 3\nnode tools/studio.js <' +
        Object.keys(models).join('|') +
        '> [--name "Tên"] [--tags "từ khóa"] [--seed 1] [--count 1] [--color "#ff8844"] [--fps 6] [--still]\nnode tools/studio.js import file.json',
    )
  const cmd = args.shift()
  if (cmd === 'standalone') {
    const html = fs
      .readFileSync(path.join(__dirname, 'studio.html'), 'utf8')
      .replace(
        /<script src="(pixel-studio|studio-ui)\.js"><\/script>/g,
        (_, name) => '<script>' + fs.readFileSync(path.join(__dirname, name + '.js'), 'utf8') + '</script>',
      )
    fs.mkdirSync(here, { recursive: true })
    const file = path.join(here, 'xuong-pixel.html')
    fs.writeFileSync(file, html)
    return console.log(file)
  }
  if (cmd === 'serve') {
    const port = Number(args[0] || 3213)
    if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error('Cổng không hợp lệ')
    return server()
      .on('error', (err) => {
        console.error(
          'Không mở được cổng ' + port + ' (' + err.code + '). Có thể mở trực tiếp tools/studio.html.',
        )
        process.exitCode = 1
      })
      .listen(port, '127.0.0.1', () => console.log('Xưởng Pixel http://127.0.0.1:' + port + '/'))
  }
  const raw = cmd === 'import' ? JSON.parse(fs.readFileSync(args.shift(), 'utf8')) : { template: cmd }
  const input = cmd === 'auto' ? describe(args.shift() || '') : raw.recipe || raw
  if (!input.template) throw Error('Thiếu mẫu vẽ')
  let count = 1
  while (args.length) {
    const arg = args.shift()
    if (arg === '--still') {
      input.animated = false
      continue
    }
    if (!args.length || !['--count', '--name', '--color', '--fps', '--tags', '--seed'].includes(arg))
      throw Error('Tùy chọn không hợp lệ ' + arg)
    const v = args.shift()
    if (arg === '--count') count = Number(v)
    else input[arg.slice(2)] = ['--seed', '--fps'].includes(arg) ? Number(v) : v
  }
  if (!Number.isInteger(count) || count < 1 || count > 100 || (input.seed ?? 1) + count - 1 > 999999)
    throw Error('Tạo 1–100 mẫu, mã tối đa 999999')
  for (let i = 0; i < count; i++) {
    const result = save({ ...input, seed: (input.seed ?? 1) + i })
    console.log(result.existing ? 'Đã có' : 'Đã tạo', result.id, result.file)
  }
  refresh()
}
module.exports = { save, entries, server }
if (require.main === module)
  try {
    main(process.argv.slice(2))
  } catch (e) {
    console.error(e.message)
    process.exitCode = 1
  }
