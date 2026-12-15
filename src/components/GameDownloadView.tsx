import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  FileUp,
  Hash,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { GameRelease, GameVersion } from '../types';
import { useLauncher } from '../store';

type SourceTab = 'play' | 'versions' | 'downloaded';
type TypeFilter = 'all' | 'release' | 'beta';
type StatusFilter = 'all' | 'downloaded' | 'not_downloaded';

export const GameDownloadView: React.FC = () => {
  const { state, setState, accent, showToast, navigate } = useLauncher();
  const [source, setSource] = useState<SourceTab>('versions');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [query, setQuery] = useState('');
  const [releases, setReleases] = useState<GameRelease[]>([]);
  const [catalogSource, setCatalogSource] = useState<'live' | 'bundled' | null>(null);
  const [loading, setLoading] = useState(true);
  const [codeLookupOpen, setCodeLookupOpen] = useState(false);
  const [lookupCode, setLookupCode] = useState('');

  const loadVersions = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/versions');
      const data = await res.json();
      setReleases(Array.isArray(data.releases) ? data.releases : []);
      setCatalogSource(data.source === 'live' ? 'live' : 'bundled');
    } catch {
      showToast('Failed to load version catalog');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVersions();
  }, []);

  const installedNames = useMemo(
    () => new Set(state.instances.map((i) => i.versionCode)),
    [state.instances]
  );

  const downloadedSet = useMemo(
    () => new Set(state.downloadedVersionCodes),
    [state.downloadedVersionCodes]
  );

  const visibleReleases = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base =
      source === 'downloaded'
        ? releases.filter((r) => downloadedSet.has(r.versionCode))
        : source === 'play'
          ? releases.slice(0, 12)
          : releases;

    return base.filter((r) => {
      if (typeFilter === 'release' && r.channel === 'beta') return false;
      if (typeFilter === 'beta' && r.channel !== 'beta') return false;
      if (source !== 'downloaded') {
        const isDl = downloadedSet.has(r.versionCode);
        if (statusFilter === 'downloaded' && !isDl) return false;
        if (statusFilter === 'not_downloaded' && isDl) return false;
      }
      if (q && !r.versionName.toLowerCase().includes(q) && !String(r.versionCode).includes(q)) {
        return false;
      }
      return true;
    });
  }, [releases, source, typeFilter, statusFilter, query, downloadedSet]);

  const markDownloaded = (release: GameRelease) => {
    setState((prev) => ({
      ...prev,
      downloadedVersionCodes: Array.from(new Set([...prev.downloadedVersionCodes, release.versionCode])),
    }));
    showToast(`Added ${release.versionName} (${release.versionCode}) to Downloaded packages`);
  };

  const removeDownloaded = (code: number) => {
    setState((prev) => ({
      ...prev,
      downloadedVersionCodes: prev.downloadedVersionCodes.filter((c) => c !== code),
    }));
    showToast('Removed downloaded package');
  };

  const installAsInstance = (release: GameRelease) => {
    const existing = state.instances.find((i) => i.versionCode === release.versionName);
    if (existing) {
      setState((prev) => ({ ...prev, selectedInstanceId: existing.id }));
      showToast(`Selected existing instance ${existing.displayName}`);
      navigate('instances');
      return;
    }
    const newInstance: GameVersion = {
      id: `custom-${release.versionCode}-${Date.now()}`,
      directoryName: `mcbe-${release.versionName}${release.channel === 'beta' ? '-beta' : ''}`,
      displayName: `Bedrock ${release.versionName}${release.channel === 'beta' ? ' Beta' : ''}`,
      versionCode: release.versionName,
      isInstalled: false,
      packageName: 'com.mojang.minecraftpe',
      abiList: 'arm64-v8a',
      versionIsolation: true,
      launchVertically: false,
      modMenuEnabled: true,
      leviLaminaVersion: null,
      shortcutName: `MC ${release.versionName}`,
    };
    setState((prev) => ({
      ...prev,
      instances: [newInstance, ...prev.instances],
      selectedInstanceId: newInstance.id,
      downloadedVersionCodes: Array.from(new Set([...prev.downloadedVersionCodes, release.versionCode])),
    }));
    showToast(`Created instance ${newInstance.displayName}`);
  };

  const handleApkImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const match = file.name.match(/(\d+\.\d+\.\d+(?:\.\d+)?)/);
    const ver = match ? match[1] : '1.21.132.1';
    const newInstance: GameVersion = {
      id: `imported-${Date.now()}`,
      directoryName: file.name.replace(/\.(apks?|zip)$/i, ''),
      displayName: file.name.replace(/\.(apks?|zip)$/i, ''),
      versionCode: ver,
      isInstalled: false,
      packageName: 'com.mojang.minecraftpe',
      abiList: 'arm64-v8a',
      versionIsolation: true,
      launchVertically: false,
      modMenuEnabled: true,
      leviLaminaVersion: null,
      shortcutName: ver,
    };
    setState((prev) => ({
      ...prev,
      instances: [newInstance, ...prev.instances],
      selectedInstanceId: newInstance.id,
    }));
    showToast(`Imported ${file.name} as custom instance`);
    e.target.value = '';
  };

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Game Download</h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Browse Minecraft Bedrock arm64-v8a releases ({catalogSource === 'live' ? 'Live VersionDB' : 'Bundled Catalog'})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="px-3 py-1.5 rounded-xl border border-[var(--outline)] bg-[var(--surface)] hover:bg-black/5 dark:hover:bg-white/10 text-xs font-medium flex items-center gap-1.5 cursor-pointer">
            <FileUp className="w-3.5 h-3.5" />
            <span>Import APK</span>
            <input type="file" accept=".apk,.apks,.zip" className="hidden" onChange={handleApkImport} />
          </label>

          <button
            type="button"
            onClick={() => setCodeLookupOpen(true)}
            className="px-3 py-1.5 rounded-xl border border-[var(--outline)] bg-[var(--surface)] hover:bg-black/5 dark:hover:bg-white/10 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
          >
            <Hash className="w-3.5 h-3.5" />
            <span>By Code</span>
          </button>

          <button
            type="button"
            onClick={loadVersions}
            disabled={loading}
            className="px-3 py-1.5 rounded-xl border border-[var(--outline)] bg-[var(--surface)] hover:bg-black/5 dark:hover:bg-white/10 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Source Segmented Control + Filters */}
      <div className="launcher-card p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--surface-muted)] border border-[var(--outline)] w-fit">
          {(
            [
              { id: 'play', label: 'Google Play' },
              { id: 'versions', label: 'Version DB' },
              { id: 'downloaded', label: `Downloaded (${state.downloadedVersionCodes.length})` },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSource(t.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                source === t.id
                  ? 'bg-[var(--surface)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search version or code..."
              className="pl-8 pr-3 py-1.5 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-xs w-48 focus:outline-none"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as TypeFilter)}
            className="px-2.5 py-1.5 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-xs"
          >
            <option value="all">All Channels</option>
            <option value="release">Release Only</option>
            <option value="beta">Beta / Preview</option>
          </select>

          {source !== 'downloaded' && (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="px-2.5 py-1.5 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-xs"
            >
              <option value="all">All Status</option>
              <option value="downloaded">Downloaded</option>
              <option value="not_downloaded">Not Downloaded</option>
            </select>
          )}
        </div>
      </div>

      {source === 'play' && (
        <div className="launcher-card px-4 py-3 text-xs text-[var(--text-secondary)] flex items-center justify-between gap-3">
          <span>
            Google Play Store APK binary fetching requires an Android device with licensed Play Store auth. Showing latest catalog builds below.
          </span>
          <a
            href="https://github.com/minecraft-linux/mcpelauncher-versiondb"
            target="_blank"
            rel="noreferrer"
            className="shrink-0 flex items-center gap-1 font-medium hover:underline"
            style={{ color: 'var(--accent-fg)' }}
          >
            <span>VersionDB Source</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      )}

      {/* Releases List */}
      <div className="launcher-card divide-y divide-[var(--outline)] overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-[var(--text-secondary)]">Loading version catalog...</div>
        ) : visibleReleases.length === 0 ? (
          <div className="p-8 text-center text-sm text-[var(--text-secondary)]">
            No matching Minecraft Bedrock versions found.
          </div>
        ) : (
          visibleReleases.map((r, idx) => {
            const isInstalled = installedNames.has(r.versionName);
            const isDownloaded = downloadedSet.has(r.versionCode);
            return (
              <div
                key={r.versionCode}
                className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-black/[0.02] dark:hover:bg-white/[0.02]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img src="/minecraft_icon.png" alt="" className="w-8 h-8 rounded-lg object-contain shrink-0" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-sm">{r.versionName}</span>
                      <span
                        className="px-2 py-0.5 rounded-md text-[11px] font-medium"
                        style={
                          r.channel === 'beta'
                            ? { backgroundColor: 'rgba(245, 158, 11, 0.14)', color: '#F59E0B' }
                            : { backgroundColor: 'var(--accent-soft)', color: 'var(--accent-fg)' }
                        }
                      >
                        {r.channel === 'beta' ? 'Beta' : 'Release'}
                      </span>
                      {idx === 0 && source === 'versions' && (
                        <span
                          className="px-2 py-0.5 rounded-md text-[11px] font-medium"
                          style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-fg)' }}
                        >
                          Latest
                        </span>
                      )}
                      {isInstalled && (
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-blue-500/15 text-blue-500 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          Instance Ready
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                      Version Code: {r.versionCode} · arm64-v8a
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {isDownloaded && (
                    <button
                      type="button"
                      onClick={() => removeDownloaded(r.versionCode)}
                      title="Delete downloaded package"
                      className="p-2 rounded-xl border border-[var(--outline)] text-[var(--text-secondary)] hover:text-red-500 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {!isDownloaded ? (
                    <button
                      type="button"
                      onClick={() => markDownloaded(r)}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
                      style={{ backgroundColor: accent }}
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Stage Package</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => installAsInstance(r)}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white cursor-pointer"
                      style={{ backgroundColor: accent }}
                    >
                      {isInstalled ? 'Open Instance' : 'Create Instance'}
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {codeLookupOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="launcher-card w-full max-w-sm p-5 space-y-4 shadow-2xl">
            <h3 className="font-semibold text-base">Stage by Version Code</h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Enter a numeric Minecraft Bedrock Play version code (e.g. 972607003).
            </p>
            <input
              type="number"
              value={lookupCode}
              onChange={(e) => setLookupCode(e.target.value)}
              placeholder="972607003"
              className="w-full px-3 py-2 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCodeLookupOpen(false)}
                className="px-4 py-2 rounded-xl border border-[var(--outline)] text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const code = Number(lookupCode.trim());
                  if (!Number.isInteger(code) || code <= 0) {
                    showToast('Enter a valid positive version code');
                    return;
                  }
                  const found = releases.find((r) => r.versionCode === code);
                  markDownloaded(found || { versionCode: code, versionName: `Code ${code}`, channel: 'release' });
                  setCodeLookupOpen(false);
                  setLookupCode('');
                }}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-white cursor-pointer"
                style={{ backgroundColor: accent }}
              >
                Stage
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
