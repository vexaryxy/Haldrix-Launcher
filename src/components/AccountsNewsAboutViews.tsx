import React, { useEffect, useState } from 'react';
import {
  Bell,
  Check,
  ExternalLink,
  Heart,
  Info,
  Plus,
  RefreshCw,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useLauncher } from '../store';
import { MsftAccount, NewsItem } from '../types';

export const AccountsView: React.FC = () => {
  const { state, setState, accent, showToast } = useLauncher();
  const [addOpen, setAddOpen] = useState(false);
  const [gamertag, setGamertag] = useState('');
  const [xuid, setXuid] = useState('');

  const addAccount = (e: React.FormEvent) => {
    e.preventDefault();
    const tag = gamertag.trim();
    if (!tag) {
      showToast('Enter a Gamertag');
      return;
    }
    const created: MsftAccount = {
      id: `msft-${Date.now()}`,
      gamertag: tag,
      xuid: xuid.trim() || String(2535400000000000 + Math.floor(Math.random() * 99999999)),
      active: true,
      lastUpdated: Date.now(),
    };
    setState((prev) => ({
      ...prev,
      accounts: [...prev.accounts.map((a) => ({ ...a, active: false })), created],
    }));
    setAddOpen(false);
    setGamertag('');
    setXuid('');
    showToast(`Signed in as ${created.gamertag}`);
  };

  const setActive = (id: string) => {
    setState((prev) => ({
      ...prev,
      accounts: prev.accounts.map((a) => ({ ...a, active: a.id === id })),
    }));
    const target = state.accounts.find((a) => a.id === id);
    if (target) showToast(`Active account: ${target.gamertag}`);
  };

  const removeAccount = (id: string) => {
    setState((prev) => {
      const next = prev.accounts.filter((a) => a.id !== id);
      if (next.length > 0 && !next.some((a) => a.active)) {
        next[0] = { ...next[0], active: true };
      }
      return { ...prev, accounts: next };
    });
    showToast('Removed account');
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Microsoft / Xbox Accounts</h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Manage launcher account profiles synced with Managed Minecraft Login
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
          style={{ backgroundColor: accent }}
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Account</span>
        </button>
      </div>

      {state.accounts.length === 0 ? (
        <div className="launcher-card p-10 text-center space-y-3">
          <User className="w-9 h-9 mx-auto text-[var(--text-secondary)]" />
          <div className="text-sm font-semibold">No Microsoft Accounts Linked</div>
          <p className="text-xs text-[var(--text-secondary)] max-w-md mx-auto">
            Add an Xbox Gamertag profile to switch between accounts quickly across instances.
          </p>
        </div>
      ) : (
        <div className="launcher-card divide-y divide-[var(--outline)]">
          {state.accounts.map((acc) => (
            <div key={acc.id} className="p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={acc.avatarUrl || '/minecraft_icon.png'}
                  alt=""
                  className="w-10 h-10 rounded-full object-cover border border-[var(--outline)]"
                />
                <div>
                  <div className="font-semibold text-sm flex items-center gap-2">
                    <span>{acc.gamertag}</span>
                    {acc.active && (
                      <span
                        className="px-2 py-0.5 rounded-md text-[11px] font-semibold"
                        style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-fg)' }}
                      >
                        Active
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-mono text-[var(--text-secondary)]">XUID: {acc.xuid}</div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {!acc.active && (
                  <button
                    type="button"
                    onClick={() => setActive(acc.id)}
                    className="px-3 py-1.5 rounded-xl border border-[var(--outline)] text-xs font-medium cursor-pointer flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Use</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => removeAccount(acc.id)}
                  className="p-2 rounded-xl border border-[var(--outline)] hover:text-red-500 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {addOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={addAccount} className="launcher-card w-full max-w-sm p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-base">Link Xbox Profile</h3>
              <button type="button" onClick={() => setAddOpen(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              <input
                type="text"
                value={gamertag}
                onChange={(e) => setGamertag(e.target.value)}
                placeholder="Xbox Gamertag"
                className="w-full px-3 py-2 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-sm"
              />
              <input
                type="text"
                value={xuid}
                onChange={(e) => setXuid(e.target.value)}
                placeholder="XUID (optional)"
                className="w-full px-3 py-2 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] text-sm font-mono"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="px-4 py-2 rounded-xl border border-[var(--outline)] text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-sm font-semibold text-white cursor-pointer"
                style={{ backgroundColor: accent }}
              >
                Save Profile
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

interface NewsViewProps {
  items: NewsItem[];
  loading: boolean;
  onRefresh: () => void;
}

export const NewsView: React.FC<NewsViewProps> = ({ items, loading, onRefresh }) => {
  const { state, setState, accent } = useLauncher();
  const [selected, setSelected] = useState<NewsItem | null>(null);

  const openItem = (item: NewsItem) => {
    setSelected(item);
    if (!state.readNewsIds.includes(item.id)) {
      setState((prev) => ({ ...prev, readNewsIds: [...prev.readNewsIds, item.id] }));
    }
  };

  useEffect(() => {
    if (items.length > 0 && !selected) {
      setSelected(items[0]);
      if (!state.readNewsIds.includes(items[0].id)) {
        setState((prev) => ({ ...prev, readNewsIds: [...prev.readNewsIds, items[0].id] }));
      }
    }
  }, [items]);

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight flex items-center gap-2">
            <Bell className="w-5 h-5" style={{ color: accent }} />
            <span>Launcher News</span>
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Announcements and release notes from LeviLauncher & Haldrix
          </p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          className="px-3 py-1.5 rounded-xl border border-[var(--outline)] bg-[var(--surface)] text-xs font-medium flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <div className="lg:col-span-2 launcher-card divide-y divide-[var(--outline)] overflow-hidden">
          {items.length === 0 ? (
            <div className="p-6 text-center text-xs text-[var(--text-secondary)]">No news items available.</div>
          ) : (
            items.map((item) => {
              const unread = !state.readNewsIds.includes(item.id);
              const active = selected?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openItem(item)}
                  className="w-full p-4 text-left hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-colors"
                  style={active ? { backgroundColor: 'var(--accent-soft)' } : undefined}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase" style={{ color: 'var(--accent-fg)' }}>
                      {item.category}
                    </span>
                    {unread && (
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: accent }} />
                    )}
                  </div>
                  <div className="font-semibold text-sm mt-1">{item.title}</div>
                  <div className="text-[11px] text-[var(--text-secondary)] mt-1">
                    {new Date(item.publishedAt).toLocaleDateString()}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="lg:col-span-3 launcher-card p-5 space-y-3">
          {selected ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <span
                  className="px-2 py-0.5 rounded-md text-[11px] font-semibold"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-fg)' }}
                >
                  {selected.category}
                </span>
                <span className="text-xs text-[var(--text-secondary)]">
                  {new Date(selected.publishedAt).toLocaleString()}
                </span>
              </div>
              <h2 className="text-lg font-bold">{selected.title}</h2>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed whitespace-pre-line">
                {selected.summary}
              </p>
              {selected.url && (
                <a
                  href={selected.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline pt-2"
                  style={{ color: 'var(--accent-fg)' }}
                >
                  <span>Read Full Release</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </>
          ) : (
            <div className="text-sm text-[var(--text-secondary)]">Select a news item to inspect.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export const AboutView: React.FC = () => {
  const { accent } = useLauncher();

  const credits = [
    { name: 'vexaryxy', role: 'Haldrix-Launcher Fork Maintainer', url: 'https://github.com/vexaryxy/Haldrix-Launcher' },
    { name: 'DreamGuXiang', role: 'LeviLauncher Author & Core Maintainer', url: 'https://github.com/LiteLDev/LeviLauncher-Android' },
    { name: 'mrpokeg', role: 'LeviLauncher Contributor & UI Design', url: 'https://github.com/LiteLDev/LeviLauncher-Android' },
    { name: 'LiteLDev / LeviMC', role: 'LeviLamina, Preloader & WorldTools Native Stack', url: 'https://levimc.org' },
    { name: 'RhyMC', role: 'Community & Testing Credits', url: 'https://github.com/LiteLDev/LeviLauncher-Android' },
  ];

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-4">
      <div className="launcher-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <img src="/ic_leaf_logo.png" alt="Haldrix" className="w-14 h-14 rounded-2xl object-contain" />
          <div>
            <h1 className="text-xl font-bold tracking-tight">Haldrix Launcher</h1>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Minecraft Bedrock Edition Launcher & Instance Console · GPL-3.0
            </p>
          </div>
        </div>
        <a
          href="https://github.com/vexaryxy/Haldrix-Launcher"
          target="_blank"
          rel="noreferrer"
          className="px-4 py-2 rounded-xl text-xs font-semibold text-white inline-flex items-center gap-1.5 w-fit"
          style={{ backgroundColor: accent }}
        >
          <span>GitHub Repository</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      <div className="launcher-card p-5 space-y-3">
        <div className="flex items-center gap-2 font-semibold text-sm">
          <Heart className="w-4 h-4" style={{ color: accent }} />
          <span>Credits & Contributors</span>
        </div>
        <div className="divide-y divide-[var(--outline)]">
          {credits.map((c) => (
            <div key={c.name} className="py-2.5 flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-medium">{c.name}</div>
                <div className="text-xs text-[var(--text-secondary)]">{c.role}</div>
              </div>
              <a
                href={c.url}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-medium flex items-center gap-1 hover:underline"
                style={{ color: 'var(--accent-fg)' }}
              >
                <span>Link</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          ))}
        </div>
      </div>

      <div className="launcher-card p-5 space-y-2 text-xs text-[var(--text-secondary)]">
        <div className="flex items-center gap-2 font-semibold text-sm text-[var(--text-primary)]">
          <Info className="w-4 h-4" style={{ color: accent }} />
          <span>Open-Source Notice</span>
        </div>
        <p>
          Built on top of LiteLDev&apos;s LeviLauncher-Android architecture, incorporating BinaryStream (MPL-2.0), LevelDB, Snappy, Zstd, and mcpelauncher-versiondb metadata. Not affiliated with Mojang Studios or Microsoft Corporation.
        </p>
      </div>
    </div>
  );
};
