import {models,validModel,styleOf} from './models.mjs'

export const levels=[
 {name:'Rookie',pace:.62,target:3},
 {name:'Challenger',pace:.72,target:3},
 {name:'Contender',pace:.80,target:2},
 {name:'Expert',pace:.89,target:2},
 {name:'Elite',pace:.94,target:1},
 {name:'Champion',pace:1.03,target:1}
]
export const parts=['Engine','Handling','Nitro']
export const prices=[300,600,900]
export const boostSpeed=45/3.6
const tier=n=>Number.isInteger(n)&&n>=0&&n<=prices.length?n:0
export function raceStats(model,build){
 const car=models[validModel(model)]
 const [motor,grip,tank]=parts.map((_,i)=>tier(build?.[i]))
 return {...car,speed:car.speed+motor*6,acceleration:car.acceleration+motor*5,
  handling:car.handling+grip*4,capacity:4+tank}
}
export function prepareRace(p,build){
 p.tune=raceStats(p.model,build)
 p.nitro=p.tune.capacity
 p.depleted=false
 p.cooldown=0
 p.boosting=false
}
export function updateNitro(p,input,dt){
 if(p.nitro>=1)p.depleted=false
 const enabled=!p.depleted&&input.boost&&input.gas&&!p.brake&&p.v>4
 const use=enabled&&p.nitro>0?Math.min(p.nitro,dt):0
 p.boosting=use>0
 if(use){
  p.nitro-=use
  if(!p.nitro)p.depleted=true
  p.cooldown=2.5
 }else{
  p.cooldown=Math.max(0,p.cooldown-dt)
  if(!p.cooldown&&p.v>4)p.nitro=Math.min(p.tune.capacity,p.nitro+dt*.32)
 }
 return use
}
export function profile(saved,worlds){
 const records=key=>Array.from({length:worlds},(_,i)=>{
  const value=saved?.[key]?.[i]
  return Number.isFinite(value)&&value>0?value:0
 })
 return {
  honors:Array.from({length:worlds},(_,i)=>['ghost','drift'].reduce((o,k)=>{
   const n=saved?.honors?.[i]?.[k]
   o[k]=Number.isInteger(n)&&n>=0&&n<=3?n:0
   return o
  },{})),
  times:records('times'),drift:records('drift'),
  looks:models.map((_,id)=>styleOf(saved?.looks?.[id])),
  credits:Number.isSafeInteger(saved?.credits)&&saved.credits>=0?saved.credits:300,
  builds:models.map((_,id)=>parts.map((_,part)=>tier(saved?.builds?.[id]?.[part]))),
  best:Array.from({length:worlds},(_,w)=>{
   let open=true
   return levels.map((_,i)=>{
    const t=saved?.best?.[w]?.[i]
    open=open&&(t===true||Number.isFinite(t)&&t>0)
    return open?t:null
   })
  })
 }
}
export function upgrade(save,model,part){
 const build=save.builds[model]
 if(!build||!Number.isInteger(part))return false
 const price=prices[build[part]]
 if(!price||save.credits<price)return false
 save.credits-=price
 build[part]++
 return true
}
export function unlocked(best,i){
 return Number.isInteger(i)&&!!levels[i]&&(i===0||!!best[i-1])
}
export function award(save,world,i,place,time){
 const best=save.best[world]
 if(!unlocked(best,i)||!Number.isFinite(time)||time<=0)return
 const passed=place<=levels[i].target
 const first=passed&&!best[i]
 if(passed)best[i]=Math.min(typeof best[i]==='number'?best[i]:Infinity,time)
 const earned=100+(first?200+100*i:0)
 save.credits+=earned
 return {earned,passed,first}
}
