import test from 'node:test'
import assert from 'node:assert/strict'
import {newHunt,rng,sites,shore,start,at,length,nearest,stepProgress} from './route.mjs'
import {drive,driver,bot} from './drive.mjs'
test('Each hunt has 12 distinct reachable sites, a known first clue and all areas',()=>{
 const used=new Set()
 for(let i=0;i<150;i++){
 const {ids}=newHunt(rng(i))
 assert.equal(new Set(ids).size,12)
 assert.equal(ids[0],4)
 for(const id of ids){
 const q=sites[id]
 assert(q.x>shore(q.z)+3)
 assert(q.hint)
 used.add(id)
 }
 for(let j=0;j<3;j++)assert.equal(ids.filter(k=>Math.floor(k/12)===j).length,4)
 }
 assert.equal(used.size,36)
})
test('A full lap crosses the start seam, rejects shortcuts and progresses in order',()=>{
 let s=-3
 for(let d=0;d<=length+5;d+=5){
 const p=at(d,2)
 s=stepProgress(s,p.x,p.z)
 assert(Math.abs(d-s)<.3)
 }
 assert(s>=length)
 const q=at(300)
 assert.equal(stepProgress(0,q.x,q.z),0)
 assert.equal(stepProgress(0,0,0),0)
})
test('Driver can steer the entire circuit with real controls',()=>{
 const p=driver(start(4),-17)
 for(let i=0;i<13000&&p.s<length;i++){
 let t=at(p.s+13+Math.abs(p.v)*.34)
 let a=Math.atan2(t.x-p.x,p.z-t.z)-p.yaw
 let delta=Math.atan2(Math.sin(a),Math.cos(a))-p.steer*.107
 drive(p,{left:delta<-.025,right:delta>.025,gas:true,stop:false,drift:false},.01,true)
 assert(nearest(p.x,p.z).distance<7.4)
 }
 assert(p.s>=length)
})
test('AI grid and times are distinct',()=>{
 let grid=new Set([4].map(i=>JSON.stringify(start(i))))
 for(let i=1;i<=5;i++){
 const p=bot(i,0)
 for(const v of grid){const q=JSON.parse(v);assert(Math.hypot(p.x-q.x,p.z-q.z)>3)}
 grid.add(JSON.stringify(p))
 assert(bot(i,180).finish)
 }
})

import {models,validModel} from './models.mjs'
import {resolveBuildings} from './collision.mjs'
import {createTraffic} from './traffic.mjs'

test('A close pass past container corners stays clear for all four models',()=>{
 const container={x:-230,z:123,w:1.75,d:6}
 for(let model=0;model<models.length;model++){
  const p=driver({model,x:-227.3,z:130,yaw:Math.PI/4})
  p.v=25
  const before={...p}
  resolveBuildings(p,[container])
  assert.deepEqual(p,before)
  // Sweep both sides of the stack with just five centimetres to spare.
  for(const d of [-1,1]){
   const x=container.x+d*(container.w+models[model].halfWidth+.05)
   const q=driver({x,z:134,model,yaw:0})
   q.v=20
   for(let i=0;i<100;i++){
    drive(q,{gas:true,left:false,right:false,stop:false,drift:false},.01,false,{solids:[container],obstacles:[]})
    assert.equal(q.x,x)
    assert(q.v>20)
   }
   assert(q.z<114)
  }
  Object.assign(p,{x:-230,z:130,yaw:0})
  resolveBuildings(p,[container])
  assert(p.z>=129+models[model].halfLength-.06)
  assert.equal(p.v,0)
 }
})
test('Model choice changes performance and invalid ids fall back to the coupe',()=>{
 assert.equal(validModel(20),0)
 assert.equal(validModel('3'),0)
 const times=models.map((m,model)=>{
  const p=driver({...start(0),model})
  drive(p,{gas:true,left:false,right:false,stop:false,drift:false},.01,true)
  return p.v
 })
 assert.equal(new Set(times).size,models.length)
 assert.equal(Math.max(...times),times[3])
})
test('Traffic stays in motion, turns around the warehouse row and yields to a parked player',()=>{
 const traffic=createTraffic(),lead=traffic.cars[1]
 const player={x:lead.x+Math.sin(lead.yaw)*14,z:lead.z-Math.cos(lead.yaw)*14}
 const initial={...player}
 for(let i=0;i<80;i++)traffic.step(player,.05)
 assert.deepEqual(player,initial)
 assert(lead.v<1)
 player.x=-300;player.z=429
 for(let i=0;i<1200;i++){
  traffic.step(player,.05)
  for(let j=0;j<traffic.cars.length;j++){
   const c=traffic.cars[j]
   for(let k=0;k<j;k++){
    const q=traffic.cars[k]
    assert((q.x-c.x)**2+(q.z-c.z)**2>3.5**2,'traffic queue overlap')
   }
   assert(Number.isFinite(c.x+c.z+c.yaw))
   assert(c.x< -281||c.x> -239||c.z<131||c.z>423)
   assert(c.v>=0&&c.v<=24)
  }
 }
 assert(traffic.cars.filter(c=>c.v>2).length>traffic.cars.length*.75)
})

