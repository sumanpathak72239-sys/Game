export type ScreenType = 
  | 'home'
  | 'writing'
  | 'real-world'
  | 'poems'
  | 'drawing'
  | 'games'
  | 'progress'
  | 'settings';

export type WritingDifficulty = 'easy' | 'medium' | 'challenge';

export interface UserProfile {
  name: string;
  avatar: string;
  joinedDate: string;
  totalStars: number;
  streak: number;
  lastActiveDate: string;
  dailyGoal: number; // e.g. 5 activities
  todayActivitiesDone: number;
}

export interface Badge {
  id: string;
  title: string;
  titleHi: string;
  icon: string;
  description: string;
  descriptionHi: string;
  unlocked: boolean;
  unlockedAt?: string;
}

export interface AppSettings {
  voiceEnabled: boolean;
  voiceVolume: number; // 0.0 to 1.0
  voiceRate: number; // 0.8 to 1.2
  soundFxEnabled: boolean;
  animationsEnabled: boolean;
  language: 'hi' | 'en';
  defaultDifficulty: WritingDifficulty;
}

export interface WritingStroke {
  id: number;
  points: { x: number; y: number }[];
  instruction?: string;
  instructionHi?: string;
}

export interface WritingItem {
  id: string;
  char: string;
  title: string;
  titleHi: string;
  category: 'english-upper' | 'english-lower' | 'english-words' | 'hindi-swar' | 'hindi-vyanjan' | 'hindi-words' | 'numbers';
  pronunciationEn: string;
  pronunciationHi: string;
  meaningEn?: string;
  meaningHi?: string;
  icon?: string;
  imageEmoji?: string;
  strokes: WritingStroke[];
  demoPath?: string; // SVG path for smooth animation
  difficulty?: WritingDifficulty;
}

export interface SavedDrawing {
  id: string;
  title: string;
  timestamp: number;
  thumbnail: string; // base64
}

export interface DrawingStep {
  stepNumber: number;
  instructionHi: string;
  instructionEn: string;
  path: string; // SVG path data
  color?: string;
  fill?: string;
}

export interface DrawingLesson {
  id: string;
  title: string;
  titleHi: string;
  icon: string;
  category: 'simple' | 'animals' | 'objects' | 'nature';
  steps: DrawingStep[];
  finalIllustrationSvg?: string;
  completed?: boolean;
}

export interface PoemLine {
  textHi?: string;
  textEn?: string;
  durationMs: number;
  highlightWords?: string[];
}

export interface Poem {
  id: string;
  title: string;
  titleHi: string;
  lang: 'hi' | 'en';
  icon: string;
  color: string;
  bgGradient: string;
  lines: PoemLine[];
  description: string;
  descriptionHi: string;
}

export interface FlashcardItem {
  id: string;
  nameEn: string;
  nameHi: string;
  pronunciationHi: string;
  icon: string;
  color?: string;
  factHi?: string;
  factEn?: string;
  sound?: string;
}

export interface ProgressData {
  englishUpperCompleted: string[];
  englishLowerCompleted: string[];
  englishWordsCompleted: string[];
  hindiSwarCompleted: string[];
  hindiVyanjanCompleted: string[];
  hindiWordsCompleted: string[];
  numbersCompleted: string[];
  moneyScore: number;
  clockScore: number;
  calendarScore: number;
  dailyTopicsRead: string[];
  poemsListened: string[];
  drawingsMadeCount: number;
  drawingLessonsCompleted: string[];
  gamesPlayedCount: number;
  categoryStars: Record<string, number>;
}
