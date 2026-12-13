import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { DEFAULT_STATIONS } from '@/data/default-stations';
import type {
  CardViewMode,
  DailyStationStat,
  FilterState,
  NewStationInput,
  PlaybackStatus,
  RadioPlaylist,
  RadioStation,
  StationCategory,
  VisualizerMode,
} from '@/types/radio';

export const SYSTEM_PLAYLIST_ID = 'system';

export function getSystemPlaylist(): RadioPlaylist {
  return {
    id: SYSTEM_PLAYLIST_ID,
    name: 'Playliste System',
    stationIds: DEFAULT_STATIONS.map((s) => s.id),
    isSystem: true,
  };
}

interface RadioState {
  // Persisted user data
  customStations: RadioStation[];
  favoriteIds: string[];
  playlists: RadioPlaylist[];
  activePlaylistId: string;
  cardViewMode: CardViewMode;
  currentStationId: string | null;
  volume: number;
  isMuted: boolean;
  listeningHistory: DailyStationStat[];
  hourlyDistribution: Record<number, number>;

  // Transient runtime state
  playbackStatus: PlaybackStatus;
  errorMessage: string | null;
  visualizerMode: VisualizerMode;
  activeTab: 'stations' | 'analytics';
  filters: FilterState;

  // Actions - Station CRUD
  addCustomStation: (input: NewStationInput) => RadioStation;
  updateCustomStation: (id: string, input: NewStationInput) => void;
  deleteCustomStation: (id: string) => void;
  importCustomStations: (stations: NewStationInput[]) => number;
  toggleFavorite: (stationId: string) => void;

  // Actions - Playlists
  setActivePlaylist: (playlistId: string) => void;
  createPlaylist: (name: string, initialStationIds?: string[]) => RadioPlaylist;
  renamePlaylist: (playlistId: string, name: string) => void;
  deletePlaylist: (playlistId: string) => void;
  toggleStationInPlaylist: (playlistId: string, stationId: string) => void;
  importPlaylistFromM3U: (
    name: string,
    stations: NewStationInput[]
  ) => { playlist: RadioPlaylist; addedStationsCount: number };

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
  setActiveTab: (tab: 'stations' | 'analytics') => void;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: StationCategory | 'ALL') => void;
  setSelectedOrigin: (origin: FilterState['selectedOrigin']) => void;
  setSelectedCountry: (country: string | 'ALL') => void;
  setSortBy: (sortBy: FilterState['sortBy']) => void;
  resetFilters: () => void;
  toggleCardViewMode: () => void;
}

const DEFAULT_FILTERS: FilterState = {
  searchQuery: '',
  selectedCategory: 'ALL',
  selectedOrigin: 'ALL',
  selectedCountry: 'ALL',
  sortBy: 'name',
};

