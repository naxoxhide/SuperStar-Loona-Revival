# Dalcomsoft `.seq` Beatmap Format & Custom Chart Generator Guide

> **Status:** Complete Binary Specification & Architecture Blueprint (verified with **0 parse errors** across all **282** official `.seq` files / **98,901** events in `app/src/files/asiudgasg/aweid/`).  
> **Engine Reference:** `dump/dump.cs` (`SEQData_Info`, `SEQData_Tempo`, `SEQData_Object`, `SEQData_Channel`, `SEQData_Event`, `SEQEvent`, `Note` — lines `625083..625251`, `Note..ctor` RVA `0xC1000C`).

---

## 1. Executive Summary

- **No encryption, no compression:** `.seq` beatmaps in SuperStar LOONA are raw **little-endian** binary files.
- **Group/member agnostic:** `.seq` files do **not** store artist IDs, member counts, or card rotation; the engine (`IngameView`) resolves deck size (`3..11`) and `cardRotation` strictly from `grd.json`, `atd.json`, and `msd.json`.
- **Single deterministic schema:** Every `.seq` file in the game uses `layout = 102`, `tickPerBeat = 256`, `objectCount = 256`, `channelCount = 32`, and exactly **5** note property codes (`0`, `11`, `12`, `21`, `22`).
- **3 Difficulty Variants per Song:**
  | Difficulty | File Suffix | `SEQData_Info.type` | Active Lanes | Valid `channelId` Values |
  | :--- | :---: | :---: | :---: | :--- |
  | **Easy** | `_4.seq` | `104` | **4** | `{0, 4, 8, 12}` |
  | **Normal** | `_7.seq` | `107` | **7** | `{0, 2, 4, 6, 8, 10, 12}` |
  | **Hard** | `_13.seq` | `113` | **13** | `{0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12}` |

---

## 2. Exact Binary Layout (5 Sequential Blocks)

Every `.seq` file is laid out contiguously from byte `0` to `EOF`:

```text
[0x00 .. 0x3F]                      Block 1: SEQData_Info        (64 bytes)
[0x40 .. 0x40 + tempoCount*112 - 1] Block 2: SEQData_Tempo[]     (112 bytes * tempoCount)
[variable]                          Block 3: SEQData_Object[256] (8 bytes + dataLen each)
[EOF - evCnt*24 - 256 .. EOF-ev*24] Block 4: SEQData_Channel[32] (8 bytes * 32 = 256 bytes)
[EOF - evCnt*24 .. EOF - 1]         Block 5: SEQData_Event[]     (24 bytes * eventCount)
```

### Block 1 — `SEQData_Info` (64 bytes, Python struct `<iididiiiiiiiii`)

| Offset | Type | Field | Standard Value / Meaning |
| :---: | :---: | :--- | :--- |
| `0x00` | `int32` | `layout` | Always `102` |
| `0x04` | `int32` | `tickLength` | Total ticks (e.g., `measureCount * beatPerMeasure * 256 + 1`) |
| `0x08` | `float64` | `secLength` | Total song duration in seconds |
| `0x10` | `int32` | `tickPerBeat` | Always `256` (1 quarter note = `256` ticks; 1 measure in 4/4 = `1024` ticks) |
| `0x14` | `int32` | `_pad0` | `0` (8-byte alignment padding before `float64`) |
| `0x18` | `float64` | `beatPerTick` | `1.0 / 256.0` (`0.00390625`) |
| `0x20` | `int32` | `tempoCount` | Usually `1` (multi-tempo supported; e.g., `11001_*.seq` has `3`) |
| `0x24` | `int32` | `objectCount` | Always `256` |
| `0x28` | `int32` | `channelCount` | Always `32` |
| `0x2C` | `int32` | `eventCount` | Exact count of `SEQData_Event` entries in Block 5 |
| `0x30` | `int32` | `measureCount` | Total measures (`ceil(tickLength / tickPerMeasure)`) |
| `0x34` | `int32` | `beatCount` | Total beats |
| `0x38` | `int32` | `type` | `104` (Easy), `107` (Normal), `113` (Hard) |
| `0x3C` | `int32` | `_pad1` | `0` |

