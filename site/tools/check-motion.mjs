// Local animation QA: sample decorative cycles at multiple phases, preserve private evidence.
import {spawn} from 'node:child_process';
import {mkdtemp,mkdir,writeFile,rm,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
const out=fileURLToPath(new URL('../../docs/private-review/motion-qa/',import.meta.url));
await mkdir(out,{recursive:true});
const profile=await mkdtemp(join(tmpdir(),'recap-motion-'));
const port=9365;
const base=process.env.RECAP_TEST_URL||'http://127.0.0.1:4173/';
const chrome=spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',['--headless=new','--remote-debugging-port='+port,'--remote-debugging-address=127.0.0.1','--user-data-dir='+profile,'--no-first-run','--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required','about:blank'],{windowsHide:true,stdio:'ignore'});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let ws;
const results=[];
const selected=process.argv.slice(2).map(Number).filter(n=>n>=1&&n<=16);
const selectors=['.a1-envelope-assembly','.a1-year-plate','.a1-glass-back','.a1-ribbon-view','.clock-sweep','.peak-sculpture','.word-main strong','.emoji-capsule','.a3-display-orbit','.a3-film-live','.a3-album-corners i','.a3-quiz-question-mark','.a4-month-on .a4-month-bar','.a4-quotes','.a4-thread-art','.a4-postcard'];
try{
 let list;for(let i=0;i<60;i++){try{list=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();break}catch{await wait(250)}}
 if(!list)throw Error('CDP not available');
 ws=new WebSocket(list.find(x=>x.type==='page').webSocketDebuggerUrl);
 await new Promise((ok,fail)=>{ws.addEventListener('open',ok,{once:true});ws.addEventListener('error',fail,{once:true})});
 let seq=0,pending=new Map(),errors=0;
 ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const [ok,fail]=pending.get(m.id);pending.delete(m.id);m.error?fail(Error(JSON.stringify(m.error))):ok(m.result)}if(m.method==='Runtime.exceptionThrown')errors++});
 const cdp=(method,params={})=>new Promise((ok,fail)=>{const id=++seq;pending.set(id,[ok,fail]);ws.send(JSON.stringify({id,method,params}))});
 const ev=async expression=>{const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error('Evaluate failed');return r.result.value};
 const until=async(expr,timeout=5000)=>{const end=Date.now()+timeout;do{if(await ev(expr))return true;await wait(80)}while(Date.now()<end);return false};
 const shot=async n=>{const s=await cdp('Page.captureScreenshot',{format:'png',fromSurface:true});await writeFile(join(out,n),Buffer.from(s.data,'base64'))};
 const click=async selector=>{const ok=await ev('(()=>{const e=document.querySelector('+JSON.stringify(selector)+');if(!e||e.disabled)return false;e.click();return true})()');if(!ok)throw Error('Missing enabled '+selector);await wait(150)};
 const active="document.getAnimations().filter(a=>a.animationName?.startsWith('atelier-')&&a.effect.getTiming().iterations===Infinity)";
 const state=()=>ev("(()=>{const a=document.querySelector('.scene-art'),r=a.getBoundingClientRect();const inside=s=>{const e=document.querySelector(s);if(!e)return true;const b=e.getBoundingClientRect();return b.left>=r.left-1&&b.right<=r.right+1&&b.top>=r.top-1&&b.bottom<=r.bottom+1};return {art:[a.clientWidth,a.clientHeight,a.scrollWidth,a.scrollHeight],overflow:document.documentElement.scrollWidth>innerWidth,peak:inside('.peak-ring')&&inside('.peak-plaque'),capsule:inside('.emoji-capsule'),unmuted:[...a.querySelectorAll('video')].filter(v=>!v.muted).length,broken:[...a.querySelectorAll('img')].filter(i=>i.complete&&!i.naturalWidth).length}})()");
 const sceneLoops=()=>ev("("+active+").filter(a=>!a.animationName.includes('light-')).map(a=>a.animationName)");
 await cdp('Page.enable');await cdp('Runtime.enable');
 for(const [w,h] of [[320,640],[1440,900]]){
   await cdp('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false});
   await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
   await cdp('Page.navigate',{url:base});
   if(!await until("document.readyState==='complete'&&!!document.querySelector('.scene-art')"))throw Error('page not ready');
   await ev('document.fonts.ready.then(()=>true)');
   for(const n of selected.length?selected:Array.from({length:16},(_,i)=>i+1)){
     const startErrors=errors;
     await click('.progress-item:nth-child('+n+')');
     if(!await until('!!document.querySelector('+JSON.stringify(selectors[n-1])+')'))throw Error('Scene not ready '+n);
     await wait(n===4||n===10||n===15?1850:1100);
     const loops=await sceneLoops();
     // Keep the same animation objects across the sample; enumeration order can
     // change when an animation is resumed after seeking the previous scene.
     const clocks=await ev("(async()=>{const a="+active+",t=a.map(x=>Number(x.currentTime));await new Promise(r=>setTimeout(r,350));return a.map((x,i)=>({name:x.animationName,delta:Number(x.currentTime)-t[i],state:x.playState}))})()");
     const advancing=clocks.length>=3&&clocks.every(x=>x.delta>0&&x.state==='running');
     const samples=[];
     for(const phase of [0,.25,.5,.75]){
       await ev("("+active+").forEach(a=>{a.pause();a.currentTime=Number(a.effect.getTiming().delay)+Number(a.effect.getTiming().duration)*"+phase+"})");
       await wait(70);
       samples.push(await state());
       if(phase===0||phase===.5)await shot('motion-'+String(n).padStart(2,'0')+'-'+w+'-'+phase+'.png');
     }
     await ev("("+active+").forEach(a=>a.play())");
     const ok=advancing&&loops.length>0&&samples.every(s=>!s.overflow&&s.art[2]<=s.art[0]+1&&s.art[3]<=s.art[1]+1&&s.peak&&s.capsule&&!s.unmuted&&!s.broken)&&errors===startErrors;
     const item={scene:n,w,ok,advancing,loops,clocks,samples,errors:errors-startErrors};results.push(item);
     console.log(JSON.stringify({scene:n,w,ok,advancing,loops,art:samples.map(s=>s.art),errors:item.errors}));
   }
   await click('.progress-item:nth-child(6)');await wait(1000);
   await click('[aria-label="Оглавление"]');await click('.motion-toggle');await click('[aria-label="Закрыть"]');
   await wait(250);
   const disabled=await ev("document.querySelector('.recap-app').classList.contains('motion-paused')&&("+active+").length===0");
   await click('[aria-label="Оглавление"]');await click('.motion-toggle');await click('[aria-label="Закрыть"]');
   await wait(250);const restored=await ev("!document.querySelector('.recap-app').classList.contains('motion-paused')&&("+active+").length>=3");
   await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await wait(300);
   const os=await ev("document.querySelector('.recap-app').classList.contains('motion-paused')&&("+active+").length===0");
   results.push({w,check:'motion controls',ok:disabled&&restored&&os,disabled,restored,os});
   console.log(JSON.stringify(results.at(-1)));
   if(process.argv.includes('--controls')){
     await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
     await click('.progress-item:nth-child(4)');
     const webgl=await until("!!document.querySelector('.a1-ribbon-webgl canvas')");
     await click('[aria-label="Оглавление"]');await click('.motion-toggle');await click('[aria-label="Закрыть"]');
     const fallback=await until("!document.querySelector('.a1-ribbon-view canvas')&&!!document.querySelector('.a1-ribbon-fallback')");
     await click('[aria-label="Оглавление"]');await click('.motion-toggle');await click('[aria-label="Закрыть"]');
     const restoredWebgl=await until("!!document.querySelector('.a1-ribbon-webgl canvas')");
     await click('.progress-item:nth-child(10)');
     const playing=await until("[...document.querySelectorAll('video')].some(v=>!v.paused&&v.readyState>=2)",8000);
     await click('[aria-label="Оглавление"]');await click('.motion-toggle');await click('[aria-label="Закрыть"]');
     const paused=await until("[...document.querySelectorAll('video')].every(v=>v.paused&&v.muted)");
     await click('[aria-label="Оглавление"]');await click('.motion-toggle');await click('[aria-label="Закрыть"]');
     await click('[aria-label="Включить воспроизведение"]');
     const resumed=await until("[...document.querySelectorAll('video')].some(v=>!v.paused&&v.readyState>=2)",8000);
     const controls={w,check:'WebGL and video manual reduced motion',ok:webgl&&fallback&&restoredWebgl&&playing&&paused&&resumed,webgl,fallback,restoredWebgl,playing,paused,resumed};
     results.push(controls);console.log(JSON.stringify(controls));
   }
 }
 await writeFile(join(out,process.argv.includes('--controls')?'results-production-controls.json':selected.length?'results-targeted-'+selected.join('-')+'.json':'results.json'),JSON.stringify(results,null,2));
 if(results.some(r=>!r.ok))process.exitCode=1;
}finally{ws?.close();chrome.kill();await wait(500);try{await rm(profile,{recursive:true,force:true,maxRetries:2})}catch{}}
