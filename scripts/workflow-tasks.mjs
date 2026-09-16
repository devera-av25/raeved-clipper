import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

export async function writeWorkflowTasks(projectDirectory, name) {
  const tasks = resolve(projectDirectory, "tasks");
  await mkdir(tasks, { recursive: true });

  const reconstruct = `# 01 - Reconstruct reference baseline

Use the Hypit Skill.

Project: ${name}

## Inputs

- \`reference/source.*\`
- \`analysis/INSPECTION.md\`
- \`analysis/probe.json\`
- \`analysis/boundaries.json\`
- \`evidence/overview.jpg\`
- optional \`analysis/transcript.json\`

## Goal

Understand the reference and rebuild a faithful editable Hypit baseline.

The faithful clone is an intermediate validation artifact, not the final product.

## Required work

1. Watch the complete source, not only sampled evidence.
2. Fill \`analysis/ANALYSIS.md\` with the whole-piece model and recurring edit systems.
3. Fill \`analysis/TIMELINE.md\` with time-locatable behavior plus why each meaningful edit happens.
4. Reconstruct the baseline under \`production/\`.
5. Required run: \`production/clone.svrun\`.
6. Reuse source media whenever practical. Do not use paid generation services.
7. Preserve source audio when it exists and is relevant.
8. Document baked-in elements that cannot honestly be made editable from the source alone.

## Acceptance

The baseline should be close enough to the reference to prove the source was understood and can be addressed as an editable Hypit production.

Do not stop the overall workflow here. After baseline validation, continue with task 02.
`;

  const edited = `# 02 - Create a genuinely edited variant

Use the Hypit Skill.

Project: ${name}

## Inputs

- original reference video
- \`analysis/ANALYSIS.md\`
- \`analysis/TIMELINE.md\`
- the existing editable baseline under \`production/\`

## Goal

Create a meaningfully different edited version using the same understood source material.

This is NOT another faithful clone and NOT a simple re-encode.

## Required outputs

- \`EDIT_PLAN.md\`
- \`production/edited.svml\`
- \`production/edited.svrun\`

Additional styles/components are allowed when useful.

## Editorial requirements

Make deliberate editorial decisions without requiring the user to prescribe every cut.

Where the source allows it, change at least three meaningful categories such as:

- pacing: trim weak holds, compress repetition, change shot duration, reorder when meaning remains correct
- framing: crop, reframe, punch-in, zoom or motion emphasis
- text: add genuinely editable titles, emphasis text, captions or labels when useful
- graphics: add or redesign overlays, callouts, progress, emphasis or CTA treatment
- transitions/effects: use purposeful transitions or visual emphasis rather than copying every source transition
- structure: strengthen the hook, setup, reveal, payoff or ending using available source material
- sound: preserve/rework source audio when present; add music/SFX only from supplied/local assets unless the user explicitly authorizes generation

Do not claim baked captions or graphics were extracted into editable components if they remain pixels in source footage. If baked elements limit the redesign, document that in EDIT_PLAN.md and work around them honestly.

## Hard rejection criteria

The edited variant is NOT acceptable if it merely:

- splits the original into named shots and rejoins them unchanged
- preserves effectively identical timing, framing and presentation
- only changes encoding/container details
- calls a faithful reconstruction an "edited version"

## Cost policy

Do not use paid generation services or APIs unless explicitly authorized.

## Acceptance

\`edited.svrun\` must render a visibly/editorially distinct version whose changes are documented in \`EDIT_PLAN.md\`.
`;

  const clips = `# 03 - Create multiple independently edited clips

Use the Hypit Skill.

Project: ${name}

## Inputs

- original reference video
- \`analysis/ANALYSIS.md\`
- \`analysis/TIMELINE.md\`
- \`EDIT_PLAN.md\`
- existing baseline and edited production files

## Goal

Find useful standalone moments in the source and turn them into multiple actual edits.

Do not create arbitrary equal-duration slices.

## Required outputs

1. Update \`CLIPS.md\` with the selection rationale and editing approach.
2. Update \`clips.json\` with source evidence ranges.
3. Create one independent Hypit source/run pair per final clip under:
   \`production/clips/<clip-id>.svml\`
   \`production/clips/<clip-id>.svrun\`

Target 2-4 clips when the material genuinely supports them. Do not invent filler just to hit a count.

## Each clip must be independently edited

A final clip should make its own decisions about:

- opening hook
- start/end points
- pacing and dead-space removal
- crop/reframe for its destination
- punch-ins/zoom/motion emphasis
- readable editable text/captions/graphics when useful
- B-roll/overlays when available and useful
- ending/payoff/CTA where appropriate
- audio treatment when source audio exists

A source range in \`clips.json\` is evidence only. A final clip may reorder or omit parts inside the selected material when meaning stays accurate.

## Hard rejection criteria

A final clip is NOT acceptable if it is only:

- a raw start/end trim
- an exported candidate evidence cut
- the same visual treatment as the original with no independent editing decisions

## Cost policy

Reuse local/reference media first. Do not use paid generation services or APIs unless explicitly authorized.

## Acceptance

Each \`production/clips/*.svrun\` must represent a standalone edited deliverable, not merely a sliced interval.
`;

  await Promise.all([
    writeFile(resolve(tasks, "01_RECONSTRUCT.md"), reconstruct, "utf8"),
    writeFile(resolve(tasks, "02_EDIT_VARIANT.md"), edited, "utf8"),
    writeFile(resolve(tasks, "03_CREATE_CLIPS.md"), clips, "utf8"),
  ]);

  return tasks;
}
