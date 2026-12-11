# Credits, Provenance & AI Disclosure Ledger — 《奥德赛：无名之舟》v4.0

> **Last updated**: 2026-12-11  
> **Scope**: M1 + M2 Production Visual Assets (`33` raster impasto oil assets total: `20` M1 = `2.37 MB` / `2,488,984 bytes`; `13` M2 = `2.15 MB` / `2,257,426 bytes`; cumulative `4.53 MB` / `4,746,410 bytes`)  
> **Machine-readable manifest**: [`assets-src/asset-manifest.json`](../assets-src/asset-manifest.json)  
> **Contact sheets**: [`assets-src/previews/m1-sheet.png`](../assets-src/previews/m1-sheet.png) · [`assets-src/previews/m2-sheet.png`](../assets-src/previews/m2-sheet.png)

---

## 1. Generative AI Disclosure (Pre-Generated Content)

Per Steamworks Content Survey & itch.io transparency standards:

- **Pre-generated during development**: Yes. All 33 M1 + M2 raster visual assets are pre-generated or derived from pre-generated impasto expressionist oil painting masters created during development.
- **Live-generated at runtime**: **None.** The shipped web client performs zero runtime AI image/text/audio generation.
- **Living-artist imitation policy**: No living artist's name was used as a direct style-imitation directive in generation prompts; art direction is defined strictly via concrete painterly properties (heavy palette-knife impasto, Baroque chiaroscuro, Bronze Age Greek material palette, and coarse linen canvas tooth) documented in [`assets-src/art-direction-brief.md`](../assets-src/art-direction-brief.md).
- **M1 Provenance split (10 Standalone AI Masters + 10 Homologous M1 Extractions/Composites)**:
  - **10 Standalone AI Impasto Masters**: Generated via Antigravity `image-generator` (`gemini-nano-banana-3`), anchored to 3 approved Seed benchmarks (`scene_01_cyclops_cave`, `skill_authority`, `portrait_odysseus_war`), then deterministically resized and WebP-encoded via Python Pillow.
  - **10 Homologous M1 Extractions / Painterly Composites** (coordinator-approved after the image-generation API hit its per-account HTTP 429 quota window): Extracted directly from the approved high-resolution M1 oil painting masters (`scene_00`, `scene_01`, `scene_02`, `skill_authority`, `skill_logic`, `skill_electrochem`, `skill_inland`, `portrait_odysseus_war`) using Python Pillow/OpenCV/NumPy (precision bust crops with matching dark oil vignette & canvas grain; GrabCut/restored true-alpha PNG cutouts with edge color-bleed de-fringing; 3D sculpted olive-wood impasto ring textured from `scene_00` planks; surreal impasto composites for `skill_halflife` and `skill_rhetoric`). Any of these 10 derived assets can be swapped for standalone AI redraws in a future pass once image-gen quota resets, with zero path or dimension changes.
