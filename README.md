# TikTok Video Builder — Remotion (9:16, data-driven)

A production-ready [Remotion](https://www.remotion.dev/) template for
TikTok-native listicle videos. Everything meaningful — hook, list items,
colours, CTA, timing, captions — is a **prop**, so you batch-render endless
variations by swapping a JSON file. **Zero code edits per video.**

- **Format:** 1080×1920, 30fps, `durationInFrames` derived from one
  `durationSeconds` prop.
- **Default build:** fully programmatic (no assets required). Ships silent so
  you can add trending audio natively in the TikTok app (better for reach).
- **Aesthetic:** bold / punchy — near-black stage, one loud accent, Montserrat
  Black, snappy spring pops.

---

## Install

This is a standard Remotion project. From the repo root:

```bash
npm install
```

> Starting a Remotion project from scratch elsewhere? `npm create video@latest`
> gives you the base; this repo already has it wired, plus the extra deps
> `@remotion/google-fonts`, `@remotion/zod-types`, and `@remotion/media-utils`.

## Preview (Remotion Studio)

```bash
npm run studio        # -> npx remotion studio
```

Studio renders the `Video` composition and exposes **every prop in the right
panel** (it's a zod schema), including a `showSafeZones` toggle that overlays
the TikTok UI danger zones so you can eyeball safe placement.

## Render

```bash
npx remotion render Video out/video.mp4 --codec=h264 --crf=18 --props=./props.example.json
```

`npm run render` is the same command shorthand.

## Where to drop your assets

The default build needs nothing. If you add media, put it in `/public` and
reference it by filename in props (loaded via `staticFile()`):

```jsonc
"music": { "src": "music.mp3", "volume": 0.15 }   // -> /public/music.mp3
```

---

## The variation system

All content lives in a props JSON file validated by `src/schema.ts`:

| Prop              | What it controls                                              |
|-------------------|--------------------------------------------------------------|
| `durationSeconds` | Total length. The whole timeline rescales from this.         |
| `palette`         | `background`, `accent`, `accentText`, `text`, `muted`.       |
| `handle`          | Persistent `@handle` top-right (inside safe area).           |
| `hook`            | `kicker` chip + `line` (the scroll-stopper, biggest type).   |
| `items[]`         | `title` + `subtitle`. Number badges (`N/total`) auto-generated. |
| `cta`             | Closing `line` + `sub`.                                       |
| `music`           | `src` (in `/public`, `""` = silent) + `volume`.              |
| `caption`         | `enabled` + `words[{text,startFrame,endFrame}]` karaoke captions. |
| `showSafeZones`   | Dev overlay of TikTok danger zones.                          |

Three ready-made prop files prove the template scales:

- `props.example.json` — lime "playing too small" (the default brief).
- `props.money-pink.json` — hot-pink money niche.
- `props.discipline-cyan.json` — cyan discipline niche, 45s, **karaoke
  captions enabled** (demo transcript, works even while silent).

### How to render 10 variations

Drop any number of `props.*.json` files in the repo root and loop:

```bash
mkdir -p out
for f in props.*.json; do
  name="$(basename "$f" .json)"
  npx remotion render Video "out/${name}.mp4" \
    --codec=h264 --crf=18 --props="./$f"
done
```

Each file produces `out/<name>.mp4`. Change a hook, palette, or CTA in a JSON
file and re-render — no TypeScript is ever touched.

---

## Project structure

```
src/
  index.ts              registerRoot
  Root.tsx              Composition + zod schema + duration from durationSeconds
  Video.tsx             master: Series (hook -> items -> CTA) + persistent overlays
  schema.ts             zod schema — the single source of truth for all props
  defaultProps.ts       the filled-in brief (mirrors props.example.json)
  theme.ts              structural tokens: fps, size, safe zones, type scale
  fonts.ts              Montserrat + Inter via @remotion/google-fonts
  scenes/
    HookScene.tsx
    ListItemScene.tsx
    CTAScene.tsx
  components/
    SafeArea.tsx        padding wrapper + dev danger-zone overlay
    HookCard.tsx        frame-0-loud hook, fast spring pop
    NumberBadge.tsx     "N/total" playful pop
    ProgressBar.tsx     watch-time bar across whole video
    KaraokeCaption.tsx  1–3 word TikTok captions from a timing array
    CTAEnd.tsx          spring-in CTA, loop-friendly close
    BackgroundFX.tsx    Ken-Burns glows + drifting grid (never a dead frame)
props.example.json / props.money-pink.json / props.discipline-cyan.json
public/                 your assets (music, images) — empty by default
```

## Design notes (why it looks like a creator, not a brand)

- **Frame 0 is loud** — no fade from black, no logo intro. The hook springs in
  (scale 0.9→1) and is readable by ~frame 8.
- **Motion every second** — global Ken-Burns zoom + drifting glows, a progress
  bar that always advances, and each list item enters from a different
  direction so nothing feels copy-pasted.
- **Off-grid on purpose** — kicker chip and titles rotate ±1.5–2°. Perfect
  alignment reads as an ad and gets skipped.
- **Safe zones enforced** — content is padded clear of the top UI, the
  right-hand icon column, and the bottom caption/sound bar.
- **Loop-friendly close** — the CTA echoes the hook's accent chip and ends with
  a `↻ watch again` beat so rewatches count.

---

## Pre-publish checklist

1. **Safe zones** — toggle `showSafeZones: true` in Studio; no text touches the
   red top / right / bottom danger zones.
2. **Frame-0 hook** — scrub to frame 0; the hook reads as a thumbnail and would
   stop a scroll.
3. **Loop point** — the last frame's accent card/handle echo frame 0 so the
   rewatch is seamless.
4. **File size** — exported `.mp4` is under 287MB (TikTok's cap); 60s at CRF 18
   is comfortably below.
5. **Quality** — exported at `--crf=18` (visually lossless), 1080×1920, h264.
