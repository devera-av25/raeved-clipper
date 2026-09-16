# Raeved Clipper creator edit

Use the installed Hypit Skill. You are the editing agent for **{{PROJECT_NAME}}**.

This is a production editing task, NOT a cloning task. The final result should visibly feel like a human editor added production value.

## Fixed job contract

Project: `{{PROJECT_DIR}}`

Read:
- `{{PROJECT_DIR}}/profile.json` — mandatory edit profile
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
- any needed `.svs`, assets, or local components under `production/`

Required final outputs:
- `{{PROJECT_DIR}}/output/final.mp4`
- `{{PROJECT_DIR}}/qc/final-overview.jpg`

## Follow the profile, not a generic minimum

The job's `profile.json` defines the required editing intensity and signature.

For the default creator profile, that means the finished piece should contain a restrained but clearly visible editorial layer, including:
- multiple short animated mini-titles or callouts,
- multiple purposeful motion accents such as punch-ins, reframes, animated title entry/exit, or content-driven transitions,
- stronger pacing decisions,
- narration when required by the profile.

Do not satisfy these mechanically. Each signature element must clarify, structure, emphasize, or improve the source.

## Mini-titles

Mini-titles are short editorial beats, usually 1–6 words. Use them for section labels, context, hook/reveal emphasis, or transitions between ideas.

They must:
- add meaning instead of restating obvious baked text,
- use `typography-track` or another appropriate native Hypit text system,
- animate in/out or otherwise have purposeful motion,
- use strong contrast protection,
- avoid important subjects and baked captions,
- look visually consistent across the piece.

For a ~30–40 second video, a few well-spaced mini-titles are usually more effective than constant text.

## Narration

Read the profile's narration rules.

If narration is required or clearly helpful, write a short narration script under:
`{{PROJECT_DIR}}/production/narration.txt`

For zero-cost local narration on this Mac, generate the audio with:

`node scripts/narrate-local.mjs --text-file {{PROJECT_DIR}}/production/narration.txt --to {{PROJECT_DIR}}/production/narration.wav`

Then author that WAV into Hypit using native media normalization + audio track/sound composition. Keep narration concise: hook, bridge, explanation, or payoff. Do not describe what the viewer can already plainly see.

If the source already has useful audio, preserve it and only add narration where it genuinely improves the edit.

Do not use a paid speech provider.

## Use Hypit as the editor

Do not reduce Hypit to a renderer for pre-cut slices.

Use native capabilities where appropriate:
- `media:Transform` for trim/retime,
- `media-track` + Frames/appearance/motion for crop, reframe, punch-ins, overlays and B-roll,
- `typography-track` for animated titles/callouts,
- `caption-fine` for timed captions when justified,
- audio/sound tracks for source audio, local narration, music or SFX when locally available,
- installed effects/transitions when they improve the edit,
- Film/Render for final composition.

Use `hypit vocabulary` to confirm installed syntax. Do not invent components.

## What EDITED means

The result must make the required number of meaningful operations/categories from `profile.json`.

It is NOT acceptable if it is:
- the original split and rejoined,
- effectively identical timing/framing with cosmetic text,
- a re-encode with minor decoration,
- random effects,
- mini-titles added as static stickers,
- narration pasted over the entire video without editorial purpose.

## Text quality is a hard gate

Before adding text, inspect the underlying frames and avoid baked captions/graphics and important subjects.

Any authored text must be readable on the actual rendered background. Use explicit fill and robust contrast protection such as stroke, shadow, and/or a translucent background/pill. Never accept dark-on-dark text. Respect safe areas.

## Complete the entire job in this one run

1. Inspect the source and evidence; make more local Hypit evidence if needed.
2. Read `profile.json` and design the edit around its signature requirements.
3. Write `edit-plan.json`, including explicit mini-title, motion-accent, and narration plans.
4. Author the Hypit production.
5. Generate local narration when required.
6. Run Hypit plan/check as needed and fix all errors.
7. Render `main.svrun` locally and export `final.video` to `{{PROJECT_DIR}}/output/final.mp4`.
8. Generate `{{PROJECT_DIR}}/qc/final-overview.jpg` from the ACTUAL final render.
9. Inspect the actual render for title animation/readability, narration timing/mix, framing, pacing, transitions/effects, and whether the edit feels visibly authored.
10. If it still feels merely "edited on paper," revise and render again.
11. Finish only when the actual MP4 passes visual/editorial review.

Do not ask the user to run intermediate commands and do not stop after writing source files.
