// Windows dock to one of the four corners: x and y are 0 or 1.
// Windows open maximized in the top right corner. The character window has one size. The chat stays on screen all the time, so it opens at its normal size.
// The bar with the character and the menu lies over the bottom of the square. Windows stay above it.
function hudSpace(stage) {
  const bar = document.querySelector?.('header')
  if (!bar?.offsetHeight) return 0
  const space = Math.max(0, stage.getBoundingClientRect().bottom - bar.getBoundingClientRect().top - 4)
  $('playfield').style.setProperty('--hud', space + 'px')
  return space
}
function floatingWindow(dock, grip, min, max, kind) {
  const chatMode = kind === 'chat',
    dialogMode = kind === 'dialog'
  const stage = dialogMode ? document.documentElement : $('stage')
  const state = {}
  const fixed = () => !chatMode && dock.dataset?.page === 'bag'
  const tall = () => stage.clientHeight - (dialogMode ? 0 : hudSpace(stage))
  let key
  function restore(scope, initial) {
    key = chatMode ? 'kp2kFloatingChat' : 'kp2kWindow:' + kind + ':' + scope
    Object.assign(state, initial, { small: false, large: !chatMode })
    try {
      const value = JSON.parse(localStorage.getItem(key))
      if (value && [value.x, value.y].every((n) => Number.isFinite(n) && n >= 0 && n <= 1)) {
        Object.assign(state, {
          x: Math.round(value.x),
          y: Math.round(value.y),
          small: chatMode && !!value.small,
          large: !!value.large,
        })
      }
    } catch {}
  }
  let active = false,
    drag = null,
    ignoreClick = false
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(state))
    } catch {}
  }
  function bounds() {
    return {
      w: Math.max(0, stage.clientWidth - dock.offsetWidth - 16),
      h: Math.max(0, tall() - dock.offsetHeight - 16),
    }
  }
  function position(x, y) {
    dock.style.left = Math.round(x + 8) + 'px'
    const insetY = chatMode && dock.offsetHeight >= stage.clientHeight ? 0 : 8
    dock.style.top = Math.round(y + insetY) + 'px'
    if (!dialogMode) {
      const sides = $('playfield').classList
      sides.toggle(chatMode ? 'chatLeft' : 'serviceLeft', x < 145 && y + dock.offsetHeight > stage.clientHeight - 70)
      // The clock stands in the top left corner and gives way to a window there.
      sides.toggle(chatMode ? 'chatTop' : 'serviceTop', !state.small && x < 190 && y < 50)
    }
  }
  function layout() {
    if (!active || drag) return
    // Only shorten a normally docked chat when it would cover the stalls at the top of the right edge.
    // The world can have letterboxing on either axis.
    let belowFair = false
    if (chatMode) {
      const world = $('worldPane')
      const rightDock = state.x === 1 && state.y === 1
      belowFair = rightDock && !state.small && !state.large && world.clientHeight > 0 &&
        world.offsetLeft + world.clientWidth * 0.99 > stage.clientWidth - dock.offsetWidth - 8
      const top = belowFair ? Math.ceil(world.offsetTop + world.clientHeight * 0.56) : 0
      dock.style.height = belowFair ? Math.max(1, Math.min(tall() - 16, 2 * (tall() - top - 10))) + 'px' : ''
    }
    const { w, h } = bounds()
    position(w * state.x, belowFair ? h : h * state.y)
  }
  function show() {
    const small = state.small && !fixed(),
      large = (state.large || fixed()) && !small
    min.hidden = max.hidden = fixed()
    dock.classList.toggle('mini', small)
    dock.classList.toggle('wide', large)
    min.textContent = small ? '+' : '−'
    min.title = small ? 'Mở lại' : 'Thu gọn'
    min.setAttribute('aria-label', min.title)
    min.setAttribute('aria-expanded', String(!small))
    max.textContent = large ? '❐' : '□'
    max.title = large ? 'Kích thước thường' : 'Phóng to'
    max.setAttribute('aria-label', max.title)
    max.setAttribute('aria-pressed', String(large))
    if (chatMode && !small) $('chatDot').hidden = $('chatNews').hidden = true
    if (chatMode) $('chatToggle').setAttribute('aria-expanded', String(!small))
    // A dialog locks the page behind it. Folded up it must let go, so the map can be pointed at again.
    if (dialogMode && dock.open && dock.matches?.(':modal') === small) {
      dock.close()
      small ? dock.show() : dock.showModal()
      if (small) document.activeElement?.blur?.()
    }
    layout()
  }
  function resize(small, large) {
    if (fixed()) return
    const bottom = chatMode && (state.small || log.scrollTop + log.clientHeight >= log.scrollHeight - 24)
    state.small = small
    state.large = large
    show()
    save()
    if (bottom && !small) log.scrollTop = log.scrollHeight
  }
  function expand() {
    if (active && state.small) resize(false, state.large)
  }
  function enter(on, scope = '', initial = { x: 1, y: chatMode ? 1 : 0 }) {
    active = on
    drag = null
    dock.classList.remove('dragging')
    if (on) {
      if (!chatMode && !dialogMode) $('dock').classList.remove('front')
      restore(scope, initial)
      show()
    } else {
      if (!dialogMode) {
        $('playfield').classList.remove(chatMode ? 'chatLeft' : 'serviceLeft')
        $('playfield').classList.remove(chatMode ? 'chatTop' : 'serviceTop')
      }
      if (chatMode) dock.style.height = ''
      dock.style.left = ''
      dock.style.top = ''
      dock.classList.remove('mini', 'wide')
    }
  }
  function snap(x, y, w, h) {
    return {
      x: w ? Number(x > w / 2) : state.x,
      y: h ? Number(y > h / 2) : state.y,
    }
  }
  grip.onpointerdown = (e) => {
    if (!active || drag || e.button !== 0) return
    const rect = dock.getBoundingClientRect()
    ignoreClick = false
    drag = {
      id: e.pointerId,
      dx: e.clientX - rect.left,
      dy: e.clientY - rect.top,
      startX: e.clientX,
      startY: e.clientY,
    }
    grip.setPointerCapture(e.pointerId)
    dock.classList.add('dragging')
  }
  grip.onpointermove = (e) => {
    if (!drag || drag.id !== e.pointerId) return
    if (!ignoreClick && Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) < 4) return
    ignoreClick = true
    const rect = dialogMode ? { left: 0, top: 0 } : stage.getBoundingClientRect(),
      { w, h } = bounds()
    drag.x = Math.max(0, Math.min(w, e.clientX - rect.left - drag.dx - 8))
    drag.y = Math.max(0, Math.min(h, e.clientY - rect.top - drag.dy - 8))
    position(drag.x, drag.y)
  }
  function release(e) {
    if (!drag || drag.id !== e.pointerId) return
    if (e.type === 'pointerup') grip.onpointermove(e)
    if (ignoreClick && e.type !== 'pointercancel') {
      const { w, h } = bounds()
      Object.assign(state, snap(Math.min(w, drag.x), Math.min(h, drag.y), w, h))
      save()
    }
    drag = null
    dock.classList.remove('dragging')
    layout()
  }
  grip.onpointerup = grip.onpointercancel = grip.onlostpointercapture = release
  grip.onclick = (e) => {
    if (!ignoreClick || !e.detail) expand()
    ignoreClick = false
    grip.blur()
  }
  grip.onkeydown = (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp'].includes(e.key)) return
    e.preventDefault()
    e.stopPropagation()
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') state.x = Number(e.key === 'ArrowRight')
    else state.y = Number(e.key === 'ArrowDown')
    layout()
    save()
  }
  min.onclick = () => {
    resize(!state.small, state.large)
    min.blur()
  }
  max.onclick = () => {
    resize(false, state.small || !state.large)
    max.blur()
  }
  if (typeof ResizeObserver !== 'undefined') {
    const observer = new ResizeObserver(layout)
    if (!dialogMode) observer.observe(stage)
    observer.observe(dock)
  }
  if (!chatMode && typeof MutationObserver !== 'undefined')
    new MutationObserver(() => active && show()).observe(dock, { attributes: true, attributeFilter: ['data-page'] })
  window.addEventListener('resize', layout)
  dock.onpointerdown = () => {
    if (!active || dialogMode) return
    $('dock').classList.toggle('front', chatMode)
  }
  return {
    enter,
    expand,
    toggle: () => active && resize(!state.small, state.large),
    newMessage() {
      if (active && state.small) $('chatDot').hidden = $('chatNews').hidden = false
    },
  }
}
const floatingChat = floatingWindow($('dock'), $('chatGrip'), $('chatMin'), $('chatMax'), 'chat')
const serviceWindow = floatingWindow(
  $('streetService'),
  $('serviceGrip'),
  $('serviceMin'),
  $('serviceMax'),
  'service',
)
const dialogWindow = floatingWindow($('box'), $('dialogGrip'), $('dialogMin'), $('dialogMax'), 'dialog')
if (typeof MutationObserver !== 'undefined') {
  const dialog = $('box')
  let previous = null
  const sync = () => {
    const scope = dialog.open && !s?.forced ? (mode === 'live' ? $('title').textContent : mode) : null
    dialog.classList.toggle('mandatory', !!s?.forced)
    if (previous === scope) return
    previous = scope
    dialogWindow.enter(scope !== null, scope)
  }
  const observer = new MutationObserver(sync)
  observer.observe(dialog, { attributes: true, attributeFilter: ['open'] })
  observer.observe($('title'), { childList: true })
}

