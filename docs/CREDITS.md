# Credits, Provenance & AI Disclosure Ledger — 《奥德赛：无名之舟》v4.0

> **Last updated**: 2026-12-16  
> **Scope**: Complete 1.0 Production Asset Ledger — `47` raster impasto oil assets (`20` M1 = `2.37 MB` / `2,488,984 bytes`; `13` M2 = `2.15 MB` / `2,257,426 bytes`; `14` M3 = `2.71 MB` / `2,843,468 bytes`; cumulative `7.24 MB` / `7,589,878 bytes`, 29 standalone AI masters + 18 homologous extractions/composites, 0 byte mismatches), `17` mastered production audio assets (`7` seamless ambience loops + `10` stereo SFX = `1.92 MB` / `2,015,301 bytes`), and `3` self-hosted SIL OFL 1.1 WOFF2 font subsets + `fonts.css` (`0.87 MB` / `908,264 bytes`)  
> **Machine-readable manifest**: [`assets-src/asset-manifest.json`](../assets-src/asset-manifest.json)  
> **Contact sheets**: [`assets-src/previews/m1-sheet.png`](../assets-src/previews/m1-sheet.png) · [`assets-src/previews/m2-sheet.png`](../assets-src/previews/m2-sheet.png) · [`assets-src/previews/m3-sheet.png`](../assets-src/previews/m3-sheet.png)

---

## 1. Generative AI Disclosure (Pre-Generated Content)

Per Steamworks Content Survey & itch.io transparency standards:

- **Pre-generated during development**: Yes. All 47 M1 + M2 + M3 raster visual assets are pre-generated or derived from pre-generated impasto expressionist oil painting masters created during development.
- **Live-generated at runtime**: **None.** The shipped web client performs zero runtime AI image/text/audio generation.
- **Living-artist imitation policy**: No living artist's name was used as a direct style-imitation directive in generation prompts; art direction is defined strictly via concrete painterly properties (heavy palette-knife impasto, Baroque chiaroscuro, Bronze Age Greek material palette, and coarse linen canvas tooth) documented in [`assets-src/art-direction-brief.md`](../assets-src/art-direction-brief.md).
- **M1 Provenance split (10 Standalone AI Masters + 10 Homologous M1 Extractions/Composites)**:
  - **10 Standalone AI Impasto Masters**: Generated via Antigravity `image-generator` (`gemini-nano-banana-3`), anchored to 3 approved Seed benchmarks (`scene_01_cyclops_cave`, `skill_authority`, `portrait_odysseus_war`), then deterministically resized and WebP-encoded via Python Pillow.
  - **10 Homologous M1 Extractions / Painterly Composites** (coordinator-approved after the image-generation API hit its per-account HTTP 429 quota window): Extracted directly from the approved high-resolution M1 oil painting masters (`scene_00`, `scene_01`, `scene_02`, `skill_authority`, `skill_logic`, `skill_electrochem`, `skill_inland`, `portrait_odysseus_war`) using Python Pillow/OpenCV/NumPy (precision bust crops with matching dark oil vignette & canvas grain; GrabCut/restored true-alpha PNG cutouts with edge color-bleed de-fringing; 3D sculpted olive-wood impasto ring textured from `scene_00` planks; surreal impasto composites for `skill_halflife` and `skill_rhetoric`). Any of these 10 derived assets can be swapped for standalone AI redraws in a future pass once image-gen quota resets, with zero path or dimension changes.
