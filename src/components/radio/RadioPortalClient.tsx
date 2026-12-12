'use client';

import { useState } from 'react';
import { Keyboard } from 'lucide-react';
import { ListeningAnalytics } from '@/components/analytics/ListeningAnalytics';
import { Header } from '@/components/layout/Header';
import { PlayerDock } from '@/components/player/PlayerDock';
import { AddStationModal } from '@/components/radio/AddStationModal';
import { ImportExportModal } from '@/components/radio/ImportExportModal';
import { PlaylistBar } from '@/components/radio/PlaylistBar';
import { StationGrid } from '@/components/radio/StationGrid';
import { useAudioEngine } from '@/hooks/useAudioEngine';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import {
  getAllStations,
  getSystemPlaylist,
  SYSTEM_PLAYLIST_ID,
  useRadioStore,
} from '@/store/useRadioStore';
import type { RadioStation } from '@/types/radio';

export function RadioPortalClient() {
  const customStations = useRadioStore((s) => s.customStations);
  const favoriteIds = useRadioStore((s) => s.favoriteIds);
  const playlists = useRadioStore((s) => s.playlists);
  const activePlaylistId = useRadioStore((s) => s.activePlaylistId);
  const currentStationId = useRadioStore((s) => s.currentStationId);
  const activeTab = useRadioStore((s) => s.activeTab);
  const filters = useRadioStore((s) => s.filters);
  const listeningHistory = useRadioStore((s) => s.listeningHistory);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingStation, setEditingStation] = useState<RadioStation | null>(null);
  const [isImportExportOpen, setIsImportExportOpen] = useState(false);

  const allStations = getAllStations(customStations);
  const activePlaylist =
    activePlaylistId === SYSTEM_PLAYLIST_ID
      ? getSystemPlaylist()
      : playlists.find((p) => p.id === activePlaylistId) ?? getSystemPlaylist();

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
      if (filters.selectedOrigin !== 'CUSTOM') {
        if (!activePlaylist.stationIds.includes(station.id)) {
          return false;
        }
      }
      if (filters.selectedOrigin === 'FAVORITES' && !favoriteIds.includes(station.id)) {
        return false;
      }
      if (filters.selectedOrigin === 'CUSTOM' && !station.isCustom) {
        return false;
      }
      if (filters.selectedOrigin === 'BUILT_IN' && station.isCustom) {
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
      <div className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-96 bg-gradient-to-b from-indigo-950/35 via-slate-950/60 to-transparent" />

      <Header
        totalStationsCount={allStations.length}
        customStationsCount={customStations.length}
        favoritesCount={favoriteIds.length}
        onOpenAddModal={handleOpenCreateModal}
        onOpenImportExportModal={() => setIsImportExportOpen(true)}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 space-y-6">
        {/* Keyboard Shortcuts & Quick Status Banner */}
        <div className="hidden md:flex items-center justify-between rounded-xl border border-slate-800/70 bg-slate-900/40 px-4 py-2 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Keyboard className="h-3.5 w-3.5 text-indigo-400" />
            <span>Raccourcis rapides :</span>
            <kbd className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-slate-300 border border-slate-700">
              Espace
            </kbd>
            <span>Lecture/Pause</span>
            <kbd className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-slate-300 border border-slate-700">
              ← / →
            </kbd>
            <span>Zapping stations</span>
            <kbd className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-slate-300 border border-slate-700">
              ↑ / ↓
            </kbd>
            <span>Volume</span>
            <kbd className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-slate-300 border border-slate-700">
              M
            </kbd>
            <span>Muet</span>
          </div>
          <div className="text-[11px] text-slate-500">
            Persistance locale active (localStorage • Zustand v5)
          </div>
        </div>

        {activeTab === 'stations' ? (
          <div className="space-y-4">
            <PlaylistBar />
            <StationGrid
              stations={filteredStations}
              allStationsCount={allStations.length}
              customCount={customStations.length}
              favoritesCount={favoriteIds.length}
              stationMinutesMap={stationMinutesMap}
              onOpenAddModal={handleOpenCreateModal}
              onEditStation={handleOpenEditModal}
            />
          </div>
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
