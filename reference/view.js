// All shapes use local canvas coordinates. Drawing never changes the simulation.
(function(){
'use strict'
const tau=Math.PI*2, mint='#90ffdb', ivory='#fff2cf', orange='#ff8956', night='#071d2a'
function brush(canvas,w){
 const c=canvas.getContext('2d'),scale=canvas.width/w
 c.setTransform(scale,0,0,scale,0,0);c.lineCap='round';c.lineJoin='round'
 function path(points,color,weight=0){
  c.beginPath()
  for(let i=0;i<points.length;i++)c.lineTo(...points[i])
  if(weight){c.strokeStyle=color;c.lineWidth=weight;c.stroke()}
  else{c.fillStyle=color;c.fill()}
 }
 function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function dot(x,y,r,color,weight=0,start=0,end=tau){
  c.beginPath();c.arc(x,y,r,start,end)
  if(weight){c.strokeStyle=color;c.lineWidth=weight;c.stroke()}
  else{c.fillStyle=color;c.fill()}
 }
 function gradient(a,b,r,inner,outer){const g=c.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,inner);g.addColorStop(1,outer);dot(a,b,r,g)}
 function text(msg,x,y,size,color=ivory,align='center',family='Consolas,"Microsoft YaHei UI",sans-serif'){
  c.font='bold '+size+'px '+family;c.fillStyle=color;c.textAlign=align;c.fillText(msg,x,y)
 }
 return {c,path,box,dot,gradient,text}
}
function lighthouse(canvas,lit){
 const {c,path,box,dot,gradient}=brush(canvas,270)
 c.clearRect(0,0,270,297);c.save()
 // Screen-printed sky and crescent over a rocky headland.
 c.beginPath();c.arc(135,140,126,0,tau);c.clip()
 const sky=c.createLinearGradient(0,12,0,247)
 sky.addColorStop(0,'#153947');sky.addColorStop(.52,lit?'#ffa671':'#527b79');sky.addColorStop(.81,lit?'#ffdd86':'#f0bb80')
 box(0,0,270,297,sky)
 dot(82,134,54,lit?'#fff6c8':'#ffb176')
 for(let i=0;i<40;i++){
  const x=(131*i)%269,y=(73*i)%146
  box(x,y,1+(i%3)*.5,1,'#d9ffe4b3')
 }
 for(let i=0;i<20;i++){
  const j=(i*47)%270,y=62+(i*31)%116
  path([[j-44,y],[j,y-4-i%5],[j+12,y-1],[j+65,y]],i%3?'#11384350':'#f7eac74a')
 }
 for(const [x,y,a] of [[49,92,1],[82,66,.7],[108,82,.6],[95,92,.4]]){
  path([[x-10*a,y-6*a],[x-2*a,y-4*a],[x,y],[x+6*a,y-6*a],[x+11*a,y-7*a]],night,2*a)
 }
 path([[0,195],[29,174],[45,177],[59,163],[82,190],[136,187],[233,164],[270,140],[270,225],[0,226]],'#355459')
 box(0,193,270,115,'#103844')
 for(let j=0;j<30;j++)box(43+(j*27)%66,193+j*2,(31-j)*1.35,1.2,'#ffc47caa')
 path([[191,84],[-5,99],[-10,174],[190,89]],lit?'#fff6bdcb':'#fff4bc56')
 path([[182,84],[270,63],[270,91],[182,90]],'#fcffc677')
 path([[171,92],[192,92],[207,183],[157,183]],ivory)
 path([[187,94],[192,94],[207,183],[187,183]],'#d99d74')
 for(let i=0;i<2;i++){
  const y=115+i*33,j=i*5
  path([[167-j,y],[196+j,y-8],[199+j,y+10],[164-j,y+18]],'#c54e32')
  box(178,y-9,4,9,night)
 }
 box(165,92,34,5,night);box(171,77,22,15,night);box(174,79,16,11,'#ffce77')
 path([[165,76],[182,62],[199,76]],night);box(181,50,2,16,night)
 box(147,162,26,17,ivory);path([[141,162],[155,149],[165,149],[177,162]],'#a84736')
 box(153,168,6,11,night);box(182,160,7,19,night)
 gradient(182,85,lit?64:32,'#fffddda8','#ffb54d00');dot(182,85,4,ivory)
 path([[0,264],[50,239],[115,210],[139,184],[167,177],[198,177],[219,166],[239,169],[260,150],[275,285]],'#0b2632')
 for(let i=0;i<8;i++){
  const a=125+(i*23)%121,b=186+(i*39)%42
  path([[a-20,b+23],[a+4,b-12],[a+15,b-14],[a+2,b]],i%2?'#23444b':'#173943')
 }
 for(let j=0;j<9;j++){
  const v=[]
  for(let x=-4;x<=276;x+=5)v.push([x,208+j*8+4*Math.sin(.077*x+j)+Math.sin(x*.2)+7*Math.sin(x*.025+j)])
  path([...v,[280,290],[0,290]],j%2?'#133840':'#0c2e39')
  path(v,j%3?'#578c8c':mint,j%3?.9:1.5)
 }
 c.restore()
 dot(135,140,127,'#9bc8a58a',1);dot(135,140,132,'#569c9277',.65)
 for(let i=0;i<48;i++){
  c.save();c.translate(135,140);c.rotate(i*tau/48)
  box(-.5,-132,1,i%6?3:8,'#ffebbb9c');c.restore()
 }
}
function ocean(stage){
 const img=document.createElement('canvas');img.width=840;img.height=1120
 const {c,path,box,dot,gradient}=brush(img,420)
 const sea=c.createLinearGradient(0,0,0,560)
 sea.addColorStop(0,['#185662','#24405f','#603948'][stage-1]);sea.addColorStop(.52,['#0c3645','#132e45','#1c2d41'][stage-1]);sea.addColorStop(1,'#071b2a')
 box(0,0,420,560,sea)
 gradient(210,231,275,'#30898432','#194d5b00')
 // Nautical soundings, contour lines and surf stay below the bullets.
 for(let j=0;j<63;j++){
  const points=[]
  for(let x=-5;x<427;x+=4)points.push([x,10*j+9*Math.sin(x*.031+j*.53)+Math.sin(x*.13+j*.3)*3+5*Math.sin(x*.08-j*.31)])
  path(points,j%4?'#9dffdd0d':'#90ebd918',.75)
 }
 for(let side of [0,1]){
  c.save()
  if(side){c.translate(420,560);c.rotate(Math.PI)}
  for(let i=0;i<9;i++){
   const y=(i*83)%544
   path([[0,y],[8,y+5],[14,y+22],[6,y+29],[0,y+52]],'#0a212b')
   path([[3,y-2],[12,y+4],[19,y+20],[7,y+31],[3,y+49]],'#70ecd530',2)
  }
  c.restore()
 }
 for(let k=0;k<14;k++)dot(210,520,40+k*53,'#91ece817',.7)
 for(let x=30;x<410;x+=60)for(let y=80;y<540;y+=60){
  box(x-2,y,5,.7,'#8ed9d847');box(x,y-2,.7,5,'#8ed9d847')
 }
 for(let i=0;i<1160;i++){
  const x=(i*137.9)%420,y=(i*i*53.71)%560
  box(x,y,.55+(i%2),.65,'#d9fff022')
 }
 return img
}
const names=['移动缺口','瞄准扇射','交错风暴']
function attach(canvas){
 const {c,path,box,dot,gradient,text}=brush(canvas,420)
 const tiles=[1,2,3].map(ocean)
 function eye(x,y,t,hits,won){
  c.save();c.translate(x,y)
  const gold=won?mint:orange
  gradient(0,0,78,won?'#abffcf99':'#ff74375a','#ff883300')
  for(let i=0;i<4;i++)dot(0,0,39+i*8,'#ecf7d141',.8,t/97+i*1.6,t/97+i*1.6+1.35)
  c.save();c.rotate(t/144)
  for(let i=0;i<12;i++){
   c.rotate(tau/12)
   path([[-4,-26],[1,-46],[8,-31],[6,-23]],i%2?'#863d38':'#fb7949')
   path([[-3,-26],[1,-46],[5,-32]],i%2?gold:ivory)
  }
  c.restore()
  dot(0,0,29,'#071626');dot(0,0,28,gold,1.8)
  dot(0,0,23,'#974938',1)
  if(hits)dot(0,0,31,mint,2.4,-tau/4,-tau/4+tau*Math.min(1,hits/120))
  const open=won?2:12+1.5*Math.sin(t/14)
  c.beginPath();c.moveTo(-22,0);c.quadraticCurveTo(0,-open*1.8,22,0);c.quadraticCurveTo(0,open*1.8,-22,0)
  c.fillStyle=ivory;c.fill()
  if(!won){dot(0,0,10,gold);dot(0,0,6,night);dot(2,-3,2,ivory)}
  c.restore()
 }
 function boat(x,y,t,shield,slow){
  c.save();c.translate(x,y)
  for(let sign of [-1,1]){
   c.save();c.scale(sign,1)
   for(let j=0;j<9;j++){
    const a=(t*1.45+j*6)%52
    path([[6+a*.28,9+a],[5+(a+6)*.3,15+a]],'rgba(139,255,224,'+((52-a)/95)+')',1.8)
   }
   path([[3,0],[13,6],[15,15],[5,11]],'#147986')
   path([[3,-2],[13,6],[14,12]],mint,1.4)
   c.restore()
  }
  path([[0,-21],[8,-2],[6,14],[-6,14],[-8,-2]],ivory)
  path([[0,-18],[4,-6],[0,-9],[-4,-6]],'#ff7741')
  box(-4,6,8,5,'#135061')
  dot(0,0,16,slow?mint:'#dcffe684',slow?1.4:.8)
  if(shield){dot(0,0,22,shield%12>6?mint:ivory,2);dot(0,0,24,'#aeffe763',1)}
  dot(0,0,5,night);dot(0,0,3,'#fff')
  c.restore()
 }
 function forecast(s,f,cx){
  // Show the next gate high up. The line to the boat marks the fan's aim before release.
  let next=s.wave===1?72:96
  let wait=f<=121?121-f:(next-((f-121)%next))%next
  if(s.wave!==2 && wait<=60 && f+wait<=1200){
   const x=Tide.eye(s.t+wait+182)
   box(x-54,46,108,7,'#65e8c624')
   for(let sign of [-1,1])path([[x+sign*48,43],[x+sign*55,50],[x+sign*48,57]],mint,2)
  }
  next=s.wave===2?78:96
  const first=s.wave===2?121:169
  wait=f<=first?first-f:(next-((f-first)%next))%next
  if(s.wave!==1&&wait<=31&&f+wait<=1200){
   c.save();c.setLineDash([5,7]);path([[cx,89],[s.x,s.y]],'#ffcb89df',1.55);c.restore()
   dot(cx,83,38,orange,2,-tau/4,-tau/4+tau*(32-wait)/32)
  }
 }
 function overlay(s){
  const ready=s.mode==='ready',win=s.mode==='won',paused=s.mode==='paused'
  const title={ready:'潮汐信标',won:'灯塔已点亮',paused:'航行暂停',short:'命中不足',dead:'船体损毁'}[s.mode]
  const sub=ready?'对准风暴眼  ·  存活 60 秒  ·  命中 120 发':paused?'按 P 或回车继续航行':
   win?'你带回了最后一支船队':s.mode==='short'?'已穿过风暴，离点亮灯塔还差 '+(120-s.hit)+' 发':'风暴吞没了巡灯艇，试试穿过弹幕缺口'
  if(win){
   for(let i=0;i<14;i++){
    c.save();c.translate(210,240);c.rotate(i*tau/14);path([[0,0],[14,460],[-20,460]],'#b7ffce12');c.restore()
   }
  }
  const label=ready?'T I D E   /   S I G N A L':paused?'P A U S E':win?'B E A C O N   /   O N':'S I G N A L   /   L O S T'
  box(32,165,356,225,'#071b28ed')
  box(32,165,356,1,'#7ad6c6a1');box(32,389,356,1,'#7ad6c6a1')
  for(const x of [32,388])for(const y of [165,390]){
   box(x,y,x===32?13:-13,1.5,mint);box(x,y,1.5,y===165?13:-13,mint)
  }
  text(label,210,197,12,win?mint:orange)
  text(title,210,246,ready?42:34,ivory,'center','"SimSun",serif')
  text(sub,210,276,14,'#cce5d6')
  if(!ready)text('命中 '+s.hit+'   /   擦弹 '+s.near+'   /   脉冲 '+s.pulses,210,302,12,mint)
  else text('方向键移动 · 自动射击 · 擦弹满五格按空格清屏',210,302,12,mint)
 }
 function draw(s,opts={}){
  const {t,wave,x,y}=s,cx=Tide.eye(t),f=t-(wave-1)*1200
  const ready=s.mode==='ready'
  c.drawImage(tiles[wave-1],0,0,420,560)
  for(let j=0;j<120;j++){
   const a=(j*227.35)%412+4,b=(j*87.87+t*(.3+j%5*.26))%560
   box(a,b,.9,2+(j%9),'#93dcd228')
  }
  if(ready){
   for(let i=0;i<11;i++){
    let a=(i-5)*.19
    const v=[]
    for(let r=57;r<440;r+=10)v.push([cx+Math.sin(a)*r,84+r*Math.cos(a)])
    path(v,'#ffce8d23',.9)
    for(let r of [67,117,338,402]){
     const u=cx+Math.sin(a)*r,z=84+Math.cos(a)*r
     if(z>390&&Math.abs(u-x)<43)continue
     dot(u,z,6,'#ff7b4c66');dot(u,z,3.5,orange);dot(u,z,1.3,ivory)
    }
   }
  }else if(s.mode==='playing'||s.mode==='paused')forecast(s,f,cx)
  eye(cx,83,t,s.hit,s.mode==='won')
  for(let b of s.shots){
   box(b.x-2,b.y,4,16,'#83ffe445');box(b.x-1,b.y,2,10,mint);box(b.x-1,b.y,2,3,ivory)
  }
  if(s.flash){
   c.save();c.globalAlpha=s.flash/24
   dot(x,y,(25-s.flash)*22,mint,4);dot(x,y,(25-s.flash)*19,'#f9ffd798',1.5)
   c.restore()
  }
  boat(x,y,t,s.shield,opts.slow)
  for(let b of s.rain){
   path([[b.x,b.y],[b.x-b.vx*3,b.y-b.vy*3]],'#ff935661',4)
   dot(b.x,b.y,8,'#ffa26825');dot(b.x,b.y,5.8,'#661d24')
   dot(b.x,b.y,5,b.seen?'#ffd57c':b.kind==='wall'?orange:'#ff7049')
   dot(b.x,b.y,2.4,ivory)
   if(b.seen)dot(b.x,b.y,6.7,mint,1)
  }
  if(s.shield>60){c.strokeStyle='#ff8a52a6';c.lineWidth=4;c.strokeRect(2,2,416,556)}
  if(!ready&&f<90&&s.mode==='playing'){
   c.save();c.globalAlpha=Math.min(1,(90-f)/12)
   box(79,217,262,63,'#081f2fdc')
   text('0'+wave+'   /   '+names[wave-1],210,243,19,mint)
   text(['绿框预告下一排缺口，左右移动穿过','虚线瞄准船芯，等扇射发出再侧移','留住脉冲，穿越交叠的火线'][wave-1],210,265,12,ivory);c.restore()
  }
  // Essential readouts also live on the playfield for narrow displays and replay.
  box(0,0,420,35,'#061b29');box(0,34,420*(3600-t)/3600,2,mint)
  for(let i=0;i<3;i++){
   const u=16+20*i
   path([[u-6,20],[u,8],[u+6,20],[u,25]],i<s.hp?orange:'#24505c')
  }
  text('0'+wave+' / 03',103,22,13,'#c1ded1')
  if(!ready&&f<=120&&s.mode==='playing')text('预警',152,22,11,orange)
  text(String(s.hit).padStart(3,'0')+' / 120',222,23,16,s.hit>=120?mint:ivory)
  text((Math.ceil((3600-t)/6)/10).toFixed(1)+' s',404,23,16,ivory,'right')
  box(0,538,420,22,night)
  text('脉冲',12,553,11,mint,'left')
  for(let j=0;j<5;j++)box(46+j*28,546,25,6,j<s.energy?mint:'#2d5260')
  text(s.energy===5?'SPACE  可清屏':'擦弹  '+s.near,404,553,12,s.energy===5?mint:ivory,'right')
  if(s.mode!=='playing'&&!opts.bare){
   overlay(s)
   if(opts.replay)text('F '+t+'   /   '+(s.hp+' HP'),210,351,16,ivory)
  }
 }
 return draw
}
globalThis.Sea={attach,lighthouse,names}
})()
