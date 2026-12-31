import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
export {T}
export const PI=Math.PI
export function paint(color,extra={}) {return new T.MeshLambertMaterial({color,...extra})}
export function surface(w,h,draw,repeat=true){
 let c=document.createElement('canvas');c.width=w;c.height=h
 draw(c.getContext('2d'),w,h)
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
 if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping
 t.anisotropy=4
 return t
}
export function geo(pos,uv,idx,col){
 let g=new T.BufferGeometry()
 for(const [name,a,size] of [['position',pos,3],['uv',uv,2],['color',col,3]])if(a)g.setAttribute(name,new T.Float32BufferAttribute(a,size))
 if(idx)g.setIndex(idx)
 g.computeVertexNormals()
 return g
}
const boxGeo=new T.BoxGeometry(),planeGeo=new T.PlaneGeometry()
const poleGeo=new T.CylinderGeometry(1,1,1,10)
export function kit(parent,cell=130){
 const cache=new Map(), buckets=new Map()
 function add(g,m,x,y,z,a=0,b=0,c=0,w=1,h=1,d=1){
  if(typeof m==='number'){if(!cache.has(m))cache.set(m,paint(m));m=cache.get(m)}
  let key=cell>=1e6?m.id:m.id+'/'+Math.floor(x/cell)+'/'+Math.floor(z/cell)
  if(!buckets.has(key))buckets.set(key,{m,geos:[]})
  const f=g.index?g.toNonIndexed():g.clone()
  f.scale(w,h,d).applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(b,a,c,'YXZ'))).translate(x,y,z)
  buckets.get(key).geos.push(f)
 }
 const box=(m,x,y,z,w,h,d,a=0,b=0,c=0)=>add(boxGeo,m,x,y,z,a,b,c,w,h,d)
 const panel=(m,x,y,z,w,h,a=0,b=0)=>add(planeGeo,m,x,y,z,a,b,0,w,h)
 const round=(m,x,y,z,w,h,d,r,a=0,b=0,c=0)=>add(new RoundedBoxGeometry(w,h,d,2,r),m,x,y,z,a,b,c)
 const pole=(m,x,y,z,r,h,a=0,b=0,c=0)=>add(poleGeo,m,x,y,z,a,b,c,r,h,r)
 function flush(shadows=true){
 for(let {m,geos} of buckets.values()){
 const mesh=new T.Mesh(geos.length===1?geos[0]:mergeGeometries(geos),m)
 mesh.castShadow=shadows&&!m.transparent
 mesh.receiveShadow=!m.transparent
 parent.add(mesh)
 }
 buckets.clear()
 }
 return {add,box,panel,round,pole,flush}
}
export function decal(){
 return new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:surface(128,128,g=>{
 let grad=g.createRadialGradient(64,64,3,64,64,64);grad.addColorStop(0,'#0c0e12ed');grad.addColorStop(.63,'#090b11e6');grad.addColorStop(1,'#10131800');g.fillStyle=grad;g.fillRect(0,0,128,128)
 })})
}

