const test = require('node:test');
const assert = require('node:assert/strict');
const {familyIdsFor} = require('./research-families.js');
test('hearth is not a cardiac keyword', () => {
  for (const title of ['OREHEARTH — Geothermal concept', 'Hearth Cask']) {
    const ids = familyIdsFor(title);
    assert.ok(ids.includes('water-energy'));
    assert.ok(!ids.includes('clinical-care'));
  }
  assert.ok(familyIdsFor('Artificial Heart').includes('clinical-care'));
  assert.ok(familyIdsFor('HEARTSEED').includes('clinical-care'));
});
