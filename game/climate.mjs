import {smooth} from './route.mjs'

export const weatherNames=['Rain','Dust','Snow']
export const daySeconds=240
const startHour=15.5
export function nextTime(seconds){
 const h=(startHour+seconds*24/daySeconds)%24
 const next=[6,12,18,22,30].find(v=>v>h+.1)
 return seconds+(next-h)*daySeconds/24
}
export function conditions(world,seconds,weatherMode=0){
 const hour=(startHour+seconds*24/daySeconds)%24
 const angle=(hour-6)*Math.PI/12
 const sun=Math.sin(angle)
 const day=smooth((sun+.26)/.57)
 const twilight=1-smooth(Math.abs(sun-.02)/.41)
 const lights=1-smooth((sun+.02)/.24)
 // Each region has its own repeating front. Cloud and mist arrive first,
 // then the shower, then a slower drying or melting period.
 const period=[112,143,126][world],t=seconds%period
 const front=(start,end,rise,fall)=>smooth((t-start)/rise)*smooth((end-t)/fall)
 const auto=weatherMode===0,forced=weatherMode===1?1:0
 const storm=auto?front(11,period*.65,14,17)*(.87+.13*Math.sin(seconds*.38)):forced
 const cover=auto?front(3,period*.72,16,21):forced
 const surface=auto?front(12,period*.91,23,period*.31):forced
 const minutes=Math.floor(hour*60+.00001)%1440
 const clock=String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0')
 return {hour,clock,sun,angle,day,lights,twilight,storm,cover,
  beams:Math.max(lights,.7*cover),wet:world===0?surface:0,snow:world===2?surface:0,
  label:storm>.09?weatherNames[world]:cover>.2?(world===1?'Haze':'Cloudy'):'Clear'}
}