### Block 2 — `SEQData_Tempo` (112 bytes each, Python struct `<iiffdiiddiiddddddii`)

Each tempo segment spans `[tick, tickEnd)` and `[sec, secEnd)` and stores precomputed conversion ratios:

| Index | Type | Field | Formula (for single-tempo song at `bpm`, `bpm_measure=4`, `tpb=256`) |
| :---: | :---: | :--- | :--- |
| `0` | `int32` | `tick` | `0` (start tick of segment) |
| `1` | `int32` | `tickEnd` | `tickLength` |
| `2` | `float32` | `sec` | `0.0` (start time in seconds) |
| `3` | `float32` | `secEnd` | `secLength` |
| `4` | `float64` | `beatPerMinute` | Song BPM (e.g., `102.0`, `194.0`) |
| `5` | `int32` | `beatPerMeasure` | Usually `4` (4/4 time signature) |
| `6` | `int32` | `_pad` | `0` |
| `7` | `float64` | `measurePerBeat` | `1.0 / beatPerMeasure` (`0.25`) |
| `8` | `float64` | `measurePerTick` | `1.0 / (beatPerMeasure * tickPerBeat)` |
| `9` | `int32` | `tickPerMeasure` | `beatPerMeasure * tickPerBeat` (`1024`) |
| `10` | `int32` | `_pad2` | `0` |
| `11` | `float64` | `beatPerSec` | `bpm / 60.0` |
| `12` | `float64` | `secPerBeat` | `60.0 / bpm` |
| `13` | `float64` | `tickPerSec` | `(bpm / 60.0) * tickPerBeat` |
| `14` | `float64` | `secPerTick` | `60.0 / (bpm * tickPerBeat)` |
| `15` | `float64` | `measurePerSec` | `(bpm / 60.0) / beatPerMeasure` |
| `16` | `float64` | `secPerMeasure` | `(60.0 / bpm) * beatPerMeasure` |
| `17` | `int32` | `measureStart` | `0` (starting measure index of segment) |
| `18` | `int32` | `measureCount` | Number of measures in segment |

### Block 3 — `SEQData_Object[256]` (variable size: `256 * 8 + sum(dataLen)` bytes)

Each of the `256` entries is serialized sequentially as:
```text
dataLen  : int32              (length in bytes of payload)
data     : bytes[dataLen]     (raw UTF-8/ASCII payload; omitted if dataLen == 0)
property : int32              (0)
```
- **Object `0`:** empty (`dataLen = 0, property = 0`). Used by all playable notes (`ch 0..12`) and song-end marker (`ch 13`).
- **Object `1`:** stores the BGM filename terminated with two null bytes (`\x00\x00`), e.g.:
  - `loona_love4eva.ogg\x00\x00` (`dataLen = 20`)
  - `chuu_heart_attack.ogg\x00\x00` (`dataLen = 23`)
  *(Note: At runtime the offline game resolves the actual `.a.bytes` audio file from `msd.json`, while `ch=31, obj=1` triggers BGM start at `tick=0`.)*
- **Objects `2..255`:** empty (`dataLen = 0, property = 0`).

### Block 4 — `SEQData_Channel[32]` (256 bytes = `32 × <ii`)

For each channel `c` in `0..31`:
- `eventCount` (`int32`): **must equal** the exact number of events in Block 5 where `channelId == c`.
- `property` (`int32`): `0`.

### Block 5 — `SEQData_Event[eventCount]` (`24` bytes each, Python struct `<iiiiii`)

Events **must be sorted by `tick` ascending**:

