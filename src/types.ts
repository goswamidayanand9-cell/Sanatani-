export interface SadhanaItem {
  id: string;
  name: string;
  category: "Dhyana" | "Japa" | "Svadhyaya" | "Seva" | "Prarthana";
  progress: number;
  target: number;
  unit: string;
  completed: boolean;
}

export interface PanchangInfo {
  gregorianDate: string;
  sakaDate: string;
  tithi: string;
  nakshatra: string;
  yoga: string;
  brahmaMuhurta: string;
  rahuKaal: string;
  favorableDirections: string;
}

export interface GitaVerse {
  chapter: number;
  verse: number;
  sanskrit: string;
  transliteration: string;
  translation: string;
  purport: string;
  theme: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  content: string;
  timestamp: string;
}

export interface MalaHistory {
  date: string;
  count: number;
  mantra: string;
}
