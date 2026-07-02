export interface PaperEdition {
  id: string;
  paperName: 'Business Standard' | 'Economic Times';
  paperSlug: 'business-standard' | 'economic-times';
  rawDate: string;
  formattedDate: string;
  isoDate: string;
  fileId: string;
  driveUrl: string;
  previewUrl: string;
  downloadUrl: string;
  isToday: boolean;
}

export interface PaperSummary {
  paperSlug: 'business-standard' | 'economic-times';
  paperName: string;
  sourceUrl: string;
  latestEdition: PaperEdition | null;
  archives: PaperEdition[];
  status: 'ok' | 'error';
  errorMessage?: string;
  lastFetched: string;
}

export interface PapersApiResponse {
  lastUpdated: string;
  papers: {
    'business-standard': PaperSummary;
    'economic-times': PaperSummary;
  };
  todayIsoDate: string;
}

export interface ReadingStreak {
  lastReadDate: string | null;
  streakCount: number;
  readHistory: Record<string, boolean>; // e.g. "2026-07-02_business-standard": true
}
