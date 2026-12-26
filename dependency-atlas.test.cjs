const test = require('node:test');
const assert = require('node:assert/strict');
const { readText } = require('./scripts/test-text.cjs');
const { withNavigation } = require('./scripts/site-navigation.cjs');
const atlas = require('./scripts/dependency-atlas.cjs');
const catalog = require('./catalog.json');
const graph = require('./orrery.json');
const file = 'dependency-atlas.html';
test('Atlas regenerates with one directory entry per record and complete profile links', () => {
 const html = readText(file);
 assert.equal(html, withNavigation(file,atlas(catalog,graph)));
 assert.equal(html.split('<li data-state=').length-1,catalog.length);
 for(const [,id] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes('id="'+id+'"'),id);
 for(const r of catalog.filter(x=>x.publication_hold!=='none')) {
   assert.ok(html.includes('<li data-state="Excluded"><a href="records/'+r.id+'.html"'));
   assert.ok(!html.includes('id="p-'+r.id+'"'));
 }
});
test('A new hold on a mapped record blocks stale reuse',()=>{
 const changed = catalog.map(r=>r.id==='ghostglass'?{...r,publication_hold:'review_watch'}:r);
 assert.throws(()=>atlas(changed,graph),/Review Atlas profile/);
});
