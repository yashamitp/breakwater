// Speeds in km/h. Acceleration and steering ratings also tune the vehicle simulation.
export const models=[
 {name:'Vela GT',type:'Sport coupe',hex:'#f7660b',speed:207,acceleration:84,handling:83,description:'Balanced steering and predictable power through the bends.',halfWidth:.99,halfLength:2.22},
 {name:'Strada R',type:'Mid-engine supercar',hex:'#ffbd13',speed:211,acceleration:88,handling:78,description:'A low, wide chassis built for speed on the coastal straights.',halfWidth:1.02,halfLength:2.32},
 {name:'Kestrel RS',type:'Rally hatchback',hex:'#2365de',speed:196,acceleration:80,handling:96,description:'Quick turn-in and extra grip on dirt for narrow back roads.',halfWidth:.917,halfLength:2.06},
 {name:'Canyon V8',type:'Muscle car',hex:'#b11424',speed:204,acceleration:96,handling:72,description:'Strong low-end acceleration with a loose rear under power.',halfWidth:1,halfLength:2.375}
]
export const validModel=id=>Number.isInteger(id)&&id>=0&&id<models.length?id:0
export const paints=[
 ['Factory',null],['Pearl','#f2eee6'],['Onyx','#171d29'],['Cobalt','#1549e4'],
 ['Cherry','#bd0d30'],['Lime','#97dc16'],['Orchid','#9d38cd'],['Lagoon','#00bfd3'],
 ['Rose','#f56e8d'],['Aurora','#26edaa'],['Sunburst','#ffa61b'],['Titanium','#8f9fac']
]
export const alloys=[['Silver','#adb4bc'],['Graphite','#303440'],['Bronze','#b57b43'],['Frost','#ffffff']]
export const stripes=[['None',null],['White','#fcfcfc'],['Black','#121520'],['Gold','#ffb728']]
export function styleOf(style){
 return [paints,alloys,stripes].map((list,i)=>Number.isInteger(style?.[i])&&list[style[i]]?style[i]:0)
}
export const finishColor=(id,reward)=>reward?0x00a198:parseInt(models[id].hex.slice(1),16)

