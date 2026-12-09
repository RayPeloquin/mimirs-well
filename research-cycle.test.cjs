const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process'),crypto=require('node:crypto'),{readText}=require('./scripts/test-text.cjs');
test('body cycle map connects every research stage and preserves classified failure controls',()=>{
 const map=readText('research-cycle.html');
 for(const p of ['scriptorium.html','orrery.html','guided-alchemy.html','dimensional-witness.html','equation-bench.html','test-queue.html','chronicle.html','ledger.html','combine.html','how-to-misread.html']){assert.ok(map.includes('href="'+p+'"'),p);assert.ok(readText(p).includes('href="research-cycle.html"'),p);}
 assert.ok(readText('index.html').includes('href="research-cycle.html"'));
 const b='research/chronicle/v2/',old=JSON.parse(readText(b+'error-controls-receipt.json'));
 for(const a of old.inputs)assert.equal(crypto.createHash('sha256').update(readText(b+a.file)).digest('hex'),a.sha256);
 const r=cp.spawnSync(process.execPath,[b+'error-controls.cjs'],{encoding:'utf8'});assert.equal(r.status,0,r.stderr);
 const actual=JSON.parse(r.stdout);const shape=x=>x.observations.map(({id,expected,exit_code,stdout,stderr,matched})=>({id,expected,exit_code,stdout,stderr,matched}));
 assert.deepEqual(shape(actual),shape(old));assert.equal(actual.observations.length,3);assert.ok(actual.observations.every(o=>o.exit_code===2&&o.matched&&o.stdout.status==='error'));
 const page=readText('chronicle.html');assert.ok(page.includes('17 / 17 reconstructed named mutants'));assert.ok(page.includes('Zero independent replications recorded'));assert.ok(page.includes('Same-author determinism check (historical outcome code preserved)'));assert.ok(!page.includes('<strong>supports-limited-check</strong>'));
});

test('research pages connect proposed plans, observed receipts, and Ledger records',()=>{
 const queue=readText('test-queue.html');
 const plan=id=>queue.match(new RegExp('<article class="queue-card" id="'+id+'"[\\s\\S]*?</article>'))?.[0];
 const skeptic=plan('test-numerical-check');
 assert.match(skeptic,/href="skeptic-divergence-ledger.html">Ledger: SKEPTIC-1/);
 assert.match(skeptic,/No observed run for this plan is recorded in the Chronicle/);
 const material=plan('test-material-balance');
 assert.match(material,/href="chronicle.html#run-test-material-balance"/);
 assert.match(material,/href="chronicle.html#accounting-002"/);
 assert.doesNotMatch(material,/No observed run/);
 assert.match(readText('orrery.html'),/href="skeptic-divergence-ledger.html">Ledger: SKEPTIC-1/);
});

test('evidence passport is reachable, credited and separated from independent validation',()=>{
 const page=readText('evidence-passport.html'), template=readText('evidence-passport-template.md');
 for(const path of ['research-cycle.html','test-queue.html','how-to-misread.html','sitemap.html'])assert.ok(readText(path).includes('href="evidence-passport.html"'),path);
 for(const value of ['https://github.com/sparkainlp-x','b34d9ac7f4302bb2dc9d4b7003dc1d7905096f4d','136f2584c8e81d31edbe418652eed1616cd498cd','79edb72c861fa487ec63e14f9d10d0a55525d513','AGPL-3.0-only','not our replication','evidence-passport-template.md'])assert.ok(page.includes(value),value);
 for(const value of ['Jean-Fran\u00e7ois Brisson','Before execution','After execution','Failure atlas','Contract vectors','baseline stronger','independent implementation','no automatic promotion'])assert.ok(template.includes(value),value);
});
