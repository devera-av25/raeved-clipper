# Raeved Clipper

Automated reference-to-edited-video pipeline built around Codex + Hypit.

The normal workflow is one command:

```bash
npm run edit -- assets/reference/sample-video.mp4 sample-video
```

That command runs the complete pipeline:

```text
input video
   ↓
local Hypit inspection
   ↓
Codex non-interactive editing agent
   ↓
native Hypit creator-style editing
   ↓
local narration when required/helpful
   ↓
local render
   ↓
rendered-frame visual QC + revision
   ↓
projects/<name>/output/final.mp4
```

There is no faithful-clone stage.

## Default creator profile

The default profile lives at:

```text
config/edit-profile.json
```

It is intentionally stronger than a minimal cleanup pass. The finished video should feel visibly authored.

For the current creator profile, the pipeline expects:
- at least 5 meaningful edit operations,
- at least 3 editorial categories,
- 2–5 animated mini-titles/callouts,
- at least 3 purposeful motion accents,
- short local narration when the source has no audio,
- explicit text contrast protection,
- rendered-output visual QC before completion.

These are profile settings rather than hard-coded prompt prose, so the style can evolve without changing the orchestration.

## Requirements

- Node.js 22.15+
- npm
- FFmpeg / FFprobe
- Hypit local runtime
- Codex CLI authenticated on the machine
- Hypit Skill available to Codex
- macOS for the current zero-cost local narration backend

The pipeline uses `codex exec` non-interactively and reuses the machine's existing Codex authentication.

## Run

```bash
npm run edit -- <video-path> [project-name]
```

Example:

```bash
npm run edit -- assets/reference/sample-video.mp4 sample-video
```

If the project already exists and you intentionally want a clean rerun:

```bash
npm run edit -- assets/reference/sample-video.mp4 sample-video --force
```

Final deliverable:

```text
projects/sample-video/output/final.mp4
```

## Fixed project schema

```text
projects/<name>/
├── job.json
├── profile.json
├── input/
│   └── source.<ext>
├── analysis/
│   ├── source-probe.json
│   ├── source-boundaries.json
│   └── source-overview.jpg
├── edit-plan.json
├── production/
│   ├── main.svml
│   ├── main.svrun
│   ├── narration.txt          # when narration is used
│   ├── narration.wav          # generated locally; ignored by Git
│   ├── *.svs
│   └── packages/              # optional
├── qc/
│   ├── final-overview.jpg
│   └── report.json
├── output/
│   └── final.mp4
└── agent/
    ├── prompt.md
    └── result.json
```

## Hypit is the editor

The editing agent is required to use native Hypit authoring capabilities instead of merely cutting and rejoining the source.

Examples include:
- `media:Transform` for trim/retime,
- `media-track` for crop/reframe/punch-ins/overlays/B-roll,
- `typography-track` for animated mini-titles/callouts,
- `caption-fine` for readable timed captions,
- sound/audio tracks for source audio or narration,
- effects/transitions when useful,
- Film/Render for final composition.

## Local narration

For a silent source, the creator profile currently requires short narration.

The agent generates it locally on macOS using:

```bash
node scripts/narrate-local.mjs \
  --text-file projects/<name>/production/narration.txt \
  --to projects/<name>/production/narration.wav
```

This uses the built-in macOS `say` command plus FFmpeg. It does not call a paid TTS API.

The generated WAV is then authored into the Hypit composition using native audio/media tracks.

## What counts as edited

The output must not be:
- the original split into shots and rejoined,
- effectively identical timing/framing with cosmetic text,
- only a re-encode,
- static labels pasted on top,
- random zooms/effects with no editorial purpose.

The result should visibly show production value through structure, motion, framing, text treatment, and audio where appropriate.

## Text quality

Text is mandatory only where the profile requires it.

Mini-titles must animate and remain readable on the real background. The agent must review the actual rendered frames and fix:
- dark-on-dark text,
- collisions with baked captions,
- unsafe placement,
- weak visual hierarchy,
- overlays that do not belong to the source style.

## Validate an existing job

```bash
npm run edit:validate -- sample-video
```

## Local runtime repair

The existing HyperFrames compatibility workaround remains intact.

If local rendering reports missing Hypit/HyperFrames internals:

```bash
npm run prepare:hyperframes
npm run link:hypit-internals
npm run programs:up
```

Then rerun the edit pipeline.
