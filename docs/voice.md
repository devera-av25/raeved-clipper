# Local voice direction

Voice generation should remain separate from Hypit. The TTS step produces a WAV file; Hypit consumes that file.

## Recommended Filipino-capable candidate

MOSS-TTS v1.5 and MOSS-TTS-Local-Transformer-v1.5 explicitly document Tagalog support.

Upstream:
- https://github.com/OpenMOSS/MOSS-TTS
- https://huggingface.co/OpenMOSS-Team/MOSS-TTS-v1.5
- https://huggingface.co/OpenMOSS-Team/MOSS-TTS-Local-Transformer-v1.5

MOSS-TTS-Nano is intentionally not the default here. Its current documented language list does not include Tagalog.

## Why voice is not installed by bootstrap yet

The Tagalog-capable MOSS models are substantially heavier than the tiny Nano model, and the best local backend depends on the developer machine. The base video renderer should work independently of that choice.

The first integration target is:

    text
      -> local MOSS TTS
      -> assets/audio/voice.wav
      -> Hypit audio track
      -> local WhisperX alignment
      -> captions

## Voice safety / consistency

Use only a voice you have the right to synthesize or clone. Keep personal/reference recordings out of git by default.

For a recurring fictional character, prefer a consistent synthetic reference voice that is intentionally created for the project instead of cloning an unrelated real person.

## Next implementation

After the local demo renders, add one script that:
1. accepts dialogue text;
2. invokes the selected local MOSS backend;
3. writes assets/audio/voice.wav;
4. fails clearly if the local model/server is unavailable;
5. never silently falls back to a paid API.
