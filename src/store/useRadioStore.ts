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
  RadioProfile,
  RadioStation,
  StationCategory,
  ThemeMode,
  VisualizerMode,
} from '@/types/radio';

export const SYSTEM_PROFILE_ID = 'system';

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

export function getSystemProfile(): RadioProfile {
  return {
    id: SYSTEM_PROFILE_ID,
    name: 'Profil System',
    stationIds: DEFAULT_STATIONS.map((s) => s.id),
    favoriteIds: DEFAULT_SYSTEM_FAVORITES,
    cardViewMode: 'standard',
    lastStationId: DEFAULT_STATIONS[0]?.id ?? null,
    filters: DEFAULT_FILTERS,
    isSystem: true,
  };
}

interface RadioState {
  // Persisted user data
  customStations: RadioStation[];
  systemFavoriteIds: string[];
  favoriteIds: string[];
  profiles: RadioProfile[];
  activeProfileId: string;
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
  activeTab: 'profile' | 'stations' | 'discover' | 'analytics';
  filters: FilterState;

  // Actions - Station CRUD
  addCustomStation: (input: NewStationInput) => RadioStation;
  updateCustomStation: (id: string, input: NewStationInput) => void;
  deleteCustomStation: (id: string) => void;
  importCustomStations: (stations: NewStationInput[]) => number;
  toggleFavorite: (stationId: string) => void;

