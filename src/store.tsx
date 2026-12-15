import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  FeatureSettings,
  GameVersion,
  InbuiltModConfig,
  ModItem,
  MsftAccount,
  NavTab,
  PackItem,
  PersonalizationSettings,
  ScreenshotItem,
  ServerItem,
  WorldItem,
} from './types';
import { DEFAULT_ACCENT, hexWithAlpha, isDarkActive, readableAccent } from './theme';

const STORAGE_KEY = 'haldrix_launcher_state_v1';

export const LAUNCHER_TIPS = [
  'Tip: Enable Version Isolation on custom instances to keep worlds, packs, and options.txt completely separate.',
  'Tip: Drag or reorder native mods in the Mods manager to control preloader initialization order.',
  'Tip: Use Quick Launch from the Launch menu to jump directly to a server, realm invite, or local world.',
  'Tip: LeviLamina (lip) packages can be browsed, installed by ID, or updated directly per instance.',
  'Tip: Customize separate accent colors for Light and Dark modes under Settings → Personalize.',
  'Tip: Back up instances regularly or export a shareable modpack archive from Instance Settings.',
];

export const DEFAULT_INBUILT_MODS: InbuiltModConfig[] = [
  { id: 'quick_drop', name: 'Quick Drop', description: 'One-tap item drop overlay button.', enabled: false, keybind: 'Q', overlaySize: 56, overlayOpacity: 100, showEverywhere: false, locked: false },
  { id: 'camera_perspective', name: 'Camera Perspective', description: 'Cycle first/third person camera view.', enabled: true, keybind: 'F5', overlaySize: 56, overlayOpacity: 100, showEverywhere: false, locked: false },
  { id: 'toggle_hud', name: 'Toggle HUD', description: 'Hide or restore in-game HUD elements.', enabled: false, keybind: 'F1', overlaySize: 56, overlayOpacity: 100, showEverywhere: false, locked: false },
  { id: 'auto_sprint', name: 'Auto Sprint', description: 'Automatically hold sprint when moving forward.', enabled: true, keybind: 'Ctrl', overlaySize: 56, overlayOpacity: 100, showEverywhere: false, locked: false },
  { id: 'chick_pet', name: 'Chick Pet', description: 'Animated desktop chick companion overlay.', enabled: false, keybind: 'None', overlaySize: 56, overlayOpacity: 100, showEverywhere: true, locked: false },
  { id: 'zoom', name: 'Zoom', description: 'Smooth optical FOV zoom with configurable duration.', enabled: true, keybind: 'C', overlaySize: 56, overlayOpacity: 100, showEverywhere: false, locked: false, extra: { zoomLevel: 10, transitionMs: 150 } },
  { id: 'fps_display', name: 'FPS Display', description: 'Real-time frame rate HUD counter.', enabled: true, keybind: 'None', overlaySize: 52, overlayOpacity: 90, showEverywhere: false, locked: true },
  { id: 'fps_unlocker', name: 'FPS Unlocker', description: 'Override frame rate cap up to 1000 FPS.', enabled: false, keybind: 'None', overlaySize: 56, overlayOpacity: 100, showEverywhere: false, locked: false, extra: { targetFps: 120 } },
  { id: 'cps_display', name: 'CPS Display', description: 'Clicks-per-second counter overlay.', enabled: false, keybind: 'None', overlaySize: 52, overlayOpacity: 90, showEverywhere: false, locked: true },
  { id: 'snaplook', name: 'Snaplook', description: 'Quick rear/front look while key is held.', enabled: false, keybind: 'X', overlaySize: 56, overlayOpacity: 100, showEverywhere: false, locked: false },
  { id: 'virtual_cursor', name: 'Virtual Cursor', description: 'On-screen pointer for touch inventory navigation.', enabled: false, keybind: 'None', overlaySize: 56, overlayOpacity: 100, showEverywhere: false, locked: false, extra: { sensitivity: 120 } },
  { id: 'gyro', name: 'Gyro Aim', description: 'Motion sensor camera aiming with deadzone tuning.', enabled: false, keybind: 'None', overlaySize: 56, overlayOpacity: 100, showEverywhere: false, locked: false, extra: { sensitivity: 100, deadzone: 5 } },
  { id: 'pojav_controls', name: 'Pojav Controls', description: 'Customizable touch control overlay layout.', enabled: false, keybind: 'None', overlaySize: 56, overlayOpacity: 100, showEverywhere: false, locked: false },
  { id: 'more_buttons', name: 'More Buttons', description: 'Add custom SVG/keybind touch overlay buttons.', enabled: false, keybind: 'None', overlaySize: 56, overlayOpacity: 100, showEverywhere: false, locked: false },
  { id: 'hotbar_slot', name: 'Hotbar Slot Keys', description: 'Dedicated touch buttons for hotbar slots 1–9.', enabled: false, keybind: '1-9', overlaySize: 48, overlayOpacity: 95, showEverywhere: false, locked: false },
  { id: 'mod_menu', name: 'Mod Menu', description: 'In-game floating menu to toggle mods during play.', enabled: true, keybind: 'M', overlaySize: 56, overlayOpacity: 100, showEverywhere: false, locked: false, extra: { compact: false, menuOpacity: 90 } },
];