- **M2 Provenance split (10 Standalone AI Masters + 3 Homologous M2 Extractions/Composites)**:
  - **10 Standalone AI Impasto Masters**: All 4 M2 main scenes (`scene_03_circe_courtyard`, `scene_04_circe_banquet`, `scene_05_underworld_pit`, `scene_06_mother_mist`, style-locked to Seed-1), all 5 M2 NPC half-length portraits (`npc_circe`, `npc_achilles`, `npc_agamemnon`, `npc_antikleia`, `npc_tiresias`, style-locked to Seed-3), and `item_golden_staff` (generated on flat `#00FF00` chroma key and precision-keyed to true 256×256 RGBA alpha with green-spill suppression and edge color-bleed de-fringing).
  - **3 Homologous M2 Item Extractions / Composites** (per T2.A1 fallback policy after the image-generation API hit its HTTP 429 quota window on the last 3 item calls): `item_moly_herb` (real Moly white star blossoms & olive foliage GrabCut-extracted from `scene_03_circe_courtyard` fused with sculpted gnarled black roots textured from `scene_05_underworld_pit`), `item_golden_cup` (Mycenaean kantharos chalice textured directly from Circe's hammered-gold chalice in `npc_circe` and honey-amber wine from `scene_04_circe_banquet`), and `item_half_sweater` (half-knitted dark-crimson & raw-linen wool sweater with threaded olive-wood needle textured from `npc_antikleia`, `scene_04_circe_banquet`, and `scene_03_circe_courtyard`). All 3 pass `asset_report.py --require-alpha` and can optionally be swapped for standalone AI redraws after quota resets with zero path or dimension changes.

---

## 2. M1 Asset Provenance & Technical Verification Ledger (20 / 20 Verified)

| # | Asset ID | File Path | Dimensions | Format / Mode | Size (Budget) | Alpha | Production Source | QA (`asset_report.py`) |
| :-: | --- | --- | :-: | :-: | :-: | :-: | --- | :-: |
| 1 | `scene_00_trojan_horse` | `public/images/scenes/scene_00_trojan_horse.webp` | `2048×1152` | WebP / RGB | `443.9 KB` (`≤450 KB`) | Opaque | Standalone AI Master (Seed-1 locked) | PASS |
| 2 | `scene_01_cyclops_cave` | `public/images/scenes/scene_01_cyclops_cave.webp` | `2048×1152` | WebP / RGB | `383.3 KB` (`≤450 KB`) | Opaque | Standalone AI Master (**Seed-1**) | PASS |
| 3 | `scene_02_cliff_deck` | `public/images/scenes/scene_02_cliff_deck.webp` | `2048×1152` | WebP / RGB | `437.9 KB` (`≤450 KB`) | Opaque | Standalone AI Master (Seed-1 locked) | PASS |
| 4 | `skill_authority` | `public/images/skills/skill_authority.webp` | `512×684` | WebP / RGB | `84.4 KB` (`≤90 KB`) | Opaque | Standalone AI Master (**Seed-2**) | PASS |
| 5 | `skill_halflife` | `public/images/skills/skill_halflife.webp` | `512×684` | WebP / RGB | `81.9 KB` (`≤90 KB`) | Opaque | Homologous Impasto Composite (`authority`/`scene_00~02`) | PASS |
| 6 | `skill_rhetoric` | `public/images/skills/skill_rhetoric.webp` | `512×684` | WebP / RGB | `80.8 KB` (`≤90 KB`) | Opaque | Homologous Impasto Composite (`logic`/`inland`/`electrochem`/`scene_00~02`) | PASS |
| 7 | `skill_logic` | `public/images/skills/skill_logic.webp` | `512×684` | WebP / RGB | `80.6 KB` (`≤90 KB`) | Opaque | Standalone AI Master (Seed-2 locked) | PASS |
| 8 | `skill_electrochem` | `public/images/skills/skill_electrochem.webp` | `512×684` | WebP / RGB | `86.0 KB` (`≤90 KB`) | Opaque | Standalone AI Master (Seed-2 locked) | PASS |
| 9 | `skill_endurance` | `public/images/skills/skill_endurance.webp` | `512×684` | WebP / RGB | `86.2 KB` (`≤90 KB`) | Opaque | Standalone AI Master (Seed-2 locked) | PASS |
| 10 | `skill_inland` | `public/images/skills/skill_inland.webp` | `512×684` | WebP / RGB | `87.8 KB` (`≤90 KB`) | Opaque | Standalone AI Master (Seed-2 locked) | PASS |
| 11 | `skill_empathy` | `public/images/skills/skill_empathy.webp` | `512×684` | WebP / RGB | `83.3 KB` (`≤90 KB`) | Opaque | Standalone AI Master (Seed-2 locked) | PASS |
| 12 | `portrait_odysseus_war` | `public/images/portraits/portrait_odysseus_war.webp` | `512×684` | WebP / RGB | `83.6 KB` (`≤100 KB`) | Opaque | Standalone AI Master (**Seed-3**) | PASS |
| 13 | `npc_philon` | `public/images/portraits/npc_philon.webp` | `512×684` | WebP / RGB | `91.8 KB` (`≤100 KB`) | Opaque | Homologous Portrait Extraction (`scene_02_cliff_deck` + Seed-3 grade) | PASS |
| 14 | `npc_castor` | `public/images/portraits/npc_castor.webp` | `512×684` | WebP / RGB | `75.4 KB` (`≤100 KB`) | Opaque | Homologous Portrait Extraction (`scene_02_cliff_deck` + Seed-3 grade) | PASS |
| 15 | `npc_elpenor` | `public/images/portraits/npc_elpenor.webp` | `512×684` | WebP / RGB | `92.8 KB` (`≤100 KB`) | Opaque | Homologous Portrait Extraction (`scene_02_cliff_deck` + Seed-3 grade) | PASS |
| 16 | `npc_polyphemus` | `public/images/portraits/npc_polyphemus.webp` | `512×684` | WebP / RGB | `91.1 KB` (`≤100 KB`) | Opaque | Homologous Portrait Extraction (`scene_01_cyclops_cave` + Seed-3 grade) | PASS |
| 17 | `item_flat_shield` | `public/images/items/item_flat_shield.png` | `256×256` | PNG / Alpha | `14.5 KB` (`≤40 KB`) | **True Alpha** | Homologous Cutout + Matte (`scene_01_cyclops_cave`) | PASS (`--require-alpha`) |
| 18 | `item_blistered_oar` | `public/images/items/item_blistered_oar.png` | `256×256` | PNG / RGBA | `21.2 KB` (`≤40 KB`) | **True Alpha** | Homologous Cutout + Wood Restoration (`scene_02_cliff_deck`) | PASS (`--require-alpha`) |
| 19 | `item_wineskin` | `public/images/items/item_wineskin.png` | `256×256` | PNG / Alpha | `11.8 KB` (`≤40 KB`) | **True Alpha** | Homologous Cutout + Matte (`scene_01_cyclops_cave`) | PASS (`--require-alpha`) |
| 20 | `item_olive_ring` | `public/images/items/item_olive_ring.png` | `256×256` | PNG / Alpha | `12.6 KB` (`≤40 KB`) | **True Alpha** | Homologous Material Sculpt (`scene_00_trojan_horse` wood impasto) | PASS (`--require-alpha`) |

---

## 3. M2 Asset Provenance & Technical Verification Ledger (13 / 13 Verified)

| # | Asset ID | File Path | Dimensions | Format / Mode | Size (Budget) | Alpha | Production Source | QA (`asset_report.py`) |
| :-: | --- | --- | :-: | :-: | :-: | :-: | --- | :-: |
| 21 | `scene_03_circe_courtyard` | `public/images/scenes/scene_03_circe_courtyard.webp` | `2048×1152` | WebP / RGB | `409.2 KB` (`≤450 KB`) | Opaque | Standalone AI Master (Seed-1 locked) | PASS |
| 22 | `scene_04_circe_banquet` | `public/images/scenes/scene_04_circe_banquet.webp` | `2048×1152` | WebP / RGB | `422.4 KB` (`≤450 KB`) | Opaque | Standalone AI Master (Seed-1 locked) | PASS |
| 23 | `scene_05_underworld_pit` | `public/images/scenes/scene_05_underworld_pit.webp` | `2048×1152` | WebP / RGB | `409.5 KB` (`≤450 KB`) | Opaque | Standalone AI Master (Seed-1 locked) | PASS |
| 24 | `scene_06_mother_mist` | `public/images/scenes/scene_06_mother_mist.webp` | `2048×1152` | WebP / RGB | `428.0 KB` (`≤450 KB`) | Opaque | Standalone AI Master (Seed-1 locked) | PASS |
| 25 | `npc_circe` | `public/images/portraits/npc_circe.webp` | `512×684` | WebP / RGB | `97.8 KB` (`≤100 KB`) | Opaque | Standalone AI Master (Seed-3 locked) | PASS |
| 26 | `npc_achilles` | `public/images/portraits/npc_achilles.webp` | `512×684` | WebP / RGB | `91.8 KB` (`≤100 KB`) | Opaque | Standalone AI Master (Seed-3 locked) | PASS |
| 27 | `npc_agamemnon` | `public/images/portraits/npc_agamemnon.webp` | `512×684` | WebP / RGB | `97.9 KB` (`≤100 KB`) | Opaque | Standalone AI Master (Seed-3 locked) | PASS |
| 28 | `npc_antikleia` | `public/images/portraits/npc_antikleia.webp` | `512×684` | WebP / RGB | `93.3 KB` (`≤100 KB`) | Opaque | Standalone AI Master (Seed-3 locked) | PASS |
| 29 | `npc_tiresias` | `public/images/portraits/npc_tiresias.webp` | `512×684` | WebP / RGB | `92.7 KB` (`≤100 KB`) | Opaque | Standalone AI Master (Seed-3 locked) | PASS |
| 30 | `item_moly_herb` | `public/images/items/item_moly_herb.png` | `256×256` | PNG / Alpha | `12.7 KB` (`≤40 KB`) | **True Alpha** | Homologous Cutout & Composite (`scene_03_circe_courtyard` + `scene_05_underworld_pit`) | PASS (`--require-alpha`) |
| 31 | `item_golden_cup` | `public/images/items/item_golden_cup.png` | `256×256` | PNG / Alpha | `12.2 KB` (`≤40 KB`) | **True Alpha** | Homologous Material Sculpt (`npc_circe` + `scene_04_circe_banquet` gold impasto) | PASS (`--require-alpha`) |
| 32 | `item_half_sweater` | `public/images/items/item_half_sweater.png` | `256×256` | PNG / Alpha | `13.9 KB` (`≤40 KB`) | **True Alpha** | Homologous Material Sculpt (`npc_antikleia` + `scene_04` + `scene_03` wool/wood impasto) | PASS (`--require-alpha`) |
| 33 | `item_golden_staff` | `public/images/items/item_golden_staff.png` | `256×256` | PNG / RGBA | `22.9 KB` (`≤40 KB`) | **True Alpha** | Standalone AI Master + Chroma-Key RGBA Matte | PASS (`--require-alpha`) |

---

## 4. Tooling & Pipeline Attribution

- **AI Generation**: Antigravity `image-generator` for the 10 standalone M1 impasto masters and 10 standalone M2 impasto masters (4 scenes, 5 NPC portraits, 1 chroma-key item).
- **Deterministic Post-Processing, Alpha Matting & Normalization**: Python 3 (`Pillow`, `NumPy`, `opencv-python-headless`) via isolated `uv` environments.
- **Automated Asset QA & Contact Sheet**: Bundled `create-game-assets` scripts (`asset_report.py` and `build_preview_sheet.py`).
- **Third-Party Commercial Packs / External Stock**: None used in M1 or M2.
