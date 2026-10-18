'use client';

import { useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  Award,
  Clock,
  FileText,
  Headphones,
  Radio,
  Trash2,
} from 'lucide-react';
import { exportCatalogAndStatsToPDF } from '@/lib/pdf-exporter';
import { useRadioStore } from '@/store/useRadioStore';
import type { RadioStation } from '@/types/radio';

interface ListeningAnalyticsProps {
  allStations: RadioStation[];
}

interface StationBarDatum {
  name: string;
  minutes: number;
  category: string;
}

interface CategoryPieDatum {
  name: string;
  value: number;
}

interface HourlyDatum {
  hourLabel: string;
  minutes: number;
}

const CHART_COLORS = [
  '#6366f1', // Indigo 500
  '#10b981', // Emerald 500
  '#ec4899', // Pink 500
  '#f59e0b', // Amber 500
  '#06b6d4', // Cyan 500
  '#8b5cf6', // Violet 500
  '#f43f5e', // Rose 500
];

export function ListeningAnalytics({ allStations }: ListeningAnalyticsProps) {
  const listeningHistory = useRadioStore((s) => s.listeningHistory);
  const hourlyDistribution = useRadioStore((s) => s.hourlyDistribution);
  const favoriteIds = useRadioStore((s) => s.favoriteIds);
  const clearAnalytics = useRadioStore((s) => s.clearAnalytics);

  // Isolate Recharts from SSR
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => {
    setIsMounted(true);
  }, []);

  const totalSeconds = listeningHistory.reduce(
    (sum, item) => sum + item.secondsListened,
    0
  );
  const totalMinutes = Math.round(totalSeconds / 60);

  // Aggregate by station
  const stationTotalsMap = new Map<
    string,
    { name: string; seconds: number; category: string }
  >();
  for (const item of listeningHistory) {
    const prev = stationTotalsMap.get(item.stationId);
    if (prev) {
      prev.seconds += item.secondsListened;
    } else {
      stationTotalsMap.set(item.stationId, {
        name: item.stationName,
        seconds: item.secondsListened,
        category: item.category,
      });
    }
  }

  const topStationsData: StationBarDatum[] = Array.from(stationTotalsMap.values())
    .sort((a, b) => b.seconds - a.seconds)
    .slice(0, 8)
    .map((entry) => ({
      name: entry.name.length > 18 ? `${entry.name.slice(0, 16)}…` : entry.name,
      minutes: Number((entry.seconds / 60).toFixed(1)),
      category: entry.category,
    }));

  // Aggregate by category (if no listening time yet, show catalog distribution by genre)
  const hasListeningData = totalSeconds > 0;
  const categoryMap = new Map<string, number>();

  if (hasListeningData) {
    for (const item of listeningHistory) {
      const prev = categoryMap.get(item.category) ?? 0;
      categoryMap.set(item.category, prev + item.secondsListened);
    }
  } else {
    for (const station of allStations) {
      const prev = categoryMap.get(station.category) ?? 0;
      categoryMap.set(station.category, prev + 1);
    }
  }

  const categoryPieData: CategoryPieDatum[] = Array.from(categoryMap.entries()).map(
    ([name, rawVal]) => ({
      name,
      value: hasListeningData ? Number((rawVal / 60).toFixed(1)) : rawVal,
    })
  );

  // Hourly profile (00h -> 23h)
  const hourlyData: HourlyDatum[] = Array.from({ length: 24 }, (_, hour) => {
    const secs = hourlyDistribution[hour] ?? 0;
    return {
      hourLabel: `${String(hour).padStart(2, '0')}h`,
      minutes: Number((secs / 60).toFixed(1)),
    };
  });

  const topStationName = topStationsData[0]?.name ?? 'En attente d’écoute';
  const avgBitrate =
    allStations.length > 0
      ? Math.round(
          allStations.reduce((sum, s) => sum + (s.bitrate ?? 128), 0) /
            allStations.length
        )
      : 192;

  return (
    <section className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5">
        <div>
          <h2 className="text-lg font-bold text-white">
            Tableau de Bord Analytique d’Écoute
          </h2>
          <p className="text-xs text-slate-400">
            Mesure automatique en temps réel de vos sessions radio (stockage local privé dans le navigateur)
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() =>
              exportCatalogAndStatsToPDF(allStations, favoriteIds, listeningHistory)
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <FileText className="h-3.5 w-3.5 text-emerald-400" />
            <span>Exporter le rapport PDF</span>
          </button>

          {hasListeningData && (
            <button
              type="button"
              onClick={clearAnalytics}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-900/60 bg-rose-950/40 px-3.5 py-2 text-xs font-medium text-rose-300 hover:bg-rose-900/50 transition-colors cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Réinitialiser l’historique</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Temps d’écoute</span>
            <div className="rounded-lg bg-indigo-500/15 p-2 text-indigo-400">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-bold text-white">
            {totalMinutes > 0
              ? `${totalMinutes} min`
              : `${totalSeconds} sec`}
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            Cumulé sur {listeningHistory.length} session(s) active(s)
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Station n°1</span>
            <div className="rounded-lg bg-emerald-500/15 p-2 text-emerald-400">
              <Award className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 truncate text-lg font-bold text-white">
            {topStationName}
          </div>
          <p className="mt-1 text-[11px] text-emerald-400">
            {topStationsData[0]
              ? `${topStationsData[0].minutes} min d'écoute`
              : 'Lancez une radio pour démarrer'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Catalogue Actif</span>
            <div className="rounded-lg bg-pink-500/15 p-2 text-pink-400">
              <Radio className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-bold text-white">
            {allStations.length} stations
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            Dont {allStations.filter((s) => s.isCustom).length} personnalisée(s) &{' '}
            {favoriteIds.length} favoris
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Bitrate Moyen</span>
            <div className="rounded-lg bg-cyan-500/15 p-2 text-cyan-400">
              <Headphones className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-bold text-white">
            {avgBitrate} kbps
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            Flux Hi-Fi AAC, MP3 & HLS supportés
          </p>
        </div>
      </div>

      {/* Charts Row */}
      {isMounted && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Chart 1: Top Stations */}
          <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white">
                  Top Stations Écoutées (Minutes)
                </h3>
                <p className="text-xs text-slate-400">
                  Classement en direct de vos radios les plus écoutées
                </p>
              </div>
              <Activity className="h-4 w-4 text-indigo-400" />
            </div>

            {topStationsData.length === 0 ? (
              <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 text-center p-6">
                <p className="text-xs text-slate-400">
                  Aucune minute enregistrée pour le moment. Lancez la lecture d’une station pour voir le graphique évoluer en direct !
                </p>
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={topStationsData}
                    margin={{ top: 8, right: 16, left: -12, bottom: 8 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: '#94a3b8', fontSize: 11 }}
                      axisLine={{ stroke: '#334155' }}
                    />
                    <YAxis
                      tick={{ fill: '#94a3b8', fontSize: 11 }}
                      axisLine={{ stroke: '#334155' }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        borderRadius: '12px',
                        color: '#f8fafc',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="minutes" name="Minutes" radius={[6, 6, 0, 0]}>
                      {topStationsData.map((entry, idx) => (
                        <Cell
                          key={entry.name}
                          fill={CHART_COLORS[idx % CHART_COLORS.length] ?? '#6366f1'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Chart 2: Genre Breakdown */}
          <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white">
                  {hasListeningData
                    ? 'Répartition du Temps par Genre (Minutes)'
                    : 'Répartition du Catalogue par Genre (Stations)'}
                </h3>
                <p className="text-xs text-slate-400">
                  {hasListeningData
                    ? 'Distribution de vos préférences musicales réelles'
                    : 'Aperçu de la diversité musicale de votre portail'}
                </p>
              </div>
            </div>

            <div className="h-64 w-full flex flex-col sm:flex-row items-center gap-4">
              <div className="h-full w-full sm:w-3/5">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryPieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={80}
                      paddingAngle={3}
                    >
                      {categoryPieData.map((entry, idx) => (
                        <Cell
                          key={entry.name}
                          fill={CHART_COLORS[idx % CHART_COLORS.length] ?? '#10b981'}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        borderRadius: '12px',
                        color: '#f8fafc',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="w-full sm:w-2/5 space-y-1.5">
                {categoryPieData.map((item, idx) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2 truncate">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{
                          backgroundColor:
                            CHART_COLORS[idx % CHART_COLORS.length] ?? '#6366f1',
                        }}
                      />
                      <span className="truncate text-slate-300">{item.name}</span>
                    </div>
                    <span className="font-mono text-slate-400">
                      {item.value} {hasListeningData ? 'm' : ''}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Chart 3: 24h Activity Curve */}
          <div className="lg:col-span-2 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5">
            <div className="mb-4">
              <h3 className="text-sm font-semibold text-white">
                Profil Horaire d’Écoute (00h – 23h)
              </h3>
              <p className="text-xs text-slate-400">
                Heures de pointe de vos sessions musicales au cours de la journée
              </p>
            </div>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={hourlyData}
                  margin={{ top: 8, right: 16, left: -16, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorMinutes" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.5} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis
                    dataKey="hourLabel"
                    tick={{ fill: '#94a3b8', fontSize: 10 }}
                    axisLine={{ stroke: '#334155' }}
                  />
                  <YAxis
                    tick={{ fill: '#94a3b8', fontSize: 10 }}
                    axisLine={{ stroke: '#334155' }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '12px',
                      color: '#f8fafc',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="minutes"
                    name="Minutes écoutées"
                    stroke="#10b981"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorMinutes)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
