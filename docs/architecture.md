# Architecture

## Target pipeline

    Codex / Antigravity
            |
            | authors/edits project files
            v
    +-----------------------+
    |   Raved Clipper       |
    |   Hypit composition   |
    +-----------------------+
       |        |        |
       |        |        +--> captions / graphics / effects
       |        +-----------> local voice WAV
       +--------------------> supplied images/video
                |
                v
       local HyperFrames/media
                |
                v
             final MP4

## Cost boundary

The repository defaults to local providers. There is no HypiHub, OpenAI API, Gemini API, ElevenLabs API, Seedance API, or other metered generation provider in hypit.runtime.json.

Subscription products such as ChatGPT/Codex and Antigravity can still be used interactively to plan the clip or generate images. Those images enter this project as ordinary files.

## Milestones

### v0: local render baseline

Prove that a portrait Hypit composition can check, plan, and render without a generation API.

### v1: local voice asset

Add a local TTS command that creates assets/audio/voice.wav, then place that audio on the Hypit timeline.

### v2: speech alignment and captions

Enable local WhisperX, align voice audio, and generate word-synchronized captions.

### v3: reusable short template

Create a reusable episode format with:
- portrait visual layout
- character/reference image
- voice
- caption styling
- motion/zoom
- sound effects/music
- repeatable per-episode inputs

### v4: optional selective generation

Only after the local pipeline is stable, add optional model providers for shots that truly require generated motion/video. Paid providers must remain opt-in.
