import React, { useEffect, useState } from 'react';
import { Download, ExternalLink, Flame, Info, Search, X } from 'lucide-react';
import { useLauncher } from '../store';
import { CurseForgeContent, PackItem } from '../types';

const CATEGORIES = [
  { id: 0, label: 'All Categories' },
  { id: 4984, label: 'Addons' },
  { id: 6913, label: 'Maps' },
  { id: 6925, label: 'Skins' },
  { id: 6929, label: 'Textures' },
  { id: 6940, label: 'Scripts' },
];

export const CurseForgeView: React.FC = () => {
  const { setState, accent, showToast } = useLauncher();
  const [query, setQuery] = useState('');
  const [classId, setClassId] = useState(0);
  const [version, setVersion] = useState('All');
  const [sortField, setSortField] = useState('2');
  const [versions, setVersions] = useState<string[]>([]);
  const [configured, setConfigured] = useState(true);
  const [items, setItems] = useState<CurseForgeContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<CurseForgeContent | null>(null);
  const [detailHtml, setDetailHtml] = useState('');

  useEffect(() => {
    fetch('/api/curseforge/versions')
      .then((r) => r.json())
      .then((d) => {
        if (d.configured === false) setConfigured(false);
        if (Array.isArray(d.versions)) setVersions(d.versions);
      })
      .catch(() => {});
  }, []);

  const searchMods = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        query,
        classId: String(classId),
        version,
        sortField,
        pageSize: '20',
      });
      const res = await fetch(`/api/curseforge/search?${params.toString()}`);
      const json = await res.json();
      setConfigured(json.configured !== false);
      setItems(Array.isArray(json.data) ? json.data : []);
    } catch {
      showToast('Failed to query CurseForge');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    searchMods();
  }, [classId, version, sortField]);

  const openDetail = async (item: CurseForgeContent) => {
    setSelected(item);
    setDetailHtml('');
    try {
      const res = await fetch(`/api/curseforge/mods/${item.id}/description`);
      if (res.ok) {
        const d = await res.json();
        setDetailHtml(String(d.data || '').replace(/<[^>]+>/g, ' ').trim());
      }
    } catch {
      // ignore
    }
  };

  const stageAddon = (item: CurseForgeContent) => {
    const isTexture = item.categories?.some((c) => c.id === 6929);
    const isSkin = item.categories?.some((c) => c.id === 6925);
    const type: PackItem['type'] = isTexture ? 'resource' : isSkin ? 'skin' : 'behavior';
    const pack: PackItem = {
      id: `cf-${item.id}-${Date.now()}`,
      name: item.name,
      description: item.summary,
      version: item.latestFiles?.[0]?.displayName || 'CurseForge',
      type,
      enabled: true,
    };
    setState((prev) => ({ ...prev, packs: [pack, ...prev.packs] }));
    showToast(`Added ${item.name} to Content → ${type} packs`);
  };

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-4">
      <div>
        <h1 className="text-xl font-bold tracking-tight flex items-center gap-2">
          <Flame className="w-5 h-5 text-orange-500" />
          <span>CurseForge Bedrock</span>
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
          Search Minecraft Bedrock addons, maps, skins, and texture packs (Game ID 78022)
        </p>
      </div>

      {/* Filters */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          searchMods();
        }}
        className="launcher-card p-3 flex flex-wrap items-center gap-2"
      >
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search addons, maps, shaders..."
            className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-xs focus:outline-none"
          />
        </div>

        <select
          value={classId}
          onChange={(e) => setClassId(Number(e.target.value))}
          className="px-2.5 py-1.5 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-xs"
        >
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>

        <select
          value={version}
          onChange={(e) => setVersion(e.target.value)}
          className="px-2.5 py-1.5 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-xs"
        >
          <option value="All">All Versions</option>
          {versions.slice(0, 40).map((v) => (
            <option key={v} value={v}>
              {v}
            </option>
          ))}
        </select>

        <select
          value={sortField}
          onChange={(e) => setSortField(e.target.value)}
          className="px-2.5 py-1.5 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-xs"
        >
          <option value="2">Popularity</option>
          <option value="6">Downloads</option>
          <option value="3">Recently Updated</option>
          <option value="4">Name</option>
        </select>

        <button
          type="submit"
          className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white cursor-pointer"
          style={{ backgroundColor: accent }}
        >
          Search
        </button>
      </form>

      {!configured ? (
        <div className="launcher-card p-6 flex items-start gap-3">
          <Info className="w-5 h-5 shrink-0 mt-0.5" style={{ color: accent }} />
          <div className="space-y-1 text-sm">
            <div className="font-semibold">CurseForge API Key Not Configured</div>
            <p className="text-xs text-[var(--text-secondary)]">
              Set <code className="font-mono">CURSEFORGE_API_KEY</code> in your server environment to enable live CurseForge Bedrock search and file downloads.
            </p>
          </div>
        </div>
      ) : loading ? (
        <div className="launcher-card p-10 text-center text-sm text-[var(--text-secondary)]">
          Searching CurseForge catalog...
        </div>
      ) : items.length === 0 ? (
        <div className="launcher-card p-10 text-center text-sm text-[var(--text-secondary)]">
          No CurseForge entries matched your query.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {items.map((item) => (
            <div key={item.id} className="launcher-card p-4 flex gap-3.5 justify-between">
              <div className="flex gap-3 min-w-0">
                <img
                  src={item.logo?.thumbnailUrl || '/minecraft_icon.png'}
                  alt=""
                  className="w-12 h-12 rounded-xl object-cover bg-[var(--surface-muted)] shrink-0"
                />
                <div className="min-w-0">
                  <button
                    type="button"
                    onClick={() => openDetail(item)}
                    className="font-semibold text-sm hover:underline text-left truncate block max-w-full cursor-pointer"
                  >
                    {item.name}
                  </button>
                  <p className="text-xs text-[var(--text-secondary)] line-clamp-2 mt-0.5">
                    {item.summary}
                  </p>
                  <div className="text-[11px] text-[var(--text-secondary)] mt-1">
                    {item.authors?.[0]?.name || 'Creator'} · {item.downloadCount.toLocaleString()} downloads
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => stageAddon(item)}
                className="self-center px-3 py-1.5 rounded-xl text-xs font-semibold text-white shrink-0 cursor-pointer"
                style={{ backgroundColor: accent }}
              >
                <Download className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="launcher-card w-full max-w-lg max-h-[85vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-5 py-4 border-b border-[var(--outline)] flex items-center justify-between">
              <h3 className="font-semibold text-base truncate">{selected.name}</h3>
              <button type="button" onClick={() => setSelected(null)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto space-y-3 text-xs leading-relaxed launcher-scroll">
              <p className="text-[var(--text-secondary)]">{detailHtml || selected.summary}</p>
              {selected.latestFiles && selected.latestFiles.length > 0 && (
                <div className="space-y-1.5">
                  <div className="font-semibold text-[var(--text-primary)]">Latest Files</div>
                  {selected.latestFiles.slice(0, 5).map((f) => (
                    <div
                      key={f.id}
                      className="p-2.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--outline)] flex items-center justify-between gap-2"
                    >
                      <span className="truncate font-mono">{f.fileName}</span>
                      {f.downloadUrl && (
                        <a
                          href={f.downloadUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="shrink-0 font-semibold hover:underline"
                          style={{ color: 'var(--accent-fg)' }}
                        >
                          Download
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="px-5 py-3 border-t border-[var(--outline)] flex justify-between items-center">
              {selected.links?.websiteUrl ? (
                <a
                  href={selected.links.websiteUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-medium flex items-center gap-1 hover:underline"
                  style={{ color: 'var(--accent-fg)' }}
                >
                  <span>Open on CurseForge</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={() => {
                  stageAddon(selected);
                  setSelected(null);
                }}
                className="px-4 py-1.5 rounded-xl text-xs font-semibold text-white cursor-pointer"
                style={{ backgroundColor: accent }}
              >
                Add to Content
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
