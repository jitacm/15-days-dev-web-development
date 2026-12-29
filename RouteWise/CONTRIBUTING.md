# Contributing to RouteWise

Fork the Web Development repository, clone your fork and create a branch for your changes. Open the RouteWise folder and run `index.html` in a browser. Check existing issues and pull requests for related work.

Use HTML, CSS and vanilla JavaScript. Keep timetable data separate from rendering logic and use fictional routes and stops. Avoid including personal information in test data or screenshots.

## Suggested GitHub issues

| Improvement | Acceptance criteria |
| --- | --- |
| Search by pickup stop | Searching for East Bridge returns R1 and R2. Clearing the query restores every route. |
| Compare shared stops | Show pickup, arrival and ride duration together for buses serving a common stop. |
| Favourite routes | Save route codes locally and handle disabled browser storage. |
| Multiple departures | Changing departure updates every stop time without changing the route offsets. |
| Return journeys | Support outbound travel from campus with correct pickup options and AM/PM formatting. |
| Service exceptions | Display date-specific cancellations without changing the normal weekday schedule. |
| Print timetable | Print the selected route, stops and timings without navigation controls. |
| Keyboard navigation | Add arrow-key route selection and keep the active route in view. |
| Route data validation | Detect duplicate codes, missing destinations and decreasing offsets with clear errors. |
| Mobile layout | Test long stop names on narrow screens and keep the time column readable. |

## Regression checks

- Each of the five routes should show its own stops and a single active route.
- Campus Gate must appear on the timetable but never as a pickup.
- R3 from Sports Centre should show 7:48 AM to 7:55 AM, a seven-minute ride.
- R4 from River Walk should show 7:30 AM to 8:00 AM, a 30-minute ride.
- Switching routes should reset the pickup and remove the old stop list.
- R1 from Market Square with a 10-minute reminder should download `routewise-r1-market-square.ics`, repeating on weekdays from 7:32 AM to 7:55 AM IST.
- Changing the route, pickup or reminder should clear the download message.
- Run `node --test` after changing `js/calendar.js` or `js/routes.js`.
- Check keyboard focus, dropdown selection and layout at 320px, 768px and desktop widths.

Push your branch and open a pull request against the original repository. Describe what changed, the expected behaviour and what you tested. Link related issues and include screenshots for visual changes.
