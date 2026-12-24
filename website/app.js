import {tags,fresh,sanitize,scan,cleanPlayerUrl} from './logic.js?v=4';
import {remainingVibration,revealVideoName,REVEAL_DURATION,SHARD_HAPTICS,GATEWAY_DURATION,GATEWAY_HAPTICS,GATEWAY_VIDEO,isNewGatewayUnlock} from './reveal.js?v=4';
const $=id=>document.getElementById(id);
const demoMode=new URL(location.href).searchParams.get('demo')==='1';
const key='taphunt-v1:'+ (demoMode?'demo':'player');
let state=fresh(), saved=true;
try{state=sanitize(JSON.parse(localStorage.getItem(key)||'null'))}catch{saved=false}
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let toastTimer, cameraStream=null, cameraRequest=0, renderer=0, revealActive=false;
const canvas=$('portal');
const ctx=canvas.getContext('2d');
const random=(n)=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
let time=0,lastTime=0;
function notice(message){$('notice').textContent=message;$('notice').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{$('notice').hidden=true},3800)}
function persist(){try{localStorage.setItem(key,JSON.stringify(state));saved=true}catch{saved=false}$('saveStatus').innerHTML='<span></span> '+(saved?'Progress saved':'Session only')}
function update(){
 $('progressNumber').textContent=state.count+' / 3';
 $('progressFill').style.width=(state.count/3*100)+'%';
 $('inventoryCount').textContent=state.count+' of 3';
 $('stage').classList.toggle('open',state.unlocked);
 $('portalStatus').innerHTML='<span></span> '+(state.unlocked?'Gateway unlocked':state.count===3?'Gateway ready':state.count?'Gateway awakening':'Gateway dormant');
 $('stageLabel').textContent=state.unlocked?'Hunt complete':state.count===3?'Final checkpoint required':state.count+' of 3 signatures';
 $('stageKicker').textContent=state.unlocked?'TAPHUNT':'THE GATEWAY';
 $('stageTitle').textContent=state.unlocked?'You opened the gateway.':state.count===3?'The gateway is ready.':state.count?'The energy is returning.':'Something waits beyond.';
 $('stageDesc').textContent=state.unlocked?'Your hunt has unlocked the animated artwork.':state.count===3?'Follow the final clue and scan the last tag.':'The portal responds to three distinct energy signatures.';
 $('cameraBtn').hidden=!state.unlocked;
 const clue=tags[Math.min(state.count,3)];
 $('clueType').textContent=state.unlocked?'HUNT COMPLETE':state.count===3?'FINAL CLUE':state.count===0?'YOUR FIRST CLUE':'YOUR NEXT CLUE';
 $('clueStep').textContent=state.unlocked?'UNLOCKED':'CHECKPOINT 0'+(state.count+1);
 $('clueHeading').textContent=state.unlocked?'Dimension discovered.':clue.clueTitle;
 $('clueText').textContent=state.unlocked?'All three fragments have reunited. Explore the gateway above or open the camera preview.':clue.clue;
 $('clueHint').textContent=state.unlocked?'The artwork is now yours to explore.':'Find the hidden NFC tag and tap it with your phone.';
 $('fragments').innerHTML='';
 tags.slice(0,3).forEach((tag,i)=>{
  const found=i<state.count, el=document.createElement('div');
  el.className='fragment'+(found?' found':'');el.style.setProperty('--stroke',tag.color);el.style.setProperty('--glow',tag.color+'29');
  const pic=document.createElement('canvas');pic.setAttribute('aria-hidden','true');const label=document.createElement('b');label.textContent=found?tag.name:tag.label;const status=document.createElement('small');status.textContent=found?'Collected':'Not found';
  el.append(pic,label,status);$('fragments').append(el);drawCrystal(pic,tag.color,found,i);
 });
 if(!state.unlocked&&cameraStream)stopCamera();
}
function stopHaptics(){try{navigator.vibrate?.(0)}catch{}}
function showReveal(fragment,message,gateway=false){
 const duration=gateway?GATEWAY_DURATION:REVEAL_DURATION;
 const vibrationPattern=gateway?GATEWAY_HAPTICS:SHARD_HAPTICS;
 const returnToGame=()=>{notice(message);if(gateway)$('stage').scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'})};
 if(reduce){document.documentElement.classList.remove('scan-opening');returnToGame();return}
 const overlay=$('shardReveal'),v=$('shardVideo'),skip=$('skipReveal'),start=$('startReveal'),haptic=$('hapticReveal');
 const lastFocus=document.activeElement;let done=false,timer;
 revealActive=true;
 overlay.style.setProperty('--shard-color',fragment.color);
 overlay.classList.toggle('gateway-reveal',gateway);
 overlay.setAttribute('aria-label',gateway?'Gateway unlock reveal':'Fragment reveal');
 $('revealLabel').textContent=gateway?'GATEWAY ACTIVATED':'FRAGMENT ACQUIRED';
 $('revealName').textContent=gateway?'Hidden Dimension':fragment.name;
 overlay.hidden=false;start.hidden=true;haptic.hidden=true;
 document.body.classList.add('revealing');
 document.documentElement.classList.remove('scan-opening');
 document.querySelector('header.top').inert=true;document.querySelector('main').inert=true;
 overlay.focus({preventScroll:true});
 const finish=()=>{
  if(done)return;done=true;revealActive=false;clearTimeout(timer);stopHaptics();
  v.onplaying=v.onpause=v.onended=v.onerror=v.onwaiting=null;v.pause();v.removeAttribute('src');v.load();
  overlay.hidden=true;document.body.classList.remove('revealing');
  document.querySelector('header.top').inert=false;document.querySelector('main').inert=false;
  document.documentElement.classList.remove('scan-opening');
  if(lastFocus&&lastFocus!==document.body)lastFocus.focus?.({preventScroll:true});
  returnToGame();
 };
 const vibrate=()=>{
  if(done||typeof navigator.vibrate!=='function'||document.hidden||v.paused)return;
  const pattern=remainingVibration(v.currentTime*1000,vibrationPattern);
  if(!pattern.length)return;
  if(navigator.userActivation?.hasBeenActive===false){haptic.hidden=false;return}
  try{haptic.hidden=navigator.vibrate(pattern)!==false}catch{haptic.hidden=false}
 };
 const attemptPlay=()=>{
  if(done)return;
  try{const p=v.play();if(p?.catch)p.catch(()=>{if(done)return;start.hidden=false;clearTimeout(timer);timer=setTimeout(finish,duration*1000+1500)})}
  catch{start.hidden=false;clearTimeout(timer);timer=setTimeout(finish,duration*1000+1500)}
 };
 skip.onclick=finish;start.onclick=()=>{start.hidden=true;attemptPlay()};haptic.onclick=()=>{haptic.hidden=true;vibrate()};
 overlay.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();finish()}};
 v.onplaying=()=>{if(done)return;start.hidden=true;clearTimeout(timer);timer=setTimeout(finish,Math.max(750,((Number.isFinite(v.duration)?v.duration:duration)-v.currentTime)*1000+900));vibrate()};
 v.onended=finish;v.onerror=finish;v.onpause=stopHaptics;v.onwaiting=stopHaptics;
 v.muted=true;v.defaultMuted=true;v.playsInline=true;
 v.src=gateway?GATEWAY_VIDEO:revealVideoName(fragment.name);
 timer=setTimeout(finish,duration*1000+3500);attemptPlay();
}
function performScan(id){
 if(revealActive)return;
 const previous=state,result=scan(previous,id);
 state=result.state;persist();update();
 if(result.kind==='collect'){
   showReveal(tags[state.count-1],result.message);
 }else if(isNewGatewayUnlock(previous,result)){
   showReveal(tags[3],result.message,true);
 }else{
   document.documentElement.classList.remove('scan-opening');notice(result.message);
   if(result.kind==='unlock'){$('stage').scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'})}
 }
}
function checkpointUrl(id){const u=new URL(location.href);u.search='';u.hash='';u.searchParams.set('tag',id);return u.href}
tags.forEach((tag,i)=>{const row=document.createElement('div');row.className='checkpoint';const title=document.createElement('b');title.textContent=tag.label;const controls=document.createElement('div');controls.className='checkpoint-buttons';const tap=document.createElement('button');tap.className='scan';tap.textContent='Test tap';tap.setAttribute('aria-label','Test tap '+tag.label);tap.onclick=()=>performScan(tag.id);const copy=document.createElement('button');copy.className='copy';copy.textContent='Copy URL';copy.setAttribute('aria-label','Copy URL for '+tag.label);copy.onclick=async()=>{const url=checkpointUrl(tag.id);try{await navigator.clipboard.writeText(url);notice('Checkpoint link copied.')}catch{window.prompt('Copy this checkpoint URL:',url)}};controls.append(tap,copy);row.append(title,controls);$('checkpoints').append(row)});
$('testTools').hidden=!demoMode;
const incoming=new URL(location.href).searchParams.get('tag');
const clean=cleanPlayerUrl(location.href);
if(clean!==location.href)history.replaceState({},'',clean);
if(incoming)performScan(incoming);else update();
persist();
$('resetBtn').onclick=()=>{$('resetDialog').showModal()};
$('cancelReset').onclick=()=>{$('resetDialog').close()};
$('confirmReset').onclick=()=>{cameraRequest++;stopCamera();state=fresh();persist();update();$('resetDialog').close();notice('New hunt started.');};
function stopCamera(){cameraRequest++;if(cameraStream){cameraStream.getTracks().forEach(t=>t.stop());cameraStream=null}$('camera').srcObject=null;$('camera').hidden=true;$('closeCamera').hidden=true;$('stage').classList.remove('camera-mode');$('stageLabel').textContent=state.unlocked?'Hunt complete':state.count+' of 3 signatures';$('cameraBtn').disabled=false}
$('cameraBtn').onclick=async()=>{if(!state.unlocked||cameraStream)return;const request=++cameraRequest;$('cameraBtn').disabled=true;try{if(!navigator.mediaDevices?.getUserMedia)throw new Error('Camera not supported');const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});if(request!==cameraRequest||!state.unlocked){stream.getTracks().forEach(t=>t.stop());return}cameraStream=stream;$('camera').srcObject=stream;$('camera').hidden=false;await $('camera').play();$('stage').classList.add('camera-mode');$('closeCamera').hidden=false;$('stageLabel').textContent='Untracked camera preview';notice('Camera preview: artwork is overlaid, not anchored to a surface.')}catch(e){stopCamera();notice('Camera unavailable. Check browser permissions or use the animated artwork above.')}finally{$('cameraBtn').disabled=false}};
$('closeCamera').onclick=stopCamera;
window.addEventListener('pagehide',()=>{stopHaptics();if(cameraStream)stopCamera()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopHaptics()});
function drawCrystal(c,color,found,index){const d=Math.min(2,devicePixelRatio||1),w=c.clientWidth||100,h=c.clientHeight||100;c.width=w*d;c.height=h*d;const x=c.getContext('2d');x.scale(d,d);x.translate(w/2,h/2);
 const scale=Math.min(w,h)*.39; x.scale(scale,scale);
 if(found){let g=x.createRadialGradient(0,0,0,0,0,1.15);g.addColorStop(0,color+'50');g.addColorStop(1,color+'00');x.fillStyle=g;x.fillRect(-1.2,-1.2,2.4,2.4)}
 const outline=[[-.05,-1],[.63,-.43],[.65,.37],[.05,1],[-.58,.43],[-.65,-.22]];
 const center=[index===1?.20:0,-.08],faces=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0]];
 faces.forEach(([a,b],i)=>{x.beginPath();x.moveTo(...center);x.lineTo(...outline[a]);x.lineTo(...outline[b]);x.closePath();x.fillStyle=found?[color+'cd',color+'65','#e9eaff55',color+'a9',color+'45','#ffffffb0'][i]:['#33364a','#222537','#292c40','#1a1d2c','#22253a','#3b3e53'][i];x.fill();x.lineWidth=.014;x.strokeStyle=found?'#e8f1ff80':'#676b853d';x.stroke()});
}
let w=0,h=0;
function size(){const r=canvas.getBoundingClientRect();w=r.width;h=r.height;const d=Math.min(2,devicePixelRatio||1);if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0)}}
function render(ts){
 if(revealActive){renderer=requestAnimationFrame(render);return}
 size();if(!w||!h){renderer=requestAnimationFrame(render);return}
 if(!reduce){time+=Math.min(50,ts-lastTime||16)*.001}lastTime=ts;
 const unlocked=state.unlocked, camera=Boolean(cameraStream), t=time, power=state.count/3;
 ctx.clearRect(0,0,w,h);
 const cx=w/2,cy=h*.43, rad=Math.min(w*.33,h*.34);
 if(!camera){
  ctx.fillStyle='#0b0d1d';ctx.fillRect(0,0,w,h);
  let neb=ctx.createRadialGradient(cx,cy,rad*.08,cx,cy,Math.max(w*.65,h*.7));neb.addColorStop(0,unlocked?'#4b205d':'#27214c');neb.addColorStop(.45,'#151630');neb.addColorStop(1,'#080b17');ctx.fillStyle=neb;ctx.fillRect(0,0,w,h);
  for(let i=0;i<170;i++){let x=random(i+3)*w,y=random(i+201)*h;ctx.fillStyle='rgba(184,197,255,'+(.12+random(i+901)*.5*(.6+.4*Math.sin(t+i)))+')';ctx.beginPath();ctx.arc(x,y,.35+random(i+777)*1.15,0,Math.PI*2);ctx.fill()}
  ctx.save();ctx.translate(cx,cy);ctx.strokeStyle='#aaa2ff18';ctx.lineWidth=.7;for(let n=0;n<4;n++){ctx.beginPath();ctx.ellipse(0,0,rad*(1.1+n*.32),rad*(.84+n*.23),0,0,Math.PI*2);ctx.stroke()}ctx.restore();
 }
 ctx.save();ctx.translate(cx,cy);ctx.globalCompositeOperation='screen';
 const glow=ctx.createRadialGradient(0,0,0,0,0,rad*1.6);glow.addColorStop(0,unlocked?'#be7dff38':'#9a75ff11');glow.addColorStop(.65,unlocked?'#457bff29':'#8075ee13');glow.addColorStop(1,'#00000000');ctx.fillStyle=glow;ctx.fillRect(-rad*1.6,-rad*1.6,rad*3.2,rad*3.2);
 const loops=unlocked?14:8;
 for(let n=0;n<loops;n++){const v=n/loops, phase=t*(unlocked?.55:.16)+n*.62;ctx.beginPath();for(let i=0;i<=200;i++){const a=i/200*Math.PI*2;const wave=1+(.045+.055*power)*(Math.sin(a*5+phase)+.52*Math.cos(a*9-phase*1.7));const r=rad*(.87+v*.27)*wave;const x=Math.cos(a)*r,y=Math.sin(a)*r*(.94+.05*Math.cos(phase));if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}const hue=unlocked?((205+n*12+t*8)%360):237+n*5;ctx.strokeStyle='hsla('+hue+',90%,'+(62+v*15)+'%,'+(unlocked?.35+v*.34:.12+power*.22+v*.12)+')';ctx.lineWidth=unlocked?1.2+v:0.7+v*.7;ctx.shadowBlur=unlocked?14:7;ctx.shadowColor='hsl('+hue+',100%,65%)';ctx.stroke()}
 ctx.shadowBlur=0;
 for(let i=0;i<(unlocked?260:100);i++){let a=random(i+51)*Math.PI*2+t*(.04+random(i+111)*.2),r=rad*(.75+random(i+483)*(unlocked?.65:.42)),yy=Math.sin(a)*r,xx=Math.cos(a)*r;ctx.fillStyle='hsla('+(190+random(i+227)*112)+',90%,78%,'+(.12+power*.22+random(i+662)*.33)+')';ctx.beginPath();ctx.arc(xx,yy,.35+random(i+36)*(unlocked?2.0:1.2),0,Math.PI*2);ctx.fill()}
 if(unlocked){for(let i=0;i<26;i++){const a=i*.62+t*.15,r=rad*(.1+.55*random(i+529));ctx.save();ctx.translate(Math.cos(a)*r,Math.sin(a)*r*.85);ctx.rotate(a+t*.5);ctx.fillStyle='hsla('+(175+i*12+t*5)%360+',95%,72%,0.55)';ctx.beginPath();ctx.moveTo(0,-6);ctx.lineTo(3,0);ctx.lineTo(0,8);ctx.lineTo(-3,0);ctx.closePath();ctx.fill();ctx.restore()}}
 for(let i=0;i<3;i++){const a=-Math.PI/2+i*Math.PI*2/3;const x=Math.cos(a)*rad*.67,y=Math.sin(a)*rad*.67;const active=i<state.count;ctx.save();ctx.translate(x,y);ctx.rotate(t*.15+i);const color=tags[i].color;ctx.strokeStyle=active?color:'#8b86b455';ctx.fillStyle=active?color+'66':'#24253a';ctx.shadowBlur=active?18:0;ctx.shadowColor=color;ctx.beginPath();ctx.moveTo(0,-11);ctx.lineTo(8,0);ctx.lineTo(0,11);ctx.lineTo(-8,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}
 ctx.restore();renderer=requestAnimationFrame(render)
}
renderer=requestAnimationFrame(render);
window.addEventListener('resize',()=>{size();update()});
