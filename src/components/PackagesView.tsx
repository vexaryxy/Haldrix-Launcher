import React, { useEffect, useMemo, useState } from 'react';
import { Check, Download, Package, Plus, RefreshCw, Search, Trash2, X } from 'lucide-react';
import { useLauncher } from '../store';
import { ModItem } from '../types';

interface RemotePackage {
  identifier: string;
  name: string;
  author: string;
  version: string;
  description: string;
  minecraftVersion?: string;
}

function normalizePackages(raw: any): RemotePackage[] {
  const list = Array.isArray(raw)
    ? raw
    : Array.isArray(raw?.packages)
      ? raw.packages
      : Array.isArray(raw?.mods)
        ? raw.mods
        : raw && typeof raw === 'object'
          ? Object.entries(raw).map(([k, v]: [string, any]) => ({ identifier: k, ...(v || {}) }))
          : [];

  return list
    .filter((item: any) => item && (item.identifier || item.name))
    .map((item: any) => ({
      identifier: String(item.identifier || item.repo || item.name),
      name: String(item.name || item.displayName || item.identifier || 'Package'),
      author: String(item.author || 'LeviMC'),
      version: String(item.version || item.latestVersion || '1.0.0'),
      description: String(item.description || 'LeviLamina native package.'),
      minecraftVersion: item.minecraftVersion ? String(item.minecraftVersion) : undefined,
    }));
}

