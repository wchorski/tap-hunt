import {tags,fresh,sanitize,scan,cleanPlayerUrl,fragmentDescription,nextClue,availableStartingClues} from './logic.js?v=9';
import {remainingVibration,revealVideoName,REVEAL_DURATION,SHARD_HAPTICS,GATEWAY_DURATION,GATEWAY_HAPTICS,GATEWAY_VIDEO,isNewGatewayUnlock,fallbackRevealName} from './reveal.js?v=8';
import {paintElectricity} from './gateway-electric.js?v=8';
const $=id=>document.getElementById(id);
const demoMode=new URL(location.href).searchParams.get('demo')==='1';
const key='taphunt-v1:'+ (demoMode?'demo':'player');
const clueKey=key+':clue';
let state=fresh(), saved=true, preferredClue='';
try{state=sanitize(JSON.parse(localStorage.getItem(key)||'null'));preferredClue=localStorage.getItem(clueKey)||''}catch{saved=false}
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let toastTimer, cameraStream=null, cameraRequest=0, renderer=0, revealActive=false;
const canvas=$('portal');
const ctx=canvas.getContext('2d');
const random=(n)=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
let time=0,lastTime=0;
function notice(message){$('notice').textContent=message;$('notice').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{$('notice').hidden=true},3800)}
function persist(){try{localStorage.setItem(key,JSON.stringify(state));if(preferredClue)localStorage.setItem(clueKey,preferredClue);else localStorage.removeItem(clueKey);saved=true}catch{saved=false}$('saveStatus').innerHTML='<span></span> '+(saved?'Progress saved':'Session only')}
function updateEnergy(count){
 const track=$('energyTrack');
 track.dataset.charge=String(count);
 track.setAttribute('aria-valuenow',String(count));
 track.setAttribute('aria-valuetext',count+' of 3 fragments collected');
 $('energyFill').style.width=(count/3*100)+'%';
}
function update(energyCount=state.count){
 updateEnergy(energyCount);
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
 const clue=nextClue(state,preferredClue);
 $('clueType').textContent=state.unlocked?'HUNT COMPLETE':state.count===3?'FINAL CLUE':state.count===0?'YOUR FIRST CLUE':'YOUR NEXT CLUE';
 $('clueStep').textContent=state.unlocked?'UNLOCKED':'CHECKPOINT 0'+(tags.indexOf(clue)+1);
 $('clueHeading').textContent=state.unlocked?'Dimension discovered.':clue.clueTitle;
 $('clueText').textContent=state.unlocked?'All three fragments have reunited. Explore the gateway above or open the camera preview.':clue.clue;
 $('clueHint').textContent=state.unlocked?'The artwork is now yours to explore.':'Find the hidden NFC tag and tap it with your phone.';
 $('fragments').innerHTML='';
 tags.slice(0,3).forEach((tag,i)=>{
  const found=state.collected.includes(tag.id), el=document.createElement('div');
  el.className='fragment'+(found?' found':'');el.style.setProperty('--stroke',tag.color);el.style.setProperty('--glow',tag.color+'29');
  const pic=document.createElement('canvas');pic.setAttribute('aria-hidden','true');const label=document.createElement('b');label.textContent=found?tag.name:tag.label;const status=document.createElement('small');status.textContent=found?'Collected':'Not found';
  el.append(pic,label,status);$('fragments').append(el);drawCrystal(pic,tag.color,found,i);
 });
 if(!state.unlocked&&cameraStream)stopCamera();
}
function stopHaptics(){try{navigator.vibrate?.(0)}catch{}}
function showReveal(fragment,message,gateway=false,onComplete=null){
 const duration=gateway?GATEWAY_DURATION:REVEAL_DURATION;
 const vibrationPattern=gateway?GATEWAY_HAPTICS:SHARD_HAPTICS;
 const returnToGame=()=>{requestAnimationFrame(()=>requestAnimationFrame(()=>updateEnergy(state.count)));notice(message);if(gateway)$('stage').scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'})};
 const overlay=$('shardReveal'),v=$('shardVideo'),fallback=$('revealFallback'),skip=$('skipReveal'),haptic=$('hapticReveal');
 const story=$('fragmentStory'),continueReveal=$('continueReveal'),description=fragmentDescription(fragment,state);
 const intro=$('gatewayIntro'),continueGateway=$('continueGateway'),electric=$('gatewayElectricity');
 const sockets=$('collectedSockets');
 let introVisible=false,electricFrame=0,mode='idle',fallbackStart=0,buffering=false;
 const lastFocus=document.activeElement;let done=false,storyVisible=false,timer;
 story.hidden=true;intro.hidden=true;electric.hidden=true;v.hidden=false;fallback.hidden=true;fallback.removeAttribute('src');overlay.classList.remove('story-visible','gateway-intro-mode','gateway-cinematic');skip.hidden=false;
 // The video contains only the new shard. Overlay already-collected crystal IDs.
 sockets.hidden=gateway;
 tags.slice(0,3).forEach(tag=>{$('socket'+tag.name).hidden=gateway||tag.id===fragment.id||!state.collected.includes(tag.id)});
 skip.textContent=gateway?'Skip':'Skip video';
 revealActive=true;
 overlay.style.setProperty('--shard-color',fragment.color);
 overlay.classList.toggle('gateway-reveal',gateway);
 overlay.setAttribute('aria-label',gateway?'Gateway unlock reveal':'Fragment reveal');
 $('revealLabel').textContent=gateway?'GATEWAY ACTIVATED':'FRAGMENT ACQUIRED';
 $('revealName').textContent=gateway?'Hidden Dimension':fragment.name;
 overlay.hidden=false;haptic.hidden=true;
 document.body.classList.add('revealing');
 document.documentElement.classList.remove('scan-opening');
 document.querySelector('header.top').inert=true;document.querySelector('main').inert=true;
 overlay.focus({preventScroll:true});
 const active=()=>!done&&!storyVisible&&!introVisible;
 const clearVideoHandlers=()=>{v.onplaying=v.onpause=v.onended=v.onerror=v.onwaiting=null};
 const elapsed=()=>mode==='image'?Math.min(duration,(performance.now()-fallbackStart)/1000):Math.min(duration,v.currentTime||0);
 const isPlaying=()=>active()&&(mode==='image'||(mode==='video'&&!buffering&&!v.paused&&!v.ended&&v.readyState>=2));
 const vibrate=()=>{
  if(!isPlaying()||document.hidden||typeof navigator.vibrate!=='function'){haptic.hidden=true;return}
  const pattern=remainingVibration(elapsed()*1000,vibrationPattern);
  if(!pattern.length){haptic.hidden=true;return}
  // NFC/QR navigation may not grant sticky activation to the new document.
  // Keep playback independent of vibration; only request an optional tap if necessary.
  if(navigator.userActivation?.hasBeenActive===false){haptic.hidden=false;return}
  try{
   const ok=navigator.vibrate(pattern);
   haptic.hidden=ok!==false||navigator.userActivation?.hasBeenActive===true;
  }catch{haptic.hidden=true}
 };
 const visibility=()=>{
  if(document.hidden){stopHaptics();return}
  if(mode==='image'&&elapsed()>=duration){revealFinished();return}
  if(isPlaying())vibrate();
 };
 const stopPlayback=()=>{
  clearTimeout(timer);stopHaptics();cancelAnimationFrame(electricFrame);electricFrame=0;
  document.removeEventListener('visibilitychange',visibility);
  clearVideoHandlers();fallback.onload=fallback.onerror=null;haptic.hidden=true;v.pause();
 };
 const finish=()=>{
  if(done)return;done=true;revealActive=false;stopPlayback();
  v.removeAttribute('src');v.load();fallback.removeAttribute('src');fallback.hidden=true;
  if(onComplete)onComplete();
  story.hidden=true;intro.hidden=true;electric.hidden=true;sockets.hidden=true;v.hidden=false;overlay.classList.remove('story-visible','gateway-intro-mode','gateway-cinematic');overlay.hidden=true;document.body.classList.remove('revealing');
  document.querySelector('header.top').inert=false;document.querySelector('main').inert=false;
  document.documentElement.classList.remove('scan-opening');
  if(lastFocus&&lastFocus!==document.body)lastFocus.focus?.({preventScroll:true});
  returnToGame();
 };
 // Pause on the final frame beneath the lore. No vibration while the clue is read.
 const showStory=()=>{
  if(done||storyVisible)return;
  if(!description){finish();return}
  storyVisible=true;stopPlayback();skip.hidden=true;
  $('fragmentLore').textContent=description.lore;
  $('fragmentClue').textContent=description.clue;
  story.hidden=false;overlay.classList.add('story-visible');
  continueReveal.focus({preventScroll:true});
 };
 const revealFinished=gateway?finish:showStory;
 const animateElectricity=()=>{
  if(!active()||electric.hidden)return;
  paintElectricity(electric,elapsed());
  electricFrame=requestAnimationFrame(animateElectricity);
 };
 const beginEffects=()=>{
  clearTimeout(timer);
  if(gateway){electric.hidden=false;cancelAnimationFrame(electricFrame);animateElectricity()}
  vibrate();
 };
 // Every cinematic also has a silent, one-shot animated-image copy. If an OS or
 // browser refuses media autoplay (or the video cannot load), play it automatically
 // instead of requiring a second tap. Use the same duration and haptic clock.
 const beginFallback=()=>{
  if(!active()||mode==='image'||mode==='image-loading')return;
  mode='image-loading';clearTimeout(timer);stopHaptics();cancelAnimationFrame(electricFrame);
  clearVideoHandlers();v.pause();v.removeAttribute('src');v.load();v.hidden=true;electric.hidden=true;haptic.hidden=true;
  fallback.hidden=false;
  fallback.onload=()=>{
   if(!active()||mode!=='image-loading')return;
   mode='image';fallbackStart=performance.now();beginEffects();timer=setTimeout(revealFinished,duration*1000);
  };
  fallback.onerror=revealFinished;
  timer=setTimeout(revealFinished,8000);
  fallback.src=fallbackRevealName(fragment.name,gateway);
 };
 skip.onclick=revealFinished;continueReveal.onclick=finish;
 haptic.onclick=()=>{haptic.hidden=true;vibrate()};
 overlay.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();if(introVisible)return;if(!gateway&&!storyVisible)showStory();else finish()}};
 v.onplaying=()=>{
  if(!active()||!(mode==='video-loading'||mode==='video'))return;
  mode='video';buffering=false;beginEffects();timer=setTimeout(revealFinished,Math.max(750,(duration-elapsed())*1000+1200));
 };
 v.onended=revealFinished;v.onerror=()=>{
  if(mode==='video-loading')beginFallback();else if(mode==='video')revealFinished();
 };
 v.onpause=()=>{stopHaptics();haptic.hidden=true};
 v.onwaiting=()=>{
  buffering=true;stopHaptics();haptic.hidden=true;
  if(mode==='video'){clearTimeout(timer);timer=setTimeout(revealFinished,8000)}
 };
 v.muted=true;v.defaultMuted=true;v.playsInline=true;v.autoplay=true;v.controls=false;
 const beginVideo=()=>{
  if(done)return;
  introVisible=false;intro.hidden=true;v.hidden=false;skip.hidden=false;
  overlay.classList.remove('gateway-intro-mode');
  if(gateway)overlay.classList.add('gateway-cinematic');
  if(reduce){if(gateway)finish();else showStory();return}
  mode='video-loading';
  document.addEventListener('visibilitychange',visibility);
  // Set inline/muted autoplay before setting the source and try play immediately.
  // Do not show a native or custom Play button if autoplay is rejected.
  v.src=gateway?GATEWAY_VIDEO:revealVideoName(fragment.name);
  timer=setTimeout(beginFallback,4500);
  try{const promise=v.play();promise?.catch(()=>{if(mode==='video-loading')beginFallback()})}
  catch{beginFallback()}
 };
 if(gateway){
  introVisible=true;intro.hidden=false;v.hidden=true;skip.hidden=true;
  overlay.classList.add('gateway-intro-mode');
  tags.slice(0,3).forEach((tag,index)=>drawCrystal($('intro'+tag.name),tag.color,true,index));
  continueGateway.onclick=beginVideo;
  continueGateway.focus({preventScroll:true});
 }else beginVideo();
}
function performScan(id){
 if(revealActive)return;
 const previous=state,result=scan(previous,id);
 // Commit the unlock only after the convergence briefing and finale are completed.
 if(isNewGatewayUnlock(previous,result)){
   update();
   showReveal(tags[3],result.message,true,()=>{state=result.state;persist();update()});
   return;
 }
 state=result.state;if(result.kind==='collect')preferredClue='';persist();update(result.kind==='collect'?previous.count:state.count);
 if(result.kind==='collect'){
   showReveal(tags.find(tag=>tag.id===result.fragmentId),result.message);
 }else{
   document.documentElement.classList.remove('scan-opening');notice(result.message);
   if(result.kind==='unlock'){$('stage').scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'})}
 }
}
function checkpointUrl(id){const u=new URL(location.href);u.search='';u.hash='';u.searchParams.set('tag',id);return u.href}
tags.forEach((tag,i)=>{const row=document.createElement('div');row.className='checkpoint';const title=document.createElement('b');title.textContent=tag.label;const controls=document.createElement('div');controls.className='checkpoint-buttons';const tap=document.createElement('button');tap.className='scan';tap.textContent='Test tap';tap.setAttribute('aria-label','Test tap '+tag.label);tap.onclick=()=>performScan(tag.id);const copy=document.createElement('button');copy.className='copy';copy.textContent='Copy URL';copy.setAttribute('aria-label','Copy URL for '+tag.label);copy.onclick=async()=>{const url=checkpointUrl(tag.id);try{await navigator.clipboard.writeText(url);notice('Checkpoint link copied.')}catch{window.prompt('Copy this checkpoint URL:',url)}};controls.append(tap,copy);row.append(title,controls);$('checkpoints').append(row)});
$('testTools').hidden=!demoMode;
const entryUrl=new URL(location.href);
const incoming=entryUrl.searchParams.get('tag');
const welcomeRequested=!incoming&&entryUrl.searchParams.get('start')==='1';
const clean=cleanPlayerUrl(location.href);
if(clean!==location.href)history.replaceState({},'',clean);
const introUrl=new URL(location.href);introUrl.search='';if(demoMode)introUrl.searchParams.set('demo','1');introUrl.searchParams.set('start','1');
$('introLink').href=introUrl.href;
const routeSelect=$('startClue'),beginHunt=$('beginHunt');
function updateWelcomeClue(){
 const choices=availableStartingClues(state);
 const selected=choices.find(t=>t.id===routeSelect.value);
 const isReady=state.count===3;
 const card=$('startClueCard');
 const clue=selected||(isReady&&!state.unlocked?tags[3]:null);
 card.hidden=!clue;beginHunt.disabled=!selected&&!isReady;
 if(clue){
  card.style.setProperty('--choice-color',clue.color);
  $('startClueLabel').textContent=clue.name+' · '+(isReady?'Final clue':'Your clue');
  $('startClueTitle').textContent=clue.clueTitle;$('startClueText').textContent=clue.clue;
 }
}
function showWelcome(){
 $('huntGame').hidden=true;$('huntWelcome').hidden=false;
 document.body.classList.add('welcome-open');
 document.documentElement.classList.remove('welcome-opening');
 const choices=availableStartingClues(state);
 routeSelect.replaceChildren(new Option('Select a fragment…',''));
 for(const tag of choices)routeSelect.add(new Option(tag.name,tag.id));
 if(choices.some(t=>t.id===preferredClue))routeSelect.value=preferredClue;
 $('startSelectWrap').hidden=choices.length===0;
 $('welcomeStatus').textContent=state.unlocked?'HUNT COMPLETE':state.count===3?'FINAL CLUE':state.count?'CONTINUE YOUR HUNT':'YOUR FIRST CLUE';
 $('routeHeading').textContent=state.unlocked?'The Gateway is open.':state.count===3?'All three fragments found.':state.count?'Choose your next fragment.':'Choose your starting fragment.';
 $('routeNote').textContent=state.unlocked?'Your unlocked artwork is still waiting for you.':state.count===3?'You are ready to solve the last clue.':state.count?'Choose any remaining fragment. Your collected fragments are saved.':'Where will your journey begin? Select one of the three fragments to reveal its clue.';
 beginHunt.textContent=state.unlocked?'Return to Gateway':state.count?'Continue hunt':'Begin hunt';
 $('welcomeProgress').hidden=state.count===0;
 $('welcomeProgress').textContent=state.count+' of 3 fragments saved on this browser.';
 tags.slice(0,3).forEach((t,i)=>drawCrystal($('welcome'+t.name),t.color,true,i));
 updateWelcomeClue();
}
routeSelect.onchange=updateWelcomeClue;
beginHunt.onclick=()=>{
 const selected=availableStartingClues(state).find(t=>t.id===routeSelect.value);
 if(state.count<3&&!selected)return;
 preferredClue=selected?.id||'';persist();
 const u=new URL(location.href);u.searchParams.delete('start');history.replaceState({},'',cleanPlayerUrl(u.href));
 $('huntWelcome').hidden=true;$('huntGame').hidden=false;document.body.classList.remove('welcome-open');
 update();requestAnimationFrame(()=>{if(!state.unlocked)$('clueHeading').scrollIntoView({block:'center',behavior:reduce?'auto':'smooth'})});
};
if(incoming)performScan(incoming);else if(welcomeRequested){showWelcome();update()}else update();
persist();
$('resetBtn').onclick=()=>{$('resetDialog').showModal()};
$('cancelReset').onclick=()=>{$('resetDialog').close()};
$('confirmReset').onclick=()=>{cameraRequest++;stopCamera();state=fresh();preferredClue='';persist();update();$('resetDialog').close();notice('New hunt started.');};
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
 for(let i=0;i<3;i++){const a=-Math.PI/2+i*Math.PI*2/3;const x=Math.cos(a)*rad*.67,y=Math.sin(a)*rad*.67;const active=state.collected.includes(tags[i].id);ctx.save();ctx.translate(x,y);ctx.rotate(t*.15+i);const color=tags[i].color;ctx.strokeStyle=active?color:'#8b86b455';ctx.fillStyle=active?color+'66':'#24253a';ctx.shadowBlur=active?18:0;ctx.shadowColor=color;ctx.beginPath();ctx.moveTo(0,-11);ctx.lineTo(8,0);ctx.lineTo(0,11);ctx.lineTo(-8,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}
 ctx.restore();renderer=requestAnimationFrame(render)
}
renderer=requestAnimationFrame(render);
window.addEventListener('resize',()=>{size();update()});
