export interface CountItem { label: string; count: number }
export interface WordItem extends CountItem { word: string }
export interface EmojiItem extends CountItem { emoji: string }
export interface Participant extends CountItem { id: string; name: string; phrases: CountItem[]; words: WordItem[] }
export interface MediaItem { id: string; kind: 'sticker' | 'photo' | 'video' | 'circle' | 'voice'; src: string; label: string; count?: number; durationSeconds?: number; seconds?: number; emoji?: string; poster?: string }
export interface StickerItem extends MediaItem { emoji: string; count: number }
export interface QuoteMessage { text: string; participantId: string; author: string; date: string; time?: string }
export interface QuoteExcerpt extends QuoteMessage { messages?: QuoteMessage[] }
export interface RecapData {
  year: number;
  startDate: string;
  endDate: string;
  period: { start: string; end: string; label: string; timezone: string; completeExport: boolean; elapsedDays: number };
  totalMessages: number;
  participants: Participant[];
  activeDays: number;
  longestStreak: number;
  streak: number;
  hours: number[];
  peakHour: number;
  peakDay: { date: string; count: number };
  phrases: CountItem[];
  words: WordItem[];
  participantWords: { id: string; name: string; words: WordItem[] }[];
  emojis: EmojiItem[];
  reactions: EmojiItem[];
  customReactionCount: number;
  stickers: { count: number; top: StickerItem[]; distinct: number };
  circles: { count: number; durationSeconds: number; seconds: number; durationKnownCount: number; items: MediaItem[]; clips: MediaItem[]; all?: MediaItem[] };
  media: { photos: number; videos: number; voices: number; voice: number; voiceSeconds: number; items: MediaItem[]; photosSelected: MediaItem[] };
  months: { month: number; name: string; label: string; count: number; messages: number; activeDays: number; partial: boolean; future: boolean }[];
  quiz: { question: string; options: string[]; answerIndex: number; correct: number; explanation: string };
  quotes: QuoteExcerpt[];
  letter: string | null;
  finalPhoto: string | null;
  coverage: { firstMessage: string; lastMessage: string; excludedMessages: number; mediaReviewNote: string; quoteReviewNote: string; wordMethod?: string };
}
export interface SceneProps { data: RecapData; next: () => void; reducedMotion: boolean }
export interface SceneGroupProps extends SceneProps { scene: number; sceneId?: number; back?: () => void; restart?: () => void }
