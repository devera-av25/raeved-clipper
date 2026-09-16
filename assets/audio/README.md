# Audio assets

Generated voice files belong here during local work.

The default gitignore excludes WAV/MP3/M4A files so generated or personal reference voices are not accidentally committed.

Planned convention:

- voice.wav: synthesized dialogue for the current clip
- reference.wav: optional voice-cloning reference that should normally remain local/private
- music.*: supplied music when licensing permits

Hypit should consume audio files as ordinary assets. Voice generation stays a separate replaceable step.
