# Haldrix Launcher

Web companion and management console ported from **Haldrix-Launcher** / **LeviLauncher-Android** for Minecraft Bedrock Edition.

## Features

- **Launch Dashboard**: Switch active instances, review enabled native and inbuilt mods, inspect content counts, and run launch preflight checks or Quick Launch `minecraft://` deep-links.
- **Game Download Catalog**: Browse Minecraft Bedrock `arm64-v8a` release and beta versions via live `mcpelauncher-versiondb` with bundled fallback, stage packages by version code, or import `.apk`/`.apks` metadata.
- **Instances & Instance Settings**: Create isolated custom instances, import/export JSON backups and modpack manifests, and configure General, Launch Options, LeviLamina Loader, and Management settings.
- **Mods & Inbuilt Overlays**: Manage native `.so` and LeviMC mods (load-order reordering, enable/disable, JSON config editor) and configure all 16 inbuilt overlay modules.
- **Content Management**: Manage Worlds, Resource Packs, Behavior Packs, Skin Packs, Servers, Screenshots, and `options.txt` key-value configuration across `INTERNAL`, `EXTERNAL`, and `ISOLATED` storage scopes.
- **CurseForge & LeviMC Packages**: Search CurseForge Bedrock addons/maps/textures (via server-side proxy) and browse/install LeviMC (`lip`) packages.
- **Personalization & Settings**: Searchable settings, Light/Dark/Schedule/Sunrise-Sunset/System theme modes, separate Light & Dark accent pickers, custom wallpapers with blur/brightness/opacity controls, launcher news feed, and Xbox/Microsoft account profiles.

## Environment Setup

Copy `.env.example` to `.env` if you want live CurseForge search:

```env
CURSEFORGE_API_KEY=your_curseforge_api_key
```

## Development & Production

```bash
npm install
npm run dev      # Starts Express + Vite on http://0.0.0.0:3000
npm run build    # Builds frontend assets into dist/
npm run start    # Serves production bundle via server.ts on port 3000
```

## License

Licensed under the [GPL-3.0 License](LICENSE).