import {roadSurface,selectWorld,circuits} from './route.mjs'
import {contact,fleet} from './traffic-contact.mjs'
const accelerate={gas:true,stop:false,drift:false,left:false,right:false}
const open={solids:[],obstacles:[]}

test('High speed head-on impacts brake both drivers, then traffic yields without phasing through',()=>{
 for(let model=0;model<4;model++)for(let style=0;style<3;style++){
  const t=createTraffic(),b=t.cars[1]
  b.style=style
  t.cars.splice(0,t.cars.length,b)
  const p=driver({x:b.x,z:b.z+10,yaw:0,model})
  p.v=53
  let shock=0,slowest=60
  for(let i=0;i<42;i++){
   t.step(p,.1,open,accelerate)
   shock=Math.max(shock,p.shock)
   slowest=Math.min(slowest,Math.abs(p.v))
   assert(!contact(p,b))
   if(Math.abs(b.z-p.z)<2)assert(Math.abs(b.x-p.x)>1.8)
  }
  assert(shock>.4&&slowest<10)
  assert(p.z<b.z-10&&p.v>10)
 }
})

test('No phantom side hit, with a real scrape preserving tangential speed',()=>{
 for(let gap of [.055,-.09]){
  const t=createTraffic(),b=t.cars[1]
  t.cars.splice(0,t.cars.length,b)
  const p=driver({x:b.x+fleet[b.style].w+.99+gap,z:b.z,yaw:0})
  const x=p.x
  p.v=30
  t.step(p,.01,open,accelerate)
  assert(!contact(p,b))
  assert(p.v>29)
  if(gap>0)assert.equal(p.x,x)
  else assert(b.ox<0)
 }
})

test('A broadside crash against a container leaves room to reverse',()=>{
 const t=createTraffic(),b=t.cars[1]
 t.cars.splice(0,t.cars.length,b)
 const p=driver({x:b.x-10,z:b.z+2,yaw:Math.PI/2,model:1})
 p.v=55
 const wall={x:b.x+3,z:b.z,w:1.75,d:6}
 const world={solids:[wall],obstacles:[]}
 let shock=0
 for(let i=0;i<70;i++){
  t.step(p,.04,world,i<18?accelerate:{...accelerate,gas:false,stop:true})
  shock=Math.max(shock,p.shock)
  assert((contact(p,b)?.depth||0)<.01)
  assert(p.x<wall.x-wall.w-2)
 }
 assert(shock>.5&&p.v< -8&&p.x<b.x-10)
})

test('Street and circuit shoulders blend support height and resistance in both directions',()=>{
 for(let side of [-1,1])for(let track of [false,true]){
  let prev
  for(let i=0;i<=200;i++){
   const a=side*(i-100)*.06
   const next=roadSurface(track?0:141.4+a,-200,track?8.1+a:70)
   if(prev){
    assert(Math.abs(next.lift-prev.lift)<.006)
    assert(Math.abs(next.dirt-prev.dirt)<.02)
   }
   prev=next
  }
  assert.equal(prev.dirt,side>0?1:0)
 }
 const p=driver({x:135,z:-200,yaw:Math.PI/2})
 p.v=52
 for(let i=0;i<65;i++){
  const before=p.v
  drive(p,accelerate,.01,false,open)
  assert(Math.abs(before-p.v)<.16)
 }
 assert(p.dirt>.85)
})

test('Each world has a continuous, driveable circuit and valid package locations',()=>{
 try{
  for(let id=0;id<circuits.length;id++){
   selectWorld(id)
   assert.equal(sites.length,36)
   assert.equal(length,circuits[id].length)
   const hunt=newHunt(rng(222))
   assert.equal(hunt.ids[0],[4,28,24][id])
   assert.equal(new Set(hunt.ids).size,12)
   for(let model=0;model<4;model++){
    const p=driver({...start(4),model},-17)
    for(let i=0;i<14000&&p.s<length;i++){
     const target=at(p.s+13+Math.abs(p.v)*.34)
     const a=Math.atan2(target.x-p.x,p.z-target.z)-p.yaw
     const steer=Math.atan2(Math.sin(a),Math.cos(a))-p.steer*.107
     drive(p,{...accelerate,left:steer<-.025,right:steer>.025},.01,true)
    }
    assert(p.s>=length)
   }
  }
 }finally{selectWorld(0)}
})

