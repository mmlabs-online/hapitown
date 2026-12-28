;(() => {
  const { models, colors, render, spec } = PixelStudio
  const $ = (id) => document.getElementById(id)
  const sheet = document.createElement('canvas')
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  let template = 'cat',
    animated = true,
    playing = !reduced,
    index = 0,
    timer,
    current
  const color = document.createElement('input')
  color.type = 'color'
  color.id = 'color'
  color.setAttribute('aria-label', 'Màu tùy chọn')
  function message(text, bad = false) {
    $('status').textContent = text
    $('status').classList.toggle('bad', bad)
  }
  function imageTo(target, art) {
    target.width = art.w
    target.height = art.h
    const ctx = target.getContext('2d'),
      img = ctx.createImageData(art.w, art.h)
    img.data.set(art.data)
    ctx.putImageData(img, 0, 0)
  }
  function copyFrame(canvas, i) {
    const g = canvas.getContext('2d')
    g.clearRect(0, 0, 32, 32)
    g.drawImage(sheet, i * 32, 0, 32, 32, 0, 0, 32, 32)
  }
  function show() {
    for (const k of ['preview', 'actualSize']) copyFrame($(k), index)
    $('position').textContent = 'Khung ' + (index + 1) + ' / ' + sheet.width / 32
    Array.from($('frames').children).forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)))
  }
  function clock() {
    clearInterval(timer)
    $('play').textContent = playing ? 'Dừng' : 'Phát'
    if (current && animated && playing && !document.hidden)
      timer = setInterval(() => {
        index = (index + 1) % 8
        show()
      }, 1000 / current.meta.recipe.fps)
  }
  function select(i) {
    index = i
    playing = false
    clock()
    show()
  }
  function update() {
    message('')
    try {
      current = render({
        template,
        seed: Number($('seed').value),
        name: $('name').value,
        tags: $('tags').value,
        color: color.value,
        animated,
        fps: Number($('fps').value),
      })
    } catch (e) {
      message(e.message, true)
      current = null
    }
    for (const id of ['save', 'recipe', 'export', 'one']) $(id).disabled = !current
    if (!current) {
      clock()
      return
    }
    const { meta, w } = current
    imageTo(sheet, current)
    $('caption').textContent = meta.name
    $('dimensions').textContent = 'PNG · ' + w + ' × 32 px'
    $('rate').textContent = meta.recipe.fps + ' fps'
    for (const k of ['play', 'next', 'speed', 'one']) $(k).hidden = !animated
    $('animated').setAttribute('aria-pressed', String(animated))
    $('still').setAttribute('aria-pressed', String(!animated))
    for (const b of $('models').children) b.setAttribute('aria-pressed', String(template === b.dataset.key))
    for (const b of $('palette').querySelectorAll('button'))
      b.setAttribute('aria-pressed', String(color.value === b.dataset.color))
    const frames = $('frames')
    if (frames.childElementCount !== w / 32) {
      frames.replaceChildren()
      for (let i = 0; i < w / 32; i++) {
        const b = document.createElement('button'),
          c = document.createElement('canvas')
        c.width = c.height = 32
        b.append(c, String(i + 1))
        b.onclick = () => select(i)
        b.setAttribute('aria-label', 'Khung ' + (i + 1))
        frames.append(b)
      }
    }
    Array.from(frames.children).forEach((b, i) => copyFrame(b.firstChild, i))
    if (!animated) index = 0
    clock()
    show()
  }
  function load(input) {
    const r = spec(input)
    template = r.template
    animated = r.animated
    for (const id of ['name', 'tags', 'seed', 'fps', 'color']) $(id).value = r[id]
    index = 0
    update()
  }
  for (const [key, [name]] of Object.entries(models)) {
    const b = document.createElement('button'),
      c = document.createElement('canvas')
    b.dataset.key = key
    imageTo(c, render({ template: key, animated: false }))
    b.append(c, name)
    b.onclick = () => load({ template: key, animated, fps: Number($('fps').value) })
    $('models').append(b)
  }
  for (const [title, value] of Object.values(colors)) {
    const b = document.createElement('button')
    b.title = title
    b.setAttribute('aria-label', title)
    b.style.background = value
    b.dataset.color = value
    b.onclick = () => {
      color.value = value
      update()
    }
    $('palette').append(b)
  }
  $('palette').append(color)
  $('quick').onsubmit = (e) => {
    e.preventDefault()
    try {
      load(PixelStudio.describe($('prompt').value))
    } catch (err) {
      message(err.message, true)
      $('prompt').setCustomValidity(err.message)
      $('prompt').reportValidity()
    }
  }
  $('prompt').oninput = () => $('prompt').setCustomValidity('')
  $('shuffle').onclick = () => {
    const options = Object.values(colors).filter(([, v]) => v !== color.value)
    color.value = options[Math.floor(Math.random() * options.length)][1]
    $('seed').value = 1 + Math.floor(Math.random() * 999999)
    update()
  }
  $('play').onclick = () => {
    playing = !playing
    clock()
  }
  $('next').onclick = () => select((index + 1) % 8)
  $('still').onclick = () => {
    animated = false
    update()
  }
  $('animated').onclick = () => {
    animated = true
    update()
  }
  $('bg').onchange = () => ($('stage').dataset.bg = $('bg').value)
  document.addEventListener('visibilitychange', clock)
  for (const id of ['name', 'tags', 'seed', 'fps', 'color']) $(id).oninput = update
  $('load').onchange = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    try {
      if (file.size > 8192) throw Error('Bản vẽ vượt quá 8 KB')
      const data = JSON.parse(await file.text())
      const input = data.recipe || data
      if (!input.template) throw Error('Thiếu mẫu vẽ')
      load(input)
    } catch (err) {
      message('Không mở được bản vẽ. ' + err.message, true)
    }
    e.target.value = ''
  }
  function download(url, ext) {
    const a = document.createElement('a')
    a.download = current.meta.id.slice(7) + ext
    a.href = url
    a.click()
  }
  $('export').onclick = () => download(sheet.toDataURL(), '.png')
  $('one').onclick = () => download($('preview').toDataURL(), '-' + (index + 1) + '.png')
  $('recipe').onclick = () =>
    download(
      'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(current.meta, null, 2)),
      '.json',
    )
  const local = location.hostname === '127.0.0.1' && location.pathname === '/'
  const canPick = typeof window.showDirectoryPicker === 'function'
  $('save').hidden = !local && !canPick
  $('hint').hidden = local
  let folder
  if (!local && canPick)
    $('hint').textContent =
      'Chọn thư mục assets/kho của dự án khi lưu lần đầu. Chạy node tools/assets.js build để cập nhật thư viện HTML.'
  async function saveOffline(item) {
    if (!folder) {
      const base = await window.showDirectoryPicker({ mode: 'readwrite', id: 'hapitown-kho' })
      if (base.name !== 'kho') throw Error('Hãy chọn thư mục assets/kho.')
      folder = await base.getDirectoryHandle('_studio', { create: true })
    }
    const key = item.meta.id.slice(7)
    try {
      await folder.getDirectoryHandle(key)
      throw Error('Đã có mã này. Đổi tên hoặc mã biến thể để lưu bản mới.')
    } catch (e) {
      if (e.name !== 'NotFoundError') throw e
    }
    const canvas = document.createElement('canvas')
    imageTo(canvas, item)
    const blob = await new Promise((resolve) => canvas.toBlob(resolve))
    if (!blob) throw Error('Không xuất được PNG')
    const dest = await folder.getDirectoryHandle(key, { create: true })
    async function write(name, contents) {
      const handle = await dest.getFileHandle(name, { create: true })
      const out = await handle.createWritable()
      await out.write(contents)
      await out.close()
    }
    await write('sprite.png', blob)
    await write('recipe.json', JSON.stringify(item.meta.recipe, null, 2))
    message('Đã lưu · ' + item.meta.id)
  }
  $('save').onclick = async () => {
    const item = current
    $('save').disabled = true
    try {
      if (!local) {
        await saveOffline(item)
        return
      }
      const res = await fetch('/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item.meta.recipe),
      })
      const data = await res.json()
      if (!res.ok) throw Error(data.error)
      if (item === current) message((data.existing ? 'Đã có trong kho · ' : 'Đã lưu · ') + data.id)
    } catch (e) {
      message(e.name === 'AbortError' ? 'Đã hủy lưu.' : 'Chưa lưu được. ' + e.message, true)
    } finally {
      $('save').disabled = !current
    }
  }
  load({ template })
  if (location.hash.length > 1) {
    try {
      load(JSON.parse(decodeURIComponent(location.hash.slice(1))))
    } catch (e) {
      message('Không đọc được bản vẽ trong liên kết.', true)
    }
  }
})()
