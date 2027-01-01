import {worldId,destinations,track,streets,landmarks,shore,length,at} from './route.mjs'
let base,cachedId
function terrain(){
 let canvas=document.createElement('canvas');canvas.width=canvas.height=1600
 let g=canvas.getContext('2d')
 g.scale(4/3,4/3);g.translate(500,600)
 g.fillStyle='#0c2f44';g.fillRect(-500,-600,1200,1200)
 g.beginPath();g.moveTo(700,-600)
 for(let z=-600;z<=600;z+=4)g.lineTo(shore(z),z)
 g.lineTo(700,600);g.closePath();g.fillStyle=['#293f46','#644636','#465d72'][worldId];g.fill()
 g.lineWidth=3;g.strokeStyle='#769cad';g.stroke()
 g.save();g.clip()
 g.strokeStyle=['#50685b','#916e4c','#678296'][worldId];g.lineWidth=1.4
 for(let [x,z,size] of [[160,-317,262],[654,-329,331],[633,266,235],[-148,-578,146],[100,712,235]]){
 for(let i=1;i<19;i++){
 g.beginPath()
 for(let j=0;j<=120;j++){
 let a=j*Math.PI/60,r=size*i/18*(1+.16*Math.cos(3*a+i*.045)+.08*Math.sin(7*a)+.025*Math.cos(13*a))
 g.lineTo(x+Math.cos(a)*r,z+Math.sin(a)*r*.75)
 }
 g.stroke()
 }}
 g.fillStyle='#435360';g.fillRect(-318,90,650,340)
 g.strokeStyle='#677882';g.lineWidth=1.25
 for(let x=-318;x<312;x+=23)for(let z=95;z<420;z+=21)g.strokeRect(x,z,21,19)
 g.restore()
 g.strokeStyle='#c2d9e311';g.lineWidth=1.3
 for(let i=-600;i<700;i+=100){g.beginPath();g.moveTo(i,-600);g.lineTo(i,600);g.moveTo(-500,i);g.lineTo(700,i);g.stroke()}
 g.beginPath();for(let p of streets){g.moveTo(p.x,p.z);g.lineTo(p.u,p.v)}
 g.strokeStyle='#acb9bb';g.lineWidth=4;g.stroke()
 g.beginPath();for(let p of track)g.lineTo(p.x,p.z)
 g.closePath();g.strokeStyle='#0a1d27';g.lineWidth=12;g.stroke();g.strokeStyle='#fbf4da';g.lineWidth=6;g.stroke()
 return canvas
}
export function map(canvas,p,full,race,others){
 if(!canvas)return
 if(cachedId!==worldId){base=terrain();cachedId=worldId}
 const g=canvas.getContext('2d'),half=canvas.width/2,k=half/(full?600:142)
 g.save();g.fillStyle='#0b2e43';g.fillRect(0,0,canvas.width,canvas.height)
 g.translate(half,half);g.scale(k,k)
 if(race&&!full)g.rotate(-p.yaw)
 if(full)g.translate(-100,0);else g.translate(-p.x,-p.z)
 g.drawImage(base,-500,-600,1200,1200)
 g.lineJoin='round'
 if(full){
 for(let [x,z,name] of landmarks){
 g.fillStyle='white';g.strokeStyle='#081926';g.lineWidth=6
 g.font='bold 20px Segoe UI,Arial';g.textAlign='center'
 g.beginPath();g.arc(x,z,5,0,Math.PI*2);g.stroke();g.fill()
 let y=z-14
 if(name==='Station'||name==='Arcade'||name==='Cinema')y=z+28
 g.strokeText(name,x,y);g.fillText(name,x,y)
 }
 for(let [x,z,t] of [[-341,-125,destinations[worldId].road.toUpperCase()],[84,-203,destinations[worldId].ridge.toUpperCase()],[86,261,'MIDTOWN'],[-201,548,'OLD WHARF'],[-449,-508,'↑ N']]){
 g.fillStyle='#fff9dc';g.strokeStyle='#0b1a22';g.font='bold 26px Segoe UI,Arial';g.lineWidth=6;g.strokeText(t,x,z);g.fillText(t,x,z)
 }
 }else if(race){
 g.strokeStyle='#ffcb38';g.lineWidth=6;g.beginPath()
 const end=Math.min(p.course.length,p.s+215)
 for(let s=p.s;s<end;s+=3){const q=p.course.at(s);g.lineTo(q.x,q.z)}
 const goal=p.course.at(end)
 g.lineTo(goal.x,goal.z);g.stroke()
 if(end===p.course.length){
  g.save();g.translate(goal.x,goal.z);g.rotate(goal.yaw)
  for(let i=-3;i<3;i++)for(let j=0;j<2;j++){
   g.fillStyle=(i+j)%2?'#081320':'white'
   g.fillRect(i*5,j*5-5,5,5)
  }
  g.restore()
 }
 for(let q of others){g.beginPath();g.arc(q.x,q.z,5,0,6.29);g.fillStyle=q.ghost?'#43e8ff':'white';g.strokeStyle='#0a1724';g.lineWidth=2;g.stroke();g.fill()}
 }else{
 g.fillStyle='#fff';g.font='bold 17px Arial';g.textAlign='center';g.fillText('N',p.x,p.z-119)
 }
 g.translate(p.x,p.z);g.rotate(p.yaw)
 let r=full?21:14
 g.fillStyle='#ffca29';g.strokeStyle='#031320';g.lineWidth=3
 g.beginPath();g.moveTo(0,-r);g.lineTo(r*.76,r*.86);g.lineTo(0,r*.46);g.lineTo(-r*.76,r*.86);g.closePath();g.stroke();g.fill();g.restore()
}

