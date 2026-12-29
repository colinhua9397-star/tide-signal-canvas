// 《潮汐信标》离线验收。Node.js 24，无 npm 依赖。
// 仅加载已审阅的本地候选。JS 上下文用于复现纯逻辑，不提供安全隔离。
// 检验未知来源的代码时请使用不带凭据的隔离环境。
'use strict'
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

function suite(game, traces, baseline, selfCheck) {
  'use strict'
  const tests = []
  const initial = {
    t:0, mode:'ready', wave:1, x:210, y:472, hp:3, hit:0, near:0, energy:0,
    shield:0, pulses:0, flash:0, nextId:1, rain:[], shots:[]
  }
  const playing = {...initial, mode:'playing'}
  const eye = t => 210 + 112 * Math.sin(t/124)
  const point = (id, x, y=472) => ({id,x,y,vx:0,vy:0,seen:false,kind:'wall'})
  const rank = (a,b) => a.x-b.x || a.y-b.y
  const snapshot = s => ({
    ...Object.fromEntries(Object.keys(initial).map(k => [k,s[k]])),
    rain:s.rain.map(({id,x,y,vx,vy,kind,seen}) => ({id,x,y,vx,vy,kind,seen})).sort(rank),
    shots:s.shots.map(({x,y}) => ({x,y})).sort(rank)
  })
  const exact = /(^|\.)(t|wave|hp|hit|near|energy|shield|pulses|flash|nextId|rainN|seenN|shotsN|id|length)$/
  let frame, action, checks
  const show = x => x === undefined ? '(缺失)' : typeof x === 'number' && !isFinite(x) ? String(x) : x

  // 仅比较约定字段。允许多出私有字段，不要求数组按相同的内存顺序存储。
  function expect(field, wanted, got) {
    if (Array.isArray(wanted) && Array.isArray(got)) {
      expect(field+'.length',wanted.length,got.length)
      wanted.forEach((w,i) => expect(field+'['+i+']',w,got[i]))
    } else if (wanted && got && typeof wanted === 'object' && typeof got === 'object' && !Array.isArray(wanted)) {
      for (const k of Object.keys(wanted)) expect(field ? field+'.'+k : k, wanted[k], got[k])
    } else {
      checks++
      if (Object.is(wanted,got)) return
      if (typeof got === 'number' && typeof wanted === 'number' &&
          Math.abs(wanted-got) <= (exact.test(field) ? 0 : 1e-6)) return
      throw {field, expected:show(wanted), actual:show(got)}
    }
  }
  function test(id, title, input, fn) {
    frame=0
    action={}
    checks=0
    const row={id,title,input}
    try {
      const [expected, actual] = fn()
      expect('', expected, actual)
      Object.assign(row,{pass:true,expected,actual})
    } catch (e) {
      const failure=e && e.field ? e : {field:'执行',expected:'无异常',actual:String(e?.name || '异常').slice(0,50)}
      Object.assign(row,{pass:false,frame,action,...failure})
    }
    row.checks=checks
    tests.push(row)
  }
  function tick(s,a={}) {
    frame=s.t + (s.mode==='playing' && !a.pause && !a.restart ? 1 : 0)
    action={...a}
    const returned=game.step(s,a)
    expect('原对象返回',true,returned===s)
    expect('动作未改写',action,a)
    expect('动作键未增加',Object.keys(action).length,Object.keys(a).length)
    return s
  }
  // 局部测试允许写入指定的前置状态。三个长回放完全禁止注入状态。
  function setup(fields={}) {
    const s=tick(game.create(),{start:true})
    return Object.assign(s,fields)
  }
  if (selfCheck) {
    test('SELF','反例自检，正常实现应报错','初始 x=210，向右一帧，故意把期望多写 1',() => {
      const s=tick(setup(),{dx:1})
      return [{x:215},{x:s.x}]
    })
    return tests
  }
  test('R01-01','接口、初态与状态隔离','create 两次，待机输入，start',() => {
    for (const key of ['create','step','eye']) expect(key,'function',typeof game[key])
    const a=game.create(), b=game.create()
    expect('初值',initial,snapshot(a))
    expect('独立状态',true,a!==b && a.rain!==b.rain && a.shots!==b.shots)
    tick(a,{dx:1,burst:true,pause:true})
    expect('待机冻结',initial,snapshot(a))
    tick(a,{start:true})
    expect('独立初值',initial,snapshot(b))
    return [playing,snapshot(a)]
  })
  test('R02-01','移动、慢移、斜向与四边界','右，慢上，左下，慢右上，左上越界，右下越界',() => {
    const s=setup(), xy=g=>[g.x,g.y], d=4/Math.SQRT2, m=1.5/Math.SQRT2
    const wanted=[[214,472],[214,470.5],[214-d,470.5+d],[214-d+m,470.5+d-m],[14,145],[406,526]]
    const got=[]
    for (const a of [{dx:1},{dy:-1,slow:true},{dx:-1,dy:1},{dx:1,dy:-1,slow:true},{dx:-1,dy:-1},{dx:1,dy:1}]) {
      if(got.length===4) Object.assign(s,{x:15,y:146})
      if(got.length===5) Object.assign(s,{x:405,y:525})
      const p=xy(tick(s,a))
      expect('xy',wanted[got.length],p)
      got.push(p)
    }
    return [wanted,got]
  })
  test('R02-02','目标轨迹、自动射击','eye(0…3782) 含末波预瞄，第 7 帧右移，第 14 帧左移',() => {
    for(frame=0;frame<=3782;frame++) expect('eye',eye(frame),game.eye(frame))
    const s=setup()
    for(let i=1;i<=14;i++){
      tick(s,{dx:i===7?1:i===14?-1:0})
      const shots=i<7?[]:[{x:214,y:451-9*(i-7)}]
      if(i===14) shots.unshift({x:210,y:451})
      expect('shots',shots,snapshot(s).shots)
    }
    return [[{x:210,y:451},{x:214,y:388}],snapshot(s).shots]
  })
  test('R02-03','命中区和越界回收','第 31 帧，检查 x±34、y=60/104、刚越界、y=50',() => {
    const cx=eye(31)
    const hits=[[34,104],[-34,60],[0,82]]
    const misses=[[34.01,80],[-34.01,85],[0,59],[0,105]]
    const shots=[...hits,...misses,[0,50]].map(([dx,y])=>({x:cx+dx,y:y+9}))
    const s=tick(setup({t:30,shots}))
    return [{hit:3,shots:misses.map(([dx,y])=>({x:cx+dx,y})).sort(rank)},{hit:s.hit,shots:snapshot(s).shots}]
  })
  test('R03-01','切换、清旧雨和安全预警','从 t=0/1200/2400 开始，旧弹放在船芯，逐波推进 120 帧',() => {
    const got=[]
    for(const t of [0,1200,2400]){
      const s=setup({t,wave:Math.max(1,t/1200),rain:[point(1,210)],nextId:2})
      for(let f=1;f<=120;f++){
        tick(s)
        expect('预警',{t:t+f,wave:1+t/1200,rain:[],hp:3,mode:'playing'},s)
      }
      got.push([s.wave,s.t,s.hp,s.rain.length])
    }
    return [[[1,120,3,0],[2,1320,3,0],[3,2520,3,0]],got]
  })
  function volley(kind) {
    const plan=new Set()
    const spans=kind==='wall'?[[121,1200,72],[2521,3600,96]]:[[1321,2400,78],[2569,3600,96]]
    for(const [first,last,stride] of spans) for(let n=first;n<=last;n+=stride) plan.add(n)
    const got=[]
    for(let n=1;n<=3600;n++){
      const s=setup({t:n-1,wave:Math.max(1,Math.ceil((n-1)/1200)),x:246,y:310})
      tick(s,{dx:1})
      const points=s.rain.filter(b=>b.kind===kind).map(({x,y,vx,vy,seen})=>({x,y,vx,vy,seen}))
      const wanted=[]
      if(plan.has(n)){
        if(kind==='wall'){
          for(let x=10;x<=410;x+=25) if(Math.abs(x-eye(n+182))>58)
            wanted.push({x,y:60.8,vx:0,vy:2.8,seen:false})
        } else {
          const a=Math.atan((250-eye(n))/221)
          for(let j=-5;j<=5;j++){
            const vx=3*Math.sin(a+j*.15),vy=3*Math.cos(a+j*.15)
            wanted.push({x:eye(n)+vx,y:89+vy,vx,vy,seen:false})
          }
        }
        const ids=s.rain.map(b=>b.id).sort((a,b)=>a-b)
        expect('编号',wanted.map((_,i)=>i+1),ids)
        expect('nextId',wanted.length+1,s.nextId)
      }
      expect(kind,wanted.sort(rank),points.sort(rank))
      if(points.length) got.push(n)
    }
    return [[...plan],got]
  }
  test('R03-02','弹墙和移动缺口','1…3600 逐帧独立触发，核对整排位置、速度、编号',()=>volley('wall'))
  test('R03-03','瞄准扇和交错齐射','1…3600 逐帧独立触发，发射当步 x=246→250，y=310',()=>volley('fan'))
  test('R03-04','敌弹清理','第 11 帧，越界线上的 4 颗和线内 0.1 的 4 颗',() => {
    const xy=[[-6,210],[426,220],[240,-6],[220,566],[-5.9,210],[425.9,220],[240,-5.9],[220,565.9]]
    const s=tick(setup({t:10,rain:xy.map(([x,y],i)=>point(i+1,x,y)),nextId:9}))
    return [[5,6,7,8],s.rain.map(b=>b.id).sort((a,b)=>a-b)]
  })
  test('R04-01','同帧受伤上限','距离 8、7 和 0 的三颗同时触芯',() => {
    const s=tick(setup({t:10,rain:[point(1,218),point(2,203),point(3,210)],nextId:4}))
    return [{hp:2,shield:72,near:0,energy:0,rain:[]},{hp:s.hp,shield:s.shield,near:s.near,energy:s.energy,rain:s.rain}]
  })
  test('R04-02','伤后保护','第 11…83 帧每步送入一颗触芯弹',() => {
    const s=setup({t:10}), got=[]
    for(let dt=0;dt<=72;dt++){
      s.rain.push(point(s.nextId++,210))
      tick(s)
      expect('保护',{hp:dt<72?2:1,shield:dt<72?72-dt:72,rain:[]},s)
      if([0,71,72].includes(dt)) got.push([s.t,s.hp,s.shield])
    }
    return [[[11,2,72],[82,2,1],[83,1,72]],got]
  })
  test('R05-01','擦弹临界、重叠去重','依次测试距离 17、16、原弹 16、9、8',() => {
    const s=setup({t:10}), got=[]
    const expected=[[0,0,3],[1,1,3],[1,1,3],[2,2,3],[2,2,2]]
    for(const d of [17,16,null,9,8]){
      if(d!==null) s.rain=[point(s.nextId++,210+d)]
      tick(s)
      const row=[s.near,s.energy,s.hp]
      expect('擦弹',expected[got.length],row)
      if(d===16||d===null||d===9) expect('seen',true,s.rain[0]?.seen)
      got.push(row)
    }
    // 有保护时仍能擦弹。旧弹再次靠近不再加分，进入内圈依然会造成伤害。
    const g=setup({t:20,shield:3,rain:[point(1,225)],nextId:2})
    tick(g)
    expect('保护中擦弹',{hp:3,near:1,energy:1,shield:2},g)
    tick(g,{dx:-1})
    tick(g,{dx:1})
    expect('同弹离开后再入',{near:1,energy:1,shield:0},g)
    tick(g,{dx:1})
    tick(g,{dx:1})
    expect('同弹后续触芯',{hp:2,near:1,energy:1,rain:[]},g)
    return [expected,got]
  })
  test('R05-02','满格、拒放、消耗和重复输入','初始 4 格，2 颗擦弹，连续三步按脉冲',() => {
    const s=setup({t:10,energy:4,rain:[point(1,199),point(2,225)],nextId:3})
    const expected=[[5,2,0,2,0],[0,2,1,0,24],[0,2,1,0,23]],got=[]
    for(let k=0;k<3;k++){
      tick(s,{burst:true})
      const row=[s.energy,s.near,s.pulses,s.rain.length,s.flash]
      expect('脉冲',expected[k],row)
      got.push(row)
    }
    const g=setup({t:10,energy:4,rain:[point(1,225)],nextId:2})
    tick(g,{burst:true})
    tick(g)
    expect('未满不预存',{energy:5,pulses:0,flash:0},g)
    return [expected,got]
  })
  test('R05-03','清除旧弹并保留新弹','第 121 帧旧弹触芯，满能清屏与弹墙同帧',() => {
    const s=tick(setup({t:120,energy:5,nextId:2,rain:[point(1,210)],shots:[{x:39,y:200}]}),{burst:true})
    expect('不清己弹',[{x:39,y:191}],s.shots)
    const fresh=s.rain.length>0 && s.rain.every(b=>b.id>1 && b.kind==='wall')
    return [{hp:3,energy:0,pulses:1,fresh:true},{hp:s.hp,energy:s.energy,pulses:s.pulses,fresh}]
  })
  test('R06-01','胜负临界和结局冻结','119 命中，120 命中，末帧补足，末帧补足但失去最后一命',() => {
    const almost=tick(setup({t:3598,wave:3,hit:120}))
    expect('提前达标不提前结束',{mode:'playing',t:3599,hit:120},almost)
    const expected=[['short',119,1],['won',120,1],['won',120,1],['dead',120,0]],got=[]
    for(let k=0;k<4;k++){
      const s=setup({t:3599,wave:3,hp:1,hit:k===1?120:119,
        shots:k>=2?[{x:eye(3600),y:92}]:[],rain:k===3?[point(1,210)]:[],nextId:2})
      tick(s)
      const row=[s.mode,s.hit,s.hp]
      expect('结局',expected[k],row)
      got.push(row)
      const end=snapshot(s)
      for(const input of [{dx:-1,burst:true},{pause:true},{start:true},{}]){
        tick(s,input)
        expect('终局冻结',end,snapshot(s))
      }
    }
    return [expected,got]
  })
  test('R07-01','暂停和恢复','正常运行至 180 帧，暂停期间送入 120 步动作，恢复再前进一帧',() => {
    const s=setup()
    for(let n=0;n<180;n++) tick(s)
    const base=snapshot(s), paused={...base,mode:'paused'}
    tick(s,{pause:true,dx:1})
    expect('暂停',paused,snapshot(s))
    for(let n=0;n<120;n++){
      tick(s,{dx:1,dy:-1,burst:true})
      expect('暂停冻结',paused,snapshot(s))
    }
    tick(s,{pause:true})
    expect('恢复',base,snapshot(s))
    tick(s,{dx:1})
    return [{t:181,mode:'playing',x:214},{t:s.t,mode:s.mode,x:s.x}]
  })
  test('R07-02','跨模式重开','从 ready、playing、paused、won、dead、short 触发 restart',() => {
    const modes=['ready','playing','paused','won','dead','short'],reset=[]
    for(const mode of modes){
      const s=setup({mode,t:2803,wave:3,x:302,y:306,hit:140,hp:1,energy:5,near:25,
        shield:10,flash:2,pulses:4,nextId:30,rain:[point(29,210)],shots:[{x:91,y:135}]})
      tick(s,{restart:true,dx:1,pause:true,burst:true})
      expect('重开',playing,snapshot(s))
      reset.push(mode)
    }
    return [modes,reset]
  })

  // 数值基线离线固定。每步核验角色、波次、命中数、计时器、弹量及位置/速度总量。
  function metrics(s) {
    const sum=(a,k)=>a.reduce((total,b)=>total+Number(b[k]),0)
    return {t:s.t,mode:s.mode,wave:s.wave,x:s.x,y:s.y,hp:s.hp,hit:s.hit,near:s.near,
      energy:s.energy,shield:s.shield,pulses:s.pulses,flash:s.flash,nextId:s.nextId,
      rainN:s.rain.length,seenN:sum(s.rain,'seen'),rainX:sum(s.rain,'x'),rainY:sum(s.rain,'y'),
      rainVx:sum(s.rain,'vx'),rainVy:sum(s.rain,'vy'),shotsN:s.shots.length,
      shotsX:sum(s.shots,'x'),shotsY:sum(s.shots,'y')}
  }
  function replay(name){
    const s=setup(), rows=baseline.frames[name]
    let n=0, last
    expect('回放初始',playing,snapshot(s))
    for (const [duration,dx,dy,slow,burst] of traces[name]){
      expect('段长有效',true,Number.isInteger(duration) && duration>=1 && n+duration<=rows.length)
      for (let j=0;j<duration;j++){
        tick(s,{dx,dy,slow,burst:burst && j===0})
        const row=rows[n++]
        last=Object.fromEntries(baseline.columns.map((k,i)=>[k,row[i]]))
        expect('回放',last,metrics(s))
      }
    }
    expect('总步数',rows.length,n)
    expect('终态',name,s.mode)
    const summary=g=>({t:g.t,mode:g.mode,hp:g.hp,hit:g.hit,near:g.near,energy:g.energy,pulses:g.pulses})
    return [summary(last),summary(s)]
  }
  test('R08-01','通关回放','traces.js / won，逐步核验',()=>replay('won'))
  test('R08-02','生命耗尽回放','traces.js / dead，逐步核验',()=>replay('dead'))
  test('R08-03','命中不足回放','traces.js / short，逐步核验',()=>replay('short'))
  return tests
}

