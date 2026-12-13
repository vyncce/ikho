export type StreamFormat = 'mp3' | 'aac' | 'hls' | 'ogg' | 'unknown';

export type StationCategory =
  | 'Eclectic'
  | 'Jazz & Soul'
  | 'Electronic & Chill'
  | 'Rock & Indie'
  | 'Culture & Talk'
  | 'Classical'
  | 'World & Groove';

export interface RadioStation {
  id: string;
  name: string;
  streamUrl: string;
  websiteUrl?: string;
  logoUrl?: string;
  category: StationCategory;
  tags: string[];
  country: string;
  countryCode: string;
  bitrate?: number;
  codec: StreamFormat;
  accentColor: string;
  description: string;
  isCustom: boolean;
  createdAt?: string;
}

export type PlaybackStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

export type VisualizerMode = 'web-audio' | 'reactive-fallback';

export interface DailyStationStat {
  date: string; // YYYY-MM-DD
  stationId: string;
  stationName: string;
  category: StationCategory;
  secondsListened: number;
}

export interface FilterState {
  searchQuery: string;
  selectedCategory: StationCategory | 'ALL';
  selectedOrigin: 'ALL' | 'CUSTOM' | 'FAVORITES';
  selectedCountry: string | 'ALL';
  sortBy: 'name' | 'most-listened' | 'bitrate' | 'recent';
}

export interface NewStationInput {
  name: string;
  streamUrl: string;
  websiteUrl?: string;
  logoUrl?: string;
  category: StationCategory;
  tags: string[];
  country: string;
  countryCode: string;
  bitrate?: number;
  codec: StreamFormat;
  accentColor: string;
  description: string;
}

export type CardViewMode = 'standard' | 'minimal';

export type Locale = 'en' | 'fr';

export type ThemeMode = 'dark' | 'light';

export interface RadioProfile {
  id: string;
  name: string;
  stationIds: string[];
  favoriteIds: string[];
  cardViewMode: CardViewMode;
  lastStationId: string | null;
  filters: FilterState;
  isSystem: boolean;
  createdAt?: string;
}
