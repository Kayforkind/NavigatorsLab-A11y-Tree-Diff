const test = require('node:test'), assert = require('node:assert/strict');
const { SPEC, run } = require('./logic.js'), sample = require('./sample.json');
test('T134 catches stripped accessible names, role demotion, and tabIndex lockout', () => {
  const r = run(sample.input);
  assert.equal(r.case.gate, 'Blocked');
  assert.ok(r.findings.length >= 4);
});
test('T134 preserved semantic tree reaches Ready', () => { assert.equal(run(SPEC.presets[1].input).case.gate, 'Ready'); });
test('T134 rejects empty trees', () => { assert.throws(() => run(null)); assert.throws(() => run({ before: '', after: 'a|button|ok||0' })); });
test('T134 exposes its catalog case gate', () => {
  const r = run(sample.input);
  assert.equal(r.case.id, SPEC.case.id);
  assert.equal(r.case.gate, r.metrics.find(m => m.label === 'Case gate').value);
  assert.equal(r.case.acceptance.length, 3);
});