function run() {
  let target, dest, self=false
  const args=process.argv.slice(2)
  for(let i=0;i<args.length;i++){
    if(args[i]==='--self-check') self=true
    else if(args[i]==='--report' && args[i+1]) dest=path.resolve(args[++i])
    else if(args[i].startsWith('-') || target) throw new Error('参数格式')
    else target=args[i]
  }
  const name=self?'self-check':target?'candidate':'reference'
  const reportName=self?'self-check.json':target?'candidate-report.json':'report.json'
  const file=path.resolve(target || path.join(__dirname,'..','reference'),'game.js')
  const out=dest || path.join(__dirname,reportName)
  if(path.extname(out).toLowerCase()!=='.json' || path.basename(out).toLowerCase()==='expected.json')
    throw new Error('报告文件请使用独立的 JSON 文件名')

  const sandbox=vm.createContext(Object.create(null),{codeGeneration:{strings:false,wasm:false}})
  function evaluate(code,label){
    return new vm.Script(code,{filename:label}).runInContext(sandbox,{timeout:20000})
  }
  let results
  try {
    const source=fs.readFileSync(file,'utf8')
    evaluate('globalThis.module={exports:{}};\n(function(module,exports){\n'+source+'\n})(module,module.exports);','game.js')
    const data=self?{}:JSON.parse(fs.readFileSync(path.join(__dirname,'expected.json'),'utf8'))
    const traces=self?{}:require('./traces.js')
    const inputs=JSON.stringify(traces)+','+JSON.stringify(data)+','+JSON.stringify(self)
    const expr='JSON.stringify(('+suite.toString()+')(module.exports,'+inputs+'))'
    results=JSON.parse(evaluate(expr,'suite'))
  } catch (err) {
    results=[{id:self?'SELF':'R01-01',title:'加载与运行',input:'game.js',pass:false,frame:0,action:{},field:'执行',
      expected:'纯 JavaScript 逻辑可在时限内完成',actual:String(err.code || err.name || '异常').slice(0,64),checks:0}]
  }
  const passed=results.filter(r=>r.pass).length
  const ok=passed===results.length && results.length===(self?1:19)
  const report={target:name,node:process.version,tolerance:1e-6,ok,passed,total:results.length,
    assertions:results.reduce((n,r)=>n+r.checks,0),results}
  fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n','utf8')
  for(const r of results){
    console.log([r.pass?'PASS':'FAIL',r.id,r.title,'输入',r.input].join(' '))
    if(!r.pass) console.log('  首差帧 '+r.frame+'  字段 '+r.field+'  操作 '+JSON.stringify(r.action))
    console.log('  期望 '+JSON.stringify(r.expected)+'  实测 '+JSON.stringify(r.actual))
  }
  console.log(passed+'/'+results.length+' 通过 · '+report.assertions+' 个断言 · '+path.basename(out))
  process.exitCode=ok?0:1
}
try { run() }
catch {
  console.error('请核对参数与报告目录写权限。node tests/run.cjs [候选目录] [--self-check] [--report 文件.json]')
  process.exitCode=2
}