function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const useRadioStore = create<RadioState>()(
  persist(
    (set, get) => ({
      customStations: [],
      favoriteIds: ['fip-national', 'somafm-groove-salad', 'tsf-jazz', 'radio-nova'],
      playlists: [],
      activePlaylistId: SYSTEM_PLAYLIST_ID,
      cardViewMode: 'standard',
      currentStationId: 'fip-national',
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
          const nextCustom = state.customStations.filter((s) => s.id !== id);
          const nextFavorites = state.favoriteIds.filter((favId) => favId !== id);
          const nextPlaylists = state.playlists.map((pl) => ({
            ...pl,
            stationIds: pl.stationIds.filter((sId) => sId !== id),
          }));
          const isDeletingCurrent = state.currentStationId === id;
          return {
            customStations: nextCustom,
            favoriteIds: nextFavorites,
            playlists: nextPlaylists,
            currentStationId: isDeletingCurrent ? DEFAULT_STATIONS[0]?.id ?? null : state.currentStationId,
            playbackStatus: isDeletingCurrent ? 'idle' : state.playbackStatus,
          };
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

      setActivePlaylist: (playlistId) => {
        set({ activePlaylistId: playlistId || SYSTEM_PLAYLIST_ID });
      },

      createPlaylist: (name, initialStationIds = []) => {
        const trimmed = name.trim() || 'Nouvelle playlist';
        const newPlaylist: RadioPlaylist = {
          id: `pl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: trimmed,
          stationIds: Array.from(new Set(initialStationIds)),
          isSystem: false,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          playlists: [...state.playlists, newPlaylist],
        }));
        return newPlaylist;
      },

      renamePlaylist: (playlistId, name) => {
        if (playlistId === SYSTEM_PLAYLIST_ID) return;
        const trimmed = name.trim();
        if (!trimmed) return;
        set((state) => ({
          playlists: state.playlists.map((pl) =>
            pl.id === playlistId ? { ...pl, name: trimmed } : pl
          ),
        }));
      },

      deletePlaylist: (playlistId) => {
        if (playlistId === SYSTEM_PLAYLIST_ID) return;
        set((state) => ({
          playlists: state.playlists.filter((pl) => pl.id !== playlistId),
          activePlaylistId:
            state.activePlaylistId === playlistId
              ? SYSTEM_PLAYLIST_ID
              : state.activePlaylistId,
        }));
      },

      toggleStationInPlaylist: (playlistId, stationId) => {
        if (playlistId === SYSTEM_PLAYLIST_ID) return;
        set((state) => ({
          playlists: state.playlists.map((pl) => {
            if (pl.id !== playlistId) return pl;
            const exists = pl.stationIds.includes(stationId);
            return {
              ...pl,
              stationIds: exists
                ? pl.stationIds.filter((id) => id !== stationId)
                : [...pl.stationIds, stationId],
            };
          }),
        }));
      },

      importPlaylistFromM3U: (name, inputs) => {
        const state = get();
        const allExisting = [...DEFAULT_STATIONS, ...state.customStations];
        const urlToId = new Map<string, string>();
        for (const s of allExisting) {
          urlToId.set(s.streamUrl.trim().toLowerCase(), s.id);
        }

        const toAdd: RadioStation[] = [];
        const targetIds: string[] = [];

        for (const input of inputs) {
          const normalizedUrl = input.streamUrl.trim().toLowerCase();
          if (!normalizedUrl) continue;
          const existingId = urlToId.get(normalizedUrl);
          if (existingId) {
            targetIds.push(existingId);
          } else {
            const newId = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${toAdd.length}`;
            urlToId.set(normalizedUrl, newId);
            toAdd.push({
              ...input,
              id: newId,
              isCustom: true,
              createdAt: new Date().toISOString(),
            });
            targetIds.push(newId);
          }
        }

        const newPlaylist: RadioPlaylist = {
          id: `pl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: name.trim() || 'Playlist importée',
          stationIds: Array.from(new Set(targetIds)),
          isSystem: false,
          createdAt: new Date().toISOString(),
        };

        set((curr) => ({
          customStations: toAdd.length > 0 ? [...toAdd, ...curr.customStations] : curr.customStations,
          playlists: [...curr.playlists, newPlaylist],
          activePlaylistId: newPlaylist.id,
        }));

        return { playlist: newPlaylist, addedStationsCount: toAdd.length };
      },

      selectStation: (stationId) => {
        const { currentStationId, playbackStatus } = get();
        if (currentStationId === stationId) {
          // Toggle play/pause if clicking same station
          if (playbackStatus === 'playing' || playbackStatus === 'loading') {
            set({ playbackStatus: 'paused', errorMessage: null });
          } else {
            set({ playbackStatus: 'loading', errorMessage: null });
          }
          return;
        }
        set({
          currentStationId: stationId,
          playbackStatus: 'loading',
          errorMessage: null,
        });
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
          set({
            currentStationId: nextStation.id,
            playbackStatus: 'loading',
            errorMessage: null,
          });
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
          set({
            currentStationId: prevStation.id,
            playbackStatus: 'loading',
            errorMessage: null,
          });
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
    }),
    {
      name: 'ikho-radio-storage-v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        customStations: state.customStations,
        favoriteIds: state.favoriteIds,
        playlists: state.playlists,
        activePlaylistId: state.activePlaylistId,
        cardViewMode: state.cardViewMode,
        currentStationId: state.currentStationId,
        volume: state.volume,
        isMuted: state.isMuted,
        listeningHistory: state.listeningHistory,
        hourlyDistribution: state.hourlyDistribution,
      }),
    }
  )
);

export function getAllStations(customStations: RadioStation[]): RadioStation[] {
  return [...customStations, ...DEFAULT_STATIONS];
}