export const PackagesView: React.FC = () => {
  const { state, setState, selectedInstance, activeMods, accent, showToast } = useLauncher();
  const [tab, setTab] = useState<'browse' | 'installed'>('browse');
  const [query, setQuery] = useState('');
  const [remote, setRemote] = useState<RemotePackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [sourceNote, setSourceNote] = useState<string | null>(null);
  const [idModalOpen, setIdModalOpen] = useState(false);
  const [packageIdInput, setPackageIdInput] = useState('');

  const loadIndex = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/packages');
      const json = await res.json();
      setRemote(normalizePackages(json.data));
      setSourceNote(json.data?.message || null);
    } catch {
      showToast('Failed to fetch LeviMC package index');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadIndex();
  }, []);

  const installedLevimc = useMemo(
    () => activeMods.filter((m) => m.source === 'levimc'),
    [activeMods]
  );

  const installedIds = useMemo(
    () => new Set(installedLevimc.map((m) => m.id)),
    [installedLevimc]
  );

  const filteredBrowse = useMemo(() => {
    const q = query.trim().toLowerCase();
    return remote.filter(
      (p) =>
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.identifier.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }, [remote, query]);

  const installPackage = (pkg: RemotePackage) => {
    if (!selectedInstance) return;
    if (installedIds.has(pkg.identifier)) {
      showToast(`${pkg.name} is already installed on ${selectedInstance.displayName}`);
      return;
    }
    const newMod: ModItem = {
      id: pkg.identifier,
      fileName: `${pkg.identifier.replace(/[^a-z0-9._-]+/gi, '_')}.so`,
      displayName: pkg.name,
      author: pkg.author,
      version: pkg.version,
      description: pkg.description,
      minecraftVersions: [pkg.minecraftVersion || selectedInstance.versionCode],
      enabled: true,
      order: activeMods.length,
      source: 'levimc',
      config: { packageId: pkg.identifier },
    };
    setState((prev) => ({
      ...prev,
      modsByInstance: {
        ...prev.modsByInstance,
        [selectedInstance.id]: [...(prev.modsByInstance[selectedInstance.id] || []), newMod],
      },
    }));
    showToast(`Installed ${pkg.name} to ${selectedInstance.displayName}`);
  };

  const uninstallPackage = (id: string) => {
    if (!selectedInstance) return;
    setState((prev) => ({
      ...prev,
      modsByInstance: {
        ...prev.modsByInstance,
        [selectedInstance.id]: (prev.modsByInstance[selectedInstance.id] || []).filter(
          (m) => m.id !== id
        ),
      },
    }));
    showToast('Uninstalled package');
  };

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight">LeviMC Packages (lip)</h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Target instance: <span className="font-semibold text-[var(--text-primary)]">{selectedInstance?.displayName || 'None'}</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIdModalOpen(true)}
            className="px-3 py-1.5 rounded-xl border border-[var(--outline)] bg-[var(--surface)] text-xs font-medium flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Install by ID</span>
          </button>
          <button
            type="button"
            onClick={loadIndex}
            className="px-3 py-1.5 rounded-xl border border-[var(--outline)] bg-[var(--surface)] text-xs font-medium flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      <div className="launcher-card p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--surface-muted)] border border-[var(--outline)]">
          <button
            type="button"
            onClick={() => setTab('browse')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
              tab === 'browse' ? 'bg-[var(--surface)] text-[var(--text-primary)] shadow-xs' : 'text-[var(--text-secondary)]'
            }`}
          >
            Browse Index ({remote.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('installed')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
              tab === 'installed' ? 'bg-[var(--surface)] text-[var(--text-primary)] shadow-xs' : 'text-[var(--text-secondary)]'
            }`}
          >
            Installed ({installedLevimc.length})
          </button>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search owner/repo or name..."
            className="pl-8 pr-3 py-1.5 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-xs w-56 focus:outline-none"
          />
        </div>
      </div>

      {tab === 'browse' ? (
        loading ? (
          <div className="launcher-card p-10 text-center text-sm text-[var(--text-secondary)]">
            Loading LeviMC package catalog...
          </div>
        ) : filteredBrowse.length === 0 ? (
          <div className="launcher-card p-10 text-center space-y-2">
            <Package className="w-8 h-8 mx-auto text-[var(--text-secondary)]" />
            <div className="text-sm font-medium">No packages listed</div>
            <p className="text-xs text-[var(--text-secondary)]">
              {sourceNote || 'Use "Install by ID" (e.g. LiteLDev/LeviLamina) to add a lip package directly.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredBrowse.map((pkg) => {
              const isInst = installedIds.has(pkg.identifier);
              return (
                <div key={pkg.identifier} className="launcher-card p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-semibold text-sm flex items-center gap-2">
                      <span className="truncate">{pkg.name}</span>
                      <span className="text-[11px] font-normal text-[var(--text-secondary)]">v{pkg.version}</span>
                    </div>
                    <div className="text-[11px] font-mono text-[var(--text-secondary)] truncate">{pkg.identifier}</div>
                    <p className="text-xs text-[var(--text-secondary)] line-clamp-2 mt-1">{pkg.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => (isInst ? uninstallPackage(pkg.identifier) : installPackage(pkg))}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 flex items-center gap-1.5 cursor-pointer ${
                      isInst ? 'border border-[var(--outline)] text-[var(--text-primary)]' : 'text-white'
                    }`}
                    style={!isInst ? { backgroundColor: accent } : undefined}
                  >
                    {isInst ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
                    <span>{isInst ? 'Installed' : 'Install'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        )
      ) : installedLevimc.length === 0 ? (
        <div className="launcher-card p-10 text-center text-sm text-[var(--text-secondary)]">
          No LeviMC packages installed for {selectedInstance?.displayName}.
        </div>
      ) : (
        <div className="launcher-card divide-y divide-[var(--outline)]">
          {installedLevimc.map((mod) => (
            <div key={mod.id} className="p-4 flex items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-sm">{mod.displayName}</div>
                <div className="text-xs font-mono text-[var(--text-secondary)]">
                  {mod.id} · v{mod.version}
                </div>
              </div>
              <button
                type="button"
                onClick={() => uninstallPackage(mod.id)}
                className="p-2 rounded-xl border border-[var(--outline)] hover:text-red-500 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {idModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const clean = packageIdInput.trim();
              if (!clean) return;
              installPackage({
                identifier: clean,
                name: clean.split('/').pop() || clean,
                author: clean.includes('/') ? clean.split('/')[0] : 'LeviMC',
                version: 'latest',
                description: `Installed by lip identifier ${clean}`,
              });
              setPackageIdInput('');
              setIdModalOpen(false);
            }}
            className="launcher-card w-full max-w-sm p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-base">Install Package by ID</h3>
              <button type="button" onClick={() => setIdModalOpen(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              value={packageIdInput}
              onChange={(e) => setPackageIdInput(e.target.value)}
              placeholder="owner/repo (e.g. LiteLDev/LeviLamina)"
              className="w-full px-3 py-2 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-sm font-mono"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIdModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-[var(--outline)] text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-sm font-semibold text-white cursor-pointer"
                style={{ backgroundColor: accent }}
              >
                Install
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
