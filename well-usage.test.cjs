const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const { readText }=require('./scripts/test-text.cjs');
const source=readText('well-usage.js');
function simulate(page, options={}) {
  const requests=[], events={};
  const document={
    currentScript:{dataset:{page}},visibilityState:'visible',
    addEventListener:(name,handler)=>events[name]=handler,
    removeEventListener:name=>delete events[name],
    querySelector:()=>null,
    getElementById:()=>({getAttribute:()=> 'records/crucible.html'})
  };
  const context={URL,document,navigator:{},location:{origin:'https://raypeloquin.github.io',pathname:'/mimirs-well/'+page,search:'?q=secret',hash:'#private'},
    localStorage:{getItem:()=>null},fetch:(url,opts)=>{requests.push({url,opts});return Promise.resolve();}, ...options};
  vm.runInNewContext(source.replace(/const site = '[^']*';/,"const site = 'test-only';"),context);
  function click(id,href=null) {
    events.click({isTrusted:true,target:{closest:()=>({id,getAttribute:()=>href})}});
  }
  return {requests,events,click};
}
test('Usage counts public page names and distinct actions without text, credentials or referrers',()=>{
  const {requests,events,click}=simulate('index.html');
  events['well-record-opened']();
  click('','records/crucible.html');
  click('','records/private.html?q=secret');
  click('','https://private.example/');
  click('load-more');
  click('load-more');
  assert.deepEqual(requests.map(r=>r.url.searchParams.get('p')),['/mimirs-well/','well-visit','project-crucible','projects-show-more']);
  for(const {url,opts} of requests){
    assert.equal(url.hostname,'test-only.goatcounter.com');
    // Fetch rejects no-cors with any redirect mode other than follow.
    const request=new Request(url,opts);
    assert.equal(request.mode,'no-cors');
    assert.equal(request.redirect,'follow');
    assert.equal(opts.credentials,'omit');
    assert.equal(opts.referrerPolicy,'no-referrer');
    assert.doesNotMatch(url.href,/secret|private/);
  }
  const bench=simulate('combine.html');
  assert.equal(bench.requests[1].url.searchParams.get('p'),'well-visit');
  assert.equal(bench.requests[1].url.searchParams.get('e'),'1');
  bench.click('download');
  assert.equal(bench.requests[2].url.searchParams.get('p'),'bench-download-brief');
  assert.equal(bench.requests[2].url.searchParams.get('e'),'1');
  const catalog=simulate('catalog.html');
  catalog.events.input({isTrusted:true,target:{matches:()=>true,value:'private'}});
  assert.equal(catalog.requests[2].url.searchParams.get('p'),'catalog-filter');
});
test('Usage skips privacy signals, opted out browsers, offline copies and automation',()=>{
  for(const option of [{navigator:{doNotTrack:'1'}},{navigator:{globalPrivacyControl:true}},
    {navigator:{webdriver:true}},{localStorage:{getItem:()=> 'yes'}},{localStorage:null},
    {location:{origin:'file:'}},{location:{origin:'https://raypeloquin.github.io',pathname:'/other/'}}])
    assert.equal(simulate('index.html',option).requests.length,0);
});
test('The notebook, worksheet, privacy controls and static records never load the counter',()=>{
  for(const f of ['scriptorium.html','scriptorium-notebook.html','test-worksheet.html','legal.html',
    ...fs.readdirSync('records').filter(f=>f.endsWith('.html')).map(f=>'records/'+f)])
    assert.ok(!readText(f).includes('well-usage.js'),f);
  for(const f of ['index.html','catalog.html','maturity.html','combine.html','equation-bench.html','evidence-archive.html'])
    assert.equal(readText(f).replace(/\?v=[a-f0-9]{12}/g,'').split('src="well-usage.js" data-page="'+f+'"').length,2);
});
