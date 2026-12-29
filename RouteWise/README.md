# RouteWise — College Bus Timetable

**JIT ACM 15 Days Dev Challenge 2026 · Web Development**

## Problem statement

A student joining a bus halfway along its route needs the pickup time at their stop and the remaining travel time to college. A departure time from the first stop alone cannot answer either question. RouteWise brings the route, stop sequence and scheduled arrival together on one screen.

## Run locally

Open `index.html` in a modern browser or use **Open with Live Server** in VS Code. The website uses HTML5, CSS3 and vanilla JavaScript. All assets are local. No package installation, API key or backend is needed.

## Try a trip

1. Select **R1 · Lakeside** from the bus routes.
2. Change the pickup to **Market Square**.
3. Check the highlighted stop and the trip summary. Pickup is **7:32 AM**, arrival is **7:55 AM** and the remaining ride takes **23 minutes**.
4. Switch to **R2 · Old Town**. The pickup resets to Clock Tower.

## Current service

All routes run towards Campus Gate. The demo shows one fictional weekday morning trip per route. All times are in IST. Times are scheduled estimates and do not reflect actual vehicle positions or delays.

| Route | First stop | Departure | Arrival | Stops including campus |
| --- | --- | --- | --- | --- |
| R1 Lakeside | Lake Road | 7:15 AM | 7:55 AM | 5 |
| R2 Old Town | Clock Tower | 7:25 AM | 8:00 AM | 5 |
| R3 Hillview | Hillview Heights | 7:05 AM | 7:55 AM | 6 |
| R4 Riverside | River Walk | 7:30 AM | 8:00 AM | 5 |
| R5 North Park | North Park | 7:10 AM | 7:58 AM | 5 |

## How it works

[Route data](js/routes.js) stores the first departure in minutes after midnight. Each stop pairs its name with a cumulative minute offset from the first stop. The pickup time is the departure plus the selected offset. The remaining ride is the final offset minus the selected offset.

Keep route codes unique, start each route at offset zero and increase offsets in travel order. Campus Gate must appear last. The current clock formatter supports morning trips only.

| File | Responsibility |
| --- | --- |
| [index.html](index.html) | Route list, pickup selector and timetable structure |
| [css/style.css](css/style.css) | Responsive layout and selected stop styling |
| [js/app.js](js/app.js) | Route selection, time calculations and rendering |
| [bus.svg](bus.svg) | Original local bus illustration |

## Contribution opportunities

Students who share a stop across routes could benefit from stop search, arrival comparisons or favourite routes. Return services, multiple departures and holiday schedules would make the timetable more flexible. See [CONTRIBUTING.md](CONTRIBUTING.md) for suggested issues and test cases.

Your pull request is your submission.
