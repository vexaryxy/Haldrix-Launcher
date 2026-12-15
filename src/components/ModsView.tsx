import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Cpu,
  FilePlus2,
  Lock,
  Search,
  Sliders,
  Trash2,
  X,
} from 'lucide-react';
import { useLauncher } from '../store';
import { InbuiltModConfig, ModItem } from '../types';

type MainTab = 'native' | 'inbuilt';
type SourceFilter = 'all' | 'normal' | 'levimc';
type StatusFilter = 'all' | 'enabled' | 'disabled';

export const ModsView: React.FC = () => {
  const { state, setState, selectedInstance, activeMods, accent, showToast } = useLauncher();
  const [tab, setTab] = useState<MainTab>('native');
  const [query, setQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortBy, setSortBy] = useState<'order' | 'name'>('order');

  const [editingMod, setEditingMod] = useState<ModItem | null>(null);
  const [configDraft, setConfigDraft] = useState('');
  const [editingInbuilt, setEditingInbuilt] = useState<InbuiltModConfig | null>(null);

  const visibleNativeMods = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = activeMods.filter((m) => {
      if (sourceFilter !== 'all' && m.source !== sourceFilter) return false;
      if (statusFilter === 'enabled' && !m.enabled) return false;
      if (statusFilter === 'disabled' && m.enabled) return false;
      if (q) {
        return (
          m.displayName.toLowerCase().includes(q) ||
          m.fileName.toLowerCase().includes(q) ||
          m.author.toLowerCase().includes(q)
        );
      }
      return true;
    });
    return [...list].sort((a, b) =>
      sortBy === 'name' ? a.displayName.localeCompare(b.displayName) : a.order - b.order
    );
  }, [activeMods, query, sourceFilter, statusFilter, sortBy]);

  const visibleInbuilt = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.inbuiltMods.filter(
      (m) => !q || m.name.toLowerCase().includes(q) || m.description.toLowerCase().includes(q)
    );
  }, [state.inbuiltMods, query]);

  const updateInstanceMods = (updater: (mods: ModItem[]) => ModItem[]) => {
    if (!selectedInstance) return;
    setState((prev) => ({
      ...prev,
      modsByInstance: {
        ...prev.modsByInstance,
        [selectedInstance.id]: updater(prev.modsByInstance[selectedInstance.id] || []),
      },
    }));
  };

  const toggleMod = (modId: string) => {
    updateInstanceMods((mods) => mods.map((m) => (m.id === modId ? { ...m, enabled: !m.enabled } : m)));
  };

  const moveMod = (modId: string, dir: -1 | 1) => {
    updateInstanceMods((mods) => {
      const sorted = [...mods].sort((a, b) => a.order - b.order);
      const idx = sorted.findIndex((m) => m.id === modId);
      const target = idx + dir;
      if (idx < 0 || target < 0 || target >= sorted.length) return mods;
      const copy = [...sorted];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy.map((m, i) => ({ ...m, order: i }));
    });
  };

  const removeMod = (mod: ModItem) => {
    updateInstanceMods((mods) =>
      mods.filter((m) => m.id !== mod.id).map((m, i) => ({ ...m, order: i }))
    );
    showToast(`Removed ${mod.displayName}`);
  };

  const handleImportMod = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedInstance) return;
    const isSo = file.name.toLowerCase().endsWith('.so');
    const newMod: ModItem = {
      id: `mod-${Date.now()}`,
      fileName: file.name,
      displayName: file.name.replace(/\.(so|zip|mcpack|json)$/i, ''),
      author: 'Local Import',
      version: '1.0.0',
      description: `Imported ${isSo ? 'native shared library' : 'mod package'} into ${selectedInstance.displayName}.`,
      minecraftVersions: [selectedInstance.versionCode],
      enabled: true,
      order: activeMods.length,
      source: 'normal',
      config: { enabled: true },
    };
    updateInstanceMods((mods) => [...mods, newMod]);
    showToast(`Added ${newMod.displayName} to ${selectedInstance.displayName}`);
    e.target.value = '';
  };

  const saveModConfig = () => {
    if (!editingMod) return;
    try {
      const parsed = JSON.parse(configDraft);
      updateInstanceMods((mods) =>
        mods.map((m) => (m.id === editingMod.id ? { ...m, config: parsed } : m))
      );
      setEditingMod(null);
      showToast(`Saved config for ${editingMod.displayName}`);
    } catch {
      showToast('Config must be valid JSON');
    }
  };

  const toggleInbuilt = (id: string) => {
    setState((prev) => ({
      ...prev,
      inbuiltMods: prev.inbuiltMods.map((m) => (m.id === id ? { ...m, enabled: !m.enabled } : m)),
    }));
  };

  const updateInbuilt = (id: string, patch: Partial<InbuiltModConfig>) => {
    setState((prev) => ({
      ...prev,
      inbuiltMods: prev.inbuiltMods.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
    setEditingInbuilt((cur) => (cur && cur.id === id ? { ...cur, ...patch } : cur));
  };

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Mods & Inbuilt Overlays</h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Instance: <span className="font-semibold text-[var(--text-primary)]">{selectedInstance?.displayName || 'None'}</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          {tab === 'native' && (
            <label
              className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: accent }}
            >
              <FilePlus2 className="w-3.5 h-3.5" />
              <span>Add Mod (.so / .zip)</span>
              <input type="file" accept=".so,.zip,.mcpack,.json" className="hidden" onChange={handleImportMod} />
            </label>
          )}
        </div>
      </div>

      {/* Mode Switch + Filters */}
      <div className="launcher-card p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--surface-muted)] border border-[var(--outline)] w-fit">
          <button
            type="button"
            onClick={() => setTab('native')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
              tab === 'native' ? 'bg-[var(--surface)] text-[var(--text-primary)] shadow-xs' : 'text-[var(--text-secondary)]'
            }`}
          >
            Native Mods ({activeMods.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('inbuilt')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
              tab === 'inbuilt' ? 'bg-[var(--surface)] text-[var(--text-primary)] shadow-xs' : 'text-[var(--text-secondary)]'
            }`}
          >
            Inbuilt Mods ({state.inbuiltMods.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search mods..."
              className="pl-8 pr-3 py-1.5 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-xs w-44 focus:outline-none"
            />
          </div>

          {tab === 'native' && (
            <>
              <select
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value as SourceFilter)}
                className="px-2.5 py-1.5 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-xs"
              >
                <option value="all">All Sources</option>
                <option value="levimc">LeviMC</option>
                <option value="normal">Normal (.so)</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                className="px-2.5 py-1.5 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-xs"
              >
                <option value="all">All Status</option>
                <option value="enabled">Enabled</option>
                <option value="disabled">Disabled</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'order' | 'name')}
                className="px-2.5 py-1.5 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-xs"
              >
                <option value="order">Load Order</option>
                <option value="name">Name A–Z</option>
              </select>
            </>
          )}
        </div>
      </div>

      {/* Native Mods List */}
      {tab === 'native' ? (
        visibleNativeMods.length === 0 ? (
          <div className="launcher-card p-10 text-center space-y-2">
            <Cpu className="w-8 h-8 mx-auto text-[var(--text-secondary)]" />
            <div className="text-sm font-medium">No native mods in this view</div>
            <p className="text-xs text-[var(--text-secondary)]">
              Import a .so preloader mod or install packages from LeviMC Packages.
            </p>
          </div>
        ) : (
          <div className="launcher-card divide-y divide-[var(--outline)]">
            {visibleNativeMods.map((mod) => (
              <div key={mod.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-sm">{mod.displayName}</span>
                    <span className="px-2 py-0.5 rounded-md text-[11px] bg-[var(--surface-muted)] border border-[var(--outline)] text-[var(--text-secondary)]">
                      v{mod.version}
                    </span>
                    <span
                      className="px-2 py-0.5 rounded-md text-[11px] font-medium"
                      style={
                        mod.source === 'levimc'
                          ? { backgroundColor: 'var(--accent-soft)', color: 'var(--accent-fg)' }
                          : { backgroundColor: 'rgba(59,130,246,0.14)', color: '#3B82F6' }
                      }
                    >
                      {mod.source === 'levimc' ? 'LeviMC' : 'Native'}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">{mod.description}</p>
                  <div className="text-[11px] text-[var(--text-secondary)] font-mono">
                    {mod.fileName} · by {mod.author} · Order #{mod.order + 1}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => moveMod(mod.id, -1)}
                    title="Move Up"
                    className="p-2 rounded-xl border border-[var(--outline)] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveMod(mod.id, 1)}
                    title="Move Down"
                    className="p-2 rounded-xl border border-[var(--outline)] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingMod(mod);
                      setConfigDraft(JSON.stringify(mod.config || {}, null, 2));
                    }}
                    title="Edit Config JSON"
                    className="p-2 rounded-xl border border-[var(--outline)] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                  >
                    <Sliders className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeMod(mod)}
                    title="Delete Mod"
                    className="p-2 rounded-xl border border-[var(--outline)] hover:text-red-500 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleMod(mod.id)}
                    className={`ml-1 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                      mod.enabled
                        ? 'text-white'
                        : 'border border-[var(--outline)] bg-[var(--surface-muted)] text-[var(--text-secondary)]'
                    }`}
                    style={mod.enabled ? { backgroundColor: accent } : undefined}
                  >
                    {mod.enabled ? 'Enabled' : 'Disabled'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        /* Inbuilt Mods Grid (16 mods from ModIds.java) */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {visibleInbuilt.map((m) => (
            <div key={m.id} className="launcher-card p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm">{m.name}</span>
                  {m.locked && <Lock className="w-3 h-3 text-[var(--text-secondary)]" />}
                  {m.keybind !== 'None' && (
                    <span className="px-1.5 py-0.5 rounded bg-[var(--surface-muted)] border border-[var(--outline)] text-[10px] font-mono text-[var(--text-secondary)]">
                      {m.keybind}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">{m.description}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditingInbuilt(m)}
                  title="Configure Overlay"
                  className="p-2 rounded-xl border border-[var(--outline)] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                >
                  <Sliders className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleInbuilt(m.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                    m.enabled
                      ? 'text-white'
                      : 'border border-[var(--outline)] bg-[var(--surface-muted)] text-[var(--text-secondary)]'
                  }`}
                  style={m.enabled ? { backgroundColor: accent } : undefined}
                >
                  {m.enabled ? 'On' : 'Off'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Native Mod JSON Config Editor */}
      {editingMod && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="launcher-card w-full max-w-lg p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-base">{editingMod.displayName} Config</h3>
              <button
                type="button"
                onClick={() => setEditingMod(null)}
                className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <textarea
              value={configDraft}
              onChange={(e) => setConfigDraft(e.target.value)}
              rows={9}
              className="w-full p-3 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] font-mono text-xs focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingMod(null)}
                className="px-4 py-2 rounded-xl border border-[var(--outline)] text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveModConfig}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-white cursor-pointer"
                style={{ backgroundColor: accent }}
              >
                Save JSON
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Inbuilt Mod Overlay Settings Modal */}
      {editingInbuilt && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="launcher-card w-full max-w-md p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-base">{editingInbuilt.name} Settings</h3>
              <button
                type="button"
                onClick={() => setEditingInbuilt(null)}
                className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1">Keybind</label>
                <input
                  type="text"
                  value={editingInbuilt.keybind}
                  onChange={(e) => updateInbuilt(editingInbuilt.id, { keybind: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-sm font-mono"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[var(--text-secondary)]">Overlay Size</span>
                  <span>{editingInbuilt.overlaySize}dp</span>
                </div>
                <input
                  type="range"
                  min={32}
                  max={96}
                  value={editingInbuilt.overlaySize}
                  onChange={(e) =>
                    updateInbuilt(editingInbuilt.id, { overlaySize: Number(e.target.value) })
                  }
                  className="w-full accent-[var(--accent)]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[var(--text-secondary)]">Overlay Opacity</span>
                  <span>{editingInbuilt.overlayOpacity}%</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={100}
                  value={editingInbuilt.overlayOpacity}
                  onChange={(e) =>
                    updateInbuilt(editingInbuilt.id, { overlayOpacity: Number(e.target.value) })
                  }
                  className="w-full accent-[var(--accent)]"
                />
              </div>

              {editingInbuilt.id === 'zoom' && (
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-[var(--text-secondary)]">Zoom Level</span>
                    <span>{String(editingInbuilt.extra?.zoomLevel ?? 10)}x</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={40}
                    value={Number(editingInbuilt.extra?.zoomLevel ?? 10)}
                    onChange={(e) =>
                      updateInbuilt(editingInbuilt.id, {
                        extra: { ...editingInbuilt.extra, zoomLevel: Number(e.target.value) },
                      })
                    }
                    className="w-full accent-[var(--accent)]"
                  />
                </div>
              )}

              {editingInbuilt.id === 'fps_unlocker' && (
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-[var(--text-secondary)]">Target FPS Cap</span>
                    <span>{String(editingInbuilt.extra?.targetFps ?? 120)} FPS</span>
                  </div>
                  <input
                    type="range"
                    min={60}
                    max={1000}
                    step={30}
                    value={Number(editingInbuilt.extra?.targetFps ?? 120)}
                    onChange={(e) =>
                      updateInbuilt(editingInbuilt.id, {
                        extra: { ...editingInbuilt.extra, targetFps: Number(e.target.value) },
                      })
                    }
                    className="w-full accent-[var(--accent)]"
                  />
                </div>
              )}

              <label className="flex items-center justify-between pt-1 cursor-pointer">
                <span className="text-xs">Show Everywhere (menus + gameplay)</span>
                <input
                  type="checkbox"
                  checked={editingInbuilt.showEverywhere}
                  onChange={(e) =>
                    updateInbuilt(editingInbuilt.id, { showEverywhere: e.target.checked })
                  }
                  className="w-4 h-4 accent-[var(--accent)]"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-xs">Lock Overlay Position</span>
                <input
                  type="checkbox"
                  checked={editingInbuilt.locked}
                  onChange={(e) => updateInbuilt(editingInbuilt.id, { locked: e.target.checked })}
                  className="w-4 h-4 accent-[var(--accent)]"
                />
              </label>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setEditingInbuilt(null)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-white cursor-pointer"
                style={{ backgroundColor: accent }}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
