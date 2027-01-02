const assert = require('node:assert/strict')
const { kinds } = require('./landmark')
const quiz = require('./landmark-quiz')

assert.deepEqual(Object.keys(quiz).sort(), Object.keys(kinds).sort())
assert.equal(Object.keys(quiz).length, 23)

function checkText(value, limit, label) {
  assert.equal(typeof value, 'string', label)
  assert.ok(value.trim() && value.trim() === value, label)
  assert.ok(value.length <= limit, label + ' vượt ' + limit + ' ký tự')
  return value.normalize('NFC').toLowerCase().replace(/\s+/g, ' ')
}

const seen = new Set()
for (const [key, rows] of Object.entries(quiz)) {
  assert.ok(Array.isArray(rows), key)
  assert.equal(rows.length, 10, key)
  for (const [index, row] of rows.entries()) {
    const id = key + ' ' + (index + 1)
    assert.ok(Array.isArray(row) && row.length === 3, id)
    const [question, answers, explanation] = row
    const normalized = checkText(question, 110, id + ' câu hỏi')
    assert.ok(!seen.has(normalized), id + ' trùng câu hỏi')
    seen.add(normalized)
    assert.ok(Array.isArray(answers) && answers.length === 4, id)
    const options = Array.from(answers, a => checkText(a, 45, id + ' đáp án'))
    assert.equal(new Set(options).size, 4, id + ' trùng đáp án')
    checkText(explanation, 170, id + ' giải thích')
  }
}
assert.equal(seen.size, 230)
console.log('Đạt kiểm thử 23 địa danh và 230 câu hỏi')
