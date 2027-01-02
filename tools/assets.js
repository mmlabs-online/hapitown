// Agent-facing CLI. Only the optional local PNG exports need pngjs.
const fs = require('fs')
const path = require('path')
const { execFileSync } = require('child_process')
const { metadata, packInfo, slug, root } = require('./asset-data')
const here = path.join(root, 'assets/kho')
const info = packInfo()
const terms = (source) =>
  info[source]?.terms || (source === 'hapitown' ? 'Vẽ trong dự án' : 'Xem assets/retro/README.md')
function ready() {
  const dirs = libraries()
  return [...metadata(locate(dirs)), ...require('./studio').entries([here, ...dirs])].map((o) => ({
    ...o,
    terms: terms(o.source),
    ...(o.file ? { named: '_ready/' + o.id + '.png' } : {}),
  }))
}
function check(rows) {
  const ids = new Set(),
    dims = new Map()
  for (const o of rows) {
    if (!/^[a-z0-9-]+\/[a-z0-9-]+$/.test(o.id) || ids.has(o.id) || !o.name || !o.tags.length)
      throw Error('Tên hoặc ID không hợp lệ: ' + o.id)
    ids.add(o.id)
    if (!['mixed', 'hapitown'].includes(o.source) && !info[o.source]) throw Error('Thiếu nguồn ' + o.source)
    for (const renderer of o.render.split(' · ')) {
      const [file, fn] = renderer.split('#')
      const src = path.join(root, file)
      if (!fs.existsSync(src) || (fn && !fs.readFileSync(src, 'utf8').includes(fn))) throw Error(renderer)
    }
    if (!o.file) continue
    if (!dims.has(o.file)) {
      const p = fs.readFileSync(path.join(root, o.file))
      dims.set(o.file, [p.readUInt32BE(16), p.readUInt32BE(20)])
    }
    const [w, h] = dims.get(o.file),
      [x, y, a, b] = o.rect
    if (!o.rect.every(Number.isInteger) || x < 0 || y < 0 || a < 1 || b < 1 || x + a > w || y + b > h)
      throw Error('Ngoài bảng hình: ' + o.id)
    if (o.animation) {
      const [cw, ch] = o.animation.cell
      if (
        a % cw ||
        b % ch ||
        o.animation.rows?.length > b / ch ||
        (o.animation.columns && o.animation.columns !== a / cw) ||
        o.animation.frames > (a / cw) * (b / ch)
      )
        throw Error('Sai khung: ' + o.id)
    }
  }
  // The upload folder can also contain ignored source sheets waiting to be imported.
  let sheets
  try {
    sheets = execFileSync(
      'git',
      ['ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', 'assets/retro/*.png'],
      { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
    )
      .split('\0')
      // The index also lists files deleted locally until their removal is staged.
      .filter((file) => file && fs.existsSync(path.join(root, file)))
  } catch {
    sheets = fs
      .readdirSync(path.join(root, 'assets/retro'))
      .filter((f) => f.endsWith('.png'))
      .map((f) => 'assets/retro/' + f)
  }
  const missing = sheets.filter((file) => !dims.has(file)).map((file) => path.basename(file))
  return {
    assets: ids.size,
    sheets: [...dims.keys()].filter((f) => f.startsWith('assets/retro/')).length,
    missing,
  }
}
function build(rows, split) {
  const result = check(rows)
  if (result.missing.length) throw Error('Chưa có trong danh mục: ' + result.missing)
  fs.mkdirSync(here, { recursive: true })
  if (split) {
    const { PNG } = require('pngjs'),
      cache = new Map()
    for (const o of rows.filter((o) => o.file)) {
      if (!cache.has(o.file)) cache.set(o.file, PNG.sync.read(fs.readFileSync(path.join(root, o.file))))
      const [x, y, width, height] = o.rect
      const dst = new PNG({ width, height })
      PNG.bitblt(cache.get(o.file), dst, x, y, width, height, 0, 0)
      const target = path.join(here, o.named)
      fs.mkdirSync(path.dirname(target), { recursive: true })
      fs.writeFileSync(target, PNG.sync.write(dst))
    }
  }
  fs.writeFileSync(path.join(here, 'ready.jsonl'), rows.map((o) => JSON.stringify(o)).join('\n') + '\n')
  const template = fs.readFileSync(path.join(__dirname, 'ready.html'), 'utf8')
  fs.writeFileSync(
    path.join(here, 'ready.html'),
    template.replace('/*ROWS*/', () => JSON.stringify(rows).replace(/</g, '\\u003c')),
  )
  console.log(result, path.join(here, 'ready.html'))
}
function libraries() {
  const candidates = [process.env.HAPITOWN_KHO, here]
  try {
    const list = execFileSync('git', ['worktree', 'list', '--porcelain'], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    })
    for (const match of list.matchAll(/^worktree (.+)$/gm))
      candidates.push(path.join(match[1], 'assets/kho'))
  } catch {}
  return candidates
}
function locate(candidates = libraries()) {
  return candidates.find((d) => d && fs.existsSync(path.join(d, 'catalog.jsonl')))
}
function originals(dir) {
  if (!dir) throw Error('Thiếu kho nguồn. Chạy node tools/kho.js tại bản có gói gốc hoặc đặt HAPITOWN_KHO.')
  return fs
    .readFileSync(path.join(dir, 'catalog.jsonl'), 'utf8')
    .trim()
    .split('\n')
    .filter(Boolean)
    .map((line) => {
      const o = JSON.parse(line)
      return {
        ...o,
        name: [o.label, path.basename(o.file)].filter(Boolean).join(' · '),
        sheet: o.sheet && path.join(dir, o.sheet),
        file: path.join(dir, o.file),
        terms: terms(o.source),
      }
    })
}
function search(rows, q, { type, size, source } = {}) {
  const query = slug(q),
    tokens = query.split('-').filter(Boolean)
  return rows
    .flatMap((o) => {
      if (type && o.group !== type && !o.id.startsWith(type + '/')) return []
      if (source && source !== o.source) return []
      const dimensions = [
        o.size,
        o.rect?.slice(2).join('x'),
        o.animation?.cell.join('x'),
        o.cell?.join('x'),
      ]
        .filter(Boolean)
        .map((v) => v.replace('×', 'x'))
      if (size && !dimensions.includes(size.replace('×', 'x'))) return []
      const primary = slug(o.id + ' ' + o.name)
      const words = new Set([...o.tags, ...primary.split('-'), ...slug(o.source).split('-')])
      const pack = o.group ? slug(info[o.source]?.description || '').split('-') : []
      const exact = o.id === q || o.key === q || slug(o.name) === query
      if (!exact && !tokens.every((t) => words.has(t) || pack.includes(t))) return []
      const score = exact
        ? 1000
        : tokens.reduce((n, t) => n + (words.has(t) ? 10 : 1), 0) + (primary.includes(query) ? 5 : 0)
      return [{ o, score }]
    })
    .sort((a, b) => b.score - a.score)
    .map((v) => v.o)
}
function main(args) {
  if (args.includes('--help'))
    return console.log(
      'node tools/assets.js find "từ khóa" [--raw] [--type pet] [--size 32x32] [--source minifolks-forest] [--limit 10] [--json]\nnode tools/assets.js check\nnode tools/assets.js build [--split]',
    )
  const command = ['build', 'check', 'find'].includes(args[0]) ? args.shift() : 'find'
  const rows = ready()
  if (command === 'build') return build(rows, args.includes('--split'))
  if (command === 'check') {
    const result = check(rows)
    console.log(result)
    if (result.missing.length) process.exitCode = 1
    return
  }
  const opts = {},
    words = []
  for (let i = 0; i < args.length; i++) {
    const v = args[i]
    if (['--raw', '--json'].includes(v)) opts[v.slice(2)] = true
    else if (['--type', '--size', '--source', '--limit'].includes(v) && args[i + 1])
      opts[v.slice(2)] = args[++i]
    else if (v.startsWith('--'))
      throw Error(
        'Dùng node tools/assets.js find "từ khóa" [--raw] [--type pet] [--size 32x32] [--source fox] [--limit 10] [--json]',
      )
    else words.push(v)
  }
  const limit = Number(opts.limit || 10)
  if (!Number.isSafeInteger(limit) || limit < 1) throw Error('Số kết quả phải là số nguyên dương')
  const dir = locate()
  const hits = search(opts.raw ? originals(dir) : rows, words.join(' '), opts)
  const items = hits.slice(0, limit).map((o) => ({
    ...o,
    named:
      o.named &&
      [here, dir]
        .filter(Boolean)
        .map((d) => path.join(d, o.named))
        .find((f) => fs.existsSync(f)),
  }))
  const hint = 'Xem assets/README.md để tìm trong kho gốc hoặc tạo hình mới.'
  if (opts.json)
    return console.log(
      JSON.stringify({ total: hits.length, items, ...(!hits.length && { hint }) }, null, 2),
    )
  for (const o of items)
    console.log(
      [o.id, o.name, o.file, o.rect?.join(','), o.render, o.source, o.terms].filter(Boolean).join(' | '),
    )
  console.log(items.length + '/' + hits.length + (hits.length ? '' : ' · ' + hint))
}
if (require.main === module)
  try {
    main(process.argv.slice(2))
  } catch (e) {
    console.error(e.message)
    process.exitCode = 1
  }
module.exports = { ready, check, search, build }
