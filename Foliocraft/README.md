# Project 1 · FolioCraft – Interactive Portfolio Builder

[Web Development](../README.md) / JIT ACM 15 Days Dev Challenge 2026

## Problem statement

Students applying for internships need a simple way to introduce themselves and share their education. FolioCraft turns a short form into a personal portfolio without requiring users to write code.

**Your challenge** is to improve one part of the experience. For example, let a student preview edits as they type while keeping their last saved portfolio intact.

## Try FolioCraft

Open [index.html](index.html) with VS Code Live Server. Select **Build my portfolio**, enter a name, profession, introduction and education, then choose **Save & preview**. Use **Edit details** to update the portfolio.

## Current features

- Responsive homepage, navigation and footer
- Four required fields with length limits and whitespace validation
- One portfolio template with a separate preview page
- Manual saving and editing through LocalStorage

The browser stores one portfolio for this site. Saving replaces the previous version. **View example** opens sample content without changing the saved portfolio.

## Code guide

| File | What it controls |
| --- | --- |
| [index.html](index.html) | Homepage and sample portfolio |
| [builder.html](builder.html) | Personal information form |
| [preview.html](preview.html) | Portfolio template |
| [css/style.css](css/style.css) | Layout, colors and responsive styles |
| [js/main.js](js/main.js) | Reading saved details and displaying the preview |
| [js/builder.js](js/builder.js) | Form validation, saving and editing |

Use HTML5, CSS3, vanilla JavaScript and LocalStorage. Keep the project free of external frameworks and backend dependencies.

## Contribution opportunities

Choose a focused improvement and test it on desktop and mobile. See the [contribution guide](CONTRIBUTING.md) for checks to run before submitting.

**Your pull request is your submission.**

| Feature | A useful first milestone |
| --- | --- |
| Multiple portfolio templates | Switch between two layouts without losing details. |
| Dark and light mode | Keep headings and fields readable in both modes. |
| Dynamic project management | Add, edit and remove project entries. |
| Profile picture upload | Validate type and size and allow removal. |
| Skills and progress indicators | Show each skill with a labeled proficiency value. |
| Live portfolio preview | Reflect typing without overwriting the saved profile. |
| Custom colors | Let users select an accent with readable contrast. |
| Social media integration | Display valid profile links and hide empty ones. |
| LocalStorage autosave | Restore a separate draft after refresh. |
| HTML download | Produce a standalone file that opens offline. |
| Print and PDF export | Hide navigation and prevent cropped text on paper. |
| Accessibility improvements | Add a skip link and an accessible validation summary. |

See [CONTRIBUTING.md](CONTRIBUTING.md) for the workflow and test checklist.
## Quick Testing Checklist

Before submitting a pull request for FolioCraft, verify these basics:

- **Form validation:** Open `builder.html` via **Build my portfolio** and try submitting blank fields or spaces-only text to confirm all four required fields (name, profession, introduction, education) enforce whitespace validation and length limits.
- **Save & preview:** Enter valid details and choose **Save & preview** to confirm `preview.html` displays the saved portfolio accurately from LocalStorage.
- **Edit details:** Select **Edit details** from the preview page, update one field, save again, and verify the new version replaces the previous saved portfolio.
- **View example isolation:** Open **View example** from `index.html` and confirm sample content displays without overwriting your saved LocalStorage portfolio.
- **Responsive layout:** Check `index.html`, `builder.html`, and `preview.html` on both desktop and mobile widths to ensure navigation, forms, and the portfolio template stay readable.

## MIT License

Copyright (c) 2026 FolioCraft contributors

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
