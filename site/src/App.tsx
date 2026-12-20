import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties, TouchEvent } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Maximize, Minimize, RotateCcw, X } from 'lucide-react';
import { ActOne } from './scenes/ActOne';
import { ActTwo } from './scenes/ActTwo';
import { ActThree } from './scenes/ActThree';
import { ActFour } from './scenes/ActFour';
import { chapters, palettes, storyNames } from './recap/story';
import type { RecapData } from './recap/types';
import demo from './data/recap.demo.json';

const data = demo as RecapData;
const groups = [ActOne, ActTwo, ActThree, ActFour];
const pad = (n: number) => String(n).padStart(2, '0');

function ConnectionMark({className = ''}:{className?:string}) {
  return <svg className={className} viewBox="0 0 56 36" fill="none" aria-hidden="true">
    <path d="M5 18C5 6 18 2 28 18S51 30 51 18 38 6 28 18 5 30 5 18Z" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    <path d="M9 10C14 5 22 8 28 18" stroke="#f7efe5" strokeOpacity=".65" strokeWidth="1.4" strokeLinecap="round"/>
  </svg>;
}

function initialScene() {
  const num = Number(new URLSearchParams(location.search).get('scene') || 1);
  return Number.isInteger(num) ? Math.min(storyNames.length, Math.max(1, num)) : 1;
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setReduced(media.matches);
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, []);
  return reduced;
}

