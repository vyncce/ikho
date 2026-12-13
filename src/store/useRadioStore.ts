import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { DEFAULT_STATIONS } from '@/data/default-stations';
import type {
  CardViewMode,
  DailyStationStat,
  FilterState,
  Locale,
  NewStationInput,
  PlaybackStatus,
  RadioStation,
  StationCategory,
  ThemeMode,
  VisualizerMode,
} from '@/types/radio';

const DEFAULT_SYSTEM_FAVORITES = [
  'radio-meuh',
  'radio-nova',
];

const DEFAULT_FILTERS: FilterState = {
  searchQuery: '',
  selectedCategory: 'ALL',
  selectedOrigin: 'ALL',
  selectedCountry: 'ALL',
  sortBy: 'name',
};

interface RadioState {
  // Persisted user data
  systemStations: RadioStation[];
  customStations: RadioStation[];
  favoriteIds: string[];
  recentStationIds: string[];
  cardViewMode: CardViewMode;
  locale: Locale;
  theme: ThemeMode;
  currentStationId: string | null;
  volume: number;
  isMuted: boolean;
  listeningHistory: DailyStationStat[];
  hourlyDistribution: Record<number, number>;

  // Transient runtime state
  playbackStatus: PlaybackStatus;
  errorMessage: string | null;
  visualizerMode: VisualizerMode;
  activeTab: 'stations' | 'discover' | 'analytics';
  filters: FilterState;

  // Actions - Station CRUD
  addCustomStation: (input: NewStationInput) => RadioStation;
  updateCustomStation: (id: string, input: NewStationInput) => void;
  deleteCustomStation: (id: string) => void;
  importCustomStations: (stations: NewStationInput[]) => number;
  resetToSystemStations: () => void;
  toggleFavorite: (stationId: string) => void;

  // Actions - Playback
  selectStation: (stationId: string) => void;
  setPlaybackStatus: (status: PlaybackStatus, errorMessage?: string | null) => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  setVisualizerMode: (mode: VisualizerMode) => void;
  playNextStation: (filteredStations?: RadioStation[]) => void;
  playPreviousStation: (filteredStations?: RadioStation[]) => void;

  // Actions - Analytics
  recordListeningTick: (station: RadioStation, seconds: number) => void;
  clearAnalytics: () => void;

  // Actions - Navigation & Filters
  setActiveTab: (tab: 'stations' | 'discover' | 'analytics') => void;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: StationCategory | 'ALL') => void;
  setSelectedOrigin: (origin: FilterState['selectedOrigin']) => void;
  setSelectedCountry: (country: string | 'ALL') => void;
  setSortBy: (sortBy: FilterState['sortBy']) => void;
  resetFilters: () => void;
  toggleCardViewMode: () => void;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  toggleTheme: () => void;
}

function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function pushRecentStation(recentIds: string[], stationId: string): string[] {
  return [stationId, ...recentIds.filter((id) => id !== stationId)].slice(0, 20);
}

