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
export const revealVideoName=name=>'./media/shard-'+name.toLowerCase()+'.mp4?v=7';

// Fusion peaks at 3.21 s, the central aperture opens at 3.65 s, and the inward electric sweep begins at 5.6 s.
export const GATEWAY_DURATION=7;
export const GATEWAY_HAPTICS=[90,130,95,145,120,160,150,150,180,180,220,180,240,190,270,220,290,200,320,120,530,170,470,170,420,190,650,190,560];
export const GATEWAY_VIDEO='./media/gateway-unlock.mp4?v=6';
export const isNewGatewayUnlock=(previous,result)=>result.kind==='unlock'&&!previous.unlocked&&result.state.unlocked;

// The inward sweep uses the portrait phone viewport, not the full desktop browser.
export const GATEWAY_OPEN_AT=3.65;
export const GATEWAY_SWEEP_AT=5.6;
const smoothstep=x=>{const v=Math.max(0,Math.min(1,x));return v*v*(3-2*v)};
export const gatewaySweep=t=>smoothstep((t-GATEWAY_SWEEP_AT)/(GATEWAY_DURATION-GATEWAY_SWEEP_AT));
