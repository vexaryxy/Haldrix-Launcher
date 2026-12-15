import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  Bell,
  Download,
  Info,
  Layers,
  Moon,
  Play,
  Plus,
  Settings,
  Sun,
  User,
  Check,
} from 'lucide-react';
import { useLauncher } from '../store';
import { NavTab } from '../types';

interface ShellNavbarProps {
  unreadNewsCount: number;
}

const MAIN_TABS: Array<{ id: NavTab; label: string; icon: React.ReactNode }> = [
  { id: 'launch', label: 'Launch', icon: <Play className="w-4 h-4" /> },
  { id: 'download', label: 'Download', icon: <Download className="w-4 h-4" /> },
  { id: 'instances', label: 'Instances', icon: <Layers className="w-4 h-4" /> },
  { id: 'about', label: 'About', icon: <Info className="w-4 h-4" /> },
  { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
];

export const ShellNavbar: React.FC<ShellNavbarProps> = ({ unreadNewsCount }) => {
  const {
    state,
    setState,
    activeTab,
    navigate,
    goBack,
    canGoBack,
    dark,
    accent,
    activeAccount,
    showToast,
  } = useLauncher();

  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const canQuickToggle =
    state.personalization.themeMode === 'light' || state.personalization.themeMode === 'dark';

  const toggleTheme = () => {
    setState((prev) => ({
      ...prev,
      personalization: {
        ...prev.personalization,
        themeMode: dark ? 'light' : 'dark',
      },
    }));
  };

  const switchAccount = (id: string) => {
    setState((prev) => ({
      ...prev,
      accounts: prev.accounts.map((a) => ({ ...a, active: a.id === id })),
    }));
    setAccountMenuOpen(false);
    const chosen = state.accounts.find((a) => a.id === id);
    if (chosen) showToast(`Switched active account to ${chosen.gamertag}`);
  };

  const hasWallpaper = Boolean(state.personalization.wallpaperUrl);

  return (
    <header
      className={`h-14 shrink-0 border-b border-[var(--outline)] px-4 flex items-center justify-between gap-4 z-30 ${
        hasWallpaper ? 'backdrop-blur-md bg-[var(--navbar-bg)]/80' : 'bg-[var(--navbar-bg)]'
      }`}
    >
      {/* Left: Back + Brand */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={goBack}
          disabled={!canGoBack}
          title="Back"
          className={`p-2 rounded-lg transition-colors ${
            canGoBack
              ? 'hover:bg-black/5 dark:hover:bg-white/10 text-[var(--text-primary)] cursor-pointer'
              : 'opacity-35 text-[var(--text-secondary)] cursor-default'
          }`}
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => navigate('launch')}
          className="flex items-center gap-2 cursor-pointer group"
        >
          <img
            src="/ic_leaf_logo.png"
            alt="Haldrix Launcher"
            className="w-7 h-7 rounded-md object-contain"
          />
          <span className="font-semibold text-sm tracking-tight text-[var(--text-primary)] hidden sm:inline">
            Haldrix Launcher
          </span>
        </button>
      </div>

      {/* Center: 5 Main Tabs (matches BaseActivity NAV_TAB_IDS) */}
      <nav className="flex items-center gap-1 sm:gap-2 overflow-x-auto">
        {MAIN_TABS.map((tab) => {
          const isActive =
            activeTab === tab.id ||
            (tab.id === 'launch' &&
              ['mods', 'content', 'curseforge', 'packages', 'quick-launch'].includes(activeTab));
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => navigate(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-colors cursor-pointer whitespace-nowrap hover:bg-black/5 dark:hover:bg-white/10 ${
                isActive
                  ? 'font-bold text-[var(--text-primary)]'
                  : 'font-normal text-[var(--text-secondary)]'
              }`}
            >
              <span style={isActive ? { color: accent } : undefined}>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Right: Theme Toggle, News Bell, Account */}
      <div className="flex items-center gap-2">
        {canQuickToggle && (
          <button
            type="button"
            onClick={toggleTheme}
            title={dark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer transition-colors"
          >
            {dark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>
        )}

        <button
          type="button"
          onClick={() => navigate('news')}
          title="Launcher News"
          className="relative p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer transition-colors"
        >
          <Bell className="w-4 h-4" />
          {unreadNewsCount > 0 && (
            <span
              className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full"
              style={{ backgroundColor: accent }}
            />
          )}
        </button>

        <div className="relative" ref={menuRef}>
          {!activeAccount ? (
            <button
              type="button"
              onClick={() => navigate('accounts')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[var(--outline)] hover:bg-black/5 dark:hover:bg-white/10 text-[var(--text-primary)] cursor-pointer transition-colors"
            >
              <User className="w-3.5 h-3.5" />
              <span>Sign in</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setAccountMenuOpen((o) => !o)}
              className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full border border-[var(--outline)] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer transition-colors"
            >
              <img
                src={activeAccount.avatarUrl || '/minecraft_icon.png'}
                alt={activeAccount.gamertag}
                className="w-6 h-6 rounded-full object-cover"
              />
              <span className="text-xs font-medium text-[var(--text-primary)] max-w-[96px] truncate hidden md:inline">
                {activeAccount.gamertag}
              </span>
            </button>
          )}

          {accountMenuOpen && (
            <div className="absolute right-0 mt-2 w-64 launcher-card shadow-xl p-1.5 z-50">
              <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Xbox / Microsoft Accounts
              </div>
              {state.accounts.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => switchAccount(acc.id)}
                  className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-sm hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer text-left"
                >
                  <span className="truncate font-medium">{acc.gamertag}</span>
                  {acc.active && <Check className="w-4 h-4 shrink-0" style={{ color: accent }} />}
                </button>
              ))}
              <div className="my-1 border-t border-[var(--outline)]" />
              <button
                type="button"
                onClick={() => {
                  setAccountMenuOpen(false);
                  navigate('accounts');
                }}
                className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-sm hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                <User className="w-4 h-4 text-[var(--text-secondary)]" />
                <span>Manage Accounts</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAccountMenuOpen(false);
                  navigate('accounts');
                }}
                className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-sm hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                <Plus className="w-4 h-4 text-[var(--text-secondary)]" />
                <span>Add Account</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
