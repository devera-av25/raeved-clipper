# Architecture

## Product direction

Raeved Clipper is a reference-first editing and repurposing workflow.

    existing/reference video
              |
              v
       local inspection
       + Codex/Hypit Skill
              |
              v
       reusable edit model
       ANALYSIS + TIMELINE
              |
              v
       reconstruction baseline
       production/clone.*
              |
       +------+----------------+
       |                       |
       v                       v
 creative edited         independently
 variant                 edited clips
 production/edited.*     production/clips/*

The baseline clone verifies that the source was understood. It is not the primary deliverable.

## Stage 1: inspect and understand

Hypit's local media tools provide deterministic evidence:
- duration/dimensions/frame rate/audio presence,
- visual-change candidates,
- time-labeled frame grids,
- focused cuts/frames,
- optional timed transcription.

Codex/Hypit Skill converts that evidence plus full-video review into `ANALYSIS.md` and `TIMELINE.md`.

## Stage 2: reconstruction baseline

Build `production/clone.svml` / `clone.svrun`.

This stage answers: did we understand the source well enough to address it as an editable production?

It may preserve the source closely. That is acceptable only for the baseline.

## Stage 3: creative edited variant

Build `EDIT_PLAN.md`, `production/edited.svml` and `production/edited.svrun`.

This stage must deliberately change the edit where useful: pacing, structure, framing, text/graphics, transitions/effects, sound or other presentation choices.

A same-timing reassembly is not a creative edit.

## Stage 4: multiple edited clips

Select source evidence ranges in `clips.json`, explain their standalone value in `CLIPS.md`, then author independent productions under `production/clips/`.

Each final clip is a new edit. Source range extraction is only a review aid.

## Execution

Planning validates the authored Hypit Run.

Rendering now exports the result automatically:
- clone -> `outputs/clone.mp4`
- edited variant -> `outputs/edited.mp4`
- clips -> `outputs/clips/<id>.mp4`

## Cost boundary

Inspection/rendering default to local Hypit/FFmpeg/HyperFrames.

Codex or another installed coding agent performs semantic interpretation and authors the Hypit project. Paid media/model services remain explicit opt-ins only.
