# DataCanvas – Interactive CSV Visualization Dashboard

**JIT ACM Student Chapter · 15 Days Dev Challenge 2026 · Web Development**

![Isometric data blocks and translucent analytical panels](assets/images/analytics-hero.webp)

## Table of contents

- [Overview and problem](#overview-and-problem)
- [Objectives and features](#objectives-and-features)
- [Requirements and installation](#requirements-and-installation)
- [Using DataCanvas](#using-datacanvas)
- [Sample walkthrough](#sample-walkthrough)
- [Technology and architecture](#technology-and-architecture)
- [Project structure](#project-structure)
- [CSV parsing and validation](#csv-parsing-and-validation)
- [Statistics and numerical detection](#statistics-and-numerical-detection)
- [Chart rendering](#chart-rendering)
- [Tables and pagination](#tables-and-pagination)
- [Storage and privacy](#storage-and-privacy)
- [Energy data dictionary](#energy-data-dictionary)
- [Design system](#design-system)
- [Manual tests](#manual-tests)
- [Troubleshooting](#troubleshooting)
- [Git and GitHub workflow](#git-and-github-workflow)
- [Acknowledgements](#acknowledgements)
- [MIT License](#mit-license)

## Overview and problem

Students and researchers often receive spreadsheets without a clear explanation of their structure. A blank measurement can look like zero, a comma in a location can shift fields in a naive parser, and a total can make the largest group look like the strongest performer simply because it has more records.

DataCanvas opens comma-separated files locally, reports their structure, presents original records in a scrollable table and plots **mean values per category**. The example compares energy output per recorded site-day, so a source with more observations does not automatically receive a taller bar.

## Objectives and features

- **Import.** Select one local CSV or drop it into the import dialog. The file is read and validated before the active dataset changes. A bundled example uses the same parser.
- **Inspect.** Four calculated cards show record count, column count, numerical columns and missing cells. The dashboard previews the first five records and supports case-insensitive search across the dataset.
- **Assess quality.** A completeness score reports populated cells, while per-column warnings identify missing values. Column insights show type, unique and missing counts, completeness, and numeric ranges and averages.
- **Compare.** Select the grouping column and numerical measure. The chart shows one average per displayed category and explains how many incomplete rows were skipped.
- **Read and export records.** The explorer shows filename, byte size, dimensions, row numbers, sticky headers and 20 records per page. Search results can be exported as a UTF-8 CSV with headers, escaped quotes, commas and line breaks preserved. Missing cells have a text badge.
- **Retain control.** The browser remembers one active file across page loads. Clear dataset removes this browser copy after confirmation.

## Requirements and installation

Use a recent browser with FileReader, IndexedDB, Canvas 2D, ResizeObserver, native dialogs and JavaScript enabled. Allow site storage. Install Git, VS Code and the Live Server extension for a local working copy. Fork the [Web Development repository](https://github.com/jitacm/15-days-dev-web-development) and replace YOUR-USERNAME with your GitHub handle.

```bash
git clone https://github.com/YOUR-USERNAME/15-days-dev-web-development.git
cd 15-days-dev-web-development
cd DataCanvas
code .
```

In VS Code Explorer, right-click `index.html` and select **Open with Live Server**. Alternatively, open the file and click **Go Live** in the status bar. Keep the same hostname, protocol and port for later visits. The static server serves the bundled CSV and assets. Direct file URLs may prevent the sample from loading.

## Using DataCanvas

1. Select **Import dataset** on Home. On a phone, open **Menu** to reach the other pages.
2. Choose **Browse files** or drop one UTF-8 CSV on the marked area. A successful import replaces the active file and opens Dashboard.
3. Check the filename and summary cards. Compare the first five records against the source.
4. Open **Visualization**. Select an X category such as Region and a Y measure such as Energy_Consumed_kWh. Press **Generate chart** after changing either selector.
5. Read the axis labels and coverage note. Scroll horizontally to see additional bars on narrow screens.
6. Select **View complete dataset**. Use Previous and Next to move between pages. Scroll horizontally for wide records. The row number excludes the header.
7. In the dataset explorer, search if needed and select **Export CSV** to download the matching records. The export includes the header row and uses a filename based on the imported dataset.  
8. Choose **Visualize** to return to the chart. To remove the active file, select **Clear dataset** on Dashboard and confirm.

## Sample walkthrough

Use **Explore sample data** to load [energy_consumption.csv](data/energy_consumption.csv). The sample contains 300 daily records, 10 columns, five numerical columns and 11 blank cells. The first preview record is EN0001. The explorer reports 21,753 bytes for the bundled LF version and 15 pages. Line-ending conversion during checkout can change the byte count.

The initial sample chart uses Energy_Source and Energy_Generated_kWh. Rounded to two decimals, its expected group means in file order are Solar 4,117.19, Wind 4,626.56, Hydro 5,033.90 and Biomass 5,351.97 kWh. These describe the synthetic sites only. Change Y to Operating_Cost_INR and generate again. Five rows have no cost, so 295 observations contribute.

## Technology and architecture

| Technology | Use |
| --- | --- |
| HTML5 | Navigation, native file selection, modal, labelled controls and semantic tables |
| CSS3 | Responsive sidebar, grids, typography, states and scrolling |
| Vanilla JavaScript | Validation, statistics, navigation state, DOM updates and chart math |
| FileReader | Read a chosen or dropped local file as UTF-8 text |
| IndexedDB | Shared active file across pages of the same browser origin |
| Canvas 2D and ResizeObserver | Scale bars to values and redraw when the available width changes |
| Fetch and Blob | Load the packaged example from the same local site |

Every page loads deferred files in dependency order. Utilities, parser, statistics, storage, import handling, table and chart functions are available before the application controller runs. The controller checks which panels are present and initializes the corresponding view.

**Data flow.** A file selection or drop produces a File object. The reader returns filename, byte length and text. Parsing validates the candidate before an IndexedDB write. After the transaction commits, Dashboard reads the stored text, parses it, computes statistics and builds the table and chart. Dataset Explorer reads the same snapshot and paginates it. A page restored from the browser back-forward cache refreshes its data view.

## Project structure

```text
DataCanvas/
├── index.html
├── dashboard.html
├── dataset.html
├── about.html
├── README.md
├── CONTRIBUTING.md
├── data/
│   └── energy_consumption.csv
├── assets/
│   ├── logo.svg
│   ├── favicon.svg
│   ├── images/
│   │   ├── analytics-hero.webp
│   │   ├── dataset-upload.webp
│   │   ├── empty-dataset.webp
│   │   └── renewable-energy.webp
│   └── icons/
│       ├── chart.svg
│       ├── grid.svg
│       ├── info.svg
│       ├── local.svg
│       ├── missing.svg
│       ├── number.svg
│       ├── table.svg
│       └── upload.svg
├── css/
│   ├── variables.css
│   ├── style.css
│   ├── dashboard.css
│   ├── dataset.css
│   └── responsive.css
└── js/
    ├── app.js
    ├── csvParser.js
    ├── fileHandler.js
    ├── statistics.js
    ├── chart.js
    ├── table.js
    ├── storage.js
    └── utils.js
```

| File | Responsibility |
| --- | --- |
| index.html | Home, import, sample metadata and instructions |
| dashboard.html | Sidebar, current file, statistics, chart and preview |
| dataset.html | File metadata, complete paginated table and navigation |
| about.html | Purpose, supported input, local processing and privacy |
| README.md / CONTRIBUTING.md | Application reference / collaboration and review |
| energy_consumption.csv | Synthetic site-day records |
| logo.svg / favicon.svg | Brand mark and browser tab |
| analytics-hero.webp / dataset-upload.webp | Home illustration and import artwork |
| empty-dataset.webp / renewable-energy.webp | Empty workspace artwork and sample cover |
| chart.svg / grid.svg / info.svg / local.svg | Visualization, overview, about and local processing icons |
| missing.svg / number.svg / table.svg / upload.svg | Missing cells, numerical fields, records and file input icons |
| variables.css | Palette, borders, shadows and radius |
| style.css | Shared components, home, About and dialogs |
| dashboard.css | Application shell, sidebar, filters and plot |
| dataset.css | Scroll containers, sticky table headings, pagination |
| responsive.css | Compact navigation, layout breakpoints and narrow screens |
| app.js | Page selection, state, summaries and clear action |
| csvParser.js | Quoting rules, field boundaries and record validation |
| fileHandler.js | File checks, FileReader, sample loading and drop events |
| statistics.js | Numerical classification and counts |
| chart.js | Group means, axes, bars and resize handling |
| table.js | Safe table construction and page offsets |
| storage.js | IndexedDB transactions |
| utils.js | DOM creation, formatting and error display |

## CSV parsing and validation

A local file must have a case-insensitive .csv suffix, a nonzero size and at most 2 MiB. The filename is only an initial check. The parser also examines the contents. Use UTF-8, comma separators, up to 200 columns and at most 100,000 data cells. Use a header row with distinct, nonempty names and at least one record.

The parser removes a leading byte order mark and scans characters once. Outside quotes, a comma ends the current field. CR, LF and CRLF end a record. Inside quotes, commas and line breaks remain data. Two double quotes represent one literal quote. After a closing quote, the next non-whitespace character must be a delimiter or record boundary.

Fields are trimmed at their edges, including quoted fields. Blank physical lines are ignored. Explicit empty fields, including trailing commas, retain their column positions. Header matching is case-sensitive. Wrong row widths, malformed quoting, null characters and Unicode replacement characters produce errors. A row number in a width error refers to the data record, excluding headers and skipped blank lines.

```csv
Site,Notes,Output
"East, block A","Operator said ""ready""",340
West,,0
```

This gives two records and one missing cell. Zero is present. The parser returns arrays of strings so identifiers retain their original formatting in the table.

## Statistics and numerical detection

For R records and C headers, the total data cell count is R × C. Missing count is the sum of cells whose trimmed text is empty. Literal NA and null strings are ordinary text.

A numerical column must contain at least one nonempty value, and every nonempty value must match a signed decimal or scientific notation and convert to a finite JavaScript number. For example, -2.5, .8 and 3e2 qualify. Currency symbols, grouping commas and percent signs are text. Pure digit identifiers also satisfy this rule. The sample prefixes IDs with EN.

## Chart rendering

The X field defines exact, case-sensitive categories. Rows with blank X or invalid Y are skipped. For each category, the plotted value is **sum of valid Y values divided by the number of valid pairs**. Means use the original numeric values, with rounding applied only to labels. The chart shows up to the first 24 groups in encounter order. Counts describe all groups and skipped records. When no numerical column or usable pair exists, a message explains why no plot is shown.

The canvas reserves 96px at left, 16px at right and a plot from y = 24 to y = 280. The scale includes zero, including for negative data. All-zero values use a 0–1 domain to avoid division by zero.

```text
slot = (width - 112) / visibleGroups
centreX = 96 + (index + 0.5) × slot
y(value) = 280 - (value - minimum) / (maximum - minimum) × 256
barHeight = absolute difference between y(value) and y(0)
```

For a 592px chart with four categories, the slot is 120px and the first centre is x = 156. With a 0–100 range, 75 lands at y = 88. Its height is 192px. Bars start at the smaller screen coordinate of the value and baseline. Grid lines split the range into five equal intervals. A ResizeObserver redraws the chart and the backing resolution scales up to twice the CSS size. Long labels are shortened on the canvas. The table retains the full text.

## Tables, search and pagination

The dashboard preview and dataset explorer provide case-insensitive substring search across cell values. An empty query restores all rows; filtering does not mutate the original dataset. The explorer uses 20 records per page. For one-based page p, the zero-based start is (p − 1) × 20. The slice stops before start + 20 or at the dataset end. Page count is the ceiling of R / 20. Page 3 therefore begins at record 41. Numbering remains continuous and boundary buttons are disabled. Headers and cells use DOM text properties so HTML-like input remains text.

## Data quality and column insights

The dashboard calculates completeness as the percentage of non-empty data cells. Each column reports its own completeness percentage and missing-value count. Columns with missing values are listed as warnings; fully populated columns are marked complete. An empty dataset has a 0% score. Column profiles also report numeric or categorical type, unique values, and numeric minimum, maximum and mean where applicable. These are descriptive checks: they do not infer whether a value is correct for the real-world subject.

## Storage and privacy

IndexedDB database DataCanvas, version 1, contains the files object store. The active key holds an object with name, size in bytes and text. One successful import replaces this entry. Invalid input is rejected before writing. Clearing deletes the entry and leaves the original file on disk intact.

The application reads selected files locally. It only fetches bundled site resources and the packaged sample. It does not transmit imported CSV contents. Browser storage is accessible to other scripts on the same origin. Use non-sensitive datasets on shared machines, remove the active copy when done and remember that private browsing or site cleanup may erase stored data.

## Energy data dictionary

The [sample](data/energy_consumption.csv) represents ten fictional sites in ten Indian states over the 30 days of April 2026. It is synthetic educational data. The image is illustrative and does not depict a measured site.

| Column | Type and unit | Meaning |
| --- | --- | --- |
| Record_ID | Text | Unique EN-prefixed site-day identifier |
| Date | YYYY-MM-DD | Simulated daily observation |
| Region | Text | Broad Indian geographical grouping |
| State | Text | Site state |
| Energy_Source | Text | Solar, Wind, Hydro or Biomass |
| Energy_Generated_kWh | Number, kWh | Gross daily generation |
| Energy_Consumed_kWh | Number, kWh | Energy delivered to local loads |
| Operating_Cost_INR | Number, INR | Modelled daily operating cost |
| Carbon_Emissions_kg | Number, kg | Illustrative emissions associated with generation |
| Efficiency_Percentage | Number, percent | Delivered energy as a percentage of generation |

### Sample records

```csv
Record_ID,Date,Region,State,Energy_Source,Energy_Generated_kWh,Energy_Consumed_kWh,Operating_Cost_INR,Carbon_Emissions_kg,Efficiency_Percentage
EN0001,2026-04-01,West,Gujarat,Solar,4295,3951.40,4885.50,176.09,92.0
EN0002,2026-04-01,West,Maharashtra,Wind,3755,3503.41,5804.50,45.06,93.3
```

### Synthetic assumptions

Generation varies by site and day. Consumption equals generated kWh multiplied by delivery efficiency divided by 100, rounded to two decimals. Efficiency here measures delivery, not conversion of sunlight or wind into electricity. The model uses delivery ratios from 90 to 98 percent. Daily cost is a source-specific rate times generation plus a fixed site allowance. The illustrative INR/kWh rates are Solar 1.1, Wind 1.5, Hydro 1.8 and Biomass 3.4. Emissions use respective factors of 0.041, 0.012, 0.024 and 0.086 kg/kWh. These are fictional assumptions and should not be used as reference rates. Every 53rd cost and 47th emissions value is blank.

## Design system

An 8px spacing rhythm separates groups, with tighter spacing for controls. Inter is used when installed, otherwise the browser selects the system sans serif. Tabular numerals align counts and the row index uses monospace. Images retain their aspect ratios.

| Role | Colour |
| --- | --- |
| Background / surface | #F7F9FC / #FFFFFF |
| Sidebar and main text | #0F172A |
| Primary / secondary | #2563EB / #0D9488 |
| Chart accents | #F59E0B / #8B5CF6 |
| Secondary text / borders | #64748B / #E2E8F0 |
| Success / error tokens | #16A34A / #DC2626 |

## Manual tests

Run the automated JavaScript core tests from the `DataCanvas` directory with Node.js 20 or later:

```bash
node --test tests/*.test.cjs
```

The same command runs automatically in GitHub Actions when files under `DataCanvas/` change. The checklist below covers browser-only behaviour that the Node.js tests do not exercise.

| Action | Expected result |
| --- | --- |
| Open a fresh Dashboard | Empty state with import and sample controls |
| Load the sample from Home | 300 records, 10 columns, five numerical columns and 11 missing cells |
| Drag one valid CSV onto the import area | Dashboard displays the new file |
| Drop multiple files | Message requests one CSV |
| Select an empty or incorrectly named file | Error is shown and stored data remains unchanged |
| Import the quoted example above | Embedded comma and quote remain in their cells |
| Use line breaks inside a quoted field | Field stays in one record |
| Repeat using CR, LF and CRLF separators | Counts remain equal |
| Supply duplicate headers or the wrong row width | Validation rejects the file |
| Enter an unmatched opening quote | A closing quote error is shown |
| Include an HTML-like cell | The literal text appears in the table |
| Use a column of zeros and blanks | Zeros remain numerical and blanks count as missing |
| Load text-only data | Summary and table remain readable with a chart explanation |
| Plot values −3 and 6 under two labels | Bars extend below and above the zero line |
| Use 30 distinct X categories | Coverage note shows 24 of 30 groups |
| Navigate the sample to page 15 | Records 281–300 appear and Next is disabled |
| Search for a term and export CSV | Download contains only matching rows and the original headers |
| Export values containing commas, quotes and line breaks | CSV quoting and escaped quotes preserve the original cell values |
| Reload the explorer on the same origin | Active filename and records persist |
| Cancel Clear and then confirm Clear | First the data remains, then the empty state appears |
| Check 1440, 1280, 1024, 768, 390 and 360px widths | Navigation remains reachable and tables and charts scroll inside their containers |

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Sample will not open | Launch with Live Server and check the data directory and filename. |
| One column appears unexpectedly | Export with commas instead of semicolons or tabs. |
| A measure is absent from Y options | Look for currency symbols, unit suffixes or text mixed into numerical cells. |
| Chart shows fewer groups | Read the coverage note and check for missing pairs or repeated labels. |
| Data is unavailable after reload | Confirm the same host, port, profile and browser storage permission. |
| File exceeds a limit | Export a smaller set of rows or columns before importing. |

## Git and GitHub workflow

Read [CONTRIBUTING.md](CONTRIBUTING.md) for branch conventions and review details. Check related discussions, branch from upstream main, verify behaviour with reproducible data and submit a pull request to the Web Development repository. **Your pull request is your submission.**

## Acknowledgements

Created for the JIT ACM Student Chapter’s 15 Days Dev Challenge 2026. Original generated artwork illustrates the interface. Data graphics are drawn from the active records. Thanks to the participants, mentors and reviewers who verify the application.

## MIT License

Copyright (c) 2026 DataCanvas contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
