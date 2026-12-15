import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const HOST = '0.0.0.0';

const VERSION_DB_URL =
  'https://raw.githubusercontent.com/minecraft-linux/mcpelauncher-versiondb/master/versions.arm64-v8a.json.min';
const NEWS_URL =
  'https://raw.githubusercontent.com/LiteLDev/LeviLauncher-Android/main/resources/launcher/news.json';
const LEVIMC_INDEX_URL = 'https://levimc.org/api/v5/mods/index.json';
const CURSEFORGE_BASE = 'https://api.curseforge.com';
const GAME_ID_MINECRAFT = 78022;

interface ParsedRelease {
  versionCode: number;
  versionName: string;
  channel: 'release' | 'beta';
}

function compareVersionNames(a: string, b: string): number {
  const pa = a.split(/[^0-9]+/).filter(Boolean).map(Number);
  const pb = b.split(/[^0-9]+/).filter(Boolean).map(Number);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const x = pa[i] ?? 0;
    const y = pb[i] ?? 0;
    if (x !== y) return x - y;
  }
  return a.localeCompare(b);
}

function parseVersionCatalog(raw: unknown): ParsedRelease[] {
  if (!Array.isArray(raw)) return [];
  const map = new Map<number, ParsedRelease>();
  for (const row of raw) {
    if (!Array.isArray(row) || row.length < 3) continue;
    const code = Number(row[0]);
    const name = typeof row[1] === 'string' ? row[1].trim() : '';
    const beta = Number(row[2]);
    if (!Number.isFinite(code) || code <= 0) continue;
    if (!/^[0-9]+(?:\.[0-9]+){2,3}$/.test(name)) continue;
    if (compareVersionNames(name, '1.21.80') < 0) continue;
    map.set(code, {
      versionCode: code,
      versionName: name,
      channel: beta === 1 ? 'beta' : 'release',
    });
  }
  return Array.from(map.values()).sort((a, b) => {
    const cmp = compareVersionNames(b.versionName, a.versionName);
    return cmp !== 0 ? cmp : b.versionCode - a.versionCode;
  });
}

