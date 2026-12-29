(function(){
'use strict'
const $=id=>document.getElementById(id), field=$('field'), enter=$('enter')
const draw=Sea.attach(field), s=Tide.create(), keys=new Set()
const pause=$('pause'), retry=$('retry'), life=document.querySelectorAll('.life i'), cells=document.querySelectorAll('.cells i')
const supported=new Set(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyA','KeyS','KeyD','KeyW','KeyP','KeyR','Space','ShiftLeft','ShiftRight','Enter'])
const captions={ready:'等待启航',playing:'航行中',paused:'已暂停',won:'信标点亮',dead:'船体损毁',short:'命中不足'}
let burst=false,target=null,acc=0,prev=0,mode='',slow=false
function write(id,value){
 const el=$(id)
 if(el.textContent!==value)el.textContent=value
}
function paint(){
 const live=s.mode==='playing',done=['won','dead','short'].includes(s.mode)
 if(mode!==s.mode){
  mode=s.mode;enter.hidden=live
  enter.textContent=done?'重新挑战  R':mode==='paused'?'继续航行  P':'启 航   ↵'
  pause.textContent=done?'再来一局':live?'暂停 P':mode==='paused'?'继续 P':'开始 ↵'
  Sea.lighthouse($('poster'),mode==='won')
  write('signal',captions[mode])
 }
 write('phase','0'+s.wave+' / 03')
 write('phaseName',Sea.names[s.wave-1])
 write('hits',String(s.hit).padStart(3,'0'))
 write('clock',(Math.ceil((3600-s.t)/6)/10).toFixed(1)+' s')
 write('hint',s.energy===5?'脉冲就绪，按空格清除敌弹。':'橙弹掠过白色船芯，攒满五格后按空格清屏。')
 document.querySelector('progress').value=s.hit
 life.forEach((a,i)=>a.classList.toggle('off',i>=s.hp))
 cells.forEach((a,i)=>a.classList.toggle('on',i<s.energy))
 draw(s,{slow})
}
function change(input){
 keys.clear();target=null;burst=false;slow=false;acc=0;prev=performance.now()
 Tide.step(s,input);paint()
}
function toggle(){
 if(s.mode==='ready')change({start:true})
 else if(s.mode==='paused'||s.mode==='playing')change({pause:true})
 else change({restart:true})
}
for(const b of [enter,pause,retry]){
 b.onclick=()=>{b.blur();if(b===retry)change({restart:true});else toggle()}
}
window.addEventListener('keydown',e=>{
 if(!supported.has(e.code)||e.altKey||e.ctrlKey||e.metaKey)return
 if(e.target instanceof HTMLButtonElement&&e.code==='Enter')return
 e.preventDefault()
 if(e.repeat)return
 if(e.code==='KeyR'){change({restart:true});return}
 if(e.code==='Enter'&&['ready','playing','paused'].includes(s.mode)){toggle();return}
 if(e.code==='KeyP'&&['playing','paused'].includes(s.mode)){toggle();return}
 if(s.mode!=='playing')return
 if(e.code==='Space')burst=true
 keys.add(e.code)
})
window.addEventListener('keyup',e=>keys.delete(e.code))
function blur(){
 if(s.mode==='playing')change({pause:true})
}
window.addEventListener('blur',blur)
document.addEventListener('visibilitychange',()=>{if(document.hidden)blur()})
function aim(e){
 const r=field.getBoundingClientRect()
 target=[420*(e.clientX-r.left)/r.width,560*(e.clientY-r.top)/r.height]
}
field.onpointerdown=e=>{
 if(s.mode!=='playing')return
 if(!e.isPrimary||e.button===2||((e.clientY-field.getBoundingClientRect().top)/field.clientHeight>.96)){
  burst=true;return
 }
 field.setPointerCapture(e.pointerId);aim(e)
}
field.oncontextmenu=e=>e.preventDefault()
field.onpointermove=e=>{if(field.hasPointerCapture(e.pointerId))aim(e)}
field.onpointercancel=field.onpointerup=field.onlostpointercapture=e=>{if(e.isPrimary)target=null}
function advance(){
 const both=(a,b)=>Number(keys.has(a)||keys.has(b))
 const track=n=>Math.abs(n)<2?0:Math.sign(n)
 const dx=target?track(target[0]-s.x):both('ArrowRight','KeyD')-both('ArrowLeft','KeyA')
 const dy=target?track(target[1]-s.y):both('ArrowDown','KeyS')-both('ArrowUp','KeyW')
 slow=keys.has('ShiftLeft')||keys.has('ShiftRight')
 Tide.step(s,{dx,dy,slow,burst});burst=false
}
function frame(now){
 if(s.mode==='playing'){
  acc+=Math.max(0,Math.min(200,now-prev))
  if(acc>=1000/60){
   while(acc>=1000/60&&s.mode==='playing'){advance();acc-=1000/60}
   paint()
  }
 }
 prev=now;requestAnimationFrame(frame)
}
paint();requestAnimationFrame(frame)
})()
