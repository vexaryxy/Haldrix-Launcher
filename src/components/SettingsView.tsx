import React, { useMemo, useState } from 'react';
import {
  Check,
  Cpu,
  Image as ImageIcon,
  Info,
  Palette,
  RefreshCw,
  Search,
  Settings as SettingsIcon,
  Shield,
  Upload,
} from 'lucide-react';
import { useLauncher } from '../store';
import { MORE_COLORS, PRESET_COLORS } from '../theme';
import { BaseMode, ThemeMode, WallpaperFit } from '../types';

type SettingsTabId = 'basic' | 'personalize' | 'components' | 'privacy' | 'updates' | 'about';

const SETTING_SEARCH_ITEMS: Array<{ label: string; tab: SettingsTabId; key: string }> = [
  { label: 'Launcher Language', tab: 'basic', key: 'language' },
  { label: 'Logcat Overlay', tab: 'basic', key: 'logcat' },
  { label: 'Foreground Keep-Alive Service', tab: 'basic', key: 'foreground' },
  { label: 'Lower Touch Latency Mode', tab: 'basic', key: 'latency' },
  { label: 'Discord Rich Presence', tab: 'basic', key: 'discord' },
  { label: 'Managed Minecraft Login', tab: 'basic', key: 'login' },
  { label: 'Theme Mode (Light / Dark / Schedule / Sun / System)', tab: 'personalize', key: 'theme' },
  { label: 'Accent Color Picker', tab: 'personalize', key: 'accent' },
  { label: 'Background Wallpaper & Blur', tab: 'personalize', key: 'wallpaper' },
  { label: 'Seasonal Snowfall Effect', tab: 'personalize', key: 'snowfall' },
  { label: 'Preloader & WorldTools Native Components', tab: 'components', key: 'components' },
  { label: 'Crash Log Upload & EULA', tab: 'privacy', key: 'privacy' },
  { label: 'Check for Launcher Updates', tab: 'updates', key: 'updates' },
];

