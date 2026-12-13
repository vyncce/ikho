'use client';

import { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileAudio,
  FileText,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';
import { getTranslations } from '@/lib/i18n';
import { downloadM3UFile, parseM3UContent } from '@/lib/m3u-parser';
import { exportCatalogAndStatsToPDF } from '@/lib/pdf-exporter';
import { useRadioStore } from '@/store/useRadioStore';
import type { RadioStation } from '@/types/radio';

interface ImportExportModalProps {
  isOpen: boolean;
  allStations: RadioStation[];
  customStations: RadioStation[];
  onClose: () => void;
}

export function ImportExportModal({
  isOpen,
  allStations,
  customStations,
  onClose,
}: ImportExportModalProps) {
  const favoriteIds = useRadioStore((s) => s.favoriteIds);
  const locale = useRadioStore((s) => s.locale);
  const listeningHistory = useRadioStore((s) => s.listeningHistory);
  const importCustomStations = useRadioStore((s) => s.importCustomStations);
  const resetToSystemStations = useRadioStore((s) => s.resetToSystemStations);
  const t = getTranslations(locale);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [rawM3uText, setRawM3uText] = useState('');
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const favoriteStations = allStations.filter((s) => favoriteIds.includes(s.id));

  const runImport = (text: string, sourceLabel?: string) => {
    const parsed = parseM3UContent(text);
    const addedCount = importCustomStations(parsed);
    setFeedbackMessage(
      `${addedCount} / ${parsed.length} stream(s) imported${sourceLabel ? ` (${sourceLabel})` : ''}.`
    );
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    runImport(text, file.name);
    event.target.value = '';
  };

  const handlePasteImport = () => {
    if (!rawM3uText.trim()) return;
    runImport(rawM3uText);
    setRawM3uText('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md">
      <div className="relative w-full max-w-2xl rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-base font-bold text-white">
              {t.importExport.title}
            </h2>
            <p className="text-xs text-slate-400">
              {t.importExport.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {feedbackMessage && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>{feedbackMessage}</span>
          </div>
        )}

        {/* Section 1: Export M3U8 & PDF */}
        <div className="mt-5 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            {t.importExport.exportSection}
          </h3>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                const target =
                  customStations.length > 0 ? customStations : allStations;
                downloadM3UFile(target, 'ikho-mes-flux-customs.m3u8');
                setFeedbackMessage(
                  `Playlist M3U8 générée (${target.length} stations).`
                );
              }}
              className="flex items-start gap-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 text-left hover:border-indigo-500/60 hover:bg-slate-950 transition-all cursor-pointer"
            >
              <div className="rounded-lg bg-indigo-500/15 p-2 text-indigo-400">
                <FileAudio className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-semibold text-white">
                  {t.importExport.exportCustom}
                </div>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  {customStations.length > 0
                    ? `${customStations.length} station(s) personnalisée(s)`
                    : `Aucun flux perso — exportera les ${allStations.length} stations`}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                downloadM3UFile(allStations, 'ikho-catalogue-complet.m3u8');
                setFeedbackMessage(
                  `Catalogue complet exporté en M3U8 (${allStations.length} stations).`
                );
              }}
              className="flex items-start gap-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 text-left hover:border-emerald-500/60 hover:bg-slate-950 transition-all cursor-pointer"
            >
              <div className="rounded-lg bg-emerald-500/15 p-2 text-emerald-400">
                <Download className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-semibold text-white">
                  {t.importExport.exportAll}
                </div>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  Toutes les {allStations.length} radios (embarquées + personnalisées)
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                const target =
                  favoriteStations.length > 0 ? favoriteStations : allStations;
                downloadM3UFile(target, 'ikho-favoris.m3u8');
                setFeedbackMessage(
                  `Playlist Favoris exportée (${target.length} stations).`
                );
              }}
              className="flex items-start gap-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 text-left hover:border-rose-500/60 hover:bg-slate-950 transition-all cursor-pointer"
            >
              <div className="rounded-lg bg-rose-500/15 p-2 text-rose-400">
                <FileAudio className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-semibold text-white">
                  {t.importExport.exportFavorites}
                </div>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  {favoriteStations.length} station(s) marquée(s) en favori
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                exportCatalogAndStatsToPDF(
                  allStations,
                  favoriteIds,
                  listeningHistory
                );
                setFeedbackMessage('Catalogue & Bilan PDF généré avec succès.');
              }}
              className="flex items-start gap-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 text-left hover:border-amber-500/60 hover:bg-slate-950 transition-all cursor-pointer"
            >
              <div className="rounded-lg bg-amber-500/15 p-2 text-amber-400">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-semibold text-white">
                  {t.importExport.exportPdf}
                </div>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  {t.importExport.exportPdfDesc}
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* Section 2: Import M3U / M3U8 */}
        <div className="mt-6 space-y-3 border-t border-slate-800 pt-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            {t.importExport.importSection}
          </h3>

          <div className="flex flex-col gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept=".m3u,.m3u8,audio/x-mpegurl,application/vnd.apple.mpegurl,text/plain"
              onChange={handleFileUpload}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-700 bg-slate-950/60 px-4 py-6 text-center hover:border-indigo-500 hover:bg-slate-950 transition-colors cursor-pointer"
            >
              <Upload className="h-6 w-6 text-indigo-400 mb-2" />
              <span className="text-xs font-semibold text-slate-200">
                {t.importExport.selectFile}
              </span>
              <span className="mt-1 text-[11px] text-slate-500">
                {t.importExport.selectFileHint}
              </span>
            </button>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-400">
                {t.importExport.pasteLabel}
              </label>
              <textarea
                rows={4}
                value={rawM3uText}
                onChange={(e) => setRawM3uText(e.target.value)}
                placeholder={`#EXTM3U\n#EXTINF:-1 group-title="Jazz & Soul",My Jazz Radio\nhttps://stream.example.com/jazz.mp3`}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs font-mono text-slate-200 placeholder-slate-600 focus:border-indigo-500 focus:outline-none"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={!rawM3uText.trim()}
                  onClick={handlePasteImport}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-40 transition-colors cursor-pointer"
                >
                  {t.importExport.importTextBtn}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Reset to System Stations */}
        <div className="mt-6 space-y-3 border-t border-slate-800 pt-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            {t.importExport.resetSection}
          </h3>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/30 bg-rose-950/20 p-3.5">
            <p className="text-xs text-slate-300 max-w-md">
              {t.importExport.resetDesc}
            </p>
            <button
              type="button"
              onClick={() => {
                resetToSystemStations();
                setFeedbackMessage(t.importExport.resetDone);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-600/20 px-3.5 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-600/35 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t.importExport.resetBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
