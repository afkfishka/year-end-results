// Validate the local compiled artifact without exposing private data or decoding media.
import {readFile,readdir,stat} from 'node:fs/promises';
import {join,basename,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const site=fileURLToPath(new URL('../',import.meta.url));
const raw=await readFile(join(site,'src/data/recap.generated.json'));
const d=JSON.parse(raw);
const dist=join(site,'dist'),publicDir=join(site,'public');
const walk=async dir=>(await Promise.all((await readdir(dir,{withFileTypes:true})).map(e=>e.isDirectory()?walk(join(dir,e.name)):[join(dir,e.name)]))).flat();
const files=await walk(dist);
const problems=[];
const check=(condition,label)=>{if(!condition)problems.push(label)};
const clips=d.circles.all;
const paths=clips.flatMap(x=>[x.src,x.poster]);
check(clips.length===498,'circle count');
check(new Set(clips.map(x=>x.src)).size===498,'unique videos');
check(new Set(clips.map(x=>x.poster)).size===498,'unique posters');
let matched=0;
for(const url of paths){
 const relative=url.replace(/^\//,'');
 if(!relative.startsWith('assets/curated-media/')){problems.push('unexpected media location');continue;}
 try{const a=await stat(join(publicDir,relative)),b=await stat(join(dist,relative));if(a.isFile()&&b.isFile()&&a.size>0&&a.size===b.size)matched++;else problems.push('media mismatch');}catch{problems.push('missing media')}
}
const forbidden=files.filter(p=>/^(result\.json|messages.*\.html|demo-orbit\.mp4)$/i.test(basename(p)));
const wallpaper=files.filter(p=>/^telegram-wallpaper.*\.png$/i.test(basename(p)));
check(!forbidden.length,'raw/private/demo artifacts');
check(wallpaper.length===1,'Telegram wallpaper');
check(d.totalMessages===21008&&d.activeDays===336&&d.longestStreak===168,'metrics');
check(d.peakDay.count===321&&d.peakHour===22,'peak data');
check(d.quotes.length===9&&d.quotes.every(x=>x.messages?.length||x.text?.trim()),'quote count');
check(d.media.photosSelected.length===4,'selected photos');
check(d.words[0].word==='дом'&&d.words[0].count===336,'dictionary');
check(d.participants.reduce((s,x)=>s+x.count,0)===d.totalMessages,'participant totals');
check(d.hours.reduce((s,x)=>s+x,0)===d.totalMessages,'hour totals');
check(d.months.reduce((s,x)=>s+x.count,0)===d.totalMessages,'month totals');
const css=files.filter(x=>x.endsWith('.css'));
const cssText=(await Promise.all(css.map(x=>readFile(x,'utf8')))).join('');
check(wallpaper.length===1&&cssText.includes(basename(wallpaper[0])),'wallpaper referenced in compiled CSS');
const summary={ok:!problems.length,sourceSha256:createHash('sha256').update(raw).digest('hex'),videoCount:clips.length,posterCount:new Set(clips.map(x=>x.poster)).size,nonemptyMediaSizeMatches:matched,selectedPhotos:d.media.photosSelected.length,quoteCount:d.quotes.length,totalMessages:d.totalMessages,activeDays:d.activeDays,wallpaper:wallpaper.map(x=>basename(x)),forbiddenCount:forbidden.length,bytes:(await Promise.all(files.map(p=>stat(p)))).reduce((s,x)=>s+x.size,0),problems};
console.log(JSON.stringify(summary,null,2));if(problems.length)process.exitCode=1;
