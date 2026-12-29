(function(){
'use strict'
const $=id=>document.getElementById(id), draw=Sea.attach($('view'))
const routes=document.querySelectorAll('nav button')
const marks={
 won:[[60,'首次预警'],[589,'弹墙'],[1260,'扇射预警'],[1690,'满能'],[1701,'首次清屏'],[2038,'扇射'],[2460,'交错预警'],[2900,'清屏前'],[2901,'清屏后'],[3258,'交错'],[3357,'受伤'],[3600,'通关']],
 dead:[[265,'首次受伤'],[336,'保护末帧'],[337,'保护结束'],[481,'余一命'],[553,'生命耗尽']],
 short:[[1200,'第一波末'],[2400,'第二波末'],[3599,'末帧前'],[3600,'差一发']]
}
const labels={playing:'航行中',dead:'生命耗尽',short:'命中不足',won:'灯塔点亮'}
let s,actions=[],playing=false,last=0,balance=0
function write(id,v){$(id).textContent=String(v)}
function paint(){
 const a=actions[s.t-1]||{}
 draw(s,{slow:a.slow,replay:true})
 write('count','F '+String(s.t).padStart(4,'0')+' / '+actions.length)
 write('status',s.mode==='playing'&&!playing?'已停帧':labels[s.mode])
 $('timeline').value=s.t
 if(document.activeElement!==$('target'))$('target').value=s.t
 $('back').disabled=s.t<=0;$('forward').disabled=s.t>=actions.length
 for(const [id,n] of Object.entries({wave:s.wave+' / 3',hp:s.hp,hits:s.hit,rain:s.rain.length,near:s.near,pulses:s.pulses,shield:s.shield,energy:s.energy+' / 5'}))write(id,n)
 const keys=[a.dx<0?'←':a.dx>0?'→':'',a.dy<0?'↑':a.dy>0?'↓':'',a.slow?'Shift':'',a.burst?'Space':''].filter(Boolean)
 write('keys',(keys.join(' + ')||'无方向或功能键')+'   ·   ('+s.x.toFixed(1)+', '+s.y.toFixed(1)+')')
 write('play',playing?'暂停':s.t===actions.length?'重播':'播放')
}
function reset(){s=Tide.create();Tide.step(s,{start:true})}
function seek(t){
 playing=false;balance=0
 t=Math.min(actions.length,Math.max(0,Math.round(t)))
 reset();for(let i=0;i<t;i++)Tide.step(s,actions[i])
 $('target').value=s.t;paint()
}
function pick(key){
 for(const btn of routes)btn.setAttribute('aria-pressed',btn.dataset.id===key?'true':'false')
 actions=[]
 for(const [n,dx,dy,slow,burst] of Traces[key]){
  for(let i=0;i<n;i++)actions.push({dx,dy,slow,burst:burst&&i===0})
 }
 $('timeline').max=$('target').max=actions.length
 $('points').replaceChildren(new Option('关键帧',''),...marks[key].map(([f,label])=>new Option(f+' · '+label,f)))
 seek(0)
}
function toggle(){
 if(s.t===actions.length)seek(0)
 playing=!playing;balance=0;last=performance.now();paint()
}
function advance(now){
 if(playing){
  balance+=Math.max(0,Math.min(200,now-last))*Number($('speed').value)*.06
  const n=Math.floor(balance);balance-=n
  for(let i=0;i<n;i++){
   Tide.step(s,actions[s.t])
   if(s.mode!=='playing'||s.t>=actions.length){playing=false;break}
  }
  if(n)paint()
 }
 last=now;requestAnimationFrame(advance)
}
for(const b of routes)b.onclick=()=>pick(b.dataset.id)
$('play').onclick=toggle
$('timeline').oninput=e=>seek(Number(e.target.value))
$('back').onclick=()=>seek(s.t-1)
$('forward').onclick=()=>seek(s.t+1)
$('points').onchange=e=>{if(e.target.value!==''){seek(Number(e.target.value));e.target.selectedIndex=0}}
$('seek').onsubmit=e=>{e.preventDefault();seek(Number($('target').value));$('target').blur()}
window.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||e.target.matches('input,select'))return
 if(e.code==='Space'){e.preventDefault();if(!e.repeat)toggle()}
 if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();seek(s.t+(e.code==='ArrowLeft'?-1:1))}
})
window.addEventListener('blur',()=>{if(playing)toggle()})
pick('won');requestAnimationFrame(advance)
})()
