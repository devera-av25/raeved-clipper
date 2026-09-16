# Raeved Clipper

Reference-first video cloning and repurposing built around Hypit.

The goal is to turn an existing video into an understood, editable Hypit production that can be re-cut, restyled, adapted and split into multiple independently edited clips while keeping inspection and rendering local whenever practical.

## Current scope

The active milestone is the real reference-clone workflow:

- local reference video as the source of truth,
- Hypit media inspection for metadata, boundaries and frame evidence,
- Codex + Hypit Skill for understanding the editing relationships,
- editable Hypit reconstruction under a per-project production directory,
- edited variants from that reconstruction,
- multiple independently edited clips from the same analyzed source,
- no automatic paid generation fallback.

### Start a clone project

    npm run clone:init -- /absolute/path/to/reference.mp4 first-clone
    npm run clone:inspect -- first-clone

Optional timed speech evidence, once transcription is configured:

    npm run clone:transcribe -- first-clone en
    npm run clone:inspect -- first-clone

After analysis, proposed source passages go in `projects/first-clone/clips.json`. Materialize time-labeled review copies with:

    npm run clone:candidates -- first-clone

Those candidate cuts are evidence only. Final clips should be rebuilt as edits under `production/`.

See `docs/architecture.md` and `projects/README.md`.

## Requirements

- Node.js 22.15 or newer.
- npm.
- A local browser/media environment supported by Hypit. The bootstrap script installs Hypit's pinned HyperFrames package and prepares its managed browser.
- Optional later: Python/local TTS tooling.

## Quick start

    ./scripts/bootstrap.sh
    npm run check
    npm run plan
    npm run render:demo

The demo source is in src/demo.svml. Replace assets/images/demo-card.png with a real portrait image once the local render works.

## Project layout

    assets/
      images/        supplied/generated image assets
      audio/         voice/music assets
    docs/
      architecture.md
      voice.md
    scripts/
      check-env.sh
      bootstrap.sh
    src/
      demo.svml
      demo.svrun
      recipes.svs
    hypit.runtime.json

## Cost policy

The default project must remain runnable without paid model APIs.

Codex or Antigravity may help author/edit the workflow using the subscriptions available to the developer. Images can be generated in those subscribed products and saved as ordinary assets. Hypit should use local providers unless a paid provider is deliberately added later.

Any future paid image, video, voice, or LLM provider must be opt-in and documented separately.

## Current limitation

ChatGPT and Antigravity subscription access is not the same as API access. For v0, images created through those subscribed apps are imported as files rather than requested automatically by Hypit.

See docs/architecture.md for the intended pipeline and docs/voice.md for the local TTS direction.


## HyperFrames local runtime

Hypit's local renderer uses an exact machine-level HyperFrames package rather than treating it as an ordinary project dependency.

If preflight reports:

    MANAGED_PROGRAM_DOWN: hyperframes.local is not usable: cannot locate installed package hyperframes

run:

    npm run prepare:hyperframes
    npm run programs:up
    npm run plan

The pinned version for Hypit 0.1.10 is hyperframes 0.7.101.


## Hypit 0.1.10 local-render compatibility

Hypit 0.1.10 spawns child processes for local HyperFrames rendering that do not inherit the parent CLI's custom module resolution hooks. As a result, the child worker needs:
- internal `@hypit/*` package folders (shipped inside `node_modules/@hypit/hypit/packages`)
- machine-installed `@hyperframes/*` packages (like `@hyperframes/engine`, prepared in Hypit's host package cache)

to be resolvable in `node_modules`.

This project runs `scripts/link-hypit-internals.mjs` during `npm install` and `npm run prepare:hyperframes` to expose both `@hypit/*` and `@hyperframes/*` under `node_modules`.

If a render reports `ERR_MODULE_NOT_FOUND` for an internal `@hypit/*` or `@hyperframes/*` package, run:

    npm run link:hypit-internals
    npm run render:demo
