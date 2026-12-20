// Local browser smoke test and contact-sheet source. Never sends private data off host.
import { spawn } from 'node:child_process';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const out = resolve(fileURLToPath(new URL('../../docs/private-review/atelier-qa/', import.meta.url)));
await mkdir(out,{recursive:true});
const profile=await mkdtemp(join(tmpdir(),'recap-atelier-'));
const port=9365;
const chrome=spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',[
  '--headless=new','--remote-debugging-port='+port,'--remote-debugging-address=127.0.0.1',
  '--user-data-dir='+profile,'--no-first-run','--disable-background-networking','--disable-features=Translate',
  '--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required',
  'about:blank'
],{windowsHide:true,stdio:'ignore'});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let ws;
try {
  let list;
  for(let i=0;i<60;i++){
    try { list=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();break; } catch {await wait(250);}
  }
  if(!list)throw Error('Chrome CDP did not start');
  ws=new WebSocket(list.find(x=>x.type==='page').webSocketDebuggerUrl);
  await new Promise((ok,fail)=>{ws.addEventListener('open',ok,{once:true});ws.addEventListener('error',fail,{once:true});});
  let seq=0, pending=new Map(), errors=[], failed=[];
  ws.addEventListener('message',ev=>{
    const m=JSON.parse(ev.data);
    if(m.id&&pending.has(m.id)){const [ok,fail]=pending.get(m.id);pending.delete(m.id);m.error?fail(Error(JSON.stringify(m.error))):ok(m.result);}
    if(m.method==='Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.text||'runtime exception');
    if(m.method==='Network.loadingFailed'&&!m.params.canceled)failed.push(m.params.errorText);
  });
  const cdp=(method,params={})=>new Promise((ok,fail)=>{const id=++seq;pending.set(id,[ok,fail]);ws.send(JSON.stringify({id,method,params}));});
  const evaluate=async(expression)=>{const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error('Evaluate failed');return r.result.value;};
  await cdp('Page.enable');await cdp('Runtime.enable');await cdp('Network.enable');
  const scenes=process.argv.slice(2).map(Number).filter(x=>x>=1&&x<=16);
  const selected=scenes.length?scenes:Array.from({length:16},(_,i)=>i+1);
  const results=[];
  for(const [w,h] of [[320,640],[1440,900]]){
    await cdp('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false});
    for(const n of selected){
      errors=[];failed=[];
      await cdp('Page.navigate',{url:'http://127.0.0.1:4173/?scene='+n});
      for(let i=0;i<40;i++){if(await evaluate("document.readyState==='complete'&&!!document.querySelector('.scene-art')"))break;await wait(100);}
      await evaluate("document.fonts.ready.then(()=>true)");
      await wait(n===4||n===10?2000:1300);
      const state=await evaluate(`(()=>{
        const art=document.querySelector('.scene-art'),shell=document.querySelector('.story-shell');
        const rect=art?.getBoundingClientRect();
        return {width:innerWidth,height:innerHeight,documentOverflow:document.documentElement.scrollWidth>innerWidth,
        artWidth:art?.clientWidth,artHeight:art?.clientHeight,artScrollWidth:art?.scrollWidth,artScrollHeight:art?.scrollHeight,
        artBox:rect?{x:rect.x,y:rect.y,w:rect.width,h:rect.height}:null,
        shellHeight:shell?.clientHeight,sceneReady:!!art,
        imageFailures:[...art.querySelectorAll('img')].filter(i=>i.complete&&!i.naturalWidth).length,
        playing:[...art.querySelectorAll('video')].filter(v=>!v.paused&&v.readyState>=2).length,
        unmuted:[...art.querySelectorAll('video')].filter(v=>!v.muted).length};
      })()`);
      const shot=await cdp('Page.captureScreenshot',{format:'png',fromSurface:true});
      await writeFile(join(out,`scene-${String(n).padStart(2,'0')}-${w}.png`),Buffer.from(shot.data,'base64'));
      results.push({scene:n,...state,errors:errors.length,failed:failed.length});
      console.log(JSON.stringify({scene:n,w,art:[state.artWidth,state.artHeight,state.artScrollWidth,state.artScrollHeight],errors:errors.length,playing:state.playing,images:state.imageFailures,overflow:state.documentOverflow}));
    }
  }
  await writeFile(join(out,'results.json'),JSON.stringify(results,null,2));
  if(results.some(r=>r.documentOverflow||!r.sceneReady||r.errors||r.unmuted))process.exitCode=1;
} finally {
  if(ws)ws.close();
  chrome.kill();
  await wait(500);
  try {await rm(profile,{recursive:true,force:true,maxRetries:2});}catch{}
}
