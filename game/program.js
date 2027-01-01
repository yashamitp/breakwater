import {at,length} from './route.mjs'

// The two rows share a cap height and use the same corner cuts as the BW badge.
const letters={
 B:'M0 0H47L58 11V40L50 48L59 57V89L48 100H0ZM21 18V40H37V18ZM21 59V82H38V59Z',
 R:'M0 0H47L58 11V51L47 62L61 100H38L26 64H21V100H0ZM21 18V45H37V18Z',
 E:'M0 0H53V19H21V40H47V59H21V81H53V100H0Z',
 A:'M0 100L16 0H51L67 100H45L43 82H24L22 100ZM26 64H41L34 15H33Z',
 K:'M0 0H21V38H24L39 0H62L41 47L63 100H39L24 58H21V100H0Z',
 W:'M0 0H21L25 64L33 0H55L63 64L67 0H88L77 100H51L44 46L37 100H11Z',
 T:'M0 0H58V19H40V100H18V19H0Z'
}
function logoRow(word,positions,width){
 return `<svg viewBox="0 0 347 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd" transform="translate(14 0) skewX(-8) scale(${333/width} 1)">${[...word].map((c,i)=>`<path d="${letters[c]}" transform="translate(${positions[i]} 0)"/>`).join('')}</g></svg>`
}
export const wordmark=`<h1 class="word" aria-label="Breakwater">${logoRow('BREAK',[0,65,131,186,258],321)}${logoRow('WATER',[0,86,141,205,264],325)}</h1>`
export const badge=`<svg class="speedmark" aria-hidden="true"><use href="#mark"/></svg>`
export const extraSymbols=`
 <symbol id="mark" viewBox="0 0 96 36"><path fill="currentColor" fill-rule="evenodd" transform="translate(12 0) skewX(-18)" d="M0 0H32L37 5V13L32 18L37 23V31L32 36H0ZM12 9V14H24V9ZM12 22V27H24V22ZM40 0H52V23H56V0H67V23H71V0H83V31L78 36H40Z"/></symbol>
 <symbol id="go" viewBox="0 0 24 24"><path d="M2 12h19m-8-8 8 8-8 8" stroke-width="2.3"/></symbol>
 <symbol id="trophy" viewBox="0 0 24 24"><path d="M6 3h12v5q0 7-6 7T6 8Zm6 12v5m-5 1h10M6 5H2q0 7 5 7m11-7h4q0 7-5 7"/></symbol>
 <symbol id="drift" viewBox="0 0 24 24"><path d="M3 21c9-5-6-7 1-10m7 10c8-6-6-7 1-10M8 8l2-5 11 4-2 5ZM10 7l3-5 7 2v6"/></symbol>
 <symbol id="timer" viewBox="0 0 24 24"><circle cx="12" cy="13.5" r="8.5"/><path d="M9 2h6m-3 0v3m6 2 2-2m-8 8 3-4"/></symbol>
 <symbol id="tune" viewBox="0 0 24 24"><path d="M2 6h3m6 0h11M2 18h11m6 0h3"/><circle cx="8" cy="6" r="3"/><circle cx="16" cy="18" r="3"/></symbol>
 <symbol id="wheel" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="2"/><path d="M2 10 10 12m4 0 8-2M12 14v8"/></symbol>
 <symbol id="people" viewBox="0 0 24 24"><circle cx="9" cy="7" r="4"/><path d="M2 20q0-6 7-6t7 6m0-16q6 3 0 7m2 3q4 0 4 6"/></symbol>
 <symbol id="lock" viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="1"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></symbol>
`
// Sample the road only when building a menu. A selected event highlights its precise course.
export function diagram(course,compact=false){
 const trace=(fn,d)=>Array.from({length:129},(_,i)=>{
  const {x,z}=fn(d*i/128)
  return Math.round(x)+','+Math.round(z)
 }).join(' ')
 const line=(pts,color,size)=>`<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="${size}" stroke-linecap="round" stroke-linejoin="round"/>`
 const dot=(p,fill)=>`<circle cx="${p.x}" cy="${p.z}" r="${compact?86:45}" stroke="#18191b" stroke-width="19" fill="${fill}"/>`
 return `<svg aria-hidden="true" class="outline" viewBox="-371 -640 1000 1280">
   ${line(trace(at,length),course?'var(--line)':'currentColor',compact?46:20)}
   ${course?line(trace(course.at,course.length),'currentColor',compact?63:25)+dot(course.at(0),'#52db90')+dot(course.at(course.length),'#ff652d'):''}
 </svg>`
}
export const dial=`<svg class="dial" viewBox="0 0 210 118" aria-label="Speed and gear">
 <path fill="#151617e8" d="M20 0H210V118H0V20Z"/>
 <path stroke="#616264" stroke-width="7" d="M18 21H194"/>
 <path stroke="var(--sun)" stroke-width="7" d="M18 21H194" pathLength="100" class="arc" stroke-dasharray="0 100"/>
 <path stroke="#191a1b" stroke-width="8" d="M18 21H194" pathLength="100" stroke-dasharray="1 4"/>
 <text x="131" y="100" text-anchor="end" font-size="83" data-bind="speed"></text>
 <rect x="150" y="37" width="42" height="41" fill="var(--sun)"/>
 <text x="171" y="70" text-anchor="middle" class="gear" data-bind="gear"></text>
 <text x="171" y="99" text-anchor="middle" class="unit">KM/H</text>
</svg>`