import {conditions,nextTime,weatherNames,daySeconds} from './climate.mjs'

test('Dusk, midnight, dawn and noon repeat over a full cycle',()=>{
 let seconds=0
 for(const hour of [18,22,6,12,18,22]){
  seconds=nextTime(seconds)
  const c=conditions(0,seconds)
  assert.equal(c.hour,hour)
  if(hour===12)assert(c.day===1&&c.lights===0)
  if(hour===22)assert(c.day===0&&c.lights===1&&c.beams===1)
  if(hour===6||hour===18)assert(c.twilight>.93)
 }
 for(let t=0;t<daySeconds;t+=.5){
  const a=conditions(1,t),b=conditions(1,t+daySeconds)
  assert(Math.abs(a.day-b.day)<1e-10)
  assert(Math.abs(a.lights-b.lights)<1e-10)
 }
})
test('Weather fronts, surface drying and lighting match the selected world',()=>{
 for(let id=0;id<3;id++){
  const forced=conditions(id,0,1),clear=conditions(id,0,2)
  assert.equal(forced.label,weatherNames[id])
  assert.equal(forced.wet,id===0?1:0)
  assert.equal(forced.snow,id===2?1:0)
  assert.equal(clear.label,'Clear')
  assert.equal(clear.beams,0)
  let peak=0,drying=false,prev=conditions(id,0)
  for(let i=1;i<1440;i++){
   const c=conditions(id,i/10)
   peak=Math.max(peak,c.storm)
   if(c.storm<.01&&c.wet+c.snow>.3)drying=true
   for(let k of ['storm','cover','wet','snow','day','lights','beams']){
    assert(c[k]>=0&&c[k]<=1)
    assert(Math.abs(c[k]-prev[k])<.025)
   }
   prev=c
  }
  assert(peak>.9)
  assert.equal(drying,id!==1)
 }
})

import {prepareRace,raceStats,profile,upgrade,award,unlocked,levels,boostSpeed} from './race.mjs'

test('Upgrades spend credits once per tier and stay with the selected race car',()=>{
 const save=profile(null,3)
 assert.equal(upgrade(save,1,0),true)
 assert.equal(save.credits,0)
 assert.equal(upgrade(save,1,0),false)
 assert.equal(upgrade(save,1,3),false)
 assert.equal(raceStats(1,save.builds[1]).speed,217)
 assert.equal(models[1].speed,211)
 assert.equal(raceStats(0,save.builds[0]).speed,207)
 save.credits=5000
 for(let i=0;i<3;i++)assert(upgrade(save,0,2))
 assert(!upgrade(save,0,2))
 assert.equal(save.credits,3200)
 const restored=profile(JSON.parse(JSON.stringify(save)),3)
 assert.deepEqual(save,restored)
 assert.equal(raceStats(0,restored.builds[0]).capacity,7)
 assert.deepEqual(raceStats(1,[4,-1,'1']),raceStats(1))
})
test('Bot levels unlock in order per world and reward a first clear just once',()=>{
 const save=profile(null,3)
 assert(!unlocked(save.best[0],1))
 assert.equal(award(save,0,1,1,45),undefined)
 assert.equal(award(save,0,0,4,160).earned,100)
 assert(!unlocked(save.best[0],1))
 for(const [i,level] of levels.entries()){
  assert(unlocked(save.best[0],i))
  assert.equal(award(save,0,i,level.target,90).earned,300+i*100)
  assert.equal(award(save,0,i,1,83).earned,100)
  assert.equal(award(save,0,i,1,87).earned,100)
  assert.equal(save.best[0][i],83)
 }
 assert(!unlocked(save.best[0],levels.length))
 assert(!unlocked(save.best[1],1))
 assert.deepEqual(profile(save,3),save)
 for(const route of circuits){
  let last=Infinity
  for(const {target,pace} of levels){
   const time=bot(6-target,250,route,pace).finish
   assert(time>0&&time<last)
   last=time
  }
 }
})
test('Nitro drains on throttle, eases off above normal speed and recharges while moving',()=>{
 const p=driver(start(0),-3)
 prepareRace(p,[3,2,0])
 const boost={...accelerate,boost:true}
 const step=input=>{
  Object.assign(p,at(200))
  drive(p,input,.01,true)
 }
 step(boost)
 assert(!p.boosting)
 p.v=12
 step({...boost,drift:true})
 assert(!p.boosting)
 assert.equal(p.nitro,4)
 for(let i=0;i<350;i++)step(boost)
 const top=p.tune.speed/3.6
 assert(p.boosting&&p.v>top&&p.v<=top+boostSpeed)
 const v=p.v
 step(accelerate)
 assert(!p.boosting&&p.v<v&&v-p.v<.3)
 for(let i=0;i<60;i++)step(boost)
 assert.equal(p.nitro,0)
 assert(!p.boosting)
 for(let i=0;i<180;i++)step(accelerate)
 assert.equal(p.nitro,0)
 for(let i=0;i<1600;i++)step(accelerate)
 assert.equal(p.nitro,4)
})
import {capture,recorder,playback,sample,standings,driftRun,scoreDrift,finishEvent,breakChain,timeTargets,medalCount} from './events.mjs'

