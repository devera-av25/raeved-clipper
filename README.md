# Raeved Clipper

Automated reference-to-edited-video pipeline built around **Codex + Hypit**, following Hypit's own production model instead of a custom editing checklist.

Normal usage is still one command:

```bash
npm run edit -- assets/reference/sample-video.mp4 sample-video
```

## What the pipeline does

```text
reference video
   ↓
Hypit media evidence
   ↓
reference ANALYSIS.md + TIMELINE.md
   ↓
production BRIEF.md
   ↓
director TREATMENT.md
   ↓
Hypit Author Source / Recipes / Runs
   ↓
semantic Timeline + components
   ↓
render
   ↓
watch/listen to final MP4
   ↓
revise Treatment or implementation if needed
   ↓
projects/<name>/output/final.mp4
```

There is no faithful-clone stage and no required list of titles, zooms, effects, or narration.

## Why this structure

Hypit's production prior is semantic:

- reference seconds locate evidence,
- Script Segments describe performable passages,
- Selections describe meaningful spans,
- Moments describe meaningful events,
- components decide how those meanings appear,
- Brief records the user's goal,
- Treatment is the director's creative answer.

That means a title appears because it helps an idea land, B-roll covers an explanation because it supports that explanation, and a reveal/effect/sound can share a Moment because they serve the same payoff.

The pipeline does not force decoration merely to prove that editing happened.

## Run

```bash
npm run edit -- <video-path> [project-name]
```

Example:

```bash
npm run edit -- assets/reference/sample-video.mp4 sample-video --force
```

Use `--force` when replacing a project created by the previous workflow.

Final deliverable:

```text
projects/sample-video/output/final.mp4
```

## Hypit-native project layout

```text
projects/<name>/
├── job.json
├── references/
│   └── source/
│       ├── source.mp4
│       ├── ANALYSIS.md
│       ├── TIMELINE.md
│       ├── probe.json
│       ├── boundaries.json
│       └── evidence/
│           └── overview.jpg
├── productions/
│   └── main/
│       ├── BRIEF.md
│       ├── TREATMENT.md
│       ├── authors/
│       ├── recipes/
│       ├── runs/
│       ├── assets/
│       └── PROGRESS.md        # optional while work is in progress
├── output/
│   └── final.mp4
└── agent/
    ├── prompt.md
    └── result.json
```

This mirrors Hypit's recommended separation of **reference truth** from **target truth**.

## Editing philosophy

The agent is expected to use the installed Hypit Skill and choose the right production abstractions for the Treatment:

- Performance
- Media / B-roll
- Caption
- Typography
- MG
- Effects
- Sound / Audio
- project components for coordinated layout/state/motion

No one system is mandatory.

For spoken work, semantic authoring through Script + Selections + Moments is preferred. For speechless work, wordless Segments, authored Timeline intervals, visual action, and components can carry the piece without inventing narration.

## Quality gate

The validator does not count effects.

Instead it checks that:
- the reference Analysis and Timeline were actually developed,
- the production Treatment was actually developed,
- Author Source and Run files exist,
- the final MP4 exists and probes correctly,
- the agent reports that it watched/listened to the final encoded file,
- the final output satisfies the Brief and realizes the Treatment.

This follows Hypit's own principle: **done means watched**.

## Cost

Paid generation or speech services are not used unless explicitly authorized.

The agent may reuse source/local media, build local project components, and use local HyperFrames rendering.

## Local runtime repair

The existing HyperFrames compatibility workaround remains intact.

If rendering reports missing Hypit/HyperFrames internals:

```bash
npm run prepare:hyperframes
npm run link:hypit-internals
npm run programs:up
```

Then rerun the edit pipeline.