| Offset | Type | Field | Meaning |
| :---: | :---: | :--- | :--- |
| `0x00` | `int32` | `tick` | Note/event timestamp in ticks (`sec = tick * secPerTick`) |
| `0x04` | `int32` | `duration` | Always `0` in all 282 official charts (long notes use paired events!) |
| `0x08` | `int32` | `channelId` | `0..12` = playable lanes, `13` = song end, `31` = BGM start |
| `0x0C` | `int32` | `objectId` | `1` for BGM (`ch=31`), `0` for all notes (`ch=0..12`) and end (`ch=13`) |
| `0x10` | `int32` | `property` | Note type / slider track code (see table below) |
| `0x14` | `int32` | `_pad` | `0` |

#### Complete Event `property` Semantics (100% of all 98,901 official events)

| `property` | Hex | Meaning | Behavior in `IngameScene` |
| :---: | :---: | :--- | :--- |
| `0` | `0x00` | **Tap Note** (or system event on `ch=13`/`31`) | Single blue tap note on `channelId`. |
| `11` | `0x0B` | **Slider / Long Note — Track A START** | Starts a yellow hold/slider on `channelId`. |
| `12` | `0x0C` | **Slider / Long Note — Track A NODE / END** | Continues or finishes Track A. Multiple consecutive `12` events across different `channelId`s create curved/zigzag sliders. |
| `21` | `0x15` | **Slider / Long Note — Track B START** | Starts an **independent second** yellow hold/slider (enables simultaneous two-thumb sliders: e.g., left thumb on Track A + right thumb on Track B). |
| `22` | `0x16` | **Slider / Long Note — Track B NODE / END** | Continues or finishes Track B. |

---

## 3. Reference Python Codec Snippets (`unpack` / `pack`)

```python
import struct

INFO_FMT  = "<iididiiiiiiiii"       # 64 bytes
TEMPO_FMT = "<iiffdiiddiiddddddii"  # 112 bytes
CH_FMT    = "<ii"                   # 8 bytes
EV_FMT    = "<iiiiii"               # 24 bytes

def parse_seq(raw: bytes) -> dict:
    info = struct.unpack_from(INFO_FMT, raw, 0)
    layout, tick_len, sec_len, tpb, _, bpt, tempo_cnt, obj_cnt, ch_cnt, ev_cnt, meas_cnt, beat_cnt, stype, _ = info
    off = 64
    tempos = [struct.unpack_from(TEMPO_FMT, raw, off + i * 112) for i in range(tempo_cnt)]
    off += tempo_cnt * 112

    objects = []
    for _ in range(obj_cnt):
        dlen = struct.unpack_from("<i", raw, off)[0]
        off += 4
        payload = raw[off:off + dlen]
        off += dlen
        prop = struct.unpack_from("<i", raw, off)[0]
        off += 4
        objects.append((payload, prop))

    channels = [struct.unpack_from(CH_FMT, raw, off + i * 8) for i in range(ch_cnt)]
    off += ch_cnt * 8
    events = [struct.unpack_from(EV_FMT, raw, off + i * 24) for i in range(ev_cnt)]
    assert off + ev_cnt * 24 == len(raw), "Trailing bytes mismatch"
    return {"info": info, "tempos": tempos, "objects": objects, "channels": channels, "events": events}
```

---

## 4. Proposed Architecture for Future Custom Chart Generator (`tools/seq/`)

When ready to implement custom chart creation from `.ogg` audio across **Easy / Normal / Hard**, split the toolchain into 4 focused modules:

### 4.1 Recommended Dependencies (Isolated `.venv`)
- `numpy` (already installed globally)
- `librosa` + `soundfile` (recommended in `.venv/` for `.ogg` decoding, beat/BPM tracking, onset strength, spectral centroid, and RMS sustain analysis)

