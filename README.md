# Holographic Wireframe — 10 images + 10 videos (Fal.ai)

Generates, from `prompts.json`:

- **10 images** with **`fal-ai/nano-banana-pro`** — `2K`, aspect ratio `9:16`.
- **10 image-to-video clips** with **`fal-ai/kling-video/v2.6/pro/image-to-video`**
  — `5` seconds each; the `9:16` aspect ratio is inherited from the 9:16 source image.

Each image feeds the corresponding Kling clip, matching the prompt pairs.

## Why the assets aren't already in this repo

This branch was produced in a sandbox whose **egress policy blocks all Fal.ai hosts**
(`fal.run`, `queue.fal.run`, `fal.media` all return `403` on connect), so the jobs
could not be submitted there. Run the script below from any machine with normal
internet access and it will produce all 20 files.

## Run it

```bash
pip install -r requirements.txt

# Use a key from https://fal.ai/dashboard/keys  (format: "<id>:<secret>")
export FAL_KEY="your_key_id:your_key_secret"

python scripts/generate.py            # all 10 pairs
python scripts/generate.py --only 1 2 # just prompts 1 and 2
python scripts/generate.py --images-only
```

Output lands in `out/images/image_01.png … image_10.png` and
`out/videos/video_01.mp4 … video_10.mp4`.

## Settings (edit in `scripts/generate.py`)

| What            | Value                                  |
|-----------------|----------------------------------------|
| Image model     | `fal-ai/nano-banana-pro`               |
| Image size      | `resolution="2K"`, `aspect_ratio="9:16"` |
| Video model     | `fal-ai/kling-video/v2.6/pro/image-to-video` |
| Video length    | `duration="5"` (seconds)               |
| Video aspect    | inherited from the 9:16 image          |

## Security note

`FAL_KEY` is read **only** from the environment and is never written to the repo
(`.gitignore` also excludes `.env`/`*.key`). If a key was ever pasted into a chat
or log, rotate it in the Fal dashboard.
