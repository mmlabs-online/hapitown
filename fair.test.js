const assert = require('node:assert/strict')
const create = require('./live')
const original = Date.now
let now = Date.parse('2026-03-01T09:00:00+07:00')
try {
  Date.now = () => now
  const api = create(null, () => {}, 'local-test')
  function join(name) {
    const { token } = api({ a: 'join', birth: '1999-03-03', name }).me
    return (a = 'poll', data = {}) => api({ a, token, ...data })
  }
  const gm = join('Nam')
  gm('gmLogin', { key: 'local-test' })
  assert.equal(gm().cfg.ringsTurns, 10)
  gm('config', { cfg: { ...gm().cfg, welcome: 0, ringsTurns: 4 } })
  const play = join('Mai')
  play('rent', { id: 6, room: 0, days: 2, version: play().lots.find(l => l.id === 6).version })
  play('move', { area: 9, x: 800, y: 400 })
  assert.throws(() => play('rings'), /đến gần/)
  play('move', { area: 9, x: 1370, y: 250 })
  const start = play().me.coins
  const R = require('./rules')
  // Finds a moment to stop the ring from side to side and one to throw, so that it falls on a given prize.
  function aim(want) {
    for (let from = now + 200; ; from += 20)
      for (let to = from + 120; to < from + 2700; to += 40)
        if (R.ringHit(from, to, play().me.stats[4]).peg === want) return [from, to]
  }
  function shoot(peg, turns, gain) {
    const [at, to] = aim(peg)
    now = to + 100
    const result = play('rings', { at, to })
    assert.equal(result.me.ringShot.peg, peg)
    assert.equal(result.turns.rings, turns)
    assert.equal(result.me.coins, start + gain)
    now += 1100
    return result
  }
  assert.throws(() => play('rings', {}))
  assert.throws(() => play('rings', { at: now - 20, to: now }), /Canh lại/)
  assert.equal(shoot(0, 3, 3).fairDay.rings.n, 3)
  assert.throws(() => { now -= 900; play('rings', { at: now - 500, to: now }) }, /Chờ vòng/)
  now += 900
  shoot(1, 2, 5)
  shoot(4, 1, 6)
  shoot(-1, 0, 6)
  assert.equal(shoot(0, 0, 6).fairMine.rings, 6)

  // The memory game: five ingredients earn the gift, longer lists only the day's record.
  function recall(n, wait = 600) {
    now += 20000
    const { seq } = play('challenge', { key: 'tea' }).challenge
    assert.equal(seq.length, R.fair.memoMost)
    assert(seq.every((x, i) => x !== seq[i - 1]))
    now += n * wait
    return play('attempt', { seq: seq.slice(0, n) })
  }
  const gifts = () => play().me.items.filter((o) => o.k === 'tea').length
  const before = gifts()
  assert.match(recall(4).feedback, /Nhớ đủ 5/)
  assert.equal(gifts(), before)
  const won = recall(7)
  assert.match(won.feedback, /Nhận/)
  assert.equal(gifts(), before + 1)
  assert.equal(won.fairDay.fair.n, 7)
  assert.equal(won.turns.fair, 4)
  assert.throws(() => recall(8, 10), /Xem hết/)
  now += 20000
  const wrong = play('challenge', { key: 'tea' }).challenge.seq.slice(0, 5)
  wrong[4] = (wrong[4] % 6) + 1
  now += 5000
  assert.match(play('attempt', { seq: wrong }).feedback, /Chưa nhớ/)

  // The quiz: one set a day, answers stay on the server until the pick.
  const bank = require('./trivia')
  const coins = play().me.coins
  let asked = play('trivia')
  for (let n = 0; n < 5; n++) {
    if (n) asked = play('trivia')
    const q = asked.trivia.now
    assert.equal(asked.me.trivia, undefined)
    assert(!('right' in q))
    const right = bank.find((x) => x[0] === q.question)[1][0]
    now += 3000
    const pick = q.answers.indexOf(right)
    const v = play('triviaPick', { pick: n === 1 ? (pick + 1) % 4 : pick })
    assert.equal(v.trivia.last.right, pick)
    assert.equal(v.trivia.right, n < 1 ? 1 : n)
    assert.throws(() => play('triviaPick', { pick }), /Chưa có câu hỏi/)
  }
  assert.equal(play().me.coins, coins + 4)
  assert.throws(() => play('trivia'), /Mai ghé/)
  now += 86400000
  assert.equal(play().turns.rings, 4)
  assert.deepEqual(play().fairDay, {})
  play('trivia')
  now += 30000
  assert.match(play('triviaPick', { pick: 0 }).feedback, /Hết giờ/)
  console.log('Rings, memory game, quiz, daily records and reset OK')
} finally {
  Date.now = original
}
