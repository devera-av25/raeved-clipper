# Hypit-native reference edit

Use the installed Hypit Skill as the primary production method.

Project: **{{PROJECT_NAME}}**

Reference archive:
- `{{REFERENCE_DIR}}/source.*`
- `{{REFERENCE_DIR}}/probe.json`
- `{{REFERENCE_DIR}}/boundaries.json`
- `{{REFERENCE_DIR}}/evidence/overview.jpg`
- `{{REFERENCE_DIR}}/ANALYSIS.md`
- `{{REFERENCE_DIR}}/TIMELINE.md`

Target production:
- `{{PRODUCTION_DIR}}/BRIEF.md`
- `{{PRODUCTION_DIR}}/TREATMENT.md`
- `{{PRODUCTION_DIR}}/authors/`
- `{{PRODUCTION_DIR}}/recipes/`
- `{{PRODUCTION_DIR}}/runs/`
- `{{PRODUCTION_DIR}}/assets/`

Source duration: {{SOURCE_DURATION}} seconds
Source has audio: {{SOURCE_HAS_AUDIO}}

Final viewing deliverable:
- `{{PROJECT_DIR}}/output/final.mp4`

## Work the way Hypit is structured

Do not follow a checklist of titles, zooms, effects, or narration.

First understand the reference as Hypit expects:
- watch the full video,
- inspect frames/ranges at whatever density is useful,
- update `ANALYSIS.md` with the whole-piece model,
- update `TIMELINE.md` with time-locatable behavior and what each change accomplishes.

Then read `BRIEF.md` and write `TREATMENT.md` as the director's creative answer.

Let the Treatment decide the actual systems the target needs: Performance, Media/B-roll, Caption, Typography, MG, Effects, Sound, narration, project components, or restraint. Nothing is mandatory merely to make the edit look busy.

## Semantic authoring

Use Hypit's strong production prior: give semantics to the timeline rather than turning seconds into a pile of effects.

Where speech or narration exists or is created:
- keep one formal `<script>` in Author Source,
- use Segments for performable passages,
- use Selections for meaningful spans such as explanations/comparisons,
- use Moments for events such as answers/reveals/payoffs,
- attach picture, Caption, Typography, MG, Effect and Audio behavior to those meanings where appropriate.

Where the reference is speechless, use wordless Segments, authored Timeline intervals, visual actions and project components as appropriate. Do not invent narration just because the source is silent. Add narration only if the Treatment genuinely benefits from it.

A title should appear because it serves an idea. A reveal should land because it answers something. B-roll should cover the explanation it supports. A sound should reinforce a handoff or payoff. Motion should express a relationship, not satisfy an effect quota.

## Components

Use existing Hypit components when their behavior fits.

When a relationship needs coordinated layout/state/motion that ordinary peer Tracks do not express well, create a project component. A one-off scene is valid production work. Keep component boundaries around shared behavior rather than forcing everything into generic overlays.

Use `hypit vocabulary` and the Hypit Skill references for installed syntax. Do not invent package APIs.

## Reference versus target

Reference source time is evidence, not the target's editing clock.

Preserve useful expressive relationships, but redesign forms that do not fit the target. The target Timeline and components should express the Treatment.

Reuse the supplied source material when it serves the production. Do not create a faithful clone first.

## Cost

Do not use paid generation or speech services unless explicitly authorized.

Local tools, existing media, project components, HyperFrames rendering, and zero-cost local processing are allowed. A local narration tool may be used only if narration belongs in the Treatment and its actual result sounds suitable.

## Finish the full production in this run

1. Understand the full reference and update its Analysis/Timeline.
2. Write a specific Treatment from the Brief.
3. Author the production under `authors/`, `recipes/`, and `runs/`.
4. Use Script/semantic time and project components when they make the relationships more robust.
5. Plan/check the intended Run and fix authoring errors.
6. Render locally and export the final video to `{{PROJECT_DIR}}/output/final.mp4`.
7. Watch/listen to the actual final deliverable, not only the source files or plan.
8. Compare it against BRIEF.md and TREATMENT.md.
9. If the design itself is weak, revise Treatment. If the design is sound but the implementation is weak, repair the owning Source/Recipe/component.
10. Render and review again until the delivered MP4 realizes the Treatment convincingly.

Do not ask the user to run intermediate commands. Done means the final encoded file has been watched and judged against the Brief and Treatment.
