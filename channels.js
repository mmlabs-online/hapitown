// Chat channels: residents talking, news from the town, or both. The choice stays on this browser.
const chatChannels = (() => {
  const KEY = 'hapitownChannel'
  const tabs = [
    ['talk', 'Cư dân', 'Chưa ai nói gì. Chào cả phố một câu nhé!'],
    ['town', 'Tin phố', 'Chưa có tin mới.'],
    ['all', 'Tất cả', 'Chưa có gì ở đây.'],
  ]
  let current = 'talk',
    seen = null
  try {
    const saved = localStorage.getItem(KEY)
    if (tabs.some(([key]) => key === saved)) current = saved
  } catch {}
  const shows = (m) => current === 'all' || townRules.chatChannel(m) === current
  const newest = (chat, key) => chat.reduce((n, m) => (townRules.chatChannel(m) === key ? Math.max(n, m.n || 0) : n), 0)

  // Returns whether the open channel has something new.
  function receive(chat) {
    const latest = { talk: newest(chat, 'talk'), town: newest(chat, 'town') }
    // What was said before logging in is not news.
    if (!seen) seen = { ...latest }
    let fresh = false
    for (const key of ['talk', 'town'])
      if (latest[key] > seen[key] && (current === 'all' || current === key)) {
        seen[key] = latest[key]
        fresh = true
      }
    paint(latest)
    return fresh
  }
  function paint(latest) {
    const host = $('chatTabs')
    host.hidden = false
    host.replaceChildren()
    for (const [key, label] of tabs) {
      const b = document.createElement('button')
      b.type = 'button'
      b.textContent = label
      b.setAttribute('aria-pressed', String(key === current))
      const waiting = key !== 'all' && latest[key] > seen[key]
      if (waiting) {
        b.append(document.createElement('i'))
        b.setAttribute('aria-label', label + ', có tin mới')
      }
      b.onclick = () => {
        pick(key)
        b.blur()
      }
      host.append(b)
    }
  }
  function pick(key) {
    if (key === current) return
    current = key
    try {
      localStorage.setItem(KEY, key)
    } catch {}
    receive(s.chat)
    drawLog(s.chat, true)
  }
  return {
    receive,
    shows,
    empty: () => tabs.find(([key]) => key === current)[2],
    // One's own words must be seen after sending them.
    speak() {
      if (current === 'town') pick('talk')
    },
  }
})()
