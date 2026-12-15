import React, { useEffect, useState } from 'react';
import { useLauncher } from './store';
import { ShellNavbar } from './components/ShellNavbar';
import { LaunchHome } from './components/LaunchHome';
import { GameDownloadView } from './components/GameDownloadView';
import { InstancesView } from './components/InstancesView';
import { ModsView } from './components/ModsView';
import { ContentView } from './components/ContentView';
import { CurseForgeView } from './components/CurseForgeView';
import { PackagesView } from './components/PackagesView';
import { AccountsView, NewsView, AboutView } from './components/AccountsNewsAboutViews';
import { SettingsView } from './components/SettingsView';
import { QuickLaunchView } from './components/QuickLaunchView';
import { NewsItem } from './types';

export const App: React.FC = () => {
  const { state, setState, activeTab, toastMessage, accent } = useLauncher();
  const [newsItems, setNewsItems] = useState<NewsItem[]>([]);
  const [newsLoading, setNewsLoading] = useState(false);

  const loadNews = async () => {
    setNewsLoading(true);
    try {
      const res = await fetch('/api/news');
      const json = await res.json();
      if (Array.isArray(json.items)) setNewsItems(json.items);
    } catch {
      // ignore offline
    } finally {
      setNewsLoading(false);
    }
  };

  useEffect(() => {
    loadNews();
  }, []);

  const unreadNewsCount = newsItems.filter((n) => !state.readNewsIds.includes(n.id)).length;
  const p = state.personalization;

  const wallpaperBgSize =
    p.wallpaperFit === 'fit'
      ? 'contain'
      : p.wallpaperFit === 'stretch'
        ? '100% 100%'
        : p.wallpaperFit === 'tile'
          ? 'auto'
          : 'cover';

  return (
    <div className="relative min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text-primary)] overflow-x-hidden">
      {/* Custom Wallpaper Layer */}
      {p.wallpaperUrl && (
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-0"
          style={{
            backgroundImage: `url(${p.wallpaperUrl})`,
            backgroundSize: wallpaperBgSize,
            backgroundRepeat: p.wallpaperFit === 'tile' ? 'repeat' : 'no-repeat',
            backgroundPosition: 'center',
            filter: `blur(${p.wallpaperBlur}px) brightness(${p.wallpaperBrightness}%)`,
            opacity: p.wallpaperOpacity / 100,
          }}
        />
      )}

      {/* Main Shell */}
      <div className="relative z-10 flex flex-col min-h-screen">
        <ShellNavbar unreadNewsCount={unreadNewsCount} />

        <main className="flex-1 pb-10">
          {activeTab === 'launch' && <LaunchHome />}
          {activeTab === 'download' && <GameDownloadView />}
          {activeTab === 'instances' && <InstancesView />}
          {activeTab === 'mods' && <ModsView />}
          {activeTab === 'content' && <ContentView />}
          {activeTab === 'curseforge' && <CurseForgeView />}
          {activeTab === 'packages' && <PackagesView />}
          {activeTab === 'accounts' && <AccountsView />}
          {activeTab === 'news' && (
            <NewsView items={newsItems} loading={newsLoading} onRefresh={loadNews} />
          )}
          {activeTab === 'settings' && <SettingsView />}
          {activeTab === 'about' && <AboutView />}
          {activeTab === 'quick-launch' && <QuickLaunchView />}
        </main>
      </div>

      {/* EULA Modal if toggled unaccepted */}
      {!state.features.eulaAccepted && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="launcher-card w-full max-w-md p-6 space-y-4 shadow-2xl">
            <h2 className="text-lg font-bold">Haldrix Launcher Notice</h2>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Haldrix Launcher is an open-source Minecraft Bedrock Edition launcher and instance console based on LeviLauncher-Android. It is not affiliated with Mojang Studios or Microsoft Corporation. Please ensure you own a valid license for Minecraft.
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() =>
                  setState((prev) => ({
                    ...prev,
                    features: { ...prev.features, eulaAccepted: true },
                  }))
                }
                className="px-4 py-2 rounded-xl text-sm font-semibold text-white cursor-pointer"
                style={{ backgroundColor: accent }}
              >
                I Understand & Accept
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Banner */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 launcher-card px-4 py-2.5 shadow-xl text-xs font-medium border-[var(--accent)]">
          {toastMessage}
        </div>
      )}
    </div>
  );
};

export default App;
