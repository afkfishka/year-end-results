import { useState } from 'react';
import type { CSSProperties } from 'react';
import { ArrowRight, MailOpen } from 'lucide-react';
import type { SceneProps } from '../recap/types';
import { Scene, Count, formatDate, formatNumber } from '../recap/ui';
import RecapRibbon from '../three/RecapRibbon';
import './act-one.css';

type SceneGroupProps = SceneProps & { index: number };

function Letter({ data, next, reducedMotion }: SceneProps) {
  const [opened, setOpened] = useState(false);
  return (
    <Scene eyebrow="01 / МЫ НА СВЯЗИ" title={<>Тебе пришло<br/>необычное письмо.</>} className="act-one act-one-letter" foot={<span>Внутри — то, что мы успели рассказать друг другу.</span>}>
      <div className={`a1-stage a1-letter-stage ${opened ? 'a1-opened' : ''} ${reducedMotion ? 'a1-static' : ''}`}>
        <button type="button" className="a1-letter-hit" tabIndex={-1} data-no-swipe="true" aria-label={opened ? 'Читать дальше' : 'Открыть конверт'} onClick={() => opened ? next() : setOpened(true)}>
          <svg className="a1-letter-art" viewBox="0 0 360 320" aria-hidden="true">
            <defs>
              <linearGradient id="a1-case" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#9b86b1"/><stop offset=".31" stopColor="#51435e"/><stop offset=".76" stopColor="#31283e"/><stop offset="1" stopColor="#1f192d"/></linearGradient>
              <linearGradient id="a1-fold" x1="0" y1="0" x2=".8" y2="1"><stop stopColor="#c5b3cf"/><stop offset=".32" stopColor="#736281"/><stop offset="1" stopColor="#3c3048"/></linearGradient>
              <linearGradient id="a1-bottom" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#786483"/><stop offset="1" stopColor="#2c233a"/></linearGradient>
              <linearGradient id="a1-paper" x1="0" y1="0" x2=".65" y2="1"><stop stopColor="#fff7eb"/><stop offset=".68" stopColor="#e9d8c9"/><stop offset="1" stopColor="#b29a90"/></linearGradient>
              <linearGradient id="a1-gold" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff1d2"/><stop offset=".38" stopColor="#e0b781"/><stop offset=".67" stopColor="#9b7049"/><stop offset="1" stopColor="#f3cf9b"/></linearGradient>
              <radialGradient id="a1-pool"><stop stopColor="#b8a2ff" stopOpacity=".17"/><stop offset="1" stopColor="#b8a2ff" stopOpacity="0"/></radialGradient>
              <filter id="a1-shadow" x="-.5" y="-.6" width="2" height="2.3"><feGaussianBlur stdDeviation="11"/></filter>
              <filter id="a1-contact" x="-.4" y="-.4" width="1.8" height="1.8"><feDropShadow dx="3" dy="5" stdDeviation="5" floodColor="#09060f" floodOpacity=".65"/></filter>
            </defs>
            <ellipse cx="180" cy="158" rx="176" ry="144" fill="url(#a1-pool)"/>
            <g fill="none" stroke="#f3cf9b" strokeOpacity=".19" strokeWidth=".8">
              <ellipse cx="180" cy="162" rx="150" ry="97" transform="rotate(-13 180 162)"/>
              <path d="M37 180 C77 92 250 64 327 122" strokeOpacity=".36"/>
            </g>
            <circle cx="37" cy="180" r="2.5" fill="#f3cf9b"/><circle cx="327" cy="122" r="2" fill="#b8a2ff"/>
            <ellipse cx="186" cy="259" rx="121" ry="12" fill="#050309" opacity=".8" filter="url(#a1-shadow)"/>
            <g className="a1-envelope-assembly">
              <rect x="41" y="119" width="278" height="139" rx="16" fill="#17121f" transform="translate(2 5)"/>
              <rect x="41" y="119" width="278" height="139" rx="15" fill="url(#a1-case)" stroke="#d7bbcf" strokeOpacity=".48"/>
              <path className="a1-open-flap" d="M44 121 L168 33 Q180 25 192 33 L316 121Z" fill="url(#a1-fold)" stroke="#d6bfcf" strokeOpacity=".55"/>
              <g className="a1-letter-sheet" filter="url(#a1-contact)">
                <rect x="72" y="105" width="216" height="139" rx="7" fill="url(#a1-paper)"/>
                <rect x="79" y="112" width="202" height="125" rx="4" fill="none" stroke="#967665" strokeOpacity=".55"/>
                <text x="180" y="140" textAnchor="middle" fill="#554459" fontSize="10" fontWeight="750" letterSpacing="3">МЕЖДУ НАМИ</text>
                <text x="180" y="178" textAnchor="middle" fill="#352a40" fontSize="36" fontWeight="750" letterSpacing="1">{data.year}</text>
                <path d="M159 190H201" stroke="#967665" strokeWidth=".7"/>
              </g>
              <path d="M42 126 Q42 120 48 120 L179 208 L312 120 Q318 120 318 127 L318 244 Q318 257 305 257H55Q42 257 42 244Z" fill="url(#a1-case)" stroke="#cbb2c8" strokeOpacity=".35"/>
              <path d="M44 250 L161 169 Q180 155 199 169 L316 250 Q313 257 305 257H55Q47 257 44 250Z" fill="url(#a1-bottom)" stroke="#bca0bf" strokeOpacity=".4"/>
              <path className="a1-closed-flap" d="M45 121 H315 L196 210 Q180 222 164 210Z" fill="url(#a1-fold)" stroke="#e6cfdc" strokeOpacity=".48" filter="url(#a1-contact)"/>
              <g className="a1-letter-seal" filter="url(#a1-contact)">
                <circle cx="180" cy="208" r="23" fill="url(#a1-gold)" stroke="#f4dcad" strokeWidth=".9"/>
                <circle cx="180" cy="208" r="18" fill="none" stroke="#6b4d40" strokeOpacity=".75"/>
                <path d="M169 205 Q174 198 180 206 Q186 198 191 205 Q192 212 180 219 Q168 212 169 205" fill="none" stroke="#5d3d37" strokeWidth="1.7" strokeLinecap="round"/>
                <path d="M167 193 Q177 187 189 191" fill="none" stroke="#fff1d2" strokeOpacity=".8"/>
              </g>
            </g>
            <text x="180" y="296" fill="#c6b7cd" textAnchor="middle" fontSize="9" letterSpacing="3">ЛИЧНОЕ • ТОЛЬКО ДЛЯ ДВОИХ</text>
          </svg>
        </button>
        <button type="button" className="a1-letter-button" data-no-swipe="true" onClick={() => opened ? next() : setOpened(true)}>
          {opened ? 'Читать дальше' : 'Открыть письмо'} {opened ? <ArrowRight size={17}/> : <MailOpen size={17}/>}
        </button>
      </div>
    </Scene>
  );
}

