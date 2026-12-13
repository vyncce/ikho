'use client';

import {
  Filter,
  Heart,
  Layers,
  List,
  Plus,
  Radio,
  RotateCcw,
  Rows3,
  Sparkles,
} from 'lucide-react';
import { STATION_CATEGORIES } from '@/data/default-stations';
import { StationCard } from '@/components/radio/StationCard';
import { useRadioStore } from '@/store/useRadioStore';
import type { RadioStation } from '@/types/radio';

interface StationGridProps {
  stations: RadioStation[];
  allStationsCount: number;
  customCount: number;
  favoritesCount: number;
  stationMinutesMap: Record<string, number>;
  onOpenAddModal: () => void;
  onEditStation: (station: RadioStation) => void;
}

export function StationGrid({
  stations,
  allStationsCount,
  customCount,
  favoritesCount,
  stationMinutesMap,
  onOpenAddModal,
  onEditStation,
}: StationGridProps) {
  const currentStationId = useRadioStore((s) => s.currentStationId);
  const playbackStatus = useRadioStore((s) => s.playbackStatus);
  const favoriteIds = useRadioStore((s) => s.favoriteIds);
  const filters = useRadioStore((s) => s.filters);
  const cardViewMode = useRadioStore((s) => s.cardViewMode);

  const selectStation = useRadioStore((s) => s.selectStation);
  const toggleFavorite = useRadioStore((s) => s.toggleFavorite);
  const deleteCustomStation = useRadioStore((s) => s.deleteCustomStation);
  const setSelectedCategory = useRadioStore((s) => s.setSelectedCategory);
  const setSelectedOrigin = useRadioStore((s) => s.setSelectedOrigin);
  const setSortBy = useRadioStore((s) => s.setSortBy);
  const setSearchQuery = useRadioStore((s) => s.setSearchQuery);
  const resetFilters = useRadioStore((s) => s.resetFilters);
  const toggleCardViewMode = useRadioStore((s) => s.toggleCardViewMode);

  const hasActiveFilters =
    filters.searchQuery.trim() !== '' ||
    filters.selectedCategory !== 'ALL' ||
    filters.selectedOrigin !== 'ALL';

  return (
    <section className="space-y-6">
      {/* Filter Controls Bar */}
      <div className="rounded-2xl border border-slate-800/80 bg-slate-900/50 p-4 backdrop-blur-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Origin Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedOrigin('ALL')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                filters.selectedOrigin === 'ALL'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Toutes ({allStationsCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedOrigin('FAVORITES')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                filters.selectedOrigin === 'FAVORITES'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <Heart className="h-3.5 w-3.5" />
              <span>Favoris ({favoritesCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedOrigin('CUSTOM')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                filters.selectedOrigin === 'CUSTOM'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <Radio className="h-3.5 w-3.5" />
              <span>Mes Flux ({customCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedOrigin('BUILT_IN')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                filters.selectedOrigin === 'BUILT_IN'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Catalogue ikho</span>
            </button>
          </div>

          {/* Sort & Reset */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <Filter className="h-3.5 w-3.5 text-indigo-400" />
              <span>Trier :</span>
              <select
                value={filters.sortBy}
                onChange={(e) =>
                  setSortBy(
                    e.target.value as 'name' | 'most-listened' | 'bitrate' | 'recent'
                  )
                }
                className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none cursor-pointer"
              >
                <option value="name">Ordre alphabétique (A-Z)</option>
                <option value="most-listened">Les plus écoutées</option>
                <option value="bitrate">Qualité audio (kbps)</option>
                <option value="recent">Récemment ajoutées</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1 text-xs text-slate-300 hover:border-slate-700 hover:text-white transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Réinitialiser</span>
              </button>
            )}

            <button
              type="button"
              onClick={toggleCardViewMode}
              title={
                cardViewMode === 'minimal'
                  ? 'Revenir à l’affichage standard'
                  : 'Passer en affichage ultra-minimaliste'
              }
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                cardViewMode === 'minimal'
                  ? 'border-indigo-500/60 bg-indigo-600/20 text-indigo-200'
                  : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700 hover:text-white'
              }`}
            >
              {cardViewMode === 'minimal' ? (
                <Rows3 className="h-3.5 w-3.5 text-indigo-400" />
              ) : (
                <List className="h-3.5 w-3.5 text-slate-400" />
              )}
              <span>{cardViewMode === 'minimal' ? 'Minimaliste' : 'Standard'}</span>
            </button>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            className={`shrink-0 rounded-lg px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
              filters.selectedCategory === 'ALL'
                ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
            }`}
          >
            Tous les genres
          </button>

          {STATION_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`shrink-0 rounded-lg px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                filters.selectedCategory === category
                  ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                  : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Stations Grid or Empty State */}
      {stations.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-800/80 text-indigo-400 mb-4">
            <Radio className="h-6 w-6" />
          </div>
          <h3 className="text-base font-semibold text-white">
            Aucune station ne correspond à vos critères
          </h3>
          <p className="mt-1 max-w-md text-xs text-slate-400">
            Modifiez vos filtres de recherche ou ajoutez directement votre propre flux audio (MP3, AAC, HLS .m3u8).
          </p>
          <div className="mt-5 flex items-center gap-3">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700 transition-colors cursor-pointer"
              >
                Afficher toutes les stations
              </button>
            )}
            <button
              type="button"
              onClick={onOpenAddModal}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Ajouter un flux personnalisé
            </button>
          </div>
        </div>
      ) : (
        <div
          className={`flex flex-col ${
            cardViewMode === 'minimal' ? 'gap-1.5' : 'gap-2.5'
          }`}
        >
          {stations.map((station) => (
            <StationCard
              key={station.id}
              station={station}
              viewMode={cardViewMode}
              isCurrent={currentStationId === station.id}
              playbackStatus={playbackStatus}
              isFavorite={favoriteIds.includes(station.id)}
              listenedMinutes={stationMinutesMap[station.id] ?? 0}
              onSelect={selectStation}
              onToggleFavorite={toggleFavorite}
              onEdit={onEditStation}
              onDelete={deleteCustomStation}
              onTagClick={(tag) => setSearchQuery(tag)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