function App() {
  const [index, setIndex] = useState(initialScene);
  const [menu, setMenu] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [direction, setDirection] = useState(1);
  const [serial, setSerial] = useState(0);
  const systemReducedMotion = useReducedMotion();
  const [motionPaused, setMotionPaused] = useState(false);
  const reducedMotion = systemReducedMotion || motionPaused;
  const touch = useRef<{x:number;y:number} | null>(null);
  const player = useRef<HTMLDivElement>(null);
  const menuDialog = useRef<HTMLElement>(null);
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const indexRef = useRef(index);
  indexRef.current = index;
  const chapter = Math.floor((index - 1) / 4);
  const Group = groups[chapter];
  const colors = palettes[index - 1];
  const style = {
    '--scene-bg': colors[0], '--scene-glow': colors[1], '--scene-ink': colors[2],
    '--scene-accent': colors[3], '--scene-accent2': colors[4],
  } as CSSProperties;
  const goto = useCallback((dest:number) => {
    const target = Math.max(1, Math.min(storyNames.length, dest));
    if (target === indexRef.current) { setMenu(false); return; }
    setDirection(target > indexRef.current ? 1 : -1);
    indexRef.current = target;
    setIndex(target); setSerial(n => n + 1); setMenu(false);
    const url = new URL(location.href);
    if (target === 1) url.searchParams.delete('scene'); else url.searchParams.set('scene', String(target));
    history.replaceState(null, '', url);
  }, []);
  const next = useCallback(() => goto(indexRef.current === storyNames.length ? 1 : indexRef.current + 1), [goto]);
  const prev = useCallback(() => goto(indexRef.current - 1), [goto]);

  useEffect(() => {
    const handle = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setMenu(false); return; }
      if (menu || (event.target instanceof Element && event.target.closest('input,textarea,select,video,[contenteditable],[data-no-swipe]'))) return;
      if (event.key === ' ' && event.target instanceof Element && event.target.closest('button')) return;
      if ((event.key === 'ArrowRight' && indexRef.current < storyNames.length) || (event.key === ' ' && indexRef.current < storyNames.length)) { event.preventDefault(); next(); }
      if (event.key === 'ArrowLeft') { event.preventDefault(); prev(); }
    };
    window.addEventListener('keydown', handle);
    return () => window.removeEventListener('keydown', handle);
  }, [menu, next, prev]);
  useEffect(() => {
    if (!menu) return;
    const dialog = menuDialog.current;
    if (!dialog) return;
    const controls = () => Array.from(dialog.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'));
    (dialog.querySelector<HTMLButtonElement>('button.selected') || controls()[0])?.focus();
    const trap = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const buttons = controls();
      const first = buttons[0], last = buttons[buttons.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
        event.preventDefault(); first.focus();
      }
    };
    document.addEventListener('keydown', trap);
    return () => { document.removeEventListener('keydown', trap); menuTrigger.current?.focus(); };
  }, [menu]);
  useEffect(() => {
    const update = () => setFullscreen(document.fullscreenElement === player.current);
    document.addEventListener('fullscreenchange', update);
    return () => document.removeEventListener('fullscreenchange', update);
  }, []);
  const toggleFullscreen = async () => {
    try { if (document.fullscreenElement) await document.exitFullscreen(); else await player.current?.requestFullscreen(); } catch { /* browser can deny fullscreen */ }
  };
  const touchStart = (event:TouchEvent) => {
    if ((event.target as Element).closest('button,input,textarea,select,video,[data-no-swipe]')) return;
    const point = event.touches[0]; touch.current = {x:point.clientX,y:point.clientY};
  };
  const touchEnd = (event:TouchEvent) => {
    const start=touch.current; touch.current=null;
    if (!start || menu) return;
    const point=event.changedTouches[0]; const dx=point.clientX-start.x,dy=point.clientY-start.y;
    if (Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy)*1.5) { if(dx<0) next(); else prev(); }
  };

  return (
    <main className={`recap-app ${reducedMotion ? 'motion-paused' : ''}`} style={style}>
      <div className="desktop-brand"><ConnectionMark className="brand-symbol"/><strong>Между<br/>нами<span>.</span></strong><small>ЛИЧНАЯ ИСТОРИЯ / {data.year}</small></div>
      <aside className="desktop-chapters" aria-label="Главы" inert={menu}>
        <p>ЧЕТЫРЕ ГЛАВЫ</p>
        {chapters.map((item, i) => <button key={item.title} onClick={() => goto(i*4+1)} aria-current={i===chapter?'step':undefined} className={i===chapter?'chapter-active':''}><span>{pad(i+1)}</span><div><b>{item.title}</b><small>{item.subtitle}</small></div></button>)}
      </aside>
      <div className="story-shell" ref={player} onTouchStart={touchStart} onTouchEnd={touchEnd} onTouchCancel={()=>{touch.current=null;}}>
        <div className="story-background" aria-hidden="true"><div className="atelier-light"/><div className="atelier-light atelier-light-secondary"/></div>
        <div className="story-top" inert={menu}>
          <div className="story-progress" aria-label="Истории">
            {storyNames.map((name,i)=><button key={name} onClick={()=>goto(i+1)} aria-label={`История ${i+1}: ${name}`} aria-current={index===i+1?'step':undefined} className={`progress-item ${i+1<index?'seen':''} ${i+1===index?'active':''}`}><span/></button>)}
          </div>
          <div className="story-meta"><span><ConnectionMark className="small-star"/> МЕЖДУ НАМИ</span><span aria-live="polite" aria-label={`История ${index} из ${storyNames.length}: ${storyNames[index-1]}`}>{pad(index)}<i> / </i>{storyNames.length}</span><button ref={menuTrigger} aria-label="Оглавление" aria-haspopup="dialog" aria-expanded={menu} onClick={()=>setMenu(true)}><BookOpen size={18}/></button></div>
        </div>
        <div className={`story-stage ${direction<0?'backwards':''}`} key={`${index}-${serial}`} inert={menu}>
          <Group index={index} scene={index} data={data} next={next} reducedMotion={reducedMotion}/>
        </div>
        <nav className="story-nav" aria-label="Навигация" inert={menu}>
          <button onClick={prev} disabled={index===1} aria-label="Предыдущая история"><ArrowLeft size={21}/></button>
          <span>{chapters[chapter].title} <small>{storyNames[index-1]}</small></span>
          <button onClick={next} aria-label={index===storyNames.length?'Сначала':'Следующая история'}>{index===storyNames.length?<RotateCcw size={20}/>:<ArrowRight size={21}/>}</button>
        </nav>
        {menu&&<section ref={menuDialog} className="story-menu" role="dialog" aria-modal="true" aria-label="Оглавление"><div className="menu-head"><h2>Наши истории</h2><button aria-label="Закрыть" onClick={()=>setMenu(false)}><X/></button></div><button className="motion-toggle" type="button" aria-pressed={reducedMotion} disabled={systemReducedMotion} onClick={()=>setMotionPaused(v=>!v)}><span>Уменьшить движение</span><strong>{systemReducedMotion?'Система':motionPaused?'Вкл.':'Выкл.'}</strong></button><div className="menu-scroll">{chapters.map((ch,c)=><div className="menu-chapter" key={ch.title}><h3>{pad(c+1)} / {ch.title}</h3>{storyNames.slice(c*4,c*4+4).map((name,i)=><button key={name} onClick={()=>goto(c*4+i+1)} aria-current={index===c*4+i+1?'step':undefined} className={index===c*4+i+1?'selected':''}><span>{pad(c*4+i+1)}</span>{name}<ArrowRight size={15}/></button>)}</div>)}</div></section>}
      </div>
      <aside className="desktop-caption" inert={menu}><ConnectionMark className="caption-orb"/><small>ГЛАВА {pad(chapter+1)} / 04</small><h2>{chapters[chapter].title}</h2><p>{chapters[chapter].subtitle}</p><div className="desktop-index">{pad(index)}<span> / 16</span></div><button onClick={toggleFullscreen}>{fullscreen?<Minimize size={17}/>:<Maximize size={17}/>}<span>{fullscreen?'Выйти из полноэкранного':'Во весь экран'}</span></button><span className="keyboard-hint">← → &nbsp; листай истории</span></aside>
      <footer className="desktop-bottom">Только для двоих <span>·</span> {data.year}</footer>
    </main>
  );
}

export default App;
