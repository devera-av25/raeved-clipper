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
native Hypit edit authoring
   ↓
local render
   ↓
rendered-frame visual QC + revision
   ↓
projects/<name>/output/final.mp4
```

There is no required faithful-clone stage.

## Requirements

- Node.js 22.15+
- npm
- FFmpeg / FFprobe
- Hypit local runtime
- Codex CLI authenticated on the machine
- Hypit Skill available to Codex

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

The directories are not advisory. The pipeline, prompt contract, and validator all use these exact paths.

## Hypit is the editor

The editing agent is required to use native Hypit authoring capabilities instead of merely cutting and rejoining the source.

Examples include:

- `media:Transform` for trim/retime,
- `media-track` for crop/reframe/punch-ins/overlays/B-roll,
- `typography-track` and `caption-fine` for authored readable text,
- sound/audio tracks when source audio exists,
- effects/transitions when useful,
- Film/Render for the final composition.

The validator rejects jobs that document too little editing or use too few native Hypit editing families.

## What counts as edited

A valid edit must document at least three meaningful operations across at least two editorial categories.

The output must not be:
- the original split into shots and rejoined,
- effectively identical timing/framing with cosmetic text,
- only a re-encode,
- random zooms/effects added to satisfy a checklist.

## Text quality

Text is optional.

If text is added, it must use explicit contrast protection and must be reviewed on the actual rendered frames. Low-contrast text, collisions with baked captions, and overlays that do not visually belong are failures.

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
