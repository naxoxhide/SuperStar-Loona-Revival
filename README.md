# 🌟 SuperStar LOONA Revival

> Reverse engineering, standalone offline engine preservation, and client reconstruction project for **SuperStar LOONA** (`com.dalcomsoft.sslo`), originally developed by Dalcomsoft on Unity IL2CPP.

---

## 📌 Overview

> [!IMPORTANT]
> **100% Standalone Offline Architecture (On-Device)**  
> Following the permanent shutdown of Dalcomsoft's official servers, this project converts **SuperStar LOONA** into a **fully self-contained offline game**.  
> Authentication, user profile persistence, inventory management, card upgrading/equipping, Card Book collections, music selection, rhythm gameplay, and result scoring all execute locally on-device via Frida Gadget + IL2CPP memory instrumentation (`libscript.so`) and local JSON tables—requiring **zero external servers or internet access**.

### Core Engineering Pillars

1. **On-Device Standalone Offline Engine (`app/src/main/assets/libscript.js`):**
   - Intercepts internal networking (`BestHTTP`, `URLsControl`, `WWWFile`, `AssetControl`) to resolve requests directly against local storage (`/storage/emulated/0/Android/data/com.dalcomsoft.sslo/files/`).
   - Persists full player state (`player_profile.json`, equipped cards across all 23 OT12/sub-unit/soloist groups, card levels/grades, RP, Diamonds, headphones, clear scores, favorite groups, and Lobby wallpaper).
2. **Dalcomsoft Cryptography & Data Tooling (`tools/crypto/`, `tools/deploy/`):**
   - Decodes and inspects Dalcomsoft's `.bin` configuration tables (`msd`, `cdd`, `tmd`, `gcd`, `atd`, `cbd`, `cid`, `lbg`, `prd`, `url_shared_map`, etc.) into structured JSON tables under `asiudgasg/sdisgkdc/`.
3. **IL2CPP Instrumentation & Client Patches:**
   - ARM64 / ARMv7 symbol analysis via `dump/dump.cs` (`il2cpp_runtime_invoke`, native RVA trampolines, GOT metadata patching, `libunity.so` TLS/crash shields, `libminiaudio.so` Vorbis audio sample-rate & EOF shields).
4. **Dual-Flavor Android Build (`dev` & `standalone`):**
   - Fast iterative `dev` APK (~161 MB) for emulator/ADB workflows.
   - Self-contained `standalone` release APK (~901 MB) bundling actively used game assets (`standalone_files.zip`) with automatic first-launch extraction (`StandaloneSetupActivity`)—ready to install directly on physical Android phones without `adb push`.

---

## ✅ Implemented Features & Recent Progress

- **Title & Lobby Scenes:**
  - Instant offline auto-login and `TOUCH TO START` transition into `LobbyScene`.
  - Crisp `1024x1024` wallpaper rendering (`mipChain = false`, `FilterMode.Bilinear`, `TextureWrapMode.Clamp`, `anisoLevel = 8`) with dynamic Canvas-based `1:1` cover sizing on both Title (`kswoks/bg0..bg8`) and Lobby (`weoihxd/*_l.i.bytes`).
  - **Offline Shop, Weekly League, Missions & Lobby Systems:**
    - Full **Shop** with Card Packs, Special, and Recommend tabs plus native animated card pack opening (`OpenCardPackView`) and persistent RP/Diamond balances.
    - **Weekly League** (`Custom/Popup_League_Weekly`) with live countdown, 20 ranked players, `Reward Info`, and rival `User Info` popups.
    - **Daily & Weekly Missions**, **Events** (with genuine `tgnbf` artwork), **Star Pass**, **Monthly/Event/Play Time Attendance** (`1.00×` continuous tracking across Lobby and Select Music with native reward popups and RP crediting), **Notice (`WHAT'S NEW`)**, and **Help Guide** (all 17 `gde.json` chapters with `lkjoiulkj` illustrated guides).
  - **Offline Onboarding & Resilience:** Restored first-run tutorial/profile setup flow, **14 offline HTTP/session/restart popup shields** preventing random `"Please relaunch the application."` dialogs, and individually guarded controller hydration.