### 4.2 Pipeline Modules
1. **`tools/seq/seq_codec.py` — Binary Codec & Strict Validator:**
   - `read_seq(path)` → Python dict / editable `.json`
   - `write_seq(chart, path)` → exact `.seq` binary (auto-computes `SEQData_Info`, `SEQData_Tempo`, `obj[1] = "<name>.ogg\0\0"`, `SEQData_Channel[32]` counts, sorted `SEQData_Event[]`, `ch=31` at `tick=0`, `ch=13` at `endTick`).
   - `validate_seq(path)` → enforces all native invariants:
     - `layout == 102`, `tickPerBeat == 256`, `objectCount == 256`, `channelCount == 32`
     - `type` matches suffix (`104 ↔ _4`, `107 ↔ _7`, `113 ↔ _13`) and all note `channelId`s belong to the difficulty's valid lane set
     - Events sorted monotonically by `tick`
     - Every `11` is closed by ≥1 `12`, and every `21` is closed by ≥1 `22` before `endTick`
     - Channel counts match event counts 1:1
     - Round-trip check (`read_seq(write_seq(read_seq(official))) == official`) against existing `aweid/*.seq` fixtures.

2. **`tools/seq/generate_seq.py` — Audio-to-Chart Generator (`.ogg` → `_4`, `_7`, `_13`):**
   - **Step A — Beat Grid & Audio Features:**
     - Estimate BPM and initial downbeat `offset_sec` (always expose `--bpm` and `--offset` CLI overrides for frame-accurate sync).
     - Extract onset envelope (percussive + harmonic/vocal), spectral centroid (pitch contour), and sustained RMS regions (candidates for yellow sliders).
   - **Step B — Difficulty Profiles & Musical Quantization (`tpb = 256`):**
     | Difficulty | Suffix | Lanes | Quantize Grid | Target Density | Mechanics |
     | :--- | :---: | :---: | :--- | :---: | :--- |
     | **Easy** | `_4.seq` | `{0, 4, 8, 12}` | `256` (1/4), strong `128` (1/8) | ~1.5–3.0 notes/s | Single notes only, gentle straight Track A sliders (`11→12`), no chords. |
     | **Normal** | `_7.seq` | `{0, 2, 4, 6, 8, 10, 12}` | `128` (1/8) | ~3.0–5.0 notes/s | Occasional 2-note chords on downbeats, curved Track A sliders, rare Track B. |
     | **Hard** | `_13.seq` | `{0..12}` | `64` (1/16), `85` (1/12 triplets) | ~5.0–9.0 notes/s | Full 13-lane streams, double chords, simultaneous two-thumb sliders (`11/12` + `21/22`). |
   - **Step C — Two-Thumb Ergonomics Engine:**
     - Map pitch/spectral contour to lanes (low energy/bass → left `0..5`, high/vocals → right `7..12`).
     - Enforce playability constraints: max **2** simultaneous notes per tick, left thumb stays `0..6` / right thumb `6..12` during chords, cap max lane jump velocity on 1/16th notes, never overlap two active sliders on the same track (`A` or `B`).
   - **Step D — Editable Intermediate JSON (`--emit-json` / `--from-json`):**
     - Emit a human-readable JSON chart (`bpm`, `offset`, `audio`, `notes: [{tick, lane, type}]`) so authors can fine-tune generated charts by hand (or import from `.osu` / `.mid` in future extensions) and recompile cleanly to `.seq`.

---

## 5. End-to-End Validation Checklist (When Implementing)

1. **Codec regression test:** round-trip all 282 official `.seq` files in `app/src/files/asiudgasg/aweid/` and verify byte-identical output.
2. **Audio + table registration:** follow `docs/SONGS_INTEGRATION_GUIDE.md` (`msd.json`, `dslkjfsdalhh/<code >.a.bytes`, `aweid/<code>_{4,7,13}.seq`, `url_shared_map.json`, `url_version.json`).
3. **Live emulator test (`emulator-5554`):** play **Easy**, **Normal**, and **Hard** in `IngameScene` and verify BGM sync, tap/slider rendering, judgment accuracy, combo count, and `ResultScene` completion without crashes.
