import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Cpu,
  Flame,
  FolderOpen,
  Globe,
  Layers,
  Package,
  Palette,
  Play,
  Search,
  Settings,
  Shirt,
  Terminal,
  Zap,
  Check,
  X,
} from 'lucide-react';
import { LAUNCHER_TIPS, useLauncher } from '../store';

export const LaunchHome: React.FC = () => {
  const {
    state,
    setState,
    navigate,
    accent,
    selectedInstance,
    activeMods,
    showToast,
    setContentTabInitial,
  } = useLauncher();

  const [selectorOpen, setSelectorOpen] = useState(false);
  const [instanceQuery, setInstanceQuery] = useState('');
  const [tipIndex, setTipIndex] = useState(() => Math.floor(Math.random() * LAUNCHER_TIPS.length));
  const [launchModal, setLaunchModal] = useState<{ open: boolean; steps: string[]; done: boolean }>({
    open: false,
    steps: [],
    done: false,
  });

  const selectorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (selectorRef.current && !selectorRef.current.contains(e.target as Node)) {
        setSelectorOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setTipIndex((i) => (i + 1) % LAUNCHER_TIPS.length);
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  const enabledMods = activeMods.filter((m) => m.enabled);
  const worldsCount = state.worlds.length;
  const resourcePacksCount = state.packs.filter((p) => p.type === 'resource').length;
  const skinPacksCount = state.packs.filter((p) => p.type === 'skin').length;

  const filteredInstances = state.instances.filter((v) => {
    if (!instanceQuery.trim()) return true;
    const q = instanceQuery.toLowerCase();
    return (
      v.displayName.toLowerCase().includes(q) ||
      v.versionCode.toLowerCase().includes(q) ||
      v.directoryName.toLowerCase().includes(q)
    );
  });

  const triggerLaunch = () => {
    if (!selectedInstance) {
      showToast('No game instance selected.');
      return;
    }
    const enabledInbuilt = state.inbuiltMods.filter((m) => m.enabled).length;
    setLaunchModal({
      open: true,
      steps: [
        `Launch requested for ${selectedInstance.displayName} (${selectedInstance.versionCode})`,
        `Preflight check: ABI ${selectedInstance.abiList}, isolation=${selectedInstance.versionIsolation ? 'ON' : 'OFF'}`,
      ],
      done: false,
    });
    setTimeout(() => {
      setLaunchModal((m) => ({
        ...m,
        steps: [
          ...m.steps,
          `Preloader prepared: ${enabledMods.length} native mod(s), ${enabledInbuilt} inbuilt mod(s)${
            selectedInstance.leviLaminaVersion ? `, LeviLamina ${selectedInstance.leviLaminaVersion}` : ''
          }`,
        ],
      }));
    }, 450);
    setTimeout(() => {
      setLaunchModal((m) => ({
        ...m,
        steps: [
          ...m.steps,
          'Android runtime bridge: Native libpreloader.so & MinecraftActivity execution is available on Android ARM64 devices.',
        ],
        done: true,
      }));
    }, 900);
  };

  const openContentCategory = (cat: string) => {
    setContentTabInitial(cat);
    navigate('content');
  };

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-5">
      {/* Top Launch Hero Bar */}
      <div className="launcher-card p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-14 h-14 rounded-2xl bg-black/5 dark:bg-white/5 border border-[var(--outline)] flex items-center justify-center shrink-0 overflow-hidden">
            <img
              src={selectedInstance?.customIconUrl || '/minecraft_icon.png'}
              alt="Instance"
              className="w-11 h-11 object-contain rounded-lg"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-bold tracking-tight truncate">
                {selectedInstance ? selectedInstance.displayName : 'No Version Found'}
              </h1>
              {selectedInstance?.leviLaminaVersion && (
                <button
                  type="button"
                  onClick={() => navigate('instances')}
                  className="px-2 py-0.5 rounded-md text-xs font-semibold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent-fg)',
                  }}
                >
                  LeviLamina {selectedInstance.leviLaminaVersion}
                </button>
              )}
            </div>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5 truncate">
              {selectedInstance
                ? `Bedrock ${selectedInstance.versionCode} · ${selectedInstance.abiList} · ${
                    selectedInstance.versionIsolation ? 'Version Isolated' : 'Shared Storage'
                  }`
                : 'Select or download an instance to launch'}
            </p>
          </div>
        </div>

        {/* Right Launch Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Instance Selector Dropdown */}
          <div className="relative" ref={selectorRef}>
            <button
              type="button"
              onClick={() => setSelectorOpen((o) => !o)}
              className="h-11 px-3.5 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] hover:bg-black/5 dark:hover:bg-white/10 flex items-center gap-2 text-sm font-medium cursor-pointer transition-colors"
            >
              <Layers className="w-4 h-4 text-[var(--text-secondary)]" />
              <span className="max-w-[160px] truncate">
                {selectedInstance ? selectedInstance.versionCode : 'Select Version'}
              </span>
              <ChevronDown className="w-4 h-4 text-[var(--text-secondary)]" />
            </button>

            {selectorOpen && (
              <div className="absolute right-0 mt-2 w-72 launcher-card shadow-xl p-2 z-40">
                <div className="relative mb-2">
                  <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
                  <input
                    type="text"
                    value={instanceQuery}
                    onChange={(e) => setInstanceQuery(e.target.value)}
                    placeholder="Filter instances..."
                    className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-[var(--outline)] bg-[var(--surface-muted)] focus:outline-none"
                  />
                </div>
                <div className="max-h-56 overflow-y-auto space-y-1 launcher-scroll">
                  {filteredInstances.map((v) => {
                    const isSelected = v.id === selectedInstance?.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => {
                          setState((prev) => ({ ...prev, selectedInstanceId: v.id }));
                          setSelectorOpen(false);
                        }}
                        className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-left text-sm cursor-pointer transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                        style={
                          isSelected
                            ? {
                                backgroundColor: 'var(--accent-soft)',
                                border: `1px solid ${accent}`,
                              }
                            : undefined
                        }
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={v.customIconUrl || '/minecraft_icon.png'}
                            alt=""
                            className="w-6 h-6 rounded object-contain shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="font-medium text-xs truncate">{v.displayName}</div>
                            <div className="text-[11px] text-[var(--text-secondary)]">{v.versionCode}</div>
                          </div>
                        </div>
                        {isSelected && <Check className="w-4 h-4 shrink-0" style={{ color: accent }} />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => navigate('instances')}
            title="Instance Settings"
            className="h-11 w-11 rounded-xl border border-[var(--outline)] bg-[var(--surface-muted)] hover:bg-black/5 dark:hover:bg-white/10 flex items-center justify-center cursor-pointer transition-colors"
          >
            <Settings className="w-4 h-4 text-[var(--text-secondary)]" />
          </button>

          {/* Split Launch Group */}
          <div
            className="h-11 rounded-xl flex items-center overflow-hidden shadow-md"
            style={{ backgroundColor: accent }}
          >
            <button
              type="button"
              onClick={triggerLaunch}
              className="h-full px-5 flex items-center gap-2 text-white font-semibold text-sm hover:bg-black/10 cursor-pointer transition-colors"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Launch</span>
            </button>
            <div className="w-px h-6 bg-white/30" />
            <button
              type="button"
              onClick={() => navigate('quick-launch')}
              title="Quick Launch Actions"
              className="h-full px-3 text-white hover:bg-black/10 cursor-pointer transition-colors flex items-center"
            >
              <Zap className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 3-Column Dashboard Cards matching MainActivity */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Mods Card */}
        <div
          onClick={() => navigate('mods')}
          className="launcher-card p-4 flex flex-col justify-between cursor-pointer hover:border-[var(--accent)] transition-colors"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: 'rgba(16, 185, 129, 0.14)', color: '#10B981' }}
                >
                  <Cpu className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold">Mods & Inbuilt</h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {enabledMods.length} native · {state.inbuiltMods.filter((m) => m.enabled).length} inbuilt
                  </p>
                </div>
              </div>
              <span className="text-xs font-medium" style={{ color: 'var(--accent-fg)' }}>
                Manage
              </span>
            </div>

            {enabledMods.length > 0 ? (
              <div className="space-y-1.5 max-h-36 overflow-y-auto launcher-scroll">
                {enabledMods.map((mod) => (
                  <div
                    key={mod.id}
                    className="px-2.5 py-1.5 rounded-lg bg-[var(--surface-muted)] border border-[var(--outline)] flex items-center justify-between text-xs"
                  >
                    <span className="font-medium truncate">{mod.displayName}</span>
                    <span className="text-[10px] text-[var(--text-secondary)] ml-2 shrink-0">
                      v{mod.version}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-6 text-center text-xs text-[var(--text-secondary)]">
                {activeMods.length === 0 ? 'No native mods installed for this instance' : 'No native mods enabled'}
              </div>
            )}
          </div>
        </div>

        {/* Content Management Card */}
        <div className="launcher-card p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: 'rgba(236, 72, 153, 0.14)', color: '#EC4899' }}
                >
                  <FolderOpen className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold">Content</h2>
                  <p className="text-xs text-[var(--text-secondary)]">Worlds, packs & options.txt</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => openContentCategory('overview')}
                className="text-xs font-medium cursor-pointer hover:underline"
                style={{ color: 'var(--accent-fg)' }}
              >
                View all
              </button>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => openContentCategory('worlds')}
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface-muted)] hover:bg-black/5 dark:hover:bg-white/10 flex items-center justify-between cursor-pointer transition-colors"
              >
                <span className="flex items-center gap-2.5 text-sm">
                  <span
                    className="w-7 h-7 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: 'rgba(59, 130, 246, 0.14)', color: '#3B82F6' }}
                  >
                    <Globe className="w-3.5 h-3.5" />
                  </span>
                  <span>Worlds</span>
                </span>
                <span className="text-xs font-semibold text-[var(--text-secondary)]">{worldsCount}</span>
              </button>

              <button
                type="button"
                onClick={() => openContentCategory('resource')}
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface-muted)] hover:bg-black/5 dark:hover:bg-white/10 flex items-center justify-between cursor-pointer transition-colors"
              >
                <span className="flex items-center gap-2.5 text-sm">
                  <span
                    className="w-7 h-7 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: 'rgba(139, 92, 246, 0.14)', color: '#8B5CF6' }}
                  >
                    <Palette className="w-3.5 h-3.5" />
                  </span>
                  <span>Resource Packs</span>
                </span>
                <span className="text-xs font-semibold text-[var(--text-secondary)]">{resourcePacksCount}</span>
              </button>

              <button
                type="button"
                onClick={() => openContentCategory('skin')}
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface-muted)] hover:bg-black/5 dark:hover:bg-white/10 flex items-center justify-between cursor-pointer transition-colors"
              >
                <span className="flex items-center gap-2.5 text-sm">
                  <span
                    className="w-7 h-7 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: 'rgba(245, 158, 11, 0.14)', color: '#F59E0B' }}
                  >
                    <Shirt className="w-3.5 h-3.5" />
                  </span>
                  <span>Skin Packs</span>
                </span>
                <span className="text-xs font-semibold text-[var(--text-secondary)]">{skinPacksCount}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Discover / Marketplace Card */}
        <div className="launcher-card p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: 'rgba(249, 115, 22, 0.14)', color: '#F97316' }}
              >
                <Package className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold">Discover & Packages</h2>
                <p className="text-xs text-[var(--text-secondary)]">Addons, maps & LeviMC mods</p>
              </div>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => navigate('curseforge')}
                className="w-full px-3 py-2.5 rounded-xl bg-[var(--surface-muted)] hover:bg-black/5 dark:hover:bg-white/10 flex items-center justify-between cursor-pointer transition-colors text-left"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: 'rgba(249, 115, 22, 0.14)', color: '#F97316' }}
                  >
                    <Flame className="w-4 h-4" />
                  </span>
                  <div>
                    <div className="text-sm font-medium">CurseForge</div>
                    <div className="text-[11px] text-[var(--text-secondary)]">
                      Bedrock addons, maps & textures
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[var(--text-secondary)]" />
              </button>

              <button
                type="button"
                onClick={() => navigate('packages')}
                className="w-full px-3 py-2.5 rounded-xl bg-[var(--surface-muted)] hover:bg-black/5 dark:hover:bg-white/10 flex items-center justify-between cursor-pointer transition-colors text-left"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: 'rgba(16, 185, 129, 0.14)', color: '#10B981' }}
                  >
                    <Package className="w-4 h-4" />
                  </span>
                  <div>
                    <div className="text-sm font-medium">LeviMC Packages</div>
                    <div className="text-[11px] text-[var(--text-secondary)]">
                      Native mod marketplace (lip)
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[var(--text-secondary)]" />
              </button>

              <button
                type="button"
                onClick={() => navigate('quick-launch')}
                className="w-full px-3 py-2.5 rounded-xl bg-[var(--surface-muted)] hover:bg-black/5 dark:hover:bg-white/10 flex items-center justify-between cursor-pointer transition-colors text-left"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: 'rgba(59, 130, 246, 0.14)', color: '#3B82F6' }}
                  >
                    <Zap className="w-4 h-4" />
                  </span>
                  <div>
                    <div className="text-sm font-medium">Quick Launch</div>
                    <div className="text-[11px] text-[var(--text-secondary)]">
                      Deep-link servers, worlds & commands
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[var(--text-secondary)]" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Rotating Launcher Tip */}
      <div className="launcher-card px-4 py-2.5 flex items-center justify-between gap-3 text-xs text-[var(--text-secondary)]">
        <span className="truncate">{LAUNCHER_TIPS[tipIndex]}</span>
        <button
          type="button"
          onClick={() => setTipIndex((i) => (i + 1) % LAUNCHER_TIPS.length)}
          className="shrink-0 font-medium hover:underline cursor-pointer"
          style={{ color: 'var(--accent-fg)' }}
        >
          Next tip
        </button>
      </div>

      {/* LaunchTrace Modal */}
      {launchModal.open && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="launcher-card w-full max-w-lg p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4" style={{ color: accent }} />
                <h3 className="font-semibold text-base">Launch Trace</h3>
              </div>
              <button
                type="button"
                onClick={() => setLaunchModal({ open: false, steps: [], done: false })}
                className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-xl bg-[var(--surface-muted)] border border-[var(--outline)] p-3 space-y-2 text-xs font-mono">
              {launchModal.steps.map((step, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <span style={{ color: accent }}>[ok]</span>
                  <span className="text-[var(--text-primary)]">{step}</span>
                </div>
              ))}
              {!launchModal.done && (
                <div className="text-[var(--text-secondary)] animate-pulse">Preparing runtime...</div>
              )}
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setLaunchModal({ open: false, steps: [], done: false })}
                className="px-4 py-2 rounded-xl text-sm font-medium text-white cursor-pointer"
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
