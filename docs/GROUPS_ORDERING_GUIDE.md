# SuperStar LOONA Revival — Group Ordering & Reordering Guide

This document describes how playable group ordering works across **Card Book**, **Inventory**, **Profile Select**, and **Select Music**, and provides a repeatable procedure (for both manual edits and AI-assisted sessions) to reorder existing groups or insert new groups at a specific position without breaking saved player profiles.

---

## 1. Architecture Overview

Every screen that displays the playable group list reads from the same synchronized sources:

| Screen / System | Data Source | Runtime Hook / Symbol |
| :--- | :--- | :--- |
| **Inventory (`1 / N`)** | `InventoryControl.DisplayGroupList` | `0xF2770C` (`get_DisplayGroupList`), built in `playableGroups` order |
| **Profile Select (`PROFILE SELECT`)** | `InventoryControl.DisplayGroupList` | `0xF2770C` + `InventoryControl.GroupItem` getters (`0xB56E40..0xB56EB8`) |
| **Select Music (Left Carousel)** | `InventoryControl.DisplayGroupList` | `0xF2770C` + native sort modes via `GroupControl.Data` getters |
| **Card Book (Collect Book Pages)** | `allCbGroupItemList` | Built in `playableGroups` order (`CardBookScene.GetGroupItemOfIndex` `0x11D1D60`) |

### Native `GroupControl.Data` Order Getters (`app/src/main/assets/libscript.js`)

| RVA | Native Method | Source Field | Purpose |
| :--- | :--- | :--- | :--- |
| `0xCA4E10` | `GroupControl.Data.get_Index()` | `orderIndex` (`0..N-1`) | Primary/default master display order (must preserve `0` for `[+ +]`, never `\|\| 1`) |
| `0xCA4EA4` | `GroupControl.Data.get_OrderIndexAlphabet()` | `alphaOrderIndex` (`0..N-1`) | Deterministic alphabetical sort by display `name` |
| `0xC9A4E8` | `GroupControl.Data.get_OrderIndexDebutDate()` | `secondOrderIndex` (`0..N-1`) | Exact chronological LOONA debut order (2016 → 2022), zero collisions |

All three callbacks are pinned with `keepCb(...)` to prevent QuickJS garbage collection.

---

## 2. Current 23-Group Reference Table (Checkpoint 75)

Default master order (`orderIndex`): **OT12 → 12 Soloists (debut order, with Chuu between Yves & Go Won) → 5 Subunits (debut order, with `beauty&thebeat` after `Max & Match`)**.

| `code` | Group Name | `orderIndex` (Default) | `secondOrderIndex` (Debut Date) |
| :---: | :--- | :---: | :---: |
| `1001` | `[+ +]` | `0` | `17` |
| `2001` | `[x x]` | `1` | `18` |
| `3001` | `[#]` | `2` | `19` |
| `4001` | `[12:00]` | `3` | `20` |
| `5001` | `[&]` | `4` | `21` |
| `6001` | `Summer Special [Flip That]` | `5` | `22` |
| `7001` | `HeeJin` | `6` | `0` |
| `8001` | `HyunJin` | `7` | `1` |
| `9001` | `HaSeul` | `8` | `2` |
| `10001` | `YeoJin` | `9` | `3` |
| `11001` | `ViVi` | `10` | `5` |
| `12001` | `Kim Lip` | `11` | `7` |
| `13001` | `JinSoul` | `12` | `8` |
| `14001` | `Choerry` | `13` | `9` |
| `15001` | `Yves` | `14` | `12` |
| `22001` | `Chuu` | `15` | `13` |
| `16001` | `Go Won` | `16` | `14` |
| `17001` | `Olivia Hye` | `17` | `15` |
| `18001` | `Love & Live` | `18` | `4` |
| `19001` | `Love & Evil` | `19` | `6` |
| `20001` | `Mix & Match` | `20` | `10` |
| `21001` | `Max & Match` | `21` | `11` |
| `23001` | `beauty&thebeat` | `22` | `16` |

---

## 3. Critical Invariants (Why Nothing Breaks)

