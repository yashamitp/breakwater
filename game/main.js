import {grid,advanceRivals,solveGrid} from './rivals.mjs'
import {migrateLaps,standings,ranks as careerRanks,driftRun,scoreDrift,breakChain,capture,recorder,playback,sample,finishEvent,timeTargets,driftTargets,medals,medalCount} from './events.mjs'
import {levels,profile,raceStats,unlocked,award,upgrade,prepareRace} from './race.mjs'
import {conditions,nextTime,weatherNames} from './climate.mjs'
import {createTraffic} from './traffic.mjs'
import {models,validModel,paints,alloys,stripes} from './models.mjs'
import {preload} from './textures.js'
import {createUI} from './ui.js'
import {graphics} from './renderer.js'
import {map} from './map.js'
import {driver,drive} from './drive.mjs'
import {courseFor,circuits,worldId,selectWorld,destinations,sites,spawn,newHunt,at,clamp,nearest} from './route.mjs'
try{selectWorld(Number(localStorage.getItem('bw-world')))}catch{}
const saveKey=()=>worldId?'bw-hunt-'+worldId:'breakwater-save-1'
const canvas=document.querySelector('#world'),ui=createUI(action),keys=new Set()
let gfx,view,mode='',p=driver(spawn),opponents=[],hunt=load(),quality='Auto',sound=true
let deadline=0,ws,myId,startTime=0,elapsed=0,last=0,stamp=0,packet=0,look=0,drag=null,snap=true,finish=null,gamepadOld=[],saveFail=false
let skyTime=0,weatherMode=0,climate=conditions(worldId,0)
let traffic,selected=0,seaGlass=!!hunt.reward,garageMode,rotation=0
try{
 selected=validModel(Number(localStorage.getItem('bw-car')))
 seaGlass=seaGlass&&localStorage.getItem('bw-paint')!=='stock'
}catch{}
const raceKey='bw-racing-2'
const trials=circuits.map((_,i)=>courseFor(i,'ghost'))
let savedRace,legacy,level=-1
try{
 savedRace=JSON.parse(localStorage.getItem(raceKey))
 if(!savedRace)legacy=JSON.parse(localStorage.getItem('bw-racing-1'))
}catch{}
const career=profile(savedRace||legacy,destinations.length)
if(legacy)migrateLaps(career,circuits)
let run,tape,replay,editing=false,draft,initialGlass
const solo=()=>mode==='drift'||mode==='ghost'
const style=()=>editing?draft:career.looks[selected]
const replayKey=()=> 'bw-stage-ghost-'+worldId
function bestGhost(){
 try{return playback(JSON.parse(localStorage.getItem(replayKey())),career.times[worldId])}catch{return null}
}
function progress(){
 return standings(career,trials)
}
const tuned=id=>raceStats(id,career.builds[id])
function saveCareer(){
 try{localStorage.setItem(raceKey,JSON.stringify(career));return true}catch{return false}
}
function changeWorld(id){
 if(worldId===id)return
 save()
 const reward=hunt.reward
 selectWorld(id)
 hunt=load()
 hunt.reward=!!(reward||hunt.reward)
 if(hunt.reward)save()
 traffic=null;p=driver(hunt.pos||spawn)
 gfx.switchWorld()
 try{localStorage.setItem('bw-world',worldId)}catch{}
}
function garage(kind,index=selected){
 garageMode=kind;selected=(index+models.length)%models.length
 screen('garage',{mode:kind,index:selected,models:kind==='race'?models.map((_,i)=>tuned(i)):models,reward:hunt.reward,seaGlass,editing,style:style(),rank:progress().rank})
 gfx.preview(selected,seaGlass,rotation,style())
}
function selectVehicle(){
 p.model=selected;p.seaGlass=seaGlass;p.style=career.looks[selected]
}
const online=location.protocol.startsWith('http')
const running=()=>view==='race'||view==='hunt'
const send=m=>{if(ws?.readyState===1)ws.send(JSON.stringify(m))}
function load(){
 try{
 const h=JSON.parse(localStorage.getItem(saveKey()))
 if(h?.ids?.length===12&&h.ids.every(i=>sites[i])&&Array.isArray(h.found)&&h.ids[h.index]!=null)return h
 }catch{}
 return newHunt()
}
function save(){
 try{localStorage.setItem(saveKey(),JSON.stringify(hunt))}catch{saveFail=true}
}
function screen(v,data={}){
 view=v;keys.clear();drag=null;look=0
 if((v==='pause'||v==='result')&&!data.hunt)data.course=p.course
 ui.show(v,data)
 if(v==='map')map(ui.map,p,true,false,[])
 if(!running())engineAudio(0,true)
}
let audio,volume,motor
function initAudio(){
 if(!sound||!window.AudioContext)return
 if(audio){audio.resume().catch(()=>{});return}
 audio=new AudioContext()
 volume=audio.createGain();volume.gain.value=0;volume.connect(audio.destination)
 let filter=audio.createBiquadFilter();filter.type='lowpass';filter.frequency.value=380;filter.connect(volume)
 motor=audio.createOscillator();motor.type='sawtooth';motor.connect(filter);motor.start()
 let sub=audio.createOscillator();sub.type='triangle';sub.frequency.value=52;sub.connect(filter);sub.start()
}
function engineAudio(v,off=false){
 if(!audio)return
 volume.gain.setTargetAtTime(off||!sound?0:.033+Math.min(.026,v*.0008),audio.currentTime,.08)
 motor.frequency.setTargetAtTime(49+(p.boosting?32:0)+v*2.3+(v%11)*6,audio.currentTime,.09)
}
function disconnect(){
 if(ws){ws.onclose=ws.onmessage=ws.onerror=null;ws.close();ws=null}
}
function lobby(message=''){
 disconnect();mode='';level=-1
 screen('lobby',{online,message,career:progress(),car:models[selected].name,credits:career.credits})
}
function raceMenu(view,message=''){
 disconnect();mode='';level=-1
 const best=career.best[worldId]
 screen(view,{message,career:progress(),drift:career.drift[worldId],time:career.times[worldId],
  record:fmt(career.times[worldId]),targets:timeTargets(trials[worldId].length),hasGhost:view==='trial'&&!!bestGhost(),credits:career.credits,car:tuned(selected),build:career.builds[selected],
  times:best.map(t=>t===true?'Cleared':t?fmt(t):''),next:best.indexOf(null)})
}
function connect(type,code){
 disconnect()
 const socket=ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host)
 socket.onopen=()=>send({type,code,world:worldId,model:selected,seaGlass,style:career.looks[selected],build:career.builds[selected]})
 socket.onerror=()=>lobby('Unable to connect to the race server.')
 socket.onclose=()=>lobby('Connection closed. Rejoin a match to race again.')
 socket.onmessage=e=>{
 let m=JSON.parse(e.data)
 if(m.type==='error')return lobby(m.message)
 if(m.type==='waiting'){changeWorld(m.world??0);deadline=performance.now()+m.wait;myId=m.id;screen('waiting',m)}
 if(m.type==='start'){begin('live',m.i,m.delay,m.course);if(m.bots)ui.toast(destinations[worldId].race+'   ·   5 bot opponents')}
 if(m.type==='state'&&mode==='live'){
 const previousTimes=opponents.map(q=>q.finish).join()
 opponents=m.players.filter(q=>q.id!==myId).map(q=>({...q,received:performance.now()}))
 const me=m.players.find(q=>q.id===myId)
 if(!me)return
 if(finish){if(previousTimes!==opponents.map(q=>q.finish).join())result();return}
 let delta=m.elapsed-elapsed
 if(Math.abs(delta)>.14)startTime=performance.now()-m.elapsed*1000
 if(me.finish&&!finish){
 finish=me.finish;result()
 }else if(m.elapsed>0&&Math.abs(p.s-me.s)>26){Object.assign(p,me);snap=true}
 }
 }
}
function updateCases(){
 gfx.world.cases.forEach((obj,i)=>obj.visible=mode==='hunt'&&hunt.ids.includes(i)&&!hunt.found.includes(i))
}
function begin(kind,slot=0,delay=3300,match){
 if(kind==='practice')slot=4
 else level=-1
 skyTime=kind==='hunt'?hunt.skyTime||0:0
 weatherMode=0
 climate=conditions(worldId,skyTime)
 mode=kind;elapsed=-delay/1000;finish=null;opponents=[]
 const course=kind==='hunt'?null:courseFor(worldId,match??(level>=0?level:kind))
 gfx.world.setCourse(course)
 p=course?driver(course.start(slot),-7*Math.floor(slot/2)-3):driver(hunt.pos||spawn)
 p.course=course
 if(kind==='hunt'&&hunt.found.length===12)return result()
 selectVehicle()
 if(kind==='hunt')traffic??=createTraffic()
 else prepareRace(p,career.builds[selected])
 run=kind==='drift'?driftRun():null
 p.driftEvent=!!run
 tape=kind==='ghost'?recorder():null
 replay=tape?bestGhost():null
 if(tape)capture(tape,p,0)
 if(replay){
  opponents=[sample(replay,0)]
  gfx.prepareGhost(replay.car.model)
 }
 updateCases();snap=true;startTime=performance.now()+delay
 if(kind==='practice')opponents=grid(course,levels[level]?.pace)
 screen(kind==='hunt'?'hunt':'race',data())
 if(kind==='hunt')ui.toast(saveFail?'Saving unavailable in this browser':matchMedia('(pointer:coarse)').matches?'Use the pedals and arrows. Tap the clue to change it.':'WASD to drive   ·   M map   ·   Q change clue')
}
let generation=0
async function prepare(fn){
 const token=++generation
 if(!gfx){
 screen('loading')
 await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
 if(token!==generation)return
 try{
 await preload
 gfx=graphics(canvas)

 }catch(err){console.error(err);screen('error',{message:'3D graphics could not start. Enable WebGL 2 and hardware acceleration in your browser. '+err.message});return}
 }
 if(token===generation)fn()
}
function abandon(){
 if(editing){editing=false;seaGlass=initialGlass}
 tape=run=replay=null
 if(mode==='hunt'&&hunt.found.length<12){hunt.pos={x:p.x,z:p.z,yaw:p.yaw};save()}
 disconnect();mode='';opponents=[];p=driver(hunt.pos||spawn);generation++;screen('menu')
}
function pauseScreen(){
 screen('pause',{live:mode==='live',solo:solo(),hunt:mode==='hunt',quality,clock:climate.clock,weather:['Auto',weatherNames[worldId],'Clear'][weatherMode]})
}
function adjustSky(id){
 if(mode==='live'||!mode)return
 if(id==='clock')skyTime=nextTime(skyTime)
 else weatherMode=(weatherMode+1)%3
 climate=conditions(worldId,skyTime,weatherMode)
 if(mode==='hunt')hunt.skyTime=skyTime
 snap=true
 if(view==='pause'){
  gfx.draw(p,opponents,0,0,true,mode==='hunt'?traffic.cars:null,climate)
  pauseScreen()
 }else ui.toast(id==='clock'?'Time   ·   '+climate.clock:'Weather   ·   '+['Auto',weatherNames[worldId],'Clear'][weatherMode])
}
function pause(){
 if(mode==='practice'||solo())elapsed=(performance.now()-startTime)/1000
 pauseScreen()
}
function reset(){
 if(run)breakChain(run)
 if(mode==='hunt'){
 const n=nearest(p.x,p.z)
 p=driver(n.distance<45?at(n.s):spawn)
 }else Object.assign(p,driver(p.course.at(p.s),p.s),{boosting:false})
 selectVehicle();snap=true;look=0
}
function resume(){
 if(!mode)return action('hunt')
 if(mode==='practice'||solo())startTime=performance.now()-elapsed*1000
 screen(mode==='hunt'?'hunt':'race',data())
}
function cycle(){
 if(hunt.found.length===12)return
 do{hunt.index=(hunt.index+1)%12}while(hunt.found.includes(hunt.ids[hunt.index]))
 save();ui.hud(data())
}
function action(id,arg){
 if(id==='sound'){sound=!sound;if(sound)initAudio();engineAudio(0,true);return}
 initAudio()
 switch(id){
 case 'lobby':case 'hunt':
  rotation=0
  return prepare(()=>garage(id==='lobby'?'race':'hunt'))
 case 'world':changeWorld(arg);return garage(garageMode)
 case 'prevCar':return garage(garageMode,selected-1)
 case 'nextCar':return garage(garageMode,selected+1)
 case 'selectCar':return garage(garageMode,validModel(arg))
 case 'customize':
  editing=true;initialGlass=seaGlass;draft=career.looks[selected].slice()
  return garage(garageMode)
 case 'cancelStyle':
  editing=false;seaGlass=initialGlass
  return garage(garageMode)
 case 'applyStyle':
  career.looks[selected]=draft;editing=false
  garage(garageMode)
  try{if(hunt.reward)localStorage.setItem('bw-paint',seaGlass?'glass':'stock')}catch{}
  return ui.toast(saveCareer()?'Style saved':'Style applied for this session')
 case 'paint':seaGlass=hunt.reward&&!seaGlass;return garage(garageMode)
 case 'shade':case 'rim':case 'stripe':{
  const slot=['shade','rim','stripe'].indexOf(id)
  if(!editing||![paints,alloys,stripes][slot][arg]||(!slot&&arg>7+progress().rank))return
  if(!slot)seaGlass=false
  draft[slot]=arg
  return garage(garageMode)
 }
 case 'confirmCar':
  try{
   localStorage.setItem('bw-car',String(selected))
   if(hunt.reward)localStorage.setItem('bw-paint',seaGlass?'glass':'stock')
  }catch{}
  return garageMode==='race'?lobby():begin('hunt')
 case 'menu':return abandon()
 case 'careerWorld':changeWorld(arg);return lobby()
 case 'raceMenu':return lobby()
 case 'career':case 'slide':case 'trial':case 'levels':case 'tuning':return raceMenu(id)
 case 'upgrade':
  if(view==='tuning'&&upgrade(career,selected,arg))
   raceMenu('tuning',saveCareer()?'':'Unable to save. Changes last for this session.')
  return
 case 'level':
  if(!unlocked(career.best[worldId],arg))return
  level=arg
  return begin('practice')
 case 'drift':case 'ghost':return begin(id)
 case 'practice':level=-1;return prepare(()=>begin('practice'))

 case 'private':case 'public':case 'join':return prepare(()=>connect(id,arg))
 case 'start':return send({type:'start'})
 case 'map':if(!mode)p=driver(hunt.pos||spawn);return screen('map',data())
 case 'pause':return pause()
 case 'resume':return resume()
 case 'reset':reset();return resume()
 case 'clock':case 'weather':return adjustSky(id)
 case 'quality':quality=({Auto:'High',High:'Low',Low:'Auto'})[quality];gfx.adjust(quality);pauseScreen();return
 case 'again':if(solo())return begin(mode);if(mode==='live')return lobby();if(mode==='practice')return begin('practice')
 case 'new':hunt={...newHunt(),reward:hunt.reward};save();return begin('hunt')
 case 'next':return cycle()
 }
}
const fmt=s=>{let n=Math.max(0,Math.floor(s*1000));return String(Math.floor(n/60000)).padStart(2,'0')+':'+String(Math.floor(n/1000)%60).padStart(2,'0')+'.'+String(n%1000).padStart(3,'0')}
function ranking(){
 return [{name:'You',s:p.s,finish},...opponents].sort((a,b)=>(a.finish||Infinity)-(b.finish||Infinity)||b.s-a.s)
}
function soloResult(){
 const timed=mode==='ghost',value=timed?finish:Math.floor(run.points)
 const before=progress()
 const {previous,improved,earned,xp,rank}=finishEvent(career,worldId,mode,value,trials)
 const score=timed?fmt(value):value+' pts'
 const medal=medals[medalCount(value,timed?timeTargets(p.course.length):driftTargets,timed)]
 let message=score+'   /   '+medal+'\n+'+earned+' CR   ·   +'+xp+' XP'
 if(rank>before.rank)message+='   ·   '+paints[7+rank][0]+' paint unlocked'
 if(timed&&improved){
  capture(tape,p,finish,true)
  try{localStorage.setItem(replayKey(),JSON.stringify({model:selected,frames:tape.frames}))}
  catch{message+='\nGhost storage unavailable.'}
 }
 if(!saveCareer())message+='\nUnable to save progress.'
 const best=timed?career.times[worldId]:career.drift[worldId]
 const rows=['Personal best    '+(timed?fmt(best):best+' pts'),
  timed?(previous?'Previous best    '+fmt(previous):'First timed run'):'Peak combo    ×'+run.peak,
  careerRanks[rank].name+'    '+(before.xp+xp)+' XP']
 screen('result',{solo:true,message,rows,title:improved?'Personal best':timed?'Run complete':'Drift complete'})
}
function result(){
 if(solo())return soloResult()
 if(mode==='hunt'){
 if(!hunt.reward)seaGlass=true
 hunt.reward=true;save()
 screen('result',{hunt:true,title:worldId?destinations[worldId].name+' cleared':'Bay cleared',message:'All 12 packages collected. Sea Glass paint unlocked for your next drive.',rows:[]})
 }else{
 const ranks=ranking(),place=ranks.findIndex(q=>q.name==='You')+1
 let title=place===1?'You won':'Finished '+place+' / '+ranks.length
 let message=p.course.name+'   ·   '+fmt(finish),nextLevel=null
 if(mode==='practice'&&level>=0){
  const oldRank=progress().rank
  const {earned,passed,first}=award(career,worldId,level,place,finish)
  if(passed&&level+1<levels.length)nextLevel=level+1
  title=passed?(nextLevel===null?'Series won':'Level cleared'):'Try again'
  message='Level '+(level+1)+'   /   '+place+' of 6   /   '+fmt(finish)+'\n+'+earned+' CR   ·   '+career.credits+' CR total'
  if(first)message+='   ·   +100 XP'
  if(first&&nextLevel!==null)message+='\nLevel '+(nextLevel+1)+' unlocked'
  if(progress().rank>oldRank)message+='   ·   '+paints[8+oldRank][0]+' paint unlocked'
  if(!saveCareer())message+='\nUnable to save. Changes last for this session.'
 }
 screen('result',{title,message,level,nextLevel,rows:ranks.map((q,i)=>(i+1)+'   '+q.name+'   '+(q.finish?fmt(q.finish):'Racing'))})
 if(opponents.every(q=>q.finish))disconnect()
 }
}
function data(){
 let v=Math.abs(p.v),race=mode==='practice'||mode==='live'||solo()
 let info='',metric=''
 if(run){
  metric=String(Math.floor(run.points))
  info=(run.sliding?'Sliding':run.grace>0?'Link the next slide':'Steer + handbrake')+'   /   ×'+run.combo
 }else if(tape){
  const gap=replay?p.s-opponents[0].s:0
  metric=replay?(gap<0?'−':'+')+Math.abs(Math.round(gap))+' m':'—'
  info=replay?'Best   /   '+fmt(career.times[worldId]):'Finish to set a ghost'
 }
 return {course:p.course,remaining:race?Math.max(0,Math.ceil(p.course.length-p.s))+' m':'',mode,metric,info,level,boosting:p.boosting,nitro:race?Math.round(100*p.nitro/p.tune.capacity):0,depleted:p.depleted,
 conditions:climate.clock+'   /   '+climate.label,speed:v*3.6,gear:p.v<-.1?'R':String(Math.min(6,1+Math.floor(v/10.5))),position:ranking().findIndex(q=>q.name==='You')+1,total:opponents.length+1,progress:race?clamp(Math.floor(p.s/p.course.length*100),0,100):0,time:fmt(elapsed),clue:hunt.found.length===12?'All cases recovered.':sites[hunt.ids[hunt.index]].hint,clueNumber:hunt.index+1,found:hunt.found.length,center:race?(elapsed<0?String(Math.ceil(-elapsed)):elapsed<.95?'GO':Math.cos(p.yaw-p.course.at(p.s).yaw)<-.3?'Wrong way':''):''}
}
function checkFind(){
 for(const id of hunt.ids){
 const q=sites[id]
 if(!hunt.found.includes(id)&&Math.hypot(q.x-p.x,q.z-p.z)<=3.2){
 hunt.found.push(id);gfx.world.cases[id].visible=false
 hunt.pos={x:p.x,z:p.z,yaw:p.yaw};save()
 if(hunt.found.length===12)return result()
 if(id===hunt.ids[hunt.index])cycle()
 ui.toast('Package recovered   •   '+hunt.found.length+' / 12');return
 }
 }
}
function shortcut(code){
 if(running()||view==='pause'){
  if(code==='KeyN')adjustSky('clock')
  if(code==='KeyV')adjustSky('weather')
 }
 if(code==='Escape'){
 if(editing)action('cancelStyle')
 else if(['career','levels','slide','trial','tuning'].includes(view))lobby()
 else if(running())pause()
 else if(view==='pause'||view==='map')resume()
 else abandon()
 }
 if(code==='KeyM'&&(view==='hunt'||view==='menu'||view==='map'))action(view==='map'?'resume':'map')
 if(code==='KeyQ'&&(view==='hunt'||view==='map'))cycle()
 if(code==='KeyR'&&running())reset()
}
window.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.target.tagName==='SELECT'||e.target.tagName==='INPUT'&&e.code!=='Escape'||e.ctrlKey||e.altKey||e.metaKey)return
 if(view==='garage'&&e.code==='Enter'&&e.target.tagName==='BUTTON')return
 if(view==='garage'&&['ArrowLeft','ArrowRight','Enter'].includes(e.code)){
  e.preventDefault()
  if(editing){if(!e.repeat&&e.code==='Enter')action('applyStyle');return}
  if(!e.repeat)action(e.code==='ArrowLeft'?'prevCar':e.code==='ArrowRight'?'nextCar':'confirmCar')
  return
 }
 if(running()&&['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault()
 if(!e.repeat)shortcut(e.code)
 keys.add(e.code)
})
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('blur',()=>{keys.clear();if(running()&&mode!=='live')pause()})
canvas.addEventListener('pointerdown',e=>{if(running()||view==='garage'){canvas.setPointerCapture(e.pointerId);drag=e.clientX}})
canvas.addEventListener('pointermove',e=>{if(drag==null)return
 if(view==='garage'){rotation+=(e.clientX-drag)*7/innerWidth;drag=e.clientX}
 else look=(drag-e.clientX)*6/innerWidth})
