'use client';

import {
  ExternalLink,
  Heart,
  Loader2,
  Pause,
  Pencil,
  Play,
  Radio,
  Trash2,
} from 'lucide-react';
import type { PlaybackStatus, RadioStation } from '@/types/radio';

interface StationCardProps {
  station: RadioStation;
  isCurrent: boolean;
  playbackStatus: PlaybackStatus;
  isFavorite: boolean;
  listenedMinutes: number;
  onSelect: (stationId: string) => void;
  onToggleFavorite: (stationId: string) => void;
  onEdit?: (station: RadioStation) => void;
  onDelete?: (stationId: string) => void;
  onTagClick: (tag: string) => void;
}

export function StationCard({
  station,
  isCurrent,
  playbackStatus,
  isFavorite,
  listenedMinutes,
  onSelect,
  onToggleFavorite,
  onEdit,
  onDelete,
  onTagClick,
}: StationCardProps) {
  const isPlaying = isCurrent && playbackStatus === 'playing';
  const isLoading = isCurrent && playbackStatus === 'loading';

  return (
    <article
      className={`group relative flex flex-col justify-between rounded-2xl border p-4 transition-all duration-200 ${
        isCurrent
          ? 'border-indigo-500/80 bg-slate-900/95 shadow-xl shadow-indigo-950/40 ring-1 ring-indigo-500/40'
          : 'border-slate-800/80 bg-slate-900/60 hover:border-slate-700 hover:bg-slate-900/90'
      }`}
    >
      <div>
        {/* Top Row: Monogram + Meta + Actions */}
        <div className="flex items-start justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelect(station.id)}
            className="flex min-w-0 flex-1 items-center gap-3 text-left cursor-pointer"
          >
            <div
              className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl font-bold text-white shadow-md transition-transform group-hover:scale-105"
              style={{
                background: `linear-gradient(135deg, ${station.accentColor}, #0f172a)`,
              }}
            >
              {isLoading ? (
                <Loader2 className="h-5 w-5 animate-spin text-white" />
              ) : isPlaying ? (
                <Pause className="h-5 w-5 fill-current text-white" />
              ) : (
                <>
                  <span className="text-sm tracking-tight group-hover:opacity-0 transition-opacity">
                    {station.name.slice(0, 2).toUpperCase()}
                  </span>
                  <Play className="absolute h-5 w-5 fill-current text-white opacity-0 group-hover:opacity-100 transition-opacity ml-0.5" />
                </>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <h3 className="truncate text-sm font-semibold text-white group-hover:text-indigo-300 transition-colors">
                  {station.name}
                </h3>
                {isPlaying && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-400 border border-emerald-500/30">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    LIVE
                  </span>
                )}
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
                <span className="font-medium text-indigo-400">{station.category}</span>
                <span>•</span>
                <span>{station.countryCode}</span>
                {listenedMinutes > 0 && (
                  <>
                    <span>•</span>
                    <span className="text-emerald-400/90">{listenedMinutes} min</span>
                  </>
                )}
              </div>
            </div>
          </button>

          {/* Right Action Icons */}
          <div className="flex items-center gap-1">
            {station.isCustom && onEdit && (
              <button
                type="button"
                onClick={() => onEdit(station)}
                title="Modifier ce flux personnalisé"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-200 transition-colors cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            )}
            {station.isCustom && onDelete && (
              <button
                type="button"
                onClick={() => onDelete(station.id)}
                title="Supprimer ce flux personnalisé"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-400 transition-colors cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onToggleFavorite(station.id)}
              aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
              className={`rounded-lg p-1.5 transition-colors cursor-pointer ${
                isFavorite
                  ? 'text-rose-400 hover:bg-rose-500/15'
                  : 'text-slate-500 hover:bg-slate-800 hover:text-slate-300'
              }`}
            >
              <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>

        {/* Description */}
        <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-400">
          {station.description}
        </p>
      </div>

      {/* Bottom Row: Tags + Audio Specs */}
      <div className="mt-4 pt-3 border-t border-slate-800/70 flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1 overflow-hidden">
          {station.tags.slice(0, 3).map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => onTagClick(tag)}
              className="rounded-md bg-slate-800/80 px-2 py-0.5 text-[10px] font-medium text-slate-300 hover:bg-indigo-500/20 hover:text-indigo-300 transition-colors cursor-pointer"
            >
              #{tag}
            </button>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {station.isCustom && (
            <span className="inline-flex items-center gap-1 rounded-md bg-indigo-500/15 px-1.5 py-0.5 text-[10px] font-medium text-indigo-300 border border-indigo-500/30">
              <Radio className="h-2.5 w-2.5" />
              Perso
            </span>
          )}
          <span className="rounded-md bg-slate-950/90 px-2 py-0.5 text-[10px] font-mono font-semibold uppercase text-emerald-400 border border-slate-800">
            {station.codec} {station.bitrate ? `${station.bitrate}k` : ''}
          </span>
          {station.websiteUrl && (
            <a
              href={station.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Visiter le site officiel"
              className="rounded-md p-1 text-slate-500 hover:bg-slate-800 hover:text-slate-300 transition-colors"
            >
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
