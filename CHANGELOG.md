# Changelog

## Unreleased
Fixes from a review and a test in a real browser.
- **Typing a start time or length** in the clip settings now works ("3.5" used to turn into "3.00" as you typed); the value applies when you leave the field or press Enter.
- **Limits are enforced:** `limits.maxClips` and `limits.maxDurationMs` were documented but never checked. Every way of adding (upload, recording, duplicate, split, MIDI import) now refuses with a message when it would pass `maxTracks`, `maxClips` or `maxDurationMs`; a project already over a limit can still be edited down.
- The drum piano roll no longer hides notes outside the standard kit rows (for example from an imported file).
- Letting go of a computer key after changing octave ends the note that key started (it used to stick).
- The metronome's accent follows a change of time signature while playing.
- Written MIDI files never put a pitched track on the drum channel, however many tracks there are.
- A second Record press while the microphone is still opening is ignored; the level meter works when the page's audio starts paused; key handling no longer throws when an event's target is not an element.

## 0.1.0
First release: an embeddable audio editor and simple DAW, built the same way as the video editor.
- **Timeline** of audio and MIDI tracks on a bar-and-beat ruler: move, trim, split, duplicate, ripple delete, fades, clip gain and pan, speed, snap to clips and a tempo grid, insert or replace, undo and redo.
- **Upload** sound files (decoded in the browser, waveforms drawn from them) and `.mid` files (become MIDI tracks).
- **Record** the microphone (with input choice, level meter, count-in and overdubbing) and MIDI: a MIDI keyboard through Web MIDI, the on-screen piano, or the computer's keys.
- **Piano roll** for MIDI clips: add, move, resize, delete, velocity, quantise, transpose. Built-in instruments (piano, electric piano, organ, pluck, bass, pad, lead, bell, drum kit); hosts can add their own.
- **Mix**: track volume, pan, mute, solo, five track effects (low cut, high cut, echo, reverb, compressor), master volume, metronome.
- **Export** the mix as WAV (16, 24 or 32 bit) and the MIDI tracks as a Standard MIDI File; download and/or store through the adapter.
- Core (framework-free), React component, `<audio-editor>` web component, adapter, options, labels, CSS variables and a JSON schema for the project data.
