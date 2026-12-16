# Art Direction Brief — 《奥德赛：无名之舟》v4.0 (M1 Vertical Slice)

> **Scope**: M1 Vertical Slice — 20 production impasto expressionist oil-painting assets (3 main scenes, 8 surreal inner-skill portraits, 5 protagonist/NPC half-length portraits, 4 true-alpha item icons).
> **Upstream SSOT**: `docs/design/odyssey-gdd-v4.md` (§2.1, §3.1, §4.2, §5.1) & `docs/architecture/tech-architecture-v4.md` (§6).

## Game Frame

- **Player fantasy**: Play a war-scarred Odysseus returning from Troy in a painterly, psychological narrative CRPG where 8 fractured inner voices argue over every choice inside richly composed Bronze Age Greek tableaux.
- **Core verbs**: Scan the painted scene (`Tab`) to highlight interactive hotspots, click to pan/zoom camera into characters and relics, converse with inner voices and crew, roll 2d6 white/red skill checks, equip relics, and internalize thoughts.
- **Engine and renderer**: Web (Vite 6 + React 18 + DOM `<img>` + `1920x1080` SVG polygon hotspot overlay + lightweight 2D Canvas atmospheric particles).
- **Target platforms**: Desktop browser / itch.io HTML5 (16:9 baseline, minimum `1280x720`, scaling up to `2560x1440`).
- **Camera / view / facing**:
  - **Main scenes**: Fixed cinematic 2.5D stage tableaux (16:9) with clear foreground, midground, and background depth planes and spatially separated hotspot silhouettes so `1.0x -> 1.35x` camera pan/zoom always frames clean subjects without crowding.
  - **Character portraits**: 3:4 half-length (chest-up) painterly busts with dramatic 45° side-lighting and atmospheric dark painterly ground.
  - **Skill portraits**: 3:4 surreal abstract psychological oil paintings (non-literal symbolic motifs; no realistic human faces).
  - **Item icons**: 1:1 isolated centered objects on true RGBA alpha transparency, angled for instant silhouette recognition at `48px–96px` HUD/drawer sizes.
- **Native viewport and common display scale**: 72% left painted stage + 28% right dark-ink narrative tape (`#121316`).
- **Typical asset size on screen**: Scenes `~920px–1840px` wide; character portraits `72px–220px` wide; skill portraits `48px–140px` wide; item icons `48px–96px` square.

## Visual System

- **Shape language**: Heavy sculptural masses, weathered angular bronze-age geometry (cracked shields, timber ribs, rough-hewn stone, jagged waves) contrasted against sweeping gestural brush arcs and expressive distorted contours.
- **Silhouette priorities**:
  - Every hotspot subject in a main scene must separate cleanly from its background through value contrast (warm firelight vs. cold shadow, foam white vs. storm indigo) so `Tab` outlines wrap legible shapes.
  - Character portraits keep strong head/shoulder/prop silhouettes (beards, scars, missing sleeve, cyclopean single eye) that read immediately at thumbnail size.
  - Skill icons read as unmistakable single-concept surreal emblems even at `48x64px` in the dialogue feed.
  - Items keep bold, compact silhouettes with zero fragile hair-thin wisps that vanish at `64x64px`.
- **Value structure**: High-contrast chiaroscuro (3–4 clear value bands: deep charcoal/umber shadows `#0F1115–#1E1B18`, smoky midtones, warm impasto highlights `#E8A85A–#F5D7A1`). All focal points remain readable in grayscale.
- **Palette roles and exact swatches**:
  - **UI & Shadow Ground**: Deep ink charcoal `#121316`, burnt umber `#2A1F1A`, soot olive `#232622`.
  - **ARES (War / Wrath) — Authority, Half-Light**: Terracotta vermilion `#C84B31`, scorched crimson `#8C2318`, molten gold highlight `#F0A352`.
  - **METIS (Cunning / Intellect) — Rhetoric, Logic**: Verdigris bronze teal `#2E7D87`, deep Aegean slate `#173B47`, pale astrolabe cyan `#9AD1D4`.
  - **SOMA (Body / Appetite) — Electrochemistry, Endurance**: Honey amber `#D8963A`, raw ochre `#9E6324`, sea-salt bone `#E8D8B9`.
  - **NOSTOS (Soul / Homecoming) — Inland Empire, Empathy**: Deep indigo-violet `#7C6BA6`, twilight plum `#392F54`, olive-mist pearl `#DCE0D2`.
