import React, { useMemo, useState } from 'react';
import {
  Check,
  Download,
  FileUp,
  Layers,
  Plus,
  Search,
  Settings,
  Trash2,
  X,
  PackageCheck,
} from 'lucide-react';
import { useLauncher } from '../store';
import { GameVersion } from '../types';

type FilterType = 'all' | 'custom' | 'installed';
type SortOrder = 'newest' | 'oldest' | 'name';
type SettingsTab = 'general' | 'launch' | 'loader' | 'management';

export const InstancesView: React.FC = () => {
  const { state, setState, accent, showToast, navigate } = useLauncher();
  const [query, setQuery] = useState('');
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newVersion, setNewVersion] = useState('1.21.132.1');
  const [newIsolation, setNewIsolation] = useState(true);
  const [newLeviLamina, setNewLeviLamina] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [settingsTab, setSettingsTab] = useState<SettingsTab>('general');

  const editingInstance = useMemo(
    () => state.instances.find((v) => v.id === editingId) || null,
    [state.instances, editingId]
  );

  const visibleInstances = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = state.instances.filter((v) => {
      if (filterType === 'custom' && v.isInstalled) return false;
      if (filterType === 'installed' && !v.isInstalled) return false;
      if (q) {
        return (
          v.displayName.toLowerCase().includes(q) ||
          v.versionCode.toLowerCase().includes(q) ||
          v.directoryName.toLowerCase().includes(q)
        );
      }
      return true;
    });
    const sorted = [...list];
    if (sortOrder === 'name') {
      sorted.sort((a, b) => a.displayName.localeCompare(b.displayName));
    } else if (sortOrder === 'oldest') {
      sorted.reverse();
    }
    return sorted;
  }, [state.instances, filterType, query, sortOrder]);

  const selectInstance = (inst: GameVersion) => {
    setState((prev) => ({ ...prev, selectedInstanceId: inst.id }));
    showToast(`Active instance set to ${inst.displayName}`);
  };

  const updateInstance = (id: string, patch: Partial<GameVersion>) => {
    setState((prev) => ({
      ...prev,
      instances: prev.instances.map((v) => (v.id === id ? { ...v, ...patch } : v)),
    }));
  };

  const deleteInstance = (inst: GameVersion) => {
    if (inst.isInstalled) {
      showToast('System-installed Play version cannot be deleted here.');
      return;
    }
    setState((prev) => {
      const remaining = prev.instances.filter((v) => v.id !== inst.id);
      const nextMods = { ...prev.modsByInstance };
      delete nextMods[inst.id];
      return {
        ...prev,
        instances: remaining,
        modsByInstance: nextMods,
        selectedInstanceId:
          prev.selectedInstanceId === inst.id ? remaining[0]?.id || '' : prev.selectedInstanceId,
      };
    });
    setEditingId(null);
    showToast(`Deleted instance ${inst.displayName}`);
  };

  const createInstance = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newName.trim() || `Bedrock ${newVersion}`;
    const cleanVer = newVersion.trim() || '1.21.132.1';
    const id = `custom-${Date.now()}`;
    const created: GameVersion = {
      id,
      directoryName: name.toLowerCase().replace(/[^a-z0-9._-]+/g, '-'),
      displayName: name,
      versionCode: cleanVer,
      isInstalled: false,
      packageName: 'com.mojang.minecraftpe',
      abiList: 'arm64-v8a',
      versionIsolation: newIsolation,
      launchVertically: false,
      modMenuEnabled: true,
      leviLaminaVersion: newLeviLamina.trim() || null,
      shortcutName: name,
    };
    setState((prev) => ({
      ...prev,
      instances: [created, ...prev.instances],
      selectedInstanceId: id,
    }));
    setCreateOpen(false);
    setNewName('');
    showToast(`Created instance ${created.displayName}`);
  };

  const exportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      instances: state.instances,
      modsByInstance: state.modsByInstance,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `haldrix-instances-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported instances backup JSON');
  };

  const exportModpack = (inst: GameVersion) => {
    const mods = state.modsByInstance[inst.id] || [];
    const manifest = {
      format: 'haldrix-modpack-v1',
      name: inst.displayName,
      versionCode: inst.versionCode,
      leviLaminaVersion: inst.leviLaminaVersion,
      versionIsolation: inst.versionIsolation,
      mods,
    };
    const blob = new Blob([JSON.stringify(manifest, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${inst.directoryName || 'instance'}.haldrixpack.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported modpack manifest for ${inst.displayName}`);
  };

  const importBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}')) as {
          instances?: GameVersion[];
          modsByInstance?: Record<string, any[]>;
        };
        if (Array.isArray(parsed.instances) && parsed.instances.length > 0) {
          setState((prev) => {
            const existingIds = new Set(prev.instances.map((i) => i.id));
            const incoming = parsed.instances!.map((inst) =>
              existingIds.has(inst.id) ? { ...inst, id: `${inst.id}-imp-${Date.now()}` } : inst
            );
            return {
              ...prev,
              instances: [...incoming, ...prev.instances],
              modsByInstance: { ...prev.modsByInstance, ...(parsed.modsByInstance || {}) },
            };
          });
          showToast(`Imported ${parsed.instances.length} instance(s) from backup`);
        } else {
          showToast('Backup file did not contain any instances');
        }
      } catch {
        showToast('Invalid backup JSON file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Instances</h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Manage isolated Bedrock versions, LeviLamina loader settings, and shortcuts
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="px-3 py-1.5 rounded-xl border border-[var(--outline)] bg-[var(--surface)] hover:bg-black/5 dark:hover:bg-white/10 text-xs font-medium flex items-center gap-1.5 cursor-pointer">
            <FileUp className="w-3.5 h-3.5" />
            <span>Import Backup</span>
            <input type="file" accept=".json" className="hidden" onChange={importBackup} />
          </label>

          <button
            type="button"
            onClick={exportBackup}
            className="px-3 py-1.5 rounded-xl border border-[var(--outline)] bg-[var(--surface)] hover:bg-black/5 dark:hover:bg-white/10 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Batch Backup</span>
          </button>

          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
            style={{ backgroundColor: accent }}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Instance</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="launcher-card p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--surface-muted)] border border-[var(--outline)]">
          {(
            [
              { id: 'all', label: `All (${state.instances.length})` },
              { id: 'custom', label: 'Custom' },
              { id: 'installed', label: 'Play Installed' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterType(f.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                filterType === f.id
                  ? 'bg-[var(--surface)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search instances..."
              className="pl-8 pr-3 py-1.5 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-xs w-48 focus:outline-none"
            />
          </div>

          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as SortOrder)}
            className="px-2.5 py-1.5 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-xs"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="name">Name A–Z</option>
          </select>
        </div>
      </div>

      {/* Instances Grid */}
      {visibleInstances.length === 0 ? (
        <div className="launcher-card p-10 text-center space-y-2">
          <Layers className="w-8 h-8 mx-auto text-[var(--text-secondary)]" />
          <div className="text-sm font-medium">No matching instances</div>
          <p className="text-xs text-[var(--text-secondary)]">
            Create a new custom instance or download a release from the Download tab.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleInstances.map((inst) => {
            const isSelected = inst.id === state.selectedInstanceId;
            const modCount = (state.modsByInstance[inst.id] || []).length;
            return (
              <div
                key={inst.id}
                className="launcher-card p-4 flex flex-col justify-between gap-4 transition-colors"
                style={isSelected ? { borderColor: accent } : undefined}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-[var(--surface-muted)] border border-[var(--outline)] flex items-center justify-center shrink-0">
                      <img
                        src={inst.customIconUrl || '/minecraft_icon.png'}
                        alt=""
                        className="w-8 h-8 object-contain rounded"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-sm truncate">{inst.displayName}</div>
                      <div className="text-xs text-[var(--text-secondary)] truncate">
                        {inst.versionCode} · {inst.abiList}
                      </div>
                    </div>
                  </div>
                  {isSelected && (
                    <span
                      className="px-2 py-0.5 rounded-md text-[11px] font-semibold shrink-0 flex items-center gap-1"
                      style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-fg)' }}
                    >
                      <Check className="w-3 h-3" />
                      Active
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  <span className="px-2 py-0.5 rounded-md bg-[var(--surface-muted)] border border-[var(--outline)] text-[var(--text-secondary)]">
                    {inst.versionIsolation ? 'Isolated' : 'Shared Storage'}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-[var(--surface-muted)] border border-[var(--outline)] text-[var(--text-secondary)]">
                    {modCount} mod{modCount === 1 ? '' : 's'}
                  </span>
                  {inst.leviLaminaVersion && (
                    <span
                      className="px-2 py-0.5 rounded-md font-medium"
                      style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-fg)' }}
                    >
                      LeviLamina {inst.leviLaminaVersion}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--outline)]">
                  <button
                    type="button"
                    onClick={() => {
                      selectInstance(inst);
                      navigate('launch');
                    }}
                    className="flex-1 py-1.5 px-3 rounded-xl text-xs font-semibold text-white cursor-pointer"
                    style={{ backgroundColor: accent }}
                  >
                    {isSelected ? 'Open Launch' : 'Select & Launch'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(inst.id);
                      setSettingsTab('general');
                    }}
                    title="Instance Settings"
                    className="p-2 rounded-xl border border-[var(--outline)] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                  >
                    <Settings className="w-4 h-4 text-[var(--text-secondary)]" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Instance Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={createInstance} className="launcher-card w-full max-w-md p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-base">Create Custom Instance</h3>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                  Display Name
                </label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="LeviLamina Survival"
                  className="w-full px-3 py-2 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                  Minecraft Bedrock Version
                </label>
                <input
                  type="text"
                  value={newVersion}
                  onChange={(e) => setNewVersion(e.target.value)}
                  placeholder="1.21.132.1"
                  className="w-full px-3 py-2 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                  LeviLamina Version (optional)
                </label>
                <input
                  type="text"
                  value={newLeviLamina}
                  onChange={(e) => setNewLeviLamina(e.target.value)}
                  placeholder="e.g. 1.9.0"
                  className="w-full px-3 py-2 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-sm"
                />
              </div>
              <label className="flex items-center justify-between py-1 cursor-pointer">
                <span className="text-sm">Enable Version Isolation</span>
                <input
                  type="checkbox"
                  checked={newIsolation}
                  onChange={(e) => setNewIsolation(e.target.checked)}
                  className="w-4 h-4 accent-[var(--accent)]"
                />
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="px-4 py-2 rounded-xl border border-[var(--outline)] text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-sm font-semibold text-white cursor-pointer"
                style={{ backgroundColor: accent }}
              >
                Create
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Instance Settings Modal (matches InstanceSettingsActivity 4 tabs) */}
      {editingInstance && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="launcher-card w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-5 py-4 border-b border-[var(--outline)] flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={editingInstance.customIconUrl || '/minecraft_icon.png'}
                  alt=""
                  className="w-8 h-8 rounded-lg object-contain"
                />
                <div className="min-w-0">
                  <h3 className="font-semibold text-base truncate">{editingInstance.displayName}</h3>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Instance Settings · {editingInstance.directoryName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 4 Tabs */}
            <div className="px-5 pt-3 border-b border-[var(--outline)] flex gap-2 overflow-x-auto">
              {(
                [
                  { id: 'general', label: 'General' },
                  { id: 'launch', label: 'Launch Options' },
                  { id: 'loader', label: 'Loader' },
                  { id: 'management', label: 'Management' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSettingsTab(t.id)}
                  className={`px-3 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                    settingsTab === t.id
                      ? 'text-[var(--text-primary)]'
                      : 'border-transparent text-[var(--text-secondary)]'
                  }`}
                  style={settingsTab === t.id ? { borderColor: accent } : undefined}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="p-5 overflow-y-auto space-y-4 launcher-scroll">
              {settingsTab === 'general' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                      Instance Display Name
                    </label>
                    <input
                      type="text"
                      value={editingInstance.displayName}
                      onChange={(e) => updateInstance(editingInstance.id, { displayName: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                        Version Code
                      </label>
                      <input
                        type="text"
                        value={editingInstance.versionCode}
                        onChange={(e) => updateInstance(editingInstance.id, { versionCode: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                        Shortcut Label
                      </label>
                      <input
                        type="text"
                        value={editingInstance.shortcutName}
                        onChange={(e) => updateInstance(editingInstance.id, { shortcutName: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                      Package Identifier
                    </label>
                    <input
                      type="text"
                      value={editingInstance.packageName}
                      onChange={(e) => updateInstance(editingInstance.id, { packageName: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-sm font-mono"
                    />
                  </div>
                </div>
              )}

              {settingsTab === 'launch' && (
                <div className="space-y-3">
                  <label className="flex items-center justify-between p-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--outline)] cursor-pointer">
                    <div>
                      <div className="text-sm font-medium">Version Isolation</div>
                      <div className="text-xs text-[var(--text-secondary)]">
                        Isolate worlds, resource packs, and options.txt inside this instance directory
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={editingInstance.versionIsolation}
                      onChange={(e) =>
                        updateInstance(editingInstance.id, { versionIsolation: e.target.checked })
                      }
                      className="w-4 h-4 accent-[var(--accent)]"
                    />
                  </label>

                  <label className="flex items-center justify-between p-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--outline)] cursor-pointer">
                    <div>
                      <div className="text-sm font-medium">Launch Vertically (Portrait)</div>
                      <div className="text-xs text-[var(--text-secondary)]">
                        Lock screen orientation to portrait when starting Minecraft
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={editingInstance.launchVertically}
                      onChange={(e) =>
                        updateInstance(editingInstance.id, { launchVertically: e.target.checked })
                      }
                      className="w-4 h-4 accent-[var(--accent)]"
                    />
                  </label>

                  <label className="flex items-center justify-between p-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--outline)] cursor-pointer">
                    <div>
                      <div className="text-sm font-medium">In-Game Mod Menu</div>
                      <div className="text-xs text-[var(--text-secondary)]">
                        Show floating Mod Menu overlay button during gameplay
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={editingInstance.modMenuEnabled}
                      onChange={(e) =>
                        updateInstance(editingInstance.id, { modMenuEnabled: e.target.checked })
                      }
                      className="w-4 h-4 accent-[var(--accent)]"
                    />
                  </label>
                </div>
              )}

              {settingsTab === 'loader' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                      LeviLamina Loader Version
                    </label>
                    <input
                      type="text"
                      value={editingInstance.leviLaminaVersion || ''}
                      onChange={(e) =>
                        updateInstance(editingInstance.id, {
                          leviLaminaVersion: e.target.value.trim() || null,
                        })
                      }
                      placeholder="Not installed (enter version e.g. 1.9.0)"
                      className="w-full px-3 py-2 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-sm"
                    />
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--outline)] text-xs text-[var(--text-secondary)] space-y-1">
                    <div className="font-semibold text-[var(--text-primary)]">Target ABI: {editingInstance.abiList}</div>
                    <div>
                      Native mods placed in this instance&apos;s preloader folder execute in configured load order before libminecraftpe.so initializes.
                    </div>
                  </div>
                </div>
              )}

              {settingsTab === 'management' && (
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => exportModpack(editingInstance)}
                    className="w-full p-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--outline)] hover:bg-black/5 dark:hover:bg-white/10 flex items-center justify-between cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 text-left">
                      <PackageCheck className="w-4 h-4" style={{ color: accent }} />
                      <div>
                        <div className="text-sm font-medium">Export Modpack Manifest</div>
                        <div className="text-xs text-[var(--text-secondary)]">
                          Download JSON bundle with instance config and installed mod list
                        </div>
                      </div>
                    </div>
                    <Download className="w-4 h-4 text-[var(--text-secondary)]" />
                  </button>

                  {!editingInstance.isInstalled && (
                    <button
                      type="button"
                      onClick={() => deleteInstance(editingInstance)}
                      className="w-full p-3 rounded-xl border border-red-500/30 bg-red-500/10 hover:bg-red-500/15 text-red-500 flex items-center justify-between cursor-pointer"
                    >
                      <div className="text-left">
                        <div className="text-sm font-semibold">Delete Custom Instance</div>
                        <div className="text-xs opacity-80">
                          Removes this instance configuration and its local mod bindings
                        </div>
                      </div>
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="px-5 py-3 border-t border-[var(--outline)] flex justify-end">
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="px-4 py-1.5 rounded-xl text-sm font-semibold text-white cursor-pointer"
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
