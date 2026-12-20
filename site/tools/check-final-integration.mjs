// Local production integration test; never logs message text or media.
import {spawn} from 'node:child_process';
import {mkdtemp,rm,readFile,mkdir,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const data=JSON.parse(await readFile(new URL('../src/data/recap.generated.json',import.meta.url),'utf8'));
const out=new URL('../../docs/private-review/atelier-qa/',import.meta.url);
await mkdir(out,{recursive:true});
const profile=await mkdtemp(join(tmpdir(),'recap-final-'));
const port=9365;
const base=process.env.RECAP_TEST_URL||'http://127.0.0.1:4189/';
const targeted=process.argv.includes('--targeted');
const actFour=process.argv.includes('--act-four');
const closure=process.argv.includes('--closure');
const compareOnly=process.argv.includes('--compare-only');
const chrome=spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',['--headless=new','--remote-debugging-port='+port,'--remote-debugging-address=127.0.0.1','--user-data-dir='+profile,'--no-first-run','--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required','about:blank'],{windowsHide:true,stdio:'ignore'});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let ws;
const results=[];
function check(name,ok,details={}){results.push({name,ok:!!ok,...details});console.log(JSON.stringify(results.at(-1)));}
try{
 let list;for(let i=0;i<60;i++){try{list=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();break}catch{await wait(250)}}
 if(!list)throw Error('CDP not available');
 ws=new WebSocket(list.find(x=>x.type==='page').webSocketDebuggerUrl);
 await new Promise((ok,fail)=>{ws.addEventListener('open',ok,{once:true});ws.addEventListener('error',fail,{once:true});});
 let seq=0,pending=new Map(),errors=0;
 ws.addEventListener('message',ev=>{const m=JSON.parse(ev.data);if(m.id&&pending.has(m.id)){const [ok,fail]=pending.get(m.id);pending.delete(m.id);m.error?fail(Error(JSON.stringify(m.error))):ok(m.result)}if(m.method==='Runtime.exceptionThrown')errors++;});
 const cdp=(method,params={})=>new Promise((ok,fail)=>{const id=++seq;pending.set(id,[ok,fail]);ws.send(JSON.stringify({id,method,params}));});
 const ev=async expression=>{const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error('Evaluate failed');return r.result.value;};
 const click=async selector=>{const q=await ev('(()=>{const el=document.querySelector('+JSON.stringify(selector)+');if(!el||el.disabled)return false;el.click();return true})()');if(!q)throw Error('Missing enabled control: '+selector);await wait(120)};
 const ready=async()=>{for(let i=0;i<60;i++){try{if(await ev("document.readyState==='complete'&&!!document.querySelector('.scene-art')"))break}catch{}await wait(100)}await ev('document.fonts.ready.then(()=>true)');await wait(700)};
 const open=async n=>{await cdp('Page.navigate',{url:base+'?scene='+n});await wait(150);await ready()};
 const key=async k=>{await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:k,code:k});await cdp('Input.dispatchKeyEvent',{type:'keyUp',key:k,code:k});await wait(120)};
 const shot=async n=>{const r=await cdp('Page.captureScreenshot',{format:'png',fromSurface:true});await writeFile(new URL(n,out),Buffer.from(r.data,'base64'))};
 const until=async (expr,timeout=5000)=>{const end=Date.now()+timeout;do{if(await ev(expr))return true;await wait(100)}while(Date.now()<end);return false};
 const peakGeometry=()=>ev("(()=>{const a=document.querySelector('.scene-art').getBoundingClientRect();const r=s=>{const x=document.querySelector(s).getBoundingClientRect();return {left:Math.round(x.left-a.left),right:Math.round(a.right-x.right),top:Math.round(x.top-a.top),bottom:Math.round(a.bottom-x.bottom)}};return {plaque:r('.peak-plaque'),ring:r('.peak-ring'),scroll:document.querySelector('.scene-art').scrollWidth,client:document.querySelector('.scene-art').clientWidth}})()");
 const owner=data.participants.find(p=>p.id===data.ownerParticipantId)||data.participants[0];
 await cdp('Page.enable');await cdp('Runtime.enable');
 const downloadDir=join(profile,'downloads');
 await mkdir(downloadDir,{recursive:true});
 await cdp('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:downloadDir});
 for(const [w,h] of [[320,640],[1440,900]]){
   if(compareOnly&&w!==1440)continue;
   await cdp('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false});
   await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
   if(closure){
     const isMobile=w===320;
     await cdp('Emulation.setTouchEmulationEnabled',{enabled:isMobile,maxTouchPoints:1});
     const hit=async selector=>{
       const b=await ev('(()=>{const e=document.querySelector('+JSON.stringify(selector)+');if(!e||e.disabled)return null;const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()');
       if(!b)throw Error('Missing enabled control '+selector);
       const {x,y}=b;
       if(isMobile){await cdp('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await wait(60);await cdp('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
       else{await cdp('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await cdp('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await cdp('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});}
       await wait(180);
     };
     const swipe=async (selector,dx,dy)=>{
       const r=await ev('(()=>{const e=document.querySelector('+JSON.stringify(selector)+');const b=e.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2}})()');
       const x=r.x-dx/2,y=r.y-dy/2;
       await cdp('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
       for(let i=1;i<=8;i++){await cdp('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx*i/8,y:y+dy*i/8}]});await wait(25)}
       await cdp('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await wait(350);
     };
     const sceneIs=n=>ev("Number(new URLSearchParams(location.search).get('scene')||1)==="+n);
     const fit=()=>ev("(()=>{const a=document.querySelector('.scene-art'),r=a.getBoundingClientRect();return a.scrollWidth<=a.clientWidth+1&&a.scrollHeight<=a.clientHeight+1&&document.documentElement.scrollWidth<=innerWidth&&r.height>0})()");
     if(!compareOnly){
     await open(2);
     if(isMobile){
       await swipe('.scene-head',-140,0);check('touch forward '+w,await sceneIs(3));
       await swipe('.scene-head',140,0);check('touch back '+w,await sceneIs(2));
     }
     await hit('[aria-label="Следующая история"]');check('native next '+w,await sceneIs(3));
     await hit('[aria-label="Предыдущая история"]');check('native previous '+w,await sceneIs(2));
     await hit('[aria-label="Оглавление"]');
     check('native contents '+w,await ev("!!document.querySelector('[role=dialog]')&&document.querySelector('.story-stage').inert"));
     await hit('.menu-chapter:nth-child(2) button:nth-of-type(3)');
     check('contents jump 07 '+w,await sceneIs(7));
     await wait(850);
     let tabs=0;
     for(let i=0;i<3;i++){
       await hit('.words-tabs button:nth-child('+(i+1)+')');await wait(850);
       const expected=i===0?data.words:data.participantWords[i-1].words;
       const s=await ev("(()=>{const a=document.querySelector('.scene-art').getBoundingClientRect(),main=document.querySelector('.word-main'),word=main.querySelector('strong'),r=word.getBoundingClientRect(),m=main.getBoundingClientRect();return {selected:document.querySelectorAll('.words-tabs button[aria-pressed=true]').length,word:word.getAttribute('aria-label'),freq:Number(main.querySelector('.word-frequency b').textContent.replace(/\\s/g,'')),rows:document.querySelectorAll('.word-row').length,contained:r.left>=m.left-1&&r.right<=m.right+1&&r.top>=m.top-1&&r.bottom<=m.bottom+1&&[...document.querySelectorAll('.word-row')].every(e=>e.getBoundingClientRect().bottom<=a.bottom+1)}})()");
       if(s.selected===1&&s.word===expected[0].word&&s.freq===expected[0].count&&s.rows===3&&s.contained&&await fit())tabs++;
       await shot('closure-07-'+w+'-'+(i+1)+'.png');
     }
     check('07 all tabs exact and contained '+w,tabs===3,{tabs});
     await hit('[aria-label="Следующая история"]');await wait(850);
     const baseMachine=await ev("(()=>{const r=document.querySelector('.emoji-machine').getBoundingClientRect();return [r.width,r.height]})()");
     await hit('.emoji-choices button:first-child');
     const expectedReaction=data.reactions.filter(x=>x.emoji&&x.emoji!=='custom emoji')[0].count;
     const settled=await until("Number(document.querySelector('.emoji-number')?.textContent.replace(/\\s/g,''))==="+expectedReaction);
     const reveal=await ev("(()=>{const r=document.querySelector('.emoji-machine').getBoundingClientRect(),a=document.querySelector('.scene-art').getBoundingClientRect(),q=document.querySelector('.emoji-skip').getBoundingClientRect();return {machine:[r.width,r.height],winner:document.querySelectorAll('.choice-winner').length,locked:[...document.querySelectorAll('.emoji-choices button')].every(b=>b.disabled),contained:q.bottom<=a.bottom+1&&q.top>=a.top-1}})()");
     check('08 reveal exact and stable '+w,settled&&reveal.winner===1&&reveal.locked&&reveal.contained&&reveal.machine.every((v,i)=>Math.abs(v-baseMachine[i])<1)&&await fit());
     await shot('closure-08-reveal-'+w+'.png');
     await hit('.emoji-skip');check('08 reset '+w,await ev("[...document.querySelectorAll('.emoji-choices button')].every(b=>!b.disabled)&&!document.querySelector('.emoji-number')"));
     await hit('.emoji-choices button:last-child');check('08 correct choice '+w,await until("document.querySelector('.machine-base')?.textContent.includes('УГАДАЛИ')"));
     await open(10);await wait(850);
     const reelState=()=>ev("(()=>({lanes:[...document.querySelectorAll('.a3-film-lane')].map(l=>Object.fromEntries([...l.querySelectorAll('.a3-film-tile')].map(t=>[t.dataset.circleId,t.getBoundingClientRect().x]))),total:Number(document.querySelector('.a3-film-stage').dataset.totalClips),videos:document.querySelectorAll('video').length,playing:[...document.querySelectorAll('video')].filter(v=>!v.paused&&v.readyState>=2).length,unmuted:[...document.querySelectorAll('video')].filter(v=>!v.muted).length}))()");
     const deltas=(a,b)=>a.lanes.map((l,i)=>Object.keys(l).filter(k=>k in b.lanes[i]).map(k=>b.lanes[i][k]-l[k]).sort((a,b)=>a-b)).map(x=>x[Math.floor(x.length/2)]);
     const started=await until("[...document.querySelectorAll('video')].some(v=>!v.paused&&v.readyState>=2)",8000);
     const t0=await reelState();await wait(1100);const t1=await reelState();const drift=deltas(t0,t1);
     check('10 autoplay opposite lanes '+w,started&&t1.total===498&&t1.lanes.length===2&&t1.videos<30&&t1.playing>0&&!t1.unmuted&&drift[0]<-2&&drift[1]>2,{drift,playing:t1.playing,mountedVideos:t1.videos,unmuted:t1.unmuted});
     await hit('[aria-label="Приостановить воспроизведение"]');await wait(300);const p0=await reelState();await wait(650);const p1=await reelState();const pausedDrift=deltas(p0,p1);
     check('10 pause freezes both reels '+w,p0.playing===0&&p1.playing===0&&pausedDrift.every(x=>Math.abs(x)<.1),{pausedDrift});
     await hit('[aria-label="Следующие кружки"]');const p2=await reelState();
     await hit('[aria-label="Предыдущие кружки"]');const p3=await reelState();
     check('10 manual both directions '+w,JSON.stringify(p0.lanes)!==JSON.stringify(p2.lanes)&&JSON.stringify(p0.lanes)===JSON.stringify(p3.lanes)&&p3.playing===0);
     await hit('[aria-label="Включить воспроизведение"]');const resumed=await until("[...document.querySelectorAll('video')].some(v=>!v.paused&&v.readyState>=2)",8000);
     const r0=await reelState();await wait(650);const r1=await reelState();const resumeDrift=deltas(r0,r1);
     check('10 resume '+w,resumed&&r1.playing>0&&r1.unmuted===0&&resumeDrift[0]<-2&&resumeDrift[1]>2,{resumeDrift,playing:r1.playing});
     await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
     await wait(350);const m0=await reelState();await wait(650);const m1=await reelState();
     check('10 live reduced motion '+w,m0.playing===0&&m1.playing===0&&deltas(m0,m1).every(x=>Math.abs(x)<.1));
     await hit('[aria-label="Следующие кружки"]');check('10 reduced manual '+w,JSON.stringify(m1.lanes)!==JSON.stringify((await reelState()).lanes));
     await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
     await open(14);
     if(isMobile){
       await swipe('.a4-chat-wall',-150,0);check('14 touch next local '+w,await sceneIs(14)&&await ev("document.querySelector('.a4-chat-pagination strong').textContent.trim()==='02 / 09'"));
       await swipe('.a4-chat-wall',150,0);check('14 touch previous local '+w,await sceneIs(14)&&await ev("document.querySelector('.a4-chat-pagination strong').textContent.trim()==='01 / 09'"));
     }
     await hit('[aria-label="Следующий фрагмент"]');check('14 native paging '+w,await sceneIs(14)&&await ev("document.querySelector('.a4-chat-pagination strong').textContent.trim()==='02 / 09'"));
     }else{
       await open(14);await hit('[aria-label="Следующий фрагмент"]');
     }
     // Compare the actual served app at 4173 with the reviewed production geometry/theme.
     const signature=()=>ev("(()=>{const q=s=>document.querySelector(s),r=q('.a4-chat').getBoundingClientRect(),b=q('.a4-chat-bubble');return {width:r.width,height:r.height,toolbar:q('.a4-chat-header').clientHeight,composer:q('.a4-chat-composer').clientHeight,wall:getComputedStyle(q('.a4-chat-wall')).backgroundColor,bubble:getComputedStyle(b).backgroundColor,textCount:q('.a4-chat-messages').querySelectorAll('p').length,side:b.parentElement.classList.contains('a4-chat-out')}})()");
     await until("document.querySelector('.a4-chat-pagination strong').textContent.trim()==='02 / 09'");await wait(800);
     const production=await signature();
     await cdp('Page.navigate',{url:'http://127.0.0.1:4173/?scene=14'});await wait(200);await ready();await hit('[aria-label="Следующий фрагмент"]');
     await until("document.querySelector('.a4-chat-pagination strong').textContent.trim()==='02 / 09'");await wait(800);
     const live=await signature();check('4173 matches production chat '+w,JSON.stringify(production)===JSON.stringify(live),{production,live});
     await cdp('Emulation.setTouchEmulationEnabled',{enabled:false});
     continue;
   }
   if(!actFour){
   await open(1);await click('.a1-letter-button');
   check('01 open '+w,await until("!!document.querySelector('.a1-opened')&&Number(getComputedStyle(document.querySelector('.a1-letter-sheet')).opacity)>.999"));
   if(targeted){
     await wait(400);await shot('integration-01-open-'+w+'.png');
     await open(6);await until("document.querySelector('.peak-number>span').textContent==='321'");
     const peak=await peakGeometry();
     check('06 full geometry '+w,[...Object.values(peak.plaque),...Object.values(peak.ring)].every(x=>x>=-1)&&peak.scroll<=peak.client,peak);
     check('06 settled count '+w,await ev("document.querySelector('.peak-number>span').textContent==='321'"));
     await shot('integration-06-final-'+w+'.png');
     continue;
   }
   await click('.a1-letter-button');check('01 to 02 '+w,await ev("location.search==='?scene=2'&&!!document.querySelector('.act-one-year')"));
   await click('[aria-label="Оглавление"]');check('menu '+w,await ev("!!document.querySelector('[role=dialog]')&&document.querySelector('[role=dialog]').contains(document.activeElement)&&document.querySelector('.story-stage').inert"));
   await key('Escape');check('menu focus '+w,await ev("!document.querySelector('[role=dialog]')&&document.activeElement.getAttribute('aria-label')==='Оглавление'"));
   await key('ArrowRight');check('keyboard transition '+w,await ev("location.search==='?scene=3'"));
   await click('[aria-label="Следующая история"]');await wait(800);
   check('04 true WebGL '+w,await ev("!!document.querySelector('.a1-ribbon-canvas canvas,canvas.a1-ribbon-canvas,.a1-ribbon-view canvas')"));
   await click('.a1-voice-cards button');check('04 selectable '+w,await ev("!!document.querySelector('.a1-voice-cards button[aria-pressed=true]')"));
   await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await wait(400);
   check('04 reduced '+w,await ev("!!document.querySelector('.a1-ribbon-fallback')&&!document.querySelector('.a1-ribbon-view canvas')"));
   await open(10);await wait(800);
   check('10 reduced '+w,await ev("document.querySelector('.a3-film-stage').dataset.totalClips==='498'&&document.querySelectorAll('.a3-film-lane').length===2&&[...document.querySelectorAll('video')].every(v=>v.paused&&v.muted)"));
   const frames=()=>ev("Array.from(document.querySelectorAll('.a3-film-tile'),x=>x.dataset.circleId).join(',')");
   const before=await frames();await click('[aria-label="Следующие кружки"]');await wait(250);check('10 manual reduced '+w,before!==await frames());
   await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});await wait(100);
   await click('[aria-label="Включить воспроизведение"]');await wait(1300);
   const v=await ev("({count:document.querySelectorAll('video').length,playing:[...document.querySelectorAll('video')].filter(v=>!v.paused&&v.readyState>=2).length,unmuted:[...document.querySelectorAll('video')].filter(v=>!v.muted).length})");
   check('10 production playback '+w,v.playing>0&&v.count<30&&v.unmuted===0,v);
   await click('[aria-label="Приостановить воспроизведение"]');await wait(200);
   check('10 pause '+w,await ev("[...document.querySelectorAll('video')].every(v=>v.paused)"));
   }
   if(actFour){
     await open(13);await ev("(()=>{const e=document.querySelector('[aria-label=\"Выбрать месяц\"]');const set=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set;set.call(e,'11');e.dispatchEvent(new Event('change',{bubbles:true}));})()");await wait(150);
     check('13 December '+w,await ev("document.querySelector('.a4-month-summary strong').textContent.trim()==='192'&&document.querySelector('.a4-month-summary small').textContent.includes('неполный месяц')&&document.querySelector('[aria-label=\"Следующий месяц\"]').disabled"));
   }
   await open(14);
   let matching=0,long=0,geometry=0;
   for(let i=0;i<data.quotes.length;i++){
     const q=data.quotes[i],msgs=q.messages?.length?q.messages.filter(m=>m.text.trim()):[q];
     const actual=await ev("Array.from(document.querySelectorAll('.a4-chat-message-group'),g=>({text:g.querySelector('p').textContent,time:g.querySelector('.a4-chat-time')?.textContent||'',out:g.classList.contains('a4-chat-out'),date:g.querySelector('.a4-chat-date time')?.dateTime||''}))");
     const expected=msgs.map((m,j)=>({text:m.text,time:m.time||m.date?.match(/T(\\d{2}:\\d{2})/)?.[1]||'',out:m.participantId===owner.id,date:!j||msgs[j-1].date.slice(0,10)!==m.date.slice(0,10)?m.date.slice(0,10):''}));
     if(JSON.stringify(actual)===JSON.stringify(expected))matching++;
     const fits=await ev("(()=>{const wall=document.querySelector('.a4-chat-wall').getBoundingClientRect();return [...document.querySelectorAll('.a4-chat-message-group')].every(g=>{const b=g.querySelector('.a4-chat-bubble'),r=b.getBoundingClientRect(),t=b.querySelector('time')?.getBoundingClientRect(),a=g.getBoundingClientRect();const aligned=g.classList.contains('a4-chat-out')?Math.abs(r.right-a.right)<2:Math.abs(r.left-a.left)<2;return aligned&&r.left>=wall.left-1&&r.right<=wall.right+1&&(!t||(t.left>=r.left&&t.right<=r.right&&t.bottom<=r.bottom+1))})})()");
     if(fits)geometry++;
     if(actFour){await wait(250);await shot('final-chat-'+w+'-'+String(i+1).padStart(2,'0')+'.png')}
     const scroll=await ev("(()=>{const e=document.querySelector('.a4-chat-messages');const over=e.scrollHeight>e.clientHeight+1;e.scrollTop=e.scrollHeight;return {over,bottom:Math.abs(e.scrollHeight-e.clientHeight-e.scrollTop)<=2}})()");
     if(scroll.over&&scroll.bottom)long++;
     if(i<data.quotes.length-1)await click('[aria-label="Следующий фрагмент"]');
   }
   check('14 all excerpts '+w,matching===data.quotes.length,{matching,longScrollable:long});
   check('14 all bubble geometry '+w,geometry===data.quotes.length,{geometry});
   check('14 last '+w,await ev("document.querySelector('[aria-label=\"Следующий фрагмент\"]').disabled&&document.querySelector('.a4-chat-header').getBoundingClientRect().height===56"));
   await click('[aria-label="Предыдущий фрагмент"]');check('14 back '+w,await ev("document.querySelector('.a4-chat-pagination strong').textContent.trim()==='08 / 09'"));
   if(actFour){
     const theme=await ev("(()=>{const q=s=>document.querySelector(s),c=s=>getComputedStyle(q(s)).backgroundColor;const r=q('.a4-chat').getBoundingClientRect();return {toolbar:c('.a4-chat-header'),wall:c('.a4-chat-wall'),composer:c('.a4-chat-composer'),width:r.width,height:r.height,artWidth:q('.scene-art').clientWidth,artScroll:q('.scene-art').scrollWidth,wallpaper:getComputedStyle(q('.a4-chat-wall'),'::before').backgroundImage.includes('telegram-wallpaper')}})()");
     check('14 native theme '+w,theme.toolbar==='rgb(36, 45, 57)'&&theme.wall==='rgb(21, 30, 39)'&&theme.composer==='rgb(33, 45, 59)'&&theme.width<=350&&theme.artScroll===theme.artWidth&&theme.wallpaper,theme);
     await open(15);await click('.a4-letter-open');await click('.a4-letter-bottom button');
     const draft='Private QA test draft '+w;
     await ev("(()=>{const el=document.querySelector('.a4-letter-sheet textarea');Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(el,"+JSON.stringify(draft)+");el.dispatchEvent(new Event('input',{bubbles:true}));})()");
     await click('.a4-letter-bottom button');await cdp('Page.reload');await ready();await click('.a4-letter-open');
     check('15 draft reload '+w,await ev("document.querySelector('.a4-letter-reader').textContent==="+JSON.stringify(draft)));
     await click('.a4-letter-bottom button');await ev("(()=>{const el=document.querySelector('.a4-letter-sheet textarea');Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(el,'');el.dispatchEvent(new Event('input',{bubbles:true}));})()");
     await cdp('Page.reload');await ready();await click('.a4-letter-open');
     check('15 empty reload '+w,await ev("document.querySelector('.a4-letter-reader').textContent.includes('пока нет текста')"));
     // This profile is isolated; clear its QA draft, never the user's browser storage.
     await ev("localStorage.removeItem('between-us:letter-draft:"+data.year+"')");
     await open(16);check('16 ready '+w,await until("!document.querySelector('.a4-save').disabled&&document.querySelector('.a4-postcard canvas').width===1080&&document.querySelector('.a4-postcard canvas').height===1440"));
     const encoded=await ev("document.querySelector('.a4-postcard canvas').toDataURL('image/png').split(',')[1]");
     const expectedPNG=Buffer.from(encoded,'base64');
     const destination=join(downloadDir,'between-us-'+data.year+'.png');await rm(destination,{force:true});
     await click('.a4-save');
     let downloaded;for(let i=0;i<60;i++){try{downloaded=await readFile(destination);if(downloaded.length===expectedPNG.length)break}catch{}await wait(100)}
     check('16 identical PNG '+w,!!downloaded&&downloaded.equals(expectedPNG),{bytes:downloaded?.length||0});
     await rm(destination,{force:true});
     await click('[aria-label="Посмотреть сначала"]');check('16 restart '+w,await ev("!!document.querySelector('.act-one-letter')"));
     continue;
   }
   await open(6);await until("document.querySelector('.peak-number>span').textContent==='321'");const peak=await peakGeometry();
   check('06 plaque geometry '+w,Object.values(peak.plaque).every(x=>x>=0),peak);await shot('integration-06-'+w+'.png');
 }
 check('runtime',errors===0,{errors});
 await writeFile(new URL(compareOnly?'integration-compare-results.json':closure?'integration-closure-results.json':targeted?'integration-targeted-results.json':actFour?'integration-final-act-results.json':'integration-results.json',out),JSON.stringify(results,null,2));
 if(results.some(r=>!r.ok))process.exitCode=1;
}finally{ws?.close();chrome.kill();await wait(500);try{await rm(profile,{recursive:true,force:true,maxRetries:2})}catch{}}
