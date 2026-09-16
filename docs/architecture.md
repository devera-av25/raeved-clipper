# Architecture

## Product direction

Raeved Clipper is a reference-first cloning and repurposing workflow.

Its target is not "prompt -> generated short". Its target is:

    existing/reference video
              |
              v
       Hypit local inspection
       + Codex/Hypit Skill
              |
              v
       reusable edit model
       ANALYSIS + TIMELINE
              |
              v
      editable Hypit production
              |
       +------+------+
       |             |
       v             v
    edited       multiple
    variant       clips

## Clone stages

### 1. Admit the reference

Reference media stays local under `projects/<name>/reference/`.

### 2. Generate deterministic evidence

Use Hypit's local media tools for:
- probe metadata,
- visual-change candidates,
- time-labeled frame grids,
- focused frame/cut evidence,
- optional timed transcription.

These tools provide evidence. They do not decide which moments are editorially meaningful.

### 3. Build the edit model

Codex/Hypit Skill watches the source and records:
- whole-piece structure in `ANALYSIS.md`,
- time-locatable behavior in `TIMELINE.md`,
- candidate standalone passages in `CLIPS.md` / `clips.json`.

Every important edit should record both its source time and its purpose.

### 4. Reconstruct the faithful clone

The production under `production/` recreates the reference as editable Hypit Source, Recipes and Runs.

The first render should preserve the reference's meaningful cut, caption, B-roll, motion, graphic and sound relationships closely enough to prove that the clone is genuinely editable.

### 5. Produce variants

Change aspect, pacing, captions, graphics, music, B-roll, branding or source material from the editable production rather than re-analyzing the video.

### 6. Produce multiple clips

Clip selection and clip editing are separate.

A candidate range identifies a useful source passage. The final clip is a new composition that can reframe, tighten pauses, add a hook, change captions, introduce B-roll, add zooms/effects and create an ending suited to Shorts/Reels/TikTok.

## Cost boundary

The default repository uses local Hypit/FFmpeg/HyperFrames inspection and rendering.

Codex can interpret the reference and author the production through the Hypit Skill. Paid generation services are optional and must be explicitly chosen. There is no automatic paid fallback.

## Current milestone

One real reference video must successfully produce:

1. inspection evidence,
2. durable analysis/timeline,
3. an editable faithful Hypit clone,
4. one intentionally edited variant,
5. two or more independently edited clips.