async function fetchJsonWithTimeout(url: string, headers: Record<string, string> = {}, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Haldrix-Launcher/1.0',
        Accept: 'application/json',
        ...headers,
      },
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, runtime: 'nodejs22' });
  });

  app.get('/api/versions', async (_req, res) => {
    try {
      const data = await fetchJsonWithTimeout(VERSION_DB_URL);
      const releases = parseVersionCatalog(data);
      if (releases.length > 0) {
        return res.json({ source: 'live', releases });
      }
    } catch {
      // Fallback to bundled catalog copied from app/src/main/assets/play/versions.arm64-v8a.json.min
    }

    try {
      const bundledPath = path.join(__dirname, 'src', 'data', 'versions.arm64-v8a.json.min');
      const text = await fs.readFile(bundledPath, 'utf-8');
      const releases = parseVersionCatalog(JSON.parse(text));
      return res.json({ source: 'bundled', releases });
    } catch (err) {
      return res.status(500).json({ error: 'Unable to load version catalog', releases: [] });
    }
  });

  app.get('/api/news', async (_req, res) => {
    try {
      const data = await fetchJsonWithTimeout(NEWS_URL);
      if (data && Array.isArray(data.items)) {
        const items = [...data.items].sort((a, b) =>
          String(b.publishedAt || '').localeCompare(String(a.publishedAt || ''))
        );
        return res.json({ source: 'live', schemaVersion: data.schemaVersion || 1, items });
      }
    } catch {
      // Fallback feed if offline
    }
    return res.json({
      source: 'fallback',
      schemaVersion: 1,
      items: [
        {
          id: 'haldrix-web-companion-1',
          title: 'Haldrix Launcher Web Companion Ready',
          summary:
            'Manage Minecraft Bedrock instances, inbuilt mods, worlds, resource packs, options.txt settings, and browse the version catalog from your browser.',
          publishedAt: '2026-01-15T12:00:00Z',
          category: 'Release',
          url: 'https://github.com/LiteLDev/LeviLauncher-Android',
          important: true,
        },
      ],
    });
  });

  app.get('/api/packages', async (_req, res) => {
    try {
      const data = await fetchJsonWithTimeout(LEVIMC_INDEX_URL);
      return res.json({ source: 'live', data });
    } catch {
      return res.json({
        source: 'fallback',
        data: {
          packages: [],
          message: 'Live LeviMC package index unreachable; local package import and ID lookup remain available.',
        },
      });
    }
  });

  app.get('/api/curseforge/versions', async (_req, res) => {
    const apiKey = process.env.CURSEFORGE_API_KEY?.trim();
    if (!apiKey) {
      return res.json({ configured: false, versions: [] });
    }
    try {
      const json = (await fetchJsonWithTimeout(
        `${CURSEFORGE_BASE}/v2/games/${GAME_ID_MINECRAFT}/versions`,
        { 'x-api-key': apiKey }
      )) as { data?: Array<{ versions?: Array<string | { name?: string }> }> };
      const names = new Set<string>();
      for (const group of json.data || []) {
        for (const v of group.versions || []) {
          const name = typeof v === 'string' ? v.trim() : String(v?.name || '').trim();
          if (name && /^\d/.test(name)) names.add(name);
        }
      }
      const versions = Array.from(names).sort((a, b) => compareVersionNames(b, a));
      return res.json({ configured: true, versions });
    } catch (err) {
      return res.status(502).json({ configured: true, versions: [], error: (err as Error).message });
    }
  });

  app.get('/api/curseforge/search', async (req, res) => {
    const apiKey = process.env.CURSEFORGE_API_KEY?.trim();
    if (!apiKey) {
      return res.json({
        configured: false,
        data: [],
        pagination: { index: 0, pageSize: 20, resultCount: 0, totalCount: 0 },
      });
    }
    try {
      const params = new URLSearchParams({
        gameId: String(GAME_ID_MINECRAFT),
        sortField: String(req.query.sortField || '2'),
        sortOrder: String(req.query.sortOrder || 'desc'),
        index: String(req.query.index || '0'),
        pageSize: String(req.query.pageSize || '20'),
      });
      if (req.query.query) params.set('searchFilter', String(req.query.query));
      if (req.query.classId && Number(req.query.classId) > 0) params.set('classId', String(req.query.classId));
      if (req.query.version && req.query.version !== 'All') params.set('gameVersion', String(req.query.version));

      const json = await fetchJsonWithTimeout(
        `${CURSEFORGE_BASE}/v1/mods/search?${params.toString()}`,
        { 'x-api-key': apiKey }
      );
      return res.json({ configured: true, ...(json as object) });
    } catch (err) {
      return res.status(502).json({ configured: true, error: (err as Error).message, data: [] });
    }
  });

  app.get('/api/curseforge/mods/:id/description', async (req, res) => {
    const apiKey = process.env.CURSEFORGE_API_KEY?.trim();
    if (!apiKey) return res.status(401).json({ error: 'CURSEFORGE_API_KEY not configured' });
    const modId = Number(req.params.id);
    if (!Number.isInteger(modId) || modId <= 0) return res.status(400).json({ error: 'Invalid mod id' });
    try {
      const json = (await fetchJsonWithTimeout(
        `${CURSEFORGE_BASE}/v1/mods/${modId}/description`,
        { 'x-api-key': apiKey }
      )) as { data?: string };
      return res.json({ data: json.data || '' });
    } catch (err) {
      return res.status(502).json({ error: (err as Error).message });
    }
  });

  app.get('/api/curseforge/mods/:id/files', async (req, res) => {
    const apiKey = process.env.CURSEFORGE_API_KEY?.trim();
    if (!apiKey) return res.status(401).json({ error: 'CURSEFORGE_API_KEY not configured' });
    const modId = Number(req.params.id);
    if (!Number.isInteger(modId) || modId <= 0) return res.status(400).json({ error: 'Invalid mod id' });
    try {
      const json = await fetchJsonWithTimeout(
        `${CURSEFORGE_BASE}/v1/mods/${modId}/files?index=0&pageSize=20`,
        { 'x-api-key': apiKey }
      );
      return res.json(json);
    } catch (err) {
      return res.status(502).json({ error: (err as Error).message });
    }
  });

  const distDir = path.join(__dirname, 'dist');
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`Haldrix Launcher server listening on http://${HOST}:${PORT}`);
  });
}

startServer();
