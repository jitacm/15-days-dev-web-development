# VenueBook – Event Venue Booking Platform

**JIT ACM 15 Days Dev Challenge 2026** · Web Development

[Run locally](#how-to-run-locally) · [User instructions](#user-instructions) · [Testing](#testing-guidelines) · [Troubleshooting](#troubleshooting) · [Contributing](#contribution-guidelines)

## Project overview

Explore 12 fictional venues and simulate multi-day reservations locally.

## Problem statement

Organizers need to compare capacity, facilities and rental cost before selecting a hall.

## Project objectives

Make daily rates easy to compare and prevent conflicting local reservations.

## Existing features

- Featured venue, category grid and facility lists
- Venue search by name with case-insensitive partial matching
- Location dropdown populated from available venue cities
- Location filtering works together with category filters and venue-name search
- All Locations resets the city filter
- Search works together with category filters and includes a clear option
- Minimum and maximum daily rental price filters using existing daily rates
- Clear Price Filter resets both price inputs while preserving other active filters
- Price filtering works together with venue-name search, location and category filters
- Expected guest capacity filter displays only venues that can accommodate the entered guest count
- Clear Capacity Filter resets the capacity input while preserving other active filters
- Capacity filtering works together with venue-name search, location, price and category filters
- Helpful messages for invalid filter values and no matching venues
- Date, event type, guest and rental inputs with a live quote
- Local confirmations, conflict detection and booking history
- Add and remove favourite venues using dedicated buttons on venue cards
- Switch between All Venues and Favourites views
- Save favourite selections in LocalStorage and restore them after refresh
- Combine the Favourites view with existing venue filters
- Show helpful empty-state messages when no favourite venues are available
- Contact section with project information and a link to the official challenge repository
- Responsive footer with project attribution and repository link


## Technology stack

HTML5 provides the structure for the reservation summary. CSS Grid, Flexbox and media queries adapt the layout to small screens. Vanilla JavaScript handles venue filtering, rental dates, capacity checks and booking validation. LocalStorage keeps saved records in this browser.

## Concepts covered

Calendar arithmetic, range intersection, local JSON records and form constraints.

## Project structure

```text
VenueBook/
├── index.html
├── style.css
├── script.js
├── data.js
├── assets/
│   ├── images/
│   └── favicon.svg
├── README.md
└── CONTRIBUTING.md
```

## File descriptions

- `index.html` defines the controls and the reservation summary.
- `style.css` sets typography, spacing, colors, responsive breakpoints and search, location, price and capacity filter layouts.
- `script.js` handles venue search, category, location, price and guest capacity filtering, favourite venues, rental dates and booking validation.
- `data.js` supplies local listing objects before the main script runs.
- `assets/` contains the tab icon and local listing illustrations.
- `README.md` explains usage and testing. `CONTRIBUTING.md` covers proposed work and review.

## How to run locally

Open `index.html` in a modern browser, keeping the folder structure intact. Alternatively, open this folder in VS Code and launch `index.html` with Live Server. No dependency installation or backend configuration is required. The application works offline.

### Local setup checklist

1. Open the `VenueBook` folder in your editor. Keep the `assets` directory next to `index.html`.
2. For direct use, double-click `index.html`. For Live Server, right-click that file in VS Code and select **Open with Live Server** if the extension is installed.
3. Check that the page displays Ivory Court and 12 venues under All.
4. For development, open the browser console and reload. Resolve any missing file or script errors before testing your changes.

## Application workflow

A venue determines the guest limit and daily rate. Confirmation compares occupied dates with local history before saving.

## Data structure

Venues contain id, name, location, category, image, description, capacity, dailyPrice and facilities. Records under `venuebook.bookings.v1` store venue id, customer, event, date, days, guests and total. Total = dailyPrice × days.

## User instructions

1. Open venue details and press Book venue.
2. Enter a fictional customer name, event type, start date, guest count and duration.
3. Check the quote and press Confirm booking.
4. Review Booking history for the full occupied period.

### Worked example · A three-day wedding

Choose **Ivory Court** and open **View venue** to check its facilities. Select **Book venue**, use the fictional customer name Mira Kale, choose Wedding and set a future start date. Enter 100 guests and 3 rental days.

**Rental total = daily rental price × rental days**

The daily price is ₹85,000. Three days cost **₹2,55,000**. Guest count controls eligibility. Changing the attendance from 100 to 200 leaves this total unchanged because both counts fit the 350-person capacity.

Check the quote, then select **Confirm booking**. The confirmation and Booking history show the customer, event, attendance and occupied dates. The following examples assume that 10 November 2035 is still in the future. Otherwise use equivalent dates in a later year.

### Date conflicts explained

A three-day booking starting on 10 November occupies the 10th, 11th and 12th. The 13th is the first free day. Each row below is an independent test against that original reservation.

| Requested hall | Start | Days | Expected result | Reason |
| --- | --- | --- | --- | --- |
| Ivory Court | 8 Nov | 2 | Allowed | Ends before the 10th |
| Ivory Court | 9 Nov | 2 | Rejected | Includes the 10th |
| Ivory Court | 10 Nov | 3 | Rejected | Identical dates |
| Ivory Court | 11 Nov | 1 | Rejected | Falls inside the reservation |
| Ivory Court | 9 Nov | 5 | Rejected | Encloses the existing reservation |
| Ivory Court | 13 Nov | 1 | Allowed | Starts on the first free day |
| Rose Arcade | 10 Nov | 3 | Allowed | Different venue |

### Venue directory

Prices are illustrative rupee amounts for a full rental day. Use each detail dialog to see its facilities.

| Venue | City | Category | Capacity | Daily rent |
| --- | --- | --- | --- | --- |
| Ivory Court | Jaipur | Wedding halls | 350 | ₹85,000 |
| Olive Terrace | Pune | Party lawns | 180 | ₹32,000 |
| Slate Forum | Nagpur | Conference halls | 140 | ₹18,000 |
| Juniper Room | Mumbai | Meeting rooms | 16 | ₹6,500 |
| Clay Pavilion | Goa | Exhibition halls | 420 | ₹64,000 |
| Cedar Steps | Shimla | Seminar halls | 90 | ₹12,000 |
| Rose Arcade | Udaipur | Wedding halls | 500 | ₹110,000 |
| Marigold Green | Nagpur | Party lawns | 260 | ₹42,000 |
| Harbour Hall | Mumbai | Conference halls | 300 | ₹58,000 |
| Amber Studio | Pune | Meeting rooms | 24 | ₹8,000 |
| Loom House | Jaipur | Exhibition halls | 600 | ₹72,000 |
| Cove Theatre | Goa | Seminar halls | 110 | ₹15,500 |

### Example saved reservation

```json
[
  {
    "id": 1,
    "customer": "Mira Kale",
    "event": "Wedding",
    "date": "2035-11-10",
    "days": 3,
    "guests": 100,
    "total": 255000
  }
]
```

The ID identifies a venue. Several records may refer to that venue on different dates. Each record stores the start date and duration. The last occupied day is calculated for display.

### How the booking logic works

- `today()` uses the browser's local calendar date for the earliest permitted start.
- `updateEstimate()` sets the guest limit and updates the quote when the selected venue or duration changes.
- `endDate()` computes the first free day using UTC calendar arithmetic. The overlap test compares both start dates against the opposite exclusive end date for the same venue.
- `readRecords()` checks stored records before confirmation. `validRecord()` compares each record with the current venue capacity and price.
- `save()` writes the updated list before the app displays confirmation. A failed write cannot produce a successful reservation message.

## Input validation

Use today or later and positive whole numbers within capacity. A rental occupies its start day and ends before the next free day. Overlap is checked per venue.

### Browser storage and privacy

Records are saved as a JSON array in localStorage. Use fictional test data and a separate browser profile for experiments. Direct file storage behavior can vary between browsers. A consistent Live Server address makes repeated tests easier.

If reading fails or any record is invalid, the app pauses saving to avoid overwriting earlier data. A failed write can also indicate blocked storage or insufficient space. Check the warning, browser permissions and the original address before taking further action. Clearing site data can permanently remove local records.

## Current limitations

This simulation makes no real reservations or payments. Storage is local to a browser origin. Simultaneous writes across tabs are not transactional. Use fictional names.

## Future enhancements

Add advanced sorting and improved venue comparison tools.

## Contribution opportunities

Multiple features, fixes, design improvements, performance changes and documentation updates are welcome. You can also propose ideas beyond this list.

- **Advanced sorting** — Rank venues by cost and capacity together.
- **Interactive availability calendar** — Distinguish reserved dates from open periods for a hall.
- **Venue comparison** — Review rates and facilities side by side.
- **Booking cancellation** — Release occupied dates after confirming cancellation.
- **Booking modification** — Correct guest counts while respecting capacity.
- **Booking rescheduling** — Change dates without conflicting with another reservation.
- **Unique booking ID generation** — Reference separate bookings using durable local identifiers.
- **Downloadable booking receipts** — Save a readable copy of reservation details.
- **QR code booking confirmation** — Encode a non-sensitive booking reference for scanning.
- **Catering service selection** — Estimate meal charges for the expected attendance.
- **Decoration package selection** — Include an optional décor package in the quote.
- **Additional service charges** — Itemize optional services before confirmation.
- **Discount coupon system** — Apply valid sample discounts without negative totals.
- **Customer ratings** — Show a local satisfaction score per venue.
- **Customer reviews** — Display visitor feedback safely as plain text.
- **Image gallery** — Browse several local views of a venue.
- **Venue image slideshow** — Cycle through venue illustrations with pause controls.
- **Administrative dashboard simulation** — Review fictional reservations in a separate management view.
- **Venue addition and modification** — Maintain local venue records with stable references.
- **Booking analytics** — Summarize bookings by venue and month.
- **Revenue visualization** — Compare simulated rental income across categories.
- **Printable invoices** — Print itemized totals with dates and customer details.
- **Payment simulation** — Walk through a mock checkout without collecting credentials.
- **Dark mode** — Support low-light browsing with readable price labels.
- **Mobile interface improvements** — Keep booking summaries visible on smaller screens.
- **Validation feedback** — Users can identify the exact value that needs attention.
- **Recovery messages** — The reservation summary offers a clear recovery step instead of a blank area.
- **Rendering performance** — Repeated interactions preserve focus and avoid duplicate content.
- **Regression scenarios** — Reviewers can repeat the steps and compare expected results.
- **Refactor presentation** — The same booking values display consistently across views.
- **Small-screen review** — Controls stay visible at 320 pixels and at high zoom.
- **Contributor walkthrough** — New contributors can locate the relevant functions before making edits.

## Testing guidelines

### Venue search tests

- Search `ivory` and verify that Ivory Court appears.
- Search `COURT` to verify case-insensitive matching.
- Search `ivor` to verify partial name matching.
- Search `xyz123` and verify the helpful no-results message.
- Clear the search and verify that all venues in the selected category return.
- Search for a venue while a category filter is active and verify that both filters work together.

### Price range filter tests

- Leave both price inputs empty and verify that all 12 venues appear.
- Set minimum to 18000 and maximum to 42000. Verify that Slate Forum, Olive Terrace and Marigold Green appear.
- Set minimum to 32000 and leave maximum empty. Verify that only venues priced at ₹32,000 or above appear.
- Leave minimum empty and set maximum to 15500. Verify that Juniper Room, Amber Studio, Cedar Steps and Cove Theatre appear.
- Set minimum to 42000 and maximum to 18000. Verify the invalid-range message and no venue cards.
- Select Clear Price Filter. Verify that both price inputs become empty and other active filters remain unchanged.
- Combine price filtering with venue-name search, location and category filters. Verify that all filters work together.
- Apply a combination with no matching venues and verify the helpful no-results message.

### Location filter tests

- Select Nagpur and verify that Slate Forum and Marigold Green appear.
- Select Pune and verify that Olive Terrace and Amber Studio appear.
- Select All Locations and verify that all 12 venues return.
- Combine Nagpur with Conference halls and verify that only Slate Forum appears.
- Combine Nagpur with the search term `marigold` and verify that Marigold Green appears.
- Search `olive` while Nagpur is selected and verify the helpful no-results message.
- Clear the search while Nagpur is selected and verify that both Nagpur venues return.
- Change the location while a category filter is active and verify that both filters work together.

### Guest capacity filter tests

- Leave the capacity input empty and verify that all 12 venues appear when no other filters are active.
- Enter 200 and verify that Ivory Court, Clay Pavilion, Rose Arcade, Marigold Green, Harbour Hall and Loom House appear.
- Enter 350 and verify that Ivory Court, Clay Pavilion, Rose Arcade and Loom House appear.
- Enter 700 and verify the helpful no-results message.
- Enter 0, a negative value and a decimal value; verify the validation message.
- Select Clear Capacity Filter and verify that all eligible venues return while other active filters remain unchanged.
- Combine capacity filtering with venue-name search, location, category and price filters; verify that all filters work together.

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

### Booking regression tests

- Try 351 guests at Ivory Court and expect rejection.
- Book three days for 100 guests at Ivory Court and verify ₹2,55,000 after reload.
- Try starting another rental on the third day. Expect a conflict. Starting on the fourth day should work.

### Contact and footer tests

- Select Contact in the navigation and verify that the page moves to the Contact section.
- Open the repository link and verify that it points to the official JIT ACM challenge repository.
- Verify that the footer displays VenueBook project attribution and the repository link.
- Check the Contact section and footer at 320px, 768px and 1366px widths.
- Use Tab to navigate to the Contact and footer links, then press Enter to activate them.

Repeat the workflow offline and at mobile, tablet and desktop widths (320px, 768px and 1366px). Check keyboard focus, readable text, local assets and the browser console.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| The guest count is rejected | Check the selected hall’s capacity and enter a positive whole number. |
| A date is unavailable | Compare every day of the proposed rental with earlier reservations for the same venue. |
| The quote appears without confirmation | Check all required fields, dates and the storage warning. A quote alone does not reserve dates. |
| History differs between devices | This demonstration reads records from the current browser profile and origin. It has no shared booking service. |

## Contribution guidelines

See [CONTRIBUTING.md](./CONTRIBUTING.md) for the project workflow, suggested files and review checklist.

### GitHub workflow

1. Fork the [web development repository](https://github.com/jitacm/15-days-dev-web-development) and clone your fork. Replace `YOUR-USERNAME` below.
2. Create a descriptive branch and open the project directory.

```bash
git clone https://github.com/YOUR-USERNAME/15-days-dev-web-development.git
cd 15-days-dev-web-development/VenueBook
git switch -c docs/venuebook-usage-examples
```

3. Make your changes. Run the checks above and review `git diff`. For a documentation update, the following commands stage the README and publish the branch to your fork.

```bash
git add README.md
git diff --cached
git commit -m "docs: clarify VenueBook usage examples"
git push -u origin docs/venuebook-usage-examples
```

4. Open a pull request against the original repository. Include the reason for the change, the affected files and the checks you ran. Add before-and-after screenshots for visual changes when useful. Respond to review comments on the same branch.

Keep examples fictional and omit credentials, local browser data and unrelated files from commits.

## Acknowledgements and asset attribution

Prepared for the JIT ACM student developer community. All SVG artwork in this folder is original project artwork. No external image or font service is required.

## Guest Capacity Filter — Testing Report

**Testing method:** Manual browser testing using the local VenueBook application.

### Functional tests

| Test | Expected result | Observed result |
|---|---|---|
| No capacity filter | All 12 venues displayed | 12 venues displayed |
| Enter 200 guests | Only venues with sufficient capacity | 6 venues displayed |
| Enter 350 guests | Only venues with sufficient capacity | 4 venues displayed, including Ivory Court |
| Enter 700 guests | Helpful no-results message | Correct message displayed |
| Clear capacity filter | Restore matching venues | All 12 venues restored |
| Clear capacity with location active | Preserve other active filters | Location filter remained active |
| Enter 0, -5 or 10.5 | Reject invalid guest count | Validation message displayed |
| Combine category and capacity | Apply both filters together | Correct filtered results displayed |

### Booking regression tests

| Test | Expected result | Observed result |
|---|---|---|
| 351 guests at Ivory Court | Reject booking above venue capacity | Booking rejected |
| 100 guests for 3 days at Ivory Court | Total of ₹2,55,000 | Correct total displayed |
| Reload after booking | Retain saved booking | Booking remained available |
| Conflicting booking on the same dates | Reject conflicting reservation | Booking rejected |

### Responsive and browser checks

- Tested viewport widths: 320px, 768px and 1366px.
- Responsive layout checked at all three widths.
- Browser console checked after reload; no red errors were observed.

**Note:** These results are from manual testing of the local application.

## Additional Filter Testing Report

**Testing method:** Manual testing in the local browser.

| Test | Observed result |
|---|---|
| Search for `xyz123` | No matching venues found. The message "No venues found. Try another name, location, category, price range or guest count." appeared. |
| Select Nagpur location | Slate Forum and Marigold Green appeared. |
| Set minimum and maximum price to ₹85,000 | Ivory Court appeared. |
| Set minimum price to ₹90,000 and maximum price to ₹85,000 | After a hard refresh (`Ctrl+Shift+R`), the invalid price-range message appeared. |
| Clear Price Filter | Price inputs were cleared and venues reappeared. |
| Set guest capacity to 351 | Ivory Court was not displayed; 3 venues were shown. |
| Clear Capacity Filter | The capacity filter was cleared. |

**Note:** During invalid price-range testing, stale results appeared initially. After a hard refresh, the invalid-range message appeared.