import {courseFor} from './route.mjs'
import {grid,advanceRivals,solveGrid} from './rivals.mjs'
import {migrateLaps} from './events.mjs'

test('All stages have distinct grids and goals, continuous signed progress and no shortcuts',()=>{
 for(let w=0;w<3;w++){
  const starts=new Set(),ends=new Set()
  let last=0
  for(const key of [0,1,2,3,4,5,'practice','drift','ghost','public','private']){
   const c=courseFor(w,key),finish=c.at(c.length)
   starts.add(c.origin)
   ends.add([Math.round(finish.x),Math.round(finish.z)].join())
   if(typeof key==='number'){assert(c.length>last);last=c.length}
   const first=c.start(4)
   assert.equal(first.s,-17)
   assert.equal(c.progress(-17,c.nearest(finish.x,finish.z)),-17)
   let progress=-17
   for(let d=-17;d<c.length+8;d+=8){
    const q=c.at(d)
    progress=c.progress(progress,c.nearest(q.x,q.z))
    assert(Math.abs(progress-d)<.3)
   }
   assert(progress>=c.length)
  }
  assert.equal(starts.size,11)
  assert.equal(ends.size,11)
 }
})

test('Barrier assists face the direction of a reverse stage',()=>{
 selectWorld(0)
 const c=courseFor(0,3)
 for(const side of [-1,1]){
  const q=c.at(100,side*7.5),p=driver({...q,course:c},100)
  for(let i=0;i<150;i++)drive(p,accelerate,.01,true)
  assert(Math.cos(p.yaw-c.at(p.s).yaw)>.8)
  assert(p.s>103)
 }
})

test('Rivals transfer speed, yield after a bump and stay separated against a rail',()=>{
 const c=courseFor(0,0)
 for(let side of [-1,1]){
  const a=driver({...c.at(10,side*7.16),course:c,style:[3,1,2],model:1},10)
  const b=grid(c)[0]
  Object.assign(b,c.at(10,side*5.4),{lane:side*5.4})
  solveGrid(a,[b],c)
  assert((contact(a,b)?.depth||0)<.02)
  assert(Math.abs(c.nearest(a.x,a.z).off)<7.23)
 }
 const p=driver({...c.at(0),course:c,style:[2,1,3]},0),bot=grid(c)[0]
 Object.assign(bot,c.at(4.3),{lane:0,v:10})
 p.v=45
 solveGrid(p,[bot],c)
 assert(p.v<45&&bot.v>10&&bot.hold>0)
 for(let i=1;i<=105;i++){
  drive(p,accelerate,.01,true)
  advanceRivals([bot],c,.01,i*.01)
  solveGrid(p,[bot],c)
  assert((contact(p,bot)?.depth||0)<.02)
 }
 assert(p.s>12&&Math.abs(bot.lane)>1)
 const ghost={...p,ghost:true}
 solveGrid(p,[ghost],c)
 assert.equal(p.x,ghost.x)
})
test('Old circuit medals, levels, credits and paint survive without importing incompatible lap records',()=>{
 const save=profile({times:[67],drift:[1600],credits:400,best:[[61]],looks:[[2,1,3]]},3)
 const xp=standings(save,circuits).xp
 migrateLaps(save,circuits)
 const restored=profile(JSON.parse(JSON.stringify(save)),3)
 assert.equal(standings(restored,circuits).xp,xp)
 assert.equal(restored.times[0],0)
 assert.equal(restored.credits,400)
 assert.deepEqual(restored.looks[0],[2,1,3])
 assert(unlocked(restored.best[0],1))
 assert.equal(award(restored,0,0,1,25).earned,100)
 assert.equal(restored.best[0][0],25)
})