interface LauncherState {
  instances: GameVersion[];
  selectedInstanceId: string;
  modsByInstance: Record<string, ModItem[]>;
  inbuiltMods: InbuiltModConfig[];
  accounts: MsftAccount[];
  worlds: WorldItem[];
  packs: PackItem[];
  servers: ServerItem[];
  screenshots: ScreenshotItem[];
  optionsTxt: Record<string, string>;
  readNewsIds: string[];
  downloadedVersionCodes: number[];
  personalization: PersonalizationSettings;
  features: FeatureSettings;
}

const DEFAULT_STATE: LauncherState = {
  instances: [
    {
      id: 'installed-mcbe',
      directoryName: 'com.mojang.minecraftpe',
      displayName: 'Minecraft (Google Play)',
      versionCode: '1.26.70.3',
      isInstalled: true,
      packageName: 'com.mojang.minecraftpe',
      abiList: 'arm64-v8a',
      versionIsolation: false,
      launchVertically: false,
      modMenuEnabled: true,
      leviLaminaVersion: null,
      shortcutName: 'Minecraft',
    },
    {
      id: 'custom-1-21-132',
      directoryName: 'mcbe-1.21.132.1',
      displayName: 'LeviLamina Survival',
      versionCode: '1.21.132.1',
      isInstalled: false,
      packageName: 'com.mojang.minecraftpe',
      abiList: 'arm64-v8a',
      versionIsolation: true,
      launchVertically: false,
      modMenuEnabled: true,
      leviLaminaVersion: '1.9.0',
      shortcutName: 'LeviLamina 1.21',
    },
    {
      id: 'custom-1-26-70',
      directoryName: 'mcbe-1.26.70.24-beta',
      displayName: 'Preview Lab',
      versionCode: '1.26.70.24',
      isInstalled: false,
      packageName: 'com.mojang.minecraftpe',
      abiList: 'arm64-v8a',
      versionIsolation: true,
      launchVertically: false,
      modMenuEnabled: true,
      leviLaminaVersion: '2.1.0-rc.1',
      shortcutName: 'Preview Lab',
    },
  ],
  selectedInstanceId: 'custom-1-21-132',
  modsByInstance: {
    'installed-mcbe': [],
    'custom-1-21-132': [
      {
        id: 'haldrix-hud-plus',
        fileName: 'libhaldrix_hud.so',
        displayName: 'Haldrix HUD+',
        author: 'vexaryxy',
        version: '1.4.2',
        description: 'Enhanced coordinates, armor durability, and biome HUD indicators for Bedrock.',
        minecraftVersions: ['1.21.132.1', '1.21.130.3'],
        enabled: true,
        order: 0,
        source: 'levimc',
        config: { showCoordinates: true, showArmorDurability: true, hudScale: 1.0, position: 'top-left' },
      },
      {
        id: 'chunk-border-vis',
        fileName: 'libchunk_borders.so',
        displayName: 'Chunk Border Visualizer',
        author: 'LeviMC',
        version: '0.9.5',
        description: 'Renders chunk boundaries and simulation distance grids on toggle.',
        minecraftVersions: ['1.21.132.1'],
        enabled: true,
        order: 1,
        source: 'normal',
        config: { lineOpacity: 0.75, renderDistanceChunks: 4, colorHex: '#10B981' },
      },
      {
        id: 'better-fog-control',
        fileName: 'libfog_control.so',
        displayName: 'Clear Fog Control',
        author: 'Community',
        version: '1.1.0',
        description: 'Adjust underwater and Nether distance fog.',
        minecraftVersions: ['1.21.132.1'],
        enabled: false,
        order: 2,
        source: 'normal',
        config: { disableWaterFog: true, netherFogFactor: 0.35 },
      },
    ],
    'custom-1-26-70': [
      {
        id: 'haldrix-hud-plus',
        fileName: 'libhaldrix_hud.so',
        displayName: 'Haldrix HUD+',
        author: 'vexaryxy',
        version: '1.5.0-beta',
        description: 'Preview build for 1.26.70.',
        minecraftVersions: ['1.26.70.24'],
        enabled: true,
        order: 0,
        source: 'levimc',
        config: { showCoordinates: true, hudScale: 1.0 },
      },
    ],
  },
  inbuiltMods: DEFAULT_INBUILT_MODS,
  accounts: [],
  worlds: [
    { id: 'w1', name: 'Emerald Survival', gameMode: 'Survival', difficulty: 'Hard', seed: '748291044', sizeMb: 42.6, lastPlayed: Date.now() - 86400000 },
    { id: 'w2', name: 'Redstone Test Lab', gameMode: 'Creative', difficulty: 'Peaceful', seed: '100200300', sizeMb: 11.2, lastPlayed: Date.now() - 3600000 * 5, isFlat: true },
  ],
  packs: [
    { id: 'p1', name: 'Faithful Bedrock 32x', description: 'Crisp 32x32 vanilla-faithful textures.', version: '1.21.0', type: 'resource', enabled: true },
    { id: 'p2', name: 'Dark UI Overhaul', description: 'Minimalist dark inventory & HUD panels.', version: '2.4.1', type: 'resource', enabled: true },
    { id: 'p3', name: 'One-Player Sleep', description: 'Advances night when one player sleeps.', version: '1.0.3', type: 'behavior', enabled: true },
    { id: 'p4', name: 'Haldrix Creator Skins', description: 'Custom skin pack for Haldrix Launcher.', version: '1.0.0', type: 'skin', enabled: false },
  ],
  servers: [
    { id: 's1', name: 'The Hive', address: 'geo.hivebedrock.network', port: 19132 },
    { id: 's2', name: 'CubeCraft Games', address: 'mco.cubecraft.net', port: 19132 },
    { id: 's3', name: 'Local LeviLamina Dev', address: '127.0.0.1', port: 19132 },
  ],
  screenshots: [
    { id: 'sc1', name: '2026-01-12_emerald_base.png', capturedAt: Date.now() - 86400000 * 3, resolution: '2400x1080' },
    { id: 'sc2', name: '2026-01-14_nether_hub.png', capturedAt: Date.now() - 86400000, resolution: '2400x1080' },
  ],
  optionsTxt: {
    mp_username: 'Player',
    gfx_renderdistance_new: '16',
    gfx_viewbobbing: '1',
    gfx_fancygraphics: '1',
    gfx_vsync: '1',
    gfx_max_framerate: '120',
    audio_sound: '0.8000',
    audio_music: '0.4500',
    ctrl_sensitivity: '0.5000',
    game_difficulty: '2',
    dev_show_chunk_map: '0',
  },
  readNewsIds: [],
  downloadedVersionCodes: [972113201, 972607024],
  personalization: {
    themeMode: 'dark',
    scheduleStart: '20:00',
    scheduleEnd: '07:00',
    lightAccent: DEFAULT_ACCENT,
    darkAccent: DEFAULT_ACCENT,
    lightBaseMode: 'none',
    darkBaseMode: 'none',
    lightBaseColor: '#F4F4F5',
    darkBaseColor: '#18181B',
    lightBaseOpacity: 85,
    darkBaseOpacity: 85,
    wallpaperUrl: '',
    wallpaperFit: 'smart',
    wallpaperBlur: 8,
    wallpaperBrightness: 80,
    wallpaperOpacity: 75,
    snowfallEnabled: true,
  },
  features: {
    language: 'en',
    logcatOverlay: false,
    foregroundService: true,
    lowerTouchLatency: true,
    crashUpload: true,
    discordRichPresence: false,
    managedMcLogin: true,
    eulaAccepted: true,
    storageType: 'ISOLATED',
  },
};

