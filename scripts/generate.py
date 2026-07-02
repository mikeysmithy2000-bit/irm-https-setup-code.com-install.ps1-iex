#!/usr/bin/env python3
"""
Generate 10 images (Fal.ai nano-banana-pro) and 10 image-to-video clips
(Fal.ai Kling 2.6 Pro) from prompts.json.

Images:  fal-ai/nano-banana-pro           -> 2K, 9:16
Videos:  fal-ai/kling-video/v2.6/pro/image-to-video -> 5s, 9:16 (from the 9:16 image)

Requirements:
    pip install requests

Usage:
    export FAL_KEY="<your key id>:<your key secret>"
    python scripts/generate.py                 # all 10
    python scripts/generate.py --only 1 3 7    # a subset
    python scripts/generate.py --images-only   # skip video step

Notes on why the key is not stored in this repo:
    The key you paste is a live secret. This script reads it ONLY from the
    FAL_KEY environment variable. Never commit it. If it was ever pasted into
    a chat/log, rotate it at https://fal.ai/dashboard/keys .
"""

import argparse
import json
import os
import sys
import time
from pathlib import Path

import requests

ROOT = Path(__file__).resolve().parent.parent
PROMPTS_FILE = ROOT / "prompts.json"
IMG_DIR = ROOT / "out" / "images"
VID_DIR = ROOT / "out" / "videos"

QUEUE_BASE = "https://queue.fal.run"
IMAGE_MODEL = "fal-ai/nano-banana-pro"
VIDEO_MODEL = "fal-ai/kling-video/v2.6/pro/image-to-video"

# Fixed generation settings from the brief.
IMAGE_ARGS = {
    "aspect_ratio": "9:16",   # allowed: auto,21:9,16:9,3:2,4:3,5:4,1:1,4:5,3:4,2:3,9:16
    "resolution": "2K",       # allowed: 1K, 2K, 4K
    "num_images": 1,
    "output_format": "png",
}
VIDEO_ARGS = {
    "duration": "5",          # 5-second clips; 9:16 is inherited from the 9:16 source image
}
# Kling image-to-video on fal uses "image_url" as the input-frame field. If a
# future schema change rejects it, switch this to "start_image_url".
VIDEO_IMAGE_FIELD = "image_url"

POLL_INTERVAL = 5
POLL_TIMEOUT = 15 * 60  # 15 min per job


def key_header():
    key = os.environ.get("FAL_KEY", "").strip()
    if not key:
        sys.exit("ERROR: FAL_KEY is not set. Run:  export FAL_KEY='id:secret'")
    return {"Authorization": f"Key {key}", "Content-Type": "application/json"}


def submit(model, arguments):
    r = requests.post(f"{QUEUE_BASE}/{model}", headers=key_header(),
                      json=arguments, timeout=60)
    if r.status_code == 401:
        sys.exit("ERROR: 401 Unauthorized - check FAL_KEY.")
    r.raise_for_status()
    data = r.json()
    return data["status_url"], data["response_url"]


def wait(status_url, response_url, label):
    start = time.time()
    while True:
        s = requests.get(status_url, headers=key_header(), timeout=60)
        s.raise_for_status()
        st = s.json().get("status")
        if st == "COMPLETED":
            r = requests.get(response_url, headers=key_header(), timeout=60)
            r.raise_for_status()
            return r.json()
        if st in ("FAILED", "ERROR"):
            raise RuntimeError(f"{label}: job {st}: {s.text}")
        if time.time() - start > POLL_TIMEOUT:
            raise TimeoutError(f"{label}: timed out after {POLL_TIMEOUT}s")
        print(f"  [{label}] {st}... {int(time.time()-start)}s", flush=True)
        time.sleep(POLL_INTERVAL)


def download(url, dest):
    dest.parent.mkdir(parents=True, exist_ok=True)
    with requests.get(url, stream=True, timeout=300) as r:
        r.raise_for_status()
        with open(dest, "wb") as f:
            for chunk in r.iter_content(chunk_size=1 << 16):
                f.write(chunk)
    print(f"  saved {dest.relative_to(ROOT)} ({dest.stat().st_size} bytes)")


def gen_image(item):
    n = item["prompt_number"]
    dest = IMG_DIR / f"image_{n:02d}.png"
    print(f"[image {n}] submitting nano-banana-pro ...", flush=True)
    args = {"prompt": item["nana_banana_pro_image_prompt"], **IMAGE_ARGS}
    su, ru = submit(IMAGE_MODEL, args)
    out = wait(su, ru, f"image {n}")
    url = out["images"][0]["url"]
    download(url, dest)
    return url


def gen_video(item, image_url):
    n = item["prompt_number"]
    dest = VID_DIR / f"video_{n:02d}.mp4"
    print(f"[video {n}] submitting kling 2.6 pro (i2v) ...", flush=True)
    args = {
        "prompt": item["kling_2_6_video_prompt"],
        VIDEO_IMAGE_FIELD: image_url,
        **VIDEO_ARGS,
    }
    su, ru = submit(VIDEO_MODEL, args)
    out = wait(su, ru, f"video {n}")
    url = out["video"]["url"]
    download(url, dest)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", type=int, nargs="*", help="prompt numbers to run")
    ap.add_argument("--images-only", action="store_true")
    args = ap.parse_args()

    items = json.loads(PROMPTS_FILE.read_text())
    if args.only:
        items = [it for it in items if it["prompt_number"] in args.only]

    # image_url per prompt so the video step reuses the fresh nano-banana URL
    image_urls = {}
    for it in items:
        n = it["prompt_number"]
        try:
            image_urls[n] = gen_image(it)
            if not args.images_only:
                url = image_urls.get(n)
                if url is None:
                    raise SystemExit(
                        "--videos-only is not supported standalone: Kling needs "
                        "a hosted image URL. Run the full pipeline (image+video "
                        "in one pass), which reuses the fresh nano-banana URLs.")
                gen_video(it, url)
        except Exception as e:  # keep going through the batch
            print(f"!! prompt {n} failed: {e}", file=sys.stderr, flush=True)

    print("\nDone. Images in out/images/, videos in out/videos/.")


if __name__ == "__main__":
    main()
