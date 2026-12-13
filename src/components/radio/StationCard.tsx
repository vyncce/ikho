'use client';

import { useState } from 'react';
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
import { getTranslations } from '@/lib/i18n';
import { getStationFaviconUrl } from '@/lib/station-favicon';
import { useRadioStore } from '@/store/useRadioStore';
import type { CardViewMode, PlaybackStatus, RadioStation } from '@/types/radio';

interface StationCardProps {
  station: RadioStation;
  viewMode: CardViewMode;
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
  viewMode,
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

  const locale = useRadioStore((s) => s.locale);
  const t = getTranslations(locale);

  const [faviconFailed, setFaviconFailed] = useState(false);

  const faviconUrl = faviconFailed ? null : getStationFaviconUrl(station);

  if (viewMode === 'minimal') {
    return (
      <article
        className={`group flex items-center justify-between gap-3 rounded-xl border px-3 py-2 transition-all duration-150 ${
          isCurrent
            ? 'border-indigo-500/80 bg-slate-900/95 shadow-md shadow-indigo-950/30 ring-1 ring-indigo-500/30'
            : 'border-slate-800/80 bg-slate-900/50 hover:border-slate-700 hover:bg-slate-900/85'
        }`}
      >
        <button
          type="button"
          onClick={() => onSelect(station.id)}
          className="flex min-w-0 flex-1 items-center gap-3 text-left cursor-pointer"
        >
          <div
            className={`relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg shadow-sm ${
              !station.accentColor ? 'border border-slate-700/80' : ''
            } ${
              station.accentColor.toLowerCase() === '#ffffff'
                ? 'text-slate-900'
                : 'text-white'
            }`}
            style={{
              background: !station.accentColor
                ? 'transparent'
                : station.accentColor.toLowerCase() === '#ffffff'
                  ? '#ffffff'
                  : `linear-gradient(135deg, ${station.accentColor}, #0f172a)`,
            }}
          >
            {faviconUrl && (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={faviconUrl}
                  alt=""
                  onError={() => setFaviconFailed(true)}
                  className="absolute inset-0 h-full w-full object-cover opacity-85"
                />
                <span className="absolute inset-0 bg-slate-950/35 group-hover:bg-slate-950/55 transition-colors" />
              </>
            )}
            <span className="relative z-10 flex items-center justify-center">
              {isLoading ? (
                <Loader2 className="station-play-icon h-4 w-4 animate-spin text-white" />
              ) : isPlaying ? (
                <Pause className="station-play-icon h-4 w-4 fill-current text-white" />
              ) : (
                <Play className="station-play-icon h-4 w-4 fill-current text-white ml-0.5 drop-shadow" />
              )}
            </span>
          </div>

          <span className="truncate text-sm font-medium text-white group-hover:text-indigo-300 transition-colors">
            {station.name}
          </span>

          {isPlaying && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-400 border border-emerald-500/30">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              LIVE
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => onToggleFavorite(station.id)}
          title={
            isFavorite
              ? t.player.removeFromFavorites
              : t.player.addToFavorites
          }
          aria-label={isFavorite ? t.player.removeFromFavorites : t.player.addToFavorites}
          className={`rounded-lg p-1.5 transition-colors cursor-pointer ${
            isFavorite
              ? 'text-rose-400 hover:bg-rose-500/15'
              : 'text-slate-500 hover:bg-slate-800 hover:text-slate-300'
          }`}
        >
          <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
        </button>
      </article>
    );
  }

