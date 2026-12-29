// 《潮汐信标》素材与输入练习台。此文件没有游戏循环。
(function () {
  'use strict';
  const ctx = document.querySelector('canvas').getContext('2d');
  ctx.scale(2, 2);

  function polygon(points, colour) {
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.fillStyle = colour;
    ctx.fill();
  }
  function disc(x, y, radius, colour) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = colour;
    ctx.fill();
  }
  function bar(x, y, w, h, colour) {
    ctx.fillStyle = colour;
    ctx.fillRect(x, y, w, h);
  }
  function gradient(x0, y0, x1, y1, stops) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    stops.forEach(([position, colour]) => g.addColorStop(position, colour));
    return g;
  }

  function lighthouse() {
    // 塔身、礁石和灯束均为矢量图形，可单独移植。
    const dark = '#0c2638', milk = '#f3edd2', rust = '#f27649';
    polygon([[104,264],[116,157],[136,157],[148,264]], milk);
    polygon([[110,211],[113,185],[139,197],[142,223]], rust);
    polygon([[104,262],[107,235],[145,251],[148,262]], rust);
    polygon([[104,262],[116,157],[125,157],[120,262]], '#1023406b');
    for (const y of [178,207,237]) bar(124,y,4,9,dark);
    bar(108,153,36,6,dark);
    for (const x of [109,114,138,143]) bar(x,145,1,9,dark);
    bar(108,145,36,1,dark);
    bar(115,131,22,22,dark);
    bar(117,133,18,14,'#ffdc99');
    bar(125,115,2,12,dark);
    polygon([[111,131],[126,119],[141,131]], dark);
    polygon([[126,118],[143,112],[126,110]], rust);
    disc(126,140,18,'#fff2c621');
    polygon([[126,140],[420,71],[420,169]],gradient(126,140,420,140,
      [[0,'#fff9dbea'],[1,'#ffee9e08']]));
    disc(126,140,4,'#fff6cf');
    bar(65,235,39,21,dark);
    polygon([[61,235],[75,221],[95,221],[108,235]],dark);
    for (const x of [74,85]) bar(x,240,4,7,'#ffc17c');
    polygon([[0,245],[36,257],[72,249],[111,242],[148,252],[153,260],[188,271],
      [201,287],[224,289],[231,298],[156,301],[98,296],[84,306],[0,311]],dark);
    polygon([[110,242],[148,252],[153,260],[188,271],[200,286],[152,270],[132,251]],'#305060');
    polygon([[21,280],[70,263],[115,267],[85,278],[67,294],[0,305]],'#102032');
    polygon([[0,308],[86,304],[97,294],[174,299],[229,297],[183,301],[92,307],[0,318]],'#a0ebdd85');
  }

  function sea() {
    const sky = gradient(0,0,0,285,[[0,'#091b2e'],[.46,'#215672'],[.78,'#749d9d'],[1,'#ffc08f']]);
    bar(0,0,420,285,sky);
    for (let i=0;i<103;i++) {
      const x=(37*i*i+117*i+9)%421, y=(47*i+11)%205;
      disc(x,y,i%4===2?1:.55,'#ddfffba6');
    }
    for (const [x,y] of [[59,67],[172,107],[345,55]]) {
      bar(x-4,y,9,1,'#fcffe8');
      bar(x,y-5,1,11,'#fcffe8');
    }
    const sun=gradient(0,138,0,275,[[0,'#fff3ca'],[.61,'#ffb477'],[1,'#ff7554']]);
    disc(296,211,92,'#ffcb8312');
    disc(296,211,75,'#ffcb831f');
    disc(296,211,63,sun);
    // 晚霞与远山
    for (const [x,y,w] of [[-12,178,171],[33,187,145],[164,192,102],[184,211,209],[284,217,138],
                            [298,182,172],[285,185,79],[120,226,165],[293,239,113]]) {
      polygon([[x,y],[x+w*.6,y-2],[x+w,y],[x+w*.1,y+2]],'#ffe2c864');
    }
    polygon([[0,245],[57,222],[80,236],[166,220],[178,232],[201,229],[267,260],[341,248],
      [365,224],[420,211],[420,280],[0,280]],'#436678');
    polygon([[0,259],[165,249],[212,272],[255,262],[275,270],[346,263],[389,239],[420,246],
      [420,280],[0,280]],'#2c4e5e');
    polygon([[347,280],[420,252],[420,282]],'#17314b');
    const water=gradient(0,280,0,560,[[0,'#4b999f'],[.2,'#256175'],[.69,'#10364b'],[1,'#071d32']]);
    bar(0,280,420,280,water);
    for (let i=0;i<85;i++) {
      const y=280+(i*67)%232;
      const x=274+Math.sin(i*12)*27, w=9+Math.cos(i*4)*8+(512-y)/9;
      bar(x,y,w,(i%3+1)*.6,y<330?'#ffdb91c9':'#ffe5af42');
    }
    for (let i=0;i<460;i++) {
      const x=(i*87)%501-39, y=281+(i*53)%283, w=(3+i%27)*(y-135)/230;
      polygon([[x-w,y+2],[x,y-1],[x+w*.5,y],[x,y+1]],i%5===0?'#b1f5ec49':'#061f4152');
    }
    lighthouse();
    for (const [x,y,w] of [[216,160,17],[235,147,10],[248,166,12]]) {
      polygon([[x-w*.6,y-3],[x,y],[x+w*.6,y-4],[x,y+3]],'#1a3b4c');
    }
    // 刻度作为可选的画布标记。
    for (let x=15;x<=405;x+=15) bar(x,17,1,x%75===0?9:4,'#b0ead499');
    for (let y=45;y<=525;y+=20) {
      bar(14,y,4,1,'#c1e6e391'); bar(402,y,4,1,'#c1e6e391');
    }
    ctx.fillStyle='#c4f6eb';
    ctx.font='bold 11px Consolas, monospace';
    ctx.fillText('01   /   TIDE SIGNAL',29,52);
    ctx.fillText('N',385,52);
  }

  function boat(x, y) {
    ctx.save();
    ctx.translate(x,y);
    for (const sign of [1,-1]) {
      ctx.save();
      ctx.scale(sign,1);
      polygon([[3,5],[7,14],[24,38],[8,26]],'#bcfce13d');
      polygon([[2,-7],[14,12],[4,7]],'#68cfb8');
      polygon([[0,-21],[6,-5],[5,10],[0,13]],'#d2fff0');
      polygon([[0,-15],[3,-3],[0,4]],'#ff8551');
      ctx.restore();
    }
    disc(0,0,5,'#082534');
    disc(0,0,3,'#ffffff');
    ctx.restore();
  }

  function drop(x, y) {
    disc(x,y,9,'#ff6e382e');
    disc(x,y,5,'#ff7646');
    disc(x,y,2,'#fff7ce');
  }

  // 仅记录本页响应的游戏按键，保存在内存中。离开或刷新页面后清空。
  const bindings = {
    KeyW:'up', ArrowUp:'up', KeyA:'left', ArrowLeft:'left',
    KeyS:'down', ArrowDown:'down', KeyD:'right', ArrowRight:'right',
    ShiftLeft:'slow', ShiftRight:'slow', Space:'burst',
    Enter:'start', KeyP:'pause', KeyR:'restart'
  };
  const labels = {up:'上',down:'下',left:'左',right:'右',slow:'Shift',
    burst:'空格',start:'Enter',pause:'P',restart:'R'};
  const presses = new Set(), impulses = new Set(), recent = [];
  const held = action => [...presses].some(code => bindings[code] === action);
  function axes() {
    return {
      dx:Number(held('right'))-Number(held('left')),
      dy:Number(held('down'))-Number(held('up')),
      slow:held('slow')
    };
  }
  // 控制命令只读一次。调用者负责按当前模式解释 Enter，并在失焦时暂停。
  function sample() {
    const a=axes();
    for (const name of impulses) a[name]=true;
    impulses.clear();
    return a;
  }
  function meters() {
    const {dx,dy,slow}=axes();
    document.querySelector('#values').textContent='dx '+dx+'　dy '+dy+'　slow '+Number(slow);
    document.querySelector('#history').textContent=recent.join(' · ') || '等待按键';
    document.querySelectorAll('kbd').forEach(k=>k.classList.toggle('on',held(k.dataset.key)));
  }
  window.addEventListener('keydown',e=>{
    if (!Object.hasOwn(bindings,e.code) || e.ctrlKey || e.altKey || e.metaKey) return;
    e.preventDefault();
    if (e.repeat || presses.has(e.code)) return;
    const action=bindings[e.code];
    presses.add(e.code);
    if (['start','restart','pause','burst'].includes(action)) impulses.add(action);
    recent.push(labels[action]);
    if (recent.length>5) recent.shift();
    meters();
  });
  window.addEventListener('keyup',e=>{
    if (presses.delete(e.code)) meters();
  });
  window.addEventListener('blur',()=>{
    presses.clear();
    impulses.clear();
    recent.length=0;
    meters();
  });

  globalThis.Studio={ctx,sea,boat,drop,sample};
  const state=Tide.create();
  sea();
  boat(state.x,state.y);
  // TODO 接入时钟、输入采样、核心状态和界面。请移除练习台文字并加入正式界面。
})();