  // Actions - Profiles (Context + Dedicated Playlist)
  setActiveProfile: (profileId: string) => void;
  createProfile: (name: string, initialStationIds?: string[]) => RadioProfile;
  renameProfile: (profileId: string, name: string) => void;
  deleteProfile: (profileId: string) => void;
  toggleStationInProfile: (profileId: string, stationId: string) => void;
  importProfileFromM3U: (
    name: string,
    stations: NewStationInput[]
  ) => { profile: RadioProfile; addedStationsCount: number };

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
  setActiveTab: (tab: 'profile' | 'stations' | 'discover' | 'analytics') => void;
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

function updateActiveProfileInList(
  profiles: RadioProfile[],
  activeProfileId: string,
  patch: Partial<RadioProfile>
): RadioProfile[] {
  if (activeProfileId === SYSTEM_PROFILE_ID) return profiles;
  return profiles.map((p) =>
    p.id === activeProfileId ? { ...p, ...patch } : p
  );
}

export const useRadioStore = create<RadioState>()(
  persist(
    (set, get) => ({
      customStations: [],
      systemFavoriteIds: DEFAULT_SYSTEM_FAVORITES,
      favoriteIds: DEFAULT_SYSTEM_FAVORITES,
      profiles: [],
      activeProfileId: SYSTEM_PROFILE_ID,
      cardViewMode: 'standard',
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
          const nextSystemFavorites = state.systemFavoriteIds.filter((favId) => favId !== id);
          const nextFavorites = state.favoriteIds.filter((favId) => favId !== id);
          const nextProfiles = state.profiles.map((p) => ({
            ...p,
            stationIds: p.stationIds.filter((sId) => sId !== id),
            favoriteIds: p.favoriteIds.filter((favId) => favId !== id),
            lastStationId: p.lastStationId === id ? null : p.lastStationId,
          }));
          const isDeletingCurrent = state.currentStationId === id;
          return {
            customStations: nextCustom,
            systemFavoriteIds: nextSystemFavorites,
            favoriteIds: nextFavorites,
            profiles: nextProfiles,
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
          const nextFavorites = exists
            ? state.favoriteIds.filter((id) => id !== stationId)
            : [...state.favoriteIds, stationId];

          if (state.activeProfileId === SYSTEM_PROFILE_ID) {
            return {
              systemFavoriteIds: nextFavorites,
              favoriteIds: nextFavorites,
            };
          }

          return {
            favoriteIds: nextFavorites,
            profiles: updateActiveProfileInList(state.profiles, state.activeProfileId, {
              favoriteIds: nextFavorites,
            }),
          };
        });
      },

      setActiveProfile: (profileId) => {
        const state = get();
        const targetId = profileId || SYSTEM_PROFILE_ID;
        const target =
          targetId === SYSTEM_PROFILE_ID
            ? { ...getSystemProfile(), favoriteIds: state.systemFavoriteIds }
            : state.profiles.find((p) => p.id === targetId) ?? {
                ...getSystemProfile(),
                favoriteIds: state.systemFavoriteIds,
              };

        const targetFilters = target.filters ?? DEFAULT_FILTERS;
        const normalizedFilters =
          target.id !== SYSTEM_PROFILE_ID && targetFilters.selectedOrigin === 'CUSTOM'
            ? { ...targetFilters, selectedOrigin: 'ALL' as const }
            : targetFilters;

        set({
          activeProfileId: target.id,
          favoriteIds: target.favoriteIds,
          cardViewMode: target.cardViewMode,
          filters: normalizedFilters,
          currentStationId: target.lastStationId ?? target.stationIds[0] ?? state.currentStationId,
        });
      },

      createProfile: (name, initialStationIds = []) => {
        const trimmed = name.trim() || 'Nouveau profil';
        const newProfile: RadioProfile = {
          id: `prof-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: trimmed,
          stationIds: Array.from(new Set(initialStationIds)),
          favoriteIds: [],
          cardViewMode: 'standard',
          lastStationId: initialStationIds[0] ?? null,
          filters: DEFAULT_FILTERS,
          isSystem: false,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          profiles: [...state.profiles, newProfile],
        }));
        return newProfile;
      },

      renameProfile: (profileId, name) => {
        if (profileId === SYSTEM_PROFILE_ID) return;
        const trimmed = name.trim();
        if (!trimmed) return;
        set((state) => ({
          profiles: state.profiles.map((p) =>
            p.id === profileId ? { ...p, name: trimmed } : p
          ),
        }));
      },

      deleteProfile: (profileId) => {
        if (profileId === SYSTEM_PROFILE_ID) return;
        set((state) => {
          const nextProfiles = state.profiles.filter((p) => p.id !== profileId);
          if (state.activeProfileId !== profileId) {
            return { profiles: nextProfiles };
          }
          const sys = getSystemProfile();
          return {
            profiles: nextProfiles,
            activeProfileId: SYSTEM_PROFILE_ID,
            favoriteIds: state.systemFavoriteIds,
            cardViewMode: sys.cardViewMode,
            filters: sys.filters,
            currentStationId: sys.lastStationId ?? state.currentStationId,
          };
        });
      },

      toggleStationInProfile: (profileId, stationId) => {
        if (profileId === SYSTEM_PROFILE_ID) return;
        set((state) => ({
          profiles: state.profiles.map((p) => {
            if (p.id !== profileId) return p;
            const exists = p.stationIds.includes(stationId);
            return {
              ...p,
              stationIds: exists
                ? p.stationIds.filter((id) => id !== stationId)
                : [...p.stationIds, stationId],
            };
          }),
        }));
      },

      importProfileFromM3U: (name, inputs) => {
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

        const uniqueIds = Array.from(new Set(targetIds));
        const newProfile: RadioProfile = {
          id: `prof-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: name.trim() || 'Profil importé',
          stationIds: uniqueIds,
          favoriteIds: [],
          cardViewMode: 'standard',
          lastStationId: uniqueIds[0] ?? null,
          filters: DEFAULT_FILTERS,
          isSystem: false,
          createdAt: new Date().toISOString(),
        };

        set((curr) => ({
          customStations: toAdd.length > 0 ? [...toAdd, ...curr.customStations] : curr.customStations,
          profiles: [...curr.profiles, newProfile],
          activeProfileId: newProfile.id,
          favoriteIds: newProfile.favoriteIds,
          cardViewMode: newProfile.cardViewMode,
          filters: newProfile.filters,
        }));

        return { profile: newProfile, addedStationsCount: toAdd.length };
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
        set((state) => ({
          currentStationId: stationId,
          playbackStatus: 'loading',
          errorMessage: null,
          profiles: updateActiveProfileInList(state.profiles, state.activeProfileId, {
            lastStationId: stationId,
          }),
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
            profiles: updateActiveProfileInList(curr.profiles, curr.activeProfileId, {
              lastStationId: nextStation.id,
            }),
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
            profiles: updateActiveProfileInList(curr.profiles, curr.activeProfileId, {
              lastStationId: prevStation.id,
            }),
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
        set((state) => {
          const filters = { ...state.filters, searchQuery };
          return {
            filters,
            profiles: updateActiveProfileInList(state.profiles, state.activeProfileId, { filters }),
          };
        });
      },

      setSelectedCategory: (selectedCategory) => {
        set((state) => {
          const filters = { ...state.filters, selectedCategory };
          return {
            filters,
            profiles: updateActiveProfileInList(state.profiles, state.activeProfileId, { filters }),
          };
        });
      },

      setSelectedOrigin: (selectedOrigin) => {
        set((state) => {
          const filters = { ...state.filters, selectedOrigin };
          return {
            filters,
            profiles: updateActiveProfileInList(state.profiles, state.activeProfileId, { filters }),
          };
        });
      },

      setSelectedCountry: (selectedCountry) => {
        set((state) => {
          const filters = { ...state.filters, selectedCountry };
          return {
            filters,
            profiles: updateActiveProfileInList(state.profiles, state.activeProfileId, { filters }),
          };
        });
      },

      setSortBy: (sortBy) => {
        set((state) => {
          const filters = { ...state.filters, sortBy };
          return {
            filters,
            profiles: updateActiveProfileInList(state.profiles, state.activeProfileId, { filters }),
          };
        });
      },

      resetFilters: () => {
        set((state) => ({
          filters: DEFAULT_FILTERS,
          profiles: updateActiveProfileInList(state.profiles, state.activeProfileId, {
            filters: DEFAULT_FILTERS,
          }),
        }));
      },

      toggleCardViewMode: () => {
        set((state) => {
          const nextMode: CardViewMode =
            state.cardViewMode === 'standard' ? 'minimal' : 'standard';
          return {
            cardViewMode: nextMode,
            profiles: updateActiveProfileInList(state.profiles, state.activeProfileId, {
              cardViewMode: nextMode,
            }),
          };
        });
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
        customStations: state.customStations,
        systemFavoriteIds: state.systemFavoriteIds,
        favoriteIds: state.favoriteIds,
        profiles: state.profiles,
        activeProfileId: state.activeProfileId,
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

export function getAllStations(customStations: RadioStation[]): RadioStation[] {
  return [...customStations, ...DEFAULT_STATIONS];
}
