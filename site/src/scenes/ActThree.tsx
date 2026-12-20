import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, Film, Image as ImageIcon, Pause, Play, Sparkles, Sticker, VolumeX, X } from 'lucide-react';
import type { RecapData, SceneGroupProps } from '../recap/types';
import { Scene, formatNumber, formatDuration, formatDate } from '../recap/ui';
import './act-three.css';

type StickerEntry = RecapData['stickers']['top'][number];
type CircleEntry = RecapData['circles']['clips'][number];

function StickerFace({ item }: { item: StickerEntry }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="a3-sticker-face">
      {item.src && !failed ? (
        <img src={item.src} alt={item.emoji ? `Стикер ${item.emoji}` : 'Стикер из переписки'} draggable={false} onError={() => setFailed(true)} />
      ) : (
        <>
          <span className="a3-sticker-emoji">{item.emoji || <Sticker size={56} strokeWidth={1.2} />}</span>
          <small>{item.emoji ? 'Эмодзи стикера' : 'Нет изображения'}</small>
        </>
      )}
    </div>
  );
}

function StickersScene({ data, reducedMotion }: SceneGroupProps) {
  const { count, top } = data.stickers;
  const [selected, setSelected] = useState(0);
  const pointer = useRef<number | null>(null);
  const dragged = useRef(false);
  const n = top.length;
  const move = (delta: number) => { if (n > 1) setSelected(i => (i + delta + n) % n); };
  const display = n > 2 ? [-1, 0, 1] : n === 2 ? [0, 1] : n === 1 ? [0] : [];
  return (
    <Scene className="a3-scene a3-stickers" eyebrow="09 / НАШ ОТДЕЛЬНЫЙ ЯЗЫК" title={<>Слова? Иногда<br />хватало стикера.</>} foot={<p className="a3-foot-note">{n > 0 ? 'Покрути витрину и вспомни знакомые эмоции.' : 'Количество стикеров из переписки.'}</p>}>
      <div className={`a3-layout a3-sticker-layout${reducedMotion ? ' a3-still' : ''}`} data-no-swipe="true">
        <div className="a3-counter a3-counter-sticker"><strong>{formatNumber(count)}</strong><span>стикеров за год</span></div>
        <div className="a3-stage a3-sticker-stage" onPointerDown={e => { pointer.current = e.clientX; dragged.current = false; }} onPointerUp={e => { if (pointer.current !== null && Math.abs(e.clientX - pointer.current) > 30) { dragged.current = true; move(e.clientX > pointer.current ? -1 : 1); } pointer.current = null; }} onPointerCancel={() => { pointer.current = null; }}>
          <div className="a3-display-orbit" aria-hidden="true"><i /><i /><i /></div>
          <div className="a3-display-plinth" aria-hidden="true" />
          {n > 0 ? (
            <div className="a3-sticker-deck">
              {display.map(offset => {
                const i = (selected + offset + n) % n;
                const current = offset === 0;
                return (
                  <button key={i} type="button" className={`a3-sticker-card a3-sticker-slot-${offset + 1}${current ? ' is-selected' : ''}`} aria-pressed={current} aria-label={`Стикер №${i + 1}, ${formatNumber(top[i].count)} отправлений`} onClick={e => { if (!dragged.current || e.detail === 0) setSelected(i); dragged.current = false; }}>
                    <span className="a3-card-kicker">№ {String(i + 1).padStart(2, '0')}<i aria-hidden="true" /></span>
                    <StickerFace key={i} item={top[i]} />
                    <span className="a3-card-count">{formatNumber(top[i].count)} ×</span>
                  </button>
                );
              })}
            </div>
          ) : <div className="a3-empty-sticker"><Sticker size={72} strokeWidth={1} /><span>Отдельные стикеры недоступны</span></div>}
        </div>
        {n > 0 && <div className="a3-nav" aria-label="Витрина стикеров">
          <button type="button" onClick={() => move(-1)} disabled={n < 2} aria-label="Предыдущий стикер"><ChevronLeft size={23} /></button>
          <div className="a3-nav-status" aria-live="polite"><strong>{selected + 1} / {n}</strong><span>самые частые</span></div>
          <button type="button" onClick={() => move(1)} disabled={n < 2} aria-label="Следующий стикер"><ChevronRight size={23} /></button>
        </div>}
      </div>
    </Scene>
  );
}

