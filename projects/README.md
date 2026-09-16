# Clone projects

Local clone projects live here.

Create one with:

    npm run clone:init -- /absolute/path/to/reference.mp4 first-clone
    npm run clone:inspect -- first-clone

A project keeps lightweight, reusable production knowledge in Git while heavy media stays local:

    projects/first-clone/
      project.json
      reference/source.mp4        # ignored
      analysis/
        probe.json
        boundaries.json
        transcript.json           # optional
        INSPECTION.md
        ANALYSIS.md
        TIMELINE.md
      evidence/                   # ignored
      CLIPS.md
      clips.json
      production/                 # editable Hypit source; tracked
      outputs/                    # ignored

The reference is evidence. Reconstruct why edits happen, then reuse those relationships for variants and clips.
