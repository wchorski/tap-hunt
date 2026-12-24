export const tags = [
 {id:'v7m2q', name:'Lumen', label:'Fragment 1', color:'#6bdcff', clueTitle:'The signal begins.', clue:'Where a thousand worlds wait behind their spines, your first fragment lies.'},
 {id:'x4r8c', name:'Echo', label:'Fragment 2', color:'#b79cff', clueTitle:'Follow the light.', clue:'Find the place where daylight enters, yet the world outside stays beyond your reach.'},
 {id:'k9p3s', name:'Ember', label:'Fragment 3', color:'#ffca80', clueTitle:'Follow the resonance.', clue:'Seek the object with no voice of its own, but which can make a room sing.'},
 {id:'z6n1w', name:'Gateway', label:'Final tag', color:'#d4b8ff', clueTitle:'The final threshold.', clue:'Look for the surface that returns your gaze. The last signal is waiting nearby.'}
];
export const fresh=()=>({count:0,unlocked:false});
export function sanitize(data){const count=Number.isInteger(data?.count)?Math.min(3,Math.max(0,data.count)):0;return {count,unlocked:count===3&&data?.unlocked===true}}
export function scan(data,id) {
 const s=sanitize(data), normalizedId=typeof id==='string'?id.trim().toLowerCase():'';
 const idx=tags.findIndex(t=>t.id===normalizedId);
 if(idx<0)return {state:s,message:'Unrecognized checkpoint.',kind:'error'};
 if(idx===3) {
   if(s.count<3)return {state:s,message:'Gateway locked. Collect all three fragments first.',kind:'locked'};
   return {state:{count:3,unlocked:true},message:s.unlocked?'Gateway already unlocked.':'Gateway unlocked! TapHunt complete.',kind:'unlock'};
 }
 if(idx<s.count)return {state:s,message:tags[idx].name+' is already in your inventory.',kind:'duplicate'};
 if(idx>s.count)return {state:s,message:'This fragment is not ready. Follow your current clue first.',kind:'locked'};
 return {state:{count:s.count+1,unlocked:false},message:tags[idx].name+' fragment collected!',kind:'collect'};
}

// Preserve intentional demo mode; remove consumed checkpoint and referral tracking.
export function cleanPlayerUrl(href){
 const url=new URL(href);
 for(const name of [...url.searchParams.keys()]){
   if(name==='tag'||name.toLowerCase().startsWith('utm_'))url.searchParams.delete(name);
 }
 return url.href;
}