// Windowed reel: only the visible subset receives a video source.
function MontageVideo({ clip, active, index }: { clip: CircleEntry; active: boolean; index: number }) {
  const tile = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const node = tile.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') { setVisible(true); return; }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting && entry.intersectionRatio > .08), { threshold: [.08, .3], root: node.closest('.a3-film-lane') });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const node = video.current;
    if (!node || !visible || failed) return;
    node.src = clip.src;
    return () => {
      node.pause();
      node.removeAttribute('src');
      node.load();
    };
  }, [visible, failed, clip.src]);
  useEffect(() => {
    const node = video.current;
    if (!node) return;
    if (!visible || !active) { node.pause(); return; }
    node.muted = true;
    const play = () => { void node.play().catch(() => { /* browser can deny autoplay; poster remains */ }); };
    play();
    node.addEventListener('loadeddata', play);
    return () => { node.removeEventListener('loadeddata', play); node.pause(); };
  }, [visible, active, failed]);
  return <div ref={tile} className="a3-film-tile" data-circle-id={clip.id}>
    <div className="a3-film-circle">
      {visible && !failed ? <video ref={video} poster={clip.poster} preload="metadata" muted playsInline loop onError={() => setFailed(true)} aria-label={'Кружок ' + (index + 1)} /> :
        clip.poster && !failed ? <img src={clip.poster} alt="" loading="lazy" /> : <span className="a3-film-placeholder"><Film size={24} />{failed && <small>Недоступен</small>}</span>}
    </div>
    <span className="a3-film-frame-no">{String(index + 1).padStart(3, '0')}</span>
  </div>;
}

