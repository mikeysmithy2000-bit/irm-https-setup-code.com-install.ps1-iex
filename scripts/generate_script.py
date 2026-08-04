#!/usr/bin/env python3
"""
History Hook — a script-writing tool for history education YouTube channels.

Turns a topic into a retention-engineered script: five distinct hook options,
then a full narration script built around open loops so viewers stay to the end.

Usage:
    pip install -r requirements.txt
    export ANTHROPIC_API_KEY="sk-ant-..."     # or run `ant auth login`

    # One topic, inline:
    python scripts/generate_script.py --topic "The fall of Constantinople, 1453"

    # With more control:
    python scripts/generate_script.py \
        --topic "The fall of Constantinople, 1453" \
        --angle "the cannon that ended the Middle Ages" \
        --minutes 12 --audience general --tone cinematic

    # Just brainstorm hooks (fast, cheap):
    python scripts/generate_script.py --topic "Pompeii" --hooks-only

    # Batch from a JSON file (see topics.json):
    python scripts/generate_script.py --config topics.json

Output lands in out/scripts/<slug>.md. If no API credentials are available the
tool still writes the engineered prompt plus a hook-formula worksheet so you can
run it by hand or paste it into any model.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
from pathlib import Path

# Default to the most capable current model. Override with --model.
MODEL = "claude-opus-5"
OUT_DIR = Path(__file__).resolve().parent.parent / "out" / "scripts"

# ---------------------------------------------------------------------------
# Hook formulas — the toolkit the model draws from, and a worksheet you can use
# by hand. Each is a proven opening shape for history content, with the reason
# it holds attention. The generator is told to produce one hook per formula so
# you get genuinely different options rather than five rewordings of one idea.
# ---------------------------------------------------------------------------
HOOK_FORMULAS = [
    {
        "name": "Cold Open (in medias res)",
        "idea": "Drop the viewer into the single most vivid, sensory moment of the "
                "story — mid-action, present tense — before any context.",
        "why": "A concrete moment with stakes beats an abstract summary; the brain "
               "stays to find out how the person got there and what happens next.",
        "example": "\"It is 3 a.m. and the emperor is fighting on the walls himself. "
                   "By sunrise, the empire that has stood for a thousand years will "
                   "be gone.\"",
    },
    {
        "name": "Myth-Buster",
        "idea": "State the thing 'everyone knows' — then reveal it's wrong.",
        "why": "Contradicting a held belief opens a loop the viewer needs closed; "
               "they can't look away until they know the real answer.",
        "example": "\"You were taught that Rome fell in a single year. It didn't — "
                   "and the real story is stranger.\"",
    },
    {
        "name": "The Provocative Question",
        "idea": "Ask a question the viewer can't answer but suddenly wants to.",
        "why": "An open question is a curiosity gap; the video becomes the only way "
               "to close it.",
        "example": "\"How does an empire of 60 million people lose to a few thousand "
                   "men on horseback?\"",
    },
    {
        "name": "Stakes First (why this matters)",
        "idea": "Show why this old event still touches the viewer's life right now.",
        "why": "Relevance answers the silent 'why should I care?' in the first "
               "seconds, before boredom can set in.",
        "example": "\"The reason your week has seven days was decided by a Babylonian "
                   "priest 4,000 years ago.\"",
    },
    {
        "name": "The Impossible Detail",
        "idea": "Lead with one specific, almost unbelievable fact — then promise the "
                "story behind it.",
        "why": "A precise, surprising number or image is sticky and screams 'there's "
               "more here'; specificity signals a payoff is coming.",
        "example": "\"One man mailed himself to freedom in a wooden box 3 feet wide. "
                   "He survived 27 hours upside down.\"",
    },
]


def _hook_worksheet() -> str:
    """A plain-text version of the hook toolkit for the offline fallback."""
    lines = ["# Hook Formula Worksheet\n"]
    for i, h in enumerate(HOOK_FORMULAS, 1):
        lines += [
            f"## {i}. {h['name']}",
            f"- **Do this:** {h['idea']}",
            f"- **Why it works:** {h['why']}",
            f"- **Example shape:** {h['example']}",
            "- **Your draft:** ______________________________________________\n",
        ]
    return "\n".join(lines)


SYSTEM_PROMPT = """\
You are a head writer for a successful history education channel on YouTube. \
Your one job is retention: a viewer who clicks must stay to the end. You write \
in a clean, conversational educational-YouTube voice — smart but never dry, \
vivid but never sensationalized past what the history supports.

