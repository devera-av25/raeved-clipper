# Raeved Clipper

Reference-first video cloning and repurposing built around Hypit.

The goal is to take an existing video, understand the edit structure that makes it work, rebuild that structure as an editable Hypit production, and then use it for edited variants and multiple independently edited clips.

## Core workflow

    reference video
          |
          v
    local Hypit inspection
    + Codex / Hypit Skill
          |
          v
    ANALYSIS.md + TIMELINE.md
          |
          v
    editable Hypit clone
          |
      +---+----------------+
      |                    |
      v                    v
    edited              multiple
    variant              clips

The reference is evidence. Raeved Clipper should preserve why edits happen, not just copy timestamps.

## Requirements

- Node.js 22.15 or newer
- npm
- FFmpeg / FFprobe
- Hypit's local HyperFrames environment
- Codex or another coding agent with the Hypit Skill for reference interpretation and reconstruction

The default runtime remains local. Paid generation providers are not required and must never be added as an automatic fallback.

## Local runtime setup

    ./scripts/bootstrap.sh

Existing local HyperFrames compatibility work is intentionally kept separate from the cloning workflow.

Useful diagnostics:

    npm run doctor
    npx hypit programs status --endpoint hyperframes.local --runtime ./hypit.runtime.json

## Start a real clone project

Put the reference anywhere accessible on your machine, then initialize it:

    npm run clone:init -- /absolute/path/to/reference.mp4 first-clone

This creates:

    projects/first-clone/
      project.json
      reference/
        source.mp4
      analysis/
        ANALYSIS.md
        TIMELINE.md
      evidence/
      CLIPS.md
      clips.json
      production/
      outputs/

Reference video, evidence media and final outputs are ignored by Git. Analysis and editable production files remain trackable.

## Inspect the reference

Run deterministic local inspection:

    npm run clone:inspect -- first-clone

This generates:

- `analysis/probe.json` for duration, dimensions, frame rate and audio presence
- `analysis/boundaries.json` for mechanical visual-change candidates
- `evidence/overview.jpg` for a time-labeled whole-video frame grid
- `analysis/INSPECTION.md` with the review contract for Codex/Hypit

Visual boundaries are evidence only. They are not treated as editorial decisions automatically.

### Optional transcription

If a working Hypit transcription route is configured:

    npm run clone:transcribe -- first-clone en
    npm run clone:inspect -- first-clone

The second inspection pass annotates the overview with timed words.

## Reconstruct the editable clone

Use Codex with the Hypit Skill to watch the full reference and the generated evidence.

The agent should fill:

- `analysis/ANALYSIS.md`: whole-piece model and recurring editing systems
- `analysis/TIMELINE.md`: source-time-locatable behavior plus the purpose of each edit
- `production/`: editable Hypit Source, Recipes, components and Run files

The first production target should be:

    projects/first-clone/production/clone.svrun

Then:

    npm run clone:plan -- first-clone
    npm run clone:render -- first-clone

A different Run can be selected explicitly:

    npm run clone:render -- first-clone production/edited.svrun

## Multiple clips

Clip selection and clip editing are deliberately separate.

Put candidate ranges into:

    projects/first-clone/clips.json

Example:

    {
      "clips": [
        { "id": "hook-payoff", "start": 12.4, "end": 31.8 },
        { "id": "second-story", "start": 44.1, "end": 63.0 }
      ]
    }

Materialize time-labeled evidence copies:

    npm run clone:candidates -- first-clone

Those files are not final clips. Final Shorts/Reels/TikTok outputs should be independently edited under `production/clips/`, where each passage can be reframed, tightened, captioned, zoomed, covered with B-roll, given a new hook or ending, and rendered as its own composition.

## Commands

    npm run clone:init -- <video> [project]
    npm run clone:inspect -- <project>
    npm run clone:transcribe -- <project> <language>
    npm run clone:candidates -- <project>
    npm run clone:plan -- <project> [run-file]
    npm run clone:render -- <project> [run-file]

The original demo commands remain available for low-level runtime diagnostics:

    npm run check
    npm run plan
    npm run render:demo

## Project policy

- No automatic paid model/API fallback.
- Prefer reuse, trim, reframe, crop and deterministic editing before generating replacement media.
- Preserve semantic edit relationships where possible.
- Keep source time together with editorial purpose in analysis.
- Final clips must be edited outputs, not merely FFmpeg/Hypit cuts.
- Do not disturb the existing local HyperFrames compatibility workaround unless a specific runtime failure requires it.

See `docs/architecture.md`, `AGENTS.md` and `projects/README.md`.

## Hypit 0.1.10 local-render compatibility

Hypit 0.1.10 spawns child processes for local HyperFrames rendering that do not inherit the parent CLI's custom module-resolution hooks. The repository's existing compatibility script exposes both Hypit's shipped internal `@hypit/*` packages and the machine-installed HyperFrames packages to those workers.

If render setup reports missing internal `@hypit/*` or `@hyperframes/*` packages:

    npm run prepare:hyperframes
    npm run link:hypit-internals
    npm run programs:up

Then retry the relevant plan/render command.
