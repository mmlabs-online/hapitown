// Who is signed in, and which resident belongs to whom. Server only: nothing here is sent to a browser.
// An account is one person. Its keys are the ids given by each sign-in provider, never the e-mail alone.
const crypto = require('node:crypto')
const DAY = 86400000
// Only the hash of a session is kept, so a copy of the town file signs nobody in.
const hash = (text) => crypto.createHash('sha256').update(text).digest('hex')
const device = (agent = '') => {
  const pick = (list) => list.find(([, r]) => r.test(agent))?.[0]
  return [
    pick([['Edge', /Edg\//], ['Cốc Cốc', /coc_coc/i], ['Opera', /OPR\//], ['Firefox', /Firefox|FxiOS/], ['Chrome', /Chrome|CriOS/], ['Safari', /Safari/]]) || 'Trình duyệt',
    pick([['iPhone', /iPhone/], ['iPad', /iPad/], ['Android', /Android/], ['Windows', /Windows/], ['Mac', /Mac OS/], ['Linux', /Linux/]]),
  ].filter(Boolean).join(' · ')
}
module.exports = function accounts(book, persist, days = 7) {
  book.list ||= []
  book.sessions ||= {}
  book.seq ||= 0
  const life = days * DAY
  const byId = (id) => book.list.find((x) => x.id === id)
  function sweep(now) {
    for (const [key, x] of Object.entries(book.sessions)) if (x.end <= now) delete book.sessions[key]
  }
  // who: { issuer, sub, email, owner }, already checked by the provider.
  function enter(who, agent, now = Date.now()) {
    sweep(now)
    let one = book.list.find((x) => x.keys[who.issuer] === who.sub)
    // The same checked address from another provider is the same person. From the same provider it is
    // somebody new who was given an old address, and must not get the old character.
    if (!one) {
      one = book.list.find((x) => x.email === who.email && !x.keys[who.issuer])
      if (one) one.keys[who.issuer] = who.sub
    }
    if (!one) book.list.push((one = { id: ++book.seq, keys: { [who.issuer]: who.sub }, resident: 0, at: now }))
    one.email = who.email
    one.owner = !!who.owner
    const secret = crypto.randomBytes(32).toString('base64url')
    book.sessions[hash(secret)] = { account: one.id, start: now, seen: now, end: now + life, device: device(agent) }
    persist()
    return secret
  }
  function find(secret, now = Date.now()) {
    const key = secret && hash(secret), session = key && Object.hasOwn(book.sessions, key) && book.sessions[key]
    if (!session || session.end <= now) return null
    const one = byId(session.account)
    if (!one) return null
    session.seen = now
    return {
      email: one.email,
      owner: one.owner,
      get resident() { return one.resident },
      taken: (id) => book.list.some((x) => x.resident === id),
      // One account per resident and one resident per account.
      take(id) {
        for (const x of book.list) if (x.resident === id) x.resident = 0
        one.resident = id
      },
      devices: () =>
        Object.entries(book.sessions)
          .filter(([, x]) => x.account === one.id && x.end > now)
          .map(([k, x]) => ({ device: x.device, seen: x.seen, end: x.end, here: k === key }))
          .sort((a, b) => b.here - a.here || b.seen - a.seen),
      leave() {
        delete book.sessions[key]
        persist()
      },
      leaveOthers() {
        for (const [k, x] of Object.entries(book.sessions)) if (x.account === one.id && k !== key) delete book.sessions[k]
        persist()
      },
    }
  }
  return { enter, find, life }
}
module.exports.device = device
