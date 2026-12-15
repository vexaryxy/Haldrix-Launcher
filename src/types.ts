export type NavTab =
  | 'launch'
  | 'download'
  | 'instances'
  | 'about'
  | 'settings'
  | 'mods'
  | 'content'
  | 'curseforge'
  | 'packages'
  | 'accounts'
  | 'news'
  | 'quick-launch';

export interface GameVersion {
  id: string;
  directoryName: string;
  displayName: string;
  versionCode: string;
  isInstalled: boolean;
  packageName: string;
  abiList: string;
  versionIsolation: boolean;
  launchVertically: boolean;
  modMenuEnabled: boolean;
  leviLaminaVersion: string | null;
  shortcutName: string;
  customIconUrl?: string;
}

export interface ModItem {
  id: string;
  fileName: string;
  displayName: string;
  author: string;
  version: string;
  description: string;
  minecraftVersions: string[];
  enabled: boolean;
  order: number;
  source: 'normal' | 'levimc';
  config: Record<string, string | number | boolean>;
}

export interface InbuiltModConfig {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  keybind: string;
  overlaySize: number;
  overlayOpacity: number;
  showEverywhere: boolean;
  locked: boolean;
  extra?: Record<string, number | boolean | string>;
}

export interface MsftAccount {
  id: string;
  gamertag: string;
  xuid: string;
  avatarUrl?: string;
  active: boolean;
  lastUpdated: number;
}

export interface WorldItem {
  id: string;
  name: string;
  gameMode: 'Survival' | 'Creative' | 'Adventure';
  difficulty: 'Peaceful' | 'Easy' | 'Normal' | 'Hard';
  seed: string;
  sizeMb: number;
  lastPlayed: number;
  isFlat?: boolean;
}

export interface PackItem {
  id: string;
  name: string;
  description: string;
  version: string;
  type: 'resource' | 'behavior' | 'skin';
  enabled: boolean;
}

export interface ServerItem {
  id: string;
  name: string;
  address: string;
  port: number;
}

export interface ScreenshotItem {
  id: string;
  name: string;
  capturedAt: number;
  resolution: string;
}

export interface GameRelease {
  versionCode: number;
  versionName: string;
  channel: 'release' | 'beta';
}

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  publishedAt: string;
  category: string;
  url: string;
  important: boolean;
}

export interface CurseForgeContent {
  id: number;
  name: string;
  summary: string;
  downloadCount: number;
  dateModified: string;
  links?: { websiteUrl?: string };
  authors?: Array<{ name: string }>;
  categories?: Array<{ id: number; name: string }>;
  logo?: { thumbnailUrl?: string; url?: string };
  latestFiles?: Array<{
    id: number;
    displayName: string;
    fileName: string;
    fileDate: string;
    fileLength: number;
    downloadUrl?: string;
    gameVersions?: string[];
  }>;
}

export type ThemeMode = 'light' | 'dark' | 'schedule' | 'sun' | 'system';
export type BaseMode = 'none' | 'theme' | 'color';
export type WallpaperFit = 'smart' | 'center' | 'fit' | 'stretch' | 'tile' | 'top_left' | 'top_right';
export type StorageType = 'INTERNAL' | 'EXTERNAL' | 'ISOLATED';

export interface PersonalizationSettings {
  themeMode: ThemeMode;
  scheduleStart: string;
  scheduleEnd: string;
  lightAccent: string;
  darkAccent: string;
  lightBaseMode: BaseMode;
  darkBaseMode: BaseMode;
  lightBaseColor: string;
  darkBaseColor: string;
  lightBaseOpacity: number;
  darkBaseOpacity: number;
  wallpaperUrl: string;
  wallpaperFit: WallpaperFit;
  wallpaperBlur: number;
  wallpaperBrightness: number;
  wallpaperOpacity: number;
  snowfallEnabled: boolean;
}

export interface FeatureSettings {
  language: string;
  logcatOverlay: boolean;
  foregroundService: boolean;
  lowerTouchLatency: boolean;
  crashUpload: boolean;
  discordRichPresence: boolean;
  managedMcLogin: boolean;
  eulaAccepted: boolean;
  storageType: StorageType;
}
