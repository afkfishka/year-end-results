import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

export function formatNumber(value: number) {
  return new Intl.NumberFormat('ru-RU').format(value);
}

export function formatDate(date: string) {
  const parsed = new Date(date.slice(0, 10) + 'T12:00:00');
  if (!Number.isFinite(parsed.getTime())) return date;
  return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).format(parsed);
}

export function formatDuration(seconds: number) {
  if (seconds < 60) return `${formatNumber(Math.floor(seconds))} сек`;
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  return hours ? `${formatNumber(hours)} ч ${minutes % 60} мин` : `${minutes} мин`;
}

export function Count({ value, reducedMotion = false, className }: { value: number; reducedMotion?: boolean; className?: string }) {
  const [shown, setShown] = useState(reducedMotion ? value : 0);
  const valueRef = useRef(value);
  valueRef.current = value;
  useEffect(() => {
    if (reducedMotion) { setShown(value); return; }
    let raf = 0;
    let start = performance.now();
    const draw = (now: number) => {
      const progress = Math.min(1, Math.max(0, (now - start) / 1080));
      setShown(Math.round(value * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) raf = requestAnimationFrame(draw);
    };
    const settle = () => { if (document.hidden) { cancelAnimationFrame(raf); setShown(valueRef.current); } };
    if (document.hidden) setShown(value);
    else { start = performance.now(); raf = requestAnimationFrame(draw); }
    document.addEventListener('visibilitychange', settle);
    return () => { cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', settle); };
  }, [value, reducedMotion]);
  return <span className={className} aria-label={formatNumber(value)}>{formatNumber(shown)}</span>;
}

type SceneProps = {
  eyebrow: string;
  title: ReactNode;
  foot?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function Scene({ eyebrow, title, foot, children, className = '' }: SceneProps) {
  return (
    <article className={`recap-scene ${className}`}>
      <header className="scene-head">
        <p className="scene-eyebrow"><span className="eyebrow-line" aria-hidden="true"/>{eyebrow}</p>
        <h1 className="scene-title">{title}</h1>
      </header>
      <div className="scene-art">{children}</div>
      <footer className="scene-tail">{foot}</footer>
    </article>
  );
}