export const useRadioStore = create<RadioState>()(
  persist(
    (set, get) => ({
      systemStations: DEFAULT_STATIONS,
      customStations: [],
      favoriteIds: DEFAULT_SYSTEM_FAVORITES,
      recentStationIds: [],
      cardViewMode: 'minimal',
      locale: 'en',
      theme: 'dark',
      currentStationId: DEFAULT_STATIONS[0]?.id ?? null,
      volume: 0.8,
      isMuted: false,
      listeningHistory: [],
      hourlyDistribution: {},

      playbackStatus: 'idle',
      errorMessage: null,
      visualizerMode: 'web-audio',
      activeTab: 'stations',
      filters: DEFAULT_FILTERS,

      addCustomStation: (input) => {
        const newStation: RadioStation = {
          ...input,
          id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          isCustom: true,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          customStations: [newStation, ...state.customStations],
        }));
        return newStation;
      },

      updateCustomStation: (id, input) => {
        set((state) => ({
          systemStations: state.systemStations.map((station) =>
            station.id === id
              ? {
                  ...station,
                  ...input,
                  id,
                  isCustom: station.isCustom,
                }
              : station
          ),
          customStations: state.customStations.map((station) =>
            station.id === id
              ? {
                  ...station,
                  ...input,
                  id,
                  isCustom: true,
                }
              : station
          ),
        }));
      },

      deleteCustomStation: (id) => {
        set((state) => {
          const nextSystem = state.systemStations.filter((s) => s.id !== id);
          const nextCustom = state.customStations.filter((s) => s.id !== id);
          const nextFavorites = state.favoriteIds.filter((favId) => favId !== id);
          const nextRecents = state.recentStationIds.filter((rId) => rId !== id);
          const isDeletingCurrent = state.currentStationId === id;
          const fallbackStation = nextCustom[0] ?? nextSystem[0] ?? null;
          return {
            systemStations: nextSystem,
            customStations: nextCustom,
            favoriteIds: nextFavorites,
            recentStationIds: nextRecents,
            currentStationId: isDeletingCurrent ? fallbackStation?.id ?? null : state.currentStationId,
            playbackStatus: isDeletingCurrent ? 'idle' : state.playbackStatus,
          };
        });
      },

      resetToSystemStations: () => {
        set({
          systemStations: DEFAULT_STATIONS,
          customStations: [],
          favoriteIds: DEFAULT_SYSTEM_FAVORITES,
          recentStationIds: [],
          currentStationId: DEFAULT_STATIONS[0]?.id ?? null,
          playbackStatus: 'idle',
          errorMessage: null,
        });
      },

      importCustomStations: (inputs) => {
        const state = get();
        const existingUrls = new Set(
          [...DEFAULT_STATIONS, ...state.customStations].map((s) =>
            s.streamUrl.trim().toLowerCase()
          )
        );

        const toAdd: RadioStation[] = [];
        for (const input of inputs) {
          const normalizedUrl = input.streamUrl.trim().toLowerCase();
          if (!normalizedUrl || existingUrls.has(normalizedUrl)) {
            continue;
          }
          existingUrls.add(normalizedUrl);
          toAdd.push({
            ...input,
            id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${toAdd.length}`,
            isCustom: true,
            createdAt: new Date().toISOString(),
          });
        }

        if (toAdd.length > 0) {
          set((curr) => ({
            customStations: [...toAdd, ...curr.customStations],
          }));
        }

        return toAdd.length;
      },

      toggleFavorite: (stationId) => {
        set((state) => {
          const exists = state.favoriteIds.includes(stationId);
          return {
            favoriteIds: exists
              ? state.favoriteIds.filter((id) => id !== stationId)
              : [...state.favoriteIds, stationId],
          };
        });
      },

      selectStation: (stationId) => {
        const { currentStationId, playbackStatus } = get();
        if (currentStationId === stationId) {
          // Toggle play/pause if clicking same station
          if (playbackStatus === 'playing' || playbackStatus === 'loading') {
            set({ playbackStatus: 'paused', errorMessage: null });
          } else {
            set((state) => ({
              playbackStatus: 'loading',
              errorMessage: null,
              recentStationIds: pushRecentStation(state.recentStationIds, stationId),
            }));
          }
          return;
        }
        set((state) => ({
          currentStationId: stationId,
          playbackStatus: 'loading',
          errorMessage: null,
          recentStationIds: pushRecentStation(state.recentStationIds, stationId),
        }));
      },

      setPlaybackStatus: (status, errorMessage = null) => {
        set({ playbackStatus: status, errorMessage });
      },

      setVolume: (volume) => {
        const clamped = Math.max(0, Math.min(1, volume));
        set({ volume: clamped, isMuted: clamped === 0 });
      },

      toggleMute: () => {
        set((state) => ({ isMuted: !state.isMuted }));
      },

      setVisualizerMode: (mode) => {
        set({ visualizerMode: mode });
      },

      playNextStation: (filteredStations) => {
        const state = get();
        const pool =
          filteredStations && filteredStations.length > 0
            ? filteredStations
            : [...state.customStations, ...DEFAULT_STATIONS];
        if (pool.length === 0) return;
        const currentIndex = pool.findIndex((s) => s.id === state.currentStationId);
        const nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % pool.length;
        const nextStation = pool[nextIndex];
        if (nextStation) {
          set((curr) => ({
            currentStationId: nextStation.id,
            playbackStatus: 'loading',
            errorMessage: null,
            recentStationIds: pushRecentStation(curr.recentStationIds, nextStation.id),
          }));
        }
      },

      playPreviousStation: (filteredStations) => {
        const state = get();
        const pool =
          filteredStations && filteredStations.length > 0
            ? filteredStations
            : [...state.customStations, ...DEFAULT_STATIONS];
        if (pool.length === 0) return;
        const currentIndex = pool.findIndex((s) => s.id === state.currentStationId);
        const prevIndex =
          currentIndex <= 0 ? pool.length - 1 : (currentIndex - 1 + pool.length) % pool.length;
        const prevStation = pool[prevIndex];
        if (prevStation) {
          set((curr) => ({
            currentStationId: prevStation.id,
            playbackStatus: 'loading',
            errorMessage: null,
            recentStationIds: pushRecentStation(curr.recentStationIds, prevStation.id),
          }));
        }
      },

      recordListeningTick: (station, seconds) => {
        const today = getTodayDateString();
        const currentHour = new Date().getHours();

        set((state) => {
          const existingIndex = state.listeningHistory.findIndex(
            (entry) => entry.date === today && entry.stationId === station.id
          );

          let nextHistory: DailyStationStat[];
          if (existingIndex >= 0) {
            nextHistory = state.listeningHistory.map((entry, idx) =>
              idx === existingIndex
                ? { ...entry, secondsListened: entry.secondsListened + seconds }
                : entry
            );
          } else {
            nextHistory = [
              ...state.listeningHistory,
              {
                date: today,
                stationId: station.id,
                stationName: station.name,
                category: station.category,
                secondsListened: seconds,
              },
            ];
          }

          const prevHourSeconds = state.hourlyDistribution[currentHour] ?? 0;

          return {
            listeningHistory: nextHistory,
            hourlyDistribution: {
              ...state.hourlyDistribution,
              [currentHour]: prevHourSeconds + seconds,
            },
          };
        });
      },

      clearAnalytics: () => {
        set({ listeningHistory: [], hourlyDistribution: {} });
      },

      setActiveTab: (tab) => {
        set({ activeTab: tab });
      },

      setSearchQuery: (searchQuery) => {
        set((state) => ({ filters: { ...state.filters, searchQuery } }));
      },

      setSelectedCategory: (selectedCategory) => {
        set((state) => ({ filters: { ...state.filters, selectedCategory } }));
      },

      setSelectedOrigin: (selectedOrigin) => {
        set((state) => ({ filters: { ...state.filters, selectedOrigin } }));
      },

      setSelectedCountry: (selectedCountry) => {
        set((state) => ({ filters: { ...state.filters, selectedCountry } }));
      },

      setSortBy: (sortBy) => {
        set((state) => ({ filters: { ...state.filters, sortBy } }));
      },

      resetFilters: () => {
        set({ filters: DEFAULT_FILTERS });
      },

      toggleCardViewMode: () => {
        set((state) => ({
          cardViewMode: state.cardViewMode === 'standard' ? 'minimal' : 'standard',
        }));
      },

      setLocale: (locale) => {
        set({ locale });
      },

      toggleLocale: () => {
        set((state) => ({
          locale: state.locale === 'en' ? 'fr' : 'en',
        }));
      },

      toggleTheme: () => {
        set((state) => ({
          theme: state.theme === 'dark' ? 'light' : 'dark',
        }));
      },
    }),
    {
      name: 'ikho-radio-storage-v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        systemStations: state.systemStations,
        customStations: state.customStations,
        favoriteIds: state.favoriteIds,
        recentStationIds: state.recentStationIds,
        cardViewMode: state.cardViewMode,
        locale: state.locale,
        theme: state.theme,
        currentStationId: state.currentStationId,
        volume: state.volume,
        isMuted: state.isMuted,
        listeningHistory: state.listeningHistory,
        hourlyDistribution: state.hourlyDistribution,
      }),
    }
  )
);

export function getAllStations(
  customStations: RadioStation[],
  systemStations: RadioStation[] = DEFAULT_STATIONS
): RadioStation[] {
  return [...customStations, ...systemStations];
}
