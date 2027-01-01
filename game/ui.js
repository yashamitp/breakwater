import {courseFor} from './route.mjs'
import {ranks,medals,driftTargets} from './events.mjs'
import {paints,alloys,stripes} from './models.mjs'
import {levels,parts,prices} from './race.mjs'
import {style} from './interface.js'
import {wordmark,badge,extraSymbols,dial,diagram} from './program.js'
const symbols = `<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0" aria-hidden="true"><defs>
 ${extraSymbols}
 <symbol id="flag" viewBox="0 0 24 24"><path d="M3 22 6 3h16l-2 12H4"/><path stroke="none" fill="currentColor" d="M6 3h5.33l-.66 4H5.33zm10.67 0H22l-.67 4H16zm-6 4H16l-.67 4H10zM4.67 11H10l-.67 4H4zm10.66 0h5.34L20 15h-5.33z"/></symbol>
 <symbol id="mount" viewBox="0 0 24 24"><circle cx="17.5" cy="5" r="2.4"/><path d="m1 20 8-15 8 15Zm13-6 3-4 6 10h-6M6 11l2 1 2-1 3 2"/></symbol>
 <symbol id="box" viewBox="0 0 24 24"><path d="m2 7 10-5 10 5v10l-10 5L2 17Zm0 0 10 5 10-5m-10 5v10M7 4.5l10 5v4"/></symbol>
 <symbol id="fold" viewBox="0 0 24 24"><path d="m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3Zm7-3v17m6-14v17"/></symbol>
 <symbol id="next" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7" stroke-width="2.6"/></symbol>
 <symbol id="prev" viewBox="0 0 24 24"><path d="M21 12H3m8 8-8-8 8-8" stroke-width="2"/></symbol>

 <symbol id="on" viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></symbol>
 <symbol id="off" viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3zm13 .5 5 5m0-5-5 5"/></symbol>
 <symbol id="hold" viewBox="0 0 24 24"><path d="M8 5v14m8-14v14" stroke-width="4"/></symbol>
 <symbol id="left" viewBox="0 0 24 24"><path d="m15 5-7 7 7 7" stroke-width="2.6"/></symbol>
 <symbol id="rotate" viewBox="0 0 24 24"><path d="M8 16c-4-1-6-2.5-6-5 0-3 4.5-5.5 10-5.5S22 8 22 11s-4 5.5-10 5.5m3.5-3.5L12 16.5l3.5 3.5"/></symbol>
</defs></svg>`

