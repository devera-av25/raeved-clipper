# Agent instructions

## Product goal

Raeved Clipper turns an existing/reference video into a reusable editing model and then uses that model to create new edited outputs.

The faithful clone is only an intermediate validation artifact. The actual deliverables are:

1. a meaningfully edited variant, and
2. multiple independently edited clips when the source genuinely supports them.

Do not stop after reconstructing the original.

## Cost and runtime rules

1. Do not add or call a paid model API unless the user explicitly asks for it.
2. Prefer Hypit local providers for rendering/media work.
3. Do not replace or simplify the existing local HyperFrames compatibility fix unless a specific failure requires it.
4. Reuse, trim, crop, reframe and restyle supplied/reference media before considering generation.
5. No automatic paid fallback.

## Reference understanding

Treat the video as evidence, not a timestamp template.

Record both:
- what happened at source time, and
- what editorial purpose it served.

Prefer "show proof while the claim is explained" over only "B-roll starts at 5.2s".

Preserve useful relationships such as hooks, reveals, comparisons, payoffs, text emphasis, cuts, zooms, overlays, music and sound cues.

## Required three-stage workflow

### Stage 1 - Reconstruction baseline

Follow `tasks/01_RECONSTRUCT.md`.

Required baseline:
- `analysis/ANALYSIS.md`
- `analysis/TIMELINE.md`
- `production/clone.svrun`

The clone exists to verify understanding. It is not the finished editing task.

### Stage 2 - Creative edited variant

Follow `tasks/02_EDIT_VARIANT.md`.

Required:
- `EDIT_PLAN.md`
- `production/edited.svml`
- `production/edited.svrun`

The edited variant must make meaningful editorial changes. Reassembling the original shots with the same timing/framing is explicitly insufficient.

### Stage 3 - Multiple edited clips

Follow `tasks/03_CREATE_CLIPS.md`.

Required:
- updated `CLIPS.md`
- updated `clips.json`
- `production/clips/<id>.svml`
- `production/clips/<id>.svrun`

Candidate source ranges are evidence only. Final clips must make independent editing decisions.

## Baked elements

If captions, overlays, graphics or effects are baked into source pixels, do not falsely claim they were extracted into editable components.

You may:
- preserve them,
- crop/reframe around them,
- cover/redesign them when appropriate,
- add new editable layers,
- document the limitation.

## Audio

Inspect whether the reference actually contains audio before diagnosing or authoring sound behavior.

When source audio exists, preserve or deliberately edit it as part of the Film. When it does not exist, do not invent missing original audio.

## Git boundary

Keep heavy reference media, evidence renders and final MP4 outputs out of Git.

Keep:
- project metadata,
- analysis,
- edit plans,
- clip strategy,
- Hypit source/run/style/component files,
- task instructions

in Git.