function Year({ data, reducedMotion }: Pick<SceneGroupProps, 'data' | 'reducedMotion'>) {
  const activeShare = Math.min(1, Math.max(0, data.activeDays / Math.max(1, data.period.elapsedDays)));
  return (
    <Scene eyebrow="02 / МЫ НА СВЯЗИ" title={<>Почти каждый<br/>день на связи.</>} className="act-one act-one-year" foot={<span>{formatDate(data.period.start)} — {formatDate(data.period.end)}</span>}>
      <div className={`a1-stage a1-year-stage ${reducedMotion ? 'a1-static' : ''}`}>
        <div className="a1-year-hero">
          <svg viewBox="0 0 360 260" className="a1-full-svg" aria-label={String(data.year)} role="img">
            <defs>
              <linearGradient id="a1-medallion" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#75687a"/><stop offset=".35" stopColor="#332b43"/><stop offset=".77" stopColor="#211b2c"/><stop offset="1" stopColor="#44374d"/></linearGradient>
              <linearGradient id="a1-metal" x1="0" y1="0" x2=".7" y2="1"><stop stopColor="#f9eddb"/><stop offset=".35" stopColor="#f3cf9b"/><stop offset=".7" stopColor="#a07b60"/><stop offset="1" stopColor="#e8c99e"/></linearGradient>
              <linearGradient id="a1-rim" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f3cf9b"/><stop offset=".3" stopColor="#b8a2ff"/><stop offset=".7" stopColor="#4c3a61"/><stop offset="1" stopColor="#b8a2ff"/></linearGradient>
              <filter id="a1-med-shadow"><feGaussianBlur stdDeviation="9"/></filter>
            </defs>
            <ellipse cx="180" cy="237" rx="127" ry="10" fill="#09060f" opacity=".9" filter="url(#a1-med-shadow)"/>
            <g className="a1-year-plate">
              <ellipse cx="180" cy="125" rx="156" ry="101" fill="#17121f" stroke="#b8a2ff" strokeOpacity=".3" strokeWidth="2" transform="translate(2 7)"/>
              <ellipse cx="180" cy="125" rx="156" ry="101" fill="url(#a1-medallion)" stroke="url(#a1-rim)" strokeWidth="1.3"/>
              <ellipse cx="180" cy="125" rx="145" ry="90" fill="none" stroke="#e6c8b3" strokeOpacity=".25" strokeWidth=".8"/>
              <path d="M49 85 Q180 -2 310 85" fill="none" stroke="#fff2df" strokeOpacity=".32" strokeWidth="1.4"/>
              <text x="180" y="70" textAnchor="middle" fontSize="10" fontWeight="650" letterSpacing="3.3" fill="#d9c7d9">НАШИ ИТОГИ</text>
              <text x="180" y="157" textAnchor="middle" fontSize="94" fontWeight="800" textLength="250" lengthAdjust="spacingAndGlyphs" fill="#100c19" transform="translate(2 5)">{data.year}</text>
              <text x="180" y="157" textAnchor="middle" fontSize="94" fontWeight="800" textLength="250" lengthAdjust="spacingAndGlyphs" fill="url(#a1-metal)">{data.year}</text>
              <path d="M143 177 H217" stroke="#f3cf9b" strokeOpacity=".4"/>
              <text x="180" y="194" textAnchor="middle" fontSize="9" letterSpacing="2.5" fill="#d9c7d9">ДВА ГОЛОСА</text>
            </g>
          </svg>
        </div>
        <div className="a1-year-stats">
          <div className="a1-year-coverage">
            <div className="a1-year-coverage-line"><strong>{formatNumber(data.activeDays)}</strong><span>из {formatNumber(data.period.elapsedDays)}<br/>дней на связи</span></div>
            <div className="a1-year-meter" aria-hidden="true"><span style={{width: `${activeShare * 100}%`}}/></div>
          </div>
          <div className="a1-year-streak"><span aria-hidden="true">✦</span><strong>{formatNumber(data.longestStreak)}</strong><span>дней подряд<br/>самая длинная серия</span></div>
        </div>
      </div>
    </Scene>
  );
}