test('Drift scoring rewards linked forward slides only and breaks on a scrape or reset',()=>{
 const run=driftRun(),p={v:26,s:0,slip:0}
 function advance(n){
  for(let i=0;i<n;i++){
   p.s+=p.v*.01
   scoreDrift(run,p,.01)
  }
 }
 advance(50)
 assert.equal(run.points,0)
 p.slip=.34
 advance(190)
 assert(run.points>500)
 assert.equal(run.combo,2)
 p.scraped=true
 advance(4)
 assert.equal(run.combo,1)
 const total=run.points
 p.scraped=false;p.s=0
 advance(220)
 assert.equal(run.points,total)
 p.s=run.high
 advance(1000)
 assert.equal(run.combo,5)
 p.slip=0
 advance(180)
 assert.equal(run.combo,1)
 p.slip=.3
 advance(210)
 breakChain(run)
 assert.equal(run.combo,1)
 assert.equal(run.peak,5)
})
test('Ghost storage is bounded and playback interpolates time, position and wrapped heading',()=>{
 const tape=recorder()
 capture(tape,{x:1,z:3,yaw:3.1,s:-3},0)
 capture(tape,{x:3,z:5,yaw:-3.1,s:1},.1)
 capture(tape,{x:4,z:6,yaw:-3,s:3},.15,true)
 const run=playback(tape,.15)
 const q=sample(run,.05)
 assert(Math.abs(q.yaw-Math.PI)<.001)
 assert.equal(q.x,2)
 assert.equal(q.z,4)
 assert.equal(q.s,-1)
 assert.equal(sample(run,1).finish,true)
 assert.equal(sample(run,.1).x,3)
 assert.equal(playback(tape,.16),null)
 assert.equal(playback({frames:[0,0,0,0,0,0,0,0,0,0]},.2),null)
 for(let i=1;i<=20000;i++)capture(tape,{x:2,z:3,yaw:0,s:i},i*.1)
 capture(tape,{x:2,z:3,yaw:0,s:21000},2001,true)
 assert(tape.frames.length<=15000)
 assert.equal(sample(playback(tape,2001),2001).s,21000)
})
test('Career imports previous bot progress, rewards new medals once and keeps separate world records',()=>{
 const save=profile({best:[[91,80]],credits:425},3)
 assert.equal(standings(save,circuits).xp,200)
 const win=finishEvent(save,0,'ghost',57,circuits)
 assert.equal(win.xp,300)
 assert.equal(win.earned,700)
 assert.equal(win.rank,1)
 assert.equal(finishEvent(save,0,'ghost',58,circuits).xp,0)
 assert.equal(save.times[0],57)
 assert.equal(save.times[1],0)
 assert.equal(finishEvent(save,0,'drift',0,circuits).earned,0)
 assert.equal(finishEvent(save,0,'drift',1200,circuits).xp,100)
 assert.equal(finishEvent(save,0,'drift',8500,circuits).xp,200)
 assert.equal(finishEvent(save,0,'drift',5900,circuits).xp,0)
 assert.equal(medalCount(timeTargets(length)[1],timeTargets(length),true),2)
 assert.deepEqual(profile(JSON.parse(JSON.stringify(save)),3),save)
})
test('Cosmetics are per car, sanitized and independent of performance parts',()=>{
 const save=profile({looks:[[4,1,2],[-1,1.1,500]]},3)
 assert.deepEqual(save.looks,[[4,1,2],[0,0,0],[0,0,0],[0,0,0]])
 assert.deepEqual(save.builds[0],[0,0,0])
 assert.deepEqual(profile(save,3).looks,save.looks)
})

test('Open World ignores racing parts and boost input even on a prepared driver',()=>{
 const stock=driver({...at(250),model:2}),tuned={...stock}
 prepareRace(tuned,[3,3,3])
 const area={solids:[],obstacles:[]}
 for(let i=0;i<150;i++){
  drive(stock,{...accelerate,left:true},.01,false,area)
  drive(tuned,{...accelerate,left:true,boost:true},.01,false,area)
 }
 assert.equal(tuned.v,stock.v)
 assert.equal(tuned.yaw,stock.yaw)
 assert.equal(tuned.nitro,7)
 assert(!tuned.boosting)
})
