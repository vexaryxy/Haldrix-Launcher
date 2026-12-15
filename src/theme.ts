// Theme colors shared with LeviLauncher (ThemePalette.java / frontend/src/constants/themes.ts)
export const DEFAULT_ACCENT = '#10B981';

export const PRESET_COLORS = [
  '#10B981', // emerald
  '#3B82F6', // blue
  '#8B5CF6', // violet
  '#F59E0B', // amber
  '#FF6B8B', // pink
  '#06B6D4', // cyan
  '#FFB900', // Windows yellow
  '#FF8C00', // Windows orange
  '#D13438', // Windows red
  '#0078D7', // Windows blue
  '#10893E', // Windows green
  '#6B69D6', // Windows purple
  '#0099BC', // Windows teal
  '#E74856', // Windows pink red
];

export const MORE_COLORS = [
  '#F7630C', '#CA5010', '#DA3B01', '#EF6950', '#FF4343', '#E81123',
  '#EA005E', '#C30052', '#E3008C', '#BF0077', '#C239B3', '#9A0089',
  '#0063B1', '#8E8CD8', '#8764B8', '#744DA9', '#B146C2', '#881798',
  '#2D7D9A', '#00B7C3', '#038387', '#00B294', '#018574', '#00CC6A',
  '#7A7574', '#5D5A58', '#68768A', '#515C6B', '#567C73', '#486860',
  '#498205', '#107C10', '#767676', '#4C4A48', '#69797E',
];

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [16, 185, 129];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return '#' + [clamp(r), clamp(g), clamp(b)].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase();
}

export function mixColor(hex: string, target: string, amount: number): string {
  const a = Math.max(0, Math.min(1, amount));
  const [r1, g1, b1] = hexToRgb(hex);
  const [r2, g2, b2] = hexToRgb(target);
  return rgbToHex(r1 + (r2 - r1) * a, g1 + (g2 - g1) * a, b1 + (b2 - b1) * a);
}

function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

export function readableAccent(accent: string, dark: boolean, ratio: number): string {
  const surface = dark ? '#27272A' : '#F4F4F5';
  const target = dark ? '#FFFFFF' : '#000000';
  let c = accent;
  for (let i = 0; i <= 20 && contrast(c, surface) < ratio; i++) {
    c = mixColor(accent, target, i * 0.05);
  }
  return c;
}

export function hexWithAlpha(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha))})`;
}

export function isDarkActive(mode: string, scheduleStart: string, scheduleEnd: string): boolean {
  if (mode === 'dark') return true;
  if (mode === 'light') return false;
  if (mode === 'system') {
    return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  }
  if (mode === 'sun') {
    const hour = new Date().getHours();
    return hour >= 18 || hour < 6;
  }
  // schedule
  const parseMin = (hhmm: string, fallback: number) => {
    const [h, m] = hhmm.split(':').map(Number);
    return Number.isFinite(h) && Number.isFinite(m) ? h * 60 + m : fallback;
  };
  const now = new Date();
  const cur = now.getHours() * 60 + now.getMinutes();
  const start = parseMin(scheduleStart, 20 * 60);
  const end = parseMin(scheduleEnd, 7 * 60);
  if (start === end) return false;
  return start < end ? cur >= start && cur < end : cur >= start || cur < end;
}
