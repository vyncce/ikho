'use client';

import { useEffect } from 'react';
import { useRadioStore } from '@/store/useRadioStore';
import type { RadioStation } from '@/types/radio';

export function useKeyboardShortcuts(
  currentStation: RadioStation | null,
  filteredStations: RadioStation[]
): void {
  const playbackStatus = useRadioStore((s) => s.playbackStatus);
  const volume = useRadioStore((s) => s.volume);
  const selectStation = useRadioStore((s) => s.selectStation);
  const setPlaybackStatus = useRadioStore((s) => s.setPlaybackStatus);
  const setVolume = useRadioStore((s) => s.setVolume);
  const toggleMute = useRadioStore((s) => s.toggleMute);
  const playNextStation = useRadioStore((s) => s.playNextStation);
  const playPreviousStation = useRadioStore((s) => s.playPreviousStation);

  // Sync with Navigator Media Session API (OS media keys, lock screen)
  useEffect(() => {
    if (typeof window === 'undefined' || !('mediaSession' in navigator) || !currentStation) {
      return;
    }

    navigator.mediaSession.metadata = new MediaMetadata({
      title: currentStation.name,
      artist: `${currentStation.category} • ${currentStation.country}`,
      album: `ikho Radio (${currentStation.codec.toUpperCase()} ${currentStation.bitrate ?? 128} kbps)`,
    });

    navigator.mediaSession.playbackState =
      playbackStatus === 'playing' ? 'playing' : 'paused';

    navigator.mediaSession.setActionHandler('play', () => {
      setPlaybackStatus('loading', null);
    });
    navigator.mediaSession.setActionHandler('pause', () => {
      setPlaybackStatus('paused', null);
    });
    navigator.mediaSession.setActionHandler('previoustrack', () => {
      playPreviousStation(filteredStations);
    });
    navigator.mediaSession.setActionHandler('nexttrack', () => {
      playNextStation(filteredStations);
    });

    return () => {
      navigator.mediaSession.setActionHandler('play', null);
      navigator.mediaSession.setActionHandler('pause', null);
      navigator.mediaSession.setActionHandler('previoustrack', null);
      navigator.mediaSession.setActionHandler('nexttrack', null);
    };
  }, [
    currentStation,
    playbackStatus,
    filteredStations,
    setPlaybackStatus,
    playPreviousStation,
    playNextStation,
  ]);

  // Global keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.code === 'Space') {
        event.preventDefault();
        if (currentStation) {
          selectStation(currentStation.id);
        }
      } else if (event.key === 'm' || event.key === 'M') {
        event.preventDefault();
        toggleMute();
      } else if (event.code === 'ArrowUp') {
        event.preventDefault();
        setVolume(Math.min(1, Number((volume + 0.05).toFixed(2))));
      } else if (event.code === 'ArrowDown') {
        event.preventDefault();
        setVolume(Math.max(0, Number((volume - 0.05).toFixed(2))));
      } else if (event.code === 'ArrowRight') {
        event.preventDefault();
        playNextStation(filteredStations);
      } else if (event.code === 'ArrowLeft') {
        event.preventDefault();
        playPreviousStation(filteredStations);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [
    currentStation,
    volume,
    filteredStations,
    selectStation,
    toggleMute,
    setVolume,
    playNextStation,
    playPreviousStation,
  ]);
}
