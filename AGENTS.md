# Agent instructions

## Product goal

Raeved Clipper produces a visibly authored edited video from an existing video.

The primary deliverable is the edited output. Do not create a faithful clone as a required intermediate artifact.

Normal usage:

```bash
npm run edit -- <video-path> [project-name]
```

Do not reintroduce a manual prompt-by-prompt workflow.

## Edit profile

Always read the job's `profile.json`.

The default creator profile intentionally requires more than a minimal cleanup pass:
- animated mini-titles/callouts,
- purposeful motion accents,
- stronger pacing/framing decisions,
- local narration for silent sources,
- rendered-output visual QC.

Do not silently weaken the profile just to make validation easier.

## Canonical project layout

Every job must use:

```text
projects/<name>/
  job.json
  profile.json
  input/source.<ext>
  analysis/
  edit-plan.json
  production/main.svml
  production/main.svrun
  production/narration.txt   # when used
  production/narration.wav   # generated asset
  qc/
  output/final.mp4
  agent/
```

## Hypit editing requirement

Hypit is the editing system, not only the renderer.

Use native Hypit capabilities where appropriate:
- media transforms for trim/retime,
- media tracks + Frames for crop/reframe/punch-ins/B-roll/overlays,
- typography for animated mini-titles/callouts,
- captions where appropriate,
- audio/sound tracks for source audio/local narration,
- effects/transitions when useful,
- Film/Render for final composition.

Use installed vocabulary rather than inventing syntax.

A source split into pieces and rejoined with nearly identical presentation is not an edited deliverable.

## Narration

When the profile requires narration, use the repo's local helper rather than a paid provider:

```bash
node scripts/narrate-local.mjs --text-file <text-file> --to <output.wav>
```

Keep narration editorial and short. Use it for a hook, bridge, context, explanation or payoff, not to describe every visible action.

## Editorial quality

Follow the operation/category minimums in `profile.json`.

Mini-titles must add meaning and use animation/motion. They are not static stickers.

When text is used:
- inspect the actual underlying/rendered frame,
- avoid baked captions/graphics,
- use explicit high contrast,
- use stroke/shadow/background protection where needed,
- respect safe zones and important subjects,
- keep the visual language coherent.

Dark text on dark imagery is a hard failure.

## Complete-job behavior

The editing agent must:
1. inspect the source,
2. design the edit from the profile,
3. author the Hypit production,
4. generate local narration when required,
5. render it,
6. inspect the actual rendered result,
7. revise weak output,
8. leave `output/final.mp4` ready.

Do not ask the user to run intermediate commands.

## Cost/runtime

Do not call paid media-generation APIs unless explicitly authorized.

Use Codex for authoring and local Hypit/FFmpeg/HyperFrames for inspection/rendering.

Do not replace or simplify the existing HyperFrames compatibility workaround unless a specific runtime failure requires it.
