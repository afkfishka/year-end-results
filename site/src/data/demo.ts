// Deliberately fictional figures. The real Telegram export is still in progress.
// Never import its raw result.json into browser code or public assets.
export const demo = {
  year: 2026,
  totalMessages: 12480,
  videoMessages: 386,
  videoMinutes: 92,
} as const;

export const scenes = [
  {
    number: '01',
    title: 'Письмо',
    description: '3D-конверт, две светящиеся нити и начало истории',
    hint: 'ОТКРОЙ ПИСЬМО',
  },
  {
    number: '02',
    title: 'Сообщения',
    description: 'Крупная цифра, воздушные объекты и анимированный счётчик',
    hint: 'СМОТРИ, СКОЛЬКО НАС',
  },
  {
    number: '03',
    title: 'Кружочки',
    description: 'Объёмная линза с настоящим HTML-видеоплеером',
    hint: 'НАЖМИ НА КРУЖОК',
  },
] as const;
