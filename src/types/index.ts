export type ProcessingStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'quota_exceeded';

export interface PageAIContent {
  arabicTranslation: string;
  professorExplanation: string;
  simplifiedConcepts: string[];
  importantTerms: { term: string; definition: string; arabicTerm?: string }[];
  keyPoints: string[];
  examFocus: {
    question: string;
    answer: string;
    tip: string;
    highYield: boolean;
  }[];
  pageSummary: string;
}

export interface DocumentPage {
  pageNumber: number;
  originalText?: string;
  thumbnailUrl?: string; // data URL of the page canvas preview
  status: ProcessingStatus;
  aiContent?: PageAIContent;
  errorMessage?: string;
}

export interface SlideMindDocument {
  id: string;
  title: string;
  fileName: string;
  fileSize: number;
  pageCount: number;
  createdAt: number;
  updatedAt: number;
  processingStatus: ProcessingStatus;
  progress: number; // 0 to 100
  pages: DocumentPage[];
  category?: 'Medicine' | 'Engineering' | 'Science' | 'Computer Science' | 'General';
  lastStudiedPage?: number;
}

export type ActiveTab = 'dashboard' | 'upload' | 'processing' | 'study' | 'documents' | 'settings';

export type StudyPanelTab = 'translation' | 'explanation' | 'keyPoints' | 'terms' | 'examFocus';

export interface UserSettings {
  theme: 'light' | 'dark' | 'system';
  targetLanguage: 'ar' | 'en';
  explanationDetailLevel: 'concise' | 'balanced' | 'comprehensive';
  autoProcessOnUpload: boolean;
  highYieldOnly: boolean;
}
