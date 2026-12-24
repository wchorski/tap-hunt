export const tags = [
 {id:'v7m2q', name:'Lumen', label:'Fragment 1', color:'#6bdcff', clueTitle:'Follow the stories.', clue:'Where a thousand worlds wait behind their spines, the Lumen fragment lies.'},
 {id:'x4r8c', name:'Echo', label:'Fragment 2', color:'#b79cff', clueTitle:'Follow the light.', clue:'Find the place where daylight enters, yet the world outside stays beyond your reach.'},
 {id:'k9p3s', name:'Ember', label:'Fragment 3', color:'#ffca80', clueTitle:'Follow the resonance.', clue:'Seek the object with no voice of its own, but which can make a room sing.'},
 {id:'z6n1w', name:'Gateway', label:'Final tag', color:'#d4b8ff', clueTitle:'The final threshold.', clue:'Look for the surface that returns your gaze, where the last signal waits nearby.'}
];
// An ordered list of unique tag IDs records identity as well as progress. A legacy
// count represents the first N fragments (the only valid order in earlier versions).
const fragments=tags.slice(0,3);
const normalizeId=id=>typeof id==='string'?id.trim().toLowerCase():'';
export const fresh=()=>({count:0,collected:[],unlocked:false});
export function sanitize(data){
 const legacyCount=Number.isInteger(data?.count)?Math.min(3,Math.max(0,data.count)):0;
 const source=Array.isArray(data?.collected)?data.collected:fragments.slice(0,legacyCount).map(t=>t.id);
 const collected=[...new Set(source.map(normalizeId).filter(id=>fragments.some(t=>t.id===id)))];
 return {count:collected.length,collected,unlocked:collected.length===3&&data?.unlocked===true};
}
export const isCollected=(data,id)=>sanitize(data).collected.includes(normalizeId(id));
// A chosen route can point to any missing shard, without collecting it.
export function availableStartingClues(data){
 const s=sanitize(data);return fragments.filter(t=>!s.collected.includes(t.id));
}
// Follow the selected clue if it is still missing; otherwise use the usual clue chain.
export function nextClue(data,preferredClue){
 const s=sanitize(data);
 if(s.count===3)return tags[3];
 const selected=availableStartingClues(s).find(t=>t.id===normalizeId(preferredClue));
 if(selected)return selected;
 const last=fragments.findIndex(t=>t.id===s.collected.at(-1));
 for(let offset=1;offset<=3;offset++){
   const t=fragments[(last+offset)%3];
   if(!s.collected.includes(t.id))return t;
 }
 return tags[3];
}
// Each fragment's first three sentences describe its own properties. The fourth
// is always the clue to a missing shard (or the Gateway, once all three are present).
const fragmentLore=[
 ['Born from the first light beyond the Gateway, Lumen illuminates what was once unseen. Its energy reveals hidden pathways between worlds.','With this fragment restored, the Gateway begins to awaken.'],
 ['Echo captures vibrations from an unseen dimension. Every pulse carries a memory of the Gateway before it shattered.','Its frequency draws the fragments closer together.'],
 ['Ember holds the heat of a star that once powered the Gateway. Its energy can bind Lumen and Echo into a single signature.','Its flame strengthens the Gateway as more signatures return.']
];
export function fragmentDescription(fragment,data){
 const index=fragments.findIndex(tag=>tag.id===fragment?.id);
 if(index<0)return null;
 const s=data===undefined?scan(fresh(),fragment.id).state:sanitize(data);
 const last=s.count===3?'With all three fragments restored, only the final lock remains.':fragmentLore[index][1];
 return {lore:fragmentLore[index][0]+' '+last,clue:nextClue(s).clue,clueId:nextClue(s).id};
}
export function scan(data,id){
 const s=sanitize(data),idx=tags.findIndex(t=>t.id===normalizeId(id));
 if(idx<0)return {state:s,message:'Unrecognized checkpoint.',kind:'error'};
 if(idx===3){
   if(s.count<3)return {state:s,message:'Gateway locked. Collect all three fragments first.',kind:'locked'};
   return {state:{...s,unlocked:true},message:s.unlocked?'Gateway already unlocked.':'Gateway unlocked! TapHunt complete.',kind:'unlock'};
 }
 const fragment=tags[idx];
 if(s.collected.includes(fragment.id))return {state:s,message:fragment.name+' is already in your inventory.',kind:'duplicate'};
 const collected=[...s.collected,fragment.id];
 return {state:{count:collected.length,collected,unlocked:false},message:fragment.name+' fragment collected!',kind:'collect',fragmentId:fragment.id};
}
// Preserve intentional demo mode; remove consumed checkpoint and referral tracking.
export function cleanPlayerUrl(href){
 const url=new URL(href);
 if(url.searchParams.has('tag'))url.searchParams.delete('start');
 for(const name of [...url.searchParams.keys()]){
   if(name==='tag'||name.toLowerCase().startsWith('utm_'))url.searchParams.delete(name);
 }
 return url.href;
}