import {destinations,worldId,length} from './route.mjs'
const raceTitle=()=>destinations[worldId].race
export function createUI(action) {
  const root = document.createElement('div')
  root.id = 'breakwater'
  root.addEventListener('change',e=>{if(e.target.id==='region')action('world',Number(e.target.value))})
  root.innerHTML = `<style>${style}</style>${symbols}<main></main><div class="toast" role="status"></div>`
  document.body.append(root)
  const main = root.querySelector('main')
  const status = root.querySelector('.toast')
  const pointers = new Map()
  const keys = new Set()
  let sound = true, timer, bindings, bar, arc, current, nitro
  const ui = { show, hud, toast, keys, map: null }
  const escape = s => String(s ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  const icon = id => `<svg class="icon" aria-hidden="true"><use href="#${id}"/></svg>`
  const back = `<button class="back action" data-action="menu">${icon('prev')} Main menu</button>`
  const mark = title => `<div class="eyebrow label">${badge}${title}</div>`
  const photo = `<img class="photo" draggable="false" alt="" src="./menu.png">`
  const text = s => s ? `<p class="message">${escape(s)}</p>` : ''
  const list = (arr, roster = false) => `<ol class="results ${roster ? 'roster' : ''}">${(arr || []).map(s => `<li>${escape(s)}</li>`).join('')}</ol>`
  const standings = rows => `<ol class="results standings">${rows.map(row=>{
    const [place,driver,time]=row.split('   ')
    return `
    <li class="${driver==='You'?'player':''}"><span>${place.padStart(2,'0')}</span><strong>${escape(driver)}</strong><span>${escape(time)}</span></li>`
  }).join('')}</ol>`
  const button = (id, label, primary = false, disabled = false) => `<button class="bar ${primary ? 'primary' : ''}" data-action="${id}" ${disabled ? 'disabled' : ''}>${label}${icon('next')}</button>`
  const mode = (id, image, name, subtitle) => `<button class="mode" data-action="${id}">${icon(image)}<span><span class="display">${name}</span><small>${subtitle}</small></span>${icon('go')}</button>`
  const worldMap = `${icon('fold')} World map <kbd>M</kbd>`
  const clue = `<button class="clue" data-action="next" title="Next clue (Q)">
    <span class="label accent"><span>Clue <span data-bind="clueNumber"></span></span>
    <span class="next"><kbd>Q</kbd> Next ${icon('next')}</span></span>
    <span class="hint" data-bind="clue"></span>
  </button>`
  const pedal = (key,label,content) => `<button class="label" aria-label="${label}" data-key="${key}">${content || label}</button>`
  function tools(driving) {
    return `<div class="tools">
      ${driving ? `<span class="label conditions" data-bind="conditions"></span>` : `<button class="action" data-action="map">${worldMap}</button>`}
      <button class="sound action" data-action="sound" aria-label="Sound" title="Toggle sound" aria-pressed="${sound}">${icon(sound?'on':'off')}</button>
      ${driving ? `<button data-action="pause" class="action" aria-label="Pause"><kbd>Esc</kbd><span class="pause-text">Pause</span>${icon('hold')}</button>`:''}
    </div>`
  }
  function workshop(car,style,rank,reward,seaGlass){
    const palette=(title,id,options,slot)=>`<div>
      <span class="label swatches-title">${title}<b>${!slot&&seaGlass?'Sea glass':options[style[slot]][0]}</b></span>
      <div class="swatches ${slot?'short':''}">${options.map(([name,color],i)=>{
        const lock=!slot&&i>7+rank?ranks[i-7].name:''
        const label=lock?name+' · Reach '+lock:name
        return `<button class="${slot===2&&i?'stripe':''}" data-action="${id}" data-index="${i}" style="--color:${color||(slot?'#213346':car.hex)}"
          title="${label}" aria-label="${label}" aria-pressed="${i===style[slot]&&(slot!==0||!seaGlass)}" ${lock?'disabled':''}>${lock||(!i&&slot!==1)?`<small>${lock||name}</small>`:''}</button>`
      }).join('')}</div>
    </div>`
    return `<section class="garage shop">
      <header><button class="back action" data-action="cancelStyle">${icon('prev')} Cancel</button>
      ${reward?`<button class="paint action" data-action="paint" aria-pressed="${seaGlass}" aria-label="Sea glass">Sea glass</button>`:''}</header>
      <div class="car-info">
       <div>${mark('Garage &nbsp; / &nbsp; Customize')}<h1 class="display">${car.name}</h1></div>
       ${palette('Paint','shade',paints,0)}${palette('Wheels','rim',alloys,1)}${palette('Stripes','stripe',stripes,2)}
       ${button('applyStyle','Save style',true)}
      </div>
      <span class="rotate label">${icon('rotate')} Drag to rotate</span>
    </section>`
  }
  function garage({mode,index,models,reward,seaGlass,editing,style,rank}) {
    const car = models[index], hunt = mode === 'hunt'
    if(editing)return workshop(car,style,rank,reward,seaGlass)
    const spec = (label,value,unit) => `<div><span class="label">${label}</span><span class="num">${value}<small> ${unit}</small></span></div>`
    return `<section class="garage">
      <header>${back}
        <label class="region label"><span>World</span><select id="region" aria-label="Choose world">${destinations.map((d,i)=>`<option value="${i}" ${worldId===i?'selected':''}>${d.name}</option>`).join('')}</select><span>${(length/1000).toFixed(2)} km</span></label>
        ${reward ? `<button class="paint action" data-action="paint" aria-pressed="${seaGlass}">Sea glass</button>` : ''}
      </header>
      <div class="car-info" aria-live="polite">
        <div>
          ${mark((hunt ? 'Open world' : 'Race')+' &nbsp; / &nbsp; Garage')}<span class="serial label">0${index+1} / 0${models.length}</span>
          <h1 class="display">${escape(car.name)}</h1>
          <div class="label bodyType">${escape(car.type)}</div>
          <p>${escape(car.description)}</p>
        </div>
        <div class="specs">
          ${spec('Top speed',car.speed,'km/h')}
          ${spec('Acceleration',car.acceleration,'pts')}
          ${spec('Handling',car.handling,'pts')}
        </div>
        <div class="garage-buttons">${button('customize','Customize')}${button('confirmCar',hunt ? 'Drive' : 'Continue to lobby',true)}</div>
      </div>
      <span class="rotate label">${icon('rotate')} Drag to rotate</span>
      <nav class="lineup" aria-label="Choose your car">
        <button class="arrow" data-action="prevCar" aria-label="Previous car">${icon('left')}</button>
        ${models.map((model,i) => `<button class="model" data-action="selectCar" data-index="${i}" aria-pressed="${i===index}" style="--finish:${model.hex}"><small>0${i+1}</small><span class="display">${escape(model.name)}</span></button>`).join('')}
        <button class="arrow" data-action="nextCar" aria-label="Next car">${icon('next')}</button>
      </nav>
    </section>`
  }
  function driving(hunt,level,mode,course) {
    const solo=mode==='ghost'||mode==='drift',event=mode==='ghost'?'Ghost race':'Drift run'
    return `<section class="raceview">
      <div class="hud">
        ${hunt ? `<h2 class="tag label">${icon('box')}<span><span data-bind="found"></span> / 12 packages found</span></h2>${clue}` :
        `<h2 class="tag label">${icon('flag')} ${solo?event:level>=0?'Level '+(level+1)+' &nbsp; / &nbsp; '+target(level):raceTitle()}</h2>
        <div class="stats">
          ${solo?`<div><p class="label">${mode==='ghost'?'Gap':'Points'}</p><span class="num metric accent" data-bind="metric"></span></div>`:
          `<div><p class="label">Position</p><span class="num"><span class="accent" data-bind="position"></span><small> / <span data-bind="total"></span></small></span></div>`}
          <div><p class="label">Progress</p><span class="num"><span data-bind="progress"></span><small>%</small></span></div>
          <div><p class="label">Time</p><span class="num clock"><span data-bind="time"></span><small data-bind="frac"></small></span></div>
        </div>
        <div class="progress"><i></i></div>
        <div class="leg"><span>${course.name}</span><b data-bind="remaining"></b></div>
        ${solo?`<div class="event-info label ${mode}" data-bind="info"></div>`:''}
        <button class="nitro label" data-key="ShiftLeft" aria-label="Hold for nitro">
          <span>Nitro &nbsp; <span data-bind="nitro"></span>%</span>
          <span><span class="key">Shift / RB</span><span class="tap">Hold to boost</span></span>
          <span class="charge"><i></i></span>
        </button>`}
      </div>
      <div class="mini">
        <canvas class="radar" width="320" height="320" aria-label="Minimap"></canvas>
        ${hunt ? `<button class="action" data-action="map">${worldMap}</button>`:''}
      </div>
      ${hunt ? `<div class="slow"><span class="num" data-bind="speed"></span><span class="label">km/h</span></div>` : dial}
      <div class="center display" data-bind="center"></div>
      ${tools(true)}
      <div class="touch steer">${pedal('KeyA','Steer left',icon('left'))}${pedal('KeyD','Steer right',icon('next'))}</div>
      <div class="touch drive">${pedal('Space','Drift')}${pedal('KeyS','Brake')}${pedal('KeyW','Gas')}</div>
    </section>`
  }
  function setup(label, title, content, courseKey = null) {
    const key=current==='trial'?'ghost':current==='slide'?'drift':courseKey
    const course=key!=null?courseFor(worldId,key):null
    return `<section class="cover setup ${current}">
      <aside class="program">
        <header>${mark(label)}<h1 class="display eventName">${escape(title)}</h1></header>
        <div class="plot" data-index="${key??''}">${diagram(course)}</div>
        <div class="caption label">${course?.name||destinations[worldId].name} / ${course?.km||(length/1000).toFixed(2)+' km'}</div>
      </aside>
      <div class="panel">${content}</div>
    </section>`
  }
  const target=i=>levels[i].target===1?'Win':'Top '+levels[i].target
  const toLobby=`<button class="back action" data-action="raceMenu">${icon('prev')} Race lobby</button>`
  const stageLink=(i,label)=>`<button class="bar primary" data-action="level" data-index="${i}">${label}${icon('next')}</button>`
  function routeNote(key){
    const c=courseFor(worldId,key)
    return `<div class="route-note"><span>${c.name}</span><span>${c.km}</span></div>`
  }
  function stage(d,i,name){
    const c=courseFor(worldId,i)
    return `<button class="bar stage ${i===d.next?'primary':''}" data-action="level" data-index="${i}" ${d.next>=0&&i>d.next?'disabled':''}>
       ${diagram(c,true)}
       <span class="tier"><span class="name">0${i+1} &nbsp; ${name} · ${target(i)}</span>
         <small>${c.name}</small></span>
       <span class="tier time"><span class="name">${c.km}</span>
        <small>${d.times[i]||(i===d.next?'Start':'Locked')}</small></span>
    </button>`
  }
  function render(view, d) {
    switch (view) {
      case 'menu':
        return `<section class="cover home"><div class="vista">${photo}</div>
          ${mark(raceTitle())}
          <div class="choice">
           ${wordmark}
           <nav class="choices" aria-label="Game mode">
             ${mode('lobby','flag','Race','Career & multiplayer')}
             ${mode('hunt','mount','Open World','Package hunt')}
           </nav>
          </div>
          <div class="controls label"><kbd>↑</kbd><kbd>↓</kbd><span>Choose</span><kbd>Enter</kbd><span>Select</span></div>
          <div class="courseStamp"><div><div class="display">${destinations[worldId].road}</div><div class="label">${destinations[worldId].name} &nbsp;/&nbsp; ${(length/1000).toFixed(2)} km</div></div>${diagram()}</div>
          ${tools(false)}</section>`
      case 'garage': return garage(d)
      case 'loading':
        return setup('Breakwater','Preparing scene',`<div class="meter" role="progressbar" aria-label="Loading"></div>`)
      case 'career': {
        const {rank,xp,worlds}=d.career,next=ranks[rank+1]
        return setup('Driver career &nbsp; / &nbsp; '+xp+' XP',ranks[rank].name,`
          <div>
           <div class="balance label"><span>${next?'Next · '+next.name:'Max rank'}</span><span>${xp} / ${next?.xp||3600} XP</span></div>
           <span class="rankline"><i style="width:${100*xp/(next?.xp||3600)}%"></i></span>
           <p>${next?'Unlock '+paints[8+rank][0]+' paint at '+next.xp+' XP.':'All career paints unlocked.'} Earn 100 XP per new bot clear or medal.</p>
          </div>
          <div class="stack">${worlds.map(({clears,drift,ghost},i)=>`
            <button data-action="careerWorld" data-index="${i}" class="bar">
              <span class="careerRow"><span>${destinations[i].name} &nbsp; · &nbsp; ${(clears+drift+ghost)*100} XP</span>
              <small>Bots ${clears}/6 &nbsp; / &nbsp; Drift ${medals[drift]} &nbsp; / &nbsp; Ghost ${medals[ghost]}</small></span>${icon('next')}
            </button>`).join('')}
          </div>
          <div class="balance label">${raceTitle()} &nbsp; / &nbsp; ${d.credits} CR</div>
          <div class="stack">${button('levels','Bot levels',true)}
            <div class="pair">${button('slide','Drift run')}${button('trial','Ghost race')}</div>
          </div>
          ${toLobby}`)
      }
      case 'slide':case 'trial':{
        const ghost=view==='trial',limits=ghost?d.targets:driftTargets
        const best=ghost?d.time:d.drift
        return setup(raceTitle()+' &nbsp; / &nbsp; Solo',ghost?'Ghost race':'Drift run',`
          ${routeNote(ghost?'ghost':'drift')}
          <p>${ghost?(d.hasGhost?'Beat your fastest time. The cyan car follows your best run. A positive gap means you’re ahead.':'Complete a timed run to save your ghost. Race it here on your next run.'):'Steer and hold the handbrake above 33 km/h. Link slides within 1.75 seconds for up to 5× points. Hitting the edge breaks the chain.'}</p>
          <div class="balance label"><span>Personal best</span><span>${best?(ghost?d.record:best+' pts'):'No result yet'}</span></div>
          <div class="stack">${limits.map((t,i)=>`<div class="record" style="--accent:${['#d09565','#d0deec','#ffcb38'][i]}"><span>${medals[i+1]} ${best&&(ghost?best<=t:best>=t)?'✓':''}</span><strong>${ghost?Math.floor(t/60)+':'+String(t%60).padStart(2,'0'):t+' pts'}</strong></div>`).join('')}</div>
          <p>Earn 100 XP and 200 CR for each new medal.</p>
          ${button(ghost?'ghost':'drift',ghost?(d.hasGhost?'Race ghost':'Set a time'):'Start drift run',true)}
          ${toLobby}`)
      }
      case 'levels':
        return setup(raceTitle()+' &nbsp; / &nbsp; Solo','Bot levels',`
          <p>Race five bots. Meet the target to advance. Each route runs from the green dot to the orange dot.</p>
          <div class="stack">
           ${levels.map(({name},i)=>stage(d,i,name)).join('')}
          </div>
          ${button('tuning','Upgrades &nbsp; / &nbsp; '+d.credits+' CR')}
          ${toLobby}`,d.next>=0?d.next:levels.length-1)
      case 'tuning': {
        const {speed,acceleration,handling,capacity}=d.car
        const stats=[speed+' km/h · '+acceleration+' accel',handling+' steering',capacity+' s boost']
        const gains=['+6 km/h · +5 accel','+4 steering','+1 s boost']
        return setup('Race &nbsp; / &nbsp; Upgrades',d.car.name,`
          <div class="balance label"><span>Race credits</span><strong>${d.credits} CR</strong></div>
          <p>Spend credits on this car for all races. Open World always uses the stock car.</p>
          ${text(d.message)}
          <div class="stack">
           ${parts.map((name,i)=>{
             const n=d.build[i],cost=prices[n]
             return `<button class="bar part" data-action="upgrade" data-index="${i}" ${cost&&cost<=d.credits?'':'disabled'}>
              <span class="tier">${name} · ${n}/3
               <span class="pips">${prices.map((_,j)=>`<i class="${j<n?'fitted':''}"></i>`).join('')}</span>
               <small>${stats[i]}${cost?' &nbsp; / &nbsp; '+gains[i]:''}</small>
              </span><span class="buy">${cost?cost+' CR':'MAX'}</span></button>`
           }).join('')}
          </div>
          ${button('levels','Earn credits in bot levels',true)}
          ${toLobby}`)
      }
      case 'lobby': {
        const {rank,xp,worlds}=d.career
        const {clears,drift,ghost}=worlds[worldId]
        const entry=(id,graphic,title,record)=>`<button class="bar ${id==='career'?'primary':''}" data-action="${id}">
          ${icon(graphic)}<span class="display">${title}</span><small>${record}</small>${icon('go')}
        </button>`
        return setup(destinations[worldId].name+' &nbsp; / &nbsp; Race',raceTitle(),`
          ${text(d.message)}
          <div class="balance label"><button data-action="lobby" title="Change car or world">${d.car} &nbsp; / &nbsp; Change</button><span>${d.credits} CR</span></div>
          <div class="stack entries">
            ${entry('career','trophy','Career',ranks[rank].name+' / '+xp+' XP')}
            ${entry('levels','flag','Bot levels',clears+' / 6')}
            ${entry('slide','drift','Drift run',medals[drift])}
            ${entry('trial','timer','Ghost race',medals[ghost])}
            <div class="pair">${button('tuning',icon('tune')+' Upgrades')}${button('practice',icon('wheel')+' Practice')}</div>
          </div>
          <div class="section label">${icon('people')} Multiplayer</div>
          ${d.online === false ? `<p>For multiplayer, launch <strong>Start Breakwater.cmd</strong> in the game folder.</p>` :
          `<div class="stack">
            <div class="pair">${button('public','Public match')}${button('private','Create private room')}</div>
            <form class="join">
              <input name="code" aria-label="Room code" placeholder="Room code" required maxlength="16" autocomplete="off" autocapitalize="characters" spellcheck="false" pattern=".*\\S.*">
              <button class="bar" type="submit">Join ${icon('next')}</button>
            </form>
          </div>`}
          ${back}`)
      }
      case 'waiting': {
        const ready = d.players?.length >= 2
        return setup(raceTitle(),d.code ? 'Private room' : 'Public match',`
          ${routeNote(d.code?'private':'public')}
          ${d.code ? `<div class="code label">Room code <strong>${escape(d.code)}</strong></div>` : ''}
          <div class="label accent">Drivers &nbsp; ${d.players?.length || 0} / 6</div>
          ${list(d.players,true)}
          ${!d.code ? `<p aria-live="polite">${ready?'Race starts':'Searching for drivers. Five bots will join'} in <strong id="matchTimer">${Math.ceil(d.wait/1000)}</strong>s.</p>` : !ready ? '<p>Share the room code with a friend to start.</p>' : !d.host ? '<p>Waiting for the host to start the race…</p>' : ''}
          ${d.host && (ready||d.code) ? button('start','Start race',true,!ready) : ''}
          ${back}`,d.code?'private':'public')
      }
      case 'race': case 'hunt': return driving(view === 'hunt',d.level,d.mode,d.course)
      case 'map':
        return `<section class="cover sheet">
          <aside>
            ${mark('Open world')}
            <div class="summary"><h1 class="display">World map</h1>
              <div class="count"><div class="num"><span class="accent" data-bind="found"></span> / 12</div><span class="label">Packages<br>found</span></div>
            </div>
            ${clue}
            <div class="stack">
              <button class="action return" data-action="resume">${icon('prev')} Package hunt <kbd>M</kbd></button>
              <button class="action" data-action="menu">Main menu</button>
            </div>
          </aside>
          <canvas class="chart" width="1100" height="1100" aria-label="World map"></canvas>
        </section>`
      case 'pause':
        return setup(d.hunt ? 'Open world' : raceTitle(),d.live ? 'Race menu' : 'Paused',`
          ${d.live ? `<p class="message">The online race is still running.</p>`:''}
          ${text(d.message)}
          <div class="help">
            <span class="keyboard"><kbd>WASD</kbd> or arrows to drive</span>
            <span class="keyboard"><kbd>Space</kbd> Handbrake</span>
            <span class="keyboard"><kbd>R</kbd> Reset</span>
            ${d.hunt ? `<span class="keyboard"><kbd>M</kbd> Map</span><span class="keyboard"><kbd>Q</kbd> Next clue</span>` : ''}
            ${d.hunt?'':'<span class="keyboard">Hold Shift / RB with gas for nitro</span><span class="boost-touch">Hold the nitro meter to boost</span>'}
            <span>Drag to look around</span>
          </div>
          <div class="stack">
            ${button('resume','Resume',true)}
            ${button('reset','Reset car')}
            ${d.solo?`<div class="pair">${button('again','Restart')}${button('raceMenu','Race lobby')}</div>`:''}
            ${d.live?'':`<div class="forecast">
              <button data-action="clock" title="Advance time of day"><span>Time · ${d.clock}</span><kbd>N</kbd></button>
              <button data-action="weather" title="Cycle weather"><span>Weather · ${d.weather}</span><kbd>V</kbd></button>
            </div>`}
            ${button('quality','Graphics &nbsp; / &nbsp; '+escape(d.quality || 'Auto'))}
            ${d.hunt ? button('new','New hunt') : ''}
          </div>
          ${back}`,d.course?.key)
      case 'result':
        return setup(d.hunt ? 'Package hunt' : raceTitle(),d.title,`
          ${text(d.message)}
          ${d.hunt||d.solo?list(d.rows):standings(d.rows)}
          ${d.solo?`<div class="stack">${button('again','Race again',true)}<div class="pair">${button('career','Career')}${button('raceMenu','Race lobby')}</div></div>`:d.level>=0?`<div class="stack">
           ${d.nextLevel!=null?stageLink(d.nextLevel,'Next level') : button('again',d.title==='Try again'?'Retry level':'Race again',true)}
           <div class="pair">${button('levels','Bot levels')}${button('tuning','Upgrades')}</div>
          </div>`:button('again',d.hunt ? 'New hunt' : 'Race again',true)}
          ${back}`,d.course?.key)
      case 'error':
        return setup('Breakwater','Unable to start',`${text(d.message)}${back}`)
      default: throw new Error('Unknown UI view '+view)
    }
  }
  function clearKeys() {
    keys.clear()
    pointers.clear()
    main.querySelectorAll('.down').forEach(el => el.classList.remove('down'))
  }
  function show(view, data = {}) {
    clearKeys()
    if (view !== current) status.textContent = ''
    current = view
    main.innerHTML = render(view,data)
    ui.map = main.querySelector('canvas')
    bindings = Object.fromEntries([...main.querySelectorAll('[data-bind]')].map(el => [el.dataset.bind,el]))
    bar = main.querySelector('.progress i')
    nitro = main.querySelector('.nitro')
    arc = main.querySelector('.arc')
    hud(data)
  }
  function hud(data) {
    for (const name in bindings) {
      let val = data[name]
      if (name === 'time' || name === 'frac') {
        const stamp = data.time || '00:00.000'
        const dot = stamp.indexOf('.')
        val = name === 'time' ? (dot < 0 ? stamp : stamp.slice(0,dot)) : (dot < 0 ? '' : stamp.slice(dot))
      } else if (name === 'clueNumber' || name === 'found') {
        val = String(val ?? 0).padStart(2,'0')
      } else if (name === 'speed' || name === 'progress') {
        val = Math.round(val || 0)
      }
      const node = bindings[name], value = String(val ?? '')
      if (node.textContent !== value) {
        node.textContent = value
        if (name === 'center') node.classList.toggle('short', value.length <= 3)
      }
    }
    if (nitro) {
      nitro.classList.toggle('active',!!data.boosting)
      nitro.lastElementChild.firstElementChild.style.transform='scaleX('+data.nitro/100+')'
      nitro.style.color=data.depleted?'#becdd8':''
    }
    if (bar) bar.style.width = Math.max(0,Math.min(100,data.progress || 0))+'%'
    if (arc) arc.setAttribute('stroke-dasharray', Math.min(100,Math.round((data.speed || 0) / 2.1))+' 100')
  }
  function toast(s) {
    clearTimeout(timer)
    status.textContent = s
    timer = setTimeout(() => {status.textContent = ''}, 3200)
  }
  window.addEventListener('keydown',e=>{
    if (e.altKey||e.metaKey||e.ctrlKey||current!=='menu') return
    const buttons=[...main.querySelectorAll('.mode')]
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault()
      const step=['ArrowDown','ArrowRight'].includes(e.key)?1:-1
      buttons[(Math.max(0,buttons.indexOf(document.activeElement))+step+buttons.length)%buttons.length].focus()
    } else if (e.key==='Enter'&&!e.repeat&&!main.contains(document.activeElement)){
      e.preventDefault()
      buttons[0].click()
    }
  })
  // Preview the selected course only when the highlighted level changes.
  function previewStage(e){
    if(current!=='levels')return
    const stage=e.target.closest('.stage:enabled')
    if(!stage)return
    const plot=main.querySelector('.plot'), key=stage.dataset.index
    if(plot.dataset.index===key)return
    const course=courseFor(worldId,Number(key))
    plot.dataset.index=key
    plot.innerHTML=diagram(course)
    main.querySelector('.caption').textContent=course.name+' / '+course.km
  }
  main.addEventListener('pointerover',previewStage)
  main.addEventListener('focusin',previewStage)
  main.addEventListener('submit', e => {
    e.preventDefault()
    const value = e.target.elements.code.value.trim().toUpperCase()
    if (value) action('join',value)
  })
  main.addEventListener('click', e => {
    const btn = e.target.closest('[data-action]')
    if (!btn) return
    const id = btn.dataset.action
    if (id === 'new' && !window.confirm('Start a new hunt? This clears your current package progress.')) return
    if (id === 'sound') {
      sound = !sound
      btn.setAttribute('aria-pressed',String(sound))
      btn.innerHTML = icon(sound?'on':'off')
    }
    btn.blur()
    if (btn.hasAttribute('data-index')) action(id, Number(btn.dataset.index))
    else action(id)
  })
  main.addEventListener('pointerdown', e => {
    const key = e.target.closest('[data-key]')
    if (!key) return
    e.preventDefault()
    key.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,key)
    keys.add(key.dataset.key)
    key.classList.add('down')
  })
  function release(e) {
    const key = pointers.get(e.pointerId)
    if (!key) return
    pointers.delete(e.pointerId)
    if (![...pointers.values()].includes(key)) {
      keys.delete(key.dataset.key)
      key.classList.remove('down')
    }
  }
  for (const ev of ['pointerup','pointercancel','lostpointercapture']) main.addEventListener(ev,release)
  window.addEventListener('blur',clearKeys)
  main.addEventListener('contextmenu', e => { if (e.target.closest('.touch')) e.preventDefault() })
  return ui
}
