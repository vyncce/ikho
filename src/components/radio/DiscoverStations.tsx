'use client';

import { useEffect, useState } from 'react';
import {
  Check,
  Globe,
  Loader2,
  Play,
  Plus,
  Search,
  Smartphone,
} from 'lucide-react';
import type { DiscoverStationResult } from '@/app/api/discover/route';
import { getTranslations } from '@/lib/i18n';
import { getStationFaviconUrl } from '@/lib/station-favicon';
import {
  getSystemProfile,
  SYSTEM_PROFILE_ID,
  useRadioStore,
} from '@/store/useRadioStore';
import type { RadioStation } from '@/types/radio';

interface DiscoverStationsProps {
  allStations: RadioStation[];
}

const POPULAR_TAGS = [
  'jazz',
  'electro',
  'rock',
  'classical',
  'ambient',
  'lofi',
  'soul',
  'news',
];

const COUNTRY_OPTIONS = [
  { code: 'ALL', label: 'Tous les pays' },
  { code: 'FR', label: 'France' },
  { code: 'US', label: 'États-Unis' },
  { code: 'GB', label: 'Royaume-Uni' },
  { code: 'DE', label: 'Allemagne' },
  { code: 'CH', label: 'Suisse' },
  { code: 'BE', label: 'Belgique' },
  { code: 'CA', label: 'Canada' },
  { code: 'JP', label: 'Japon' },
];

