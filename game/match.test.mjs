import test from 'node:test'
import assert from 'node:assert/strict'
import {fork} from 'node:child_process'
import {once} from 'node:events'
import {WebSocket} from 'ws'
import {setTimeout as delay} from 'node:timers/promises'

test('Public fallback, human-only rooms and cancellation when the lobby changes', {timeout:30000},async t=>{
 const server=fork(new URL('../server.mjs',import.meta.url),[],{silent:true,env:{...process.env,HOST:'127.0.0.1',PORT:'0'}})
 t.after(()=>server.kill())
 const [out]=await once(server.stdout,'data')
 const url=out.toString().match(/http:\/\/[^/]+/)[0]
 async function enter(type,model=0,world=0,build=[]){
  const socket=new WebSocket(url.replace('http','ws'),{origin:url})
  const list=[]
  socket.on('message',data=>list.push(JSON.parse(data)))
  t.after(()=>socket.terminate())
  await once(socket,'open')
  socket.send(JSON.stringify({type,model,world,build,style:[3,2,1]}))
  return {socket,list}
 }
 const first=await enter('public',0,0,[3,0,0])
 const second=await enter('public')
 const privateRoom=await enter('private')
 const canyon=await enter('public',1,1)
 const snow=await enter('public',2,2)
 await delay(400)
 second.socket.close()
 await delay(500)
 const wait=first.list.at(-1)
 assert.equal(wait.players.length,1)
 assert.equal(canyon.list.at(-1).world,1)
 assert.equal(snow.list.at(-1).world,2)
 assert.equal(snow.list.at(-1).players.length,1)
 assert.equal(Math.ceil(wait.wait/1000),10)
 await delay(10300)
 for(let driver of [first,canyon,snow])assert(driver.list.some(m=>m.type==='start'&&m.bots))
 const state=first.list.at(-1)
 assert.equal(state.players.length,6)
 assert.deepEqual(state.players[0].style,[3,2,1])
 assert.equal(state.players.filter(q=>q.name.startsWith('Bot ')).length,5)
 assert.equal(privateRoom.list.at(-1).type,'waiting')
 const a=await enter('public',3),b=await enter('public',1)
 await delay(7000)
 for(let client of [a,b]){
  assert(client.list.some(m=>m.type==='start'&&!m.bots))
  assert.deepEqual(client.list.at(-1).players.map(p=>p.model),[3,1])
 }
 // Boosted engine tier 3 can reach 75 m/s. Higher speeds are ignored.
 const {x,z,yaw}=first.list.at(-1).players[0]
 first.socket.send(JSON.stringify({type:'drive',x,z,yaw,v:74,boosting:true}))
 await delay(250)
 assert.equal(first.list.at(-1).players[0].v,74)
 assert.equal(first.list.at(-1).players[0].boosting,true)
 first.socket.send(JSON.stringify({type:'drive',x,z,yaw,v:78}))
 await delay(250)
 assert.equal(first.list.at(-1).players[0].v,74)
 const zones=[first,canyon,snow].map(client=>client.list.at(-1).players[1].x.toFixed(1))
 assert.equal(new Set(zones).size,3)
 assert(first.list.at(-1).players.some(q=>q.name.startsWith('Bot ')&&q.s>20))
 assert.equal(privateRoom.list.at(-1).type,'waiting')
})

