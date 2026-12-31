# Contributing to VenueBook

## Introduction

Explore 12 fictional venues and simulate multi-day reservations locally. Make daily rates easy to compare and prevent conflicting local reservations.

## How to contribute

Multiple features, fixes, design improvements, performance changes and documentation updates are welcome. You can also propose ideas beyond this list. Check existing discussions for related work and explain the user need behind your changes.

## Understanding the project structure

- `index.html` defines the controls and the reservation summary.
- `style.css` sets typography, spacing, colors and responsive breakpoints.
- `script.js` handles rental dates and capacity checks.
- `data.js` supplies local listing objects before the main script runs.
- `assets/` contains the tab icon and local listing illustrations.
- `README.md` explains usage and testing. `CONTRIBUTING.md` covers proposed work and review.

A venue determines the guest limit and daily rate. Confirmation compares occupied dates with local history before saving.

## Available contribution opportunities

The suggestions below describe future work. Difficulty is a planning estimate.

| Contribution Title | Description | Expected Outcome | Suggested Files | Difficulty |
| --- | --- | --- | --- | --- |
| Venue search functionality | Add a venue name query to the listing area. | Locate fictional halls by partial name. | script.js, data.js | Beginner |
| Location-based filtering | Populate city choices from the local venue records. | Browse venues in a selected city. | script.js, data.js | Beginner |
| Price range filtering | Add minimum and maximum rental rates. | Find rentals within a daily rate range. | script.js, data.js | Beginner |
| Capacity-based filtering | Use an expected guest count to narrow the grid. | Hide venues too small for a specified party. | script.js, data.js | Beginner |
| Advanced sorting | Offer primary and secondary sort keys. | Rank venues by cost and capacity together. | script.js, data.js | Beginner |
| Interactive availability calendar | Show local occupancy by venue and month. | Distinguish reserved dates from open periods for a hall. | index.html, script.js | Advanced |
| Venue comparison | Present selected venue facts in aligned rows. | Review rates and facilities side by side. | script.js, data.js | Intermediate |
| Booking cancellation | Add a confirmed removal action to booking history. | Release occupied dates after confirming cancellation. | index.html, script.js | Intermediate |
| Booking modification | Allow controlled changes to reservation details. | Correct guest counts while respecting capacity. | index.html, script.js | Intermediate |
| Booking rescheduling | Recheck date ranges when moving an existing booking. | Change dates without conflicting with another reservation. | index.html, script.js | Intermediate |
| Unique booking ID generation | Assign a stable reference separate from venue ID. | Reference separate bookings using durable local identifiers. | index.html, script.js | Intermediate |
| Downloadable booking receipts | Format a reservation as a downloadable receipt. | Save a readable copy of reservation details. | index.html, script.js | Intermediate |
| QR code booking confirmation | Represent a local reference without customer data. | Encode a non-sensitive booking reference for scanning. | index.html, script.js | Advanced |
| Catering service selection | Add meal packages priced per guest. | Estimate meal charges for the expected attendance. | index.html, script.js | Intermediate |
| Decoration package selection | Offer décor bundles with clearly displayed rates. | Include an optional décor package in the quote. | index.html, script.js | Intermediate |
| Additional service charges | Add optional extras to the price breakdown. | Itemize optional services before confirmation. | index.html, script.js | Intermediate |
| Discount coupon system | Define sample discount codes and expiry rules. | Apply valid sample discounts without negative totals. | index.html, script.js | Intermediate |
| Customer ratings | Collect a numeric rating for a local listing. | Show a local satisfaction score per venue. | index.html, script.js | Intermediate |
| Customer reviews | Add a moderated plain-text feedback view. | Display visitor feedback safely as plain text. | index.html, script.js | Intermediate |
| Image gallery | Associate several local images with each venue. | Browse several local views of a venue. | index.html, script.js | Intermediate |
| Venue image slideshow | Provide previous, next and pause controls. | Cycle through venue illustrations with pause controls. | index.html, script.js | Intermediate |
| Administrative dashboard simulation | Design a local overview for managing mock records. | Review fictional reservations in a separate management view. | index.html, script.js | Advanced |
| Venue addition and modification | Create a venue editor that checks capacity and rates. | Maintain local venue records with stable references. | index.html, script.js | Intermediate |
| Booking analytics | Group local records by venue and date. | Summarize bookings by venue and month. | index.html, script.js | Advanced |
| Revenue visualization | Summarize simulated booking totals in an accessible chart. | Compare simulated rental income across categories. | index.html, script.js | Intermediate |
| Printable invoices | Create a print layout for a selected reservation. | Print itemized totals with dates and customer details. | index.html, style.css | Beginner |
| Payment simulation | Offer fictional checkout outcomes with clear simulation labels. | Walk through a mock checkout without collecting credentials. | index.html, script.js | Intermediate |
| Dark mode | Add a coordinated evening color palette. | Support low-light browsing with readable price labels. | index.html, style.css | Beginner |
| Mobile interface improvements | Review quote placement while entering dates on phones. | Keep booking summaries visible on smaller screens. | index.html, style.css | Beginner |
| Validation feedback | Explain invalid booking values near the relevant controls. | Users can identify the exact value that needs attention. | script.js, index.html | Beginner |
| Recovery messages | Handle missing booking data during rendering. | The reservation summary offers a clear recovery step instead of a blank area. | script.js | Intermediate |
| Rendering performance | Measure repeated updates to the reservation summary and avoid redundant DOM work. | Repeated interactions preserve focus and avoid duplicate content. | script.js | Intermediate |
| Regression scenarios | Document edge cases for rental dates and capacity checks using fictional examples. | Reviewers can repeat the steps and compare expected results. | README.md | Beginner |
| Refactor presentation | Separate booking formatting from DOM updates. | The same booking values display consistently across views. | script.js | Intermediate |
| Small-screen review | Test the reservation summary with long text and narrow screens. | Controls stay visible at 320 pixels and at high zoom. | style.css | Beginner |
| Contributor walkthrough | Trace a booking from its source to the reservation summary. | New contributors can locate the relevant functions before making edits. | README.md, CONTRIBUTING.md | Beginner |

