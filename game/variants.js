import {T,paint,PI} from './mesh.js'

// Longitudinal body stations: depth, half beam, sill height and section rise.
const shells=[
 null,
 [[-2.32,.76,.17,.34],[-2.17,.94,.15,.49],[-1.55,1.02,.15,.68],[-.95,.99,.14,.62],[0,.933,.15,.59],[.8,1,.17,.72],[1.5,1.03,.18,.79],[2.03,1,.21,.73],[2.29,.91,.28,.58]],
 [[-2.05,.73,.21,.54],[-1.91,.87,.19,.67],[-1.29,.92,.18,.76],[-.9,.9,.19,.77],[.5,.891,.195,.816],[1.36,.92,.2,.87],[1.91,.87,.21,.88],[2.02,.77,.23,.79]],
 [[-2.36,.85,.205,.61],[-2.22,.96,.17,.74],[-1.54,1,.16,.81],[-.85,.98,.18,.769],[.3,.96,.18,.775],[1.42,1.01,.19,.88],[2.18,.99,.22,.83],[2.35,.91,.24,.76]]
]
const canopies=[
 null,
 [[-1.46,.76,.745,.008],[-.98,.795,.735,.225],[-.31,.784,.74,.506],[.23,.774,.774,.478],[.71,.815,.795,.312],[1.39,.86,.914,.018]],
 [[-1.21,.75,.888,.013],[-.85,.801,.902,.27],[-.38,.807,.946,.57],[.04,.807,.956,.61],[1.32,.821,.989,.55],[1.62,.812,1,.46],[1.92,.795,1.027,.05]],
 [[-1.02,.8,.894,.015],[-.74,.815,.91,.21],[-.22,.801,.91,.484],[.47,.824,.938,.492],[.91,.823,.964,.355],[1.61,.838,1,.02]]
]
export function variant({model,k,sweep,line,lacquer,black,trim,glass,chrome,red,white,glow,plate,width:w}){
 const {round,box,panel}=k,supercar=model===1,hatch=model===2
 const shell=shells[model],roof=canopies[model],front=shell[0][0],back=shell.at(-1)[0]
 const belt=hatch?1:supercar?.76:.94,light=supercar?.749:hatch?.926:.833
 sweep(lacquer,shell,[[-.966,0],[-.982,.19],[-1,.69],[-.994,.878],[-.92,.992],[-.76,.987],[0,.972],[.76,.987],[.92,.992],[.994,.878],[1,.69],[.982,.19],[.966,0]])
 sweep(glass,roof,[[-1,0],[-.948,.48],[-.868,.85],[-.79,.937],[-.62,.98],[0,1],[.62,.98],[.79,.937],[.868,.85],[.948,.48],[1,0]])
 const roofTop=hatch?1.563:supercar?1.25:1.431
 const roofEnd=hatch?1.51:supercar?.4:.68
 const roofStart=supercar?-.42:-.28
 sweep(supercar?trim:lacquer,[[roofStart-.1,.622,roofTop-.094,.056],[roofStart+.19,.65,roofTop-.046,.056],[roofEnd-.24,.666,roofTop-.05,.058],[roofEnd,.665,roofTop-.095,.051]],[[-1,0],[-.75,.68],[0,1],[.75,.68],[1,0]])
 // Fascias, splitter, radiator, inset surround, plate and rear diffuser.
 round(lacquer,0,light-.19,back-.112,w*1.89,supercar?.605:.773,.299,.124)
 round(lacquer,0,supercar?.363:hatch?.526:.56,front+.133,w*1.83,supercar?.419:.624,.322,.107)
 round(black,0,.185,front+.142,w*1.86,.071,.432,.034)
 round(black,0,.367,front-.032,supercar?1.03:1.32,.262,.071,.035)
 round(trim,0,.277,back-.064,w*1.83,.243,.319,.108)
 round(black,0,light,back+.034,w*1.776,supercar?.159:.234,.085,.041)
 round(black,0,.515,back+.046,.54,.197,.038,.018)
 panel(paint(0xffffff,{map:plate}),0,.516,back+.067,.47,.153)
 for(let j=-3;j<=3;j++)box(black,j*.142,.227,back+.031,.021,.136,.236)
 for(let j=0;j<4;j++)box(trim,0,.286+j*.05,front-.07,.882,.013,.024)
 for(let d of [-1,1]){
  const side=(m,pts,r)=>line(m,pts.map(([x,y,z])=>[x*d,y,z]),r)
  side(lacquer,roof.map(([z,x,y,h],i)=>[x*(i===0||i===roof.length-1?1:.815),y+.921*h,z]),hatch?.048:.036)
  side(trim,roof.map(([z,x,y])=>[x+.005,y+.023,z]),.015)
  const pillar=hatch?.29:supercar?.28:.57
  side(black,[[.815,belt,pillar],[.77,(belt+roofTop)*.5,pillar-.012],[.665,roofTop-.05,pillar-.065]],.043)
  if(hatch)side(lacquer,[[.836,1.04,1.43],[.79,1.32,1.34],[.68,1.5,1.28]],.064)
  round(trim,d*(w-.05),.185,0,.122,.112,2.13,.045)
  side(black,[[w-.05,belt-.056,-.795],[w-.034,.56,-.86],[w-.04,.261,-.764],[w-.055,.243,.587],[w-.022,.46,.77],[w-.028,belt,.746]],.005)
  round(trim,d*(w-.04),belt-.093,.511,.062,.043,.215,.02)
  side(black,[[.78,belt+.08,-.69],[.899,belt+.147,-.65],[w,belt+.165,-.63]],.031)
  round(lacquer,d*(w+.058),belt+.188,-.62,.232,.127,.18,.059)
  round(glass,d*(w+.058),belt+.186,-.554,.207,.102,.073,.036)
  round(trim,d*.62,supercar?.496:.716,front-.005,.435,.123,.093,.045,-d*.18)
  round(white,d*.62,supercar?.51:.733,front-.055,.374,.038,.029,.013,-d*.18)
  round(red,d*.74,.424,back+.029,.174,.026,.036,.012,d*.1)
  // Two folded metal wings form the shared marque on the tail panel.
  round(chrome,d*.041,light,back+.088,.098,.021,.018,.009,0,0,d*.37)
  round(chrome,d*.033,light-.026,back+.088,.076,.011,.012,.005,0,0,d*.37)
  if(hatch){
   side(trim,[[.761,.799,back+.04],[.695,.52,back+.04],[.584,.434,back+.04],[0,.43,back+.04]],.004)
   round(black,d*.641,.684,back+.042,.041,.041,.012,.006)
  }
  panel(glow,d*.58,light,back+.114,.765,.217)
  for(let j=0;j<(hatch?1:2);j++){
   const x=d*((supercar?.24:.628)+j*.144)
   k.add(new T.CylinderGeometry(.066,.069,.179,24),black,x,.29,back+.062,0,PI/2)
   k.add(new T.TorusGeometry(.067,.008,6,24),chrome,x,.29,back+.153)
  }
  if(supercar){
   for(let j=-1;j<=1;j++)round(red,d*.565,light+j*.041,back+.083,.531,.018,.018,.008,0,0,d*.048)
   round(black,d*.722,.328,front-.047,.303,.192,.092,.042,-d*.12)
   round(black,d*.956,.557,.592,.088,.356,.416,.043,d*.093,.32)
   for(let i=0;i<3;i++)round(trim,d*1.002,.475+.064*i,.575+.026*i,.016,.016,.285,.007,d*.093,.09)
   side(lacquer,[[.951,.317,.21],[1.002,.39,.672],[1.012,.79,.867],[.964,.87,1.104]],.042)
   side(lacquer,[[.664,1.178,.396],[.712,1.119,.795],[.85,.961,1.657]],.071)
   box(black,d*.58,1.016,1.992,.052,.227,.157,0,-.36)
   round(trim,d*.899,1.117,2.02,.041,.13,.318,.019)
  }else if(hatch){
   round(red,d*.617,light+.026,back+.085,.387,.069,.038,.019)
   round(red,d*.796,light+.031,back+.074,.071,.211,.047,.023)
   round(white,d*.578,light-.044,back+.086,.296,.024,.012,.006)
   round(trim,d*.73,.418,front-.015,.182,.213,.079,.036)
   round(white,d*.73,.388,front-.06,.094,.086,.041,.02)
   side(trim,[[.69,1.522,1.24],[.721,1.534,1.581],[.757,1.48,1.795]],.044)
  }else{
   for(let j=0;j<3;j++){
    const x=d*(.409+.174*j)
    round(red,x,light,back+.088,.106,.176,.045,.022,0,0,-d*.155)
    round(black,x,light,back+.11,.058,.137,.011,.005,0,0,-d*.155)
   }
   round(trim,d*.467,.973,-1.545,.286,.068,.518,.032,0,.045)
   round(black,d*.467,.968,-1.81,.243,.045,.036,.018)
  }
 }
 if(supercar){
  round(trim,0,1.129,2.021,1.805,.056,.272,.026,0,-.079)
  for(let j=0;j<6;j++)box(trim,0,1.068-.017*j,1.033+j*.139,1.18,.044,.111,0,.115)
 }else if(hatch){
  round(trim,0,1.537,1.626,1.551,.071,.365,.032)
  round(red,0,1.51,1.806,.581,.023,.019,.008)
  line(black,[[-.439,1.165,1.91],[0,1.11,1.94],[.12,1.102,1.94]],.015)
 }else{
  round(trim,0,1.065,2.252,1.737,.092,.199,.042,0,-.149)
  round(trim,0,.703,front-.026,.869,.186,.077,.037)
 }
}
