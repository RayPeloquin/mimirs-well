'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {readText}=require('./scripts/test-text.cjs');
const html=readText('childrens-hospitals.html');
const catalog=new Map(JSON.parse(readText('catalog.json')).map(x=>[x.id,x]));
test('Hospital resource hub distinguishes reviewed records from pending titles and excludes held records',()=>{
 const [reviewed,pending]=html.split('<section id="pending">');
 for(const [part,status] of [[reviewed,'expanded'],[pending,'pending_review']]){
  const ids=[...part.matchAll(/href="records\/([^"]+)\.html"/g)].map(m=>m[1]);
  assert.ok(ids.length>0);
  assert.equal(ids.length,new Set(ids).size);
  for(const id of ids){assert.equal(catalog.get(id)?.record_status,status,id);assert.equal(catalog.get(id)?.publication_hold,'none',id);assert.ok(fs.existsSync('records/'+id+'.html'),id);}
 }
 assert.match(html,/No pediatric clinical validation/);
 assert.doesNotMatch(html,/<script|<form/);
 for(const f of ['index.html','sitemap.html','sitemap.xml']) assert.match(readText(f),/childrens-hospitals\.html/);
});
