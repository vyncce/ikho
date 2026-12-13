'use client';

import { useState } from 'react';
import {
  Check,
  ExternalLink,
  Heart,
  ListPlus,
  Loader2,
  Pause,
  Pencil,
  Play,
  Plus,
  Radio,
  Trash2,
} from 'lucide-react';
import { getTranslations } from '@/lib/i18n';
import { getStationFaviconUrl } from '@/lib/station-favicon';
import { SYSTEM_PROFILE_ID, useRadioStore } from '@/store/useRadioStore';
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

  const profiles = useRadioStore((s) => s.profiles);
  const activeProfileId = useRadioStore((s) => s.activeProfileId);
  const locale = useRadioStore((s) => s.locale);
  const toggleStationInProfile = useRadioStore((s) => s.toggleStationInProfile);
  const createProfile = useRadioStore((s) => s.createProfile);
  const isSystemProfile = activeProfileId === SYSTEM_PROFILE_ID;
  const t = getTranslations(locale);

  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [quickProfileName, setQuickProfileName] = useState('');
  const [faviconFailed, setFaviconFailed] = useState(false);

  const faviconUrl = faviconFailed ? null : getStationFaviconUrl(station);

  const handleQuickCreateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickProfileName.trim()) return;
    createProfile(quickProfileName.trim(), [station.id]);
    setQuickProfileName('');
  };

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
          disabled={isSystemProfile}
          onClick={() => onToggleFavorite(station.id)}
          title={
            isSystemProfile
              ? t.profile.readOnlyFavTooltip
              : isFavorite
                ? t.player.removeFromFavorites
                : t.player.addToFavorites
          }
          aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          className={`rounded-lg p-1.5 transition-colors ${
            isSystemProfile
              ? 'opacity-50 cursor-not-allowed text-slate-500'
              : isFavorite
                ? 'text-rose-400 hover:bg-rose-500/15 cursor-pointer'
                : 'text-slate-500 hover:bg-slate-800 hover:text-slate-300 cursor-pointer'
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
              onClick={() => setIsProfileMenuOpen((prev) => !prev)}
              title="Ajouter ou retirer d'un profil"
              aria-label="Gérer les profils de cette station"
              className={`rounded-lg p-1.5 transition-colors cursor-pointer ${
                isProfileMenuOpen
                  ? 'bg-indigo-600/20 text-indigo-300'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              <ListPlus className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={isSystemProfile}
              onClick={() => onToggleFavorite(station.id)}
              title={
                isSystemProfile
                  ? t.profile.readOnlyFavTooltip
                  : isFavorite
                    ? t.player.removeFromFavorites
                    : t.player.addToFavorites
              }
              aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
              className={`rounded-lg p-1.5 transition-colors ${
                isSystemProfile
                  ? 'opacity-50 cursor-not-allowed text-slate-500'
                  : isFavorite
                    ? 'text-rose-400 hover:bg-rose-500/15 cursor-pointer'
                    : 'text-slate-500 hover:bg-slate-800 hover:text-slate-300 cursor-pointer'
              }`}
            >
              <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Inline Profile Assignment Menu */}
      {isProfileMenuOpen && (
        <div className="mt-3 rounded-xl border border-indigo-500/40 bg-slate-950/95 p-3 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-semibold text-indigo-300">
            <span>{t.profile.addToProfile}</span>
            <button
              type="button"
              onClick={() => setIsProfileMenuOpen(false)}
              className="text-slate-400 hover:text-white cursor-pointer"
            >
              {t.common.close}
            </button>
          </div>
          {profiles.length === 0 ? (
            <p className="text-[11px] text-slate-500">
              {t.profile.noCustomProfiles}
            </p>
          ) : (
            <div className="max-h-32 space-y-1 overflow-y-auto">
              {profiles.map((prof) => {
                const isInProfile = prof.stationIds.includes(station.id);
                return (
                  <button
                    key={prof.id}
                    type="button"
                    onClick={() => toggleStationInProfile(prof.id, station.id)}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                      isInProfile
                        ? 'bg-indigo-600/25 text-indigo-200 border border-indigo-500/40'
                        : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
                    }`}
                  >
                    <span className="truncate">{prof.name}</span>
                    {isInProfile && <Check className="h-3.5 w-3.5 shrink-0 text-indigo-400" />}
                  </button>
                );
              })}
            </div>
          )}
          <form onSubmit={handleQuickCreateProfile} className="flex items-center gap-1.5 pt-1">
            <input
              type="text"
              value={quickProfileName}
              onChange={(e) => setQuickProfileName(e.target.value)}
              placeholder={t.profile.newProfileInlinePlaceholder}
              className="min-w-0 flex-1 rounded-lg border border-slate-800 bg-slate-900 px-2 py-1 text-xs text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-indigo-500 cursor-pointer"
            >
              <Plus className="h-3 w-3" />
              <span>{t.common.create}</span>
            </button>
          </form>
        </div>
      )}
    </article>
  );
}
