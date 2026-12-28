// Replaces the boxes a browser draws by itself (select lists, title tooltips, validation bubbles,
// autofill lists) with the game's own. Pages keep using plain <select>, title and required.
const gameControls = (() => {
  const host = (node) => node.closest('dialog[open]') || document.body
  const make = (tag, cls, parent) => {
    const node = document.createElement(tag)
    node.className = cls
    parent.append(node)
    return node
  }
  // The top layer keeps a popup above dialogs and outside their scroll areas.
  function float(node) {
    node.setAttribute('popover', 'manual')
    if (node.showPopover) node.showPopover()
  }
  function place(node, anchor, gap = 4) {
    const a = anchor.getBoundingClientRect()
    const below = innerHeight - a.bottom - gap - 6
    const above = a.top - gap - 6
    const up = node.offsetHeight > below && above > below
    node.style.maxHeight = Math.max(80, Math.min(300, up ? above : below)) + 'px'
    node.style.left = Math.max(6, Math.min(a.left, innerWidth - node.offsetWidth - 6)) + 'px'
    node.style.top = (up ? a.top - gap - node.offsetHeight : a.bottom + gap) + 'px'
  }

  // --- Select lists. Focus stays on the select, so pages that wait for a focused field still do.
  let menu = null
  let typed = ''
  let typedAt = 0
  const plain = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().trim()
  const usable = (o) => !o.disabled && !o.hidden

  function close() {
    if (!menu) return
    const { select, list } = menu
    menu = null
    select.removeAttribute('aria-activedescendant')
    select.setAttribute('aria-expanded', 'false')
    list.remove()
  }
  function point(index, scroll = true) {
    if (index < 0) return
    menu.list.querySelector('.active')?.classList.remove('active')
    const row = menu.rows[index]
    menu.active = index
    row.classList.add('active')
    menu.select.setAttribute('aria-activedescendant', row.id)
    if (scroll) row.scrollIntoView({ block: 'nearest' })
  }
  function pick(index) {
    const { select } = menu
    const option = select.options[index]
    if (!option || !usable(option)) return
    close()
    if (select.selectedIndex === index) return
    select.selectedIndex = index
    select.dispatchEvent(new Event('input', { bubbles: true }))
    select.dispatchEvent(new Event('change', { bubbles: true }))
  }
  function open(select) {
    close()
    hideTip()
    if (select.disabled || !select.options.length) return
    select.focus({ preventScroll: true })
    const list = make('div', 'gameMenu', host(select))
    list.id = 'gameMenu'
    list.setAttribute('role', 'listbox')
    const rows = [...select.options].map((option, i) => {
      const row = make('div', 'gameOption', list)
      row.id = 'gameOption' + i
      row.textContent = option.textContent
      row.hidden = option.hidden
      row.setAttribute('role', 'option')
      row.setAttribute('aria-selected', String(option.selected))
      if (option.disabled) row.setAttribute('aria-disabled', 'true')
      row.onpointermove = () => menu && usable(option) && menu.active !== i && point(i, false)
      row.onclick = () => menu && pick(i)
      return row
    })
    // Pressing inside the list must not take focus from the select.
    list.onmousedown = (e) => e.preventDefault()
    menu = { select, list, rows, active: -1 }
    select.setAttribute('aria-expanded', 'true')
    select.setAttribute('aria-controls', list.id)
    list.style.minWidth = Math.min(select.offsetWidth, innerWidth - 12) + 'px'
    float(list)
    place(list, select)
    point(select.selectedIndex)
  }
  const toggle = (select) => (menu?.select === select ? close() : open(select))
  function step(from, by) {
    const options = menu.select.options
    let last = from
    for (let i = from + Math.sign(by), left = Math.abs(by); i >= 0 && i < options.length && left; i += Math.sign(by))
      if (usable(options[i])) {
        last = i
        left--
      }
    return last
  }
  function search(key) {
    const now = Date.now()
    typed = now - typedAt > 800 ? key : typed + key
    typedAt = now
    const options = [...menu.select.options]
    point(options.findIndex((o) => usable(o) && plain(o.textContent).startsWith(plain(typed))))
  }

  const selectAt = (e) => e.target.closest?.('select')
  document.addEventListener('mousedown', (e) => {
    const select = selectAt(e)
    if (!select || e.button) return
    e.preventDefault()
    toggle(select)
  }, true)
  let swiped = false
  document.addEventListener('touchstart', () => (swiped = false), { capture: true, passive: true })
  document.addEventListener('touchmove', () => (swiped = true), { capture: true, passive: true })
  document.addEventListener('touchend', (e) => {
    const select = selectAt(e)
    if (!select || swiped) return
    e.preventDefault()
    toggle(select)
  }, { capture: true, passive: false })
  document.addEventListener('pointerdown', (e) => {
    hideTip()
    if (menu && !menu.list.contains(e.target) && selectAt(e) !== menu.select) close()
  }, true)
  document.addEventListener('focusin', (e) => {
    if (menu && e.target !== menu.select) close()
  }, true)
  window.addEventListener('keydown', (e) => {
    hideTip()
    if (!menu) {
      if (e.target.matches?.('select') && ['ArrowDown', 'ArrowUp', ' ', 'Enter', 'F4'].includes(e.key)) {
        e.preventDefault()
        e.stopImmediatePropagation()
        if (!e.repeat) open(e.target)
      }
      return
    }
    if (e.key === 'Tab') return close()
    if (e.ctrlKey || e.metaKey) return
    e.preventDefault()
    e.stopImmediatePropagation()
    const end = menu.rows.length
    if (e.key === 'Escape') close()
    else if (e.key === 'Enter' || (e.key === ' ' && Date.now() - typedAt > 800)) pick(menu.active)
    else if (e.key === 'ArrowDown') point(step(menu.active, 1))
    else if (e.key === 'ArrowUp') point(step(menu.active, -1))
    else if (e.key === 'PageDown') point(step(menu.active, 8))
    else if (e.key === 'PageUp') point(step(menu.active, -8))
    else if (e.key === 'Home') point(step(-1, 1))
    else if (e.key === 'End') point(step(end, -1))
    else if (e.key.length === 1) search(e.key)
  }, true)

  // --- Short tips: hover hints and what is wrong with a field.
  let tip = null
  let wait = 0
  function hideTip() {
    clearTimeout(wait)
    tip?.node.remove()
    tip = null
  }
  function showTip(anchor, text, cls = '') {
    hideTip()
    if (!text || !anchor.isConnected) return
    const node = make('div', 'gameTip ' + cls, host(anchor))
    node.setAttribute('role', cls ? 'alert' : 'tooltip')
    node.textContent = text
    tip = { node, anchor }
    float(node)
    place(node, anchor, 7)
  }
  document.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'touch') return
    const node = e.target.closest?.('[data-tip]')
    if (tip?.node.classList.contains('bad') || (node && tip?.anchor === node)) return
    hideTip()
    if (node?.dataset.tip && !menu) wait = setTimeout(() => showTip(node, node.dataset.tip), 350)
  }, true)
  // Only moving through a window with Tab asks for a hint. A window that opens also focuses its first button.
  let tabbing = false
  document.addEventListener('keydown', (e) => (tabbing = e.key === 'Tab'), true)
  document.addEventListener('pointerdown', () => (tabbing = false), true)
  document.addEventListener('focusin', (e) => {
    if (tabbing && e.target.dataset?.tip && e.target.matches(':focus-visible') && !menu) showTip(e.target, e.target.dataset.tip)
  })
  document.addEventListener('focusout', hideTip)
  document.addEventListener('input', hideTip, true)

  const number = (n) => (+n).toLocaleString('vi-VN')
  function problem(field) {
    const v = field.validity
    if (v.customError) return field.validationMessage
    if (v.valueMissing) return field.type === 'number' ? 'Bạn chưa nhập số.' : 'Bạn chưa điền ô này.'
    if (v.rangeUnderflow) return 'Nhập từ ' + number(field.min) + ' trở lên.'
    if (v.rangeOverflow) return 'Nhập tối đa ' + number(field.max) + '.'
    if (v.stepMismatch) return 'Nhập số nguyên.'
    if (v.badInput) return 'Ô này chỉ nhận số.'
    return 'Thông tin chưa đúng.'
  }
  document.addEventListener('invalid', (e) => {
    e.preventDefault()
    const field = e.target
    if (field.form && field.form.querySelector(':invalid:not(fieldset)') !== field) return
    if (!field.form && document.activeElement !== field && tip?.node.classList.contains('bad')) return
    field.focus()
    field.scrollIntoView({ block: 'nearest' })
    showTip(field, problem(field), 'bad')
  }, true)

  const gone = (node) => !node.isConnected || !node.getClientRects().length
  const drop = () => {
    close()
    hideTip()
  }
  window.addEventListener('blur', drop)
  window.addEventListener('resize', drop)
  window.addEventListener('scroll', (e) => {
    if (menu && e.target.contains?.(menu.select)) close()
    if (tip && e.target.contains?.(tip.anchor)) hideTip()
  }, true)

  // --- Take over attributes that would make the browser draw a box.
  function adopt(node) {
    if (node.hasAttribute('title')) {
      const text = node.getAttribute('title')
      node.removeAttribute('title')
      node.dataset.tip = text
      // Icon buttons were named by their title.
      if (text && (node.dataset.named || (!node.hasAttribute('aria-label') && node.textContent.trim().length < 2))) {
        node.setAttribute('aria-label', text)
        node.dataset.named = '1'
      }
      if (tip?.anchor === node) text ? (tip.node.textContent = text) : hideTip()
    }
    if (node.matches('input:not([autocomplete], [type=password]), textarea:not([autocomplete])'))
      node.setAttribute('autocomplete', 'off')
    if (node.matches('select:not([aria-haspopup])')) {
      node.setAttribute('aria-haspopup', 'listbox')
      node.setAttribute('aria-expanded', 'false')
    }
  }
  const wanted = '[title], input, textarea, select'
  const scan = (root) => {
    if (root.nodeType !== 1) return
    if (root.matches(wanted)) adopt(root)
    root.querySelectorAll(wanted).forEach(adopt)
  }
  new MutationObserver((changes) => {
    for (const change of changes)
      if (change.type === 'attributes') change.target.hasAttribute('title') && adopt(change.target)
      else change.addedNodes.forEach(scan)
    // A refreshed page removes the field its popup belongs to.
    if (menu && (gone(menu.select) || menu.select.options.length !== menu.rows.length)) close()
    if (tip && gone(tip.anchor)) hideTip()
  }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['title'] })
  scan(document.documentElement)

  return { open, close, tip: showTip }
})()
