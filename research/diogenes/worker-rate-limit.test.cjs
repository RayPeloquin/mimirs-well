'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {discover}=require('./worker.cjs');
const topic={lane:'assigned',id:'test',query:'test'};
const now=new Date('2026-12-09T00:00:00Z');
const success={ok:true,status:200,json:async()=>({message:{items:[]}})};
const throttled=value=>({ok:false,status:429,headers:{get:()=>value}});
async function trial(responses){
 const delays=[];let calls=0;
 const result=await discover(topic,now,async()=>responses[calls++],async ms=>{delays.push(ms);});
 return {result,delays,calls};
}
test('429 with no Retry-After retries once after bounded delay',async()=>{
 const {result,delays,calls}=await trial([throttled(null),success]);
 assert.equal(result.status,'metadata retrieved');assert.deepEqual(delays,[2000]);assert.equal(calls,2);
});
test('429 honors longer Retry-After',async()=>{
 const {result,delays,calls}=await trial([throttled('5'),success]);
 assert.equal(result.status,'metadata retrieved');assert.deepEqual(delays,[5000]);assert.equal(calls,2);
});
test('429 exceeding budget remains unavailable without another request',async()=>{
 const {result,delays,calls}=await trial([throttled('60')]);
 assert.equal(result.status,'unavailable');assert.equal(result.error,'HTTP 429');assert.deepEqual(delays,[]);assert.equal(calls,1);
});
test('repeated 429 stops after one retry',async()=>{
 const {result,delays,calls}=await trial([throttled(null),throttled(null)]);
 assert.equal(result.status,'unavailable');assert.deepEqual(delays,[2000]);assert.equal(calls,2);
});
test('non-429 failures are not retried',async()=>{
 const {result,delays,calls}=await trial([{ok:false,status:403}]);
 assert.equal(result.status,'unavailable');assert.equal(result.error,'HTTP 403');assert.deepEqual(delays,[]);assert.equal(calls,1);
});
test('malformed Retry-After defers rather than guessing',async()=>{
 const {result,delays,calls}=await trial([throttled('invalid')]);
 assert.equal(result.status,'unavailable');assert.deepEqual(delays,[]);assert.equal(calls,1);
});
test('valid HTTP-date exceeding budget defers',async()=>{
 const {result,delays,calls}=await trial([throttled('Wed, 09 Dec 2099 00:00:00 GMT')]);
 assert.equal(result.status,'unavailable');assert.deepEqual(delays,[]);assert.equal(calls,1);
});