type FilmEntry = { clip: CircleEntry; index: number };
const mod = (value: number, count: number) => ((value % count) + count) % count;
function FilmLane({ entries, direction, running, active, jump }: { entries: FilmEntry[]; direction: 1 | -1; running: boolean; active: boolean; jump: number }) {
  const lane = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const phase = useRef(0);
  const renderedBase = useRef(0);
  const priorJump = useRef(jump);
  const [base, setBase] = useState(0);
  const [size, setSize] = useState({ width: 280, pitch: 106 });
  const slots = Math.ceil(size.width / size.pitch) + 2;
  const short = entries.length <= Math.ceil(size.width / size.pitch);
  useLayoutEffect(() => {
    const el = lane.current;
    if (!el) return;
    const resize = () => {
      const { width, height } = el.getBoundingClientRect();
      if (width > 0 && height > 0) setSize({ width, pitch: Math.max(50, Math.min(172, Math.floor(width / 2.45), Math.floor(height - 34))) });
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const draw = () => {
    if (track.current) track.current.style.transform = 'translate3d(' + ((renderedBase.current - phase.current) * size.pitch) + 'px,0,0)';
  };
  useLayoutEffect(() => { renderedBase.current = base; draw(); }, [base, size.pitch]);
  useLayoutEffect(() => {
    if (jump === priorJump.current) return;
    phase.current += (jump - priorJump.current) * direction;
    priorJump.current = jump;
    setBase(Math.floor(phase.current));
    draw();
  }, [jump, direction, size.pitch]);
  useEffect(() => {
    if (!running || short) return;
    let raf = 0, last = 0, alive = true;
    const tick = (now: number) => {
      if (!alive) return;
      if (last) {
        phase.current += direction * Math.min(now - last, 60) * .00034;
        const nextBase = Math.floor(phase.current);
        if (nextBase !== renderedBase.current) setBase(nextBase);
        draw();
      }
      last = now;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { alive = false; cancelAnimationFrame(raf); };
  }, [running, short, direction, size.pitch]);
  return <div className={'a3-film-lane' + (short ? ' a3-film-short' : '')} ref={lane} style={{'--film-pitch': size.pitch + 'px'} as CSSProperties}>
    {short ? <div className="a3-film-track a3-film-track-static">
      {entries.map(({ clip, index }) => <MontageVideo key={clip.id} clip={clip} active={active} index={index} />)}
    </div> : <div className="a3-film-track" ref={track}>
      {Array.from({length: slots + 1}, (_, offset) => {
        const logical = base + offset - 1;
        const entry = entries[mod(logical * direction, entries.length)];
        return <div className="a3-film-slot" key={logical} style={{left: (offset - 1) * size.pitch}}>
          <MontageVideo clip={entry.clip} active={active} index={entry.index} />
        </div>;
      })}
    </div>}
  </div>;
}

function CirclesScene({ data, reducedMotion }: SceneGroupProps) {
  const { count, seconds, clips, durationKnownCount } = data.circles;
  const all = (data.circles as typeof data.circles & {all?: CircleEntry[]}).all;
  const source = all?.length ? all : clips;
  const [paused, setPaused] = useState(reducedMotion);
  const [onscreen, setOnscreen] = useState(false);
  const [pageVisible, setPageVisible] = useState(() => !document.hidden);
  const [jump, setJump] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') { setOnscreen(true); return; }
    const observer = new IntersectionObserver(([entry]) => setOnscreen(entry.isIntersecting), {threshold: .05});
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const change = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', change);
    return () => document.removeEventListener('visibilitychange', change);
  }, []);
  useEffect(() => { if (reducedMotion) setPaused(true); }, [reducedMotion]);
  const entries = source.map((clip, index) => ({clip,index}));
  const first = entries.filter((_, i) => i % 2 === 0), second = entries.filter((_, i) => i % 2 === 1);
  const active = !paused && onscreen && pageVisible;
  const running = active && !reducedMotion;
  return <Scene className="a3-scene a3-circles" eyebrow="10 / НАШ ОТДЕЛЬНЫЙ ЯЗЫК" title={<>Наш личный<br />мини-сериал.</>} foot={<p className="a3-foot-note">{source.length ? 'Маленькие видео из нашей переписки. Звук выключен.' : 'Длительность и количество по экспорту.'}</p>}>
    <div className={'a3-layout a3-circles-layout' + (reducedMotion ? ' a3-still' : '')} data-no-swipe="true">
      <div className="a3-circle-stats"><div><strong>{formatNumber(count)}</strong><span>кружочков</span></div><div><strong>{seconds < 60 ? seconds + ' сек' : formatDuration(seconds)}</strong><span>{durationKnownCount < count ? 'длительность ' + formatNumber(durationKnownCount) + ' из ' + formatNumber(count) : 'общая длительность'}</span></div></div>
      <div className="a3-film-stage" ref={stage} data-total-clips={source.length}>
        <div className="a3-film-heading"><span><i /> НАШ АРХИВ / {data.year}</span><span>{source.length === count ? 'ВСЕ ' + formatNumber(source.length) : 'ВЫБРАНО ' + formatNumber(source.length) + ' ИЗ ' + formatNumber(count)}</span></div>
        {source.length ? <div className={'a3-film-reels' + (!second.length ? ' a3-film-single' : '')}>
          <FilmLane entries={first} direction={1} active={active} running={running} jump={jump} />
          {!!second.length && <FilmLane entries={second} direction={-1} active={active} running={running} jump={jump} />}
        </div> : <div className="a3-film-empty"><Film size={46} /><span>Видео ещё не выбраны</span></div>}
        <div className="a3-film-bottom"><span><i className={active ? 'a3-film-live' : ''} aria-hidden="true" />{active ? 'ВОСПРОИЗВОДИТСЯ' : 'ПАУЗА'}</span><VolumeX size={15} /></div>
      </div>
      {source.length > 0 && <div className="a3-film-controls">
        <button type="button" onClick={() => setJump(v => v - 3)} disabled={source.length < 8} aria-label="Предыдущие кружки"><ChevronLeft size={22} /></button>
        <button type="button" className="a3-film-toggle" onClick={() => setPaused(v => !v)} aria-label={paused ? 'Включить воспроизведение' : 'Приостановить воспроизведение'}>{paused ? <Play size={16} fill="currentColor" /> : <Pause size={16} fill="currentColor" />}{paused ? 'Продолжить' : 'Пауза'}</button>
        <button type="button" onClick={() => setJump(v => v + 3)} disabled={source.length < 8} aria-label="Следующие кружки"><ChevronRight size={22} /></button>
      </div>}
    </div>
  </Scene>;
}

function PhotoCard({ src, alt = 'Выбранное фото из переписки', thumb = false }: { src: string; alt?: string; thumb?: boolean }) {
  const [failed, setFailed] = useState(false);
  return failed ? <div className="a3-photo-missing"><ImageIcon size={28} strokeWidth={1.3} />{!thumb && <span>Фото недоступно</span>}</div> : <img src={src} alt={alt} loading={thumb ? 'lazy' : 'eager'} draggable={false} onError={() => setFailed(true)} />;
}

function MediaScene({ data, reducedMotion }: SceneGroupProps) {
  const { photos, videos, voice, voiceSeconds, photosSelected } = data.media;
  const [selected, setSelected] = useState(0);
  const pointer = useRef<number | null>(null);
  const n = photosSelected.length;
  const photo = photosSelected[selected];
  const move = (delta: number) => { if (n > 1) setSelected(i => mod(i + delta, n)); };
  const page = Math.floor(selected / 4) * 4;
  return <Scene className="a3-scene a3-media" eyebrow="11 / НАШ ОТДЕЛЬНЫЙ ЯЗЫК" title={<>Моменты,<br />которые остались.</>} foot={<p className="a3-foot-note">{photo ? 'Листай наш маленький фотоальбом.' : 'Сюда можно добавить любимые кадры.'}</p>}>
    <div className={'a3-layout a3-media-layout' + (reducedMotion ? ' a3-still' : '')} data-no-swipe="true">
      <div className="a3-album">
        <div className="a3-album-heading"><span>МЕЖДУ НАМИ / {data.year}</span><Sparkles size={16} strokeWidth={1.4} /></div>
        <div className="a3-album-hero" onPointerDown={e => {pointer.current = e.clientX;}} onPointerUp={e => {if (pointer.current !== null && Math.abs(e.clientX - pointer.current) > 30) move(e.clientX > pointer.current ? -1 : 1); pointer.current = null;}} onPointerCancel={() => {pointer.current = null;}}>
          <div className="a3-album-photo" key={photo?.src || 'none'}>
            {photo ? <PhotoCard src={photo.src} alt={'Фото ' + (selected + 1) + ' из альбома'} /> : <div className="a3-photo-missing"><ImageIcon size={52} /><span>Нет выбранного фото</span></div>}
          </div>
          <div className="a3-album-corners" aria-hidden="true"><i /><i /><i /><i /></div>
        </div>
        <div className="a3-album-caption"><span>{photo ? /^\d{4}-\d{2}-\d{2}$/.test(photo.label) && Number.isFinite(Date.parse(photo.label)) ? formatDate(photo.label) : 'Один из наших дней' : 'Наши фотографии'}</span><strong>{n ? String(selected + 1).padStart(2,'0') + ' / ' + String(n).padStart(2,'0') : '—'}</strong></div>
        {n > 1 && <div className="a3-album-thumbs" role="group" aria-label="Фотографии альбома">
          {photosSelected.slice(page,page + 4).map((item,i) => <button key={item.id} type="button" className={selected === page + i ? 'is-selected' : ''} aria-label={'Фото ' + (page + i + 1)} aria-pressed={selected === page + i} onClick={() => setSelected(page + i)}><PhotoCard src={item.src} alt="" thumb /></button>)}
        </div>}
      </div>
      {n > 1 && <div className="a3-album-controls"><button type="button" aria-label="Предыдущее фото" onClick={() => move(-1)}><ArrowLeft size={20}/></button><span>ЛИСТАЙ АЛЬБОМ</span><button type="button" aria-label="Следующее фото" onClick={() => move(1)}><ArrowRight size={20}/></button></div>}
      <div className="a3-album-stats"><span><strong>{formatNumber(photos)}</strong> фото</span><span><strong>{formatNumber(videos)}</strong> видео</span><span><strong>{formatNumber(voice)}</strong> {voice % 10 === 1 && voice % 100 !== 11 ? 'голосовое' : 'голосовых'}{voiceSeconds > 0 && <small> · {formatDuration(voiceSeconds)}</small>}</span></div>
    </div>
  </Scene>;
}

function QuizScene({ data, reducedMotion }: SceneGroupProps) {
  const { question, options, correct, explanation } = data.quiz;
  const [answer, setAnswer] = useState<number | null>(null);
  const hasQuiz = !!question && options.length > 0 && correct >= 0 && correct < options.length;
  return <Scene className="a3-scene a3-quiz" eyebrow="12 / НАШ ОТДЕЛЬНЫЙ ЯЗЫК" title={<>Проверим<br />твою память?</>} foot={<p className="a3-foot-note">{hasQuiz ? answer === null ? 'Выбери вариант ответа.' : 'Ещё один маленький факт из нашего года.' : 'Вопрос не сформирован по данным.'}</p>}>
    <div className={`a3-layout a3-quiz-layout${reducedMotion ? ' a3-still' : ''}`} data-no-swipe="true">
      {hasQuiz ? <>
        <div className="a3-quiz-question"><span className="a3-quiz-tag"><Sparkles size={14} /> ВОПРОС ГОДА</span><strong>{question}</strong><span className="a3-quiz-question-mark" aria-hidden="true">?</span></div>
        <div className="a3-quiz-options" role="group" aria-label="Варианты ответа">
          {options.map((option, i) => <button type="button" key={i} className={`a3-quiz-option${answer !== null && i === correct ? ' is-correct' : ''}${answer === i && i !== correct ? ' is-wrong' : ''}`} disabled={answer !== null} onClick={() => setAnswer(i)}>
            <span className="a3-option-letter">{String.fromCharCode(65 + i)}</span><strong>{option}</strong><span className="a3-option-icon">{answer !== null && i === correct ? <Check size={19} /> : answer === i ? <X size={19} /> : <ArrowRight size={18} />}</span>
          </button>)}
        </div>
        <div className={`a3-quiz-result${answer === null ? ' is-waiting' : ''}`} aria-live="polite">
          {answer === null ? <span>Один вопрос. Один точный ответ.</span> : <><strong>{answer === correct ? 'Точно!' : 'Вот как было!'}</strong><span>{explanation || options[correct]}</span></>}
        </div>
      </> : <div className="a3-quiz-question"><strong>Пока без вопроса</strong><span>Нет проверенного факта для викторины.</span></div>}
    </div>
  </Scene>;
}

export function ActThree(props: SceneGroupProps) {
  switch (props.scene) {
    case 9: return <StickersScene {...props} />;
    case 10: return <CirclesScene {...props} />;
    case 11: return <MediaScene {...props} />;
    case 12: return <QuizScene {...props} />;
    default: return null;
  }
}

