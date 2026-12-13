'use client';

import { useState } from 'react';
import {
  Check,
  Download,
  Lock,
  Moon,
  Pencil,
  Plus,
  Sun,
  Trash2,
  User,
  Users,
  X,
} from 'lucide-react';
import { getTranslations } from '@/lib/i18n';
import {
  getSystemProfile,
  SYSTEM_PROFILE_ID,
  useRadioStore,
} from '@/store/useRadioStore';

interface ProfileBarProps {
  onOpenAddModal: () => void;
  onOpenImportExportModal: () => void;
}

export function ProfileBar({
  onOpenAddModal,
  onOpenImportExportModal,
}: ProfileBarProps) {
  const profiles = useRadioStore((s) => s.profiles);
  const activeProfileId = useRadioStore((s) => s.activeProfileId);
  const locale = useRadioStore((s) => s.locale);
  const toggleLocale = useRadioStore((s) => s.toggleLocale);
  const theme = useRadioStore((s) => s.theme);
  const toggleTheme = useRadioStore((s) => s.toggleTheme);
  const setActiveProfile = useRadioStore((s) => s.setActiveProfile);
  const createProfile = useRadioStore((s) => s.createProfile);
  const renameProfile = useRadioStore((s) => s.renameProfile);
  const deleteProfile = useRadioStore((s) => s.deleteProfile);
  const t = getTranslations(locale);

  const [isCreating, setIsCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');

  const systemProfile = getSystemProfile();
  const allProfiles = [systemProfile, ...profiles];
  const activeCustomProfile =
    profiles.find((p) => p.id === activeProfileId) ?? null;

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const created = createProfile(newName.trim());
    setActiveProfile(created.id);
    setNewName('');
    setIsCreating(false);
  };

  const handleRenameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!renamingId || !renameValue.trim()) return;
    renameProfile(renamingId, renameValue.trim());
    setRenamingId(null);
    setRenameValue('');
  };

  return (
    <div className="rounded-2xl border border-slate-800/80 bg-slate-900/50 p-3.5 backdrop-blur-sm space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
          <Users className="h-4 w-4 text-indigo-400" />
          <span>{t.profile.heading}</span>
          {activeProfileId === SYSTEM_PROFILE_ID ? (
            <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-medium normal-case text-slate-400">
              {t.profile.readOnlyBadge}
            </span>
          ) : (
            activeCustomProfile && (
              <span className="rounded-md bg-indigo-500/15 px-2 py-0.5 text-[10px] font-medium normal-case text-indigo-300">
                {t.profile.contextSummary(
                  activeCustomProfile.favoriteIds.length,
                  activeCustomProfile.cardViewMode === 'minimal'
                    ? t.grid.viewMinimal
                    : t.grid.viewStandard
                )}
              </span>
            )
          )}
        </div>

        <div className="flex items-center gap-2">
          {activeCustomProfile && renamingId !== activeCustomProfile.id && (
            <>
              <button
                type="button"
                onClick={() => {
                  setRenamingId(activeCustomProfile.id);
                  setRenameValue(activeCustomProfile.name);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:bg-slate-700 hover:text-white transition-colors cursor-pointer"
              >
                <Pencil className="h-3 w-3" />
                <span>{t.common.rename}</span>
              </button>
              <button
                type="button"
                onClick={() => deleteProfile(activeCustomProfile.id)}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-[11px] font-medium text-rose-300 hover:bg-rose-500/20 transition-colors cursor-pointer"
              >
                <Trash2 className="h-3 w-3" />
                <span>{t.common.delete}</span>
              </button>
            </>
          )}

          {!isCreating && (
            <button
              type="button"
              onClick={() => setIsCreating(true)}
              className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-2.5 py-1 text-[11px] font-semibold text-indigo-300 hover:bg-indigo-500/25 transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{t.profile.newProfile}</span>
            </button>
          )}

          <button
            type="button"
            onClick={toggleLocale}
            title="Switch language (EN / FR)"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/90 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-200 hover:border-indigo-500/60 hover:bg-slate-800 transition-colors cursor-pointer"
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
            className="inline-flex items-center justify-center rounded-lg border border-slate-800 bg-slate-900/90 p-1.5 text-slate-200 hover:border-indigo-500/60 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="h-3.5 w-3.5 text-amber-400" />
            ) : (
              <Moon className="h-3.5 w-3.5 text-indigo-500" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenImportExportModal}
            title={t.header.importExport}
            aria-label={t.header.importExport}
            className="inline-flex items-center justify-center rounded-lg border border-slate-800 bg-slate-900/90 p-1.5 text-slate-200 hover:border-slate-700 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-emerald-400" />
          </button>

          <button
            type="button"
            onClick={onOpenAddModal}
            className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm hover:bg-indigo-500 transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{t.header.addStream}</span>
          </button>
        </div>
      </div>

      {/* Profile switcher pills */}
      <div className="flex flex-wrap items-center gap-2">
        {allProfiles.map((profile) => {
          const isActive = profile.id === activeProfileId;
          const isRenamingThis = renamingId === profile.id;

          if (isRenamingThis) {
            return (
              <form
                key={profile.id}
                onSubmit={handleRenameSubmit}
                className="inline-flex items-center gap-1 rounded-xl border border-indigo-500 bg-slate-950 px-2 py-1"
              >
                <input
                  type="text"
                  value={renameValue}
                  onChange={(e) => setRenameValue(e.target.value)}
                  autoFocus
                  className="w-36 bg-transparent text-xs text-white focus:outline-none"
                  placeholder="Nom du profil"
                />
                <button
                  type="submit"
                  className="rounded p-0.5 text-emerald-400 hover:bg-slate-800 cursor-pointer"
                  aria-label="Valider le renommage"
                >
                  <Check className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setRenamingId(null)}
                  className="rounded p-0.5 text-slate-400 hover:bg-slate-800 cursor-pointer"
                  aria-label="Annuler"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </form>
            );
          }

          return (
            <button
              key={profile.id}
              type="button"
              onClick={() => setActiveProfile(profile.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-sm ring-1 ring-indigo-400/50'
                  : 'border border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              {profile.id === SYSTEM_PROFILE_ID ? (
                <Lock className="h-3 w-3 opacity-80" />
              ) : (
                <User className="h-3 w-3 opacity-80" />
              )}
              <span>
                {profile.id === SYSTEM_PROFILE_ID
                  ? t.profile.systemProfileName
                  : profile.name}
              </span>
              <span
                className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                  isActive
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {profile.stationIds.length}
              </span>
            </button>
          );
        })}

        {isCreating && (
          <form
            onSubmit={handleCreateSubmit}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/70 bg-slate-950 px-2.5 py-1"
          >
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              autoFocus
              className="w-40 bg-transparent text-xs text-white placeholder:text-slate-500 focus:outline-none"
              placeholder={t.profile.placeholderName}
            />
            <button
              type="submit"
              className="rounded bg-indigo-600 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-indigo-500 cursor-pointer"
            >
              {t.common.create}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsCreating(false);
                setNewName('');
              }}
              className="rounded p-0.5 text-slate-400 hover:bg-slate-800 cursor-pointer"
              aria-label="Annuler"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
