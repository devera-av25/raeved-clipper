# Raeved Clipper

Reference-first video cloning, editing and multi-clip repurposing built around Hypit.

The faithful clone is an intermediate validation step. The required product outcome is:

    reference
       ↓
    understand
       ↓
    editable baseline
       ↓
    ├── meaningfully edited variant
    └── multiple independently edited clips

## Existing project: prepare the new workflow

For an already-created project such as `videoplayback`:

    git pull
    npm run workflow:prepare -- videoplayback
    npm run workflow:status -- videoplayback

This creates/refreshes:

    projects/videoplayback/tasks/
      01_RECONSTRUCT.md
      02_EDIT_VARIANT.md
      03_CREATE_CLIPS.md

These files are the exact Codex/Hypit authoring contracts.

## New project

    npm run clone:init -- /absolute/path/to/reference.mp4 my-project
    npm run clone:inspect -- my-project
    npm run workflow:status -- my-project

Optional transcription, when your configured Hypit transcription route supports the source language:

    npm run clone:transcribe -- my-project en
    npm run clone:inspect -- my-project

## Stage 1 - reconstruction baseline

In Codex, invoke the Hypit Skill and tell it to follow:

    projects/my-project/tasks/01_RECONSTRUCT.md

Required authored run:

    projects/my-project/production/clone.svrun

Validate and render:

    npm run clone:plan -- my-project
    npm run clone:render -- my-project

The render command automatically exports:

    projects/my-project/outputs/clone.mp4

The baseline exists to validate understanding. Do not treat it as the final edited deliverable.

## Stage 2 - creative edited variant

In Codex/Hypit:

    Follow projects/my-project/tasks/02_EDIT_VARIANT.md exactly.
    Use the existing analysis and clone as the baseline.
    Do not stop at a faithful reconstruction.

Required files:

    projects/my-project/EDIT_PLAN.md
    projects/my-project/production/edited.svml
    projects/my-project/production/edited.svrun

Then:

    npm run edit:plan -- my-project
    npm run edit:render -- my-project

The render command automatically exports:

    projects/my-project/outputs/edited.mp4

Open on macOS:

    open projects/my-project/outputs/edited.mp4

## Stage 3 - multiple independently edited clips

In Codex/Hypit:

    Follow projects/my-project/tasks/03_CREATE_CLIPS.md exactly.
    Select useful standalone moments and author each as an independent edit.
    Do not create raw start/end slices as final clips.

Expected files:

    projects/my-project/CLIPS.md
    projects/my-project/clips.json
    projects/my-project/production/clips/<clip-id>.svml
    projects/my-project/production/clips/<clip-id>.svrun

Optional evidence cuts from the chosen source ranges:

    npm run clone:candidates -- my-project

Those are review evidence only.

Plan every authored clip:

    npm run clips:plan -- my-project

Render and automatically export every clip:

    npm run clips:render -- my-project

Outputs:

    projects/my-project/outputs/clips/<clip-id>.mp4

On macOS:

    open projects/my-project/outputs/clips

## Check progress at any time

    npm run workflow:status -- my-project

It reports whether inspection, baseline, edited variant and clip runs/MP4s exist and tells you which agent task is next.

## Commands

    npm run workflow:prepare -- <project>
    npm run workflow:status -- <project>

    npm run clone:init -- <video> [project]
    npm run clone:inspect -- <project>
    npm run clone:transcribe -- <project> <language>
    npm run clone:candidates -- <project>
    npm run clone:plan -- <project>
    npm run clone:render -- <project>

    npm run edit:plan -- <project>
    npm run edit:render -- <project>

    npm run clips:plan -- <project>
    npm run clips:render -- <project>

## Important division of responsibility

The npm commands handle deterministic local inspection, validation, rendering and exporting.

The creative reconstruction/editing step is performed by Codex (or another coding agent) using the Hypit Skill and the task files. Raeved Clipper does not pretend ordinary Node scripts can make semantic editorial decisions by themselves.

## Cost policy

- No automatic paid model/API fallback.
- Prefer existing/reference/local media.
- Local Hypit/FFmpeg/HyperFrames for inspection and rendering.
- Any paid generation service must be deliberately authorized.

## Local Hypit runtime

The existing HyperFrames compatibility workaround remains intact.

If the renderer reports missing `@hypit/*` or `@hyperframes/*` packages:

    npm run prepare:hyperframes
    npm run link:hypit-internals
    npm run programs:up

Then retry the relevant plan/render command.
