# Agent instructions

## Project goal

Raved Clipper is a local-first short-form video pipeline. Prefer reusable templates and ordinary media assets over repeated paid generation calls.

## Default rules

1. Do not add or call a paid model API unless the user explicitly asks for it.
2. Prefer Hypit local providers for rendering/media work.
3. Treat images created with ChatGPT or Antigravity subscriptions as supplied project assets unless API access is explicitly configured.
4. Keep generated/runtime data out of git.
5. Keep the video format portrait-first for Shorts/Reels/TikTok unless a task says otherwise.
6. Build reusable compositions rather than one-off hard-coded videos.
7. Keep voice generation replaceable behind an asset boundary. Hypit should consume the resulting WAV/audio file without depending on one TTS vendor.
8. Before adding a model/service, document whether it is local, subscription-backed, free-tier, or metered.

## Current milestone

Make the local Hypit demo render reliably first. Then add a voice-enabled clip, then caption alignment, then reusable episode templates.

## Voice note

Do not select MOSS-TTS-Nano for Tagalog by default. Its current documented language list does not include Tagalog. MOSS-TTS v1.5 and MOSS-TTS-Local-Transformer-v1.5 explicitly include Tagalog.
