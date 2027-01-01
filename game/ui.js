import {courseFor} from './route.mjs'
import {ranks,medals,driftTargets} from './events.mjs'
import {paints,alloys,stripes} from './models.mjs'
import {levels,parts,prices} from './race.mjs'
const style = `
#breakwater {
 --sun:#ffcb38; --ink:#071420; --paper:#f6f9fa; --muted:#c1d2de;
 --gutter:max(14px,3.25vw); --top:max(14px,3vw,env(safe-area-inset-top));
 position:fixed; inset:0; z-index:10; color:var(--paper); font:500 clamp(14px,1.1vw,20px)/1.4 "Segoe UI",Arial,sans-serif;
 color-scheme:dark; pointer-events:none; user-select:none; -webkit-user-select:none; -webkit-tap-highlight-color:transparent;
}
#breakwater *,#breakwater *::before,#breakwater *::after{box-sizing:border-box}
#breakwater {
 & h1,& h2,& p,& ol{margin:0}
 & svg{display:block}
 & button,& input{pointer-events:auto;background:none;color:inherit;border:0;text-align:left;font:inherit;margin:0;padding:0}
 & button{cursor:pointer;touch-action:manipulation;transition:color .14s,transform .14s,background-color .14s}
 & button:disabled{opacity:.45;cursor:default}
 & button:focus-visible,& input:focus-visible{outline:2px solid white;outline-offset:3px}
 & button:not(:disabled):active{filter:brightness(.8)}
 & .label,& .action{font:750 clamp(11px,.91vw,19px)/1.3 "Segoe UI",Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase}
 & .display,& .num{font:normal clamp(23px,2.25vw,55px)/1 Impact,"Arial Narrow","Arial Black",sans-serif;transform:skew(-9deg);letter-spacing:.012em;text-transform:uppercase;display:block}
 & .yellow{color:var(--sun)}
 & .icon{width:1.7em;height:1.7em;flex:none;fill:none;stroke:currentColor;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round}
 & .speedmark{width:4.7vw;height:1.5vw;min-width:43px;min-height:14px;color:var(--sun)}
 & .eyebrow{display:flex;gap:1vw;align-items:center;color:var(--sun)}
 & .action{display:inline-flex;align-items:center;justify-content:center;gap:max(.68vw,7px);min-height:40px}
 & .action:hover,& .action:focus-visible{color:var(--sun)}
 & kbd{display:inline-grid;place-content:center;font:700 max(11px,.9vw)/1 Arial;letter-spacing:0;border:1px solid #ffffff88;padding:0 .4em;height:1.75em;min-width:1.85em;border-radius:.2em;background:#08131c55}
 & .cover{position:absolute;inset:0;isolation:isolate;pointer-events:auto;background:var(--ink);overflow:auto;overscroll-behavior:contain}
 & .photo{position:absolute;z-index:-2;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}
 & .home:before,& .setup:before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,#04111ff5 0%,#041320ce 22%,#04132060 39%,transparent 57%),linear-gradient(0deg,#071221b3,transparent 26%)}
 & .home{container-type:size}
 & .choice{position:absolute;left:5.25vw;top:22%;width:34vw}
 & .word{width:37.2vw;margin:1.15vw 0 4vw -.45vw;filter:drop-shadow(0 .15vw .36vw #04152245)}
 & .mode{display:flex;align-items:center;gap:1.5vw;position:relative;width:29vw;padding:1.25vw 2vw 1.25vw 1.7vw;margin-top:.85vw;isolation:isolate}
 & .mode:before{content:"";position:absolute;inset:0;z-index:-1;background:#091726e6;box-shadow:inset 0 0 0 1px #cfe1ed54;clip-path:polygon(0 0,100% 0,calc(100% - 1.3vw) 100%,0 100%)}
 & .mode>.icon:first-child{width:2.75vw;height:2.75vw}
 & .mode>.icon:last-child{margin-left:auto;width:1.8vw;height:1.8vw;margin-right:.45vw}
 & .mode small{display:block;font:600 max(12px,1.06vw)/1.2 "Segoe UI",sans-serif;letter-spacing:.04em;margin-top:.3vw;opacity:.85}
 & .mode:first-of-type,& .mode:hover,& .mode:focus-visible{color:var(--ink)}
 & .mode:first-of-type:before,& .mode:hover:before,& .mode:focus-visible:before{background:var(--sun)}
 & .mode:is(:hover,:focus-visible){transform:translateX(.35vw)}
 & .choice:has(.mode:last-child:is(:hover,:focus-visible)) .mode:first-of-type{color:white}
 & .choice:has(.mode:last-child:is(:hover,:focus-visible)) .mode:first-of-type:before{background:#091726e6}
 & .bottom{position:absolute;bottom:2.15vw;left:5.25vw}
 & .tools{display:flex;gap:6px;position:absolute;top:var(--top);right:var(--gutter)}
 & .conditions{align-self:stretch;display:flex;align-items:center;padding:0 1em;background:#03121fd9;font-variant-numeric:tabular-nums;letter-spacing:.08em}
 & .forecast{display:grid;grid-template-columns:1fr 1fr;gap:8px}
 & .forecast button{display:flex;justify-content:space-between;align-items:center;padding:0 12px;min-height:44px;background:#142d41;cursor:pointer;pointer-events:auto;font-weight:700;font-size:clamp(12px,.98vw,18px)}
 & .forecast button:hover{background:#23415b}
 & .forecast kbd{color:#fbc644}
 @media (max-width:700px){& .conditions{display:none}}
 & .tools .action{padding:max(.72vw,6px) max(1vw,10px);background:#03121fd9}
 & .sound .icon{width:1.55em;height:1.55em}
 & .garage{
  position:absolute;inset:0;display:grid;grid-template-rows:auto 1fr auto;align-items:center;
  padding:max(2.5dvh,env(safe-area-inset-top)) 5.25vw max(5dvh,env(safe-area-inset-bottom));
  background:linear-gradient(90deg,#03111ff7,#041524da 24%,#071828ab 32%,transparent 50%),linear-gradient(0deg,#02101ed9,transparent 24%),linear-gradient(#0413227a,transparent 18%);
 }
 & .garage header{display:flex;align-items:center;gap:2vw}
 & .region{margin-left:auto;display:flex;align-items:center;gap:12px;padding:0 12px;background:#061723ef;box-shadow:inset 0 0 0 1px #b4dbe564;color:#ffc936;pointer-events:auto}
 & .region select{pointer-events:auto;cursor:pointer;font:inherit;text-transform:uppercase;letter-spacing:.08em;color:white;background:#061723;border:none;min-height:41px}
 @media(max-width:650px){
  & .region{font-size:10px;padding:0 6px;gap:4px}
  & .region span{display:none}
  & .garage header{gap:6px}
  & .garage header .action{font-size:10px;letter-spacing:.045em}
  & .garage header .paint{font-size:0;width:34px}
  & .garage header .paint:before{width:17px;height:17px}
 }
 & .garage .paint{padding:0 1em;box-shadow:inset 0 0 0 1px #b4dbe564;background:#061723db}
 & .garage .paint:before{content:"";width:1em;height:1em;background:#00a198;transform:skew(-10deg)}
 & .garage .paint[aria-pressed=true]{box-shadow:inset 0 0 0 2px #58eee0}
 & .car-info{width:30vw;display:grid;gap:clamp(10px,2.75dvh,2.2vw)}
 & .car-info h1{font-size:min(6.2vw,11dvh);margin:.12em 0 .16em;white-space:nowrap}
 & .car-info p{max-width:32em;color:var(--muted);margin-top:.55em}
 & .car-info .bar{font-size:max(14px,1.22vw);width:85%}
 & .specs{display:flex;align-items:center;gap:1.35vw}
 & .specs div+div{border-left:1px solid #ffffff42;padding-left:1.35vw}
 & .specs .label{font-size:max(9px,.8vw);letter-spacing:.09em}
 & .specs .num{margin-top:.2em;font-size:max(19px,2.4vw)}
 & .specs small{color:var(--muted);font-size:.55em}
 & .rotate{position:absolute;bottom:18%;left:66%;transform:translateX(-50%);display:flex;align-items:center;gap:.65em;text-shadow:0 1px 5px #061723}
 & .lineup{display:flex;gap:max(3px,.4vw);height:clamp(46px,9dvh,6.25vw)}
 & .lineup button{display:flex;align-items:center;justify-content:center;gap:1vw;background:#061624e6;border-block:1px solid #c9e4ff40}
 & .lineup .arrow{width:max(40px,4.5vw)}
 & .lineup .model{flex:1;position:relative;white-space:nowrap}
 & .model:before{content:"";width:1.65vw;height:1.65vw;transform:skew(-10deg);background:var(--finish);box-shadow:inset 0 0 0 1px #fff3}
 & .model .display{font-size:1.8vw}
 & .lineup button:is(:hover,:focus-visible){background:#25425b}
 & .lineup button[aria-pressed=true]{background:var(--paper);color:var(--ink)}
 & .lineup button[aria-pressed=true]:after{content:"";position:absolute;inset:100% 0 auto;height:max(3px,.32vw);background:var(--sun)}
 @media (orientation:landscape) and (max-width:950px){
  & .garage{padding-inline:3.5vw}
  & .car-info{width:35vw;font-size:13px}
  & .car-info .label{letter-spacing:.06em}
  & .car-info .eyebrow{font-size:10px}
  & .specs{gap:1vw}
  & .specs div+div{padding-left:1vw}
  & .model .display{font-size:2.35vw}
 }
 @media (orientation:landscape) and (max-height:500px){
  & .garage{padding-block:1dvh 3dvh}
  & .car-info{gap:2.2dvh}
  & .car-info p{display:none}
  & .car-info .bar{padding-block:.45em;min-height:38px}
  & .rotate{display:none}
 }
 @media (orientation:landscape) and (max-width:680px){
  & .garage .speedmark{display:none}
  & .car-info .bar{width:100%;font-size:12px}
  & .specs .label{letter-spacing:0}
  & .specs .num{font-size:16px}
  & .lineup .arrow{width:6vw}
  & .model .display{font-size:2.6vw}
 }
 @media (max-aspect-ratio:1/1){
  & .garage{
   padding:var(--top) 4vw max(3.5dvh,env(safe-area-inset-bottom));grid-template-rows:1fr auto auto;gap:3dvh;
   background:linear-gradient(#031120b3,transparent 16%,transparent 35%,#041423df 47%,#041423 62%);
  }
  & .garage header{align-self:start}
  & .garage .rotate{display:none}
  & .car-info{width:100%;gap:2.5dvh}
  & .car-info h1{font-size:min(12vw,7dvh)}
  & .car-info p{max-width:100%;margin-top:.35em}
  & .specs{gap:5vw}
  & .specs div+div{padding-left:5vw}
  & .specs .label{font-size:clamp(9px,2.4vw,14px)}
  & .specs .num{font-size:min(7.5vw,4dvh)}
  & .lineup{height:clamp(44px,7.5dvh,76px)}
  & .lineup .model{flex-direction:column-reverse}
  & .model .display{font-size:3.35vw}
  & .model:before{height:max(4px,.8vw);width:9vw}
  & .lineup .arrow{width:7.5vw}
  & .lineup .icon{width:1.3em}
  & .car-info .bar{width:100%}
 }
 @media (max-aspect-ratio:1/1) and (max-height:725px){
  & .garage,& .car-info{gap:1.8dvh}
  & .car-info p{display:none}
 }
 & .shop{grid-template-rows:auto 1fr}
 & .shop .car-info{gap:clamp(11px,2.6vh,28px);width:clamp(290px,31vw,580px)}
 & .shop .car-info h1{font-size:min(5vw,9vh)}
 & .swatches{display:grid;grid-template-columns:repeat(6,1fr);gap:7px;margin-top:10px}
 & .swatches.short{grid-template-columns:repeat(4,1fr)}
 & .swatches button{height:clamp(32px,5.25vh,58px);background:linear-gradient(154deg,#fff5,transparent 45%,#0003),var(--color);box-shadow:inset 0 0 0 1px #bac9db99;display:grid;place-items:center;position:relative}
 & .swatches button[aria-pressed=true]{outline:2px solid var(--sun);outline-offset:2px}
 & .swatches button:hover{box-shadow:inset 0 0 0 2px white}
 & .swatches button:disabled{opacity:.8}
 & .swatches small{color:white;background:#001020bd;padding:2px 4px;font-size:clamp(9px,.8vw,15px);font-weight:700}
 & .swatches .stripe{background:linear-gradient(110deg,#213346 34%,var(--color) 34% 48%,#213346 48% 52%,var(--color) 52% 66%,#213346 66%)}
 & .shop .bar{width:100%}
 & .shop .swatches-title{display:flex;gap:1em;align-items:center}
 & .shop .label b{color:var(--sun)}
 & .garage .garage-buttons{display:flex;gap:7px}
 & .garage-buttons .bar{width:auto;font-size:clamp(12px,1vw,19px);padding-inline:.9em;white-space:nowrap}
 & .garage-buttons .primary{flex-grow:1}
 & .rankline{height:8px;display:block;background:#59758a59;transform:skew(-15deg);margin:.5em 0}
 & .rankline i{height:100%;display:block;background:var(--sun)}
 & .event-info{background:#051524e6;padding:.6em 1em;color:#ffda64;width:calc(100% - 1.6vw)}
 & .event-info.ghost{color:#7eeeff}
 & .stats .metric{min-width:3.05em}
 & .panel .record{font-variant-numeric:tabular-nums;display:flex;align-items:center;justify-content:space-between;gap:12px;background:#0a2034df;padding:.86em 1em;border-left:4px solid var(--accent)}
 & .record strong{font-size:1.2em}
 & .panel .careerRow{display:grid;gap:.15em}
 & .careerRow small{font-weight:500;color:#b9cfdf}
 & .bar:hover .careerRow small{color:inherit}
 @media(max-aspect-ratio:1/1){
  & .shop{grid-template-rows:1fr auto}
  & .shop .car-info{width:100%;gap:1.8vh}
  & .shop .car-info h1{font-size:min(9vw,5vh)}
  & .shop .swatches{margin-top:6px}
  & .shop .swatches button{height:clamp(27px,4vh,43px)}
 }
 @media(orientation:landscape) and (max-height:570px){
  & .shop{padding-top:0;overflow-y:auto}
  & .shop .car-info{gap:6px}
  & .shop .car-info h1{font-size:5vh}
  & .shop .swatches{margin-top:4px;gap:5px}
  & .shop .swatches button{height:clamp(20px,6.5vh,35px)}
  & .shop .car-info .eyebrow{display:none}
  & .shop .car-info{width:36vw}
  & .shop .label{font-size:10px}
  & .garage-buttons .bar{font-size:11px;padding-inline:.65em}
  & .garage-buttons .bar .icon{display:none}
 }
 & .nitro{margin-top:6px;display:grid;grid-template-columns:1fr auto;gap:5px 14px;width:calc(100% - 1.6vw);padding:.55em 1.1em .8em;background:#051524e6;color:#88e6ff;touch-action:none}
 & .nitro .charge{display:block;grid-column:1/-1;background:#254254;transform:skewX(-18deg);mask:repeating-linear-gradient(90deg,#000 0 calc(5% - 2px),transparent 0 5%)}
 & .charge i{display:block;height:clamp(6px,.55vw,11px);background:linear-gradient(90deg,#038cff,#62f6ff);transform-origin:left}
 & .nitro.active{box-shadow:0 0 16px #01ccff77;background:#004b71;color:white}
 & .nitro.active i{background:white}
 & .nitro .tap{display:none}
 @media (hover:none),(pointer:coarse){
  & .nitro .tap{display:inline}
  & .nitro .key{display:none}
  & .nitro{min-height:43px}
  & .nitro.label{font-size:10px}
 }
 & .raceview{position:absolute;inset:0;background:linear-gradient(0deg,#03101a91,transparent 27%),linear-gradient(180deg,#08182833,transparent 21%)}
 & .hud{position:absolute;top:var(--top);left:var(--gutter);display:flex;flex-direction:column;align-items:flex-start;filter:drop-shadow(0 .25vw .55vw #05121e23)}
 & .tag{display:flex;align-items:center;gap:.7vw;padding:.65vw 2.25vw .65vw 1.25vw;background:var(--sun);color:var(--ink);clip-path:polygon(0 0,100% 0,calc(100% - .62vw) 100%,0 100%)}
 & .stats{display:flex;gap:1.5vw;align-items:center;padding:1.15vw 2.4vw 1.2vw 1.35vw;background:#051524eb;clip-path:polygon(0 0,100% 0,calc(100% - 1.6vw) 100%,0 100%)}
 & .stats div+div{padding-left:1.45vw;border-left:1px solid #ffffff40}
 & .stats .num{margin-top:.45vw}
 & .stats .label{color:var(--muted);font-size:max(10px,.81vw)}
 & .stats small{font-size:.65em;color:#c8d6e2}
 & .clock{min-width:4.4em;font-variant-numeric:tabular-nums}
 & .progress{height:max(3px,.28vw);background:#091a2ad6;width:calc(100% - 1.6vw)}
 & .progress i{height:100%;display:block;background:var(--sun);width:0}
 & .clue{display:block;width:max(265px,26vw);background:#051524ed;padding:1.1vw 1.4vw 1.25vw;border-left:max(3px,.24vw) solid var(--sun)}
 & .hint{display:block;font-size:clamp(15px,1.32vw,26px);line-height:1.42;font-weight:550}
 & .clue .label{display:flex;align-items:center;margin-bottom:.4em}
 & .next{display:flex;align-items:center;gap:.5em;margin-left:auto;color:white;font-size:.82em}
 & .next .icon{width:1.1em;height:1.1em}
 & .clue:hover .next{color:var(--sun)}
 & .mini{position:absolute;bottom:3.4vw;left:var(--gutter);display:grid;justify-items:center;gap:.8vw}
 & .mini .action{background:#071420bc;padding:4px 12px;min-height:32px}
 & .radar{width:max(112px,13.3vw);height:auto;border-radius:50%;background:#0b2434ed;box-shadow:0 0 0 max(1.5px,.15vw) #dbe8f8c2,0 0 0 max(4px,.46vw) #0c1c29b0,0 .5vw 1.4vw #03152080}
 & .dial{position:absolute;right:2.4vw;bottom:3.7vw;width:max(134px,17.3vw);filter:drop-shadow(0 .24vw .38vw #03090e66)}
 & .dial text{fill:white;font-family:Impact,"Arial Narrow","Arial Black",sans-serif}
 & .dial .unit{font:700 12px "Segoe UI",sans-serif;letter-spacing:2px}
 & .dial .gear{fill:var(--ink);font-size:22px}
 & .slow{position:absolute;right:var(--gutter);bottom:5.45vw;text-shadow:0 2px .4vw #07142094;display:flex;align-items:baseline;gap:.75vw}
 & .slow .num{font-size:max(42px,4.4vw)}
 & .slow:after{content:"";width:max(.38vw,4px);align-self:stretch;transform:skew(-12deg);background:var(--sun)}
 & .center{position:absolute;text-align:center;width:100%;top:34%;transform:translateY(-50%) skew(-9deg);font-size:clamp(36px,6vw,110px);text-shadow:0 .04em .25em #0009;pointer-events:none}
 & .center.short{font-size:clamp(61px,9vw,180px)}
 & .toast{position:absolute;left:50%;bottom:6%;transform:translateX(-50%);background:#041420ed;color:white;padding:.8em 1.4em;border-left:.26em solid var(--sun);font-weight:650;font-size:clamp(13px,1.1vw,21px);text-align:center;white-space:pre-line;max-width:52%;z-index:5}
 & .toast:empty{display:none}
 & .touch{display:none}

 & .setup{display:flex;align-items:flex-start;flex-direction:column;padding:5vh 5.25vw}
 & .setup:before{position:fixed;background:linear-gradient(90deg,#020e1cf7,#071726e6 34%,#07172660 74%,#0313242b)}
 & .setup .photo{position:fixed}
 & .panel{margin:auto 0;width:min(100%,max(365px,30vw));display:grid;gap:clamp(11px,1.7vh,26px)}
 & .panel h1,& .sheet h1{font-size:clamp(42px,min(5vw,10vh),110px);margin-bottom:.15em}
 & .panel p,& .sheet p{color:var(--muted);line-height:1.52}
 & .panel .message{color:var(--sun);white-space:pre-line}
 & .stack{display:grid;gap:8px}
 & .bar{display:flex;align-items:center;justify-content:space-between;gap:.75em;background:#13293be8;box-shadow:inset 0 0 0 1px #aaccde46;padding:.8em 1em;min-height:44px;font-weight:700}
 & .panel .balance{display:flex;align-items:center;justify-content:space-between;color:var(--sun);padding-block:.25em}
 & .panel .pair{display:grid;grid-template-columns:1fr 1fr;gap:8px}
 & .panel .pair .bar{padding:.72em;font-size:.94em}
 & .panel .tier{display:grid;gap:.35em;flex-grow:1}
 & .tier small{font-weight:500;letter-spacing:.02em}
 & .tier .pips{display:flex;gap:4px}
 & .tier i{height:4px;width:21px;background:#819aac66;transform:skewX(-14deg)}
 & .tier i.fitted{background:var(--sun)}
 & .panel .buy{color:var(--sun);white-space:nowrap}
 & .panel .bar:hover:not(:disabled) .buy{color:inherit}
 & .panel .stage{padding:.55em .9em;gap:.7em}
 & .panel .stage .outline{width:3em;height:3em;flex:none}
 & .panel .stage .name{font-size:.87em}
 & .panel .stage small{letter-spacing:0;font-size:.78em}
 & .route-note{display:flex;align-items:center;justify-content:space-between;gap:1em;font-weight:700;color:#ffc936}
 & .leg{display:flex;align-items:center;justify-content:space-between;width:calc(100% - 1.6vw);background:#051524e6;padding:.48em 1em;gap:1em;font-size:clamp(11px,1vw,20px);font-weight:650}
 & .leg b{font-variant-numeric:tabular-nums;color:var(--sun)}
 @media(max-width:410px){
  & .panel .stage{padding:.5em;gap:.5em}
  & .panel .stage .outline{width:2.3em;height:2.3em}
  & .panel .stage .icon{display:none}
  & .leg{font-size:10px}
 }
 & .panel .stage .num{font-size:1.6em}
 & .stage small{font-size:.82em;letter-spacing:.03em}
 & .stage:disabled,& .panel .part:disabled{opacity:.72}
 & .stage .tier{gap:.05em}
 & .bar.primary{color:var(--ink);background:var(--sun);clip-path:polygon(0 0,100% 0,calc(100% - .7em) 100%,0 100%);padding-right:1.4em}
 & .bar:not(:disabled):is(:hover,:focus-visible){background:white;color:var(--ink)}
 & .bar.primary:focus-visible{outline-offset:-4px;outline-color:var(--ink)}
 & .bar .icon{width:1.1em;height:1.1em}
 & .join{display:grid;grid-template-columns:1fr auto;gap:8px}
 & .join input{border:1px solid #aaccde85;background:#0011219c;min-width:0;user-select:text;-webkit-user-select:text;font-weight:700;padding:.75em 1em;letter-spacing:.12em;text-transform:uppercase}
 & .join input::placeholder{color:#bcced9;letter-spacing:.04em;text-transform:none;font-weight:500}
 & .back{justify-self:start}
 & .rule{height:1px;background:#ffffff35;margin:.2em 0}
 & .results{list-style:none;display:grid;gap:1px;padding:0;counter-reset:driver}
 & .results li{display:flex;align-items:center;gap:1em;padding:.58em .9em;background:#102b3ff0;white-space:pre-wrap;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
 & .roster li:before{counter-increment:driver;content:counter(driver,decimal-leading-zero);font-weight:bold;color:var(--sun);font-size:.9em}
 & .code{display:flex;gap:1em;align-items:center;color:var(--muted)}
 & .code strong{font:bold 1.4em Consolas,monospace;letter-spacing:.12em;color:var(--sun);user-select:all}
 & .meter{height:5px;overflow:hidden;background:#64778763}
 & .meter:before{content:"";display:block;height:100%;width:33%;background:var(--sun);animation:bwscan 1s ease-in-out infinite alternate}
 & .pause{background:linear-gradient(90deg,#051220fc,#071726e6 39%,#06132056)}
 & .pause:before{display:none}
 & .help{display:flex;flex-wrap:wrap;gap:.65em 1.2em;font-size:.9em;color:var(--muted)}
 & .help span{display:flex;align-items:center;gap:.5em}
 & .help kbd{color:white}
 & .sheet{display:grid;grid-template-columns:clamp(300px,32vw,45%) 1fr;background:#0b293c}
 & .sheet aside{padding:max(24px,3vw) var(--gutter);background:linear-gradient(137deg,#10283b,#051421 73%);display:flex;flex-direction:column;gap:clamp(14px,2.5vh,40px);box-shadow:.4vw 0 1.8vw #03101b59;z-index:1}
 & .sheet h1{font-size:clamp(36px,4.2vw,90px)}
 & .count{display:flex;align-items:center;gap:1em;border-block:1px solid #d5e4ed40;padding:1em 0}
 & .count .num{font-size:clamp(30px,2.65vw,60px)}
 & .sheet .clue{width:100%;background:none;border:none;padding:0}
 & .sheet .clue:hover .hint{color:var(--sun)}
 & .sheet .stack{margin-top:auto;justify-items:start}
 & .sheet .action:hover{color:white}
 & .chart{margin:auto;width:min(100%,100dvh);height:auto;display:block}
 & .return{gap:.55em;color:var(--sun)}
 & .return .icon{width:1.5em;height:1.5em}
 @media (min-aspect-ratio:2/1){
  & .choice{top:12%;scale:.84;transform-origin:left top}
  & .mini,& .dial{bottom:4vh;width:29vh}
  & .radar{width:25vh}
 }
 @media (max-width:950px) and (orientation:landscape) {
  & .choice{top:14%;width:40vw}
  & .word{width:42vw;margin:1.6vw 0 2vw}
  & .mode{width:34vw}
  & .mode .display{font-size:2.8vw}
  & .hud{top:14px}
  & .tools{top:14px}
  & .mini{bottom:15px}
  & .clue{padding:9px 12px;width:265px}
  & .hint{font-size:13px}
  & .stats .num{font-size:18px}
  & .stats .label{font-size:9px}
  & .sheet aside{gap:10px;padding:15px 22px}
  & .sheet .action{min-height:32px}
  & .count{padding:.5em 0}
  & .sheet .stack{display:flex;justify-content:space-between}
  & .sheet h1{font-size:31px}
  & .sheet .eyebrow{display:none}
  & .panel h1{margin:0}
 }
 @media (max-aspect-ratio:1/1){
  & .home{display:flex;flex-direction:column;padding-bottom:6vw;background:linear-gradient(#112635,#04121f)}
  & .photo{position:static;height:auto;z-index:auto}
  & .home:before{display:none}
  & .choice,& .bottom{position:static;padding:0 6vw;width:100%;margin-top:6vw}
  & .bottom{justify-content:flex-start}
  & .word{width:82vw;margin:3vw 0 6vw -1vw}
  & .speedmark{width:11vw;height:4vw}
  & .mode{width:100%;gap:4vw;padding:4vw;margin-top:3vw}
  & .mode>.icon:first-child{width:8vw;height:8vw}
  & .mode>.icon:last-child{width:6vw;height:6vw;margin-right:2vw}
  & .mode small{font-size:3.6vw;margin-top:1vw}
  & .choice .display{font-size:7vw}
  & .choice .label,& .home .bottom{font-size:clamp(11px,3vw,18px);gap:2vw}
  & .tag{padding:6px 12px;gap:6px}
  & .hud{max-width:calc(100vw - 2 * var(--gutter) - 54px)}
  & .stats{width:min(100%,320px);padding:10px;gap:9px;justify-content:space-between}
  & .stats .num{font-size:clamp(18px,4.4vw,26px)}
  & .stats .label{font-size:9px;letter-spacing:.08em}
  & .clue{width:100%;padding:10px}
  & .hint{font-size:14px}
  & .hud .label{font-size:10px}
  & .tools{flex-direction:column-reverse}
  & .tools .action{width:40px;height:40px}
  & .pause-text{display:none}
  & .sheet{display:flex;flex-direction:column}
  & .sheet aside{flex:1;padding:5vw;gap:14px}
  & .sheet .stack{display:flex;justify-content:space-between}
  & .chart{order:-1;width:min(100vw,53dvh)}
  & .sheet .eyebrow{display:none}
  & .count{border:0;padding:0;gap:9px}
  & .sheet h1{font-size:7vw;margin:0}
  & .sheet .count .num{font-size:6vw}
  & .sheet .count .label{font-size:9px}
  & .sheet .summary{display:flex;align-items:center;justify-content:space-between}
  & .toast{max-width:85%;width:max-content}
  & .setup .photo{height:100%;z-index:-2;object-position:68% center}
  & .setup:before,& .pause{background:#051526e6}
  & .panel{width:100%}
 }
 @media (hover:none),(pointer:coarse){
  & .touch{display:flex;position:absolute;bottom:max(14px,env(safe-area-inset-bottom));align-items:flex-end;gap:6px}
  & .touch.steer{left:var(--gutter)}
  & .touch.drive{right:var(--gutter)}
  & .touch button{touch-action:none;min-width:clamp(47px,9vw,80px);height:clamp(55px,10vw,86px);padding:0 .3em;display:grid;place-content:center;color:white;background:#03121fbc;border:1px solid #c5d0d982;letter-spacing:.04em}
  & .touch button[data-key=KeyW]{background:#ffcb38ed;color:#061728;height:clamp(68px,12vw,100px)}
  & .touch button[data-key=Space]{height:44px}
  & .touch button.down{background:#fff;color:#071420}
  & .mini,& .slow,& .dial{bottom:calc(max(14px,env(safe-area-inset-bottom)) + clamp(78px,13vw,120px))}
  & .mini{width:auto}
  & .mini .action{font-size:10px}
  & .radar{width:clamp(69px,20vh,115px)}
  & .dial{width:clamp(100px,24vh,155px)}
  & .toast{bottom:auto;top:23%;font-size:12px}
  & kbd,& .help .keyboard{display:none}
 }
 @media (orientation:landscape) and (max-height:440px) and (hover:none){
  & .hud{top:10px}
  & .leg{font-size:10px;padding-block:3px}
  & .event-info{padding-block:3px}
  & .hud .nitro{min-height:35px;padding-block:4px}
  @media(max-height:355px){& .leg{display:none}}
  & .touch{bottom:8px}
  & .touch button{height:50px}
  & .touch button[data-key=KeyW]{height:62px}
  & .mini,& .slow,& .dial{bottom:76px}
  & .radar{width:clamp(54px,18vh,80px)}
  & .clue{padding:6px 10px;width:250px}
  & .hint{font-size:12px}
  & .mini .action{min-height:26px}
  & .toast{max-width:42%;top:auto;bottom:6px}
 }
 @media (prefers-reduced-motion:reduce){
  & .meter:before{animation:none}
  & button{transition:none}
 }
}
@keyframes bwscan{from{transform:translateX(0)}to{transform:translateX(205%)}}
`

