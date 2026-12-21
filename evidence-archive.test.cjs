const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {createHash} = require('node:crypto');
const {readText} = require('./scripts/test-text.cjs');
const manifest = JSON.parse(readText('evidence/manifest.json'));
const page = readText('evidence-archive.html');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');

test('archive keeps individual observations, their workflow provenance and missing originals distinct', () => {
  const runs = new Map(manifest.runs.map(r => [r.id, r]));
  assert.equal(runs.size, manifest.runs.length);
  const seen = new Set();
  for (const e of manifest.receipts) {
    assert.ok(!seen.has(e.artifact_id));
    seen.add(e.artifact_id);
    assert.equal(e.file, 'evidence/diogenes/'+e.artifact_id+'.json');
    const bytes = readText(e.file);
    assert.equal(sha(bytes), e.sha256);
    const obj = JSON.parse(bytes);
    assert.equal(obj.commit, runs.get(e.run_id).head_sha);
    assert.equal(obj.status,e.status);
    assert.equal(obj.observed_at,e.observed_at);
    assert.equal(obj.queue_sha256,e.queue_sha256);
    assert.equal(obj.discovery.reduce((n,d)=>n+d.candidates.length,0),e.candidate_count);
    assert.ok(page.includes('href="'+e.file+'"'));
    assert.match(e.zip_sha256,/^[a-f0-9]{64}$/);
  }
  assert.equal(fs.readdirSync('evidence/diogenes').length,seen.size);
  const run25=manifest.receipts.filter(e=>runs.get(e.run_id).run_number===25);
  assert.ok(run25.some(e=>e.status==='partial') && run25.some(e=>e.status==='completed'));
  for(const r of manifest.runs) assert.ok(page.includes('/actions/runs/'+r.id+'"'));
  assert.ok(seen.has(16786018892));
});
test('archive download and source hashes agree with published checksums',()=>{
  const zip=sha(fs.readFileSync('evidence/well-evidence.zip'));
  assert.ok(page.includes(zip));
  const list=readText('evidence/SHA256SUMS.txt');
  assert.ok(list.includes(zip+'  evidence/well-evidence.zip'));
  for(const [p,h] of Object.entries(manifest.support)){
    assert.equal(sha(readText(p)),h,p);
    assert.ok(list.includes(h+'  '+p));
  }
  for(const p of ['index.html','chronicle.html','diogenes-lantern.html','sitemap.html','sitemap.xml']){
    assert.ok(readText(p).includes('evidence-archive.html'),p);
  }
});
