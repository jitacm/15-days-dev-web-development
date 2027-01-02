# Contributing to SoundWave

SoundWave is part of the JIT ACM 15 Days Dev Challenge 2026 in the [Web Development repository](https://github.com/jitacm/15-days-dev-web-development). Explore the application locally and use your own observations to explain your work. **Your pull request is your submission.**

## Development environment

Use a current browser with Web Audio, Canvas 2D, File API and ResizeObserver support. Keep Git, a code editor and the browser developer tools available. The application runs directly from `index.html`. It has no package installation or build step. For a local HTTP origin, follow the [Live Server instructions](./README.md#installation).

Use an audio recording you own and have permission to use. Keep test recordings outside the repository. Begin at a low listening volume and avoid sharing private filenames or voice clips.

## Forking and cloning

Fork the domain repository on GitHub. Replace YOUR-USERNAME with the account that owns your fork.

```bash
git clone https://github.com/YOUR-USERNAME/15-days-dev-web-development.git
cd 15-days-dev-web-development
cd SoundWave
code .
```

The working directory should contain `index.html`, `assets`, `css` and `js`. Git commands run here still operate on the surrounding domain repository. Confirm the remote before pushing.

```bash
git remote -v
git remote add upstream https://github.com/jitacm/15-days-dev-web-development.git
git fetch upstream
git remote show upstream
```

If upstream already exists, verify its URL and skip the add command. Read the upstream HEAD branch from the output.

## Branch creation

Start from a clean working tree. Substitute the actual default branch for DEFAULT-BRANCH and replace the example branch name with a short description of your work.

```bash
git status
git switch -c soundwave/short-description upstream/DEFAULT-BRANCH
```

Keep the branch name readable in a review queue. Use lowercase words and hyphens. Check that your diff stays within the intended project directory.

## Application architecture

The page loads ordinary deferred scripts in a defined order. The shared `Studio` namespace exposes the audio engine, canvas view, control refresh function and file handler.

| Boundary | Source | Contract |
| --- | --- | --- |
| Common helpers | `js/utils.js` | Look up controls, format seconds and publish status or error text. |
| Engine | `js/audio.js` | Own the context, gain, buffer, source and playback state. |
| Timeline | `js/waveform.js` | Read samples and position, draw both layers and translate user input into seek times. |
| Transport | `js/controls.js` | Invoke the engine and reflect its state through controls and clocks. |
| Import | `js/fileHandler.js` | Validate files, decode the selected bytes, publish metadata and clean up failed sessions. |
| Application | `js/app.js` | Bind picker, drag-and-drop, layout and page lifecycle events. |

The HTML defines control semantics. Theme tokens, shared layouts, waveform layers and compact layouts live in separate CSS files. Read the [architecture notes](./README.md#technology-and-architecture) alongside the source when checking how a change crosses these boundaries.

## Source conventions

Follow the indentation and naming of the surrounding file. Use meaningful names, narrow function scope and explicit units for time, samples and pixels. Keep user-supplied strings in text nodes. File metadata is untrusted input. Preserve relative paths, offline execution and the script loading order.

Keep presentation in the stylesheets and use the values in `css/variables.css`. Describe the reason for subtle timing, indexing or cleanup decisions in comments. Avoid unrelated formatting changes, generated output, editor configuration and local absolute paths.

## Audio handling

Context initialization belongs to a user interaction. A suspended context can require an explicit resume. Playback position comes from the audio clock and saved offset. A source node is single-use. Check the active source identity before applying any asynchronous result. Disconnect superseded sources and prevent an old ended callback from overwriting a newer state.

Keep the output gain separate from sample data. Distinguish the file's byte count from the decoded buffer size and the decoded sample rate from the original encoding. Check behavior after failed reads, failed decoding, removal and repeated imports. A successful session must release its resources on removal.

## Canvas rendering

Use device pixels for the backing store and consistent CSS coordinates for input. Interpret sample intervals as inclusive at the start and exclusive at the end. Check very short clips, silence and multichannel audio. Opposite-polarity samples must remain visible. The two waveform layers use the same bounds.

Time labels, pointer position and playback progress all refer to the same duration. Resize events invalidate earlier drawing work. Keep sample scanning separate from the frame loop. Inspect both empty and loaded views when checking layout.

## Verification and browser compatibility

Run the [manual cases](./README.md#manual-testing) relevant to the changed behavior with locally owned audio. Describe the actual file type, approximate duration and channel count in the review without including the recording. Compare the observed playback time with a known point in the clip. Check what happens when you interrupt playback, load another recording or cancel file selection.

Record the browser name, version, operating system and launch method. Compare available Chromium, Firefox and Safari environments where practical. A successful import in one browser does not establish codec compatibility in another. Separate unsupported decoding from application errors. Report unavailable environments honestly.

For responsive verification, examine a desktop window, a narrow phone width and landscape orientation. Compare the timeline before and after panel collapse. Record whether touch input came from a device or browser emulation. Check the console for errors and the network panel for unexpected requests.

## Accessibility verification

Navigate with Tab and Shift+Tab. Observe focus on the import buttons, metadata toggle, timeline, transport and volume control. Check accessible button names in both playback states and both mute states. Verify the panel's expanded value matches its visibility. With a recording loaded, compare the timeline's announced time with the display. Verify keyboard seeking at both boundaries. Check text and control visibility under browser zoom. Confirm that errors can be read independently of color.

## Issues and duplicate prevention

Search existing open and closed issues and pull requests for the project name, relevant control, symptom and related terminology. Review linked discussions and recent changes. When an existing report describes the same behavior, add relevant reproduction details there. If an existing pull request overlaps the change, discuss the relationship in that thread and explain any distinct scope before opening another request.

For a new report, give the project name and a concise symptom in the title. Include the starting state, precise steps, expected result, actual result, browser and operating system. Mention the file container, approximate length and whether the result repeats. Remove personal details from console excerpts or screenshots. Do not attach private recordings.

## Meaningful commits

Review staged content from the SoundWave folder. The interactive command below stages selected changes to tracked files. Stage any intended new source files explicitly by path.

```bash
git status --short
git diff
git add -p .
git diff --cached --check
git diff --cached
git commit -m "type(soundwave): describe the verified change"
git push -u origin HEAD
```

Replace the sample message with an accurate summary. Choose a type that reflects the work, such as `fix`, `docs`, `style` or `refactor`. Use the commit body to explain important behavior, constraints and verification evidence. Keep local recordings and private information out of Git history.

## Pull request format

Open the pull request from your fork's branch to the original repository's default branch. Use a title that identifies SoundWave and the observable change. The following headings describe the information reviewers need.

| Section | Information |
| --- | --- |
| Context | What you observed and why it matters to someone using the studio |
| Changes | Affected files and how behavior differs |
| Reproduction | Starting state and steps reviewers can repeat with their own audio |
| Verification | Browser, operating system, input method, file characteristics and observed results |
| Scope | Known constraints, untested environments and related discussions |
| References | Relevant issue or pull request links, with sensitive details removed |

For visual evidence, use fictional filenames and avoid revealing private audio content. The submitted branch should match the behavior described in the pull request.

## Review process

Maintainers can reproduce the behavior, inspect the implementation and ask for clarification. Respond in the review thread with concrete evidence. Push revisions to the same branch so the discussion stays connected. Recheck affected behavior after resolving conflicts or incorporating feedback. Explain remaining disagreements respectfully and distinguish verified results from assumptions.

## Responsible use of AI

Use your own understanding to direct and verify your work. Read every submitted line and be prepared to explain it. Keep private recordings, credentials and personal data out of external tools. Independently reproduce claims, verify source provenance and describe material assistance honestly. Avoid automated bulk submissions, duplicate reports and unverified test claims.

## Community conduct

Treat participants and reviewers with respect. Discuss the behavior and code, acknowledge prior work and give constructive feedback. Protect the privacy of people whose voices, names or devices may appear in testing evidence.
## Keyboard shortcuts contribution

The transport controls support the following keyboard shortcuts when focus is not inside an interactive form control:

- Space: Play or pause audio.
- M: Toggle mute and unmute.
- R: Restart playback from the beginning.
- S: Stop playback.

These shortcuts require an audio file to be loaded. Existing button controls remain available for mouse and touch users.