- **Inventory, Power Up & Card Book:**
  - Dynamic multi-slot rendering supporting 12-member (`[X X]`, `[+ +]`), sub-unit (`1/3`, `ODD EYE CIRCLE`, `yyxy`), and soloist groups (3–11 slots), including regenerated `_s`/Rosy `EmptyCard` placeholders, unified `HyeJu` naming, canonical `CardSmallView.tier` (`116x156`) frame geometry preventing recycled-cell distortion, and smoother `CardIntensifyPopup` upgrade animations (`240`-frame watchdog).
  - Full **Equip**, **Auto Equip**, **Unequip All**, **Card Lock**, **Favorite Card**, **Power Up**, **S5 → R1 Upgrade** (up to `R50`), **Theme Exchanger**, and **Bundle Sell** with persistent **RP** and **Diamond** accounting.
  - Complete **Card Book** browsing, normal & prism views, theme/card collection point tiers (`cac.json`), up to 5 favorite groups, and native **`GradeUpPopup`** (`Custom/Popup_CardBook_GradeUp`) triggers unified across all card acquisition paths—including **Limited Theme Packages** (Normal & Prism).
  - **Unified Master Group Ordering & Native Sort Getters:** Synchronized 23-group ordering across **Card Book**, **Inventory**, **Profile Select**, and **Select Music** (OT12 → 12 Soloists in debut order with Chuu between Yves & Go Won → 5 Subunits with `beauty&thebeat`), backed by repaired `GroupControl.Data` native getters (`get_Index`, `get_OrderIndexAlphabet`, `get_OrderIndexDebutDate`) and documented in `docs/GROUPS_ORDERING_GUIDE.md`.
- **Rhythm Gameplay, First Clear Rewards & Calibration:**
  - Offline playback across **94 tracks** (`SelectMusicScene` → `IngameLoadingScene` → `IngameScene` → `ResultScene`), loading `.a.bytes` Vorbis audio and `.seq` beatmaps natively.
  - **Native First Clear Card Pack Reward (`Custom/Popup_Card_Get`):** Completing any song for the first time at a given difficulty (`Easy`, `Normal`, `Hard`, non-Rehearsal) automatically triggers the native animated card envelope in `ResultScene`, awarding 1 Grade C (`level 1`, non-Prism) card matched to the song's theme/group and persisting it to `player_profile.json`, `InventoryControl`, and `CardBook`.
  - **Settings → Check Timing (`TouchSync` / `AutoSync`):** Full offline timing calibration with local background and `sync.a.bytes` / `sync.seq` beatmap.
  - **Chuu Integration:** Added Chuu (`22001..22006`) across `lcd.json`, `grd.json`, `atd.json`, `tmd.json`, `cdd.json`, `prd.json`, and `msd.json`, making ***Heart Attack (츄) [Verse 1]*** playable end-to-end with Vocal/Dance/Rhythm cards, handwritten/regular logos, album cover, in-game background, and result cards.
  - **LOONA yyxy (`beauty&thebeat`) Integration:** Added the 4-member subunit (`23001`: Yves, Chuu, Go Won, Olivia Hye) with Normal & Prism cards (`23001..23008`), official album cover (`woeiurty/`), full-resolution framed gameplay background (`hcxjx/`), custom `EmptyCard`s, 4 profile avatars (`prd.json`), and 2 playable tracks (***love4eva (Feat. Grimes)*** and ***one way***) across Easy/Normal/Hard.
  - Persistent high scores, rainbow clear stars, RP rewards, offline **Favorite Song Hearts (`♥`)** with hydrated world favorite counts, and authentic headphone consumption (`20/20` max, `20-minute` recharge timer persisted offline).
  - **Artist Pack Audio & UI Polish:** Single-voice enforcement (`StopSoundFx` / `mina_stop` on scene changes, `OnReady`, and new clips) preventing overlapping voice lines, plus aspect-preserving `330x72` handwriting layout on `Start` and `Ready` buttons.
  - **Gameplay & Low-RAM Stability:** Zero synchronous disk I/O during `IngameScene` (deferred compact profile saves flushed on scene exit) to prevent mid-song freezes on eMMC devices, a bounded **LRU texture cache (`MAX = 110`)** with safe scene-transition eviction (`Object.Destroy` + `il2cpp_gchandle_free`) for 4 GB RAM phones, and 4-argument `SceneControl.OpenScene` IL2CPP ABI fixes.
- **User Profile & Lobby Wallpapers:**
  - Full `My Info` and `Edit My Info` flows: nickname, status message, profile colors, Favorite Card/Theme, `77` Lobby wallpapers (`12` free base, including `[Free] Chuu Wallpaper` `1077`) with cached smooth fade transitions, and all **760/760** disk-backed profile avatars (`halwuiefjs/` + `xcvzbnsdosi/`, including Chuu and yyxy) with zero missing silhouettes.

---