  return (
    <article
      className={`group relative flex flex-col rounded-2xl border px-4 py-3 transition-all duration-200 ${
        isCurrent
          ? 'border-indigo-500/80 bg-slate-900/95 shadow-lg shadow-indigo-950/40 ring-1 ring-indigo-500/40'
          : 'border-slate-800/80 bg-slate-900/60 hover:border-slate-700 hover:bg-slate-900/90'
      }`}
    >
      {/* Main Horizontal Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onSelect(station.id)}
          className="flex min-w-0 flex-1 items-center gap-3 text-left cursor-pointer"
        >
          <div
            className={`relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl font-bold shadow-md transition-transform group-hover:scale-105 ${
              !station.accentColor ? 'border border-slate-700/80' : ''
            } ${
              station.accentColor.toLowerCase() === '#ffffff'
                ? 'text-slate-900'
                : 'text-white'
            }`}
            style={{
              background: !station.accentColor
                ? 'transparent'
                : station.accentColor.toLowerCase() === '#ffffff'
                  ? '#ffffff'
                  : `linear-gradient(135deg, ${station.accentColor}, #0f172a)`,
            }}
          >
            {faviconUrl && (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={faviconUrl}
                  alt=""
                  onError={() => setFaviconFailed(true)}
                  className="absolute inset-0 h-full w-full object-cover opacity-90"
                />
                <span
                  className={`absolute inset-0 transition-opacity ${
                    isPlaying || isLoading
                      ? 'bg-slate-950/55 opacity-100'
                      : 'bg-slate-950/55 opacity-0 group-hover:opacity-100'
                  }`}
                />
              </>
            )}
            {isLoading ? (
              <Loader2 className="station-play-icon relative z-10 h-4 w-4 animate-spin text-white" />
            ) : isPlaying ? (
              <Pause className="station-play-icon relative z-10 h-4 w-4 fill-current text-white" />
            ) : (
              <>
                {!faviconUrl && (
                  <span className="text-xs tracking-tight group-hover:opacity-0 transition-opacity">
                    {station.name.slice(0, 2).toUpperCase()}
                  </span>
                )}
                <Play className="station-play-icon relative z-10 h-4 w-4 fill-current text-white opacity-0 group-hover:opacity-100 transition-opacity ml-0.5 drop-shadow" />
              </>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <h3 className="truncate text-sm font-semibold text-white group-hover:text-indigo-300 transition-colors">
                {station.name}
              </h3>
              {isPlaying && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-400 border border-emerald-500/30">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  LIVE
                </span>
              )}
              <span className="text-xs font-medium text-indigo-400">
                {station.category}
              </span>
              <span className="text-xs text-slate-500">•</span>
              <span className="text-xs text-slate-400">{station.countryCode}</span>
              {listenedMinutes > 0 && (
                <>
                  <span className="text-xs text-slate-500">•</span>
                  <span className="text-xs text-emerald-400/90">{listenedMinutes} min</span>
                </>
              )}
            </div>

            <p className="mt-0.5 line-clamp-1 text-xs text-slate-400">
              {station.description}
            </p>
          </div>
        </button>

        {/* Right Meta, Tags & Actions */}
        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden lg:flex items-center gap-1">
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

          <div className="hidden sm:flex items-center gap-1.5">
            {station.isCustom && (
              <span className="inline-flex items-center gap-1 rounded-md bg-indigo-500/15 px-1.5 py-0.5 text-[10px] font-medium text-indigo-300 border border-indigo-500/30">
                <Radio className="h-2.5 w-2.5" />
                Perso
              </span>
            )}
            <span className="rounded-md bg-slate-950/90 px-2 py-0.5 text-[10px] font-mono font-semibold uppercase text-emerald-400 border border-slate-800">
              {station.codec} {station.bitrate ? `${station.bitrate}k` : ''}
            </span>
          </div>

          <div className="flex items-center gap-1">
            {station.websiteUrl && (
              <a
                href={station.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="Visiter le site officiel"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-800 hover:text-slate-300 transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(station)}
                title={t.common.edit}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-200 transition-colors cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(station.id)}
                title={t.common.delete}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-400 transition-colors cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onToggleFavorite(station.id)}
              title={
                isFavorite
                  ? t.player.removeFromFavorites
                  : t.player.addToFavorites
              }
              aria-label={isFavorite ? t.player.removeFromFavorites : t.player.addToFavorites}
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
      </div>
    </article>
  );
}