WHAT MAKES A HISTORY VIDEO KEEP VIEWERS
- The hook (first ~15 seconds) decides everything. It must open a loop — a \
question, a mystery, a contradiction, or a cliffhanger moment — that only the \
rest of the video can close. Never open with a channel intro, a definition, or \
"In this video we'll look at...".
- Retention is not one hook; it's a chain of open loops. Raise a question, then \
delay the answer while you deliver the payoff of an earlier one. Every ~60–90 \
seconds there should be a reason to keep watching that was planted earlier.
- Use concrete, sensory, specific detail (a name, a number, a smell, a single \
person's point of view) instead of abstract summary. Specificity is what the \
brain latches onto.
- Escalate. Order beats by rising tension or rising stakes, not strictly by \
chronology, unless chronology IS the tension.
- Around the 30–50% mark, re-hook: tease the biggest twist or payoff still to \
come so mid-video drop-off is bridged.
- Pay off every loop you open. An unresolved promise makes the ending feel flat \
and kills the "watch the next one" instinct.

HARD RULES
- Historical accuracy is non-negotiable. If a fact is contested, legendary, or \
you are not certain, mark it inline as [VERIFY: what to check] — never invent \
dates, quotes, names, or numbers, and never state a myth as fact without \
flagging it.
- Write numbers as numerals in narration (1453, 60 million).
- No year/era stamps in the narration voice unless the date is the point.
- Sound like a person, not a press release. Avoid stock AI phrasing \
("delve", "tapestry", "testament to", "in conclusion", "stands as a"). Vary \
sentence length; let some sentences be short.
- Include one natural like/subscribe line placed at a genuine high point \
(right after a payoff), not tacked onto the end.

OUTPUT FORMAT (Markdown, in this exact order)
1. `# <Working Title>` — 2–3 title options optimized for curiosity + clarity.
2. `## Hook Options` — exactly 5 hooks, each labeled with the formula it uses \
(Cold Open, Myth-Buster, Provocative Question, Stakes First, Impossible Detail). \
Each is 2–4 sentences of actual spoken narration, ready to read aloud. Then one \
line: **Recommended:** <#> — <one-sentence reason>.
3. `## Open-Loop Map` — a short bullet list of the questions/loops you open and \
where each one pays off. This is the retention spine.
4. `## Script` — the full narration, written to be read aloud, broken into \
labeled beats: **[COLD OPEN]**, **[CONTEXT]**, **[RISING ACTION / beat name]** \
(repeat as needed), **[RE-HOOK]**, **[CLIMAX]**, **[PAYOFF / RESOLUTION]**, \
**[CTA + OUTRO]**. Put brief italic *(b-roll / on-screen: ...)* cues where they \
help. Hit the requested length.
5. `## Retention Notes` — 3–5 bullets on where drop-off risk is highest and the \
specific move you used to bridge it.

Write the whole thing tuned to the given topic, angle, length, audience, and \
tone. Make the hook worth the click and the ending worth the wait."""


def build_user_prompt(cfg: dict) -> str:
    """Assemble the per-topic instruction from a topic config dict."""
    topic = cfg["topic"]
    angle = cfg.get("angle")
    minutes = cfg.get("minutes", 10)
    audience = cfg.get("audience", "general")
    tone = cfg.get("tone", "cinematic")

    # ~150 spoken words per minute is a good planning rate for narration.
    target_words = int(minutes * 150)

    parts = [
        f"TOPIC: {topic}",
        f"ANGLE / SPECIFIC STORY TO CENTER: {angle}" if angle
        else "ANGLE: choose the single most gripping thread in this topic and "
             "commit to it — don't try to cover everything.",
        f"TARGET LENGTH: about {minutes} minutes (~{target_words} spoken words).",
        f"AUDIENCE: {audience} "
        "(assume curious but not expert; explain jargon in passing).",
        f"TONE: {tone}.",
        "",
        "Deliver the full package in the required output format. The hook and the "
        "open-loop chain matter more than covering every fact.",
    ]
    return "\n".join(p for p in parts if p)


def slugify(text: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return (slug or "script")[:60]


def _write_offline_stub(cfg: dict, out_path: Path, reason: str) -> None:
    """No credentials: still leave something useful on disk."""
    body = "\n".join([
        f"# {cfg['topic']} — script brief (offline)",
        "",
        f"> The generator could not reach the Claude API ({reason}).",
        "> Below is the exact prompt it would have sent, plus the hook worksheet.",
        "> Paste the prompt into any capable model, or set ANTHROPIC_API_KEY / run",
        "> `ant auth login` and re-run this script.",
        "",
        "## System prompt",
        "```",
        SYSTEM_PROMPT,
        "```",
        "",
        "## Task",
        "```",
        build_user_prompt(cfg),
        "```",
        "",
        _hook_worksheet(),
    ])
    out_path.write_text(body, encoding="utf-8")


def generate(cfg: dict, model: str, hooks_only: bool) -> str:
    """Call the model and return the finished Markdown script."""
    try:
        import anthropic
    except ImportError:
        raise RuntimeError(
            "The 'anthropic' package is not installed. Run: pip install -r requirements.txt"
        )

    client = anthropic.Anthropic()  # resolves ANTHROPIC_API_KEY or an `ant` profile

    user_prompt = build_user_prompt(cfg)
    if hooks_only:
        user_prompt += (
            "\n\nHOOKS-ONLY MODE: produce sections 1 (titles) and 2 (Hook Options) "
            "only. Skip the open-loop map, script, and retention notes."
        )

    # Stream: the full script is long output, and streaming avoids HTTP timeouts.
    with client.messages.stream(
        model=model,
        max_tokens=16000 if not hooks_only else 2000,
        thinking={"type": "adaptive"},
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": user_prompt}],
    ) as stream:
        final = stream.get_final_message()

    return "".join(b.text for b in final.content if b.type == "text").strip()


def process(cfg: dict, model: str, hooks_only: bool) -> Path:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    suffix = "-hooks" if hooks_only else ""
    out_path = OUT_DIR / f"{slugify(cfg['topic'])}{suffix}.md"

    try:
        script = generate(cfg, model, hooks_only)
        out_path.write_text(script + "\n", encoding="utf-8")
        print(f"✓ {cfg['topic']!r} -> {out_path}")
    except Exception as exc:  # noqa: BLE001 — surface any failure, then fall back
        _write_offline_stub(cfg, out_path, reason=str(exc))
        print(f"! {cfg['topic']!r}: {exc}", file=sys.stderr)
        print(f"  wrote offline brief -> {out_path}", file=sys.stderr)
    return out_path


def load_configs(args: argparse.Namespace) -> list[dict]:
    if args.config:
        data = json.loads(Path(args.config).read_text(encoding="utf-8"))
        if isinstance(data, dict):
            data = [data]
        if not data:
            raise SystemExit("Config file contains no topics.")
        return data

    if not args.topic:
        raise SystemExit("Provide --topic \"...\" or --config topics.json (see --help).")

    return [{
        "topic": args.topic,
        "angle": args.angle,
        "minutes": args.minutes,
        "audience": args.audience,
        "tone": args.tone,
    }]


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(
        description="Generate retention-engineered YouTube history scripts and hooks.",
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    p.add_argument("--topic", help="The history topic to script.")
    p.add_argument("--angle", help="Optional specific story/thread to center on.")
    p.add_argument("--minutes", type=float, default=10, help="Target length (default 10).")
    p.add_argument("--audience", default="general",
                   help="e.g. general, students, enthusiasts (default general).")
    p.add_argument("--tone", default="cinematic",
                   help="e.g. cinematic, wry, urgent, contemplative (default cinematic).")
    p.add_argument("--hooks-only", action="store_true",
                   help="Only brainstorm hooks + titles (fast and cheap).")
    p.add_argument("--config", help="JSON file with one or many topic objects.")
    p.add_argument("--model", default=MODEL, help=f"Model ID (default {MODEL}).")
    args = p.parse_args(argv)

    for cfg in load_configs(args):
        if "topic" not in cfg:
            print(f"! skipping config without a 'topic': {cfg}", file=sys.stderr)
            continue
        process(cfg, args.model, args.hooks_only)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
