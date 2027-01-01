export const style = `
@font-face{font-family:"BW Display";src:local("Impact");font-weight:800}
#breakwater{
 --sun:#ff6426;--ink:#171819;--paper:#f6f4eb;--muted:#cccac5;--tile:#262829;--line:#ffffff32;
 --gutter:max(14px,2.8vw,env(safe-area-inset-left),env(safe-area-inset-right));--top:max(14px,2.65vw,env(safe-area-inset-top));
 --display:"BW Display",Impact,Haettenschweiler,"Arial Narrow",sans-serif-condensed,sans-serif;
 --mono:Consolas,"SFMono-Regular","Liberation Mono",monospace;
 position:fixed;inset:0;z-index:10;color:var(--paper);font:500 clamp(14px,1.12vw,21px)/1.4 "Segoe UI",system-ui,sans-serif;
 color-scheme:dark;pointer-events:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;
 & *,& *::before,& *::after{box-sizing:border-box}
 & h1,& h2,& p,& ol{margin:0}
 & svg{display:block}
 & button,& input{pointer-events:auto;background:none;color:inherit;border:0;text-align:left;font:inherit;margin:0;padding:0}
 & button{cursor:pointer;touch-action:manipulation;transition:color .14s,transform .14s,background-color .14s}
 & button:disabled{opacity:.68;cursor:default}
 & :is(button,select,input):focus-visible{outline:3px solid var(--sun);outline-offset:2px}
 & button:not(:disabled):active{filter:brightness(.82)}
 & .label,& .action{font:750 clamp(11px,.91vw,19px)/1.3 "Segoe UI",system-ui,sans-serif;letter-spacing:.11em;text-transform:uppercase}
 & .display,& .num{font:800 clamp(23px,2.25vw,55px)/1 var(--display);letter-spacing:.01em;text-transform:uppercase;display:block}
 & .accent{color:var(--sun)}
 & .icon{width:1.65em;height:1.65em;flex:none;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
 & .speedmark{width:4.4vw;height:1.7vw;min-width:43px;min-height:17px;color:var(--sun)}
 & .eyebrow{display:flex;gap:max(1vw,10px);align-items:center}
 & .action{display:inline-flex;align-items:center;justify-content:center;gap:max(.68vw,7px);min-height:42px}
 & .action:hover,& .action:focus-visible{color:var(--sun)}
 & kbd{display:inline-grid;place-content:center;font:700 max(11px,.9vw)/1 var(--mono);letter-spacing:0;border:1px solid #ffffff88;padding:0 .4em;height:1.75em;min-width:1.75em;border-radius:3px}
 & .cover{position:absolute;inset:0;isolation:isolate;pointer-events:auto;background:var(--ink);overflow:auto;overscroll-behavior:contain}
 & .tools{display:flex;gap:4px;position:absolute;top:var(--top);right:var(--gutter)}
 & .tools .action,& .conditions{background:#191a1bf2;padding:max(.65vw,6px) max(1vw,12px)}
 & .conditions{display:flex;align-items:center;font-variant-numeric:tabular-nums;letter-spacing:.08em}
 & .tools .action:hover{background:var(--paper);color:var(--ink)}
 & .tools .sound{min-width:44px}
 & .sound .icon{width:1.55em;height:1.55em}
 & .photo{position:absolute;z-index:-2;inset:0;width:100%;height:100%;object-fit:cover;object-position:89% 54%;pointer-events:none}
 & .vista{position:absolute;inset:0;z-index:-2}
 & .home{display:flex;flex-direction:column;justify-content:space-between;padding:var(--top) 0 max(3vw,env(safe-area-inset-bottom));padding-left:max(4.5vw,env(safe-area-inset-left));overflow:hidden}
 & .home:before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,#101010e8 0%,#101010c9 16%,#10101090 29%,transparent 50%),linear-gradient(0deg,#161616c4,transparent 21%)}
 & .home .eyebrow{gap:1.3vw;color:var(--paper);letter-spacing:.18em}
 & .home .speedmark{width:5.7vw;height:2.2vw}
 & .home .eyebrow:after{content:"";width:6vw;height:1px;background:var(--line)}
 & .choice{width:min(31vw,57vh);display:grid;gap:min(3.4vw,6vh);animation:arrive .36s ease-out}
 & .word{width:100%;display:grid;gap:.38vw;margin-left:-.36vw;transform:skewX(-2deg)}
 & .word svg{width:100%}
 & .word svg+svg{margin-left:-4.4%;color:var(--sun)}
 & .choices{display:grid;gap:4px;width:95%}
 & .mode{display:flex;align-items:center;position:relative;gap:1.3vw;width:100%;padding:min(1.13vw,2vh) 1.5vw;min-height:54px;border-left:3px solid var(--paper);background:#17181aeb}
 & .mode>.icon:first-child{width:2.55vw;height:2.55vw}
 & .mode>.icon:last-child{margin-left:auto;width:1.8vw;height:1.8vw;transition:transform .2s}
 & .mode .display{font-size:min(2.4vw,4.5vh)}
 & .mode small{display:block;font-weight:600;font-size:clamp(12px,1.06vw,21px);margin-top:.16em}
 & .mode:first-child{color:var(--ink);background:var(--sun);border-color:var(--sun)}
 & .choices:has(.mode:last-child:is(:hover,:focus-visible)) .mode:first-child{background:#17181aeb;color:var(--paper);border-color:var(--paper)}
 & .choices .mode:is(:hover,:focus-visible){background:var(--sun);color:var(--ink);border-color:var(--sun);transform:translateX(.5vw);outline-color:var(--paper)}
 & .mode:is(:hover,:focus-visible) .icon:last-child{transform:translateX(.38vw)}
 & .controls{display:flex;gap:.4em;align-items:center;color:var(--muted)}
 & .controls span{margin:0 1.25em 0 .4em}
 & .courseStamp{position:absolute;bottom:2.65vw;right:var(--gutter);display:flex;align-items:center;gap:1.3vw;text-align:right;text-shadow:0 2px 5px #131415}
 & .courseStamp .outline{width:auto;height:5vw}
 & .courseStamp .display{margin-bottom:.2em;font-size:2.1vw}
 & .courseStamp .label{font-family:var(--mono)}
 @media(min-aspect-ratio:2/1){
  & .photo{object-position:center 66%}
  & .choice{width:61vh;gap:5vh}
  & .home{padding-block:5vh}
  & .word{width:85%}
  & .courseStamp{bottom:1.8vw}
 }
 @media(max-aspect-ratio:3/2) and (orientation:landscape){
  & .choice{width:34vw}
  & .home:before{background:linear-gradient(90deg,#101010ec 5%,#101010a3 31%,transparent 59%),linear-gradient(0deg,#101010dd,transparent 21%)}
  & .photo{object-position:68% 55%}
 }
 @media(max-height:520px) and (orientation:landscape){
  & .home{padding-block:max(12px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-bottom))}
  & .choice{width:max(29vw,225px);gap:4vh}
  & .word{width:min(100%,52vh)}
  & .mode{padding:1.35vh 1.6vw;gap:1.4vw;min-height:47px}
  & .mode .display{font-size:clamp(18px,2.6vw,25px)}
  & .mode small{font-size:11px;line-height:1.1}
  & .mode>.icon:first-child{width:23px;height:23px}
  & .home .controls{font-size:9px}
  & .courseStamp .display{font-size:20px}
  & .courseStamp .label{font-size:10px}
 }
 @media(max-aspect-ratio:1/1){
  & .home{background:var(--ink);padding:0;display:grid;grid-template-rows:1fr auto auto;grid-template-columns:100%}
  & .home:before{display:none}
  & .home .vista{position:relative;grid-row:1;max-height:104vw;overflow:hidden;min-height:0}
  & .vista:after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,var(--ink),transparent 23%)}
  & .home .photo{object-position:91% center}
  & .choice{grid-row:2;width:auto;gap:clamp(15px,3.6vh,42px);padding:1.4vh 6vw 0}
  & .word{display:flex;gap:1vw;align-items:center;margin:0}
  & .word svg{width:49.4%}
  @media(max-aspect-ratio:1/2){
   & .choice{gap:4.5vh}
   & .word{transform:scaleY(1.28) skewX(-2deg);transform-origin:bottom}
   & .mode{padding-block:1.95vh}
  }
  & .word svg+svg{margin:0}
  & .choices{width:100%}
  & .mode{padding:1.5vh 4.5vw;gap:4vw;min-height:58px;background:#292a2c}
  & .mode .display{font-size:clamp(21px,3.4vh,40px)}
  & .mode small{font-size:clamp(13px,1.6vh,18px)}
  & .mode>.icon:first-child{width:7vw;height:7vw}
  & .mode>.icon:last-child{width:6vw;height:6vw}
  & .home .eyebrow{position:absolute;top:var(--top);left:var(--gutter);background:var(--ink);padding:10px 12px;font-size:0;height:42px;gap:0}
  & .home .eyebrow:after{display:none}
  & .home .speedmark{width:52px;height:20px}
  & .courseStamp{grid-row:3;position:static;text-align:left;flex-direction:row-reverse;justify-content:flex-end;gap:4vw;margin:3.2vh 6vw max(3.5vh,env(safe-area-inset-bottom));border-top:1px solid var(--line);padding-top:2vh}
  & .courseStamp .outline{height:6vh}
  & .courseStamp .display{font-size:clamp(19px,3vh,34px)}
  & .home .controls{display:none}
 }
 @media (hover:none),(pointer:coarse){
  & .controls{visibility:hidden;height:0}
  & kbd,& .help .keyboard{display:none}
 }
 & .bar{display:flex;align-items:center;justify-content:space-between;gap:.75em;background:var(--tile);border-bottom:1px solid #ffffff29;padding:.87em 1.1em;min-height:44px;font-weight:650}
 & .bar.primary{background:var(--sun);color:var(--ink);border-color:transparent}
 & .bar:not(:disabled):is(:hover,:focus-visible){background:var(--paper);color:var(--ink)}
 & .bar>.icon:last-child{width:1.16em;height:1.16em}
 & .stack{display:grid;gap:3px}
 & .pair{display:grid;grid-template-columns:1fr 1fr;gap:3px}
 & .pair .bar{padding-inline:1em;font-size:.95em}
 & .back{justify-self:start}
 & .setup{display:grid;grid-template-columns:41% 1fr;background:var(--ink)}
 & .program{display:flex;flex-direction:column;justify-content:space-between;align-items:flex-start;position:sticky;top:0;height:100dvh;isolation:isolate;overflow:hidden;color:var(--ink);padding:4.2vw;background:var(--paper)}
 & .program .speedmark{color:var(--ink)}
 & .program:before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(#1718190f 1px, transparent 1px),linear-gradient(90deg,#1718190f 1px,transparent 1px);background-size:3vw 3vw;mask-image:linear-gradient(0deg,black 42%,transparent 90%)}
 & .program .plot{width:100%;display:flex;flex:1;align-items:center;justify-content:center;min-height:0;padding-block:3vh;--line:#c6c6bf}
 & .plot .outline{height:100%;width:100%;overflow:visible}
 & .program .eventName{font-size:clamp(40px,min(7vw,13vh),165px);line-height:.98;letter-spacing:-.022em;margin-top:3.5vh;overflow-wrap:anywhere}
 & .program .caption{display:flex;align-items:center;justify-content:space-between;gap:1em;width:100%;padding-top:1.2em;border-top:2px solid;font-family:var(--mono)}
 & .program .caption:after{content:"";flex:none;width:3.5em;height:1.4em;background:repeating-conic-gradient(currentColor 0 25%,transparent 0 50%) 0 0/1.4em 1.4em}
 & .program header{width:100%}
 & .panel{display:grid;grid-column:2;width:100%;align-self:center;padding:5vh max(5vw,28px);gap:clamp(10px,1.8vh,28px);animation:arrive .26s ease-out}
 & .panel p,& .sheet p{color:var(--muted);line-height:1.5}
 & .panel .message{color:#ff915d;white-space:pre-line;overflow-wrap:anywhere}
 & .panel .balance,& .route-note{display:flex;align-items:center;justify-content:space-between;gap:1em;padding-block:.3em}
 & .panel .balance> :last-child,& .route-note> :last-child{color:#ff834d;font:700 1.14em var(--mono)}
 & .route-note{font-size:1.12em;font-weight:700}
 & .rankline{display:block;height:7px;background:var(--line);margin:.65em 0}
 & .rankline i{height:100%;display:block;background:var(--sun);max-width:100%}
 & .careerRow{display:grid;gap:.2em}
 & .careerRow small{font-weight:500}
 & .panel .record{display:flex;align-items:center;justify-content:space-between;padding:1em 0 1em 1.2em;border-bottom:1px solid var(--line);border-left:5px solid var(--accent)}
 & .record strong{font:700 1.2em var(--mono)}
 & .panel .tier{display:grid;gap:.35em;flex-grow:1}
 & .tier small{font-weight:500;font-size:.91em}
 & .tier .pips{display:flex;gap:4px}
 & .tier i{height:5px;width:2em;background:#8888;transform:skewX(-14deg)}
 & .tier i.fitted{background:var(--sun)}
 & .panel .buy{color:#ff9262;font:bold 1.12em var(--mono);white-space:nowrap}
 & .panel .bar:is(:hover,:focus-visible):not(:disabled) .buy{color:inherit}
 & .panel .stage{padding:.52em 1em;gap:1em}
 & .stage .outline{width:3.4em;height:3.4em;flex:none}
 & .stage .tier{gap:.04em}
 & .stage .tier.time{font-family:var(--mono);flex-grow:0;text-align:right;white-space:nowrap}
 & .stage:not(:disabled):is(.primary,:hover,:focus-visible){--line:#0004}
 & .stage:disabled{--line:#fff3}
 & .panel .stage:disabled,& .panel .part:disabled{opacity:.78}
 & .lobby .program,& .result .program,& .loading .program{background:var(--sun)}

 & .result .plot{--line:#0003}
 & .lobby .program .outline{filter:drop-shadow(6px 7px 0 #ffffff66);transform:rotate(19deg)}
 & .lobby .balance button:hover{text-decoration:underline}
 & .entries .bar{padding:.72em 1em;gap:1.2em;min-height:48px}
 & .entries .display{font-size:clamp(22px,1.95vw,44px)}
 & .entries .icon:first-child{width:1.65em;height:1.65em}
 & .entries small{margin-left:auto;font:600 .95em var(--mono)}
 & .panel .section{display:flex;align-items:center;gap:.85em;margin-top:.5em}
 & .panel .section:after{content:"";flex:1;height:1px;background:var(--line)}
 & .join{display:grid;grid-template-columns:1fr auto;gap:4px;margin-top:4px}
 & .join input{border:1px solid #fff6;background:var(--ink);min-width:0;user-select:text;-webkit-user-select:text;font-weight:700;padding:.7em 1em;letter-spacing:.12em;text-transform:uppercase}
 & .join input::placeholder{color:#c4c2bc;letter-spacing:.04em;text-transform:none;font-weight:500}
 & .results{list-style:none;display:grid;gap:1px;padding:0;counter-reset:driver}
 & .results li{display:flex;align-items:center;gap:1em;padding:.65em 1em;border-bottom:1px solid var(--line);white-space:pre-wrap;font:600 1.1em var(--mono);overflow-wrap:anywhere}
 & .roster li:before{counter-increment:driver;content:counter(driver,decimal-leading-zero);font-weight:bold;color:var(--sun);font-size:.9em}
 & .standings li{display:grid;grid-template-columns:2em 1fr auto}
 & .standings li:not(.player)>span:first-child{color:#ff8e56}
 & .standings .player{background:var(--paper);color:var(--ink)}
 & .code{display:flex;gap:1em;align-items:center;color:var(--muted)}
 & .code strong{font:bold 2em var(--mono);letter-spacing:.12em;color:#ff8757;user-select:all}
 & .meter{height:6px;overflow:hidden;background:var(--line)}
 & .meter:before{content:"";display:block;height:100%;width:33%;background:var(--sun);animation:bwscan 1s ease-in-out infinite alternate}
 & .pause{background:#101113b8}
 & .pause .panel{background:#171819f2;min-height:100%;align-content:center}
 & .pause .program{background:none;color:var(--paper);text-shadow:1px 2px 3px #0007}
 & .pause .program:before{display:none}
 & .pause .plot{--line:#ffffff50;color:var(--paper);padding-block:6vh}
 & .pause .speedmark{color:var(--sun)}
 & .help{display:flex;flex-wrap:wrap;gap:.65em 1.2em;font-size:.9em;color:var(--muted)}
 & .help span{display:flex;align-items:center;gap:.5em}
 & .help kbd{color:white}
 & .forecast{display:grid;grid-template-columns:1fr 1fr;gap:3px}
 & .forecast button{display:flex;justify-content:space-between;align-items:center;padding:0 12px;min-height:44px;background:var(--tile);font-weight:650;font-size:.94em}
 & .forecast button:hover{background:#454646}
 & .forecast kbd{color:#ff905a}
 @media(orientation:landscape) and (max-width:1050px){
  & .setup{grid-template-columns:35% 1fr}
  & .program{padding:3vw}
  & .program .eyebrow{flex-wrap:wrap;font-size:10px;letter-spacing:.04em}
  & .program .caption{letter-spacing:.02em;font-size:10px}
  & .panel{padding:3vh 3.5vw;gap:9px}
  & .panel .bar{padding:.56em .8em}
  & .panel .stage{gap:.58em}
  & .stage .outline{height:2.9em;width:2.9em}
  & .stage .tier small{font-size:.82em}
 }
 @media(orientation:landscape) and (max-height:560px){
  & .panel{font-size:13px;gap:7px;padding-block:12px}
  & .panel .bar{padding:.44em .72em;min-height:39px}
  & .lobby .panel{gap:4px;padding-block:7px}
  & .lobby .panel .section{margin-top:3px}
  & .lobby .bar{min-height:36px}
  & .lobby .back{min-height:33px}
  & .entries .display{font-size:19px}
  & .help{gap:5px 16px}
  & .forecast button{padding:0 8px}
 }
 @media(max-aspect-ratio:1/1){
  & .setup{display:flex;flex-direction:column}
  & .program{position:relative;flex:none;height:auto;min-height:16vh;padding:max(4vh,env(safe-area-inset-top)) 5vw 3vh;flex-direction:row}
  & .program header{width:77%;margin:auto 0}
  & .program .eyebrow{font-size:clamp(10px,2.5vw,16px);letter-spacing:.045em}
  & .program .eventName{font-size:clamp(37px,10vw,90px);margin-top:.32em}
  & .program .plot{position:absolute;right:4vw;top:12%;height:76%;width:17%;padding:0}
  & .program .caption{display:none}
  & .panel{padding:3vh 5vw max(3vh,env(safe-area-inset-bottom));gap:1.65vh}
  & .pause .panel{min-height:0;flex:auto;align-content:start}
  & .pause header{width:100%}
  & .panel .bar{padding:.8em}
  & .panel .stage{padding:.55em .7em;gap:.65em}
  & .stage .outline{width:3em;height:3em}
  & .stage .tier small{font-size:.84em}
 }
 @media(max-width:415px){
  & .panel{font-size:13px}
  & .panel .stage{padding:.5em;gap:.5em}
  & .stage .outline{width:2.7em;height:2.7em}
  & .panel .pair .bar{gap:.2em;padding:.6em}
  & .panel .entries .bar{gap:.95em}
  & .panel .forecast button{padding:0 .6em}
 }

 & .garage{
  position:absolute;inset:0;display:grid;grid-template-rows:auto 1fr auto;align-items:center;
  padding:max(2.5dvh,env(safe-area-inset-top)) 5.25vw max(5dvh,env(safe-area-inset-bottom));
  background:linear-gradient(90deg,#171819f7,#171819da 24%,#171819ab 32%,transparent 50%),linear-gradient(0deg,#171819d9,transparent 24%),linear-gradient(#1718197a,transparent 18%);
 }
 & .garage header{display:flex;align-items:center;gap:2vw}
 & .region{margin-left:auto;display:flex;align-items:center;gap:12px;padding:0 12px;background:#171819ef;box-shadow:inset 0 0 0 1px #b4dbe564;color:var(--sun);pointer-events:auto}
 & .region select{pointer-events:auto;cursor:pointer;font:inherit;text-transform:uppercase;letter-spacing:.08em;color:white;background:var(--ink);border:none;min-height:41px}
 @media(max-width:650px){
  & .region{font-size:10px;padding:0 6px;gap:4px}
  & .region span{display:none}
  & .garage header{gap:6px}
  & .garage header .action{font-size:10px;letter-spacing:.045em}
  & .garage header .paint{font-size:0;width:34px}
  & .garage header .paint:before{width:17px;height:17px}
 }
 & .garage .paint{padding:0 1em;box-shadow:inset 0 0 0 1px #b4dbe564;background:#171819db}
 & .garage .paint:before{content:"";width:1em;height:1em;background:#00a198;transform:skew(-10deg)}
 & .garage .paint[aria-pressed=true]{box-shadow:inset 0 0 0 2px #58eee0}
 & .car-info{width:31vw;display:grid;gap:clamp(10px,3.3dvh,2.2vw)}
 & .car-info h1{font-size:min(6.2vw,11dvh);margin:.12em 0 .16em;white-space:nowrap}
 & .car-info p{max-width:32em;color:var(--muted);margin-top:.55em}
 & .car-info .bar{font-size:max(14px,1.22vw);width:85%}
 & .specs{display:flex;align-items:center;gap:1.35vw}
 & .specs div+div{border-left:1px solid #ffffff42;padding-left:1.35vw}
 & .specs .label{font-size:max(9px,.8vw);letter-spacing:.09em}
 & .specs .num{margin-top:.2em;font-size:max(19px,2.4vw)}
 & .specs small{color:var(--muted);font-size:.55em}
 & .rotate{position:absolute;bottom:18%;left:66%;transform:translateX(-50%);display:flex;align-items:center;gap:.65em;text-shadow:0 1px 5px var(--ink)}
 & .lineup{display:flex;gap:max(3px,.4vw);height:clamp(46px,9dvh,6.25vw)}
 & .lineup button{display:flex;align-items:center;justify-content:center;gap:1vw;background:#171819e6;border-block:1px solid #c9e4ff40}
 & .lineup .arrow{width:max(40px,4.5vw)}
 & .lineup .model{flex:1;position:relative;white-space:nowrap}
 & .model:before{content:"";width:.4vw;height:1.9vw;background:var(--finish);box-shadow:inset 0 0 0 1px #fff3}
 & .model .display{font-size:1.8vw}
 & .lineup button:is(:hover,:focus-visible){background:#484848}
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
   background:linear-gradient(#171819b3,transparent 16%,transparent 35%,#171819df 47%,var(--ink) 62%);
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
 & .stats .metric{min-width:3.05em}
 & .event-info{padding:.55em 1em;color:#ff9360;background:#171819e6;width:100%}
 & .event-info.ghost{color:#7eeeff}
 & .nitro{margin-top:6px;display:grid;grid-template-columns:1fr auto;gap:5px 14px;width:100%;padding:.55em 1.1em .8em;background:#171819e6;color:#88e6ff;touch-action:none}
 & .nitro .charge{display:block;grid-column:1/-1;background:#254254;transform:skewX(-18deg);mask:repeating-linear-gradient(90deg,#000 0 calc(5% - 2px),transparent 0 5%)}
 & .charge i{display:block;height:clamp(6px,.55vw,11px);background:#63e6ff;transform-origin:left}
 & .nitro.active{box-shadow:0 0 16px #01ccff77;background:#004b71;color:white}
 & .nitro.active i{background:white}
 & .nitro .tap{display:none}
 @media (hover:none),(pointer:coarse){
  & .nitro .tap{display:inline}
  & .nitro .key{display:none}
  & .nitro{min-height:43px}
  & .nitro.label{font-size:10px}
 }
 & .raceview{position:absolute;inset:0;background:linear-gradient(0deg,#17181991,transparent 27%),linear-gradient(180deg,#17181933,transparent 21%)}
 & .hud{position:absolute;top:var(--top);left:var(--gutter);display:flex;flex-direction:column;align-items:flex-start;filter:drop-shadow(0 .25vw .55vw #05121e23)}
 & .tag{display:flex;align-items:center;gap:.7vw;padding:.65vw 2.25vw .65vw 1.25vw;background:var(--sun);color:var(--ink);clip-path:polygon(0 0,100% 0,calc(100% - .62vw) 100%,0 100%)}
 & .stats{display:flex;gap:1.5vw;align-items:center;padding:.95vw 1.35vw;background:#171819eb}
 & .stats div+div{padding-left:1.45vw;border-left:1px solid #ffffff40}
 & .stats .num{margin-top:.45vw}
 & .stats .label{color:var(--muted);font-size:max(10px,.81vw)}
 & .stats small{font-size:.68em;color:var(--muted)}
 & .clock{min-width:4.4em;font-variant-numeric:tabular-nums}
 & .progress{height:max(3px,.28vw);background:#171819d6;width:100%}
 & .progress i{height:100%;display:block;background:var(--sun);width:0}
 & .clue{display:block;width:max(265px,26vw);background:#171819ed;padding:1.1vw 1.4vw 1.25vw;border-left:max(3px,.24vw) solid var(--sun)}
 & .hint{display:block;font-size:clamp(15px,1.32vw,26px);line-height:1.42;font-weight:550}
 & .clue .label{display:flex;align-items:center;margin-bottom:.4em}
 & .next{display:flex;align-items:center;gap:.5em;margin-left:auto;color:white;font-size:.82em}
 & .next .icon{width:1.1em;height:1.1em}
 & .clue:hover .next{color:var(--sun)}
 & .mini{position:absolute;bottom:3.4vw;left:var(--gutter);display:grid;justify-items:center;gap:.8vw}
 & .mini .action{background:#171819bc;padding:4px 12px;min-height:32px}
 & .radar{width:max(112px,13.3vw);height:auto;border-radius:50%;background:#0b2434ed;box-shadow:0 0 0 max(1.5px,.15vw) #dbe8f8c2,0 0 0 max(4px,.46vw) #0c1c29b0,0 .5vw 1.4vw #03152080}
 & .dial{position:absolute;right:2.4vw;bottom:3.7vw;width:max(134px,14vw);filter:drop-shadow(0 .24vw .38vw #03090e66)}
 & .dial text{fill:white}

 & .dial .gear{fill:var(--ink);font-size:34px}
 & .slow{position:absolute;right:var(--gutter);bottom:5.45vw;text-shadow:0 2px .4vw #17181994;display:flex;align-items:baseline;gap:.75vw}
 & .slow .num{font-size:max(42px,4.4vw)}
 & .slow:after{content:"";width:max(.38vw,4px);align-self:stretch;transform:skew(-12deg);background:var(--sun)}
 & .center{position:absolute;text-align:center;width:100%;top:34%;transform:translateY(-50%) skew(-9deg);font-size:clamp(36px,6vw,110px);text-shadow:0 .04em .25em #0009;pointer-events:none}
 & .center.short{font-size:clamp(61px,9vw,180px)}
 & .toast{position:absolute;left:50%;bottom:6%;transform:translateX(-50%);background:#171819ed;color:white;padding:.8em 1.4em;border-left:.26em solid var(--sun);font-weight:650;font-size:clamp(13px,1.1vw,21px);text-align:center;white-space:pre-line;max-width:52%;z-index:5}
 & .toast:empty{display:none}
 & .touch{display:none}

 & .leg{display:flex;align-items:center;justify-content:space-between;width:100%;background:#171819e6;padding:.48em 1em;gap:1em;font-size:clamp(11px,1vw,20px);font-weight:650}
 & .leg b{font-variant-numeric:tabular-nums;color:var(--sun)}
 & .sheet{display:grid;grid-template-columns:clamp(300px,32vw,45%) 1fr;background:#222425}
 & .sheet aside{padding:max(24px,3vw) var(--gutter);background:var(--ink);display:flex;flex-direction:column;gap:clamp(14px,2.5vh,40px);box-shadow:.4vw 0 1.8vw #03101b59;z-index:1}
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
  & .mini,& .dial{bottom:4vh;width:29vh}
  & .radar{width:25vh}
 }
 @media (max-width:950px) and (orientation:landscape) {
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
 }
 @media (max-aspect-ratio:1/1){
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
 }
 @media (hover:none),(pointer:coarse){
  & .touch{display:flex;position:absolute;bottom:max(14px,env(safe-area-inset-bottom));align-items:flex-end;gap:6px}
  & .touch.steer{left:var(--gutter)}
  & .touch.drive{right:var(--gutter)}
  & .touch button{touch-action:none;min-width:clamp(47px,9vw,80px);height:clamp(55px,10vw,86px);padding:0 .3em;display:grid;place-content:center;color:white;background:#171819bc;border:1px solid #c5d0d982;letter-spacing:.04em}
  & .touch button[data-key=KeyW]{background:#ff6426ed;color:var(--ink);height:clamp(68px,12vw,100px)}
  & .touch button[data-key=Space]{height:44px}
  & .touch button.down{background:#fff;color:var(--ink)}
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
 & .serial{position:absolute;top:var(--top);left:calc(50% - 2.5em);padding:.55em 1em;color:white;background:var(--ink);font-family:var(--mono)}
 & .model small{font-family:var(--mono);font-weight:700;opacity:.75}
 & .garage .bodyType{color:#ff9562}
 & .garage .back{padding:0 1em;background:var(--ink)}
 & .garage .rotate{bottom:17.2%;padding:.55em 1em;background:#171819d9}
 & .garage .specs{padding-block:1em;border-block:1px solid var(--line)}
 & .garage-buttons .primary{font-size:clamp(13px,1.12vw,21px)}
 & .garage .lineup button{border:0}
 & .garage .lineup button[aria-pressed=true]{background:var(--paper);color:var(--ink)}
 & .garage .region{color:#ff8954}
 & .region select{padding-inline:.4em}
 & .dial text{font-family:var(--display);font-weight:800}
 & .dial .unit{font:bold 14px var(--mono)}
 & .raceview .tag{min-height:27px}
 & .raceview .leg{font-weight:600}
 & .raceview .leg b{font-family:var(--mono);color:#ff8654}
 & .raceview .progress{height:4px}
 & .raceview .nitro{background:#161819ed}
 & .raceview .nitro.active{background:#064769}
 & .raceview .stats{width:100%;justify-content:space-between}
 & .raceview .clock{min-width:4.18em}
 & .raceview .clue .accent,& .sheet .accent,& .sheet .return{color:#ff8954}
 & .home .tools{flex-direction:row}
 & .home .tools .action{width:auto}
 @media(max-width:950px),(max-aspect-ratio:1/1){
  & .serial,& .model small,& .raceview .conditions{display:none}
  & .garage .specs{padding-block:.65em}
  & .garage-buttons .bar{font-size:12px}
 }
 @media(orientation:landscape) and (max-height:530px){
  & .shop .car-info .eyebrow{display:none}
  & .shop .car-info h1{font-size:6vh}
  & .shop .car-info{width:36vw}
  & .shop .swatches{gap:5px;margin-top:4px}
  & .shop .swatches button{height:clamp(19px,7.5vh,34px)}
  & .shop .swatches small{padding:2px}
  & .shop .swatches-title{font-size:10px}
  & .garage .specs{padding-block:.4em}
  & .garage .garage-buttons .bar{font-size:11px}
  & .garage-buttons .bar .icon{display:none}
  & .garage .car-info{gap:1.5vh}
 }
 @media(max-aspect-ratio:1/1){
  & .garage .specs{justify-content:space-between}
  & .garage-buttons .bar{font-size:14px}
  & .shop{grid-template-rows:1fr auto;gap:1vh;overflow-y:auto}
  & .shop .car-info{width:100%;padding-bottom:.6vh;gap:1.8vh}
  & .shop .car-info h1{font-size:min(9vw,4.6vh)}
  & .shop .swatches{margin-top:6px}
  & .shop .swatches button{height:clamp(27px,4.5vh,47px)}
  & .shop .swatches small{font-size:clamp(9px,2.6vw,14px);padding:2px}
  & .shop .car-info .eyebrow{margin-bottom:.5em}
  @media(max-height:720px){
   & .shop .car-info .eyebrow{display:none}
   & .shop .car-info{gap:1.1vh}
   & .shop .swatches button{height:4.2vh}
  }
  & .garage .car-info{gap:1.85vh}
  @media(max-width:355px){
   & .garage-buttons .bar{padding-inline:.6em;font-size:12px}
   & .garage-buttons .bar .icon{display:none}
   & .garage .region select{max-width:103px}
   & .garage .specs{gap:3vw}
   & .specs div+div{padding-left:3vw}
  }
 }
 & main:has(.garage)+.toast{bottom:auto;top:max(13vh,55px)}
 & .help .boost-touch{display:none}
 @media(hover:none),(pointer:coarse){
  & .help .boost-touch{display:flex}
  & .bar.primary:hover{background:var(--sun)}
 }
 @media(prefers-reduced-motion:reduce){
  & *,& *:before,& *:after{animation:none!important;transition:none!important}
 }
}
@keyframes arrive{from{opacity:0;transform:translateX(-12px)}to{opacity:1;transform:none}}
@keyframes bwscan{from{transform:translateX(0)}to{transform:translateX(205%)}}
`
