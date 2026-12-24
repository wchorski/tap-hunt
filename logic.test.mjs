import assert from 'node:assert/strict';
import {scan,fresh,tags,sanitize,cleanPlayerUrl,nextClue,fragmentDescription,availableStartingClues} from './website/logic.js';
const fragments=tags.slice(0,3);
const orders=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
for(const order of orders){
 let s=fresh();
 for(const index of order){
  assert.equal(scan(s,tags[3].id).kind,'locked');
  assert.deepEqual(scan(s,tags[3].id).state,s);
  const result=scan(s,tags[index].id);
  assert.equal(result.kind,'collect');
  assert.equal(result.fragmentId,tags[index].id);
  s=result.state;
  assert.equal(s.unlocked,false);
  assert.deepEqual(s.collected,order.slice(0,s.count).map(i=>tags[i].id));
  assert.equal(scan(s,tags[index].id).kind,'duplicate');
  assert.deepEqual(scan(s,tags[index].id).state,s);
  const next=nextClue(s);
  assert.equal(next.id===tags[3].id,s.count===3);
  assert.ok(!s.collected.includes(next.id));
  const description=fragmentDescription(tags[index],s);
  assert.equal((description.lore.match(/\./g)||[]).length,3);
  assert.equal((description.clue.match(/\./g)||[]).length,1);
  assert.ok(description.lore.includes(tags[index].name));
  assert.equal(description.clue,next.clue);
  assert.equal(description.clueId,next.id);
  assert.equal(description.lore.includes('only the final lock remains'),s.count===3);
 }
 assert.equal(s.count,3);
 assert.equal(scan(s,tags[3].id).state.unlocked,true);
 assert.deepEqual(scan(s,'invalid').state,s);
}
assert.deepEqual(sanitize({count:2,unlocked:true}),{count:2,collected:fragments.slice(0,2).map(t=>t.id),unlocked:false});
assert.deepEqual(sanitize({count:3,collected:['K9P3S','k9p3s','invalid','z6n1w'],unlocked:true}),{count:1,collected:['k9p3s'],unlocked:false});
assert.equal(nextClue(fresh()).id,tags[0].id);
assert.equal(scan(fresh(),' V7M2Q ').kind,'collect');
assert.equal(scan({count:1},' X4R8C ').kind,'collect');
assert.equal(scan(fresh(),null).kind,'error');
assert.equal(fragmentDescription(tags[3]),null);
console.log('All six fragment orders, duplicate prevention, dynamic clues, and migration passed.');

const {remainingVibration,SHARD_HAPTICS,revealVideoName,REVEAL_DURATION}=await import('./website/reveal.js');
assert.deepEqual(remainingVibration(0),SHARD_HAPTICS);
assert.deepEqual(SHARD_HAPTICS,[5000]);
assert.deepEqual(remainingVibration(100),[4900]);
assert.deepEqual(remainingVibration(4999),[1]);
assert.deepEqual(remainingVibration(5000),[]);
assert.equal(revealVideoName('Lumen'),'./media/shard-lumen.mp4?v=7');
assert.equal(revealVideoName('Echo'),'./media/shard-echo.mp4?v=7');
assert.equal(revealVideoName('Ember'),'./media/shard-ember.mp4?v=7');
assert.equal(REVEAL_DURATION,5);
assert.equal(SHARD_HAPTICS.reduce((a,b)=>a+b,0),REVEAL_DURATION*1000);
console.log('Reveal video and haptic timing tests passed.');

assert.equal(cleanPlayerUrl('https://taphunt.thezenithcreative.com/?utm_source=chatgpt.com'),'https://taphunt.thezenithcreative.com/');
assert.equal(cleanPlayerUrl('https://taphunt.thezenithcreative.com/?tag=x4r8c&utm_source=chatgpt.com'),'https://taphunt.thezenithcreative.com/');
assert.equal(cleanPlayerUrl('https://taphunt.thezenithcreative.com/?demo=1&utm_medium=referral'),'https://taphunt.thezenithcreative.com/?demo=1');
console.log('Clean URL tests passed.');

const {GATEWAY_DURATION,GATEWAY_HAPTICS,GATEWAY_VIDEO,isNewGatewayUnlock,gatewaySweep,GATEWAY_OPEN_AT,GATEWAY_SWEEP_AT,fallbackRevealName}=await import('./website/reveal.js');
assert.equal(GATEWAY_DURATION,7);
assert.equal(GATEWAY_VIDEO,'./media/gateway-unlock.mp4?v=6');
assert.equal(GATEWAY_HAPTICS.reduce((a,b)=>a+b,0),7000);
assert.deepEqual(GATEWAY_HAPTICS,[2000,150,2000,150,2000,150,550]);
assert.deepEqual(remainingVibration(2000,GATEWAY_HAPTICS),[0,150,2000,150,2000,150,550]);
assert.deepEqual(remainingVibration(2100,GATEWAY_HAPTICS),[0,50,2000,150,2000,150,550]);
assert.deepEqual(remainingVibration(3650,GATEWAY_HAPTICS),[500,150,2000,150,550]);
assert.deepEqual(remainingVibration(7000,GATEWAY_HAPTICS),[]);
let incomplete={count:2,unlocked:false},ready={count:3,unlocked:false},done={count:3,unlocked:true};
assert.equal(isNewGatewayUnlock(incomplete,scan(incomplete,tags[3].id)),false);
assert.equal(isNewGatewayUnlock(ready,scan(ready,tags[3].id)),true);
assert.equal(isNewGatewayUnlock(done,scan(done,tags[3].id)),false);
assert.equal(GATEWAY_OPEN_AT,3.65);
assert.equal(GATEWAY_SWEEP_AT,5.6);
assert.equal(gatewaySweep(5.59),0);
assert.ok(Math.abs(gatewaySweep(6.3)-.5)<1e-6);
assert.equal(gatewaySweep(7),1);
assert.deepEqual(remainingVibration(6450,GATEWAY_HAPTICS),[550]);
for(const tag of tags.slice(0,3)){assert.equal(fallbackRevealName(tag.name),'./media/shard-'+tag.name.toLowerCase()+'.webp?v=8')}
assert.equal(fallbackRevealName('Gateway',true),'./media/gateway-unlock.webp?v=8');
console.log('Final reveal timing, electric sweep and unlock eligibility tests passed.');


// QR intro allows choosing a missing clue; choosing never awards a fragment.
assert.deepEqual(availableStartingClues(fresh()).map(t=>t.id),tags.slice(0,3).map(t=>t.id));
for(const selected of tags.slice(0,3)){
 const initial=fresh();assert.equal(nextClue(initial,selected.id).id,selected.id);
 assert.equal(initial.count,0);
 const acquired=scan(initial,selected.id).state;
 assert.equal(availableStartingClues(acquired).length,2);
 assert.notEqual(nextClue(acquired,selected.id).id,selected.id);
}
assert.equal(nextClue(fresh(),tags[3].id).id,tags[0].id);
assert.equal(availableStartingClues({count:3}).length,0);
assert.equal(nextClue({count:3},tags[1].id).id,tags[3].id);
assert.equal(cleanPlayerUrl('https://taphunt.thezenithcreative.com/?start=1&utm_source=chatgpt.com'),'https://taphunt.thezenithcreative.com/?start=1');
assert.equal(cleanPlayerUrl('https://taphunt.thezenithcreative.com/?start=1&tag=k9p3s'),'https://taphunt.thezenithcreative.com/');
console.log('Entrance clue selection, preserved progress, and start URL passed.');