export function DiscoverStations({ allStations }: DiscoverStationsProps) {
  const addCustomStation = useRadioStore((s) => s.addCustomStation);
  const selectStation = useRadioStore((s) => s.selectStation);
  const activeProfileId = useRadioStore((s) => s.activeProfileId);
  const toggleStationInProfile = useRadioStore((s) => s.toggleStationInProfile);
  const profiles = useRadioStore((s) => s.profiles);
  const locale = useRadioStore((s) => s.locale);
  const t = getTranslations(locale);

  const [query, setQuery] = useState('');
  const [country, setCountry] = useState('FR');
  const [tag, setTag] = useState('');
  const [iosOnly, setIosOnly] = useState(false);
  const [results, setResults] = useState<DiscoverStationResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const existingByUrl = new Map<string, RadioStation>();
  for (const s of allStations) {
    existingByUrl.set(s.streamUrl.trim().toLowerCase(), s);
  }

  const activeProfile =
    activeProfileId === SYSTEM_PROFILE_ID
      ? getSystemProfile()
      : profiles.find((p) => p.id === activeProfileId) ?? getSystemProfile();
  const activeProfileStationIds = new Set(activeProfile.stationIds);

  const runSearch = async (overrideTag?: string) => {
    const activeTag = overrideTag !== undefined ? overrideTag : tag;
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set('q', query.trim());
      if (country !== 'ALL') params.set('country', country);
      if (activeTag.trim()) params.set('tag', activeTag.trim());
      if (iosOnly) params.set('iosCompatible', '1');
      params.set('limit', '30');

      const res = await fetch(`/api/discover?${params.toString()}`);
      const data = (await res.json()) as {
        stations?: DiscoverStationResult[];
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || 'Erreur lors de la recherche Radio Browser.');
      }
      setResults(data.stations ?? []);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Impossible de charger les stations.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void runSearch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleToggleStationInActiveProfile = (item: DiscoverStationResult) => {
    const existing = existingByUrl.get(item.streamUrl.trim().toLowerCase());
    if (existing) {
      if (activeProfileId !== SYSTEM_PROFILE_ID) {
        toggleStationInProfile(activeProfileId, existing.id);
      }
      return;
    }

    handleAddStation(item, false);
  };

  const handleAddStation = (item: DiscoverStationResult, playNow: boolean) => {
    const existing = existingByUrl.get(item.streamUrl.trim().toLowerCase());
    if (existing) {
      if (
        activeProfileId !== SYSTEM_PROFILE_ID &&
        !activeProfileStationIds.has(existing.id)
      ) {
        toggleStationInProfile(activeProfileId, existing.id);
      }
      if (playNow) selectStation(existing.id);
      return;
    }

    const created = addCustomStation({
      name: item.name,
      streamUrl: item.streamUrl,
      websiteUrl: item.websiteUrl,
      logoUrl: item.logoUrl,
      category: item.category,
      tags: item.tags,
      country: item.country,
      countryCode: item.countryCode,
      bitrate: item.bitrate,
      codec: item.codec,
      accentColor: item.accentColor,
      description: item.description,
    });

    if (
      activeProfileId !== SYSTEM_PROFILE_ID &&
      profiles.some((p) => p.id === activeProfileId)
    ) {
      toggleStationInProfile(activeProfileId, created.id);
    }

    if (playNow) {
      selectStation(created.id);
    }
  };

  return (
    <section className="space-y-4">
      {/* Search Bar */}
      <div className="rounded-2xl border border-slate-800/80 bg-slate-900/50 p-4 backdrop-blur-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-indigo-400" />
            <h2 className="text-sm font-semibold text-white">
              {t.discover.title}
            </h2>
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={iosOnly}
              onChange={(e) => setIosOnly(e.target.checked)}
              className="rounded border-slate-700 bg-slate-950 text-indigo-500"
            />
            <Smartphone className="h-3.5 w-3.5 text-emerald-400" />
            <span>{t.discover.iosOnlyLabel}</span>
          </label>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runSearch();
          }}
          className="flex flex-wrap items-center gap-2"
        >
          <div className="relative min-w-50 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.discover.searchPlaceholder}
              className="w-full rounded-xl border border-slate-800 bg-slate-950 py-2 pl-9 pr-3 text-xs text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <select
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none cursor-pointer"
          >
            {COUNTRY_OPTIONS.map((opt) => (
              <option key={opt.code} value={opt.code}>
                {opt.code === 'ALL' ? t.discover.allCountries : opt.label}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            placeholder={t.discover.tagPlaceholder}
            className="w-36 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          />

          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {isLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Search className="h-3.5 w-3.5" />
            )}
            <span>{t.discover.searchBtn}</span>
          </button>
        </form>

        {/* Quick Tags */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-slate-500 mr-1">{t.discover.quickTags}</span>
          {POPULAR_TAGS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                const next = tag === t ? '' : t;
                setTag(next);
                void runSearch(next);
              }}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                tag === t
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-950 text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-slate-800'
              }`}
            >
              #{t}
            </button>
          ))}
        </div>
      </div>

      {errorMessage && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
          {errorMessage}
        </div>
      )}

      {/* Results List (1 column) */}
      {isLoading ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/40 py-14 text-xs text-slate-400">
          <Loader2 className="mr-2 h-4 w-4 animate-spin text-indigo-400" />
          <span>{t.discover.loading}</span>
        </div>
      ) : results.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 py-12 text-center text-xs text-slate-400">
          {t.discover.empty}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {results.map((item) => {
            const existing = existingByUrl.get(
              item.streamUrl.trim().toLowerCase()
            );
            const alreadyAdded = Boolean(
              existing &&
                (activeProfileId === SYSTEM_PROFILE_ID
                  ? activeProfileStationIds.has(existing.id) || existing.isCustom
                  : activeProfileStationIds.has(existing.id))
            );
            const faviconUrl = getStationFaviconUrl(item);

            return (
              <div
                key={item.externalId}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800/80 bg-slate-900/60 px-4 py-2.5 hover:border-slate-700 transition-colors"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleAddStation(item, true)}
                    title="Ajouter et écouter immédiatement"
                    className="group relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg text-white shadow-sm cursor-pointer"
                    style={{
                      background: `linear-gradient(135deg, ${item.accentColor}, #0f172a)`,
                    }}
                  >
                    {faviconUrl && (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={faviconUrl}
                          alt=""
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                          className="absolute inset-0 h-full w-full object-cover opacity-85"
                        />
                        <span className="absolute inset-0 bg-slate-950/40 group-hover:bg-slate-950/60 transition-colors" />
                      </>
                    )}
                    <Play className="station-play-icon relative z-10 h-4 w-4 fill-current ml-0.5 drop-shadow" />
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-sm font-semibold text-white">
                        {item.name}
                      </span>
                      <span className="text-xs text-indigo-400">
                        {item.category}
                      </span>
                      <span className="text-xs text-slate-500">•</span>
                      <span className="text-xs text-slate-400">
                        {item.countryCode}
                      </span>
                      <span className="rounded bg-slate-950 px-1.5 py-0.5 text-[10px] font-mono uppercase text-emerald-400 border border-slate-800">
                        {item.codec} {item.bitrate ? `${item.bitrate}k` : ''}
                      </span>
                      {item.isIosCompatible ? (
                        <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-medium text-emerald-300 border border-emerald-500/30">
                          {t.discover.iosOk}
                        </span>
                      ) : (
                        <span className="rounded bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-medium text-amber-300 border border-amber-500/30">
                          {t.discover.notIos}
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs text-slate-400">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {alreadyAdded ? (
                    activeProfileId === SYSTEM_PROFILE_ID ? (
                      <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300">
                        <Check className="h-3.5 w-3.5" />
                        <span>{t.common.added}</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleToggleStationInActiveProfile(item)}
                        title={t.common.delete}
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300 hover:border-rose-500/40 hover:bg-rose-500/15 hover:text-rose-300 transition-colors cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>{t.common.added}</span>
                      </button>
                    )
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleToggleStationInActiveProfile(item)}
                      className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-3 py-1.5 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/30 transition-colors cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>{t.common.add}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
