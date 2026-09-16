# Agent instructions

## Product goal

Raeved Clipper produces an edited video from an existing video.

The primary deliverable is the edited output. Do not create a faithful clone as a required intermediate artifact.

Normal usage:

```bash
npm run edit -- <video-path> [project-name]
```

Do not reintroduce a manual prompt-by-prompt workflow.

## Canonical project layout

Every job must use:

```text
projects/<name>/
  job.json
  input/source.<ext>
  analysis/
  edit-plan.json
  production/main.svml
  production/main.svrun
  qc/
  output/final.mp4
  agent/
```

Do not invent parallel input/output folders.

## Hypit editing requirement

Hypit is the editing system, not only the renderer.

Use native Hypit capabilities where appropriate:
- media transforms for trim/retime,
- media tracks + Frames for crop/reframe/punch-ins/B-roll/overlays,
- typography/caption tracks for authored readable text,
- audio/sound tracks when audio exists,
- effects/transitions when useful,
- Film/Render for final composition.

Use installed vocabulary rather than inventing syntax.

A source split into multiple pieces and rejoined with the same presentation is not an edited deliverable.

## Editorial quality

The structured edit plan must contain at least three meaningful operations across at least two categories.

Operations must have editorial purpose. Do not add effects merely to satisfy counts.

Text is optional. Bad text is worse than no text.

When text is used:
- inspect the actual underlying/rendered frame,
- avoid baked captions/graphics,
- use explicit high contrast,
- use stroke/shadow/background protection where needed,
- respect safe zones and important subjects,
- keep the visual language coherent with the source.

Dark text on dark imagery is a hard failure.

## Complete-job behavior

The editing agent must:
1. inspect the source,
2. author the edit,
3. render it,
4. inspect the actual rendered result,
5. revise weak output,
6. leave `output/final.mp4` ready.

Do not ask the user to run intermediate commands.

## Cost/runtime

Do not call paid media-generation APIs unless explicitly authorized.

Use Codex for authoring and local Hypit/FFmpeg/HyperFrames for inspection/rendering.

Do not replace or simplify the existing HyperFrames compatibility workaround unless a specific runtime failure requires it.
