const test = require('node:test');
const assert = require('node:assert/strict');
const {readText} = require('./scripts/test-text.cjs');
const {bucket} = require('./scripts/maturity.cjs');
const entries = require('./catalog.json');
const html = readText('maturity.html');

test('Maturity groups account for every project exactly once and keep review status separate', () => {
  const ids = [];
  for (const [,group,n,body] of html.matchAll(/<details class="(\w+)"[^>]*>\s*<summary><span class="amount">(\d+)<\/span>([\s\S]*?)<\/details>/g)) {
    const rows = [...body.matchAll(/<li data-status="(\w+)"[^>]*><a href="records\/([^"]+)\.html">/g)];
    assert.equal(rows.length,Number(n));
    for(const [,status,id] of rows) {
      const e=entries.find(e=>e.id===id);
      assert.equal(status,e.record_status);
      assert.equal(group,e.evidence_types.length===2?'both':e.evidence_types[0]);
      ids.push(id);
    }
  }
  assert.deepEqual(ids.sort(),entries.map(e=>e.id).sort());
  const tested=entries.filter(e=>e.evidence_types.some(t=>['numerical','software'].includes(t)));
  assert.ok(html.includes('<strong>'+tested.length+'</strong>Numerical work or software tests'));
  assert.equal(bucket({evidence_types:['software','numerical']}),'both');
  assert.throws(()=>bucket({evidence_types:['new']}),/Review evidence/);
});
test('Public dashboard keeps replication scoped and links to the catalog records without scripts',()=>{
  assert.match(html,/Catalog-wide replication status is unknown/);
  assert.match(html,/href="chronicle.html"/);
  for(const file of ['index.html','catalog.html','sitemap.html','evidence-archive.html']) assert.ok(readText(file).includes('href="maturity.html"'),file);
  for(const e of entries) assert.ok(html.includes('href="records/'+e.id+'.html"'));
});