const streetRadio = (() => {
  const band = $('airBand'),
    text = $('airText'),
    track = $('airTrack')
  let last = null,
    playing = false
  const queue = []
  async function play() {
    if (playing) return
    playing = true
    band.hidden = false
    if (band.showPopover) band.showPopover()
    while (queue.length) {
      const m = queue.shift()
      text.textContent = (m.name === 'Loa phường' ? '' : m.name.replace(/^📢 /, '') + ' · ') + m.msg
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches || !text.animate
      band.classList.toggle('still', still)
      if (still)
        await new Promise((resolve) => setTimeout(resolve, Math.max(5000, text.textContent.length * 85)))
      else {
        const from = track.clientWidth,
          to = -text.offsetWidth
        const animation = text.animate(
          [{ transform: 'translateX(' + from + 'px)' }, { transform: 'translateX(' + to + 'px)' }],
          { duration: Math.max(6500, (from - to) * 8), easing: 'linear' },
        )
        await animation.finished.catch(() => {})
      }
    }
    if (band.hidePopover) band.hidePopover()
    band.hidden = true
    playing = false
  }
  function receive(chat) {
    // Ignore the history snapshot on login, including messages that resemble a speaker's name.
    const first = last === null
    if (first) last = 0
    for (const m of chat) {
      if (!m.airId || m.airId <= last) continue
      last = m.airId
      if (!first) queue.push(m)
    }
    if (queue.length) play()
  }
  return { receive }
})()