1. **NEVER change `code` (`1001..23001`, etc.):**
   - `player_profile.json` (`equippedCards`, `inventoryCards`, `favoriteGroups`, `musicRecords`, `profileCode`) and all runtime maps (`allGroupDataMap`, `allInvenGroupItems`, `allCbGroupItemMap`, `url_shared_map.json`) are keyed by **`groupCode`**, never by array index.
   - Reordering `orderIndex`, `secondOrderIndex`, and `playableGroups` is **100% backward-compatible** with existing save files.
2. **Keep all 4 files synchronized:**
   - `app/src/files/asiudgasg/sdisgkdc/grd.json` (`orderIndex` & `secondOrderIndex`)
   - `data/tables/grd.json` (mirror of `sdisgkdc/grd.json`)
   - `app/src/main/assets/data/card_metadata_map.json` (`playableGroups`, `groups[code].orderIndex`, `secondOrderIndex`, `alphaOrderIndex`)
   - `app/src/main/assets/libscript.js` (`PLAYABLE_GROUP_CODES` fallback array) + its synchronized copies `app/src/main/lib/arm64-v8a/libscript.so` and `app/src/main/lib/armeabi-v7a/libscript.so`.
3. **Avoid duplicate `orderIndex` / `secondOrderIndex` values:**
   - Every playable group (rows in `grd.json` with `displayStartAt == null && displayEndAt == null`) must have a unique contiguous `orderIndex` (`0..N-1`) and unique `secondOrderIndex` (`0..N-1`).

---

## 4. Step-by-Step Procedure to Reorder or Insert a Group

### Step 1 — Update `grd.json` (both copies) and `card_metadata_map.json`
Define your desired `MASTER_ORDER` (array of `groupCode`s for `orderIndex`) and `DEBUT_ORDER` (chronological array of `groupCode`s for `secondOrderIndex`), then update:
- `app/src/files/asiudgasg/sdisgkdc/grd.json`
- `data/tables/grd.json`
- `app/src/main/assets/data/card_metadata_map.json` (`playableGroups` = `MASTER_ORDER`, plus `orderIndex`, `secondOrderIndex`, and recomputed `alphaOrderIndex` for every group).

### Step 2 — Update `PLAYABLE_GROUP_CODES` in `app/src/main/assets/libscript.js`
Update `var PLAYABLE_GROUP_CODES = [...]` to match `MASTER_ORDER`, validate JS syntax, and sync both native `.so` copies:
```bash
node --check app/src/main/assets/libscript.js
cp app/src/main/assets/libscript.js app/src/main/lib/arm64-v8a/libscript.so
cp app/src/main/assets/libscript.js app/src/main/lib/armeabi-v7a/libscript.so
cmp -s app/src/main/assets/libscript.js app/src/main/lib/arm64-v8a/libscript.so
cmp -s app/src/main/assets/libscript.js app/src/main/lib/armeabi-v7a/libscript.so
```

### Step 3 — Rebuild Standalone Assets & APK
```bash
python3 tools/deploy/build_standalone_assets.py
gradle :app:assembleDevDebug
```
> **Important for `dev` flavor on emulator:** `libscript.js` loads `/sdcard/Android/data/com.dalcomsoft.sslo/files/data/card_metadata_map.json` first if it exists on disk. When testing on `emulator-5554`, always push BOTH updated files alongside `adb install -r`:
> ```bash
> adb -s emulator-5554 push app/src/files/asiudgasg/sdisgkdc/grd.json /sdcard/Android/data/com.dalcomsoft.sslo/files/asiudgasg/sdisgkdc/grd.json
> adb -s emulator-5554 push app/src/main/assets/data/card_metadata_map.json /sdcard/Android/data/com.dalcomsoft.sslo/files/data/card_metadata_map.json
> ```
> (In `standalone` release APKs, `StandaloneSetupActivity` automatically re-extracts when `standalone_pack_version.txt` digest changes.)

### Step 4 — Visual QA Checklist
Verify on `emulator-5554` (zero crashes, `player_profile.json` intact):
1. **Card Book → `See Group`:** check page transitions and exact group sequence.
2. **Inventory:** check `X / N` group counter and equipped cards.
3. **My Info → Edit My Info → Profile (`PROFILE SELECT`):** check group grid order and avatars.
4. **Select Music:** check left group carousel sequence and lower card bar.
