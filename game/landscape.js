import {T,geo,paint,kit,PI} from './mesh.js'
import {rng,worldId,altitude,smooth,at,nearest,length,shore,onStreet} from './route.mjs'
import {tile} from './textures.js'

// A continuous mountain chain around the playable terrain. Stratified walls
// and eroded mesas in the desert, steep ridges with snow above the tree line.
export function landscape(parent,obstacles){
 if(!worldId)return
 const ice=worldId===2,random=rng(2808+worldId)
 const N=512,J=28,position=[],uv=[],colors=[],indices=[]
 const {sin,cos,pow,abs}=Math
 const detail=tile(0)
 for(let i=0;i<=N;i++){
  const a=i/N*2*PI
  const crest=.34*sin(7*a)+.28*sin(13*a+1)+.17*cos(31*a)+.09*sin(a*81)+.04*cos(a*161)
  const peak=ice?218+185*crest:65+149*smooth(.39+2.32*crest)
  for(let j=0;j<=J;j++){
   const t=j/J,b=1-t
   const fold=sin(47*a+3*t)*9+sin(a*108-4*t)*5+sin(197*a+5*t)*2
   const radius=735+fold+(ice?320*t:170*smooth(t*1.6)+28*t)+22*cos(12*a)
   const h=peak*t-16+sin(a*39+2*t)*9+random()*6
   position.push(97+cos(a)*radius,h,sin(a)*radius)
   uv.push(i/6,h/56)
   const col=new T.Color(ice?0x677587:0xb5592c)
   if(ice)col.lerp(new T.Color(0xf8fcff),smooth((h+fold*2+12*sin(75*a)-73)/52))
   else col.lerp(new T.Color(0xf7b273),.21+.14*cos(h*.26)+.095*sin(h*.74)+.36*smooth((.6-b)*2))
   col.multiplyScalar(ice?1.94:1.73).toArray(colors,colors.length)
   const k=i*(J+1)+j
   if(i&&j)indices.push(k-J-2,k-1,k,k-J-2,k,k-J-1)
  }
 }
 const ring=new T.Mesh(geo(position,uv,indices,colors),paint(0xffffff,{map:detail,vertexColors:true,side:T.DoubleSide}))
 parent.add(ring)
 const k=kit(parent,185),rock=paint(0xffffff,{map:detail,vertexColors:true,flatShading:true})
 // Grouped stacks of stone beyond the racing line.
 for(let s=130;s<length*.66;s+=34+random()*49){
  const p=at(s,random()>.34?35+random()*35:-43)
  if(p.x<shore(p.z)+12||onStreet(p.x,p.z)||p.z>68&&p.x<365)continue
  for(let j=0;j<4;j++){
   const x=p.x+random()*16-8,z=p.z+random()*15-7
   const y=altitude(x,z),h=12+random()*38,r=6+random()*9
   if(nearest(x,z).distance<r*1.5+11||onStreet(x,z)||onStreet(x+r,z)||onStreet(x-r,z)||onStreet(x,z+r)||onStreet(x,z-r))continue
   obstacles.push({x,z,r:r*(ice?1.06:1.18)})
   // Fractured, tapered sections with an irregular rim and snow line.
   const v=[],uv=[],tri=[],rgb=[]
   const height=ice?Math.min(h,r*1.88):h
   for(let layer=0;layer<=9;layer++)for(let a=0;a<=13;a++){
    const t=layer/9,theta=2*PI*a/13
    const edge=1+.09*sin(theta*4+j)+.071*cos(theta*3+t*5)
    const radius=r*edge*(ice?1.39*(1-t**1.55):1.25-.46*smooth(t*4)-.06*t-.08*sin(13*t)-.7*smooth((t-.86)*8))
    const elev=height*(t-.175)+t*(cos(3*theta+t*12)+1.4*sin(theta+5*j))
    v.push(radius*cos(theta)+t*t*r*.25,elev,radius*sin(theta))
    uv.push(a*.35,elev/8)
    const f=ice?smooth((t-.48)*4+.2*sin(theta*4)):smooth((t-.62)*4)
    const color=ice?[1+2.37*f,1.13+2.93*f,1.46+3.48*f]:[1.39+.25*f,.63+.39*f,.32+.14*f]
    rgb.push(...color)
    const n=layer*14+a
    if(layer&&a)tri.push(n-15,n-1,n,n-15,n,n-14)
   }
   k.add(geo(v,uv,tri,rgb),rock,x,y,z)
  }
 }
 k.flush()
}
export function cactus(){
 const g=new T.Group(),k=kit(g,1e6)
 k.pole(0xffffff,0,.34,0,.047,.68)
 for(const d of [-1,1]){
  k.pole(0xffffff,d*.095,.31+.078*d,0,.034,.19,0,0,PI/2)
  k.pole(0xffffff,d*.171,.408+.071*d,0,.034,.252)
 }
 k.flush(false)
 return g.children[0].geometry
}
