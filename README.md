# Raved Clipper

Local-first, AI-assisted short-form video production built around Hypit.

The goal is to reuse the AI subscriptions you already have for planning and image creation, while keeping the actual clip assembly, rendering, and eventually voice generation local whenever practical.

## v0 scope

This first version intentionally starts small:

- Hypit as the composition/rendering layer.
- Local HyperFrames and local media providers only.
- A 10-second portrait demo that does not call a paid generation API.
- Assets are normal project files, so images made in ChatGPT or Antigravity can simply be dropped into the repo.
- Voice is kept behind a separate local step. The first recommended Filipino-capable candidate is MOSS-TTS v1.5 / Local-Transformer v1.5.
- No automatic paid API fallback.

## Requirements

- Node.js 22.15 or newer.
- npm.
- A local browser/media environment supported by Hypit.
- Optional later: Python/local TTS tooling.

## Quick start

    ./scripts/check-env.sh
    npm install
    npm run check
    npm run plan
    npm run render:demo

The demo source is in src/demo.svml. Replace assets/images/demo-card.svg with a real portrait image once the local render works.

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
