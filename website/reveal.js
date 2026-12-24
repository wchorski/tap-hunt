// The final, stronger pulse aligns with the shard seating at 4.4 seconds.
export const REVEAL_DURATION=5;
export const SHARD_HAPTICS=[70,130,90,130,110,160,130,170,150,180,160,200,190,210,220,240,180,320,140,340,160,350,140,230,330];
export function remainingVibration(elapsedMs,pattern=SHARD_HAPTICS){
 let offset=Math.max(0,elapsedMs);
 for(let i=0;i<pattern.length;i++){
  if(offset>=pattern[i]){offset-=pattern[i];continue}
  const remaining=[Math.max(1,Math.round(pattern[i]-offset)),...pattern.slice(i+1)];
  return i%2?[0,...remaining]:remaining;
 }
 return [];
}
export const revealVideoName=name=>'./media/shard-'+name.toLowerCase()+'.mp4?v=3';

// Stronger pulses at the start of the portal opening (4.28 s) and throughout the finale.
export const GATEWAY_DURATION=7;
export const GATEWAY_HAPTICS=[100,160,100,180,120,180,120,220,160,200,180,180,200,180,240,260,300,300,390,510,470,210,450,200,720,280,390];
export const GATEWAY_VIDEO='./media/gateway-unlock.mp4?v=4';
export const isNewGatewayUnlock=(previous,result)=>result.kind==='unlock'&&!previous.unlocked&&result.state.unlocked;
