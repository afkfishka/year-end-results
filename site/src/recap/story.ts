export const chapters = [
  { title: 'На связи', subtitle: 'Сколько всего случилось', color: '#f3cf9b' },
  { title: 'Наши привычки', subtitle: 'Время, слова и реакции', color: '#b8a2ff' },
  { title: 'Наш язык', subtitle: 'Больше, чем текст', color: '#f3cf9b' },
  { title: 'Между строк', subtitle: 'То, что останется с нами', color: '#eb8eaa' },
] as const;

export const storyNames = [
  'Письмо', 'Наш год', 'Сообщения', 'Два голоса',
  'Время общения', 'День-рекорд', 'Наши слова', 'Эмодзи',
  'Стикеры', 'Кружочки', 'Больше, чем текст', 'Викторина',
  'Месяц за месяцем', 'Между строк', 'Письмо тебе', 'Открытка',
] as const;

// One midnight studio, four subtly tinted chapters. Object materials and
// typography remain the same; the light changes temperature with the story.
export const palettes = [
  ['#171321','#38283e','#f7efe5','#f3cf9b','#b8a2ff'],
  ['#171321','#35283e','#f7efe5','#f3cf9b','#b8a2ff'],
  ['#171321','#372b40','#f7efe5','#f3cf9b','#b8a2ff'],
  ['#171321','#332b48','#f7efe5','#f3cf9b','#b8a2ff'],
  ['#171321','#302b46','#f7efe5','#b8a2ff','#f3cf9b'],
  ['#171321','#392c41','#f7efe5','#f3cf9b','#b8a2ff'],
  ['#171321','#352b49','#f7efe5','#b8a2ff','#f3cf9b'],
  ['#171321','#3c2c45','#f7efe5','#f3cf9b','#eb8eaa'],
  ['#171321','#382b42','#f7efe5','#f3cf9b','#b8a2ff'],
  ['#171321','#302a40','#f7efe5','#f3cf9b','#b8a2ff'],
  ['#171321','#3d303c','#f7efe5','#f3cf9b','#b8a2ff'],
  ['#171321','#352c46','#f7efe5','#b8a2ff','#f3cf9b'],
  ['#171321','#352a42','#f7efe5','#b8a2ff','#f3cf9b'],
  ['#171321','#302b3e','#f7efe5','#f3cf9b','#b8a2ff'],
  ['#171321','#432b3b','#f7efe5','#f3cf9b','#eb8eaa'],
  ['#171321','#402e3f','#f7efe5','#f3cf9b','#eb8eaa'],
] as const;