const symbols = `<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0" aria-hidden="true"><defs>
 <symbol id="mark" viewBox="0 0 66 21"><path fill="currentColor" d="M0 21 12 0H19L7 21ZM11 21 23 0H34L22 21ZM26 21 38 0H66L60 10H45L38 21Z"/></symbol>
 <symbol id="flag" viewBox="0 0 24 24"><path d="M3 22 6 3h16l-2 12H4"/><path stroke="none" fill="currentColor" d="M6 3h5.33l-.66 4H5.33zm10.67 0H22l-.67 4H16zm-6 4H16l-.67 4H10zM4.67 11H10l-.67 4H4zm10.66 0h5.34L20 15h-5.33z"/></symbol>
 <symbol id="mount" viewBox="0 0 24 24"><circle cx="17.5" cy="5" r="2.4"/><path d="m1 20 8-15 8 15Zm13-6 3-4 6 10h-6M6 11l2 1 2-1 3 2"/></symbol>
 <symbol id="box" viewBox="0 0 24 24"><path d="m2 7 10-5 10 5v10l-10 5L2 17Zm0 0 10 5 10-5m-10 5v10M7 4.5l10 5v4"/></symbol>
 <symbol id="fold" viewBox="0 0 24 24"><path d="m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3Zm7-3v17m6-14v17"/></symbol>
 <symbol id="next" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7" stroke-width="2.6"/></symbol>
 <symbol id="prev" viewBox="0 0 24 24"><path d="M21 12H3m8 8-8-8 8-8" stroke-width="2"/></symbol>
 <symbol id="player" viewBox="-15 -15 30 30"><path d="M0-13 11 12 0 7-11 12Z" fill="#ffcb38" stroke="#0a1722" stroke-width="2" stroke-linejoin="round"/></symbol>
 <symbol id="anchor" viewBox="0 0 24 24"><circle cx="12" cy="5" r="2.5"/><path d="M12 8v13m-4-10h8m-13 3q1 6 9 7 8-1 9-7M2 17l1-3 3 2m12 0 3-2 1 3"/></symbol>

 <symbol id="on" viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></symbol>
 <symbol id="off" viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3zm13 .5 5 5m0-5-5 5"/></symbol>
 <symbol id="hold" viewBox="0 0 24 24"><path d="M8 5v14m8-14v14" stroke-width="4"/></symbol>
 <symbol id="left" viewBox="0 0 24 24"><path d="m15 5-7 7 7 7" stroke-width="2.6"/></symbol>
 <symbol id="rotate" viewBox="0 0 24 24"><path d="M8 16c-4-1-6-2.5-6-5 0-3 4.5-5.5 10-5.5S22 8 22 11s-4 5.5-10 5.5m3.5-3.5L12 16.5l3.5 3.5"/></symbol>
</defs></svg>`

