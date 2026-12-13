'use client';

import {
  BarChart3,
  Download,
  Globe,
  Moon,
  Plus,
  Radio,
  Search,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { getTranslations } from '@/lib/i18n';
import { useRadioStore } from '@/store/useRadioStore';

interface HeaderProps {
  onOpenAddModal: () => void;
  onOpenImportExportModal: () => void;
}

export function Header({
  onOpenAddModal,
  onOpenImportExportModal,
}: HeaderProps) {
  const activeTab = useRadioStore((s) => s.activeTab);
  const setActiveTab = useRadioStore((s) => s.setActiveTab);
  const searchQuery = useRadioStore((s) => s.filters.searchQuery);
  const setSearchQuery = useRadioStore((s) => s.setSearchQuery);
  const locale = useRadioStore((s) => s.locale);
  const toggleLocale = useRadioStore((s) => s.toggleLocale);
  const theme = useRadioStore((s) => s.theme);
  const toggleTheme = useRadioStore((s) => s.toggleTheme);
  const t = getTranslations(locale);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-col gap-2.5 px-3 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Brand + Navigation Tabs */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4 min-w-0">
          <div className="flex items-center justify-between gap-2.5 min-w-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 to-emerald-500 text-white shadow-lg shadow-indigo-500/20">
                <Radio className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <span className="text-base sm:text-lg font-bold tracking-tight text-white leading-tight">
                ikho
              </span>
            </div>

            {/* Mobile quick actions: EN/FR, Theme, Stream */}
            <div className="flex sm:hidden items-center gap-1.5">
              <button
                type="button"
                onClick={toggleLocale}
                title="Switch language (EN / FR)"
                className="inline-flex items-center gap-0.5 rounded-lg border border-slate-800 bg-slate-900/90 px-2 py-1 text-[11px] font-bold uppercase text-slate-200 cursor-pointer"
              >
                <span className={locale === 'en' ? 'text-indigo-400' : 'text-slate-500'}>EN</span>
                <span className="text-slate-600">/</span>
                <span className={locale === 'fr' ? 'text-indigo-400' : 'text-slate-500'}>FR</span>
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                title={theme === 'dark' ? t.header.switchToLight : t.header.switchToDark}
                aria-label={theme === 'dark' ? t.header.switchToLight : t.header.switchToDark}
                className="inline-flex items-center justify-center rounded-lg border border-slate-800 bg-slate-900/90 p-1.5 text-slate-200 cursor-pointer"
              >
                {theme === 'dark' ? (
                  <Sun className="h-3.5 w-3.5 text-amber-400" />
                ) : (
                  <Moon className="h-3.5 w-3.5 text-indigo-500" />
                )}
              </button>
              <button
                type="button"
                onClick={onOpenAddModal}
                className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{t.header.addStream}</span>
              </button>
            </div>
          </div>

          {/* View Switcher (Radios / Discover / Analytics) */}
          <div className="grid grid-cols-3 sm:flex sm:shrink-0 items-center rounded-xl bg-slate-900/90 p-0.5 sm:p-1 border border-slate-800 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setActiveTab('stations')}
              className={`flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 sm:px-3 text-[11px] sm:text-xs font-medium transition-all cursor-pointer ${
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
              className={`flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 sm:px-3 text-[11px] sm:text-xs font-medium transition-all cursor-pointer ${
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
              className={`flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 sm:px-3 text-[11px] sm:text-xs font-medium transition-all cursor-pointer ${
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

        {/* Search Input + Desktop Actions */}
        <div className="flex items-center gap-2 w-full lg:w-auto">
          <div className="relative flex-1 lg:w-64">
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

          <button
            type="button"
            onClick={toggleLocale}
            title="Switch language (EN / FR)"
            className="hidden sm:inline-flex shrink-0 items-center gap-1 rounded-xl border border-slate-800 bg-slate-900/90 px-2.5 py-2 text-xs font-bold uppercase tracking-wider text-slate-200 hover:border-indigo-500/60 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <span className={locale === 'en' ? 'text-indigo-400' : 'text-slate-500'}>EN</span>
            <span className="text-slate-600">/</span>
            <span className={locale === 'fr' ? 'text-indigo-400' : 'text-slate-500'}>FR</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            title={theme === 'dark' ? t.header.switchToLight : t.header.switchToDark}
            aria-label={theme === 'dark' ? t.header.switchToLight : t.header.switchToDark}
            className="hidden sm:inline-flex shrink-0 items-center justify-center rounded-xl border border-slate-800 bg-slate-900/90 p-2 text-slate-200 hover:border-indigo-500/60 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-indigo-500" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenAddModal}
            className="hidden sm:inline-flex shrink-0 items-center gap-1 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-500 transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{t.header.addStream}</span>
          </button>
        </div>
      </div>
    </header>
  );
}


