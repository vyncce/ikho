'use client';

import { useState } from 'react';
import {
  AlertCircle,
  ExternalLink,
  Heart,
  Loader2,
  Pause,
  Play,
  RefreshCw,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { SpectrumVisualizer } from '@/components/player/SpectrumVisualizer';
import { getTranslations } from '@/lib/i18n';
import { getStationFaviconUrl } from '@/lib/station-favicon';
import { SYSTEM_PROFILE_ID, useRadioStore } from '@/store/useRadioStore';
import type { RadioStation } from '@/types/radio';

interface PlayerDockProps {
  currentStation: RadioStation | null;
  filteredStations: RadioStation[];
  getFrequencyData: (buffer: Uint8Array<ArrayBuffer>) => boolean;
  onRetry: () => void;
}

export function PlayerDock({
  currentStation,
  filteredStations,
  getFrequencyData,
  onRetry,
}: PlayerDockProps) {
  const playbackStatus = useRadioStore((s) => s.playbackStatus);
  const errorMessage = useRadioStore((s) => s.errorMessage);
  const volume = useRadioStore((s) => s.volume);
  const isMuted = useRadioStore((s) => s.isMuted);
  const visualizerMode = useRadioStore((s) => s.visualizerMode);
  const favoriteIds = useRadioStore((s) => s.favoriteIds);
  const activeProfileId = useRadioStore((s) => s.activeProfileId);
  const locale = useRadioStore((s) => s.locale);
  const isSystemProfile = activeProfileId === SYSTEM_PROFILE_ID;
  const t = getTranslations(locale);
  const selectStation = useRadioStore((s) => s.selectStation);
  const toggleFavorite = useRadioStore((s) => s.toggleFavorite);
  const setVolume = useRadioStore((s) => s.setVolume);
  const toggleMute = useRadioStore((s) => s.toggleMute);
  const playNextStation = useRadioStore((s) => s.playNextStation);
  const playPreviousStation = useRadioStore((s) => s.playPreviousStation);
  const [failedFaviconUrl, setFailedFaviconUrl] = useState<string | null>(null);

  if (!currentStation) {
    return null;
  }

  const isFavorite = favoriteIds.includes(currentStation.id);
  const isPlaying = playbackStatus === 'playing';
  const isLoading = playbackStatus === 'loading';
  const rawFaviconUrl = getStationFaviconUrl(currentStation);
  const faviconUrl =
    rawFaviconUrl && rawFaviconUrl !== failedFaviconUrl ? rawFaviconUrl : null;

  return (
    <footer className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-800/80 bg-slate-950/90 backdrop-blur-xl shadow-2xl">
      {errorMessage && (
        <div className="flex items-center justify-between bg-rose-950/90 border-b border-rose-800/60 px-4 py-1.5 text-xs text-rose-200">
          <div className="flex items-center gap-2 truncate">
            <AlertCircle className="h-3.5 w-3.5 shrink-0 text-rose-400" />
            <span className="truncate">{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="ml-3 inline-flex items-center gap-1 rounded bg-rose-800/80 px-2.5 py-0.5 text-xs font-medium text-white hover:bg-rose-700 transition-colors cursor-pointer"
          >
            <RefreshCw className="h-3 w-3" />
            {t.common.retry}
          </button>
        </div>
      )}

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Left: Station Identity */}
        <div className="flex min-w-0 flex-1 items-center gap-3.5">
          <div
            className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl font-bold shadow-lg ${
              !currentStation.accentColor ? 'border border-slate-700/80' : ''
            } ${
              currentStation.accentColor.toLowerCase() === '#ffffff'
                ? 'text-slate-900'
                : 'text-white'
            }`}
            style={{
              background: !currentStation.accentColor
                ? 'transparent'
                : currentStation.accentColor.toLowerCase() === '#ffffff'
                  ? '#ffffff'
                  : `linear-gradient(135deg, ${currentStation.accentColor}, #1e1b4b)`,
            }}
          >
            {faviconUrl ? (
              <div className="h-full w-full overflow-hidden rounded-xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={faviconUrl}
                  alt={currentStation.name}
                  onError={() => setFailedFaviconUrl(rawFaviconUrl)}
                  className="h-full w-full object-cover"
                />
              </div>
            ) : (
              <span className="text-sm tracking-tight">
                {currentStation.name.slice(0, 2).toUpperCase()}
              </span>
            )}
            {isPlaying && (
              <span className="absolute -right-1 -top-1 flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500" />
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h4 className="truncate text-sm font-semibold text-slate-100">
                {currentStation.name}
              </h4>
              <span className="hidden sm:inline-flex items-center rounded-md bg-slate-800/90 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-400 border border-slate-700/70">
                {currentStation.codec} {currentStation.bitrate ? `${currentStation.bitrate}k` : ''}
              </span>
              {currentStation.isCustom && (
                <span className="hidden md:inline-flex items-center rounded-md bg-indigo-500/15 px-1.5 py-0.5 text-[10px] font-medium text-indigo-300 border border-indigo-500/30">
                  Custom
                </span>
              )}
            </div>
            <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-400">
              <span className="truncate">
                {currentStation.category} • {currentStation.country}
              </span>
              {currentStation.websiteUrl && (
                <a
                  href={currentStation.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 text-slate-400 hover:text-indigo-400 transition-colors"
                  title="Site officiel de la radio"
                >
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={isSystemProfile}
            onClick={() => toggleFavorite(currentStation.id)}
            title={
              isSystemProfile
                ? t.profile.readOnlyFavTooltip
                : isFavorite
                  ? t.player.removeFromFavorites
                  : t.player.addToFavorites
            }
            aria-label={isFavorite ? t.player.removeFromFavorites : t.player.addToFavorites}
            className={`rounded-lg p-2 transition-colors ${
              isSystemProfile
                ? 'opacity-50 cursor-not-allowed text-slate-500'
                : isFavorite
                  ? 'text-rose-400 hover:bg-rose-500/10 cursor-pointer'
                  : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200 cursor-pointer'
            }`}
          >
            <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Center: Transport Controls + Spectrum Visualizer */}
        <div className="flex items-center gap-3 sm:gap-5">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => playPreviousStation(filteredStations)}
              title={t.player.prevStation}
              className="rounded-lg p-2 text-slate-300 hover:bg-slate-800/80 hover:text-white transition-colors cursor-pointer"
            >
              <SkipBack className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => selectStation(currentStation.id)}
              title={isPlaying ? t.player.pause : t.player.play}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-500 active:scale-95 transition-all cursor-pointer"
            >
              {isLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : isPlaying ? (
                <Pause className="h-5 w-5 fill-current" />
              ) : (
                <Play className="h-5 w-5 fill-current ml-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => playNextStation(filteredStations)}
              title={t.player.nextStation}
              className="rounded-lg p-2 text-slate-300 hover:bg-slate-800/80 hover:text-white transition-colors cursor-pointer"
            >
              <SkipForward className="h-4 w-4" />
            </button>
          </div>

          <div className="hidden md:block">
            <SpectrumVisualizer
              playbackStatus={playbackStatus}
              visualizerMode={visualizerMode}
              volume={volume}
              isMuted={isMuted}
              accentColor={currentStation.accentColor}
              getFrequencyData={getFrequencyData}
            />
          </div>
        </div>

        {/* Right: Volume & Status */}
        <div className="hidden sm:flex flex-1 items-center justify-end gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleMute}
              title={isMuted ? t.player.unmute : t.player.mute}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800/80 hover:text-slate-200 transition-colors cursor-pointer"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="h-4 w-4 text-rose-400" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={isMuted ? 0 : volume}
              onChange={(e) => setVolume(Number.parseFloat(e.target.value))}
              aria-label="Volume sonore"
              className="h-1.5 w-24 cursor-pointer appearance-none rounded-lg bg-slate-800 accent-indigo-500"
            />
            <span className="w-8 text-right text-[11px] font-mono text-slate-400">
              {isMuted ? '0%' : `${Math.round(volume * 100)}%`}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