const wordmark = `  <h1><svg class="word" viewBox="0 0 496 90" role="img" aria-label="Breakwater"><text x="20" y="85" textLength="473" lengthAdjust="spacingAndGlyphs" fill="white" font-family="Impact,Arial Black,sans-serif" font-weight="400" font-size="100" letter-spacing="2.5" transform="skewX(-11)">BREAKWATER</text></svg></h1>
`

const dial = ` <svg class="dial" viewBox="0 0 240 203" aria-label="Speed and gear">
  <path d="M38 186A105 105 0 1 1 202 186" stroke="#ffffff5a" fill="none" stroke-width="8"/>
  <path d="M38 186A105 105 0 1 1 202 186" stroke="#ffcb38" fill="none" stroke-width="8" pathLength="100" class="arc" stroke-dasharray="0 100"/>
  <path d="M221 94A105 105 0 0 1 202 186" stroke="#ff6147" fill="none" stroke-width="8"/>
  <path d="M47 180A93 93 0 1 1 193 180" stroke="#fffc" fill="none" stroke-width="6" pathLength="100" stroke-dasharray=".36 2.14"/>
  <g text-anchor="middle"><rect x="104" y="45" width="32" height="28" rx="3" fill="#ffcb38"/><text x="120" y="68" class="gear" data-bind="gear"></text><text font-size="78" x="136" y="153" transform="skewX(-7)" data-bind="speed"></text><text class="unit" x="120" y="180">KM/H</text></g>
 </svg>
`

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
  const mark = title => `<div class="eyebrow label"><svg class="speedmark" aria-hidden="true"><use href="#mark"/></svg>${title}</div>`
  const photo = `<img class="photo" draggable="false" alt="" src="./menu.png">`
  const text = s => s ? `<p class="message">${escape(s)}</p>` : ''
  const list = (arr, roster = false) => `<ol class="results ${roster ? 'roster' : ''}">${(arr || []).map(s => `<li>${escape(s)}</li>`).join('')}</ol>`
  const button = (id, label, primary = false, disabled = false) => `<button class="bar ${primary ? 'primary' : ''}" data-action="${id}" ${disabled ? 'disabled' : ''}>${label}${icon('next')}</button>`
  const mode = (id, image, name, subtitle) => `<button class="mode" data-action="${id}">${icon(image)}<span><span class="display">${name}</span><small>${subtitle}</small></span>${icon('next')}</button>`
  const worldMap = `<kbd>M</kbd> World map`
  const clue = `<button class="clue" data-action="next" title="Next clue (Q)">
    <span class="label yellow"><span>Clue <span data-bind="clueNumber"></span></span>
    <span class="next"><kbd>Q</kbd> Next ${icon('next')}</span></span>
    <span class="hint" data-bind="clue"></span>
  </button>`
  const pedal = (key,label,content) => `<button class="label" aria-label="${label}" data-key="${key}">${content || label}</button>`
  function tools(driving) {
    return `<div class="tools">
      ${driving ? `<span class="label conditions" data-bind="conditions"></span>` : ''}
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
          ${mark((hunt ? 'Open world' : 'Race')+' &nbsp; / &nbsp; Garage')}
          <h1 class="display">${escape(car.name)}</h1>
          <div class="label">${escape(car.type)}</div>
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
        ${models.map((model,i) => `<button class="model" data-action="selectCar" data-index="${i}" aria-pressed="${i===index}" style="--finish:${model.hex}"><span class="display">${escape(model.name)}</span></button>`).join('')}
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
          ${solo?`<div><p class="label">${mode==='ghost'?'Gap':'Points'}</p><span class="num metric yellow" data-bind="metric"></span></div>`:
          `<div><p class="label">Position</p><span class="num"><span class="yellow" data-bind="position"></span><small> / <span data-bind="total"></span></small></span></div>`}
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
  function setup(label, title, content, paused = false) {
    return `<section class="cover setup ${paused?'pause':''}">
      ${paused ? '' : photo}
      <div class="panel">${mark(label)}<h1 class="display">${escape(title)}</h1>${content}</div>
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
    const pts=Array.from({length:85},(_,n)=>c.at(c.length*n/84))
    const path=pts.map(p=>Math.round(p.x)+','+Math.round(p.z)).join(' ')
    const pin=(p,color)=>`<circle cx="${p.x}" cy="${p.z}" r="65" fill="${color}" stroke="#0a1724" stroke-width="22"/>`
    return `<button class="bar stage ${i===d.next?'primary':''}" data-action="level" data-index="${i}" ${d.next>=0&&i>d.next?'disabled':''}>
       <svg aria-hidden="true" class="outline" viewBox="-380 -600 1020 1200">
        <polyline points="${path}" fill="none" stroke="currentColor" stroke-width="49" stroke-linecap="round" stroke-linejoin="round"/>
        ${pin(pts[0],'#2cebd0')}${pin(pts.at(-1),'#ff6531')}
       </svg>
       <span class="tier"><span class="name">0${i+1} &nbsp; ${name} · ${target(i)}</span>
         <small>${c.name}</small></span>
       <span class="tier" style="flex-grow:0;text-align:right"><span class="name">${c.km}</span>
        <small>${d.times[i]||(i===d.next?'Start':'Locked')}</small></span>
    </button>`
  }
  function render(view, d) {
    switch (view) {
      case 'menu':
        return `<section class="cover home">${photo}<div class="choice">
          ${mark(destinations[worldId].name+' &nbsp; / &nbsp; '+destinations[worldId].road)}${wordmark}
          ${mode('lobby','flag','Race','Career + multiplayer')}${mode('hunt','mount','Open World','Package hunt')}
        </div>
        <button class="action bottom" data-action="map">${worldMap}</button>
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
          ${toLobby}`)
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
      case 'lobby':
        return setup(destinations[worldId].name+' &nbsp; / &nbsp; Race',raceTitle(),`
          ${text(d.message)}
          <div class="balance label"><button data-action="lobby" title="Change car or world">${d.car} &nbsp; / &nbsp; Change</button><span>${d.credits} CR</span></div>
          <div class="stack">
            <div class="pair">${button('career','Career',true)}${button('levels','Bot levels')}</div>
            <div class="pair">${button('slide','Drift run')}${button('trial','Ghost race')}</div>
            <div class="pair">${button('tuning','Upgrades')}${button('practice','Practice')}</div>
          </div>
          <div class="rule"></div>
          ${d.online === false ? `<p>For multiplayer, launch <strong>Start Breakwater.cmd</strong> in the game folder.</p>` :
          `<div class="stack">
            ${button('public','Public match')}
            ${button('private','Create private room')}
            <form class="join">
              <input name="code" aria-label="Room code" placeholder="Room code" required maxlength="16" autocomplete="off" autocapitalize="characters" spellcheck="false" pattern=".*\\S.*">
              <button class="bar" type="submit">Join ${icon('next')}</button>
            </form>
          </div>`}
          ${back}`)
      case 'waiting': {
        const ready = d.players?.length >= 2
        return setup(raceTitle(),d.code ? 'Private room' : 'Public match',`
          ${routeNote(d.code?'private':'public')}
          ${d.code ? `<div class="code label">Room code <strong>${escape(d.code)}</strong></div>` : ''}
          <div class="label yellow">Drivers &nbsp; ${d.players?.length || 0} / 6</div>
          ${list(d.players,true)}
          ${!d.code ? `<p aria-live="polite">${ready?'Race starts':'Searching for drivers. Five bots will join'} in <strong id="matchTimer">${Math.ceil(d.wait/1000)}</strong>s.</p>` : !ready ? '<p>Share the room code with a friend to start.</p>' : !d.host ? '<p>Waiting for the host to start the race…</p>' : ''}
          ${d.host && (ready||d.code) ? button('start','Start race',true,!ready) : ''}
          ${back}`)
      }
      case 'race': case 'hunt': return driving(view === 'hunt',d.level,d.mode,d.course)
      case 'map':
        return `<section class="cover sheet">
          <aside>
            ${mark('Open world')}
            <div class="summary"><h1 class="display">World map</h1>
              <div class="count"><div class="num"><span class="yellow" data-bind="found"></span> / 12</div><span class="label">Packages<br>found</span></div>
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
            ${d.hunt?'':'<span>Hold Shift / RB with gas for nitro</span>'}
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
          ${back}`, true)
      case 'result':
        return setup(d.hunt ? 'Package hunt' : raceTitle(),d.title,`
          ${text(d.message)}
          ${list(d.rows)}
          ${d.solo?`<div class="stack">${button('again','Race again',true)}<div class="pair">${button('career','Career')}${button('raceMenu','Race lobby')}</div></div>`:d.level>=0?`<div class="stack">
           ${d.nextLevel!=null?stageLink(d.nextLevel,'Next level') : button('again',d.title==='Try again'?'Retry level':'Race again',true)}
           <div class="pair">${button('levels','Bot levels')}${button('tuning','Upgrades')}</div>
          </div>`:button('again',d.hunt ? 'New hunt' : 'Race again',true)}
          ${back}`)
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
