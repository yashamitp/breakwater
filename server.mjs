import {WebSocketServer} from 'ws'
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {networkInterfaces} from 'node:os'
import {execFile} from 'node:child_process'
import {randomInt} from 'node:crypto'
import {validModel,styleOf} from './game/models.mjs'
import {raceStats,boostSpeed} from './game/race.mjs'
import {grid,advanceRivals,solveGrid} from './game/rivals.mjs'
import {courseFor,validWorld} from './game/route.mjs'
const lan=process.argv.includes('--lan')
const port=Number(process.env.PORT||(lan?8090:8089))
const addresses=Object.values(networkInterfaces()).flat().filter(a=>a.family==='IPv4'&&!a.internal&&/^(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[0-1])\.)/.test(a.address))
if(lan&&!addresses.length){console.error('No private IPv4 network address found. Connect to your local network first.');process.exit(1)}
const host=lan?addresses[0].address:process.env.HOST||'127.0.0.1'
const server=createServer((req,res)=>{
 if(req.url!=='/'&&req.url!=='/Breakwater.html'){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-cache'})
 res.end(readFileSync(new URL('./Breakwater.html',import.meta.url)))
})
const rooms=new Map(),ws=new WebSocketServer({server,maxPayload:1024,verifyClient:({origin,req})=>{try{return new URL(origin).host===req.headers.host}catch{return false}}})
const send=(p,msg)=>{if(p.socket.readyState===1&&p.socket.bufferedAmount<32768)p.socket.send(JSON.stringify(msg))}
function waiting(r){
 if(r.public)r.auto=Date.now()+(r.players.length===1?10000:6500)
 for(let p of r.players)send(p,{type:'waiting',world:r.world,wait:r.public?r.auto-Date.now():null,id:p.id,host:r.players[0]===p,players:r.players.map(x=>x.name),code:r.public?'':r.code})
}
function begin(r){
 r.start=Date.now()+3800
 r.bots=r.public&&r.players.length===1
 r.field=r.bots?grid(r.route):[]
 r.simTime=0
 r.players.forEach((p,i)=>{
 if(r.bots)i=4
 Object.assign(p,r.route.start(i),{s:-7*Math.floor(i/2)-3,v:0,last:r.start,finish:null})
 send(p,{type:'start',bots:r.bots,id:p.id,delay:3800,i,course:r.route.key})
 })
}
function snapshots(r){
 const elapsed=(Date.now()-r.start)/1000
 if(elapsed>0){
  if(r.bots){
   // Integrate short steps so a fast pass cannot skip over an entire car.
   const remaining=elapsed-r.simTime
   const count=Math.min(60,Math.ceil(remaining*100))
   for(let i=0;i<count;i++){
    r.simTime+=remaining/count
    advanceRivals(r.field,r.route,remaining/count,r.simTime)
    solveGrid(r.players[0],r.field,r.route)
   }
  }else solveGrid(null,r.players,r.route)
 }
 const players=r.players.map(({id,name,x,z,yaw,v,s,finish,model,seaGlass,style,boosting})=>({id,name,x,z,yaw,v,s,finish,model,seaGlass,style,boosting}))
 for(const car of r.field)players.push({...car,name:'Bot '+(car.id-6)})
 for(let p of r.players)send(p,{type:'state',players,elapsed})
}
ws.on('connection',socket=>{
 let r,p={socket},count=0,then=Date.now()
 const error=message=>{send(p,{type:'error',message});socket.close()}
 socket.on('message',data=>{
 let m
 try{m=JSON.parse(data)}catch{return socket.close()}
 if(!m||typeof m!=='object')return
 const now=Date.now()
 if(now-then>=1000){then=now;count=0}
 if(++count>100)return socket.close()
 if(!r){
 const world=validWorld(m.world)
 if(!['public','private','join'].includes(m.type))return error('Choose a room first.')
 if(m.type==='join'){
 const room=rooms.get(m.code)
 if(!room||room.start||room.players.length>=6||room.public)return error('Room unavailable. Check your code or create a new room.')
 r=room
 }else{
 if(m.type==='public')r=[...rooms.values()].find(a=>a.public&&a.world===world&&!a.start&&a.players.length<6)
 if(!r){
 let code
 do{code=randomInt(36**4,36**5).toString(36).toUpperCase()}while(rooms.has(code))
 r={code,world,route:courseFor(world,m.type),public:m.type==='public',players:[]};rooms.set(code,r)
 }}
 p.style=styleOf(m.style)
 p.model=validModel(m.model);p.seaGlass=m.seaGlass===true
 p.maxSpeed=raceStats(p.model,m.build).speed/3.6+boostSpeed
 p.id=[0,1,2,3,4,5].find(id=>!r.players.some(a=>a.id===id));p.name='Driver '+(p.id+1)
 r.players.push(p);waiting(r)

 return
 }
 if(!r.start){
 if(m.type==='start'&&r.players[0]===p&&r.players.length>1)begin(r)
 return
 }
 if(m.type!=='drive'||now<r.start||p.finish)return
 if(![m.x,m.z,m.yaw,m.v].every(Number.isFinite)||m.v< -12||m.v>p.maxSpeed+.01)return
 const {nearest,length,progress}=r.route
 const q=nearest(m.x,m.z),dt=Math.min(.55,(now-p.last)/1000)
 if(q.distance>9.1||Math.hypot(m.x-p.x,m.z-p.z)>(p.maxSpeed+4)*dt+7)return
 const s=progress(p.s,q)
 if(s===p.s){
  const here=r.route.at(p.s)
  if(Math.hypot(here.x-m.x,here.z-m.z)>15)return
 }
 if(s>(now-r.start)*(p.maxSpeed+1)/1000+4)return
 Object.assign(p,{x:m.x,z:m.z,yaw:m.yaw,v:m.v,kx:0,kz:0,boosting:m.boosting===true,last:now,s})
 if(p.s>=length){p.finish=(now-r.start)/1000;snapshots(r)}
 })
 socket.on('close',()=>{
 if(!r)return
 if(!p.finish)r.players=r.players.filter(q=>q!==p)
 if(!r.players.some(q=>q.socket.readyState===1))rooms.delete(r.code)
 else if(!r.start)waiting(r)
 })
 socket.on('error',()=>socket.terminate())
})
setInterval(()=>{
 for(let r of rooms.values()){
 if(r.start)snapshots(r)
 else if(r.public&&r.players.length&&Date.now()>=r.auto)begin(r)
 }
},50).unref()
server.on('error',e=>{console.error(e.code==='EADDRINUSE'?'This port is already in use. Close the earlier server or choose another port.':e.message);process.exitCode=1})
server.listen(port,host,()=>{
 console.log((lan?'Share this address with drivers on the same network':'Breakwater')+'   http://'+host+':'+server.address().port+'/')
 if(process.argv.includes('--open')&&process.platform==='win32')execFile('explorer.exe',['http://'+host+':'+server.address().port+'/'])
})