function Messages({ data, reducedMotion }: Pick<SceneGroupProps, 'data' | 'reducedMotion'>) {
  const perDay = Math.round(data.totalMessages / Math.max(1, data.activeDays));
  return (
    <Scene eyebrow="03 / МЫ НА СВЯЗИ" title={<>Сколько всего<br/>мы написали?</>} className="act-one act-one-messages" foot={<span>В среднем {formatNumber(perDay)} сообщения за день, когда мы были на связи.</span>}>
      <div className={`a1-stage a1-messages-stage ${reducedMotion ? 'a1-static' : ''}`}>
        <div className="a1-message-sculpture">
          <svg viewBox="0 0 360 310" className="a1-message-glass" aria-hidden="true">
            <defs>
              <linearGradient id="a1-glass" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#84728e" stopOpacity=".92"/><stop offset=".28" stopColor="#4d405d" stopOpacity=".95"/><stop offset=".76" stopColor="#251d35"/><stop offset="1" stopColor="#453750"/></linearGradient>
              <linearGradient id="a1-glass-back" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#b5a2c9" stopOpacity=".6"/><stop offset="1" stopColor="#2f233e" stopOpacity=".8"/></linearGradient>
              <linearGradient id="a1-glass-edge" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f7efe5" stopOpacity=".8"/><stop offset=".4" stopColor="#b8a2ff" stopOpacity=".4"/><stop offset="1" stopColor="#eb8eaa" stopOpacity=".55"/></linearGradient>
              <filter id="a1-message-shadow" x="-.3" y="-.3" width="1.6" height="1.6"><feDropShadow dx="2" dy="10" stdDeviation="12" floodColor="#06040b" floodOpacity=".72"/></filter>
            </defs>
            <g className="a1-glass-back" transform="rotate(10 180 143)" filter="url(#a1-message-shadow)">
              <path d="M58 67Q58 47 79 47H298Q319 47 319 68V159Q319 180 298 180H275L282 202L245 180H79Q58 180 58 159Z" fill="url(#a1-glass-back)" stroke="url(#a1-glass-edge)"/>
              <path d="M80 66H283" stroke="#f7efe5" strokeOpacity=".3" strokeWidth="1.5" strokeLinecap="round"/>
              <g fill="#e1cee2" opacity=".65"><circle cx="256" cy="85" r="3"/><circle cx="269" cy="85" r="3"/><circle cx="282" cy="85" r="3"/></g>
            </g>
            <g className="a1-glass-front" filter="url(#a1-message-shadow)">
              <path d="M31 103Q31 75 58 75H302Q329 75 329 103V220Q329 247 302 247H101L62 270L68 247H58Q31 247 31 220Z" fill="#15101f" transform="translate(2 5)" stroke="#493d53"/>
              <path d="M31 103Q31 75 58 75H302Q329 75 329 103V220Q329 247 302 247H101L62 270L68 247H58Q31 247 31 220Z" fill="url(#a1-glass)" stroke="url(#a1-glass-edge)" strokeWidth="1.2"/>
              <path d="M50 107Q50 94 65 94H292" fill="none" stroke="#f7efe5" strokeOpacity=".3" strokeWidth="1.4" strokeLinecap="round"/>
            </g>
          </svg>
          <div className="a1-message-number">
            <div className="a1-number-tag">ЗА ВЕСЬ ПЕРИОД</div>
            <div className="a1-number"><Count value={data.totalMessages} reducedMotion={reducedMotion}/></div>
            <div className="a1-number-sub">СООБЩЕНИЙ</div>
          </div>
        </div>
      </div>
    </Scene>
  );
}

