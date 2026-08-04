# History Hook — script writing tool for a history education YouTube channel

Turns a topic into a **retention-engineered script**: five distinct hook options,
then a full narration script built around a chain of open loops so viewers stay
to the end — not just past the first 15 seconds.

The whole design is about one thing: **keeping viewers engaged throughout the
whole video**, not only hooking the click. It does that by

- opening with a real hook (a mystery, a myth-buster, a cliffhanger moment) —
  never a channel intro or a definition,
- planting a **chain of open loops** and paying each one off later,
- adding a **re-hook** around the middle to bridge mid-video drop-off,
- forcing **historical accuracy** — uncertain or legendary claims get flagged
  `[VERIFY: ...]` instead of invented,
- writing in a real educational-YouTube voice (no AI-slop phrasing), with a
  natural like/subscribe line placed at a payoff, not tacked on the end.

## Install

```bash
pip install -r requirements.txt

# Authenticate (either one):
export ANTHROPIC_API_KEY="sk-ant-..."
# ...or, if you use the Anthropic CLI:
ant auth login
```

## Run it

```bash
# One topic, inline:
python scripts/generate_script.py --topic "The fall of Constantinople, 1453"

# With more control:
python scripts/generate_script.py \
    --topic "The fall of Constantinople, 1453" \
    --angle "the giant cannon that ended the Middle Ages" \
    --minutes 12 --audience general --tone cinematic

# Just brainstorm hooks + titles (fast and cheap):
python scripts/generate_script.py --topic "Pompeii" --hooks-only

# Batch from a JSON file:
python scripts/generate_script.py --config topics.json
```

Output lands in `out/scripts/<slug>.md`.

## What you get

Each script is written as ready-to-read narration in this order:

1. **Title options** — optimized for curiosity + clarity.
2. **Hook Options** — exactly 5, each using a different proven formula (Cold
   Open, Myth-Buster, Provocative Question, Stakes First, Impossible Detail),
   with a recommendation.
3. **Open-Loop Map** — the retention spine: every question the script opens and
   where it pays off.
4. **Script** — full narration in labeled beats (`[COLD OPEN]`, `[CONTEXT]`,
   rising-action beats, `[RE-HOOK]`, `[CLIMAX]`, `[PAYOFF]`, `[CTA + OUTRO]`)
   with light b-roll cues.
5. **Retention Notes** — where drop-off risk is highest and how each spot is
   bridged.

## Options

| Flag | Meaning | Default |
|------|---------|---------|
| `--topic` | The history topic to script | — |
| `--angle` | Specific story/thread to center on | model picks the strongest |
| `--minutes` | Target length (≈150 spoken words/min) | `10` |
| `--audience` | e.g. general, students, enthusiasts | `general` |
| `--tone` | e.g. cinematic, wry, urgent, contemplative | `cinematic` |
| `--hooks-only` | Only titles + hooks | off |
| `--config` | JSON file with one or many topic objects | — |
| `--model` | Model ID | `claude-opus-5` |

`topics.json` shows the batch format — an array of `{topic, angle, minutes,
audience, tone}` objects.

## The hook toolkit

The five hook formulas the tool draws from live in `scripts/generate_script.py`
(`HOOK_FORMULAS`) — each with what to do, why it holds attention, and an example
shape. They're also printed as a fill-in worksheet if you run offline.

## No credentials? It still helps

If the tool can't reach the API, it writes an **offline brief** to the same
output path: the exact prompt it would have sent plus the hook worksheet, ready
to paste into any capable model or work through by hand.

## Security note

Your API key is read only from the environment (or an `ant` login profile) and
is never written to the repo (`.gitignore` also excludes `.env` / `*.key`). If a
key was ever pasted into a chat or log, rotate it.
