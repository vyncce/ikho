'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  Play,
  Radio,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { STATION_CATEGORIES } from '@/data/default-stations';
import { inferStreamCodec } from '@/lib/m3u-parser';
import { useRadioStore } from '@/store/useRadioStore';
import type {
  NewStationInput,
  RadioStation,
  StationCategory,
  StreamFormat,
} from '@/types/radio';

interface AddStationModalProps {
  isOpen: boolean;
  editingStation: RadioStation | null;
  onClose: () => void;
}

const COLOR_OPTIONS = [
  '#6366f1',
  '#10b981',
  '#ec4899',
  '#f59e0b',
  '#06b6d4',
  '#8b5cf6',
  '#f43f5e',
  '#3b82f6',
];

export function AddStationModal({
  isOpen,
  editingStation,
  onClose,
}: AddStationModalProps) {
  const addCustomStation = useRadioStore((s) => s.addCustomStation);
  const updateCustomStation = useRadioStore((s) => s.updateCustomStation);
  const selectStation = useRadioStore((s) => s.selectStation);

  const [name, setName] = useState(editingStation?.name ?? '');
  const [streamUrl, setStreamUrl] = useState(editingStation?.streamUrl ?? '');
  const [websiteUrl, setWebsiteUrl] = useState(editingStation?.websiteUrl ?? '');
  const [category, setCategory] = useState<StationCategory>(
    editingStation?.category ?? 'Eclectic'
  );
  const [country, setCountry] = useState(editingStation?.country ?? 'France');
  const [countryCode, setCountryCode] = useState(
    editingStation?.countryCode ?? 'FR'
  );
  const [bitrate, setBitrate] = useState(
    String(editingStation?.bitrate ?? 192)
  );
  const [codec, setCodec] = useState<StreamFormat>(
    editingStation?.codec ?? 'aac'
  );
  const [tagsInput, setTagsInput] = useState(
    editingStation?.tags.join(', ') ?? 'Live, Custom'
  );
  const [accentColor, setAccentColor] = useState(
    editingStation?.accentColor ?? '#6366f1'
  );
  const [description, setDescription] = useState(
    editingStation?.description ?? ''
  );
  const [playImmediately, setPlayImmediately] = useState(true);

  // Live stream tester state
  const [testStatus, setTestStatus] = useState<
    'idle' | 'testing' | 'success' | 'error'
  >('idle');
  const [testAudio, setTestAudio] = useState<HTMLAudioElement | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  if (!isOpen) return null;

  const stopTestAudio = () => {
    if (testAudio) {
      testAudio.pause();
      testAudio.removeAttribute('src');
      setTestAudio(null);
    }
    if (testStatus === 'testing' || testStatus === 'success') {
      setTestStatus('idle');
    }
  };

  const handleClose = () => {
    stopTestAudio();
    onClose();
  };

  const handleUrlChange = (nextUrl: string) => {
    setStreamUrl(nextUrl);
    setCodec(inferStreamCodec(nextUrl));
    setFormError(null);
    if (testStatus !== 'idle') {
      stopTestAudio();
    }
  };

  const handleTestStream = () => {
    if (testAudio) {
      stopTestAudio();
      return;
    }

    const trimmed = streamUrl.trim();
    if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
      setFormError('Veuillez saisir une URL valide commençant par http:// ou https://');
      return;
    }

    setTestStatus('testing');
    const preview = new Audio(trimmed);
    preview.volume = 0.5;
    setTestAudio(preview);

    preview.onplaying = () => {
      setTestStatus('success');
    };
    preview.onerror = () => {
      setTestStatus('error');
      setTestAudio(null);
    };

    preview.play().catch(() => {
      setTestStatus('error');
      setTestAudio(null);
    });
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    stopTestAudio();

    const trimmedName = name.trim();
    const trimmedUrl = streamUrl.trim();

    if (!trimmedName) {
      setFormError('Le nom de la radio est requis.');
      return;
    }

    if (!trimmedUrl.startsWith('http://') && !trimmedUrl.startsWith('https://')) {
      setFormError("L'URL du flux doit commencer par http:// ou https://");
      return;
    }

    const parsedBitrate = Number.parseInt(bitrate, 10);
    const cleanTags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const payload: NewStationInput = {
      name: trimmedName,
      streamUrl: trimmedUrl,
      websiteUrl: websiteUrl.trim() || undefined,
      category,
      tags: cleanTags.length > 0 ? cleanTags : ['Custom'],
      country: country.trim() || 'International',
      countryCode: (countryCode.trim() || 'INT').toUpperCase().slice(0, 3),
      bitrate: !Number.isNaN(parsedBitrate) && parsedBitrate > 0 ? parsedBitrate : 128,
      codec,
      accentColor,
      description:
        description.trim() ||
        `Flux personnalisé (${category} • ${codec.toUpperCase()}).`,
    };

    if (editingStation) {
      updateCustomStation(editingStation.id, payload);
    } else {
      const created = addCustomStation(payload);
      if (playImmediately) {
        selectStation(created.id);
      }
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md">
      <div className="relative w-full max-w-xl rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-400">
              <Radio className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                {editingStation
                  ? 'Modifier la station personnalisée'
                  : 'Ajouter un flux radio personnalisé'}
              </h2>
              <p className="text-xs text-slate-400">
                Stocké localement dans votre navigateur et exportable en .M3U8 / PDF
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {formError && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Nom de la station *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: FIP Autour du Groove, BBC Radio 6, Lofi Beats..."
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-300 mb-1">
                URL du flux audio direct (MP3, AAC, Ogg, HLS .m3u8) *
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  required
                  value={streamUrl}
                  onChange={(e) => handleUrlChange(e.target.value)}
                  placeholder="https://icecast.radiofrance.fr/fip-hifi.aac"
                  className="flex-1 rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-xs font-mono text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleTestStream}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                    testStatus === 'success'
                      ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                      : testStatus === 'error'
                        ? 'border-rose-500/50 bg-rose-500/15 text-rose-300'
                        : 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                  }`}
                >
                  {testStatus === 'testing' ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Test...</span>
                    </>
                  ) : testAudio ? (
                    <>
                      <Square className="h-3.5 w-3.5 fill-current" />
                      <span>Stop test</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" />
                      <span>Tester l’URL</span>
                    </>
                  )}
                </button>
              </div>
              {testStatus === 'success' && (
                <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-emerald-400">
                  <Volume2 className="h-3.5 w-3.5" />
                  Flux audio validé et en cours d’aperçu sonore !
                </p>
              )}
              {testStatus === 'error' && (
                <p className="mt-1.5 text-[11px] text-amber-400">
                  Le test direct a échoué (flux hors-ligne ou nécessite le lecteur HLS). Vous pouvez tout de même l’enregistrer.
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Catégorie musicale
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as StationCategory)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
              >
                {STATION_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Codec
                </label>
                <select
                  value={codec}
                  onChange={(e) => setCodec(e.target.value as StreamFormat)}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
                >
                  <option value="aac">AAC</option>
                  <option value="mp3">MP3</option>
                  <option value="hls">HLS (.m3u8)</option>
                  <option value="ogg">OGG / Opus</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Bitrate (kbps)
                </label>
                <input
                  type="number"
                  min={32}
                  max={1411}
                  value={bitrate}
                  onChange={(e) => setBitrate(e.target.value)}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Pays & Code ISO
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="France"
                  className="flex-1 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
                />
                <input
                  type="text"
                  maxLength={3}
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value.toUpperCase())}
                  placeholder="FR"
                  className="w-16 rounded-xl border border-slate-800 bg-slate-950 px-2.5 py-2 text-center text-xs uppercase text-white focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Site web officiel (optionnel)
              </label>
              <input
                type="url"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Tags (séparés par des virgules)
              </label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="Jazz, Chill, Sans Pub, Hi-Fi"
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Description
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Courte description de la programmation musicale..."
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-4 pt-1">
              <div>
                <span className="block text-xs font-medium text-slate-300 mb-1.5">
                  Couleur d’accentuation
                </span>
                <div className="flex items-center gap-2">
                  {COLOR_OPTIONS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setAccentColor(color)}
                      className={`h-6 w-6 rounded-full transition-transform cursor-pointer ${
                        accentColor === color
                          ? 'scale-125 ring-2 ring-white ring-offset-2 ring-offset-slate-900'
                          : ' opacity-75 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: color }}
                      aria-label={`Choisir la couleur ${color}`}
                    />
                  ))}
                </div>
              </div>

              {!editingStation && (
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={playImmediately}
                    onChange={(e) => setPlayImmediately(e.target.checked)}
                    className="rounded border-slate-700 bg-slate-950 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span>Lancer l’écoute immédiatement</span>
                </label>
              )}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-slate-800 pt-4">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-700 transition-colors cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white shadow-lg shadow-indigo-600/25 hover:bg-indigo-500 transition-colors cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{editingStation ? 'Enregistrer' : 'Ajouter à mes radios'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