canvas.addEventListener('lostpointercapture',()=>drag=null)
function controls(){
 const pad=navigator.getGamepads?.()[0],axis=pad?.axes[0]||0
 const down=(k,a,b)=>keys.has(k)||keys.has(a)||ui.keys.has(k)||!!pad?.buttons[b]?.pressed
 if(pad){
 for(let [b,k] of [[9,'Escape'],[2,'KeyR'],[3,'KeyM'],[1,'KeyQ']]){
 let hit=pad.buttons[b]?.pressed;if(hit&&!gamepadOld[b])shortcut(k);gamepadOld[b]=hit
 }}
 return {boost:down('ShiftLeft','ShiftRight',5),gas:down('KeyW','ArrowUp',7)||ui.keys.has('ShiftLeft')||(mode==='drift'&&ui.keys.has('Space')),stop:down('KeyS','ArrowDown',6),left:down('KeyA','ArrowLeft',14)||axis<-.18,right:down('KeyD','ArrowRight',15)||axis>.18,drift:down('Space','Space',0)}
}
function tick(now){
 requestAnimationFrame(tick)
 let dt=Math.min(.1,(now-last)*.001);last=now
 if(view==='garage')return gfx.preview(selected,seaGlass,rotation,style())
 if(view==='waiting'){
 const timer=document.getElementById('matchTimer')
 const seconds=String(Math.max(0,Math.ceil((deadline-now)/1000)))
 if(timer&&timer.textContent!==seconds)timer.textContent=seconds
 }
 if(!gfx||!running()&&!(mode==='live'&&view==='pause'))return
 const input=controls()
 if(mode!=='hunt')elapsed=(now-startTime)/1000
 skyTime=mode==='live'?Math.max(0,elapsed):skyTime+dt
 if(mode==='hunt')hunt.skyTime=skyTime
 climate=conditions(worldId,skyTime,weatherMode)
 if(mode==='live'&&elapsed>=0)for(const q of opponents){
  if(q.finish)continue
  const t=clamp((now-q.received)/1000,0,.08)
  q.x+=Math.sin(q.yaw)*q.v*t;q.z-=Math.cos(q.yaw)*q.v*t
  q.s+=q.v*t;q.received=now
 }
 if(running()&&(mode==='hunt'||elapsed>=0)){
 if(mode==='hunt'){
  traffic.step(p,dt,gfx.world,input)
  checkFind()
 }else{
  const raceDt=Math.min(dt,elapsed)
  const steps=Math.max(1,Math.ceil(raceDt*100)),h=raceDt/steps
  for(let i=0;i<steps;i++){
   drive(p,input,h,true,gfx.world)
   if(mode==='practice')advanceRivals(opponents,p.course,h,elapsed-raceDt+(i+1)*h)
   if(!solo())solveGrid(p,opponents,p.course)
   if(run)scoreDrift(run,p,h)
  }
  if(replay)sample(replay,elapsed)
  if(tape&&p.s<p.course.length)capture(tape,p,elapsed)
 }
 if((mode==='practice'||solo())&&p.s>=p.course.length){finish=elapsed;result()}
 }
 // Finished rivals coast beyond the banner instead of vanishing on the line.
 if(mode==='practice'||mode==='live')for(const q of opponents){
  if(!q.finish)continue
  const distance=Math.min(145,Math.max(0,elapsed-q.finish)*Math.max(22,q.v))
  Object.assign(q,p.course.at(p.course.length+distance,q.lane??0))
 }
 if(mode==='live'&&now-packet>=36){send({type:'drive',x:p.x,z:p.z,yaw:p.yaw,v:p.v,boosting:p.boosting});packet=now}
 if(!running())return
 if(drag==null)look*=Math.exp(-dt*6)
 gfx.draw(p,opponents,dt,look,snap,mode==='hunt'?traffic.cars:null,climate);snap=false
 if(now-stamp>56){
 stamp=now;ui.hud(data());map(ui.map,p,false,mode!=='hunt',opponents)
 engineAudio(Math.abs(p.v))
 }
}
window.addEventListener('pagehide',()=>{if(mode==='hunt')abandon()})
if(TEST)window.bw={action,get at(){return p.course?.at||at},sites,drive,driver,sky(t,w=0){skyTime=t;weatherMode=w;snap=true},get state(){return {p,opponents,hunt,view,gfx,mode,elapsed,traffic,climate,run,career,replay}},move(q){Object.assign(p,q);snap=true},setTime(t){startTime=performance.now()-t*1000}}
screen('menu')
requestAnimationFrame(tick)

