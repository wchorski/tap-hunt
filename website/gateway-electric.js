import {gatewaySweep,GATEWAY_OPEN_AT,GATEWAY_SWEEP_AT} from './reveal.js?v=7';
const TAU=Math.PI*2;
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
// Continuous wave functions and short forks rather than random strobing.
const triangle=x=>2*Math.abs(2*(x-Math.floor(x+.5)))-1;
const noise=(u,t,seed)=>triangle(u*9+t*.85+seed)*.43+triangle(u*23-t*1.18+seed*1.7)*.30+Math.sin(u*TAU*37+t*5+seed*3)*.27;
const colors=['93,231,255','188,139,255','255,190,97'];
function trace(ctx,l,t,r,b,amp,time,seed){
 const coords=[[l,t,r,t],[r,t,r,b],[r,b,l,b],[l,b,l,t]];
 ctx.beginPath();ctx.moveTo(l,t);
 for(let j=0;j<4;j++){
  const [x0,y0,x1,y1]=coords[j],dx=x1-x0,dy=y1-y0,len=Math.hypot(dx,dy);
  const nx=len?dy/len:0,ny=len?-dx/len:0,steps=Math.max(3,Math.ceil(len/9));
  for(let i=1;i<=steps;i++){
   const u=i/steps,fade=Math.sin(Math.PI*u),jitter=noise(u,time,seed+j*17)*amp*fade;
   ctx.lineTo(x0+dx*u+nx*jitter,y0+dy*u+ny*jitter);
  }
 }
 ctx.closePath();
}
function strokeFrame(ctx,w,h,inset,amp,time,alpha,seed,thickness){
 const l=8+(w/2-9)*inset,r=w-l,t=8+(h/2-9)*inset,b=h-t;
 const tint=ctx.createLinearGradient(l,t,r,b);
 tint.addColorStop(0,'rgba('+colors[0]+','+alpha+')');
 tint.addColorStop(.48,'rgba('+colors[1]+','+alpha+')');
 tint.addColorStop(1,'rgba('+colors[2]+','+alpha+')');
 trace(ctx,l,t,r,b,Math.min(amp,(r-l)*.22,(b-t)*.22),time,seed);
 ctx.lineJoin='round';ctx.lineCap='round';
 ctx.shadowColor='#86a4ff';ctx.shadowBlur=20*alpha;
 ctx.strokeStyle=tint;ctx.lineWidth=thickness*4.6;ctx.globalAlpha=.20;ctx.stroke();
 ctx.lineWidth=thickness*1.8;ctx.globalAlpha=.85;ctx.stroke();
 ctx.shadowBlur=0;ctx.lineWidth=Math.max(.7,thickness*.66);ctx.strokeStyle='rgba(238,252,255,'+(alpha*.94)+')';ctx.globalAlpha=1;ctx.stroke();
 return {l,t,r,b};
}
// Portrait phone-stage canvas: sync to video currentTime, so the sweep pauses during buffering.
export function paintElectricity(canvas,time){
 const rect=canvas.getBoundingClientRect(),w=rect.width,h=rect.height;
 if(!w||!h)return;
 const d=Math.min(globalThis.devicePixelRatio||1,2);
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
 const ctx=canvas.getContext('2d');if(!ctx)return;
 ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);ctx.globalAlpha=1;
 const gain=smooth((time-.15)/1.3);
 const portal=smooth((time-GATEWAY_OPEN_AT)/1.9);
 const sweep=gatewaySweep(time);
 if(!gain)return;
 const outerAlpha=gain*(.59+.39*portal);
 // Spectral bloom around every edge of the portrait phone stage, independent of the surrounding desktop browser.
 const depth=Math.min(w,h)*(.035+.04*portal);
 const glow=(x0,y0,x1,y1,col)=>{
  const g=ctx.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'rgba('+col+','+(.27*outerAlpha)+')');g.addColorStop(1,'rgba('+col+',0)');return g;
 };
 ctx.fillStyle=glow(0,0,depth,0,colors[0]);ctx.fillRect(0,0,depth,h);
 ctx.fillStyle=glow(w,0,w-depth,0,colors[1]);ctx.fillRect(w-depth,0,depth,h);
 ctx.fillStyle=glow(0,0,0,depth,colors[1]);ctx.fillRect(0,0,w,depth);
 ctx.fillStyle=glow(0,h,0,h-depth,colors[2]);ctx.fillRect(0,h-depth,w,depth);
 // The original edge remains charged as the aperture opens, with gradual undulation.
 const outer=strokeFrame(ctx,w,h,0,8+6*portal,time,outerAlpha,1,1.65+portal*.90);
 // Branching arcs run inwards from the energized perimeter.
 for(let side=0;side<4;side++){
  const vertical=side%2===1;
  for(let j=0;j<4;j++){
   const u=(j+.5)/4+.025*Math.sin(time*1.7+j+side);
   const x=vertical?(side===1?outer.r:outer.l):outer.l+(outer.r-outer.l)*u;
   const y=vertical?outer.t+(outer.b-outer.t)*u:(side===0?outer.t:outer.b);
   const nx=vertical?(side===1?-1:1):0,ny=vertical?0:(side===0?1:-1);
   const len=(18+32*portal)*(0.7+.3*Math.sin(time*2+j*1.8+side));
   ctx.beginPath();ctx.moveTo(x,y);
   for(let k=1;k<=4;k++){const a=k/4,wiggle=noise(a,time,j+side*12)*6;ctx.lineTo(x+nx*len*a+ny*wiggle,y+ny*len*a+nx*wiggle)}
   ctx.strokeStyle='rgba('+colors[(side+j)%3]+','+(outerAlpha*.85)+')';ctx.lineWidth=1+portal*.4;ctx.shadowBlur=8;ctx.shadowColor='#ae96ff';ctx.stroke();ctx.shadowBlur=0;
  }
 }
 if(time<GATEWAY_SWEEP_AT)return;
 // After the portal reaches full scale, a growing veil of charged plasma pushes the
 // bright electric boundary inward from the outer screen edges to the very center.
 const l=w*.5*sweep,t=h*.5*sweep,r=w-l,b=h-t;
 const veil=ctx.createLinearGradient(0,0,w,h);
 veil.addColorStop(0,'rgba(9,27,43,'+(.63+.30*sweep)+')');
 veil.addColorStop(.48,'rgba(19,11,41,'+(.68+.27*sweep)+')');
 veil.addColorStop(1,'rgba(29,15,33,'+(.60+.34*sweep)+')');
 ctx.beginPath();ctx.rect(0,0,w,h);ctx.rect(l,t,r-l,b-t);ctx.fillStyle=veil;ctx.fill('evenodd');
 // A second sweeping echo follows the active front to convey a thick, flowing charge.
 const tail=Math.max(0,sweep-.12*(1-sweep));
 strokeFrame(ctx,w,h,tail,8+12*sweep,time,.50+.28*sweep,8,2.5+3*sweep);
 strokeFrame(ctx,w,h,sweep,6+14*sweep,time,.93,3,3.0+4*sweep);
 if(sweep>.88){
  const a=smooth((sweep-.88)/.12);
  const g=ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.min(w,h)*.13);
  g.addColorStop(0,'rgba(190,220,255,'+(.6*(1-a))+')');g.addColorStop(1,'rgba(110,89,224,0)');
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 }
}
