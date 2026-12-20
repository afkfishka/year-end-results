import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { ArrowDownToLine, ArrowLeft, ArrowRight, Heart, Mic, MoreVertical, Paperclip, PenLine, Phone, RotateCcw, Smile, Sparkles } from 'lucide-react';
import type { RecapData, SceneGroupProps } from '../recap/types';
import { Scene, formatDate, formatNumber } from '../recap/ui';
import './act-four.css';

const MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
const SHORT = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'];
const draftInitial = 'Спасибо за то, что ты есть в моей жизни.\n\nМне хочется сохранить этот год — его маленькие моменты и наши разговоры.\n\nПусть впереди будет ещё много поводов написать друг другу.';
const letterDrafts = new Map<string, string>();
function readLetterDraft(key: string, initial: string) {
  if (letterDrafts.has(key)) return letterDrafts.get(key)!;
  try { return window.localStorage.getItem(key) ?? initial; }
  catch { return initial; }
}

function MonthArc({ data, reducedMotion }: SceneGroupProps) {
  const months = Array.from({ length: 12 }, (_, i) => data.months.find(m => m.month === i + 1 && !m.future));
  const peak = months.reduce((best, m, i) => m && m.count > (months[best]?.count ?? -1) ? i : best, 0);
  const [selected, setSelected] = useState(peak);
  const max = Math.max(1, ...months.map(m => m?.count ?? 0));
  const active = months[selected];
  const partial = months.find(m => m?.partial);
  return <Scene className="act-four month-scene" eyebrow="13 / ГЛАВНОЕ МЕЖДУ СТРОК" title={<>У каждого месяца<br />свой ритм.</>} foot="Выбери месяц, чтобы увидеть его в цифрах.">
    <div className={`a4-timeline ${reducedMotion ? 'a4-still' : ''}`} data-no-swipe="true">
      <div className="a4-month-summary" aria-live="polite">
        <span className="a4-eyebrow">{MONTHS[selected]} · {data.year}</span>
        <strong>{active ? formatNumber(active.count) : '—'}</strong>
        <small>{active ? (active.partial ? 'сообщений · неполный месяц' : 'сообщений за месяц') : 'Нет данных за этот месяц'}</small>
        {active && selected === peak && active.count > 0 && <span className="a4-peak"><Sparkles size={12} /> Самый активный месяц</span>}
      </div>
      <div className="a4-month-picker" role="group" aria-label="Управление месяцами">
        <button type="button" aria-label="Предыдущий месяц" disabled={selected === 0} onClick={() => setSelected(i => Math.max(0,i-1))}><ArrowLeft size={18}/></button>
        <select aria-label="Выбрать месяц" value={selected} onChange={e => setSelected(Number(e.target.value))}>
          {MONTHS.map((name,i) => <option key={i} value={i}>{name}{months[i]?.partial ? ' *' : !months[i] ? ' — нет данных' : ''}</option>)}
        </select>
        <button type="button" aria-label="Следующий месяц" disabled={selected === 11} onClick={() => setSelected(i => Math.min(11,i+1))}><ArrowRight size={18}/></button>
      </div>
      <div className="a4-month-plot" role="group" aria-label="График количества сообщений, выбери месяц">
        <div className="a4-plot-grid" aria-hidden="true"><span>{formatNumber(max)}</span><span>{formatNumber(Math.round(max / 2))}</span><span>0</span></div>
        <div className="a4-month-columns">
          {months.map((m, i) => <button key={i} type="button" className={`a4-month-column ${selected === i ? 'a4-month-on' : ''} ${m?.partial ? 'a4-month-partial' : ''}`} aria-pressed={selected === i}
            aria-label={`${MONTHS[i]}: ${m ? formatNumber(m.count) + ' сообщений' : 'нет данных'}${m?.partial ? ', неполный месяц' : ''}`} onClick={() => setSelected(i)}
            style={{'--bar-height': `${(m?.count ?? 0) / max * 100}%`, '--bar-delay': `${i * 34}ms`} as CSSProperties}>
            <span className="a4-month-track"><span className="a4-month-bar" />{i === peak && m && <span className="a4-month-star" aria-hidden="true">✦</span>}</span>
            <span className="a4-month-label">{SHORT[i]}{m?.partial && <sup>*</sup>}</span>
          </button>)}
        </div>
      </div>
      <div className="a4-plot-legend">{partial ? <><span className="a4-partial-key"/> * {MONTHS[partial.month - 1]} — неполный месяц, по {formatDate(data.endDate)}</> : 'Количество сообщений за каждый месяц'}</div>
    </div>
  </Scene>;
}

