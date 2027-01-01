// Distances are metres. North is -Z, yaw increases clockwise.
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(x,y,f)=>x+(y-x)*f
export const smooth=t=>(t=clamp(t,0,1),t*t*(3-2*t))
export function rng(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
const knots=[[-130,50],[-138,-45],[-200,-166],[-211,-273],[-154,-378],[-129,-473],[-50,-519],[93,-491],[230,-516],[382,-475],[470,-400],[450,-297],[327,-242],[304,-170],[402,-120],[514,-60],[506,63],[416,173],[445,292],[478,402],[412,478],[241,486],[52,486],[-70,477],[-130,400],[-130,222]]

export const destinations=[
 {name:'Breakwater',race:'Coast Sprint',road:'Coast Road',ridge:'Pine Ridge'},
 {name:'Red Canyon',race:'Mesa Run',road:'Rim Road',ridge:'Red Mesa'},
 {name:'Frost Valley',race:'Glacier Pass',road:'Lake Road',ridge:'Ice Ridge'}
]
export const validWorld=id=>Number.isInteger(id)&&id>=0&&id<destinations.length?id:0
function circuit(knots){
const track=[]
let len=0
for(let i=0;i<knots.length;i++){
 const [a,b,c,d]=[-1,0,1,2].map(j=>knots[(i+j+knots.length)%knots.length])
 for(let n=0;n<48;n++){
  const t=n/48
  const [x,z]=[0,1].map(k=>b[k]+.5*t*(c[k]-a[k]+t*(2*a[k]-5*b[k]+4*c[k]-d[k]+t*(3*(b[k]-c[k])+d[k]-a[k]))))
  if(track.length) len+=Math.hypot(track.at(-1).x-x,track.at(-1).z-z)
  track.push({x,z,s:len})
 }
}
const length=len+Math.hypot(track.at(-1).x-track[0].x,track.at(-1).z-track[0].z)
for(let i=0;i<track.length;i++){
 const a=track.at(i-1),b=track[(i+1)%track.length],p=track[i]
 p.yaw=Math.atan2(b.x-a.x,a.z-b.z)
}
function at(s,offset=0){
 s=(s%length+length)%length
 let i=0,j=track.length
 while(j-i>1){let m=(i+j)>>1;if(track[m].s<=s)i=m;else j=m}
 const a=track[i],b=track[j]||track[0],t=(s-a.s)/((b.s||length)-a.s)
 const yaw=a.yaw+Math.atan2(Math.sin(b.yaw-a.yaw),Math.cos(b.yaw-a.yaw))*t
 return {x:lerp(a.x,b.x,t)+Math.cos(yaw)*offset,z:lerp(a.z,b.z,t)+Math.sin(yaw)*offset,yaw,s}
}
function nearest(x,z){
 let best=1e9,s=0
 for(let i=0;i<track.length;i++){
  const p=track[i],r=(x-p.x)**2+(z-p.z)**2
  if(r<best){best=r;s=p.s}
 }
 let p=at(s)
 p=at(s+(x-p.x)*Math.sin(p.yaw)-(z-p.z)*Math.cos(p.yaw))
 return {...p,off:(x-p.x)*Math.cos(p.yaw)+(z-p.z)*Math.sin(p.yaw),distance:Math.hypot(x-p.x,z-p.z)}
}
function stepProgress(previous,x,z){
 const p=nearest(x,z)
 let delta=p.s-previous
 if(delta>length/2)delta-=length
 if(delta< -length/2)delta+=length
 return p.distance<11&&Math.abs(delta)<30?previous+delta:previous
}
const start=(i)=>at(-7*Math.floor(i/2)-3,i%2?2.45:-2.45)

 return {at,track,nearest,stepProgress,length,start}
}
export const circuits=[
 circuit(knots),
 circuit([[-130,50],[-151,-44],[-251,-149],[-263,-272],[-182,-356],[-157,-464],[-54,-500],[21,-398],[124,-378],[228,-474],[366,-495],[458,-411],[362,-283],[405,-195],[515,-119],[482,12],[382,79],[397,196],[516,307],[496,438],[383,500],[225,459],[70,499],[-70,477],[-130,400],[-130,222]]),
 circuit([[-130,50],[-115,-65],[-173,-161],[-158,-276],[-206,-394],[-118,-489],[28,-481],[151,-510],[283,-457],[339,-342],[464,-293],[492,-189],[413,-86],[389,-7],[511,116],[476,238],[393,305],[414,420],[337,488],[224,505],[95,461],[-70,477],[-130,400],[-130,222]])
]

// Gates are sixteenths of the world road. Race distance is measured from the
// start gantry in the direction of travel, independent of the road's seam.
const stages={
 0:[1,5,1],1:[7,2,-1],2:[5,12,1],3:[13,4,-1],4:[8,3,1],5:[4,6,-1],
 practice:[11,1,1],drift:[2,7,-1],ghost:[0,15,1],public:[14,10,1],private:[9,11,-1]
}
const districts=[
 ['Coast Road','Bay View','Cliffs','Overlook','North Point','Pine Ridge','Summit','East Bluff','Switchbacks','Highlands','East Bend','Headland','South Hill','Promenade','Marina','Wharf'],
 ['Rim Road','Dry Gulch','Sandstone','Mesa Arch','West Butte','High Desert','Rim Trail','Red Rock','Quarry','Dry Wash','East Fork','Badlands','South Mesa','Dunes','Depot','Landing'],
 ['Lake Road','Lake View','Snowfield','North Peak','Icefall','Silver Fir','Glacier','East Peak','Timberline','Ice Bend','Snow Bank','Lookout','South Pass','Lodge','Lakefront','Pier']
]
export function courseFor(world,key){
 const road=circuits[world],lap=road.length
 const [from,to,dir]=stages[key]
 const origin=lap*from/16,distance=lap*((dir*(to-from)+16)%16)/16
 function point(s,off=0){
  const p=road.at(origin+s*dir,off*dir)
  if(dir<0)p.yaw+=Math.PI
  p.s=s
  return p
 }
 function progress(previous,q){
  let delta=dir*(q.s-origin)-previous
  delta-=Math.round(delta/lap)*lap
  return q.distance<11&&Math.abs(delta)<30?previous+delta:previous
 }
 const start=i=>point(-7*Math.floor(i/2)-3,i%2?2.45:-2.45)
 return {key,dir,origin,length:distance,at:point,start,progress,nearest:road.nearest,
  name:districts[world][from]+' → '+districts[world][to],km:(distance/1000).toFixed(2)+' km'}
}
export let worldId=0
export let {at,track,nearest,stepProgress,length,start}=circuits[0]
export const colors=[0xf7660b,0xc9d1da,0x1657ae,0xa51d20,0x188279,0xf5ae19]
export const coastX=z=> {
 let lo=0,hi=48*5
 while(hi-lo>1){let m=(lo+hi)>>1;if(track[m].z>z)lo=m;else hi=m}
 let a=track[lo],b=track[hi]
 return lerp(a.x,b.x,clamp((z-a.z)/(b.z-a.z),0,1))
}
export const shore=z=>lerp(coastX(z)-24,-318,smooth((z+28)/115))-smooth((-z-400)/170)*120
export function altitude(x,z){
 const north=smooth((70-z)/440),east=smooth((x-310)/210)
 const hills=5*Math.sin(.018*x+.008*z)+6*Math.cos(.022*z)+4*Math.sin(.029*x-.02*z)
 const relief=worldId===2?1.42:worldId===1?.75:1
 return relief*north*(22+7*Math.sin(.009*z)+hills*.6)+east*(20+5*Math.sin(.02*z))+smooth((z-435)/115)*3
}
export const streets=[]
function line(x,z,u,v){streets.push({x,z,u,v})}
for(let x of [-294,-215,-45,45,135,225,315])line(x,100,x,x< -130?400:486)
for(let z of [100,200,300,400])line(-294,z,z===200||z===400?442:315,z)
line(135,-504,135,100);line(315,-166,315,100);line(-130,0,513,0)
export const onStreet=(x,z)=>streets.some(p=>x>=p.x-6&&x<=p.u+6&&z>=p.z-6&&z<=p.v+6)
const dock={x:-300,z:429,yaw:0}
export let spawn=dock
export const sites=[]
function site(x,z,hint){sites.push({x,z,hint})}
for(let i=1;i<=6;i++){
 const z=402-(i-1)*50
 site(-284,z,'Where the trawlers tie up, look for a blue door marked '+['','one','two','three','four','five','six'][i]+'.')
 site(-309,z-18,'At Old Wharf, check the water’s edge beside berth '+i+'.')
}
for(let [x,z,place] of [[-45,200,'Arcade'],[135,100,'Station'],[225,300,'Market'],[315,400,'Cinema'],[45,400,'Hotel'],[315,200,'Museum']]){
 site(x+5,z-11,'Look just north of the '+place+' junction, by the eastern curb.')
 site(x-12,z+5,'Take the west exit at '+place+' and check the south curb.')
}
export const landmarks=[[-294,265,'Old Wharf'],[-45,200,'Arcade'],[135,100,'Station'],[225,300,'Market'],[315,400,'Cinema'],[45,400,'Hotel'],[315,200,'Museum']]
export const signs=[]
export function selectWorld(id){
 worldId=validWorld(id)
 ;({at,track,nearest,stepProgress,length,start}=circuits[worldId])
 spawn=worldId?at(worldId===1?420:85):dock
 signs.length=0;landmarks.length=7;sites.length=24
for(let [s,name] of [[138,'Bay View'],[365,'Cliffside'],[620,'The Overlook'],[885,'North Point'],[1150,'Pine Ridge'],[1410,'Summit Pass']]){
 if(worldId)name=(worldId===1?['Dry Gulch','Sandstone','Mesa Arch','West Butte','High Desert','Rim Trail']:['Lake View','Snowfield','North Peak','Icefall','Silver Fir','Glacier Pass'])[signs.length]
 let p=at(s,8.7)
 signs.push({...p,name});landmarks.push([p.x,p.z,name])
 for(let side of [-1,1]){
 let q=at(s+side*16,7.4)
 site(q.x,q.z,'Find the “'+name+'” sign on the circuit. Search the same shoulder, a few car lengths '+(side<0?'before':'past')+' the sign in the direction of the chevrons.')
 }
}
}
selectWorld(0)
export function newHunt(random=Math.random){
 let ids=[]
 for(let j=0;j<3;j++){
 let pool=Array.from({length:12},(_,i)=>i+j*12)
 if(!worldId&&!j){ids.push(4);pool.splice(4,1)}
 if(worldId&&j===2)ids.push(...pool.splice(worldId===1?4:0,1))
 while(ids.length<(j+1)*4)ids.push(...pool.splice(Math.floor(random()*pool.length),1))
 }
 if(worldId)ids.unshift(...ids.splice(8,4))
 return {ids,found:[],index:0}
}


// Blend the shoulder across a car width instead of switching at the centre.
export function roadSurface(x,z,distance){
 let street=Infinity
 for(const p of streets){
  const dx=Math.max(p.x-x,x-p.u),dz=Math.max(p.z-z,z-p.v)
  street=Math.min(street,p.x===p.u?Math.max(dx-6.4,dz):Math.max(dx,dz-6.4))
 }
 const town=Math.max(-318-x,x-334,91-z,z-435)
 const edge=Math.min(distance-8.1,street,town)
 const lift=Math.max(.129*smooth((10.45-distance)/2.75),.095*smooth((1.85-street)/2.36),.044*smooth((1.4-town)/2.1))
 return {lift:.012+lift,dirt:smooth((edge+1.3)/5.3)}
}
