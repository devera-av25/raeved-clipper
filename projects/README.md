# Clone/edit projects

Each project progresses through three authored stages:

1. reconstruction baseline,
2. creative edited variant,
3. multiple independently edited clips.

Example:

    projects/my-project/
      project.json
      reference/source.mp4             # ignored
      evidence/                        # ignored
      analysis/
        probe.json
        boundaries.json
        INSPECTION.md
        ANALYSIS.md
        TIMELINE.md
      tasks/
        01_RECONSTRUCT.md
        02_EDIT_VARIANT.md
        03_CREATE_CLIPS.md
      EDIT_PLAN.md
      CLIPS.md
      clips.json
      production/
        clone.svml
        clone.svrun
        edited.svml
        edited.svrun
        clips/
          clip-01.svml
          clip-01.svrun
      outputs/                         # ignored
        clone.mp4
        edited.mp4
        clips/
          clip-01.mp4

The baseline clone validates understanding. The edited variant and independently edited clips are the actual repurposing deliverables.

Prepare task files for an existing project:

    npm run workflow:prepare -- my-project

Check progress:

    npm run workflow:status -- my-project