- **M2 Provenance split (10 Standalone AI Masters + 3 Homologous M2 Extractions/Composites)**:
  - **10 Standalone AI Impasto Masters**: All 4 M2 main scenes (`scene_03_circe_courtyard`, `scene_04_circe_banquet`, `scene_05_underworld_pit`, `scene_06_mother_mist`, style-locked to Seed-1), all 5 M2 NPC half-length portraits (`npc_circe`, `npc_achilles`, `npc_agamemnon`, `npc_antikleia`, `npc_tiresias`, style-locked to Seed-3), and `item_golden_staff` (generated on flat `#00FF00` chroma key and precision-keyed to true 256×256 RGBA alpha with green-spill suppression and edge color-bleed de-fringing).
  - **3 Homologous M2 Item Extractions / Composites** (per T2.A1 fallback policy after the image-generation API hit its HTTP 429 quota window on the last 3 item calls): `item_moly_herb` (real Moly white star blossoms & olive foliage GrabCut-extracted from `scene_03_circe_courtyard` fused with sculpted gnarled black roots textured from `scene_05_underworld_pit`), `item_golden_cup` (Mycenaean kantharos chalice textured directly from Circe's hammered-gold chalice in `npc_circe` and honey-amber wine from `scene_04_circe_banquet`), and `item_half_sweater` (half-knitted dark-crimson & raw-linen wool sweater with threaded olive-wood needle textured from `npc_antikleia`, `scene_04_circe_banquet`, and `scene_03_circe_courtyard`). All 3 pass `asset_report.py --require-alpha` and can optionally be swapped for standalone AI redraws after quota resets with zero path or dimension changes.
- **M3 Provenance split (9 Standalone AI Masters + 5 Homologous M3 Extractions/Composites)**:
  - **9 Standalone AI Impasto Masters**: All 5 M3 main story & finale scenes (`scene_07_siren_mast`, `scene_08_strait_scylla`, `scene_09_ithaca_gate`, `scene_10_ithaca_hall`, `scene_11_olive_bed_dawn`, style-locked to Seed-1) and 4 M3 character portraits (`portrait_odysseus_beggar` identity- & style-locked to Seed-3 `portrait_odysseus_war`; `npc_antinous`, `npc_penelope`, and `npc_argos` style-locked to Seed-3).
  - **5 Homologous M3 Composites / Material-Sculpted Impasto Assets** (produced per T3.A1 homologous fallback policy after the image-generation API hit its HTTP 429 quota reset window on the final 5 calls): `npc_sirens` (2× supersampled surreal twin-visage mirage composited from `scene_07_siren_mast` indigo reef mist, `scene_08_strait_scylla` white sea-foam feather brushwork, `npc_circe` moonlit regraded impasto visage, and Seed-3 canvas tooth), `item_mast_rope` (3× supersampled braided hemp mast rope knot textured from `scene_07_siren_mast` rope/beeswax and `scene_05_underworld_pit` crimson blood impasto), `item_philon_chart` (3× supersampled sheepskin sea chart textured from `scene_08_strait_scylla` & `scene_11_olive_bed_dawn` warm parchment impasto with charcoal strait lines and `scene_05` bloodstains), `item_horn_bow` (3× supersampled Greek double-curved wild-goat horn bow & nocked arrow textured from `scene_11` horn/bark and `scene_10_ithaca_hall` hammered bronze impasto), and `item_olive_key` (3× supersampled turned olive-wood & bronze palace chamber key textured from `scene_11_olive_bed_dawn` olive wood and `scene_10_ithaca_hall` antique bronze impasto). All 4 items pass `asset_report.py --require-alpha` with zero halos, and any of the 5 derived assets can optionally be swapped for standalone AI redraws once quota resets with zero path or dimension changes.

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

## 4. M3 Asset Provenance & Technical Verification Ledger (14 / 14 Verified)

| # | Asset ID | File Path | Dimensions | Format / Mode | Size (Budget) | Alpha | Production Source | QA (`asset_report.py`) |
| :-: | --- | --- | :-: | :-: | :-: | :-: | --- | :-: |
| 34 | `scene_07_siren_mast` | `public/images/scenes/scene_07_siren_mast.webp` | `2048×1152` | WebP / RGB | `444.4 KB` (`≤450 KB`) | Opaque | Standalone AI Master (Seed-1 locked) | PASS |
| 35 | `scene_08_strait_scylla` | `public/images/scenes/scene_08_strait_scylla.webp` | `2048×1152` | WebP / RGB | `434.4 KB` (`≤450 KB`) | Opaque | Standalone AI Master (Seed-1 locked) | PASS |
| 36 | `scene_09_ithaca_gate` | `public/images/scenes/scene_09_ithaca_gate.webp` | `2048×1152` | WebP / RGB | `446.3 KB` (`≤450 KB`) | Opaque | Standalone AI Master (Seed-1 locked) | PASS |
| 37 | `scene_10_ithaca_hall` | `public/images/scenes/scene_10_ithaca_hall.webp` | `2048×1152` | WebP / RGB | `431.8 KB` (`≤450 KB`) | Opaque | Standalone AI Master (Seed-1 locked) | PASS |
| 38 | `scene_11_olive_bed_dawn` | `public/images/scenes/scene_11_olive_bed_dawn.webp` | `2048×1152` | WebP / RGB | `446.3 KB` (`≤450 KB`) | Opaque | Standalone AI Master (Seed-1 locked) | PASS |
| 39 | `portrait_odysseus_beggar` | `public/images/portraits/portrait_odysseus_beggar.webp` | `512×684` | WebP / RGB | `99.5 KB` (`≤100 KB`) | Opaque | Standalone AI Master (Seed-3 identity locked) | PASS |
| 40 | `npc_sirens` | `public/images/portraits/npc_sirens.webp` | `512×684` | WebP / RGB | `94.7 KB` (`≤100 KB`) | Opaque | Homologous Impasto Mirage Composite (`scene_07`/`scene_08`/`npc_circe`/Seed-3) | PASS |
| 41 | `npc_antinous` | `public/images/portraits/npc_antinous.webp` | `512×684` | WebP / RGB | `99.9 KB` (`≤100 KB`) | Opaque | Standalone AI Master (Seed-3 locked) | PASS |
| 42 | `npc_penelope` | `public/images/portraits/npc_penelope.webp` | `512×684` | WebP / RGB | `94.8 KB` (`≤100 KB`) | Opaque | Standalone AI Master (Seed-3 locked) | PASS |
| 43 | `npc_argos` | `public/images/portraits/npc_argos.webp` | `512×684` | WebP / RGB | `97.7 KB` (`≤100 KB`) | Opaque | Standalone AI Master (Seed-3 locked) | PASS |
| 44 | `item_mast_rope` | `public/images/items/item_mast_rope.png` | `256×256` | PNG / Alpha | `12.3 KB` (`≤40 KB`) | **True Alpha** | Homologous Material Sculpt (`scene_07` rope/beeswax + `scene_05` blood impasto) | PASS (`--require-alpha`) |
| 45 | `item_philon_chart` | `public/images/items/item_philon_chart.png` | `256×256` | PNG / Alpha | `12.2 KB` (`≤40 KB`) | **True Alpha** | Homologous Material Sculpt (`scene_08`/`scene_11` parchment + `scene_05` blood impasto) | PASS (`--require-alpha`) |
| 46 | `item_horn_bow` | `public/images/items/item_horn_bow.png` | `256×256` | PNG / RGBA | `35.2 KB` (`≤40 KB`) | **True Alpha** | Homologous Material Sculpt (`scene_11` horn + `scene_10` hammered bronze impasto) | PASS (`--require-alpha`) |
| 47 | `item_olive_key` | `public/images/items/item_olive_key.png` | `256×256` | PNG / RGBA | `27.4 KB` (`≤40 KB`) | **True Alpha** | Homologous Material Sculpt (`scene_11` olive wood + `scene_10` antique bronze impasto) | PASS (`--require-alpha`) |

---

## 5. Production Audio Soundscapes & SFX Ledger (17 / 17 Verified)

- **Origin & Licensing Declaration**: **100% original procedural DSP masters — zero third-party commercial sample packs, zero external stock audio, and zero runtime AI audio generation.** Every ambience loop and SFX is deterministically synthesized from physical/acoustic DSP models (modal resonators, spectral pink/brown noise shaping, Karplus-Strong / additive Greek lyre harmonics, vocal-formant filters, and stereo convolution reverb) via [`scripts/generate-audio.py`](../scripts/generate-audio.py) (`NumPy` + `SciPy`) and encoded as 44.1 kHz stereo MP3 (`libmp3lame`, `128 kbps`, Xing header) for 100% native `decodeAudioData` compatibility across macOS Safari WebKit, Chromium, Firefox, and itch.io.
- **Loudness & Headroom Verification (`scripts/verify-audio-loudness.py`, FFmpeg `ebur128=peak=true`)**:
  - **120-Second Representative Gameplay Mix Session** (all 7 ambience loops crossfaded across Chapters 0–5 + dialogue page turns + 2d6 rolls & outcomes + 4.3 Strait shatter + vital-danger heartbeat with `ambienceDuck` + 5.3 Horn Bow twang + 5.4 *Homecomer* breeze, mixed through the exact runtime 4-bus `DEFAULT_SETTINGS` graph and `-1.5 dB` Master Limiter): **`-24.90 LUFS`** (target `-24.0 ± 2.0 LUFS`) · **`-4.60 dBTP`** (target `≤ -1.0 dBTP`) — **PASS**.
  - **Total `public/audio/` footprint**: **`1.92 MB`** (`2,015,301 bytes`) / **`8.00 MB` budget** — **PASS**.

| # | Category | Asset ID | File Path | Duration | Size | Integrated (`I`) | True Peak | Gate |
| :-: | :-: | --- | --- | :-: | :-: | :-: | :-: | :-: |
| 1 | Ambience | `amb_horse_creak` | `public/audio/ambience/amb_horse_creak.mp3` | `16.00s` (loop) | `251.1 KB` | `-24.50 LUFS` | `-10.10 dBTP` | PASS |
| 2 | Ambience | `amb_cave_fire` | `public/audio/ambience/amb_cave_fire.mp3` | `16.00s` (loop) | `251.1 KB` | `-24.50 LUFS` | `-11.40 dBTP` | PASS |
| 3 | Ambience | `amb_storm_sea` | `public/audio/ambience/amb_storm_sea.mp3` | `16.00s` (loop) | `251.1 KB` | `-24.40 LUFS` | `-9.40 dBTP` | PASS |
| 4 | Ambience | `amb_circe_hearth` | `public/audio/ambience/amb_circe_hearth.mp3` | `16.00s` (loop) | `251.1 KB` | `-24.40 LUFS` | `-12.90 dBTP` | PASS |
| 5 | Ambience | `amb_underworld_wind` | `public/audio/ambience/amb_underworld_wind.mp3` | `16.00s` (loop) | `251.1 KB` | `-24.40 LUFS` | `-14.30 dBTP` | PASS |
| 6 | Ambience | `amb_siren_sea` | `public/audio/ambience/amb_siren_sea.mp3` | `16.00s` (loop) | `251.1 KB` | `-24.50 LUFS` | `-13.40 dBTP` | PASS |
| 7 | Ambience | `amb_ithaca_dawn` | `public/audio/ambience/amb_ithaca_dawn.mp3` | `16.00s` (loop) | `251.1 KB` | `-24.40 LUFS` | `-12.90 dBTP` | PASS |
| 8 | SFX | `dice_clatter` | `public/audio/sfx/dice_clatter.mp3` | `0.78s` | `13.1 KB` | `-21.60 LUFS` | `-2.70 dBTP` | PASS |
| 9 | SFX | `dice_crit_success` | `public/audio/sfx/dice_crit_success.mp3` | `1.65s` | `27.0 KB` | `-20.50 LUFS` | `-9.90 dBTP` | PASS |
| 10 | SFX | `dice_success` | `public/audio/sfx/dice_success.mp3` | `0.90s` | `15.1 KB` | `-21.50 LUFS` | `-10.40 dBTP` | PASS |
| 11 | SFX | `dice_fail` | `public/audio/sfx/dice_fail.mp3` | `0.52s` | `9.0 KB` | `-21.40 LUFS` | `-10.40 dBTP` | PASS |
| 12 | SFX | `dice_crit_fail` | `public/audio/sfx/dice_crit_fail.mp3` | `1.15s` | `19.2 KB` | `-19.90 LUFS` | `-7.40 dBTP` | PASS |
| 13 | SFX | `dice_shatter` | `public/audio/sfx/dice_shatter.mp3` | `1.45s` | `23.7 KB` | `-19.40 LUFS` | `-6.40 dBTP` | PASS |
| 14 | SFX | `page_turn` | `public/audio/sfx/page_turn.mp3` | `0.26s` | `4.9 KB` | `(<0.4s BS.1770)` | `-12.00 dBTP` | PASS |
| 15 | SFX | `vital_danger` | `public/audio/sfx/vital_danger.mp3` | `0.95s` | `16.0 KB` | `-19.50 LUFS` | `-5.00 dBTP` | PASS |
| 16 | SFX | `bow_twang` | `public/audio/sfx/bow_twang.mp3` | `1.65s` | `27.0 KB` | `-19.90 LUFS` | `-7.70 dBTP` | PASS |
| 17 | SFX | `homecomer_breeze` | `public/audio/sfx/homecomer_breeze.mp3` | `3.50s` | `55.6 KB` | `-23.50 LUFS` | `-13.70 dBTP` | PASS |

---

## 6. Self-Hosted Subsets & Open-Source Font Licenses

All UI and narrative typography is self-hosted in `public/fonts/` via [`scripts/subset-fonts.py`](../scripts/subset-fonts.py) (`fontTools.subset` + `brotli`) with relative `@font-face` paths in [`public/fonts/fonts.css`](../public/fonts/fonts.css) (`font-display: swap`), guaranteeing zero external CDN requests on itch.io and in fully offline environments.

- **Scanned Character Corpus**: `2,848` unique code points across `index.html` and `src/**/*.{ts,tsx,json,ink}` (`2,625` unique CJK Hanzi + `223` ASCII, Latin, numeric, and Chinese/editorial punctuation characters).
- **Total `public/fonts/` footprint**: **`887.0 KB`** (`0.87 MB` / `908,264 bytes`, including `fonts.css`) / **`1.50 MB` budget** — **PASS** (all WOFF2 files verified with valid `wOF2` header magic and `2,625 / 2,625` = `100%` CJK Hanzi coverage).

| Font Family | Output File | Format / Weight | Glyphs | CJK Covered | Size | Upstream Copyright & License |
| --- | --- | :-: | :-: | :-: | :-: | --- |
| **Noto Serif SC** | `public/fonts/NotoSerifSC-Subset.woff2` | WOFF2 / Static 400 | `2,868` | `2,625 / 2,625` | `487.4 KB` | Copyright © Google LLC & Adobe (Source Han Serif) — **SIL Open Font License 1.1 (OFL-1.1)** |
| **Noto Sans SC** | `public/fonts/NotoSansSC-Subset.woff2` | WOFF2 / Static 400 | `2,867` | `2,625 / 2,625` | `377.0 KB` | Copyright © Google LLC & Adobe (Source Han Sans) — **SIL Open Font License 1.1 (OFL-1.1)** |
| **Cinzel** | `public/fonts/Cinzel-Subset.woff2` | WOFF2 / Variable 500–700 | `197` | Latin/Display | `21.7 KB` | Copyright © Natanael Gama (Ndiscover) — **SIL Open Font License 1.1 (OFL-1.1)** |
| **Stylesheet** | `public/fonts/fonts.css` | CSS (`@font-face`) | — | — | `0.8 KB` | Project self-hosted declaration (`./*.woff2`, `font-display: swap`) |

> **SIL Open Font License 1.1 Notice**: The subsetted fonts retain their original open-source names and may be freely redistributed bundled with the game under the terms of the [SIL Open Font License, Version 1.1](https://openfontlicense.org/open-font-license-official-text/). Source font binaries are cached outside the repository (`/tmp/odyssey-font-src`) during build/subsetting and are not committed to Git.

---

## 7. Tooling & Pipeline Attribution

- **AI Generation**: Antigravity `image-generator` for the 10 standalone M1 impasto masters, 10 standalone M2 impasto masters, and 9 standalone M3 impasto masters (29 standalone masters + 18 homologous extractions/composites = 47 verified visual assets).
- **Deterministic Visual Post-Processing, Alpha Matting & Normalization**: Python 3 (`Pillow`, `NumPy`, `opencv-python-headless`) via isolated `uv` environments.
- **Original Audio DSP Synthesis, Mastering & Loudness Metering**: Python 3 (`NumPy`, `SciPy`) + `FFmpeg` (`libmp3lame`, ITU-R BS.1770 `ebur128=peak=true`) via [`scripts/generate-audio.py`](../scripts/generate-audio.py) and [`scripts/verify-audio-loudness.py`](../scripts/verify-audio-loudness.py).
- **Self-Hosted Font Subsetting**: Python 3 (`fontTools`, `brotli`) via [`scripts/subset-fonts.py`](../scripts/subset-fonts.py).
- **Automated Asset QA, Contact Sheets & itch.io Packaging**: Bundled `create-game-assets` scripts (`asset_report.py`, `build_preview_sheet.py`) and itch.io `butler` v15.32.0 offline validation via [`scripts/package-itch.ts`](../scripts/package-itch.ts) and [`.itch.toml`](../.itch.toml).
- **Third-Party Commercial Packs / External Stock**: None used across visuals or audio; fonts are strictly open-source SIL OFL 1.1.
