import { useState } from 'react';
import { Scene, Count, formatDate, formatNumber } from '../recap/ui';
import type { SceneGroupProps } from '../recap/types';
import './act-two.css';

const clockLabel = (hour: number) => String(hour).padStart(2, '0') + ':00';
const point = (angle:number, r:number) => [160+Math.cos(angle)*r,160+Math.sin(angle)*r] as const;

function HoursScene({data,reducedMotion}:SceneGroupProps) {
  const top = data.hours.reduce((best,n,i)=>n>data.hours[best]?i:best,0);
  const [selected,setSelected] = useState(top);
  const max = Math.max(1,...data.hours);
  const ratio = Math.round(100*(data.hours[selected]||0)/Math.max(1,data.totalMessages));
  return <Scene className="act2 hours-scene" eyebrow="05 / В какое время мы на связи" title={<>У нас свои<br/><em>часы общения.</em></>} foot={<p><b>{clockLabel(top)}–{clockLabel((top+1)%24)}</b> — самый разговорчивый час по местному времени. Нажми на кольцо, чтобы посмотреть другие часы.</p>}>
    <div className="hours-art" data-no-swipe="true">
      <svg viewBox="0 0 320 320" className="clock-chart" aria-label="Количество сообщений по часам">
        <defs>
          <linearGradient id="clock-rim" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f3cf9b"/><stop offset=".23" stopColor="#807087"/><stop offset=".62" stopColor="#2b243b"/><stop offset="1" stopColor="#b8a2ff"/></linearGradient>
          <radialGradient id="clock-dial" cx=".28" cy=".2" r=".92"><stop stopColor="#625168"/><stop offset=".4" stopColor="#332b42"/><stop offset="1" stopColor="#171321"/></radialGradient>
          <linearGradient id="clock-mark" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#dcd1ff"/><stop offset="1" stopColor="#8573b9"/></linearGradient>
          <linearGradient id="clock-active" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff3da"/><stop offset=".48" stopColor="#f3cf9b"/><stop offset="1" stopColor="#b58669"/></linearGradient>
          <radialGradient id="clock-center" cx=".25" cy=".14" r=".95"><stop stopColor="#514457"/><stop offset="1" stopColor="#211a2c"/></radialGradient>
          <filter id="clock-depth" x="-25%" y="-25%" width="150%" height="150%"><feDropShadow dx="0" dy="7" stdDeviation="5" floodColor="#09060f" floodOpacity=".65"/></filter>
        </defs>
        <circle cx="160" cy="165" r="150" fill="#100d18"/>
        <circle cx="160" cy="160" r="151" fill="url(#clock-rim)" filter="url(#clock-depth)"/>
        <circle cx="160" cy="160" r="145" fill="url(#clock-dial)" stroke="#ffffff44" strokeWidth="1"/>
        <g className="clock-sweep" aria-hidden="true" pointerEvents="none">
          <path d="M160 12 A148 148 0 0 1 270 61" fill="none" stroke="#f3cf9b" strokeWidth="1.8" strokeLinecap="round" opacity=".8"/>
          <circle cx="270" cy="61" r="2.4" fill="#fff1d2"/>
        </g>
        <circle cx="160" cy="160" r="98" fill="none" stroke="#ffffff20"/>
        <circle cx="160" cy="160" r="94" fill="none" stroke="#ffffff17" strokeDasharray="1 5"/>
        <circle cx="160" cy="163" r="70" fill="#100c19" opacity=".8"/>
        <circle cx="160" cy="160" r="70" fill="url(#clock-center)" stroke="url(#clock-rim)" strokeWidth="1.5"/>
        {data.hours.slice(0,24).map((count,h)=>{
          const angle=h*Math.PI/12-Math.PI/2;
          const a=point(angle,104), b=point(angle,106+37*count/max);
          const hit=point(angle,124);
          const isSelected=h===selected;
          return <g key={h} className={`clock-segment ${isSelected?'chosen':''}`} role="button" tabIndex={0} aria-label={`${clockLabel(h)}: ${formatNumber(count)} сообщений`} aria-pressed={isSelected} onClick={()=>setSelected(h)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setSelected(h);}}}>
            <line x1={a[0]} y1={a[1]+2} x2={b[0]} y2={b[1]+2} stroke="#100c19" strokeWidth={isSelected?13:9} strokeLinecap="round" opacity=".85"/>
            <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={isSelected||h===top?'url(#clock-active)':'url(#clock-mark)'} strokeWidth={isSelected?11:7} strokeLinecap="round" opacity={isSelected?1:.83} style={{animationDelay:reducedMotion?'0ms':`${h*19}ms`}}/>
            <circle cx={hit[0]} cy={hit[1]} r="15" fill="transparent"/>
          </g>;
        })}
        {[0,6,12,18].map(h=>{const a=point(h*Math.PI/12-Math.PI/2,84);return <text key={h} x={a[0]} y={a[1]+4} textAnchor="middle" fill="#d6c6d9" fontSize="10" fontWeight="600">{String(h).padStart(2,'0')}</text>})}
        <text x="160" y="146" textAnchor="middle" className="clock-hour">{clockLabel(selected)}</text>
        <text x="160" y="176" textAnchor="middle" className="clock-count">{formatNumber(data.hours[selected]||0)}</text>
        <text x="160" y="192" textAnchor="middle" className="clock-caption">СООБЩЕНИЙ</text>
      </svg>
      <div className="clock-range">
        <span>00</span><input aria-label="Выбрать час" type="range" min="0" max="23" value={selected} onChange={e=>setSelected(Number(e.target.value))}/><span>23</span>
      </div>
      <div className="clock-detail"><span>{ratio}% всех сообщений</span><span>{selected===top?'★ ПИК АКТИВНОСТИ':'ВЫБРАННЫЙ ЧАС'}</span></div>
    </div>
  </Scene>;
}

