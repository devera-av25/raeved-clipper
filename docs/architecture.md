# Architecture

## Product direction

Raeved Clipper has one product output: a polished edited video.

It does not spend an agent pass reproducing the source as a faithful clone.

```text
source video
  |
  | deterministic local inspection
  v
analysis evidence
  |
  | one Codex non-interactive run
  v
edit plan + Hypit production
  |
  | native Hypit edit graph
  v
local render
  |
  | actual rendered-frame QC
  v
revision if needed
  |
  v
validated final.mp4
```

## Responsibility boundary

### Node orchestrator

Owns:
- canonical directories,
- manifest/schema,
- source admission,
- deterministic probe/boundary/overview evidence,
- Codex invocation,
- post-run validation.

It does not make semantic editing decisions.

### Codex editing agent

Owns:
- interpreting the source,
- deciding what to change,
- authoring native Hypit edits,
- local rendering,
- rendered-output inspection,
- revision when quality is weak.

### Hypit

Owns the audiovisual edit graph:
- media transforms,
- timeline/media tracks,
- spatial framing,
- typography/captions,
- sound/audio tracks,
- effects/components,
- Film composition,
- render output.

## Quality gates

A job cannot pass merely because an MP4 exists.

Validation checks:
- `raeved.edit-plan@1`,
- at least three edit operations,
- at least two editorial categories,
- at least two native Hypit editing families,
- explicit contrast protection whenever authored text is present,
- valid rendered video,
- completed agent visual QC.

The agent also reviews the rendered frame grid and must revise unreadable text, poor placement, broken crops, weak pacing, or a near-copy result before finishing.
