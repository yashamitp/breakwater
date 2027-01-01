// Each first bot clear or event medal earns 100 XP, including existing saves.
export const ranks=[
 {name:'Rookie',xp:0},
 {name:'Street',xp:300},
 {name:'Pro',xp:900},
 {name:'Elite',xp:1800},
 {name:'Legend',xp:3000}
]
export const medals=['Unranked','Bronze','Silver','Gold']
export const driftTargets=[1200,3600,7500]
export const timeTargets=length=>[30,40,49].map(speed=>Math.ceil(length/speed)+3)
export function medalCount(score,targets,timed=false){
 return score>0?targets.filter(t=>timed?score<=t:score>=t).length:0
}
export function standings(save,circuits){
 let xp=0
 const worlds=circuits.map(({length},w)=>{
  const clears=save.best[w].filter(Boolean).length
  const drift=Math.max(save.honors[w].drift,medalCount(save.drift[w],driftTargets))
  const ghost=Math.max(save.honors[w].ghost,medalCount(save.times[w],timeTargets(length),true))
  xp+=(clears+drift+ghost)*100
  return {clears,drift,ghost}
 })
 const rank=ranks.findLastIndex(r=>xp>=r.xp)
 return {xp,rank,worlds}
}
// Old times were measured on a full lap. Carry over the rewards and clears
// without treating an unrelated time or replay as a new stage record.
export function migrateLaps(save,circuits){
 save.honors=standings(save,circuits).worlds.map(({ghost,drift})=>({ghost,drift}))
 save.times.fill(0);save.drift.fill(0)
 for(const world of save.best)for(let i=0;i<world.length;i++)if(world[i])world[i]=true
 return save
}
export function finishEvent(save,w,mode,value,circuits){
 const before=standings(save,circuits)
 const timed=mode==='ghost',records=timed?save.times:save.drift,previous=records[w]
 const improved=value>0&&(!previous||(timed?value<previous:value>previous))
 if(improved)records[w]=value
 const after=standings(save,circuits)
 const xp=after.xp-before.xp
 const earned=(value>0?100:0)+xp*2
 save.credits+=earned
 return {previous,improved,earned,xp,rank:after.rank}
}

export function driftRun(){
 return {points:0,chain:0,combo:1,peak:1,grace:0,high:0,sliding:false}
}
export function breakChain(run){
 run.grace=run.chain=0
 run.combo=1
 run.sliding=false
}
// Only newly covered track counts. Backtracking or circling cannot farm points.
export function scoreDrift(run,p,dt){
 const distance=Math.min(p.s-run.high,Math.max(0,p.v)*dt*1.2)
 run.high=Math.max(run.high,p.s)
 if(p.scraped||p.v<0)return breakChain(run)
 const angle=Math.abs(p.slip)
 run.sliding=angle>.115&&p.v>9&&distance>0
 if(run.sliding){
  run.chain+=distance
  run.combo=Math.min(5,1+Math.floor(run.chain/42))
  run.peak=Math.max(run.peak,run.combo)
  run.points+=distance*angle*32*run.combo
  run.grace=1.75
 }else if((run.grace-=dt)<=0)breakChain(run)
}

// Quantized position + heading at ~12 Hz. Thin long runs instead of dropping the finish.
export function recorder(){
 return {frames:[],interval:80}
}
export function capture(tape,p,seconds,final=false){
 const ms=Math.round(seconds*1000),f=tape.frames
 if(f.length&&ms-f[f.length-5]<tape.interval){
  if(!final)return
  if(ms<=f[f.length-5])f.length-=5
 }
 if(f.length>=15000){
  for(let i=10;i<f.length;i+=10)for(let j=0;j<5;j++)f[i/2+j]=f[i+j]
  f.length/=2;tape.interval*=2
 }
 f.push(ms,Math.round(p.x*100),Math.round(p.z*100),Math.round(p.yaw*1000),Math.round(p.s*100))
}
export function playback(record,time){
 const f=record?.frames
 if(!time||!Array.isArray(f)||f.length<10||f.length>15000||f.length%5||
    f[0]!==0||f[f.length-5]!==Math.round(time*1000)||
    !f.every((v,i)=>Number.isSafeInteger(v)&&(i%5!==0||!i||v>f[i-5])))return null
 return {frames:f,index:0,car:{ghost:true,model:record.model,v:0}}
}
export function sample(run,seconds){
 const f=run.frames,t=Math.max(0,seconds*1000),q=run.car
 let i=run.index
 while(i&&t<f[i])i-=5
 while(i+10<f.length&&t>f[i+5])i+=5
 run.index=i
 const span=f[i+5]-f[i],u=Math.min(1,(t-f[i])/span)
 q.x=(f[i+1]+(f[i+6]-f[i+1])*u)/100
 q.z=(f[i+2]+(f[i+7]-f[i+2])*u)/100
 const turn=(f[i+8]-f[i+3])/1000
 q.yaw=f[i+3]/1000+Math.atan2(Math.sin(turn),Math.cos(turn))*u
 q.s=(f[i+4]+(f[i+9]-f[i+4])*u)/100
 q.v=(f[i+9]-f[i+4])*10/span
 q.finish=t>=f[f.length-5]
 return q
}