- **Materials and surface cues**: Thick impasto oil pigment, visible palette-knife ridges, dragged dry-brush canvas tooth, hammered weathered bronze with verdigris oxidation, charred oak timber, greasy raw wool, sea-soaked hemp rope, coarse terracotta, warm oil-glazed skin.
- **Edge / line treatment**: Painterly lost-and-found edges—razor-crisp palette-knife light cuts along illuminated planes dissolving into loose, gestural dark-glazed shadows. No clean vector outlines, no manga ink lines, no airbrushed gradients.
- **Lighting direction and contrast**: Strong 45° dramatic directional key light (firelight amber, crack-of-timber torchlight, lightning-lit storm sky) paired with cool complementary fill/rim light (Aegean slate blue or smoky cave shadow).
- **Detail density and focal hierarchy**: Concentrated pigment texture and sharp specular impasto on faces, hands, flames, and interactive objects; simplified broad knife strokes on dark background planes so HUD and dialogue chrome never fight noise.
- **Motion character**: Static high-resolution oil canvases brought to life at runtime via GPU camera pan/zoom and subtle Canvas embers/smoke/sea-spray particles.
- **Explicit exclusions**:
  - Zero in-image text, letters, Greek glyphs, numbers, signatures, watermarks, or UI frames/borders.
  - Zero anime/cel-shading, flat vector illustration, photorealistic photography, or smooth 3D plastic CGI rendering.
  - Zero baked grey-white checkerboards or solid backdrops on transparent item PNGs.
  - No realistic human portraits inside the 8 abstract skill emblems.

## Technical Contract

- **Asset dimensions / aspect** (all multiples of 4):
  - Main scenes (`3`): `2048x1152` (exact 16:9), WebP, `<= 450 KB` each.
  - Skill portraits (`8`): `512x684` (3:4), WebP, `<= 90 KB` each.
  - Protagonist & NPC portraits (`5`): `512x684` (3:4), WebP, `<= 100 KB` each.
  - Item icons (`4`): `256x256` (1:1), PNG RGBA (true alpha), `<= 40 KB` each.
- **Alpha / background**:
  - Scenes, skills, portraits: Opaque RGB WebP.
  - Item icons: True 8-bit RGBA alpha PNG with matte color-bleed / de-fringe and clean anti-aliased edges; verified via `asset_report.py --require-alpha`.
- **Anchor / pivot / baseline**:
  - Scenes: Full-bleed `1920x1080` logical hotspot coordinate mapping.
  - Portraits & skills: Centered upper-third focal composition suitable for `object-cover object-top` cropping.
  - Items: Centered with ~8–12% transparent margin on all four sides.
- **Filtering / mipmaps / compression**: Standard browser bilinear filtering (high-res painterly raster); sRGB color space; lossy WebP (`quality 82–90`, `method 6`) tuned cleanly below byte budgets; PNG `optimize=True` (with mild palette/compression hygiene if needed to stay `<= 40 KB` while retaining smooth RGBA alpha).
- **Color space**: sRGB.
- **Texture / file budgets (M1 Total)**: 3 scenes (<=1.35 MB) + 8 skills (<=720 KB) + 5 portraits (<=500 KB) + 4 items (<=160 KB) <= 2.73 MB total.
- **Naming and folders**:
  - `public/images/scenes/scene_{00_trojan_horse,01_cyclops_cave,02_cliff_deck}.webp`
  - `public/images/skills/skill_{authority,halflife,rhetoric,logic,electrochem,endurance,inland,empathy}.webp`
  - `public/images/portraits/{portrait_odysseus_war,npc_philon,npc_castor,npc_elpenor,npc_polyphemus}.webp`
  - `public/images/items/item_{flat_shield,blistered_oar,wineskin,olive_ring}.png`

## Visual Target

- **Approved seed / reference paths**:
  1. `public/images/scenes/scene_01_cyclops_cave.webp` (Seed-1: Scene style & spatial hotspot separation lock)
  2. `public/images/skills/skill_authority.webp` (Seed-2: Abstract inner-skill surreal impasto emblem lock)
  3. `public/images/portraits/portrait_odysseus_war.webp` (Seed-3: 45° chiaroscuro half-length character portrait lock)
- **Required do / don't examples**:
  - **Do**: Thick knife-scraped ochre/vermilion highlights, expressive sculptural strokes, clear spatial separation between all 5–6 hotspots in each scene, unmistakable color-family backgrounds on all 8 skill cards.
  - **Don't**: Smooth digital airbrushing, crisp black comic outlines, modern props, cluttered overlapping scene hotspots, baked-in borders or text labels, fake checkerboard transparency.
- **Native-scale review**: All 20 final assets assembled in `assets-src/previews/m1-sheet.png` via `build_preview_sheet.py` and visually inspected together for family cohesion before handoff.
- **Approval owner / date**: Track A Art Worker (self-QA against Gate G1 brief) · 2026-12-10.
