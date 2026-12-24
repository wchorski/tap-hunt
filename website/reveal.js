// Vibrate for the full five-second shard cinematic when the browser allows it.
export const REVEAL_DURATION=5;
export const SHARD_HAPTICS=[5000];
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
// Two-second motor pulses, separated by 150 ms rests, finish exactly at 7 s.
export const GATEWAY_HAPTICS=[2000,150,2000,150,2000,150,550];
export const GATEWAY_VIDEO='./media/gateway-unlock.mp4?v=6';
// Animated-image copies provide auto playback even when HTML video autoplay is refused.
export const fallbackRevealName=(name,gateway=false)=>gateway?'./media/gateway-unlock.webp?v=8':'./media/shard-'+name.toLowerCase()+'.webp?v=8';
export const isNewGatewayUnlock=(previous,result)=>result.kind==='unlock'&&!previous.unlocked&&result.state.unlocked;

// The inward sweep uses the portrait phone viewport, not the full desktop browser.
export const GATEWAY_OPEN_AT=3.65;
export const GATEWAY_SWEEP_AT=5.6;
const smoothstep=x=>{const v=Math.max(0,Math.min(1,x));return v*v*(3-2*v)};
export const gatewaySweep=t=>smoothstep((t-GATEWAY_SWEEP_AT)/(GATEWAY_DURATION-GATEWAY_SWEEP_AT));
