'use client';

import { useEffect, useRef } from 'react';
import Hls from 'hls.js';
import { useRadioStore } from '@/store/useRadioStore';
import type { RadioStation } from '@/types/radio';

interface AudioEngineReturn {
  getFrequencyData: (targetBuffer: Uint8Array<ArrayBuffer>) => boolean;
  retryPlayback: () => void;
}

export function useAudioEngine(currentStation: RadioStation | null): AudioEngineReturn {
  const playbackStatus = useRadioStore((s) => s.playbackStatus);
  const volume = useRadioStore((s) => s.volume);
  const isMuted = useRadioStore((s) => s.isMuted);
  const setPlaybackStatus = useRadioStore((s) => s.setPlaybackStatus);
  const setVisualizerMode = useRadioStore((s) => s.setVisualizerMode);
  const recordListeningTick = useRadioStore((s) => s.recordListeningTick);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hlsRef = useRef<Hls | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const connectedAudioElementRef = useRef<HTMLAudioElement | null>(null);
  const loadedUrlRef = useRef<string | null>(null);
  const corsFailedUrlsRef = useRef<Set<string>>(new Set());

  // Sync volume & mute state with active audio element
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = isMuted ? 0 : volume;
    audio.muted = isMuted;
  }, [volume, isMuted]);

  // Listening analytics tracker (every 5 seconds while playing)
  useEffect(() => {
    if (playbackStatus !== 'playing' || !currentStation) return;

    const interval = window.setInterval(() => {
      recordListeningTick(currentStation, 5);
    }, 5000);

    return () => {
      window.clearInterval(interval);
    };
  }, [playbackStatus, currentStation, recordListeningTick]);

  // Main stream lifecycle effect
  useEffect(() => {
    if (!currentStation) return;

    if (playbackStatus === 'idle') {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      return;
    }

    if (playbackStatus === 'paused') {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      return;
    }

    if (playbackStatus !== 'loading' && playbackStatus !== 'playing') {
      return;
    }

    const streamUrl = currentStation.streamUrl.trim();
    const isSameUrl = loadedUrlRef.current === streamUrl;

    // If same URL is already loaded and paused, just resume
    if (isSameUrl && audioRef.current && audioRef.current.paused && playbackStatus === 'loading') {
      audioRef.current
        .play()
        .then(() => {
          setPlaybackStatus('playing', null);
        })
        .catch(() => {
          // Will reload below if simple resume fails
          loadedUrlRef.current = null;
        });
      if (loadedUrlRef.current === streamUrl) {
        return;
      }
    }

    if (isSameUrl && playbackStatus === 'playing') {
      return;
    }

    let isCancelled = false;

    const cleanupCurrentStream = () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
      if (audioRef.current) {
        audioRef.current.onplaying = null;
        audioRef.current.onwaiting = null;
        audioRef.current.onerror = null;
        audioRef.current.pause();
        audioRef.current.removeAttribute('src');
        audioRef.current.load();
      }
    };

    const startStream = (useCors: boolean) => {
      if (isCancelled) return;

      cleanupCurrentStream();

      const audio = new Audio();
      audio.preload = 'auto';
      audio.volume = useRadioStore.getState().isMuted ? 0 : useRadioStore.getState().volume;
      audio.muted = useRadioStore.getState().isMuted;

      if (useCors) {
        audio.crossOrigin = 'anonymous';
      }

      audioRef.current = audio;
      loadedUrlRef.current = streamUrl;

      const connectWebAudio = () => {
        if (!useCors) {
          setVisualizerMode('reactive-fallback');
          return;
        }
        try {
          const AudioContextClass =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          if (!audioCtxRef.current) {
            audioCtxRef.current = new AudioContextClass();
          }
          const ctx = audioCtxRef.current;
          if (ctx.state === 'suspended') {
            void ctx.resume();
          }
          if (!analyserRef.current) {
            const analyser = ctx.createAnalyser();
            analyser.fftSize = 128;
            analyser.smoothingTimeConstant = 0.82;
            analyser.connect(ctx.destination);
            analyserRef.current = analyser;
          }
          if (connectedAudioElementRef.current !== audio && analyserRef.current) {
            const source = ctx.createMediaElementSource(audio);
            source.connect(analyserRef.current);
            connectedAudioElementRef.current = audio;
          }
          setVisualizerMode('web-audio');
        } catch {
          setVisualizerMode('reactive-fallback');
        }
      };

      let attemptCancelled = false;

      audio.onplaying = () => {
        if (isCancelled || attemptCancelled || audioRef.current !== audio) return;
        connectWebAudio();
        setPlaybackStatus('playing', null);
      };

      audio.onwaiting = () => {
        if (isCancelled || attemptCancelled || audioRef.current !== audio) return;
        setPlaybackStatus('loading', null);
      };

      const handleStreamError = (err?: unknown) => {
        if (isCancelled || attemptCancelled || audioRef.current !== audio) return;
        if (err instanceof DOMException && err.name === 'AbortError') return;
        attemptCancelled = true;
        // Automatic fallback: if CORS attempt failed, retry immediately without CORS
        if (useCors && !corsFailedUrlsRef.current.has(streamUrl)) {
          corsFailedUrlsRef.current.add(streamUrl);
          setVisualizerMode('reactive-fallback');
          startStream(false);
          return;
        }
        loadedUrlRef.current = null;
        setPlaybackStatus(
          'error',
          `Flux indisponible ou bloqué (${currentStation.name}). Vérifiez l'URL ou votre connexion.`
        );
      };

      audio.onerror = () => handleStreamError();

      const isHls =
        currentStation.codec === 'hls' ||
        streamUrl.toLowerCase().includes('.m3u8');

      if (isHls && Hls.isSupported()) {
        const hls = new Hls({
          enableWorker: true,
          lowLatencyMode: true,
          xhrSetup: (xhr) => {
            xhr.withCredentials = false;
          },
        });
        hlsRef.current = hls;
        hls.loadSource(streamUrl);
        hls.attachMedia(audio);
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          if (isCancelled || attemptCancelled || audioRef.current !== audio) return;
          audio.play().catch(handleStreamError);
        });
        hls.on(Hls.Events.ERROR, (_event, data) => {
          if (data.fatal) {
            handleStreamError();
          }
        });
      } else {
        audio.src = streamUrl;
        audio.play().catch(handleStreamError);
      }
    };

    const shouldTryCors = !corsFailedUrlsRef.current.has(streamUrl);
    startStream(shouldTryCors);

    return () => {
      isCancelled = true;
    };
  }, [currentStation, playbackStatus, setPlaybackStatus, setVisualizerMode]);

  // Unmount cleanup
  useEffect(() => {
    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
      }
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.removeAttribute('src');
      }
    };
  }, []);

  const getFrequencyData = (targetBuffer: Uint8Array<ArrayBuffer>): boolean => {
    const analyser = analyserRef.current;
    if (!analyser) return false;
    analyser.getByteFrequencyData(targetBuffer);
    // Check if the analyser has non-zero energy (some servers allow CORS headers on redirect but taint audio)
    let sum = 0;
    for (let i = 0; i < targetBuffer.length; i++) {
      sum += targetBuffer[i] ?? 0;
    }
    return sum > 0;
  };

  const retryPlayback = () => {
    loadedUrlRef.current = null;
    setPlaybackStatus('loading', null);
  };

  return {
    getFrequencyData,
    retryPlayback,
  };
}