const percent = new Intl.NumberFormat('ru-RU', { style: 'percent', maximumFractionDigits: 2 });
function Voices({ data, reducedMotion }: Pick<SceneGroupProps, 'data' | 'reducedMotion'>) {
  const [focused, setFocused] = useState<number | null>(null);
  const total = data.participants.reduce((sum, p) => sum + p.count, 0);
  const colors = ['#f3cf9b', '#b8a2ff'];
  return (
    <Scene eyebrow="04 / МЫ НА СВЯЗИ" title={<>Два голоса.<br/>Одна переписка.</>} className="act-one act-one-voices" foot={<span>Нажми на имя, чтобы выделить его ленту.</span>}>
      <div className={`a1-stage a1-voices-stage ${reducedMotion ? 'a1-static' : ''}`}>
        <div className="a1-voice-visual">
          <RecapRibbon focused={focused} reducedMotion={reducedMotion}>
            <svg viewBox="0 0 360 180" className="a1-full-svg" aria-hidden="true">
              <defs>
                <linearGradient id="a1-ribbon-gold" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff1d4"/><stop offset=".35" stopColor="#f3cf9b"/><stop offset=".64" stopColor="#9c7355"/><stop offset="1" stopColor="#f3cf9b"/></linearGradient>
                <linearGradient id="a1-ribbon-lavender" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#e1d6f4"/><stop offset=".4" stopColor="#b8a2ff"/><stop offset=".65" stopColor="#6d598d"/><stop offset="1" stopColor="#c8b6ed"/></linearGradient>
              </defs>
              <g className={`a1-ribbon a1-ribbon-first ${focused === 1 ? 'a1-ribbon-muted' : ''}`} fill="none" strokeLinecap="round">
                <path d="M21 117 C85 15 129 16 180 90 S268 170 339 62" stroke="#0e0a17" strokeWidth="32" transform="translate(0 5)"/>
                <path d="M21 117 C85 15 129 16 180 90 S268 170 339 62" stroke="url(#a1-ribbon-gold)" strokeWidth="27"/>
                <path d="M21 114 C85 12 129 13 180 87 S268 167 339 59" stroke="#fff1d4" strokeWidth="1.5" opacity=".7"/>
              </g>
              <g className={`a1-ribbon a1-ribbon-second ${focused === 0 ? 'a1-ribbon-muted' : ''}`} fill="none" strokeLinecap="round">
                <path d="M21 62 C91 169 132 165 180 90 S269 15 339 117" stroke="#0e0a17" strokeWidth="32" transform="translate(0 5)"/>
                <path d="M21 62 C91 169 132 165 180 90 S269 15 339 117" stroke="url(#a1-ribbon-lavender)" strokeWidth="27"/>
                <path d="M21 59 C91 166 132 162 180 87 S269 12 339 114" stroke="#e1d6f4" strokeWidth="1.5" opacity=".7"/>
              </g>
            </svg>
          </RecapRibbon>
        </div>
        <div className="a1-voice-split" aria-label="Распределение сообщений" >
          {data.participants.map((p, i) => <span key={p.id} style={{width: total ? `${p.count / total * 100}%` : '0%',background: colors[i % 2]}}/>)}
        </div>
        <div className="a1-voice-cards">
          {data.participants.map((p,i) => (
            <button type="button" key={p.id} className={`a1-voice-card ${focused === i ? 'a1-voice-selected' : ''}`} style={{'--a1-voice': colors[i%2]} as CSSProperties} aria-pressed={focused === i} onClick={() => setFocused(focused === i ? null : i)} data-no-swipe="true">
              <span className="a1-voice-name"><span/>{p.name}</span>
              <strong>{formatNumber(p.count)}</strong>
              <small>{percent.format(total ? p.count / total : 0)} от сообщений</small>
            </button>
          ))}
        </div>
      </div>
    </Scene>
  );
}

export function ActOne(props: SceneGroupProps) {
  switch (props.index) {
    case 1: return <Letter key={1} {...props}/>;
    case 2: return <Year key={2} {...props}/>;
    case 3: return <Messages key={3} {...props}/>;
    case 4: return <Voices key={4} {...props}/>;
    default: return null;
  }
}

