# SoundWave — Browser-Based Audio Editing Studio

**JIT ACM 15 Days Dev Challenge 2026** · Web Development · Intermediate–Advanced

SoundWave is a single-recording workspace for examining audio in the browser. Import a recording you own, inspect its sample envelope and listen from a precise point on the timeline. The source file stays on your device and is never rewritten.

## Table of contents

- [Overview and problem statement](#overview-and-problem-statement)
- [Objectives and functionality](#objectives-and-functionality)
- [Installation](#installation)
- [Using the studio](#using-the-studio)
- [Example inspection](#example-inspection)
- [Formats and browser behavior](#formats-and-browser-behavior)
- [Technology and architecture](#technology-and-architecture)
- [Directory structure](#directory-structure)
- [Decoding and metadata](#decoding-and-metadata)
- [Waveform rendering](#waveform-rendering)
- [Playback synchronization](#playback-synchronization)
- [Privacy and resource management](#privacy-and-resource-management)
- [Design system](#design-system)
- [Manual testing](#manual-testing)
- [Troubleshooting](#troubleshooting)
- [Git workflow](#git-workflow)
- [Acknowledgements](#acknowledgements)

## Overview and problem statement

A student recording a presentation may need to check whether the microphone captured the opening sentence, locate a quiet gap or listen again to a noisy passage. A filename and duration give little indication of where the signal changes. Replaying the entire recording is slow, and uploading a private voice recording to a remote service may be inappropriate.

SoundWave connects a visual overview of the recording to playback. A higher section of the envelope marks larger sample excursions. A quiet section near the center line can be checked by listening at that point. The display shows amplitude over time. It does not identify the speaker, measure perceived loudness or establish what caused a sound.

## Objectives and functionality

| Objective | Behavior in the application |
| --- | --- |
| Inspect a local file | Choose a file or drop it into the window. Read the filename, format, byte count, duration, decoded rate, channel count and decoder status. |
| Locate a passage | Follow the time divisions, hover for a timestamp and click or tap to seek. |
| Control playback | Play, pause, restart from zero or stop and return to the start. |
| Monitor progress | Compare the elapsed and total clocks with the playhead and darker played region. |
| Control listening level | Adjust the output slider or toggle mute without changing the stored samples. |
| End the session | Remove the recording to clear the transport, metadata and waveform. |
| Repeat a passage | Set points A and B from the current playback position, enable or disable A–B loop playback, and clear the markers when finished. |

## Installation

A modern browser is sufficient. The project uses local HTML, CSS, JavaScript and SVG files. There is no dependency installation, account, API key, database or backend configuration.

### From a fork

Fork [the Web Development repository](https://github.com/jitacm/15-days-dev-web-development). Replace YOUR-USERNAME with your GitHub username. These commands assume Git and the VS Code command-line launcher are available.

```bash
git clone https://github.com/YOUR-USERNAME/15-days-dev-web-development.git
cd 15-days-dev-web-development
cd SoundWave
code .
```

If the editor command is unavailable, open the SoundWave directory through **File → Open Folder** in VS Code.

### Direct launch and VS Code Live Server

Open `index.html` directly in a browser with the adjacent folders intact. The scripts load in order from relative paths.

For Live Server, open Extensions in VS Code, find **Live Server** by Ritwick Dey and install it. Open `index.html`, right-click in the editor and select **Open with Live Server**. Use the local address it opens. A reload starts an empty audio session. Stop the local server from the VS Code status bar when finished. Live Server serves the application files. Decoding and playback still happen inside the browser.

## Using the studio

1. Start at a comfortable device volume. Select **Import audio** or **Browse files**, or drag a recording into the browser window.
2. Watch the toolbar change from Reading to Decoding. Playback controls become available when the browser returns a decoded buffer. A failed import shows a message above the workspace.
3. Expand **File information** to inspect metadata. On narrow screens it starts collapsed. The panel button also collapses the desktop sidebar.
4. Read the ruler from left to right. Time uses minutes, seconds and milliseconds. Hover with a mouse to inspect a timestamp. Click or tap a location to move there.
5. Press **Play**. The circular button changes to **Pause**. Pausing preserves the current position. Seeking during playback continues from the selected point. Seeking while paused holds the new position.
6. Use **Restart playback** to play immediately from zero. **Stop** returns to zero and stays stopped. At a natural end, the clock remains at the duration until you play or seek again.
7. Use **Mute** to silence output while the clock continues. Unmuting restores the slider setting. Moving the slider also clears mute. A zero setting still produces silence.
8. Select **Remove audio** to release the recording. Importing another file with an accepted extension and nonzero size releases the previous recording before decoding the replacement.
9. Press **Set A** to mark the beginning of a passage at the current playback position. Press **Set B** after A to mark its end. Point B must be at least 0.1 seconds after Point A.
10. Press **Enable Loop** to repeat the selected section. **Disable Loop** returns to normal playback. Pause and resume preserve the position within the loop.
11. Use the timeline to seek within the selected section. Seeking outside the A–B range returns playback to Point A while looping is enabled.
12. Press **Clear** to remove both loop points and return to normal playback. Removing or replacing a recording also clears the loop points.

**Keyboard use.** Tab through controls. Use Enter or Space on buttons and the arrow keys on the volume slider. With the timeline focused, Left and Right seek by one second. Home moves to zero and End moves to the recording duration.

## Example inspection

Use a short voice clip you recorded with a quiet lead-in, a spoken sentence, a pause and a second sentence. Open the clip and compare its decoded duration with the total clock. Find the narrow section between the two larger sections. Hover over the transition into the second section and note the time.

Click just before the transition. Press Play and listen for the second sentence. Pause and compare the playhead with the elapsed clock. Press Left while the timeline has focus to revisit the previous second. Restart to hear the full context, then stop and remove the recording. Quiet background noise may keep a pause from appearing completely flat.

## Formats and browser behavior

| Filename extension | Interpretation |
| --- | --- |
| WAV | Uncompressed PCM WAV is a useful reference for testing. WAV can also contain other encodings. |
| MP3 | MPEG audio support depends on the installed browser decoder. |
| M4A, AAC | An M4A container and a raw AAC stream can have different decoder support. |
| FLAC | Lossless audio can occupy considerably more memory after decoding. |
| OGG, OPUS, WEBM | The container and the codec inside it must both be supported by the browser. |

The extension filter is an initial check. The browser makes the final decision based on the bytes. Renaming a file does not convert it. Encrypted, damaged or unsupported streams can fail even with a recognized extension. Browser and operating system combinations vary. Use a user-initiated Play action if the browser suspends audio output.

## Technology and architecture

| Layer | Implementation |
| --- | --- |
| Interface | Semantic HTML5 controls, CSS custom properties, Grid, Flexbox and media queries |
| Input | File API, file picker and drag-and-drop events |
| Audio | Web Audio API with AudioContext, AudioBuffer, AudioBufferSourceNode, GainNode and A–B loop playback |
| Visualization | Two high-resolution Canvas 2D layers, CSS clipping, A/B loop markers and ResizeObserver |
| Timing | AudioContext.currentTime for playback position and requestAnimationFrame for presentation |

The six deferred scripts share the `Studio` object. They load in the order listed in the HTML. The file handler passes decoded audio to the engine. The waveform reads the same buffer. Transport events change the engine's state, and the controls read the engine clock to update the view. The canvas never determines playback time.

## Directory structure

```text
SoundWave/
├── index.html
├── README.md
├── CONTRIBUTING.md
├── assets/
│   ├── logo.svg
│   ├── favicon.svg
│   ├── illustrations/
│   │   └── upload.svg
│   └── icons/
│       ├── file.svg
│       ├── import.svg
│       ├── muted.svg
│       ├── panel.svg
│       ├── pause.svg
│       ├── play.svg
│       ├── restart.svg
│       ├── speaker.svg
│       ├── stop.svg
│       └── trash.svg
├── css/
│   ├── variables.css
│   ├── style.css
│   ├── waveform.css
│   └── responsive.css
└── js/
    ├── app.js
    ├── audio.js
    ├── waveform.js
    ├── controls.js
    ├── fileHandler.js
    └── utils.js
```

| File | Responsibility |
| --- | --- |
| `index.html` | Toolbar, metadata, empty state, timeline, transport, status and script order |
| `README.md` | Operation, architecture and reproducible checks |
| `CONTRIBUTING.md` | Development, verification and pull request process |
| `logo.svg`, `favicon.svg` | Brand mark in the application and browser tab |
| `illustrations/upload.svg` | Decorative file symbol in the empty drop area |
| `file.svg`, `panel.svg` | Recording marker and metadata toggle |
| `import.svg`, `trash.svg` | File selection and removal icons |
| `play.svg`, `pause.svg`, `restart.svg`, `stop.svg` | Transport action icons |
| `speaker.svg`, `muted.svg` | Current sound control icons |
| `variables.css` | Shared colors, border and timer font |
| `style.css` | Main layout, control states and typography |
| `waveform.css` | Canvas layers, pointer, ruler area and drop styles |
| `responsive.css` | Compact controls and landscape layouts |
| `utils.js` | Shared namespace, element lookup, time formatting and messages |
| `audio.js` | Audio context, gain, playback sources, position, A–B loop playback and cleanup |
| `waveform.js` | Waveform drawing, ruler, resize, pointer and keyboard input, playback progress and A/B loop markers |
| `controls.js` | Transport actions, volume, clock animation and A–B loop controls |
| `fileHandler.js` | File checks, decoding, metadata and import failures |
| `app.js` | Picker, drop events, panel visibility and page lifecycle |

## Decoding and metadata

The picker and drop handler both call `Studio.files.open`. It checks the file count, extension and byte length before replacing a loaded recording. A busy flag serializes imports. Opening the audio context is tied to an import interaction. The Play action resumes a suspended context.

`File.arrayBuffer()` reads the encoded bytes. `decodeAudioData()` resolves to an AudioBuffer containing floating-point samples. The filename and byte count come from the File. Format is the uppercase filename extension. Duration, channel count and sample rate come from the decoded buffer. The browser may resample to the audio context rate, so **Decoded rate** can differ from the source file header.

## Waveform rendering

The top strip contains the time ruler. A horizontal reference line marks zero amplitude. The drawing uses the actual canvas width in device pixels to determine how many sample ranges to inspect.

For a buffer of N sample frames and W columns, column x begins at `floor(x × N / W)` and ends just before `floor((x + 1) × N / W)`. Each column reads at least one frame, even for very short recordings. The renderer finds the smallest and largest values across all channels within this interval. This preserves short transients and opposite-polarity stereo signals. Drawing positive samples above the center and negative samples below it produces a combined amplitude envelope.

Rendering runs in batches to allow browser updates between groups of columns. Resizing starts a new drawing revision. Older batches stop when their revision becomes stale. The teal and darker cyan layers share identical sample bounds. During playback the application adjusts the visible width of the darker layer without rescanning the recording.

## Playback synchronization

A buffer source plays through the gain node into the context destination. Each source starts once. Resuming, restarting and seeking during playback create fresh sources from the same decoded buffer.

```text
position = min(duration, savedOffset + context.currentTime - started)
playedFraction = position / duration
seekTime = clampedPointerFraction × duration
```

Pause stores the current position before disconnecting the source. Stop clears the offset. A version number prevents stale asynchronous resume operations from starting an obsolete source. A natural end sets the position to the full duration. The visual loop uses the audio clock on each frame, so a delayed frame does not accumulate timing drift. Device output latency and display refresh can still produce a small audible or visual delay.

When A–B loop is enabled, playback repeats only between the selected loop points. The displayed position wraps from Point B back to Point A, and the waveform playhead follows the same playback position. Seeking outside the selected range returns playback to Point A. Disabling or clearing the loop restores normal playback.

## Privacy and resource management

The app reads only the selected local file. It sends no audio requests, stores no recording in browser storage and creates no object URLs. The original recording remains on disk. Removing a file stops playback, disconnects nodes, closes the context, clears the buffer reference and shrinks the canvas backing stores. Garbage collection timing belongs to the browser.

Decoded sample storage alone is approximately `duration × sampleRate × channels × 4` bytes. A minute of 48 kHz stereo needs about 23 MB before encoded bytes and canvas memory. Available device memory affects the practical recording length. Use recordings you have permission to inspect and keep private filenames out of public bug reports.

## Design system

| Role | Value |
| --- | --- |
| Main background and sidebar | `#0B0F14`, `#101620` |
| Panel and elevated surface | `#121821`, `#1B2430` |
| Primary action and hover marker | `#22D3EE`, `#A78BFA` |
| Waveform and played portion | `#2DD4BF`, `#0891B2` |
| Main text, muted text and borders | `#F1F5F9`, `#94A3B8`, `#293443` |

System fonts keep labels readable offline. Monospace time displays keep digits aligned. At 850 CSS pixels and below, the file panel starts collapsed above the waveform. The transport stacks on narrow screens and compacts in short landscape windows.

## Manual testing

Use locally owned recordings at a comfortable volume. These cases describe expected behavior for manual verification.

| Case | Action | Expected observation |
| --- | --- | --- |
| 01 | Open the page offline | Empty drop area, idle status and disabled transport |
| 02 | Choose a valid WAV through Browse files | Metadata appears and playback becomes available |
| 03 | Drop a recording with a different name | New name and waveform replace the old session |
| 04 | Drop a text file | Unsupported extension message appears |
| 05 | Import an empty WAV | Empty file message appears |
| 06 | Import damaged bytes with an accepted extension | Decoder failure is reported and the picker becomes available |
| 07 | Compare silence and a spoken passage | The quiet section is narrower |
| 08 | Play for several seconds | Clock, playhead and played region advance together |
| 09 | Pause and wait | The position remains fixed |
| 10 | Click near the midpoint while paused | Clock moves to about half the duration and remains paused |
| 11 | Click near the beginning while playing | Playback continues from the new point |
| 12 | Press Restart and then Stop | Playback restarts at zero, then stops at zero |
| 13 | Adjust volume and toggle mute twice | Output mutes and returns to the selected level while time advances |
| 14 | Let playback finish | Ended appears and Play begins again from zero |
| 15 | Remove audio during playback | Sound stops and the empty workspace returns |
| 16 | Collapse the sidebar and resize the window | Ruler and sample envelope fit the new width |
| 17 | Focus the timeline and use arrows, Home and End | Time stays between zero and duration |
| 18 | Rotate a phone and tap the timeline | Controls remain reachable and the tapped position is selected |
| 19 | Set A and B | Set both points during playback and confirm their displayed times and waveform markers match the selected positions. |
| 20 | Invalid loop range | Try setting B at the same position as A or less than 0.1 seconds after A. Confirm that the range is rejected with feedback. |
| 21 | Invalid Point A | Try setting A within the final 0.1 seconds of the recording. Confirm that the point is rejected with feedback. |
| 22 | Loop playback | Enable a valid A–B range and confirm playback repeats from B to A. |
| 23 | Loop navigation | Pause and resume, seek within the range, then seek outside it. Confirm playback stays within the selected range. |
| 24 | Loop controls | Stop and restart, disable the loop, clear the markers, and confirm normal playback is restored. |
| 25 | Recording changes | Remove or replace the recording and confirm loop markers are reset and loop controls are disabled until points are set again. |
| 26 | Responsive layout | Check loop controls at desktop and narrow mobile widths without horizontal overflow. |

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| A listed format fails | Verify that the file plays locally and that the browser can decode its codec. Compare with a short PCM WAV. |
| Clock moves but audio is silent | Check mute, volume, device output, browser tab sound and whether this passage is quiet. |
| Reading takes time | The whole file is read and decoded. Compare with a shorter recording on the same device. |
| A different rate appears | The panel reports the browser's decoded sample rate. |
| File information seems hidden | Open the panel using the sidebar button or the compact header above the waveform. |
| Icons or controls fail on launch | Keep the directory tree together. Check the browser console for missing relative resources. |

## Git workflow

Use a fork of the domain repository. Create a descriptive branch from the current default branch. Review the diff, test with local audio, stage the relevant source files and push to your fork. Open a pull request against the original repository. **The pull request is the submission.** See [CONTRIBUTING.md](./CONTRIBUTING.md) for the workflow and review format.

## Acknowledgements

Prepared for the JIT ACM 15 Days Dev Challenge 2026. The studio uses native browser APIs and original SVG artwork. The distribution contains no recordings, sample music or third-party audio assets.
