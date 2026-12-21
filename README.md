# SigilLoom Lite — Free 2D Magic Circle, Arcane Sigil & Aura Ring Generator

**SigilLoom Lite** is a free, fully offline browser tool that procedurally generates **2D magic circles, arcane sigils, summoning seals, ground decals and buff aura rings** built from **6 separately rotatable layers** (Energy Halo, Outer Runic Ring, Polygon & Starburst Lattice, Arcane Glyph Band, Radial Spokes & Elemental Nodes, Center Emblem / Core Seal).

▶ **Try it online:** https://junwen0521.github.io/sigilloom-lite/

No install, no account, no uploads, zero external requests. It also runs offline by opening `index.html` directly (`file://`).

## Free in SigilLoom Lite
- Interactive procedural 2D magic circle & arcane sigil generator (real deterministic SigilLoom engine, 6 rotatable layers)
- 6 free spell / faction styles: Arcane Star, Solar Sanctum, Frost Crystal, Flame Vortex, Alchemy Circle, Gravity Well (all 16 shown, locked ones open the upgrade dialog)
- 6 starter presets: Arcane Star Sigil, Solar Sanctum, Frost Crystal, Flame Vortex, Alchemy Circle, Gravity Well
- 4 free VFX palettes: Arcane Violet, Solar Gold, Frost Cyan, Hellfire Crimson
- Deterministic seed & randomize, symmetry folds (3–12), ring thickness, glyph density and glow intensity
- **Free live animated preview** with real-time per-layer rotation, breathing pulse, play/pause and 4 backdrops (Dark, Black, Checkerboard, Light)
- **Free 256×256 single composite PNG export**

## SigilLoom Full Version ($5.99 Gumroad / $8.99 Unity Asset Store)
- All **16 spell / faction styles** and **24 built-in presets**
- All **12 VFX palettes** and custom primary / secondary / glow colors
- **512×512 & 1024×1024** resolutions
- **6-layer PNG stack** (`layer_0_halo` … `layer_5_core`) + layer config JSON
- **Grayscale alpha mask PNG** for tinting, dissolve shaders and decal blending
- **8-frame (8×1) & 16-frame (4×4) rotating flipbook sheets** — near-seamless loops (each layer advances one symmetry period, 360/folds; seeded runes and glyphs differ per sector). For perfectly seamless animation use the real-time `SigilLoomAuraRig` layer rotation.
- **`.sigilloom.json`** deterministic preset export (shared 1:1 with Unity)
- **Unity 2022.3 LTS+ / Unity 6 Editor plugin** (`Tools > SigilLoom`) with the pixel-identical C# engine, automatic flipbook slicing and the **1-Click Build Rotating Aura Prefab** (`SigilLoomAuraRig` + 6 `SigilLoomRotatingLayer` SpriteRenderers, breathing pulse, 2D or 3D ground decal)

Get the Full Version: https://wuyoung.gumroad.com/

## Files
- `index.html` — page, SEO meta, OpenGraph and JSON-LD `SoftwareApplication` schema
- `engine.js` — the SigilLoom deterministic integer magic-circle engine (same engine as the full app)
- `lite.js` — Lite UI, free/locked feature gating, live rotating preview and 256×256 PNG export
- `lite.css` — styles
- `og-cover.png` — 1200×630 social preview image (committed as `_deploy_b64/og-cover.png.b64`, decoded by `.github/workflows/deploy-assets.yml`)
- `robots.txt`, `sitemap.xml`

## Useful for
free magic circle generator · arcane sigil · summoning circle · spell circle · ground decal · buff aura ring · rotating aura · VFX sprite · flipbook sprite sheet · Unity 2D · Unity VFX · procedural generation · indie game assets

## More free indie dev tools
- [BoroughLoom Lite](https://junwen0521.github.io/boroughloom-lite/)
- [SylvaLoom Lite](https://junwen0521.github.io/sylvaloom-lite/)
- [HullLoom Lite](https://junwen0521.github.io/hullloom-lite/)
- [ActorLoom Lite](https://junwen0521.github.io/actorloom-lite/)
- [RelicLoom Lite](https://junwen0521.github.io/relicloom-lite/)
- [Wuyoung Gumroad Store](https://wuyoung.gumroad.com/)

## License
See [LICENSE](LICENSE). Magic circles and sigils you generate belong 100% to you.

Copyright (c) 2026 Zhang Jun Wen