## ⚡ Performance & Offline Optimization Benchmarks

Measured on `emulator-5554` before and after removing obsolete global file-open syscall traps (`open`/`openat`/duplicate `AAssetManager_open`), eliminating dead `10.0.2.2:8000` socket redirections via an immediate `Client.request` offline circuit breaker, patching remaining background telemetry/SDK calls (`TrackingBusinessControl`, `TrackingControl`, `FirebaseControl`, `FacebookControl`) with ARM64 `Memory.patchCode`, and silencing hot-path `UnityMain` polling/logging:

| Metric / Test | Before (Baseline) | After (Optimized) |
| :--- | :---: | :---: |
| `Lobby → CardBook` | `543 ms` | **`260 ms` (-52%)** |
| `Lobby → SelectMusic (Ready)` | `333 ms` | **`253 ms` (-24%)** |
| `SelectMusic → Lobby` | `15,000 ms` (timeout/crash) | **`50 ms`** |
| **Full 6-Scene Navigation Circuit** | `28,713 ms` | **`19,229 ms` (-33%)** |
| `INSTANTIATE` / `SCROLLER` Log Spam | `74` / `44` | **`0` / `0`** |
| Infinite `CS POLL` / `IL2CPP LOCK` | Infinite loop (`#5800+`) / `1` | **Stopped after boot / `0`** |
| Leaked `OFFLINE RPC` / `10.0.2.2` / `-30002` | Active `10.0.2.2` redirects | **`0` / `0` / `0`** |
| `NullReferenceException` / `SIGSEGV` / `SIGABRT` | 1 `SIGABRT` in circuit | **`0` / `0` / `0`** |
| Functional Regression (Lobby, Shop, Artist Pack & Voices) | — | **PASS** |

---

## 📸 Screenshots

| Title Screen (`TOUCH TO START`) | Lobby (`weoihxd` + League & Shop) |
| :---: | :---: |
| ![Title Screen](docs/walkthroughs/media/title_screen.png) | ![Lobby Screen](docs/walkthroughs/media/lobby_screen.png) |

| Inventory (`[X X]` OT11 R50 Equipped) | Card Book (`Chuu`) |
| :---: | :---: |
| ![Inventory Screen](docs/walkthroughs/media/inventory_ot11_xx.png) | ![Card Book Chuu](docs/walkthroughs/media/cardbook_chuu.png) |

| Music Select (`Heart Attack - Chuu`) | Rhythm Gameplay (`IngameScene`) |
| :---: | :---: |
| ![SelectMusic Chuu](docs/walkthroughs/media/selectmusic_chuu.png) | ![Gameplay Heart Attack](docs/walkthroughs/media/gameplay_heart_attack.png) |

| Result Screen (`CLEARED` & RP Sync) | Profile Selector (`Chuu` Avatars) |
| :---: | :---: |
| ![Result Screen](docs/walkthroughs/media/result_heart_attack.png) | ![Profile Chuu Avatars](docs/walkthroughs/media/profile_chuu_avatars.png) |

| First Clear Card Pack (`Custom/Popup_Card_Get`) | First Clear Reveal (Grade C Theme Card) |
| :---: | :---: |
| ![First Clear Envelope](docs/walkthroughs/media/qa_fc_30_envelope.png) | ![First Clear Reveal](docs/walkthroughs/media/qa_fc_31_reveal.png) |

---

## 📁 Repository Structure

