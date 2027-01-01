import {T,paint,kit,geo,surface,decal,PI} from './mesh.js'
import {variant} from './variants.js'
import {models} from './models.mjs'
let shadow
const alloys=[]
// The paint uses a thin clear coat over a tinted base. Glass uses the same local
// environment but with a darker base and higher grazing reflection.
function finish(color,envMap,glass=false){
 const m=new T.MeshPhongMaterial({color,envMap,side:T.DoubleSide,shininess:glass?175:122,specular:glass?0x54637a:0xb6a999,reflectivity:0,combine:T.MixOperation})
 m.customProgramCacheKey=()=>glass?'glass':'coat'
 m.onBeforeCompile=shader=>{
 if(glass){
  shader.vertexShader='varying vec3 localPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n localPoint=position;')
  shader.fragmentShader='varying vec3 localPoint;\n'+shader.fragmentShader
 }
 shader.fragmentShader=shader.fragmentShader.replace('#include <envmap_fragment>',`
 vec3 V=normalize(vViewPosition);
 vec3 refl=inverseTransformDirection(reflect(-V,normal),viewMatrix);
 vec3 field=textureCube(envMap,refl).rgb;
 float edge=pow(1.-max(0.,dot(V,normal)),3.2);
 float f=${glass?'0.054+0.29*edge':'0.048+0.39*edge'};
 vec3 pigment=diffuseColor.rgb;
 outgoingLight=outgoingLight*${glass?'.36':'.76'}+field*(f+pigment*${glass?'.32':'.44'});
 ${glass?`
  // Rear glazing, ceramic edge and heater grid follow the fastback surface.
  vec2 q=vec2(abs(localPoint.x),localPoint.z);
  float limit=.532+.171*(q.y-.67);
  float rim=max(q.x-limit,abs(q.y-1.122)-.426);
  float pane=1.-smoothstep(-.012,.0,rim);
  vec2 seat=abs(vec2(q.x-.323,q.y-1.43))-vec2(.128,.235);
  float headrest=1.-smoothstep(.015,.054,length(max(seat,0.)));
  float wire=abs(fract(11.8*q.y+.61*q.x*q.x)-.5);
  float grid=1.-smoothstep(.016,.032+fwidth(q.y)*8.,wire);
  vec3 interior=vec3(.019,.025,.031)*(1.-.75*headrest);
  outgoingLight=mix(outgoingLight,interior+.58*outgoingLight,pane);
  outgoingLight*=1.-.45*grid*pane;
  outgoingLight*=.58+.42*smoothstep(.002,.021,abs(rim+.008));
  if(q.y<.66) outgoingLight*=.61;
 `:''}
 `)
 }
 return m
}
function samples(points,steps=4){
 const rows=[]
 for(let i=0;i<points.length-1;i++){
 const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],d=points[Math.min(points.length-1,i+2)]
 for(let j=0;j<steps;j++){
 const t=j/steps
 rows.push(b.map((v,k)=>v+.5*t*(c[k]-a[k]+t*(2*a[k]-5*v+4*c[k]-d[k]+t*(3*(v-c[k])+d[k]-a[k])))))
 }
 }
 return [...rows,points.at(-1)]
}
function alloy(model){
 const wheel=new T.Group(),k=kit(wheel,1e6)
 const black=paint(0x131418),rubber=paint(0x1a1b20),chrome=new T.MeshPhongMaterial({color:0xadb4bc,shininess:90,specular:0xeeeeee})
 chrome.name="alloy"
 const tread=surface(256,256,g=>{
 g.fillStyle='#24252a';g.fillRect(0,0,256,256)
 for(let j=0;j<256;j+=16){
 g.strokeStyle='#101219';g.lineWidth=4;g.beginPath();g.moveTo(j,0);g.lineTo(j+10,128);g.lineTo(j,256);g.stroke()
 }
 for(let j of [32,78,129,177,222]){g.fillStyle='#0b0b0d';g.fillRect(0,j,256,7)}
 })
 tread.repeat.set(4,1)
 k.add(new T.CylinderGeometry(.352,.352,.262,48),paint(0xffffff,{map:tread}),0,0,0,0,0,PI/2)
 k.add(new T.TorusGeometry(.295,.058,8,32),rubber,.114,0,0,PI/2)
 k.pole(black,.14,0,0,.267,.038,0,0,PI/2)
 k.pole(paint(0x44454b),.161,0,0,.212,.004,0,0,PI/2)
 k.add(new T.TorusGeometry(.18,.005,5,36),chrome,.165,0,0,PI/2)
 for(let i=0;i<20;i++){
  const a=i*PI/10
  k.pole(black,.166,.154*Math.cos(a),.154*Math.sin(a),.006,.006,0,0,PI/2)
 }
 k.add(new T.TorusGeometry(.249,.011,5,32),chrome,.174,0,0,PI/2)
 const spokes=[5,10,8,5][model]
 for(let i=0;i<spokes;i++){
 const a=PI*2*i/spokes
 k.box(model>1?chrome:black,.17,.123*Math.cos(a),.123*Math.sin(a),.024,.251,model===3?.073:.042,0,a)
 k.box(model>1?black:chrome,.185,.151*Math.cos(a),.151*Math.sin(a),.004,.185,.009,0,a+.066)
 k.pole(chrome,.197,.038*Math.cos(a),.038*Math.sin(a),.008,.015,0,0,PI/2)
 }
 k.pole(black,.18,0,0,.066,.028,0,0,PI/2)
 k.add(new T.TorusGeometry(.062,.003,5,24),chrome,.195,0,0,PI/2)
 k.pole(chrome,.196,0,0,.019,.009,0,0,PI/2);k.flush(false)
 return wheel
}
// Clone-specific stripe colour keeps the material and draw call count unchanged.
export function decorateCoat(m){
 const finish=m.onBeforeCompile
 const stripe=new T.Vector4()
 m.customProgramCacheKey=()=>'painted-coat'
 m.onBeforeCompile=shader=>{
  finish(shader)
  shader.uniforms.stripe={value:stripe}
  shader.vertexShader='varying vec3 panelPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n panelPoint=position;')
  shader.fragmentShader='uniform vec4 stripe; varying vec3 panelPoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float lineDist=abs(abs(panelPoint.x)-.146);
   float aa=max(.001,fwidth(panelPoint.x));
   float mask=(1.-smoothstep(.098-aa,.098+aa,lineDist))*smoothstep(.41,.48,panelPoint.y);
   diffuseColor.rgb=mix(diffuseColor.rgb,stripe.rgb,mask*stripe.a);
  `)
 }
 return stripe
}
export function car(color,env,model=0){
 shadow??=decal()
 const wheel=alloys[model]??=alloy(model)
 const axles=[[-1.41,1.512],[-1.49,1.48],[-1.29,1.27],[-1.54,1.42]][model],width=models[model].halfWidth
 const group=new T.Group(),body=new T.Group(),wheels=[]
 group.add(body)
 const k=kit(body,1e6),{box,round,panel}=k
 const lacquer=finish(color,env),glass=finish(0x060f1e,env,!model)
 const black=paint(0x080a10),trim=new T.MeshPhongMaterial({color:0x141821,shininess:48,specular:0x4a5260})
 const chrome=new T.MeshPhongMaterial({color:0x94979d,envMap:env,reflectivity:.72,combine:T.MixOperation})
 const red=new T.MeshBasicMaterial({color:0xff1810}),white=new T.MeshBasicMaterial({color:0xfffaf6})
 function sheet(mat,rows,cols,point){
  const pos=[],uv=[],idx=[]
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
   pos.push(...point(i,j));uv.push(j/(cols-1),i/(rows-1))
   let n=i*cols+j
   if(i&&j)idx.push(n-cols-1,n-1,n,n-cols-1,n,n-cols)
  }
  k.add(geo(pos,uv,idx),mat,0,0,0)
 }
 function sweep(mat,profile,outline){
 const rows=samples(profile,8),sections=samples(outline,4)
 sheet(mat,rows.length,sections.length,(i,j)=>{
 let [z,w,y,h]=rows[i],[r,t]=sections[j]
 let x=w*r
 let arch=Math.min(Math.abs(z-axles[1]),Math.abs(z-axles[0]))
 const cut=mat===lacquer&&Math.abs(r)>.96?Math.max(0,1-(arch/.428)**2):0
 let level=y+h*t
 if(cut>0&&level<.77)level+=Math.max(0,.35+Math.sqrt(cut)*.40-level)*Math.min(1,cut*8)
 return [x,level,z]
 })
 }
 function line(mat,pts,r){
 const path=new T.CatmullRomCurve3(pts.map(q=>new T.Vector3(...q)))
 k.add(new T.TubeGeometry(path,20,r,6,false),mat,0,0,0)
 }
 const plate=surface(384,128,(g,w,h)=>{
 g.fillStyle='#e7e6df';g.fillRect(0,0,w,h)
 g.textAlign='center';g.fillStyle='#223043';g.font='bold 23px Arial';g.fillText('BREAKWATER',192,28)
 g.font='bold 84px Arial';g.fillText('BW  0'+(model+1),192,105)
 for(let x of [26,358]){g.fillStyle='#55616c';g.beginPath();g.arc(x,19,6,0,PI*2);g.fill()}
 })
 const glowMap=surface(128,32,(g,w,h)=>{
 const a=g.createRadialGradient(64,16,0,64,16,16)
 a.addColorStop(0,'#ff1b07b0');a.addColorStop(1,'#ff0a0000')
 g.scale(4,1);g.translate(-48,0);g.fillStyle=a;g.fillRect(48,0,32,32)
 })
 const glow=new T.MeshBasicMaterial({map:glowMap,depthWrite:false,transparent:true,blending:T.AdditiveBlending})
 if(model){
  variant({model,k,sweep,line,lacquer,black,trim,glass,chrome,red,white,glow,plate,width})
 }else{
 // Section curves follow the fenders, inset sill and swept roof.
 sweep(lacquer,[[-2.225,.782,.228,.386],[-2.14,.906,.194,.535],[-1.83,.971,.164,.636],[-1.41,.986,.168,.699],[-.96,.958,.159,.684],[-.26,.924,.157,.687],[.54,.946,.17,.721],[1.09,.993,.183,.79],[1.54,1.013,.19,.823],[1.86,1,.214,.812],[2.057,.968,.259,.756],[2.155,.896,.351,.591],[2.14,.78,.411,.482]],
 [[-.966,0],[-.98,.12],[-.992,.39],[-1,.69],[-.994,.805],[-.961,.923],[-.879,.993],[-.78,.992],[-.64,.964],[0,.98],[.64,.964],[.78,.992],[.879,.993],[.961,.923],[.994,.805],[1,.69],[.992,.39],[.98,.12],[.966,0]])
 sweep(glass,[[-1.14,.78,.805,.02],[-.97,.797,.822,.113],[-.41,.79,.84,.45],[-.17,.777,.851,.524],[.16,.78,.86,.54],[.51,.795,.884,.493],[.83,.819,.902,.409],[1.23,.852,.927,.232],[1.55,.862,.948,.083],[1.71,.869,.964,.01]],
 [[-1,0],[-.948,.49],[-.874,.846],[-.813,.925],[-.644,.977],[0,1],[.644,.977],[.813,.925],[.874,.846],[.948,.49],[1,0]])
 // Rear fascia. Surface normals turn around the corners and tuck underneath the lip.
 const rows=samples([[1.98,1.005,.925],[2.118,.994,.925],[2.184,.948,.928],[2.215,.882,.944],[2.217,.839,.95],[2.203,.785,.951],[2.207,.746,.956],[2.225,.682,.972],[2.234,.595,.979],[2.222,.518,.964],[2.188,.437,.946],[2.145,.345,.936],[2.035,.275,.927],[1.91,.253,.932]],4)
 sheet(lacquer,rows.length,65,(i,j)=>{
 let [z,y,w]=rows[i],a=(j-32)/32,v=Math.abs(a)
 let recess=.045*Math.exp(-Math.pow(v/.33,6))*Math.exp(-Math.pow((y-.537)/.112,6))
 return [a*w,y+.012*v*v,z-.064*v*v-.132*v**10-recess]
 })
 round(black,0,.278,1.95,1.618,.184,.51,.088)
 round(trim,0,.345,2.129,1.613,.159,.183,.073)
 round(black,0,.524,2.205,.491,.178,.019,.009)
 line(trim,[[-.82,.989,2.079],[-.57,1.014,2.156],[0,1.018,2.169],[.57,1.014,2.156],[.82,.989,2.079]],.023)
 round(trim,0,1.005,2.118,1.52,.037,.12,.017)
 line(trim,[[-.825,.697,2.157],[-.48,.69,2.211],[0,.686,2.226],[.48,.69,2.211],[.825,.697,2.157]],.0021)
 panel(paint(0xffffff,{map:plate}),0,.524,2.216,.449,.146)
 round(lacquer,0,.505,-2.125,1.761,.476,.274,.121)
 round(black,0,.353,-2.243,1.378,.242,.102,.046)
 for(let d of [-1,1]){
  round(trim,d*.581,.799,2.186,.614,.104,.082,.041,d*.137)
  round(red,d*.581,.801,2.232,.55,.036,.024,.012,d*.137)
  round(white,d*.581,.805,2.244,.512,.007,.004,.002,d*.137)
  panel(glow,d*.58,.805,2.253,.784,.174,d*.137)
  round(red,d*.76,.466,2.169,.157,.014,.015,.007,d*.18)
  round(white,d*.619,.652,-2.213,.389,.062,.082,.031,-d*.27)
  k.add(new T.CylinderGeometry(.078,.083,.167,36),black,d*.588,.302,2.2,0,PI/2)
  k.add(new T.TorusGeometry(.079,.007,8,36),chrome,d*.588,.302,2.287)
  k.add(new T.TorusGeometry(.067,.003,5,36),trim,d*.588,.302,2.289)
  round(black,d*.932,.176,.013,.088,.093,2.22,.028)
  round(chrome,d*.956,.714,.56,.026,.032,.169,.013)
  line(black,[[d*.774,.945,-.7],[d*.868,.99,-.681],[d*1.006,1.045,-.675]],.024)
  round(lacquer,d*1.04,1.057,-.69,.217,.112,.154,.055)
  round(trim,d*1.04,1.05,-.631,.207,.104,.051,.024)
  round(glass,d*1.04,1.05,-.604,.182,.082,.018,.009)
  line(lacquer,[[d*.781,.874,-1.032],[d*.707,1.13,-.692],[d*.628,1.338,-.261],[d*.621,1.354,.23],[d*.671,1.27,.816],[d*.781,1.057,1.477],[d*.831,.999,1.74]],.033)
  line(black,[[d*.94,.79,-.832],[d*.949,.58,-.858],[d*.94,.25,-.82],[d*.932,.214,.665],[d*.964,.33,.86],[d*.985,.64,.825],[d*.95,.833,.73]],.0038)
  line(trim,[[d*.79,.861,-.79],[d*.8,.878,.35],[d*.865,.957,1.41]],.014)
  line(trim,[[d*.79,.863,.14],[d*.749,1.108,.119],[d*.672,1.311,.102]],.035)
 }
 for(let i=-2;i<=2;i++)box(black,.151*i,.219,2.206,.014,.104,.177)
 }
 for(let d of [-1,1])for(let z of axles){
   const pivot=new T.Group(),tire=wheel.clone()
   pivot.position.set(d*(width-.133),.35,z);tire.rotation.y=d<0?PI:0;pivot.add(tire);group.add(pivot)
   const brakes=kit(pivot,1e6)
   brakes.round(0xad1d0e,d*.166,.012,-.16,.024,.192,.071,.012)
   brakes.flush(false)
   wheels.push({pivot,tire,d,front:z<0})
   k.add(new T.TorusGeometry(.387,.014,6,40,PI),black,d*(model?width-.005:z>0?1.004:.977),.35,z,d*PI/2)
 }
 k.flush()
 const blob=new T.Mesh(new T.PlaneGeometry(3.39,6.52),shadow)
 blob.rotation.x=-PI/2;blob.position.y=.031;group.add(blob)
 return {group,body,red,lacquer,wheels,glow}
}
