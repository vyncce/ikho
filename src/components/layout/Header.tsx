'use client';

import {
  BarChart3,
  Download,
  Globe,
  Radio,
  Search,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { getTranslations } from '@/lib/i18n';
import {
  SYSTEM_PROFILE_ID,
  useRadioStore,
} from '@/store/useRadioStore';

interface HeaderProps {
  onOpenImportExportModal: () => void;
}

export function Header({ onOpenImportExportModal }: HeaderProps) {
  const activeTab = useRadioStore((s) => s.activeTab);
  const setActiveTab = useRadioStore((s) => s.setActiveTab);
  const searchQuery = useRadioStore((s) => s.filters.searchQuery);
  const setSearchQuery = useRadioStore((s) => s.setSearchQuery);
  const profiles = useRadioStore((s) => s.profiles);
  const activeProfileId = useRadioStore((s) => s.activeProfileId);
  const locale = useRadioStore((s) => s.locale);
  const t = getTranslations(locale);

  const activeProfileName =
    activeProfileId === SYSTEM_PROFILE_ID
      ? t.profile.systemProfileName
      : profiles.find((p) => p.id === activeProfileId)?.name ??
        t.profile.systemProfileName;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-col gap-2.5 px-3 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Brand + Navigation Tabs */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4 min-w-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 to-emerald-500 text-white shadow-lg shadow-indigo-500/20">
              <Radio className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <div className="min-w-0">
              <span className="block text-base sm:text-lg font-bold tracking-tight text-white leading-tight">
                ikho
              </span>
              <p className="truncate text-[11px] sm:text-xs text-slate-400 leading-tight">
                {activeProfileName}
              </p>
            </div>
          </div>

          {/* View Switcher (Profile / Radios / Discover / Analytics) */}
          <div className="grid grid-cols-4 sm:flex sm:shrink-0 items-center rounded-xl bg-slate-900/90 p-0.5 sm:p-1 border border-slate-800 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className={`flex items-center justify-center gap-1 rounded-lg px-1.5 py-1.5 sm:px-2.5 text-[11px] sm:text-xs font-medium transition-all cursor-pointer ${
                activeTab === 'profile'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <User className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" />
              <span className="truncate">{t.header.tabProfile}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('stations')}
              className={`flex items-center justify-center gap-1 rounded-lg px-1.5 py-1.5 sm:px-2.5 text-[11px] sm:text-xs font-medium transition-all cursor-pointer ${
                activeTab === 'stations'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" />
              <span className="truncate">{t.header.tabRadios}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('discover')}
              className={`flex items-center justify-center gap-1 rounded-lg px-1.5 py-1.5 sm:px-2.5 text-[11px] sm:text-xs font-medium transition-all cursor-pointer ${
                activeTab === 'discover'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Globe className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" />
              <span className="truncate">{t.header.tabDiscover}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('analytics')}
              className={`flex items-center justify-center gap-1 rounded-lg px-1.5 py-1.5 sm:px-2.5 text-[11px] sm:text-xs font-medium transition-all cursor-pointer ${
                activeTab === 'analytics'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <BarChart3 className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" />
              <span className="truncate">{t.header.tabAnalytics}</span>
            </button>
          </div>
        </div>

        {/* Search Input + Import/Export */}
        <div className="flex items-center gap-2 w-full lg:w-auto">
          <div className="relative flex-1 lg:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (activeTab !== 'stations') {
                  setActiveTab('stations');
                }
              }}
              placeholder={t.header.searchPlaceholder}
              className="w-full rounded-xl border border-slate-800 bg-slate-900/90 py-2 pl-9 pr-8 text-xs text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={t.header.clearSearch}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenImportExportModal}
            title={t.header.importExport}
            aria-label={t.header.importExport}
            className="inline-flex shrink-0 items-center justify-center rounded-xl border border-slate-800 bg-slate-900/90 p-2 text-slate-200 hover:border-slate-700 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Download className="h-4 w-4 text-emerald-400" />
          </button>
        </div>
      </div>
    </header>
  );
}

