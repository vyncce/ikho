'use client';

import { useEffect, useState } from 'react';
import { Keyboard } from 'lucide-react';
import { ListeningAnalytics } from '@/components/analytics/ListeningAnalytics';
import { Header } from '@/components/layout/Header';
import { PlayerDock } from '@/components/player/PlayerDock';
import { AddStationModal } from '@/components/radio/AddStationModal';
import { DiscoverStations } from '@/components/radio/DiscoverStations';
import { ImportExportModal } from '@/components/radio/ImportExportModal';
import { StationGrid } from '@/components/radio/StationGrid';
import { useAudioEngine } from '@/hooks/useAudioEngine';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { getTranslations } from '@/lib/i18n';
import {
  getAllStations,
  useRadioStore,
} from '@/store/useRadioStore';
import type { RadioStation } from '@/types/radio';

export function RadioPortalClient() {
  const systemStations = useRadioStore((s) => s.systemStations);
  const customStations = useRadioStore((s) => s.customStations);
  const favoriteIds = useRadioStore((s) => s.favoriteIds);
  const recentStationIds = useRadioStore((s) => s.recentStationIds);
  const currentStationId = useRadioStore((s) => s.currentStationId);
  const activeTab = useRadioStore((s) => s.activeTab);
  const filters = useRadioStore((s) => s.filters);
  const listeningHistory = useRadioStore((s) => s.listeningHistory);
  const locale = useRadioStore((s) => s.locale);
  const theme = useRadioStore((s) => s.theme);
  const t = getTranslations(locale);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.classList.remove('dark');
      root.classList.add('light');
      root.style.colorScheme = 'light';
    } else {
      root.classList.remove('light');
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    }
  }, [theme]);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingStation, setEditingStation] = useState<RadioStation | null>(null);
  const [isImportExportOpen, setIsImportExportOpen] = useState(false);

  const allStations = getAllStations(customStations, systemStations);
  const allStationIdSet = new Set(allStations.map((s) => s.id));
  const recentsCount = recentStationIds.filter((id) => allStationIdSet.has(id)).length;

  // Aggregate total listened minutes per station
  const stationMinutesMap: Record<string, number> = {};
  for (const record of listeningHistory) {
    const prev = stationMinutesMap[record.stationId] ?? 0;
    stationMinutesMap[record.stationId] = prev + record.secondsListened;
  }
  for (const id of Object.keys(stationMinutesMap)) {
    stationMinutesMap[id] = Math.round((stationMinutesMap[id] ?? 0) / 60);
  }

  // Filter and sort stations
  const query = filters.searchQuery.trim().toLowerCase();
  const filteredStations = allStations
    .filter((station) => {
      if (filters.selectedOrigin === 'RECENTS' && !recentStationIds.includes(station.id)) {
        return false;
      }
      if (filters.selectedOrigin === 'FAVORITES' && !favoriteIds.includes(station.id)) {
        return false;
      }
      if (
        filters.selectedCategory !== 'ALL' &&
        station.category !== filters.selectedCategory
      ) {
        return false;
      }
      if (
        filters.selectedCountry !== 'ALL' &&
        station.countryCode !== filters.selectedCountry
      ) {
        return false;
      }
      if (query) {
        const matchesName = station.name.toLowerCase().includes(query);
        const matchesCategory = station.category.toLowerCase().includes(query);
        const matchesCountry = station.country.toLowerCase().includes(query);
        const matchesDescription = station.description.toLowerCase().includes(query);
        const matchesTags = station.tags.some((t) =>
          t.toLowerCase().includes(query)
        );
        return (
          matchesName ||
          matchesCategory ||
          matchesCountry ||
          matchesDescription ||
          matchesTags
        );
      }
      return true;
    })
    .sort((a, b) => {
      if (filters.selectedOrigin === 'RECENTS') {
        return recentStationIds.indexOf(a.id) - recentStationIds.indexOf(b.id);
      }
      if (filters.sortBy === 'most-listened') {
        const minA = stationMinutesMap[a.id] ?? 0;
        const minB = stationMinutesMap[b.id] ?? 0;
        if (minB !== minA) return minB - minA;
      }
      if (filters.sortBy === 'bitrate') {
        const bitA = a.bitrate ?? 128;
        const bitB = b.bitrate ?? 128;
        if (bitB !== bitA) return bitB - bitA;
      }
      if (filters.sortBy === 'recent') {
        if (a.isCustom && !b.isCustom) return -1;
        if (!a.isCustom && b.isCustom) return 1;
        if (a.createdAt && b.createdAt) {
          return b.createdAt.localeCompare(a.createdAt);
        }
      }
      return a.name.localeCompare(b.name, 'fr');
    });

  const currentStation =
    allStations.find((s) => s.id === currentStationId) ?? allStations[0] ?? null;

  const { getFrequencyData, retryPlayback } = useAudioEngine(currentStation);
  useKeyboardShortcuts(currentStation, filteredStations);

  const handleOpenCreateModal = () => {
    setEditingStation(null);
    setIsAddModalOpen(true);
  };

  const handleOpenEditModal = (station: RadioStation) => {
    setEditingStation(station);
    setIsAddModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 pb-28">
      {/* Ambient background glow */}
      <div className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-96 bg-linear-to-b from-indigo-950/35 via-slate-950/60 to-transparent" />

      <Header
        onOpenAddModal={handleOpenCreateModal}
        onOpenImportExportModal={() => setIsImportExportOpen(true)}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 space-y-6">
        {/* Keyboard Shortcuts & Quick Status Banner */}
        <div className="hidden md:flex items-center justify-between rounded-xl border border-slate-800/70 bg-slate-900/40 px-4 py-2 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Keyboard className="h-3.5 w-3.5 text-indigo-400" />
            <span>{t.shortcuts.quickShortcuts}</span>
            <kbd className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-slate-300 border border-slate-700">
              Space
            </kbd>
            <span>{t.shortcuts.playPause}</span>
            <kbd className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-slate-300 border border-slate-700">
              ← / →
            </kbd>
            <span>{t.shortcuts.zapStations}</span>
            <kbd className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-slate-300 border border-slate-700">
              ↑ / ↓
            </kbd>
            <span>{t.shortcuts.volume}</span>
            <kbd className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-slate-300 border border-slate-700">
              M
            </kbd>
            <span>{t.shortcuts.mute}</span>
          </div>
          <div className="text-[11px] text-slate-500">
            {t.shortcuts.localPersistence}
          </div>
        </div>

        {activeTab === 'stations' ? (
          <StationGrid
            stations={filteredStations}
            allStationsCount={allStations.length}
            favoritesCount={favoriteIds.length}
            recentsCount={recentsCount}
            stationMinutesMap={stationMinutesMap}
            onOpenAddModal={handleOpenCreateModal}
            onEditStation={handleOpenEditModal}
          />
        ) : activeTab === 'discover' ? (
          <DiscoverStations allStations={allStations} />
        ) : (
          <ListeningAnalytics allStations={allStations} />
        )}
      </main>

      {/* Modals - Keyed by editingStation.id so form state initializes cleanly without effects */}
      <AddStationModal
        key={editingStation?.id ?? (isAddModalOpen ? 'new-station' : 'closed')}
        isOpen={isAddModalOpen}
        editingStation={editingStation}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingStation(null);
        }}
      />

      <ImportExportModal
        isOpen={isImportExportOpen}
        allStations={allStations}
        customStations={customStations}
        onClose={() => setIsImportExportOpen(false)}
      />

      <PlayerDock
        currentStation={currentStation}
        filteredStations={filteredStations}
        getFrequencyData={getFrequencyData}
        onRetry={retryPlayback}
      />
    </div>
  );
}