function PeakScene({data,reducedMotion}:SceneGroupProps) {
  const peak = data.peakDay;
  const average = data.totalMessages/Math.max(1,data.activeDays);
  const mult=(peak.count/Math.max(1,average)).toLocaleString('ru-RU',{maximumFractionDigits:1});
  const normalRatio = Math.min(1,average/Math.max(1,peak.count));
  return <Scene className="act2 peak-scene" eyebrow="06 / День, который не затихал" title={<>А однажды<br/>мы <em>разговорились.</em></>} foot={<p>В {mult} раза больше среднего числа сообщений за активный день. Рекорд за весь период итогов.</p>}>
    <div className="peak-art">
      <div className="peak-sculpture">
        <div className="peak-ring" aria-hidden="true"/>
        <div className="peak-plaque">
          <div className="peak-engraving"><span>ЛИЧНЫЙ РЕКОРД</span><span>01</span></div>
          <div className="peak-date">{formatDate(peak.date)}</div>
          <div className="peak-number"><Count value={peak.count} reducedMotion={reducedMotion}/><span>сообщений за день</span></div>
          <div className="peak-comparison" aria-label="Сравнение со средним активным днём">
            <div><span>Обычный день</span><b>{formatNumber(Math.round(average))}</b></div><i><em style={{width:normalRatio*100+'%'}}/></i>
            <div><span>День-рекорд</span><b>{formatNumber(peak.count)}</b></div><i><em style={{width:'100%'}}/></i>
          </div>
        </div>
      </div>
    </div>
  </Scene>;
}

