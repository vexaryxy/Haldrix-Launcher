import React, { useEffect, useState } from 'react';
import {
  Camera,
  Download,
  FileCode2,
  Globe,
  HardDrive,
  Palette,
  Plus,
  Server,
  Shirt,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import { useLauncher } from '../store';
import { PackItem, StorageType, WorldItem } from '../types';

type SubSection = 'overview' | 'worlds' | 'resource' | 'behavior' | 'skin' | 'servers' | 'screenshots' | 'options';

export const ContentView: React.FC = () => {
  const {
    state,
    setState,
    accent,
    showToast,
    contentTabInitial,
    setContentTabInitial,
    selectedInstance,
  } = useLauncher();

  const [section, setSection] = useState<SubSection>('overview');
  const [newWorldOpen, setNewWorldOpen] = useState(false);
  const [worldName, setWorldName] = useState('');
  const [worldMode, setWorldMode] = useState<WorldItem['gameMode']>('Survival');
  const [worldDiff, setWorldDiff] = useState<WorldItem['difficulty']>('Normal');
  const [worldFlat, setWorldFlat] = useState(false);

  const [newServerOpen, setNewServerOpen] = useState(false);
  const [srvName, setSrvName] = useState('');
  const [srvAddr, setSrvAddr] = useState('');
  const [srvPort, setSrvPort] = useState('19132');

  const [newOptKey, setNewOptKey] = useState('');
  const [newOptVal, setNewOptVal] = useState('');

  useEffect(() => {
    if (contentTabInitial) {
      if (['overview', 'worlds', 'resource', 'behavior', 'skin', 'servers', 'screenshots', 'options'].includes(contentTabInitial)) {
        setSection(contentTabInitial as SubSection);
      }
      setContentTabInitial(null);
    }
  }, [contentTabInitial, setContentTabInitial]);

  const setStorageType = (storageType: StorageType) => {
    setState((prev) => ({
      ...prev,
      features: { ...prev.features, storageType },
    }));
    showToast(`Storage scope switched to ${storageType}`);
  };

  const addWorld = (e: React.FormEvent) => {
    e.preventDefault();
    const created: WorldItem = {
      id: `w-${Date.now()}`,
      name: worldName.trim() || 'New Bedrock World',
      gameMode: worldMode,
      difficulty: worldDiff,
      seed: String(Math.floor(100000000 + Math.random() * 899999999)),
      sizeMb: worldFlat ? 4.2 : 18.5,
      lastPlayed: Date.now(),
      isFlat: worldFlat,
    };
    setState((prev) => ({ ...prev, worlds: [created, ...prev.worlds] }));
    setNewWorldOpen(false);
    setWorldName('');
    showToast(`Created world ${created.name}`);
  };

  const addServer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!srvAddr.trim()) {
      showToast('Server IP or hostname is required');
      return;
    }
    const created = {
      id: `srv-${Date.now()}`,
      name: srvName.trim() || srvAddr.trim(),
      address: srvAddr.trim(),
      port: Number(srvPort) || 19132,
    };
    setState((prev) => ({ ...prev, servers: [created, ...prev.servers] }));
    setNewServerOpen(false);
    setSrvName('');
    setSrvAddr('');
    showToast(`Added server ${created.name}`);
  };

  const importPack = (type: PackItem['type'], e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const item: PackItem = {
      id: `pack-${Date.now()}`,
      name: file.name.replace(/\.(mcpack|mcaddon|zip)$/i, ''),
      description: `Imported ${type} pack (${file.name})`,
      version: '1.0.0',
      type,
      enabled: true,
    };
    setState((prev) => ({ ...prev, packs: [item, ...prev.packs] }));
    showToast(`Imported ${item.name}`);
    e.target.value = '';
  };

  const downloadOptionsTxt = () => {
    const lines = Object.entries(state.optionsTxt).map(([k, v]) => `${k}:${v}`);
    const blob = new Blob([lines.join('\n') + '\n'], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'options.txt';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded options.txt');
  };

  const resourcePacks = state.packs.filter((p) => p.type === 'resource');
  const behaviorPacks = state.packs.filter((p) => p.type === 'behavior');
  const skinPacks = state.packs.filter((p) => p.type === 'skin');

  const navItems: Array<{ id: SubSection; label: string; count?: number }> = [
    { id: 'overview', label: 'Overview' },
    { id: 'worlds', label: 'Worlds', count: state.worlds.length },
    { id: 'resource', label: 'Resource Packs', count: resourcePacks.length },
    { id: 'behavior', label: 'Behavior Packs', count: behaviorPacks.length },
    { id: 'skin', label: 'Skin Packs', count: skinPacks.length },
    { id: 'servers', label: 'Servers', count: state.servers.length },
    { id: 'screenshots', label: 'Screenshots', count: state.screenshots.length },
    { id: 'options', label: 'options.txt' },
  ];

  const renderPackList = (type: PackItem['type'], items: PackItem[]) => (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold capitalize">{type} Packs</h2>
        <label
          className="px-3 py-1.5 rounded-xl text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
          style={{ backgroundColor: accent }}
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Import .mcpack</span>
          <input
            type="file"
            accept=".mcpack,.mcaddon,.zip"
            className="hidden"
            onChange={(e) => importPack(type, e)}
          />
        </label>
      </div>

      <div className="launcher-card divide-y divide-[var(--outline)]">
        {items.length === 0 ? (
          <div className="p-8 text-center text-xs text-[var(--text-secondary)]">No packs installed in this category.</div>
        ) : (
          items.map((p) => (
            <div key={p.id} className="p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="font-semibold text-sm flex items-center gap-2">
                  <span>{p.name}</span>
                  <span className="text-[11px] font-normal text-[var(--text-secondary)]">v{p.version}</span>
                </div>
                <div className="text-xs text-[var(--text-secondary)]">{p.description}</div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setState((prev) => ({
                      ...prev,
                      packs: prev.packs.map((x) => (x.id === p.id ? { ...x, enabled: !x.enabled } : x)),
                    }))
                  }
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                    p.enabled ? 'text-white' : 'border border-[var(--outline)] text-[var(--text-secondary)]'
                  }`}
                  style={p.enabled ? { backgroundColor: accent } : undefined}
                >
                  {p.enabled ? 'Active' : 'Inactive'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setState((prev) => ({ ...prev, packs: prev.packs.filter((x) => x.id !== p.id) }))
                  }
                  className="p-2 rounded-xl border border-[var(--outline)] hover:text-red-500 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Content Management</h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Instance: {selectedInstance?.displayName || 'Default'} · Storage: {state.features.storageType}
          </p>
        </div>

        {/* Storage Scope Selector (INTERNAL / EXTERNAL / ISOLATED) */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[var(--surface)] border border-[var(--outline)] w-fit">
          <HardDrive className="w-3.5 h-3.5 ml-2 text-[var(--text-secondary)]" />
          {(['INTERNAL', 'EXTERNAL', 'ISOLATED'] as StorageType[]).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStorageType(st)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors ${
                state.features.storageType === st
                  ? 'text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
              style={state.features.storageType === st ? { backgroundColor: accent } : undefined}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Sub-navigation bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSection(item.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap cursor-pointer border transition-colors ${
              section === item.id
                ? 'text-white border-transparent'
                : 'border-[var(--outline)] bg-[var(--surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
            style={section === item.id ? { backgroundColor: accent } : undefined}
          >
            {item.label}
            {typeof item.count === 'number' ? ` (${item.count})` : ''}
          </button>
        ))}
      </div>

      {section === 'overview' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { id: 'worlds', title: 'Worlds', desc: `${state.worlds.length} saved worlds`, icon: <Globe className="w-5 h-5" />, color: '#3B82F6' },
            { id: 'resource', title: 'Resource Packs', desc: `${resourcePacks.length} texture packs`, icon: <Palette className="w-5 h-5" />, color: '#8B5CF6' },
            { id: 'behavior', title: 'Behavior Packs', desc: `${behaviorPacks.length} behavior addons`, icon: <Wrench className="w-5 h-5" />, color: '#10B981' },
            { id: 'skin', title: 'Skin Packs', desc: `${skinPacks.length} skin bundles`, icon: <Shirt className="w-5 h-5" />, color: '#F59E0B' },
            { id: 'servers', title: 'Servers', desc: `${state.servers.length} saved servers`, icon: <Server className="w-5 h-5" />, color: '#06B6D4' },
            { id: 'options', title: 'options.txt Editor', desc: `${Object.keys(state.optionsTxt).length} game keys`, icon: <FileCode2 className="w-5 h-5" />, color: '#EC4899' },
          ].map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSection(c.id as SubSection)}
              className="launcher-card p-4 text-left hover:border-[var(--accent)] transition-colors cursor-pointer flex items-center gap-3.5"
            >
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: `${c.color}22`, color: c.color }}
              >
                {c.icon}
              </div>
              <div>
                <div className="font-semibold text-sm">{c.title}</div>
                <div className="text-xs text-[var(--text-secondary)]">{c.desc}</div>
              </div>
            </button>
          ))}
        </div>
      )}

      {section === 'worlds' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Saved Worlds</h2>
            <button
              type="button"
              onClick={() => setNewWorldOpen(true)}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: accent }}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create World</span>
            </button>
          </div>
          <div className="launcher-card divide-y divide-[var(--outline)]">
            {state.worlds.map((w) => (
              <div key={w.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="font-semibold text-sm flex items-center gap-2">
                    <span>{w.name}</span>
                    {w.isFlat && (
                      <span className="px-1.5 py-0.5 rounded bg-[var(--surface-muted)] border border-[var(--outline)] text-[10px]">
                        Flat
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                    Seed: {w.seed} · {w.sizeMb} MB · Last played {new Date(w.lastPlayed).toLocaleDateString()}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={w.gameMode}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        worlds: prev.worlds.map((x) =>
                          x.id === w.id ? { ...x, gameMode: e.target.value as WorldItem['gameMode'] } : x
                        ),
                      }))
                    }
                    className="px-2.5 py-1 rounded-lg border border-[var(--outline)] bg-[var(--surface-muted)] text-xs"
                  >
                    <option value="Survival">Survival</option>
                    <option value="Creative">Creative</option>
                    <option value="Adventure">Adventure</option>
                  </select>
                  <select
                    value={w.difficulty}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        worlds: prev.worlds.map((x) =>
                          x.id === w.id ? { ...x, difficulty: e.target.value as WorldItem['difficulty'] } : x
                        ),
                      }))
                    }
                    className="px-2.5 py-1 rounded-lg border border-[var(--outline)] bg-[var(--surface-muted)] text-xs"
                  >
                    <option value="Peaceful">Peaceful</option>
                    <option value="Easy">Easy</option>
                    <option value="Normal">Normal</option>
                    <option value="Hard">Hard</option>
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      setState((prev) => ({ ...prev, worlds: prev.worlds.filter((x) => x.id !== w.id) }))
                    }
                    className="p-2 rounded-xl border border-[var(--outline)] hover:text-red-500 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'resource' && renderPackList('resource', resourcePacks)}
      {section === 'behavior' && renderPackList('behavior', behaviorPacks)}
      {section === 'skin' && renderPackList('skin', skinPacks)}

      {section === 'servers' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Saved Bedrock Servers</h2>
            <button
              type="button"
              onClick={() => setNewServerOpen(true)}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: accent }}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Server</span>
            </button>
          </div>
          <div className="launcher-card divide-y divide-[var(--outline)]">
            {state.servers.map((s) => (
              <div key={s.id} className="p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="font-semibold text-sm">{s.name}</div>
                  <div className="text-xs font-mono text-[var(--text-secondary)]">
                    {s.address}:{s.port}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={`minecraft://connect/?serverUrl=${encodeURIComponent(s.address)}&serverPort=${s.port}`}
                    onClick={() => showToast(`Opening minecraft://connect for ${s.name}`)}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold text-white"
                    style={{ backgroundColor: accent }}
                  >
                    Connect
                  </a>
                  <button
                    type="button"
                    onClick={() =>
                      setState((prev) => ({ ...prev, servers: prev.servers.filter((x) => x.id !== s.id) }))
                    }
                    className="p-2 rounded-xl border border-[var(--outline)] hover:text-red-500 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'screenshots' && (
        <div className="launcher-card divide-y divide-[var(--outline)]">
          {state.screenshots.map((sc) => (
            <div key={sc.id} className="p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Camera className="w-5 h-5 text-[var(--text-secondary)]" />
                <div>
                  <div className="text-sm font-medium font-mono">{sc.name}</div>
                  <div className="text-xs text-[var(--text-secondary)]">
                    {sc.resolution} · {new Date(sc.capturedAt).toLocaleString()}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setState((prev) => ({
                    ...prev,
                    screenshots: prev.screenshots.filter((x) => x.id !== sc.id),
                  }))
                }
                className="p-2 rounded-xl border border-[var(--outline)] hover:text-red-500 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {section === 'options' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold">options.txt Key-Value Editor</h2>
            <button
              type="button"
              onClick={downloadOptionsTxt}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: accent }}
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export options.txt</span>
            </button>
          </div>

          <div className="launcher-card p-3 flex flex-wrap gap-2">
            <input
              type="text"
              value={newOptKey}
              onChange={(e) => setNewOptKey(e.target.value)}
              placeholder="New key (e.g. gfx_gamma)"
              className="flex-1 min-w-[160px] px-3 py-1.5 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-xs font-mono"
            />
            <input
              type="text"
              value={newOptVal}
              onChange={(e) => setNewOptVal(e.target.value)}
              placeholder="Value"
              className="w-36 px-3 py-1.5 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-xs font-mono"
            />
            <button
              type="button"
              onClick={() => {
                if (!newOptKey.trim()) return;
                setState((prev) => ({
                  ...prev,
                  optionsTxt: { ...prev.optionsTxt, [newOptKey.trim()]: newOptVal },
                }));
                setNewOptKey('');
                setNewOptVal('');
                showToast('Added options.txt entry');
              }}
              className="px-3 py-1.5 rounded-xl border border-[var(--outline)] text-xs font-semibold cursor-pointer"
            >
              Add Key
            </button>
          </div>

          <div className="launcher-card divide-y divide-[var(--outline)]">
            {Object.entries(state.optionsTxt).map(([k, v]) => (
              <div key={k} className="px-4 py-2.5 flex items-center justify-between gap-3">
                <span className="text-xs font-mono font-medium truncate">{k}</span>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={v}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        optionsTxt: { ...prev.optionsTxt, [k]: e.target.value },
                      }))
                    }
                    className="w-36 px-2.5 py-1 rounded-lg border border-[var(--outline)] bg-[var(--surface-muted)] text-xs font-mono"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setState((prev) => {
                        const copy = { ...prev.optionsTxt };
                        delete copy[k];
                        return { ...prev, optionsTxt: copy };
                      })
                    }
                    className="p-1.5 rounded-lg border border-[var(--outline)] hover:text-red-500 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {newWorldOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={addWorld} className="launcher-card w-full max-w-sm p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-base">Create World Entry</h3>
              <button type="button" onClick={() => setNewWorldOpen(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              <input
                type="text"
                value={worldName}
                onChange={(e) => setWorldName(e.target.value)}
                placeholder="World Name"
                className="w-full px-3 py-2 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={worldMode}
                  onChange={(e) => setWorldMode(e.target.value as WorldItem['gameMode'])}
                  className="px-2.5 py-2 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-xs"
                >
                  <option value="Survival">Survival</option>
                  <option value="Creative">Creative</option>
                  <option value="Adventure">Adventure</option>
                </select>
                <select
                  value={worldDiff}
                  onChange={(e) => setWorldDiff(e.target.value as WorldItem['difficulty'])}
                  className="px-2.5 py-2 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-xs"
                >
                  <option value="Peaceful">Peaceful</option>
                  <option value="Easy">Easy</option>
                  <option value="Normal">Normal</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
              <label className="flex items-center justify-between text-xs cursor-pointer">
                <span>Superflat Generator</span>
                <input
                  type="checkbox"
                  checked={worldFlat}
                  onChange={(e) => setWorldFlat(e.target.checked)}
                  className="w-4 h-4 accent-[var(--accent)]"
                />
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setNewWorldOpen(false)}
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

      {newServerOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={addServer} className="launcher-card w-full max-w-sm p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-base">Add Server</h3>
              <button type="button" onClick={() => setNewServerOpen(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              <input
                type="text"
                value={srvName}
                onChange={(e) => setSrvName(e.target.value)}
                placeholder="Server Name"
                className="w-full px-3 py-2 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-sm"
              />
              <input
                type="text"
                value={srvAddr}
                onChange={(e) => setSrvAddr(e.target.value)}
                placeholder="Address (e.g. play.example.net)"
                className="w-full px-3 py-2 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-sm"
              />
              <input
                type="number"
                value={srvPort}
                onChange={(e) => setSrvPort(e.target.value)}
                placeholder="Port (19132)"
                className="w-full px-3 py-2 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setNewServerOpen(false)}
                className="px-4 py-2 rounded-xl border border-[var(--outline)] text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-sm font-semibold text-white cursor-pointer"
                style={{ backgroundColor: accent }}
              >
                Add
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