## Feature development guidelines

Trace the existing workflow before changing rental dates and capacity checks. Preserve the current behavior for users who do not use your addition. Keep direct browser startup and offline use working.

Venues contain id, name, location, category, image, description, capacity, dailyPrice and facilities. Records under `venuebook.bookings.v1` store venue id, customer, event, date, days, guests and total. Total = dailyPrice × days.

## UI/UX improvement guidelines

Keep the reservation summary readable with long values and narrow viewports. Use clear action labels, useful empty states and visible feedback. Check that new controls work with touch and a keyboard.

## JavaScript development guidelines

Use native browser APIs, named functions and clear variable names. Build user text with `textContent`. Keep validation separate from rendering. Use today or later and positive whole numbers within capacity. A rental occupies its start day and ends before the next free day. Overlap is checked per venue. For persistent changes, document the key, validate loaded data and preserve records when reads fail.

## CSS styling guidelines

Extend the variables in `:root` and the existing responsive rules. Test wrapping in the reservation summary at 320, 768 and 1366 pixels. Preserve visible focus and contrast.

## Bug reporting guidelines

Include the browser, viewport, starting state, steps, expected behavior and observed result. Include a fictional booking example and relevant console messages with private details removed.

## Documentation guidelines

Update [README.md](./README.md) when the workflow or data shape changes. Show how to exercise new controls and describe limitations. Record the source and license of added assets.

## Accessibility improvements

Check heading order, meaningful labels and focus movement around the reservation summary. Read important updates with a screen reader. Avoid communicating errors through color alone.

## Performance optimization

Measure repeated interactions with the reservation summary. Avoid duplicate listeners and unnecessary redraws. Keep local assets compact and verify offline startup.

## Testing requirements

Open `index.html` directly or use VS Code Live Server. Run these regression checks alongside tests for your changes.

- Try 351 guests at Ivory Court and expect rejection.
- Book three days for 100 guests at Ivory Court and verify ₹2,55,000 after reload.
- Try starting another rental on the third day. Expect a conflict. Starting on the fourth day should work.

### Favourite venues tests

- Add a venue to favourites and verify its button shows the active state.
- Remove a venue from favourites and verify the state is updated.
- Switch between All Venues and Favourites views.
- Refresh the page and verify favourite selections persist.
- Verify the Favourites view works with existing venue filters.
- Remove the last favourite and verify the empty-state message appears.
- Switch back to All Venues and verify the venue listing works normally.
- Confirm that existing booking functionality remains operational.

Favourite selections are stored locally using the `venuebook.favourites.v1` LocalStorage key.
The application also listens for storage changes to keep favourite data synchronized across tabs.

Repeat with keyboard navigation, a narrow screen and the network disabled. Note any browser-specific limits in the pull request.

## GitHub contribution workflow

Fork [15-days-dev-web-development](https://github.com/jitacm/15-days-dev-web-development) on GitHub. Replace YOUR-USERNAME with your account name.

```bash
git clone https://github.com/YOUR-USERNAME/15-days-dev-web-development.git
cd 15-days-dev-web-development/VenueBook
git switch -c feature/venuebook-calendar
```

Implement and test your changes. Review the diff and stage the relevant files. For example, a change to the main script can use these commands.

```bash
git status
git diff
git add script.js
git diff --cached
git commit -m "feat: implement venue availability calendar"
git push -u origin feature/venuebook-calendar
```

Open a pull request from your fork against the original repository. Respond to maintainer feedback and push revisions to the same branch.

## Branch naming guidelines

Use descriptive names such as `feature/venuebook-calendar` or `docs/venuebook-testing`.

## Commit message guidelines

Describe the change with an action verb. Examples include `feat: implement venue availability calendar` and `docs: clarify booking testing steps`.

## Pull request guidelines

Mention VenueBook in the title. Summarize what changed, how it affects the reservation summary and how reviewers can verify it. Link relevant issues and describe compatibility or storage changes.

## Pull request checklist

- [ ] The application opens and runs correctly.
- [ ] Existing functionality remains operational.
- [ ] Changes and edge cases have been tested.
- [ ] The browser console has no errors.
- [ ] The responsive layout is maintained.
- [ ] Code is readable and consistently formatted.
- [ ] Documentation is updated where needed.
- [ ] Screenshots accompany visual changes where useful.
- [ ] No unnecessary files are committed.
- [ ] No sensitive information is included.

## Code quality standards

Follow the surrounding indentation, keep HTML, CSS and JavaScript separate, and explain non-obvious decisions. Avoid global side effects, external dependencies and machine-specific paths.

## Community conduct

Welcome newcomers, credit contributions and discuss code respectfully. Give reproducible examples and constructive feedback, and protect contributors’ privacy.