function WordsScene({data}:SceneGroupProps) {
  const [tab,setTab]=useState(0);
  const all=[{name:'Вместе',words:data.words},...data.participantWords];
  const words=(all[tab]?.words||[]).slice(0,4);
  const top=words[0];
  return <Scene className="act2 words-scene" eyebrow="07 / Наш маленький словарь" title={<>Наши любимые<br/><em>слова.</em></>} foot={<p>Частые содержательные слова: объединены словоформы, исключены слова-связки, междометия и дежурные приветствия.</p>}>
    <div className="words-art" data-no-swipe="true">
      <div className="words-tabs" role="group" aria-label="Чей словарь">{all.map((item,i)=><button key={i} onClick={()=>setTab(i)} aria-pressed={tab===i} className={tab===i?'on':''}>{item.name}</button>)}</div>
      {top?<div className="word-board" key={tab}>
        <div className="word-main"><span className="word-rank">01 / САМОЕ ЧАСТОЕ</span><div className="word-rays" aria-hidden="true"/><strong aria-label={top.word} style={{'--letters':String(Math.max(2,top.word.length))} as import('react').CSSProperties}>{Array.from(top.word.toLocaleUpperCase('ru')).map((letter,i)=><span aria-hidden="true" key={i} style={{animationDelay:`${i*65}ms`}}>{letter===' '?'\u00a0':letter}</span>)}</strong><span className="word-frequency"><b>{formatNumber(top.count)}</b> раз</span></div>
        <div className="word-secondary">{words.slice(1).map((item,i)=><div className="word-row" key={item.word}><span className="word-rank">{String(i+2).padStart(2,'0')}</span><span>{item.word}</span><b>{formatNumber(item.count)}</b><i aria-hidden="true" style={{width:item.count/Math.max(1,top.count)*100+'%'}}/></div>)}</div>
      </div>:<div className="word-empty">Нет данных для словаря.</div>}
    </div>
  </Scene>;
}

function EmojiGlyph({emoji}:{emoji:string}) {
  if(emoji.replace(/\uFE0F/g,'')==='❤')return <span className="reaction-heart" aria-hidden="true">♥</span>;
  return <span className="reaction-emoji" aria-hidden="true">{emoji}</span>;
}

function EmojiScene({data,reducedMotion}:SceneGroupProps) {
  const list=data.reactions.filter(x=>x.emoji&&x.emoji!=='custom emoji').slice(0,3);
  const [revealed,setRevealed]=useState(false);
  const [chosen,setChosen]=useState<string|null>(null);
  const favorite=list[0];
  const choices=[...list].reverse();
  return <Scene className="act2 emoji-scene" eyebrow="08 / Реакции" title={<>Какой знак<br/><em>победил?</em></>} foot={<p>Угадай самую частую стандартную реакцию. Это именно реакции на сообщения, а не эмодзи внутри текста.</p>}>
    <div className="emoji-art" data-no-swipe="true">
      <div className={`emoji-machine ${revealed?'revealed':''}`}>
        <div className="machine-header"><span>РЕАКЦИЯ ГОДА</span><span>08</span></div>
        <div className="emoji-window"><div className="emoji-orbit" aria-hidden="true"/><div className="emoji-plinth" aria-hidden="true"/><div className="emoji-capsule" key={revealed?'reveal':'closed'}>{revealed&&favorite?<span className="emoji-reveal"><EmojiGlyph emoji={favorite.emoji}/></span>:<span className="emoji-question">?</span>}</div><div className="emoji-result">{revealed&&favorite?<><strong className="emoji-number"><Count value={favorite.count} reducedMotion={reducedMotion}/></strong><span className="emoji-label">РЕАКЦИЙ</span></>:<span className="emoji-label">ВЫБЕРИ СВОЙ ВАРИАНТ</span>}</div></div>
        <div className="machine-base"><span className="machine-dot"/><span>{revealed&&chosen?(chosen===favorite?.emoji?'УГАДАЛИ!':'ВОТ И ОТВЕТ'):'ОТКРОЙ СЮРПРИЗ'}</span></div>
      </div>
      <div className="emoji-choices" role="group" aria-label="Выбрать реакцию">{choices.map(item=><button key={item.emoji} className={revealed&&item.emoji===favorite?.emoji?'choice-winner':''} disabled={revealed} aria-label={`Выбрать ${item.emoji}`} onClick={()=>{setChosen(item.emoji);setRevealed(true);}}><EmojiGlyph emoji={item.emoji}/></button>)}</div>
      <button className="emoji-skip" onClick={()=>{if(revealed){setChosen(null);setRevealed(false);}else setRevealed(true);}}>{revealed?'Угадать ещё раз':'Показать ответ'}</button>
    </div>
  </Scene>;
}

export function ActTwo(props:SceneGroupProps) {
  switch(props.scene) {
    case 5:return <HoursScene {...props}/>;
    case 6:return <PeakScene {...props}/>;
    case 7:return <WordsScene {...props}/>;
    default:return <EmojiScene {...props}/>;
  }
}
