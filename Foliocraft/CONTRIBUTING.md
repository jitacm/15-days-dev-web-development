# Contributing to FolioCraft

1. Pick one idea from the README or an existing issue. Check open pull requests for overlapping work.
2. Fork the event repository and clone your fork. Create a focused branch, for example `git switch -c feature/skip-link`.
3. Follow the README setup. Keep the app dependency-free and use plain HTML, CSS and JavaScript. Render user text with textContent.
4. Test your change using the checklist below. Update the README if behavior changes.
5. Commit your changes, push your branch and open a pull request against the event repository. Explain what changed, how you tested it and any limitations, and link the related issue (for example, `Fixes #<issue-number>`). Attach screenshots for visual changes using fictional details.


## Manual checks

- In a fresh browser profile, open Preview and confirm the example appears.
- Try submitting empty fields and then spaces alone. Correct the invalid entry and submit again.
- Use a long name, a multiline introduction and literal text like `<b>Hello</b>`. Check that the text wraps and markup remains plain text.
- Refresh Preview, select Edit details and check that all four values return.
- Change one value without saving. Navigate to Preview and confirm the last submission remains. Then save an edit and verify the update.
- Open View example from Home. Confirm it leaves your saved portfolio intact.
- Test navigation and keyboard focus on all pages. Check narrow screens (320 and 390 pixels) and desktop widths for clipped content or horizontal scrolling.
- Block site storage in a test browser profile. Confirm a failed save leaves the entered details visible with an error message.
