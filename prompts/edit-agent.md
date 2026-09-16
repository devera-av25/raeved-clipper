# Raeved Clipper production edit

Use the installed Hypit Skill. You are the editing agent for **{{PROJECT_NAME}}**.

This is a production editing task, NOT a cloning task. Do not spend time creating a faithful clone first.

## Fixed job contract

Project: `{{PROJECT_DIR}}`

Inputs:
- `{{PROJECT_DIR}}/input/source.*`
- `{{PROJECT_DIR}}/analysis/source-probe.json`
- `{{PROJECT_DIR}}/analysis/source-boundaries.json`
- `{{PROJECT_DIR}}/analysis/source-overview.jpg`

Source duration: {{SOURCE_DURATION}} seconds
Source has audio: {{SOURCE_HAS_AUDIO}}

Required authored outputs:
- `{{PROJECT_DIR}}/edit-plan.json` conforming to `schemas/edit-plan.schema.json`
- `{{PROJECT_DIR}}/production/main.svml`
- `{{PROJECT_DIR}}/production/main.svrun`
- any needed `.svs` or local project components under `production/`

Required final outputs:
- `{{PROJECT_DIR}}/output/final.mp4`
- `{{PROJECT_DIR}}/qc/final-overview.jpg`

## What EDITED means

Create a genuinely different, polished edit. A valid result has at least 3 meaningful edit operations across at least 2 categories: pacing, structure, framing, typography, graphics, transitions-effects, audio.

Do not perform arbitrary edits merely to satisfy a count. Every change should improve clarity, rhythm, emphasis, readability, or presentation.

The result is NOT acceptable if it is:
- the original split into shots and rejoined,
- effectively identical timing/framing with cosmetic text,
- a re-encode with minor decoration,
- random zooms/captions with no editorial purpose.

## Use Hypit as the editor

Do not reduce Hypit to a renderer for pre-cut slices.

Use native Hypit capabilities where appropriate:
- `media:Transform` for trim/retime,
- `media-track` + Frames/appearance/motion for crop, reframe, punch-ins, overlays and B-roll,
- `typography-track` for titles/callouts,
- `caption-fine` for timed captions when justified,
- audio/sound tracks when source audio exists,
- installed effects/transitions when they improve the edit,
- Film/Render for final composition.

Use `hypit vocabulary` to confirm installed syntax. Do not invent components.

## Text quality is a hard gate

Text is optional. Bad text is worse than no text.

Before adding text, inspect the underlying frames and avoid baked captions/graphics and important subjects. Any text must be readable on the actual background and visually belong to the source.

For dark or variable backgrounds use a robust treatment such as light text with dark stroke/shadow and, when needed, a dark translucent background/pill with padding. Never accept dark text on a naturally dark region. Respect safe areas and keep overlays restrained.

## Editing behavior

Act like an editor: remove weak holds/dead time, strengthen the opening when possible, vary framing purposefully, use punch-ins/reframes to emphasize meaningful moments, and restructure only when meaning remains correct. Preserve source audio when present unless there is an editorial reason to change it. If the source has no audio, do not invent "original" audio.

Do not use paid media-generation APIs/services. Reuse source/local assets and local HyperFrames rendering.

## Complete the entire job in this one run

1. Inspect the source and evidence; create more local Hypit frame/tile evidence if needed.
2. Write `edit-plan.json`.
3. Author the Hypit production.
4. Run Hypit plan/check as needed and fix all errors.
5. Render `main.svrun` locally and export `final.video` to `{{PROJECT_DIR}}/output/final.mp4`.
6. Generate `{{PROJECT_DIR}}/qc/final-overview.jpg` from the ACTUAL final render.
7. Inspect the rendered result for text contrast/readability, collisions, framing/crops, pacing, transitions/effects, and whether the video is meaningfully edited.
8. If it looks poor or too similar to the source, revise and render again.
9. Finish only when the actual final MP4 passes your visual review.

Do not ask the user to run intermediate commands and do not stop after writing source files.