export const SettingsView: React.FC = () => {
  const { state, setState, accent, dark, showToast, navigate } = useLauncher();
  const [tab, setTab] = useState<SettingsTabId>('basic');
  const [query, setQuery] = useState('');
  const [highlightKey, setHighlightKey] = useState<string | null>(null);
  const [colorEditingDark, setColorEditingDark] = useState(dark);
  const [showMoreColors, setShowMoreColors] = useState(false);
  const [customHex, setCustomHex] = useState('');

  const p = state.personalization;
  const f = state.features;

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return SETTING_SEARCH_ITEMS.filter((item) => item.label.toLowerCase().includes(q));
  }, [query]);

  const jumpToSetting = (item: { tab: SettingsTabId; key: string }) => {
    setTab(item.tab);
    setHighlightKey(item.key);
    setQuery('');
    setTimeout(() => setHighlightKey(null), 2000);
  };

  const updateP = (patch: Partial<typeof p>) => {
    setState((prev) => ({
      ...prev,
      personalization: { ...prev.personalization, ...patch },
    }));
  };

  const updateF = (patch: Partial<typeof f>) => {
    setState((prev) => ({
      ...prev,
      features: { ...prev.features, ...patch },
    }));
  };

  const activeColorValue = colorEditingDark ? p.darkAccent : p.lightAccent;
  const setAccentColor = (hex: string) => {
    if (colorEditingDark) updateP({ darkAccent: hex });
    else updateP({ lightAccent: hex });
  };

  const handleWallpaperUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      updateP({ wallpaperUrl: String(reader.result || '') });
      showToast('Wallpaper updated');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const tabs: Array<{ id: SettingsTabId; label: string; icon: React.ReactNode }> = [
    { id: 'basic', label: 'Basic', icon: <SettingsIcon className="w-4 h-4" /> },
    { id: 'personalize', label: 'Personalize', icon: <Palette className="w-4 h-4" /> },
    { id: 'components', label: 'Components', icon: <Cpu className="w-4 h-4" /> },
    { id: 'privacy', label: 'Privacy', icon: <Shield className="w-4 h-4" /> },
    { id: 'updates', label: 'Updates', icon: <RefreshCw className="w-4 h-4" /> },
    { id: 'about', label: 'About', icon: <Info className="w-4 h-4" /> },
  ];

  const rowClass = (key: string) =>
    `p-3.5 rounded-xl bg-[var(--surface-muted)] border transition-colors ${
      highlightKey === key ? 'border-[var(--accent)] ring-1 ring-[var(--accent)]' : 'border-[var(--outline)]'
    }`;

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Settings</h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Configure runtime flags, themes, wallpapers, and privacy
          </p>
        </div>

        {/* Setting Search (SettingsActivity feature) */}
        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search settings..."
            className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-[var(--outline)] bg-[var(--surface)] text-xs focus:outline-none"
          />
          {searchResults.length > 0 && (
            <div className="absolute right-0 mt-1 w-full launcher-card shadow-xl p-1.5 z-40">
              {searchResults.map((res) => (
                <button
                  key={res.key}
                  type="button"
                  onClick={() => jumpToSetting(res)}
                  className="w-full px-3 py-2 rounded-lg text-left text-xs hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer flex items-center justify-between"
                >
                  <span>{res.label}</span>
                  <span className="text-[10px] uppercase text-[var(--text-secondary)]">{res.tab}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Sidebar Navigation */}
        <div className="launcher-card p-2 space-y-1 h-fit">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => (t.id === 'about' ? navigate('about') : setTab(t.id))}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium cursor-pointer transition-colors ${
                tab === t.id
                  ? 'text-white'
                  : 'text-[var(--text-secondary)] hover:bg-black/5 dark:hover:bg-white/5 hover:text-[var(--text-primary)]'
              }`}
              style={tab === t.id ? { backgroundColor: accent } : undefined}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* Main Panel */}
        <div className="lg:col-span-3 launcher-card p-5 space-y-4">
          {tab === 'basic' && (
            <div className="space-y-3">
              <h2 className="text-base font-semibold">Basic & Runtime Settings</h2>

              <div className={`${rowClass('language')} flex items-center justify-between gap-3`}>
                <div>
                  <div className="text-sm font-medium">Launcher Language</div>
                  <div className="text-xs text-[var(--text-secondary)]">Display language for launcher UI</div>
                </div>
                <select
                  value={f.language}
                  onChange={(e) => updateF({ language: e.target.value })}
                  className="px-3 py-1.5 rounded-lg border border-[var(--outline)] bg-[var(--surface)] text-xs"
                >
                  <option value="en">English</option>
                  <option value="zh-CN">简体中文</option>
                  <option value="zh-TW">繁體中文</option>
                  <option value="ja">日本語</option>
                  <option value="es">Español</option>
                </select>
              </div>

              {(
                [
                  { key: 'logcatOverlay', searchKey: 'logcat', title: 'Floating Logcat Overlay', desc: 'Display live native game log stream while running on Android' },
                  { key: 'foregroundService', searchKey: 'foreground', title: 'Foreground Keep-Alive Service', desc: 'Prevent OS background termination during downloads and play' },
                  { key: 'lowerTouchLatency', searchKey: 'latency', title: 'Lower Touch Input Latency', desc: 'Use direct motion dispatch flags for responsive pointer aiming' },
                  { key: 'discordRichPresence', searchKey: 'discord', title: 'Discord Rich Presence', desc: 'Broadcast active Bedrock version & mod status to Discord' },
                  { key: 'managedMcLogin', searchKey: 'login', title: 'Managed Minecraft Login', desc: 'Automatically inject active Microsoft Xbox token at launch' },
                ] as const
              ).map((row) => (
                <label
                  key={row.key}
                  className={`${rowClass(row.searchKey)} flex items-center justify-between gap-3 cursor-pointer`}
                >
                  <div>
                    <div className="text-sm font-medium">{row.title}</div>
                    <div className="text-xs text-[var(--text-secondary)]">{row.desc}</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(f[row.key])}
                    onChange={(e) => updateF({ [row.key]: e.target.checked })}
                    className="w-4 h-4 accent-[var(--accent)]"
                  />
                </label>
              ))}
            </div>
          )}

          {tab === 'personalize' && (
            <div className="space-y-5">
              <h2 className="text-base font-semibold">Appearance & Personalization</h2>

              {/* Theme Mode */}
              <div className={`${rowClass('theme')} space-y-3`}>
                <div className="text-sm font-medium">Theme Mode</div>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'light', label: 'Light' },
                      { id: 'dark', label: 'Dark' },
                      { id: 'schedule', label: 'Schedule' },
                      { id: 'sun', label: 'Sunrise/Sunset' },
                      { id: 'system', label: 'System' },
                    ] as Array<{ id: ThemeMode; label: string }>
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => updateP({ themeMode: m.id })}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer border ${
                        p.themeMode === m.id
                          ? 'text-white border-transparent'
                          : 'border-[var(--outline)] bg-[var(--surface)] text-[var(--text-secondary)]'
                      }`}
                      style={p.themeMode === m.id ? { backgroundColor: accent } : undefined}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                {p.themeMode === 'schedule' && (
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-[11px] text-[var(--text-secondary)] mb-1">Dark Starts</label>
                      <input
                        type="time"
                        value={p.scheduleStart}
                        onChange={(e) => updateP({ scheduleStart: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg border border-[var(--outline)] bg-[var(--surface)] text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[var(--text-secondary)] mb-1">Light Starts</label>
                      <input
                        type="time"
                        value={p.scheduleEnd}
                        onChange={(e) => updateP({ scheduleEnd: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg border border-[var(--outline)] bg-[var(--surface)] text-xs"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Accent Color Picker (Separate Light & Dark accents) */}
              <div className={`${rowClass('accent')} space-y-3`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm font-medium">Accent Color</div>
                  <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--surface)] border border-[var(--outline)] text-xs">
                    <button
                      type="button"
                      onClick={() => setColorEditingDark(false)}
                      className={`px-2.5 py-1 rounded cursor-pointer ${!colorEditingDark ? 'font-semibold' : 'text-[var(--text-secondary)]'}`}
                    >
                      Light Accent
                    </button>
                    <button
                      type="button"
                      onClick={() => setColorEditingDark(true)}
                      className={`px-2.5 py-1 rounded cursor-pointer ${colorEditingDark ? 'font-semibold' : 'text-[var(--text-secondary)]'}`}
                    >
                      Dark Accent
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {PRESET_COLORS.map((c) => {
                    const selected = activeColorValue.toUpperCase() === c.toUpperCase();
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setAccentColor(c)}
                        title={c}
                        className="w-7 h-7 rounded-full flex items-center justify-center cursor-pointer border-2 transition-transform hover:scale-105"
                        style={{
                          backgroundColor: c,
                          borderColor: selected ? 'var(--text-primary)' : 'transparent',
                        }}
                      >
                        {selected && <Check className="w-3.5 h-3.5 text-white drop-shadow" />}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowMoreColors((s) => !s)}
                    className="text-xs font-medium hover:underline cursor-pointer"
                    style={{ color: 'var(--accent-fg)' }}
                  >
                    {showMoreColors ? 'Hide extended swatches' : 'More Windows 11 swatches'}
                  </button>
                  <div className="flex items-center gap-1.5 ml-auto">
                    <input
                      type="text"
                      value={customHex}
                      onChange={(e) => setCustomHex(e.target.value)}
                      placeholder={activeColorValue}
                      className="w-24 px-2 py-1 rounded-lg border border-[var(--outline)] bg-[var(--surface)] text-xs font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (/^#[0-9A-Fa-f]{6}$/.test(customHex.trim())) {
                          setAccentColor(customHex.trim().toUpperCase());
                        } else {
                          showToast('Enter a valid #RRGGBB hex color');
                        }
                      }}
                      className="px-2.5 py-1 rounded-lg border border-[var(--outline)] text-xs cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                </div>

                {showMoreColors && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {MORE_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setAccentColor(c)}
                        className="w-6 h-6 rounded-full cursor-pointer border border-black/15"
                        style={{ backgroundColor: c }}
                        title={c}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Base Surface Mode */}
              <div className="p-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--outline)] space-y-3">
                <div className="text-sm font-medium">Background Tint Mode</div>
                <div className="flex gap-2">
                  {(['none', 'theme', 'color'] as BaseMode[]).map((bm) => {
                    const cur = dark ? p.darkBaseMode : p.lightBaseMode;
                    return (
                      <button
                        key={bm}
                        type="button"
                        onClick={() => updateP(dark ? { darkBaseMode: bm } : { lightBaseMode: bm })}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium capitalize cursor-pointer border ${
                          cur === bm
                            ? 'text-white border-transparent'
                            : 'border-[var(--outline)] bg-[var(--surface)] text-[var(--text-secondary)]'
                        }`}
                        style={cur === bm ? { backgroundColor: accent } : undefined}
                      >
                        {bm}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Wallpaper & Effects */}
              <div className={`${rowClass('wallpaper')} space-y-3`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <ImageIcon className="w-4 h-4" style={{ color: accent }} />
                    <span>Custom Wallpaper</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="px-3 py-1 rounded-lg border border-[var(--outline)] bg-[var(--surface)] text-xs font-medium flex items-center gap-1 cursor-pointer">
                      <Upload className="w-3 h-3" />
                      <span>Upload</span>
                      <input type="file" accept="image/*" className="hidden" onChange={handleWallpaperUpload} />
                    </label>
                    {p.wallpaperUrl && (
                      <button
                        type="button"
                        onClick={() => updateP({ wallpaperUrl: '' })}
                        className="px-2.5 py-1 rounded-lg border border-[var(--outline)] text-xs text-red-500 cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                <input
                  type="text"
                  value={p.wallpaperUrl.startsWith('data:') ? '(Uploaded local image)' : p.wallpaperUrl}
                  onChange={(e) => updateP({ wallpaperUrl: e.target.value })}
                  placeholder="Paste image URL (https://...)"
                  className="w-full px-3 py-1.5 rounded-xl border border-[var(--outline)] bg-[var(--surface)] text-xs"
                />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-[var(--text-secondary)]">Blur</span>
                      <span>{p.wallpaperBlur}px</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={30}
                      value={p.wallpaperBlur}
                      onChange={(e) => updateP({ wallpaperBlur: Number(e.target.value) })}
                      className="w-full accent-[var(--accent)]"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-[var(--text-secondary)]">Brightness</span>
                      <span>{p.wallpaperBrightness}%</span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={120}
                      value={p.wallpaperBrightness}
                      onChange={(e) => updateP({ wallpaperBrightness: Number(e.target.value) })}
                      className="w-full accent-[var(--accent)]"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-[var(--text-secondary)]">Opacity</span>
                      <span>{p.wallpaperOpacity}%</span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={100}
                      value={p.wallpaperOpacity}
                      onChange={(e) => updateP({ wallpaperOpacity: Number(e.target.value) })}
                      className="w-full accent-[var(--accent)]"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-[var(--text-secondary)]">Wallpaper Fit</span>
                  <select
                    value={p.wallpaperFit}
                    onChange={(e) => updateP({ wallpaperFit: e.target.value as WallpaperFit })}
                    className="px-2.5 py-1 rounded-lg border border-[var(--outline)] bg-[var(--surface)]"
                  >
                    <option value="smart">Smart Cover</option>
                    <option value="center">Center</option>
                    <option value="fit">Contain Fit</option>
                    <option value="stretch">Stretch</option>
                    <option value="tile">Tile</option>
                  </select>
                </div>
              </div>

              <label className={`${rowClass('snowfall')} flex items-center justify-between cursor-pointer`}>
                <div>
                  <div className="text-sm font-medium">Winter Snowfall Effect</div>
                  <div className="text-xs text-[var(--text-secondary)]">
                    Subtle ambient snowfall particles across launcher surface
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={p.snowfallEnabled}
                  onChange={(e) => updateP({ snowfallEnabled: e.target.checked })}
                  className="w-4 h-4 accent-[var(--accent)]"
                />
              </label>
            </div>
          )}

          {tab === 'components' && (
            <div className="space-y-3">
              <h2 className="text-base font-semibold">Launcher Components</h2>
              {[
                { name: 'Preloader Engine', detail: 'arm64-v8a native .so injection & mod order scheduler', version: 'Built-in' },
                { name: 'WorldTools (LevelDB + Snappy + Zstd)', detail: 'Bedrock world NBT & chunk inspection core', version: 'MPL-2.0 / BSD' },
                { name: 'LeviMC lip Registry Client', detail: 'Package index & dependency resolver for LeviLamina', version: 'API v5' },
                { name: 'CurseForge Proxy', detail: 'Server-side Minecraft Bedrock catalog adapter (Game 78022)', version: 'v1 / v2' },
              ].map((c) => (
                <div
                  key={c.name}
                  className="p-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--outline)] flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-medium">{c.name}</div>
                    <div className="text-xs text-[var(--text-secondary)]">{c.detail}</div>
                  </div>
                  <span
                    className="px-2.5 py-1 rounded-lg text-[11px] font-semibold shrink-0"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-fg)' }}
                  >
                    {c.version}
                  </span>
                </div>
              ))}
            </div>
          )}

          {tab === 'privacy' && (
            <div className="space-y-3">
              <h2 className="text-base font-semibold">Privacy & Permissions</h2>
              <label className="p-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--outline)] flex items-center justify-between gap-3 cursor-pointer">
                <div>
                  <div className="text-sm font-medium">Upload Crash Diagnostics</div>
                  <div className="text-xs text-[var(--text-secondary)]">
                    Share anonymized preloader crash traces to help diagnose mod conflicts
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={f.crashUpload}
                  onChange={(e) => updateF({ crashUpload: e.target.checked })}
                  className="w-4 h-4 accent-[var(--accent)]"
                />
              </label>

              <div className="p-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--outline)] flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-medium">EULA Agreement</div>
                  <div className="text-xs text-[var(--text-secondary)]">
                    Status: {f.eulaAccepted ? 'Accepted' : 'Pending'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => updateF({ eulaAccepted: !f.eulaAccepted })}
                  className="px-3 py-1.5 rounded-xl border border-[var(--outline)] text-xs font-medium cursor-pointer"
                >
                  {f.eulaAccepted ? 'Review EULA' : 'Accept EULA'}
                </button>
              </div>
            </div>
          )}

          {tab === 'updates' && (
            <div className="space-y-3">
              <h2 className="text-base font-semibold">Launcher Updates</h2>
              <div className="p-4 rounded-xl bg-[var(--surface-muted)] border border-[var(--outline)] flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold">Haldrix Launcher Web Console</div>
                  <div className="text-xs text-[var(--text-secondary)]">
                    Catalog synced with upstream LeviLauncher-Android & mcpelauncher-versiondb
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => showToast('You are running the latest Haldrix Launcher build')}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white cursor-pointer"
                  style={{ backgroundColor: accent }}
                >
                  Check Updates
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
