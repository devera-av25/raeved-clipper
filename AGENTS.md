# Agent instructions

## Project goal

Raeved Clipper is a reference-first video cloning and repurposing pipeline built around Hypit.

The primary job is not to generate a new video from scratch. Given an existing video, recover the useful editing structure and relationships, rebuild them as an editable Hypit production, then create:
- a faithful editable clone,
- intentionally edited variants, and/or
- multiple independently edited clips from the same source.

## Default rules

1. Do not add or call a paid model API unless the user explicitly asks for it.
2. Prefer Hypit local providers for rendering/media work.
3. Do not replace or simplify the existing local HyperFrames compatibility fix unless a failure specifically requires it.
4. Treat the reference video as evidence, not as a template to copy by timestamps alone.
5. Record both source time and editorial purpose. Example: "B-roll covers the explanation of X", not only "B-roll starts at 5.2s".
6. Preserve reusable semantic relationships when rebuilding a clone: hooks, reveals, comparisons, payoffs, caption changes, cuts, zooms, overlays, music and sound cues.
7. Keep reference media, evidence renders and final outputs out of git. Keep project.json, analysis, timelines, clip selections, SVML/SVS/SVRun and project components in git.
8. Before generating replacement material, first determine whether the edit can reuse, crop, trim, reframe or restyle the original material.
9. Separate clip selection from clip editing. Candidate ranges are evidence; final clips must be independently composed for their intended format.
10. No automatic paid fallback.

## Clone workflow

When a local reference video is supplied:

1. Initialize the project:
   `npm run clone:init -- <video-path> <project-name>`
2. Generate deterministic local evidence:
   `npm run clone:inspect -- <project-name>`
3. If useful and a working transcription route exists:
   `npm run clone:transcribe -- <project-name> <language>`
   then rerun clone:inspect so the overview can include word timing.
4. Read the source video and generated evidence.
5. Fill `ANALYSIS.md` with the whole-piece model and `TIMELINE.md` with time-locatable edit behavior.
6. Reconstruct the reference under `production/` as editable Hypit Source/Recipes/Run files.
7. Render and compare the faithful clone first.
8. Create edited variants and/or populate `clips.json` with candidate passages.
9. Use `npm run clone:candidates -- <project-name>` only to materialize time-labeled evidence clips. Final short-form clips belong in `production/` and must be edited, not merely sliced.

## Current milestone

Prove the full reference workflow on one real video:

reference video -> analysis -> editable Hypit clone -> faithful render -> edited variant -> multiple edited clips.

## Cost boundary

Use Codex/Hypit Skill for interpretation and authoring, and local Hypit/FFmpeg/HyperFrames for inspection and rendering. Generation services remain optional and explicit.