```text
├── .agents/                          # Operational rules (AGENTS.md), agent roles & specialized skills
├── app/
│   ├── build.gradle                  # Gradle config with 'dev' and 'standalone' distribution flavors
│   ├── src/
│   │   ├── main/
│   │   │   ├── assets/               # Patched libscript.js, default player_profile.json, data/, bgm/, soundfx/
│   │   │   ├── java/com/unity3d/player/
│   │   │   │   ├── StandaloneSetupActivity.java  # First-launch async zip extractor for standalone APK
│   │   │   │   └── UnityPlayerActivity.java      # Original Unity/Frida host activity
│   │   │   └── lib/                  # Native libs (arm64-v8a / armeabi-v7a: libil2cpp.so, libfrida-gadget.so, libscript.so)
│   │   └── files/                    # Decrypted local tables, cards, logos, wallpapers, audio (.a.bytes), beatmaps (.seq)
├── data/                             # Intermediate JSON card/metadata tables
├── docs/
│   ├── CONTEXT.md                    # Cumulative engineering log & reverse-engineering knowledge base
│   ├── CARDS_INTEGRATION_GUIDE.md    # Step-by-step guide to integrate new groups/themes/cards
│   ├── SONGS_INTEGRATION_GUIDE.md    # Step-by-step guide to integrate playable songs & .seq charts
│   ├── GROUPS_ORDERING_GUIDE.md      # Reference & procedure for master/debut/alphabetical group ordering
│   ├── SEQ_FORMAT_AND_GENERATOR_GUIDE.md # Binary .seq beatmap spec & future custom chart generator blueprint
│   └── walkthroughs/                 # Chronological milestone reports and screenshots (media/)
├── dump/                             # Il2CppDumper outputs (dump.cs, il2cpp.h, script.json, DummyDll/)
├── tools/
│   ├── crypto/decrypt_dalcom.py      # Dalcomsoft .bin encryption/decryption CLI
│   ├── deploy/
│   │   ├── build_standalone_assets.py # Selective standalone APK packager (filters unused assets & signs APK)
│   │   ├── deploy_card_assets.py     # ADB tar sync for card/book/UI textures
│   │   └── deploy_music_assets.py    # ADB tar sync for songs, beatmaps, covers & in-game backgrounds
│   └── ...                           # Auditing, database generation & patching scripts
├── build.gradle
├── gradle.properties
└── settings.gradle
```

---

## 🛠️ Prerequisites & Build Guide

### Requirements
- **Android SDK & Build Tools** (`adb`, `zipalign`, `apksigner` configured in `local.properties`)
- **Gradle 8.7** & **JDK 17+**
- **Python 3.10+** (for asset sync and packaging scripts)
- **Supported Android Devices:** `arm64-v8a` (64-bit Android 7.0+ / `minSdk 24`), **4 GB RAM** minimum (**6 GB+** recommended), and **~2.5 GB** free storage *(32-bit `armeabi-v7a` OS devices are not supported by the ARM64 IL2CPP hooks)*

### Option A: Self-Contained Mobile APK (`standalone` — No `adb push` Needed)

Packages the **8,764 active assets** into `app/src/standalone/assets/standalone_files.zip` (740 MB, without POSIX symlinks for FUSE/sdcardfs compatibility) and builds the signed release APK:

```bash
python3 tools/deploy/build_standalone_assets.py
gradle :app:assembleStandaloneRelease
```

Output: `app/build/outputs/apk/standalone/release/app-standalone-release.apk` (~901 MB).  
Install directly on a physical device or emulator—on first launch, `StandaloneSetupActivity` extracts assets once into `Android/data/com.dalcomsoft.sslo/files/` while preserving any existing `player_profile.json`.

### Option B: Fast Developer Workflow (`dev` + ADB Asset Sync)

```bash
gradle assembleDevDebug
adb install -r app/build/outputs/apk/dev/debug/app-dev-debug.apk
python3 tools/deploy/deploy_card_assets.py
python3 tools/deploy/deploy_music_assets.py
```

---

## 🔐 Dalcomsoft Data Cryptography

Configuration tables in `app/src/files/asiudgasg/sdisgkdc/*.bin` use Dalcomsoft's AES-128-CBC binary serialization format:

```bash
# Decrypt binary table to editable JSON
python3 tools/crypto/decrypt_dalcom.py decrypt app/src/files/asiudgasg/sdisgkdc/msd.bin msd.json

# Re-encrypt modified JSON back to .bin
python3 tools/crypto/decrypt_dalcom.py encrypt msd.json msd.bin
```

For adding new artists, cards, and playable tracks, see:
- [docs/CARDS_INTEGRATION_GUIDE.md](docs/CARDS_INTEGRATION_GUIDE.md)
- [docs/SONGS_INTEGRATION_GUIDE.md](docs/SONGS_INTEGRATION_GUIDE.md)

---

## 🤖 AI Agent Guidelines

This repository enforces structured multi-agent workflows documented in:
- [.agents/AGENTS.md](.agents/AGENTS.md) — Mandatory operating rules, Git checkpoints, and continuous updates to `docs/CONTEXT.md`.
- [.agents/skills/](.agents/skills/) — Specialized domain playbooks (Dalcomsoft reversing, decryption, network bypass, QA automation, Conventional Commits).

---

## ⚖️ Legal Notice & Intellectual Property

This project is strictly for educational, software preservation, and reverse-engineering research purposes.

- All visual assets, audio tracks, trademarks, and copyrights belong to **Dalcomsoft Inc.** and the respective artists/agencies (**Blockberry Creative**, **MODHAUS**).
- No commercial use or monetization is intended.
