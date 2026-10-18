'use client';

import { useEffect, useRef } from 'react';
import type { PlaybackStatus, VisualizerMode } from '@/types/radio';

interface SpectrumVisualizerProps {
  playbackStatus: PlaybackStatus;
  visualizerMode: VisualizerMode;
  volume: number;
  isMuted: boolean;
  accentColor: string;
  getFrequencyData: (buffer: Uint8Array<ArrayBuffer>) => boolean;
}

export function SpectrumVisualizer({
  playbackStatus,
  visualizerMode,
  volume,
  isMuted,
  accentColor,
  getFrequencyData,
}: SpectrumVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const smoothedBarsRef = useRef<Float32Array>(new Float32Array(32));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const barCount = 32;
    const freqBuffer = new Uint8Array(64);
    let animationFrameId = 0;
    let phase = 0;

    const renderFrame = () => {
      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      const isActive = playbackStatus === 'playing' && !isMuted && volume > 0;
      const effectiveGain = isMuted ? 0 : Math.max(0.25, volume);
      let hasRealAudioData = false;

      if (isActive && visualizerMode === 'web-audio') {
        hasRealAudioData = getFrequencyData(freqBuffer);
      }

      phase += 0.09;
      const gap = 3;
      const barWidth = Math.max(2, (width - gap * (barCount - 1)) / barCount);

      for (let i = 0; i < barCount; i++) {
        let targetNormalized = 0.08;

        if (isActive) {
          if (hasRealAudioData) {
            const rawVal = freqBuffer[i] ?? 0;
            targetNormalized = Math.max(0.08, (rawVal / 255) * effectiveGain);
          } else {
            // Reactive harmonic synthesis when server blocks CORS headers
            const centerBias = 1 - Math.abs(i - barCount * 0.42) / (barCount * 0.65);
            const wave1 = Math.sin(phase * 1.3 + i * 0.45) * 0.5 + 0.5;
            const wave2 = Math.cos(phase * 2.1 - i * 0.28) * 0.5 + 0.5;
            const wave3 = Math.sin(phase * 3.4 + i * 0.9) * 0.5 + 0.5;
            const energy = (wave1 * 0.45 + wave2 * 0.35 + wave3 * 0.2) * Math.max(0.25, centerBias);
            targetNormalized = Math.max(0.1, Math.min(0.95, energy * effectiveGain));
          }
        } else if (playbackStatus === 'loading') {
          const pulse = Math.sin(phase * 1.8 + i * 0.3) * 0.5 + 0.5;
          targetNormalized = 0.12 + pulse * 0.25;
        }

        const prev = smoothedBarsRef.current[i] ?? 0.08;
        const next = prev + (targetNormalized - prev) * 0.24;
        smoothedBarsRef.current[i] = next;

        const barHeight = Math.max(3, next * (height - 4));
        const x = i * (barWidth + gap);
        const y = height - barHeight;

        const gradient = ctx.createLinearGradient(0, height, 0, 0);
        gradient.addColorStop(0, '#6366f1'); // Indigo 500
        gradient.addColorStop(0.6, accentColor || '#818cf8');
        gradient.addColorStop(1, '#34d399'); // Emerald 400

        ctx.fillStyle = isActive || playbackStatus === 'loading' ? gradient : 'rgba(100, 116, 139, 0.35)';
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, 2);
        ctx.fill();
      }

      animationFrameId = window.requestAnimationFrame(renderFrame);
    };

    animationFrameId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
    };
  }, [playbackStatus, visualizerMode, volume, isMuted, accentColor, getFrequencyData]);

  return (
    <div className="relative flex items-center gap-2">
      <canvas
        ref={canvasRef}
        width={220}
        height={38}
        className="h-[38px] w-[160px] sm:w-[220px] rounded-md bg-slate-900/70 px-2 py-1 border border-slate-800/80"
        aria-label="Visualiseur de spectre audio en temps réel"
      />
      <span
        title={
          visualizerMode === 'web-audio'
            ? 'Analyse spectrale Web Audio API directe'
            : 'Mode réactif sans CORS (protection anti-coupure audio active)'
        }
        className="hidden xl:inline-flex items-center gap-1 rounded-full bg-slate-900 px-2 py-0.5 text-[10px] font-medium text-slate-400 border border-slate-800"
      >
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            playbackStatus === 'playing'
              ? visualizerMode === 'web-audio'
                ? 'bg-emerald-400'
                : 'bg-indigo-400'
              : 'bg-slate-600'
          }`}
        />
        {visualizerMode === 'web-audio' ? 'DSP Live' : 'Safe Stream'}
      </span>
    </div>
  );
}
