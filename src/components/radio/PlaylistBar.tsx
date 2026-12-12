'use client';

import { useState } from 'react';
import {
  Check,
  ListMusic,
  Lock,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  getSystemPlaylist,
  SYSTEM_PLAYLIST_ID,
  useRadioStore,
} from '@/store/useRadioStore';

export function PlaylistBar() {
  const playlists = useRadioStore((s) => s.playlists);
  const activePlaylistId = useRadioStore((s) => s.activePlaylistId);
  const setActivePlaylist = useRadioStore((s) => s.setActivePlaylist);
  const createPlaylist = useRadioStore((s) => s.createPlaylist);
  const renamePlaylist = useRadioStore((s) => s.renamePlaylist);
  const deletePlaylist = useRadioStore((s) => s.deletePlaylist);

  const [isCreating, setIsCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');

  const systemPlaylist = getSystemPlaylist();
  const allPlaylists = [systemPlaylist, ...playlists];
  const activeCustomPlaylist = playlists.find((p) => p.id === activePlaylistId) ?? null;

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const created = createPlaylist(newName.trim());
    setActivePlaylist(created.id);
    setNewName('');
    setIsCreating(false);
  };

  const handleRenameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!renamingId || !renameValue.trim()) return;
    renamePlaylist(renamingId, renameValue.trim());
    setRenamingId(null);
    setRenameValue('');
  };

  return (
    <div className="rounded-2xl border border-slate-800/80 bg-slate-900/50 p-3.5 backdrop-blur-sm space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
          <ListMusic className="h-4 w-4 text-indigo-400" />
          <span>Playlists</span>
        </div>

        <div className="flex items-center gap-2">
          {activeCustomPlaylist && renamingId !== activeCustomPlaylist.id && (
            <>
              <button
                type="button"
                onClick={() => {
                  setRenamingId(activeCustomPlaylist.id);
                  setRenameValue(activeCustomPlaylist.name);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:bg-slate-700 hover:text-white transition-colors cursor-pointer"
              >
                <Pencil className="h-3 w-3" />
                <span>Renommer</span>
              </button>
              <button
                type="button"
                onClick={() => deletePlaylist(activeCustomPlaylist.id)}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-[11px] font-medium text-rose-300 hover:bg-rose-500/20 transition-colors cursor-pointer"
              >
                <Trash2 className="h-3 w-3" />
                <span>Supprimer</span>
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
              <span>Nouvelle playlist</span>
            </button>
          )}
        </div>
      </div>

      {/* Playlist switcher pills */}
      <div className="flex flex-wrap items-center gap-2">
        {allPlaylists.map((playlist) => {
          const isActive = playlist.id === activePlaylistId;
          const isRenamingThis = renamingId === playlist.id;

          if (isRenamingThis) {
            return (
              <form
                key={playlist.id}
                onSubmit={handleRenameSubmit}
                className="inline-flex items-center gap-1 rounded-xl border border-indigo-500 bg-slate-950 px-2 py-1"
              >
                <input
                  type="text"
                  value={renameValue}
                  onChange={(e) => setRenameValue(e.target.value)}
                  autoFocus
                  className="w-36 bg-transparent text-xs text-white focus:outline-none"
                  placeholder="Nom de la playlist"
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
              key={playlist.id}
              type="button"
              onClick={() => setActivePlaylist(playlist.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-sm ring-1 ring-indigo-400/50'
                  : 'border border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              {playlist.id === SYSTEM_PLAYLIST_ID && (
                <Lock className="h-3 w-3 opacity-80" />
              )}
              <span>{playlist.name}</span>
              <span
                className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                  isActive
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {playlist.stationIds.length}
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
              placeholder="Nom (ex: Focus, Matin...)"
            />
            <button
              type="submit"
              className="rounded bg-indigo-600 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-indigo-500 cursor-pointer"
            >
              Créer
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
