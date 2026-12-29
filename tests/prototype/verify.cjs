// Offline. Test exactly the engine embedded in tide.html.
const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const html = fs.readFileSync(__dirname+'/tide.html','utf8')
const Tide = vm.runInNewContext(html.split('<script id="engine">')[1].split('</script>')[0]+'\nTide')
const vessel = new Tide()
const point = d => ({x:vessel.x+d,y:vessel.y})
const edge=point(16)
for (const [b,hit,hp,energy] of [
 [point(17),false,3,0], [edge,false,3,1], [edge,false,3,1],
 [point(9),false,3,2], [point(8),true,2,2], [point(0),true,2,2]
]) {
 assert.equal(vessel.touch(b),hit)
 assert.equal(vessel.hp,hp)
 assert.equal(vessel.energy,energy)
}
console.log('PASS radius 17/16/16 (repeat)/9/8/0 (shield)')
vessel.tick(0,0,false,true)
assert.equal(vessel.energy,2)
assert.equal(vessel.pulses,0)
vessel.energy=5
vessel.tick(0,0,false,true)
assert.equal(vessel.rain.length,0)
assert.equal(vessel.energy,0)
assert.equal(vessel.pulses,1)
console.log('PASS pulse threshold, clear and debit')
function replay(tracking){
 const g = new Tide()
 for (let i=0;i<900;i++){
  const dir=tracking?Math.sign(Tide.eye(i+34)-g.x):0
  g.tick(dir,0,false,tracking&&g.energy===5)
 }
 return [g.state,g.t,g.hp,g.hit,g.near,g.pulses]
}
for(const [tracking,expected] of [[false,['lost',453,0,12,5,0]],[true,['won',900,1,122,15,3]]]){
 for(let n=0;n<10;n++)assert.deepEqual(replay(tracking),expected)
 console.log('PASS x10 [state,tick,hp,hits,grazes,pulses]',expected)
}