function loadInitialState(): LauncherState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<LauncherState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      personalization: { ...DEFAULT_STATE.personalization, ...(parsed.personalization || {}) },
      features: { ...DEFAULT_STATE.features, ...(parsed.features || {}) },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

interface LauncherContextValue {
  state: LauncherState;
  setState: React.Dispatch<React.SetStateAction<LauncherState>>;
  activeTab: NavTab;
  navigate: (tab: NavTab) => void;
  goBack: () => void;
  canGoBack: boolean;
  dark: boolean;
  accent: string;
  selectedInstance: GameVersion | undefined;
  activeMods: ModItem[];
  activeAccount: MsftAccount | undefined;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  contentTabInitial: string | null;
  setContentTabInitial: (v: string | null) => void;
}

const LauncherContext = createContext<LauncherContextValue | null>(null);

export const LauncherProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<LauncherState>(loadInitialState);
  const [history, setHistory] = useState<NavTab[]>(['launch']);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [contentTabInitial, setContentTabInitial] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const dark = useMemo(
    () =>
      isDarkActive(
        state.personalization.themeMode,
        state.personalization.scheduleStart,
        state.personalization.scheduleEnd
      ),
    [state.personalization.themeMode, state.personalization.scheduleStart, state.personalization.scheduleEnd]
  );

  const accent = dark ? state.personalization.darkAccent : state.personalization.lightAccent;

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', dark);
    root.style.setProperty('--accent', accent);
    root.style.setProperty('--accent-soft', hexWithAlpha(accent, dark ? 0.16 : 0.12));
    root.style.setProperty('--accent-heading', readableAccent(accent, dark, 3.1));
    root.style.setProperty('--accent-fg', readableAccent(accent, dark, 4.6));
  }, [dark, accent]);

  const activeTab = history[history.length - 1] || 'launch';

  const navigate = (tab: NavTab) => {
    setHistory((prev) => {
      if (prev[prev.length - 1] === tab) return prev;
      return [...prev, tab];
    });
  };

  const goBack = () => {
    setHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const selectedInstance =
    state.instances.find((v) => v.id === state.selectedInstanceId) || state.instances[0];
  const activeMods = selectedInstance ? state.modsByInstance[selectedInstance.id] || [] : [];
  const activeAccount = state.accounts.find((a) => a.active);

  return (
    <LauncherContext.Provider
      value={{
        state,
        setState,
        activeTab,
        navigate,
        goBack,
        canGoBack: history.length > 1,
        dark,
        accent,
        selectedInstance,
        activeMods,
        activeAccount,
        toastMessage,
        showToast,
        contentTabInitial,
        setContentTabInitial,
      }}
    >
      {children}
    </LauncherContext.Provider>
  );
};

export function useLauncher() {
  const ctx = useContext(LauncherContext);
  if (!ctx) throw new Error('useLauncher must be used within LauncherProvider');
  return ctx;
}
