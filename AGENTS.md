# Agent instructions

## Product goal

Raeved Clipper automates a Hypit production from an existing reference video.

Normal usage:

```bash
npm run edit -- <video-path> [project-name]
```

Do not reintroduce clone-first stages, edit quotas, mandatory mini-titles, mandatory zooms, or mandatory narration.

## Follow Hypit's production model

Use the installed Hypit Skill as the source of truth for creative and technical workflow.

The durable project state is:

```text
projects/<name>/
  references/source/
    source.*
    ANALYSIS.md
    TIMELINE.md
    evidence/
  productions/main/
    BRIEF.md
    TREATMENT.md
    authors/
    recipes/
    runs/
    assets/
  output/final.mp4
```

Keep reference truth separate from target truth.

## Creative responsibility

Brief records the user's goal.

Treatment is the director's creative answer.

Do not define quality by the number of editing gestures. Choose picture, text, sound, motion, effects, and restraint based on what the Treatment needs.

Use semantic authoring when appropriate:
- Script Segments for performable passages,
- Selections for meaningful spans,
- Moments for reveals/answers/payoffs,
- semantic timing for components that should follow meaning rather than fixed seconds.

For speechless work, use wordless Segments, authored Timeline intervals, visual action, and project components where appropriate. Do not invent narration simply because the source has no audio.

## Components

Use ordinary Hypit components when their behavior fits.

When a relationship needs coordinated layout, state, or motion, create a project component rather than faking it with unrelated generic overlays.

A one-off component is valid production work.

## Cost

Do not use paid generation or speech services unless explicitly authorized.

Reuse source/local media and local rendering when they serve the Treatment.

## Done means watched

The agent must watch/listen to the actual final encoded MP4.

If the design itself is weak, revise TREATMENT.md.

If the Treatment is sound but the implementation is weak, fix the owning Source, Recipe, Run, or project component.

Do not declare completion until the final output satisfies the Brief and realizes the Treatment.
