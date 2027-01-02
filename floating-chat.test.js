const assert = require('node:assert/strict')
const vm = require('node:vm')
const fs = require('node:fs')
const source = fs.readFileSync('floating-chat.js', 'utf8')
const store = new Map()
function load(fullHeight = false) {
  const nodes = {}
  const $ = (id) =>
    (nodes[id] ??= {
      style: {},
      classList: {
        values: new Set(),
        toggle(k, on) {
          if (on) this.values.add(k)
          else this.values.delete(k)
        },
        add(k) {
          this.values.add(k)
        },
        remove(k) {
          this.values.delete(k)
        },
        contains(k) {
          return this.values.has(k)
        },
      },
      setAttribute(k, v) {
        this[k] = v
      },
      blur() {},
      setPointerCapture() {},
      getBoundingClientRect() {
        return { left: parseFloat(this.style.left) || 0, top: parseFloat(this.style.top) || 0 }
      },
    })
  const stage = $('stage'),
    dock = $('dock'),
    grip = $('chatGrip'),
    events = {}
  Object.assign(stage, { clientWidth: 1016, clientHeight: 716 })
  Object.defineProperties(dock, {
    offsetWidth: {
      get: () => (dock.classList.contains('mini') ? 200 : dock.classList.contains('wide') ? 550 : 300),
    },
    offsetHeight: {
      get: () => (dock.classList.contains('mini') ? 44 : fullHeight ? stage.clientHeight : dock.classList.contains('wide') ? 550 : 300),
    },
  })
  const context = {
    document: { documentElement: stage },
    $,
    log: $('log'),
    localStorage: { getItem: (k) => store.get(k), setItem: (k, v) => store.set(k, v) },
    window: {
      addEventListener: (key, fn) => {
        const prev = events[key]
        events[key] = () => {
          prev?.()
          fn()
        }
      },
      matchMedia: () => ({ matches: false }),
    },
  }
  const { floatingChat, streetRadio, serviceWindow, dialogWindow } = vm.runInNewContext(
    source + ';({floatingChat,streetRadio,serviceWindow,dialogWindow})',
    context,
  )
  function drag(x, y) {
    const { left, top } = dock.getBoundingClientRect()
    const e = { pointerId: 1, button: 0, clientX: x + 8, clientY: y + 8, type: 'pointerup' }
    grip.onpointerdown({ ...e, clientX: left + 8, clientY: top + 8 })
    grip.onpointermove(e)
    grip.onpointerup(e)
    grip.onclick({ detail: 1 })
  }
  floatingChat.enter(true)
  return { $, stage, dock, drag, events, floatingChat, streetRadio, serviceWindow, dialogWindow }
}
async function main() {
  const fair = load()
  const world = fair.$('worldPane')
  Object.assign(world, { offsetLeft: 0, offsetTop: 70, clientWidth: 1016, clientHeight: 576 })
  fair.events.resize()
  assert.equal(fair.dock.style.height, '626px')
  world.clientWidth = 640
  fair.events.resize()
  assert.equal(fair.dock.style.height, '')
  store.clear()
  const full = load(true)
  assert.equal(full.dock.style.top, '0px')
  full.stage.clientHeight = 512
  full.events.resize()
  assert.equal(full.dock.style.top, '0px')
  full.$('chatMax').onclick()
  assert.equal(full.dock.style.top, '0px')
  full.$('chatMin').onclick()
  assert.equal(full.dock.style.top, '460px')
  store.clear()
  const { $, dock, drag, stage, events, floatingChat, streetRadio, serviceWindow, dialogWindow } = load()
  const at = (x, y) => assert.deepEqual(dock.getBoundingClientRect(), { left: x, top: y })
  // Wherever a window is dropped, it goes to the nearest corner.
  at(708, 408)
  drag(110, 200)
  at(8, 8)
  drag(350, 90)
  at(8, 8)
  drag(610, 210)
  at(708, 408)
  drag(395, 327)
  at(708, 408)
  drag(50, 384)
  at(8, 408)
  assert($('playfield').classList.contains('chatLeft'))
  $('chatMin').onclick()
  at(8, 664)
  floatingChat.newMessage()
  assert(!$('chatDot').hidden)
  drag(1030, -50)
  at(808, 8)
  assert(dock.classList.contains('mini'))
  floatingChat.expand()
  at(708, 8)
  assert($('chatDot').hidden)
  $('chatMax').onclick()
  at(458, 8)
  stage.clientWidth = 750
  events.resize()
  at(192, 8)
  floatingChat.enter(false)
  assert.equal(dock.style.left, '')
  const reload = load()
  assert.equal(reload.dock.style.left, '458px')
  assert(reload.dock.classList.contains('wide'))
  const panel = $('streetService')
  Object.assign(panel, { offsetWidth: 300, offsetHeight: 300 })
  serviceWindow.enter(true, 'bag', { x: 0, y: 0 })
  $('serviceGrip').onkeydown({ key: 'ArrowDown', preventDefault() {}, stopPropagation() {} })
  assert(panel.classList.contains('wide'), 'windows open maximized')
  $('serviceMax').onclick()
  assert(!panel.classList.contains('wide'))
  $('serviceMax').onclick()
  assert(panel.classList.contains('wide'))
  $('serviceMin').onclick()
  assert(panel.classList.contains('mini'))
  serviceWindow.enter(false)
  serviceWindow.enter(true, 'shop', { x: 1, y: 0 })
  assert.equal(panel.style.top, '8px')
  serviceWindow.enter(true, 'bag', { x: 0, y: 0 })
  assert.equal(panel.style.top, '408px')
  assert(!panel.classList.contains('mini'))
  assert(panel.classList.contains('wide'))
  // A window nobody moved opens in the top right corner. The character window has one size.
  serviceWindow.enter(true, 'new')
  assert.equal(panel.style.top, '8px')
  assert.equal(panel.style.left, stage.clientWidth - 308 + 'px')
  $('serviceMax').onclick()
  panel.dataset = { page: 'bag' }
  serviceWindow.enter(true, 'new')
  assert(panel.classList.contains('wide'))
  assert($('serviceMin').hidden && $('serviceMax').hidden)
  $('serviceMin').onclick()
  assert(!panel.classList.contains('mini'))
  panel.dataset = {}
  serviceWindow.enter(true, 'new')
  assert(!panel.classList.contains('wide') && !$('serviceMax').hidden)
  // A dialog folded up lets go of the page behind it, and locks it again when it opens.
  const box = $('box')
  let modal = true
  Object.assign(box, { open: true, matches: () => modal, close() { this.open = false }, show() { this.open = true; modal = false }, showModal() { this.open = true; modal = true } })
  dialogWindow.enter(true, 'gm')
  assert(modal)
  $('dialogMin').onclick()
  assert(box.open && !modal && box.classList.contains('mini'))
  dialogWindow.expand()
  assert(box.open && modal && !box.classList.contains('mini'))
  dialogWindow.enter(false)
  const text = $('airText'),
    queue = []
  $('airTrack').clientWidth = 760
  text.offsetWidth = 320
  text.animate = (frames) => {
    assert.equal(frames[0].transform, 'translateX(760px)')
    assert.equal(frames[1].transform, 'translateX(-320px)')
    return { finished: new Promise((r) => queue.push(r)) }
  }
  const old = { airId: 1, name: 'Loa phường', msg: 'Cũ' }
  const next = { airId: 2, name: '📢 Lâm', msg: 'Họp phố' }
  const latest = { airId: 3, name: '📢 Lan', msg: 'Đố vui' }
  streetRadio.receive([old])
  streetRadio.receive([old, { name: '📢 Lâm', msg: 'Chat' }])
  assert.equal(queue.length, 0)
  streetRadio.receive([old, next, latest])
  streetRadio.receive([next, latest])
  assert.equal(text.textContent, 'Lâm · Họp phố')
  queue.shift()()
  await new Promise(setImmediate)
  assert.equal(text.textContent, 'Lan · Đố vui')
  queue.shift()()
  await new Promise(setImmediate)
  assert($('airBand').hidden)
  assert.equal(queue.length, 0)
  console.log('Chat docking, resize, persistence and speaker queue OK')
}
main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
