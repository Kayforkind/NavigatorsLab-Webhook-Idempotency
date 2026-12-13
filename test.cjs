const test = require('node:test'), assert = require('node:assert/strict');
const { SPEC, run } = require('./logic.js'), sample = require('./sample.json');
test('T146 blocks duplicate side effects, unsigned 2xx, skew, and stale overwrite', () => { const r = run(sample.input); assert.equal(r.case.gate, 'Blocked'); assert.ok(r.findings.length >= 4); });
test('T146 hardened webhook handler reaches Ready', () => { assert.equal(run(SPEC.presets[1].input).case.gate, 'Ready'); });
test('T146 rejects malformed input', () => { assert.throws(() => run(null)); assert.throws(() => run('')); });
test('T146 exposes its catalog case gate', () => { const r = run(sample.input); assert.equal(r.case.id, SPEC.case.id); assert.equal(r.case.gate, r.metrics.find(m => m.label === 'Case gate').value); assert.equal(r.case.acceptance.length, 3); });