type ChatMessage = RecapData['quotes'][number] & { time?: string };
type ChatExcerpt = ChatMessage & { messages?: ChatMessage[] };

function Quotes({ data, reducedMotion }: SceneGroupProps) {
  const quotes = (data.quotes as ChatExcerpt[]).map(q => ({
    ...q, messages: q.messages?.length ? q.messages.filter(m => m.text.trim()) : q.text.trim() ? [q] : [],
  })).filter(q => q.messages.length);
  const [current, setCurrent] = useState(0);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const q = quotes[current];
  const change = (delta: number) => setCurrent(i => Math.max(0, Math.min(quotes.length - 1, i + delta)));
  const ownerId = (data as RecapData & { ownerParticipantId?: string }).ownerParticipantId;
  const owner = data.participants.find(p => p.id === ownerId) ?? data.participants[0];
  const partner = data.participants.find(p => p.id !== owner?.id);
  const partnerName = partner?.name || 'Переписка';
  return <Scene className="act-four quotes-scene" eyebrow="14 / ГЛАВНОЕ МЕЖДУ СТРОК" title={<>Есть слова,<br />которые остаются.</>} foot={quotes.length ? 'Реконструкция Telegram · только чтение.' : 'В архиве пока нет выбранных сообщений.'}>
    <div className={`a4-quotes ${reducedMotion ? 'a4-still' : ''}`} data-no-swipe="true"
      onTouchStart={e => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
      onTouchEnd={e => { if (touch.current !== null) { const delta = e.changedTouches[0].clientX - touch.current.x; const dy = e.changedTouches[0].clientY - touch.current.y; if (Math.abs(delta) > 65 && Math.abs(delta) > Math.abs(dy) * 1.3) change(delta < 0 ? 1 : -1); } touch.current = null; }}>
      <article className="a4-chat" aria-label="Воссозданный фрагмент чата Telegram">
        <div className="a4-chat-header">
          <span className="a4-chat-back" aria-hidden="true"><ArrowLeft size={24} strokeWidth={2}/></span>
          <div className="a4-chat-avatar" role="img" aria-label="Инициал контакта, фотография профиля отсутствует в данных">{Array.from(partnerName.trim())[0]?.toLocaleUpperCase('ru') || '✦'}</div>
          <div className="a4-chat-contact"><strong>{partnerName}</strong></div>
          <span className="a4-chat-native-icon" aria-hidden="true"><Phone size={22} strokeWidth={2}/></span>
          <span className="a4-chat-native-icon a4-chat-more" aria-hidden="true"><MoreVertical size={23} strokeWidth={2}/></span>
        </div>
        <div className="a4-chat-wall">
          <div className="a4-chat-messages" key={current} tabIndex={0} aria-label="Сообщения фрагмента">
            {q ? q.messages.map((m,i) => {
              const outgoing = m.participantId === owner?.id;
              const date = m.date?.slice(0,10);
              const previous = q.messages[i-1];
              const newDay = !!date && (!previous || previous.date?.slice(0,10) !== date);
              const grouped = !!previous && !newDay && previous.participantId === m.participantId;
              const following = q.messages[i+1];
              const continues = !!following && following.participantId === m.participantId && following.date?.slice(0,10) === date;
              const name = m.author || data.participants.find(p => p.id === m.participantId)?.name;
              const timestamp = m.time || (m.date?.match(/T(\d{2}:\d{2})/)?.[1]);
              return <div className={`a4-chat-message-group ${outgoing ? 'a4-chat-out' : 'a4-chat-in'} ${grouped ? 'a4-chat-grouped' : ''} ${continues ? 'a4-chat-continues' : ''}`} key={i}>
                {newDay && <div className="a4-chat-date"><time dateTime={date} title={formatDate(date)}>{date.slice(0,4) === String(data.year) ? new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long',timeZone:'UTC'}).format(new Date(date+'T00:00:00Z')) : formatDate(date)}</time></div>}
                <div className="a4-chat-bubble" aria-label={name ? 'Сообщение от ' + name : 'Сообщение'}>
                  <p>{m.text}</p>{timestamp && <time className="a4-chat-time">{timestamp}</time>}
                </div>
              </div>;
            }) : <p className="a4-chat-empty">Нет выбранных сообщений.</p>}
          </div>
        </div>
        <div className="a4-chat-composer" aria-hidden="true"><Smile size={23}/><span>Сообщение</span><Paperclip size={23}/><Mic size={24}/></div>
      </article>
      {quotes.length > 1 && <div className="a4-quote-controls">
        <button type="button" onClick={() => change(-1)} disabled={current === 0} aria-label="Предыдущий фрагмент"><ArrowLeft size={19}/></button>
        <div className="a4-chat-pagination" aria-live="polite"><strong>{String(current + 1).padStart(2, '0')} / {String(quotes.length).padStart(2, '0')}</strong><small>{owner?.name ? 'Вид от лица: '+owner.name : 'Фрагменты переписки'}</small></div>
        <button type="button" onClick={() => change(1)} disabled={current === quotes.length - 1} aria-label="Следующий фрагмент"><ArrowRight size={19}/></button>
      </div>}
    </div>
  </Scene>;
}

function Letter({ data, reducedMotion }: SceneGroupProps) {
  const [mode, setMode] = useState<'closed' | 'read' | 'edit'>('closed');
  const key = `between-us:letter-draft:${data.year}`;
  const [draft, setDraft] = useState(() => readLetterDraft(key, data.letter ?? draftInitial));
  const [saved, setSaved] = useState<boolean | null>(null);
  const editDraft = (value:string) => {
    setDraft(value);
    letterDrafts.set(key,value);
    try { window.localStorage.setItem(key,value); setSaved(true); }
    catch { setSaved(false); }
  };
  return <Scene className="act-four letter-scene" eyebrow="15 / ГЛАВНОЕ МЕЖДУ СТРОК" title={<>А главное<br />не в цифрах.</>} foot={mode === 'closed' ? 'Две нити, которые весь год тянулись навстречу.' : 'Личное письмо · черновик, который можно изменить.'}>
    <div className={`a4-letter ${reducedMotion ? 'a4-still' : ''}`} data-no-swipe="true">
      {mode !== 'closed' ? <div className={`a4-letter-sheet a4-letter-${mode}`} key={mode}>
        <div className="a4-letter-label"><span>ЛИЧНОЕ ПИСЬМО</span><span className="a4-draft-tag">ЧЕРНОВИК</span></div>
        <div className="a4-letter-salutation">Для тебя <Heart size={20} strokeWidth={1.5}/></div>
        {mode === 'edit' ? <textarea aria-label="Текст личного письма" value={draft} onChange={e => editDraft(e.target.value)} spellCheck placeholder="Напиши то, что хочется сказать..." /> :
          <div className="a4-letter-reader" tabIndex={0}>{draft.trim() ? draft.split(/\n\s*\n/).map((part,i) => <p key={i} style={{'--paragraph-delay': `${i * 160}ms`} as CSSProperties}>{part}</p>) : <p>Здесь пока нет текста письма.</p>}</div>}
        <div className="a4-letter-bottom">
          {mode === 'edit' ? <><span role="status">{saved === false ? 'Хранилище недоступно. Текст сохранён до перезагрузки.' : saved ? 'Черновик сохранён в этом браузере.' : 'Черновик сохраняется только в этом браузере.'}</span><button type="button" onClick={() => setMode('read')}>Готово <ArrowRight size={16}/></button></> :
            <><span>С любовью,<br/>от меня.</span><button type="button" onClick={() => setMode('edit')}><PenLine size={15}/> Изменить текст</button></>}
        </div>
      </div> : <button className="a4-letter-open" type="button" onClick={() => setMode('read')} aria-label="Открыть черновик письма">
        <span className="a4-letter-overline">ТО, ЧТО НЕ УМЕСТИТСЯ В ЦИФРАХ</span>
        <svg viewBox="0 0 280 300" aria-hidden="true" className="a4-thread-art">
          <defs>
            <radialGradient id="a4-seal-glow" cx=".28" cy=".2" r=".92"><stop stopColor="#50403c"/><stop offset=".55" stopColor="#261e32"/><stop offset="1" stopColor="#171321" stopOpacity=".2"/></radialGradient>
            <linearGradient id="a4-seal-rim" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#f7efe5"/><stop offset=".3" stopColor="#f3cf9b"/><stop offset=".62" stopColor="#7e665a"/><stop offset="1" stopColor="#322939"/></linearGradient>
            <radialGradient id="a4-seal-face" cx=".25" cy=".18" r=".95"><stop stopColor="#5e4d58"/><stop offset=".38" stopColor="#342b3b"/><stop offset="1" stopColor="#191421"/></radialGradient>
            <linearGradient id="a4-thread-gold" x1="0" y1="0" x2=".95" y2="1"><stop stopColor="#fff2d6"/><stop offset=".35" stopColor="#f3cf9b"/><stop offset=".72" stopColor="#9b7661"/><stop offset="1" stopColor="#ecd0ad"/></linearGradient>
            <linearGradient id="a4-thread-pearl" x1="0" y1="0" x2=".95" y2="1"><stop stopColor="#e8e0ff"/><stop offset=".35" stopColor="#b8a2ff"/><stop offset=".75" stopColor="#6d5c95"/><stop offset="1" stopColor="#b8a2ff"/></linearGradient>
          </defs>
          <circle cx="140" cy="140" r="106" fill="url(#a4-seal-glow)" stroke="#f3cf9b" strokeOpacity=".22"/>
          <circle cx="140" cy="140" r="87" fill="none" stroke="#f3cf9b" strokeOpacity=".16" strokeDasharray="1 5"/>
          <g className="a4-thread-seal">
            <circle cx="140" cy="141" r="67" fill="url(#a4-seal-face)" stroke="url(#a4-seal-rim)" strokeWidth="3"/>
            <circle cx="140" cy="141" r="59" fill="none" stroke="#f3cf9b" strokeOpacity=".32" strokeWidth=".8" strokeDasharray="1 3"/>
            <path d="M132 190h16m-8-8v16M132 90h16m-8-8v16" stroke="#f3cf9b" strokeOpacity=".6" strokeWidth="1.1" strokeLinecap="round"/>
          </g>
          <path className="a4-thread-path a4-thread-rose" pathLength="1" d="M6 48C31 51 24 104 60 104S106 82 122 107C141 136 148 126 140 151C133 170 105 145 99 128C87 95 125 90 140 114C157 87 190 100 181 128C174 151 158 164 140 178" fill="none" stroke="url(#a4-thread-gold)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
          <path className="a4-thread-path a4-thread-lilac" pathLength="1" d="M274 232C250 229 256 176 220 176S174 198 158 173C139 144 132 154 140 129C147 110 175 135 181 152C193 185 155 190 140 166C123 193 90 180 99 152C106 129 122 116 140 102" fill="none" stroke="url(#a4-thread-pearl)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
          <circle cx="6" cy="48" r="4" fill="#f3cf9b"/><circle cx="274" cy="232" r="4" fill="#b8a2ff"/>
          <g className="a4-thread-spark" fill="#f3cf9b" opacity=".7"><path d="M48 211v14m-7-7h14M230 64v14m-7-7h14" stroke="#f3cf9b" strokeWidth="1.4" strokeLinecap="round"/><circle cx="80" cy="59" r="2"/><circle cx="204" cy="229" r="2"/></g>
        </svg>
        <span className="a4-letter-action">Открыть письмо <ArrowRight size={17}/></span>
      </button>}
    </div>
  </Scene>;
}

function imageForCanvas(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function paintPostcard(c: HTMLCanvasElement, data: RecapData, photo?: HTMLImageElement) {
  c.width = 1080; c.height = 1440;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  const rounded = (x:number,y:number,w:number,h:number,r:number,fill:string|CanvasGradient,stroke?:string) => {
    ctx.beginPath(); ctx.roundRect(x,y,w,h,r); ctx.fillStyle=fill; ctx.fill();
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke();}
  };
  const label = (str:string,x:number,y:number,size:number,color:string,weight=500,face='Onest',max?:number) => {
    ctx.font = `${weight} ${size}px "${face}", sans-serif`; ctx.fillStyle=color;
    if(max)ctx.fillText(str,x,y,max);else ctx.fillText(str,x,y);
  };
  const bg = ctx.createRadialGradient(260,240,40,400,580,1050);
  bg.addColorStop(0,'#3b2e3e'); bg.addColorStop(.45,'#251d30'); bg.addColorStop(1,'#171321');
  ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height);
  ctx.strokeStyle='#f3cf9b66';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(32,32,1016,1376,44);ctx.stroke();
  ctx.strokeStyle='#f7efe51c';ctx.beginPath();ctx.roundRect(46,46,988,1348,35);ctx.stroke();
  // The same artwork is used on screen and in the exported PNG.
  ctx.textAlign='center';
  label('М Е Ж Д У  Н А М И',540,108,31,'#f3cf9b',650);
  label(String(data.year),540,260,145,'#f7efe5',750,'Unbounded',760);
  const ribbon=(color:string,points:number[])=>{
    ctx.save();ctx.strokeStyle=color;ctx.lineWidth=13;ctx.lineCap='round';ctx.shadowColor='#080610';ctx.shadowBlur=10;ctx.shadowOffsetY=6;ctx.beginPath();
    ctx.moveTo(points[0],points[1]);ctx.bezierCurveTo(...points.slice(2,8) as [number,number,number,number,number,number]);ctx.stroke();
    ctx.shadowColor='transparent';ctx.strokeStyle='#f7efe548';ctx.lineWidth=2;ctx.stroke();ctx.restore();
  };
  ribbon('#bba181',[58,514,248,213,824,875,1022,529]);
  ribbon('#8f7db7',[58,708,272,968,817,250,1022,700]);
  ctx.save();ctx.translate(540,575);ctx.rotate(-.045);
  const portrait = !!photo && photo.naturalHeight > photo.naturalWidth;
  const h = portrait ? 510 : 482;
  const w = portrait ? Math.min(584, h * photo!.naturalWidth / photo!.naturalHeight) : 584;
  const x=-w/2,y=-262;
  ctx.save();ctx.shadowColor='#090610cc';ctx.shadowBlur=28;ctx.shadowOffsetX=12;ctx.shadowOffsetY=16;
  const frame=ctx.createLinearGradient(x-28,y-28,x+w+28,y+h+64);
  frame.addColorStop(0,'#f7efe5');frame.addColorStop(.52,'#e1c8a9');frame.addColorStop(1,'#a68773');
  rounded(x-28,y-28,w+56,h+92,22,frame,'#f3cf9b');ctx.restore();
  ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,10);ctx.clip();
  if (photo) {
    // Keep the entire selected portrait in the frame, including both faces.
    const scale=portrait ? Math.min(w/photo.naturalWidth,h/photo.naturalHeight) : Math.max(w/photo.naturalWidth,h/photo.naturalHeight);
    ctx.drawImage(photo,x+(w-photo.naturalWidth*scale)/2,y+(h-photo.naturalHeight*scale)/2,photo.naturalWidth*scale,photo.naturalHeight*scale);
  } else {
    ctx.fillStyle='#20182d';ctx.fillRect(x,y,w,h);
    ribbon('#bba181',[-254,-70,-105,-250,90,120,254,-70]);
    ribbon('#8f7db7',[-254,-70,-105,120,90,-250,254,-70]);
  }
  ctx.restore();
  label('Т О Л Ь К О  Д Л Я  Н А С',0,y+h+39,28,'#352839',650,'Onest',w);
  ctx.restore();
  // Little keepsakes: the envelope, a video circle and the two voices.
  ctx.save();ctx.translate(104,434);ctx.rotate(-.21);
  const envelope=ctx.createLinearGradient(-53,-42,53,42);envelope.addColorStop(0,'#f7efe5');envelope.addColorStop(.48,'#d4b28e');envelope.addColorStop(1,'#96735c');
  rounded(-53,-42,106,84,12,envelope,'#f3cf9b');
  ctx.beginPath();ctx.moveTo(-50,-37);ctx.lineTo(0,5);ctx.lineTo(50,-37);ctx.strokeStyle='#705244';ctx.lineWidth=4;ctx.stroke();
  ctx.restore();
  ctx.save();ctx.translate(962,754);ctx.rotate(.2);
  const pearl=ctx.createRadialGradient(-20,-24,5,0,0,58);pearl.addColorStop(0,'#e9dfff');pearl.addColorStop(.55,'#ac9acb');pearl.addColorStop(1,'#68577f');
  ctx.fillStyle=pearl;ctx.beginPath();ctx.arc(0,0,58,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#f7efe5a0';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,48,0,Math.PI*2);ctx.stroke();
  ctx.fillStyle='#2d233b';ctx.beginPath();ctx.moveTo(-12,-19);ctx.lineTo(21,0);ctx.lineTo(-12,19);ctx.closePath();ctx.fill();ctx.restore();
  label('✦',942,375,43,'#f3cf9b');label('✧',138,794,37,'#b8a2ff');
  label('Спасибо за этот год',540,963,65,'#f7efe5',750,'Onest',940);
  label('По ' + formatDate(data.endDate),540,1012,34,'#b9aebe',500);
  ctx.strokeStyle='#f3cf9b40';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(102,1052);ctx.lineTo(978,1052);ctx.stroke();
  const stats = [[formatNumber(data.totalMessages),'сообщений'],[formatNumber(data.activeDays),'дней на связи'],[formatNumber(data.circles.count),'кружочков']];
  stats.forEach(([value,unit],i)=>{
    const sx=220+i*320;
    label(value,sx,1156,69,i===0?'#f3cf9b':'#f7efe5',750,'Onest',280);
    label(unit,sx,1202,31,'#b9aebe',500,'Onest',280);
  });
  const sum=data.participants.reduce((a,p)=>a+p.count,0);
  let start=103;
  data.participants.forEach((p,i)=>{
    const width=sum?p.count/sum*874:0;
    if(width>0)rounded(start,1240,width,12,6,i%2?'#f3cf9b':'#b8a2ff');
    start+=width;
  });
  label('✦  ОДИН ГОД · ДВА ГОЛОСА  ✦',540,1335,27,'#f3cf9b',650);
}

function Postcard({ data, next, restart }: SceneGroupProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('');
  useEffect(()=>{
    let active=true;
    setReady(false);
    void (async()=>{
      await Promise.allSettled([document.fonts.load('850 145px Unbounded'), document.fonts.load('800 69px Onest'), document.fonts.ready]);
      let photo:HTMLImageElement|undefined;
      if(data.finalPhoto){try{photo=await imageForCanvas(data.finalPhoto);}catch{if(active)setStatus('Фото недоступно — открытка без фотографии.');}}
      if(!active||!canvas.current)return;
      try{paintPostcard(canvas.current,data,photo);setReady(true);}
      catch{setStatus('Не удалось подготовить открытку.');}
    })();
    return ()=>{active=false;};
  },[data]);
  async function save() {
    const card=canvas.current;
    if(!card||!ready)return;
    setSaving(true); setStatus('');
    try {
      const blob=await new Promise<Blob>((resolve,reject)=>card.toBlob(b=>b?resolve(b):reject(new Error('PNG unavailable')),'image/png'));
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `between-us-${data.year}.png`;
      document.body.appendChild(a); a.click(); a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 30000);
      setStatus('Открытка готова к сохранению.');
    } catch { setStatus('Не удалось создать файл. Попробуй ещё раз.'); }
    finally { setSaving(false); }
  }
  return <Scene className="act-four postcard-scene" eyebrow="16 / ФИНАЛ" title={<>Спасибо<br />за этот год.</>} foot={<div className="a4-final-actions" data-no-swipe="true">
    <div className="a4-final-buttons">
      <button type="button" className="a4-save" disabled={saving || !ready} onClick={save}><ArrowDownToLine size={18}/>{saving ? 'Создаём…' : 'Сохранить PNG'}</button>
      <button type="button" className="a4-restart" onClick={restart ?? next} aria-label="Посмотреть сначала"><RotateCcw size={19}/><span>Сначала</span></button>
    </div><span className="a4-save-status" role="status">{status}</span>
  </div>}>
    <div className={`a4-postcard ${ready ? 'a4-card-ready' : ''}`}>
      {!ready && <span className="a4-card-loading" role="status">Готовим открытку…</span>}
      <canvas ref={canvas} width="1080" height="1440" role="img" aria-label={`Между нами, ${data.year}. Спасибо за этот год. ${formatNumber(data.totalMessages)} сообщений, ${data.activeDays} дней на связи, ${data.circles.count} кружочков. По ${formatDate(data.endDate)}.`}/>
    </div>
  </Scene>;
}

export function ActFour(props: SceneGroupProps & { index?: number }) {
  switch (props.index ?? props.sceneId ?? props.scene) {
    case 13: return <MonthArc {...props}/>;
    case 14: return <Quotes {...props}/>;
    case 15: return <Letter {...props}/>;
    case 16: return <Postcard {...props}/>;
    default: return null;
  }
}
