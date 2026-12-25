# PROJECT: FolioCraft – Interactive Portfolio Builder
### JIT ACM 15 Days Dev Challenge 2026 | Web Development

Act as a professional UI/UX designer and senior frontend developer. Build a modern, creative, fully responsive portfolio builder called **FolioCraft**.

The main objective is to allow students and freshers to create professional personal portfolios through a simple form without writing any code.

The most important feature of this project is **REAL-TIME LIVE PREVIEW**. Whenever users type or modify their information, the portfolio preview must update instantly without requiring them to save first.

---

## 1. STRICT TECHNOLOGY STACK AND FOLDER STRUCTURE

Use ONLY:
- HTML5
- CSS3
- Vanilla JavaScript
- Browser LocalStorage

Do NOT use:
- React, Angular, Vue or other frameworks.
- Bootstrap or Tailwind CSS.
- jQuery.
- Backend or database.
- External libraries or unnecessary dependencies.

Follow this existing folder structure EXACTLY:

```text
FolioCraft/
│
├── index.html
├── builder.html
├── preview.html
│
├── css/
│   └── style.css
│
└── js/
    ├── main.js
    └── builder.js
```

First inspect the existing project files. Reuse and update them instead of creating duplicate files or unnecessary folders. Do not delete existing working functionality.

---

## 2. DESIGN DIRECTION – CLEAN, CREATIVE AND MODERN

Create a premium-looking interface inspired by modern SaaS products and creative portfolio platforms.

Visual direction:
- Minimal but creative.
- Modern typography.
- Beautiful whitespace and spacing.
- Soft neutral backgrounds.
- One attractive accent color.
- Subtle gradients where appropriate.
- Rounded cards and buttons.
- Elegant shadows.
- Smooth transitions and micro-interactions.
- Professional and consistent design across all pages.

Avoid:
- Overcrowded layouts.
- Excessive gradients.
- Too many colors.
- Unnecessary animations.
- Generic-looking forms.
- Outdated website layouts.

The UI should look like a real professional product, not a basic college HTML project.

---

## 3. HOMEPAGE – index.html

Create an attractive landing page.

### Navigation
- FolioCraft logo and brand name.
- Home.
- Features.
- About.
- Build My Portfolio CTA.

### Hero Section

Main heading:

"Your Story Deserves a Beautiful Portfolio."

Supporting text:

"Turn your ideas, education and achievements into a professional portfolio. No coding required. Just create, customize and share."

Buttons:
- Build My Portfolio
- View Example

Add an attractive visual representation of a portfolio preview beside the hero content.

### Features Section

Display visually appealing feature cards:

1. Easy Portfolio Creation
2. Real-Time Live Preview
3. Responsive Portfolio Design
4. Save and Edit Anytime

### How It Works

Show three simple steps:

1. Enter Your Details.
2. Preview Your Portfolio Live.
3. Save and Share Your Portfolio.

### Footer
- Brand name.
- Short description.
- Navigation links.
- Copyright information.

---

## 4. PORTFOLIO BUILDER – builder.html

This is the most important page.

Create a modern portfolio editor with a split-screen layout.

### Desktop Layout

Use two main panels:

LEFT PANEL – EDITOR

RIGHT PANEL – LIVE PREVIEW

The editor should contain a clean form with clearly labeled fields.

### Required Fields

1. Full Name
2. Profession / Job Title
3. Introduction / About Me
4. Education

Each field must include:
- Clear label.
- Helpful placeholder.
- Character limit where appropriate.
- Input validation.
- Proper spacing.

### LIVE PREVIEW – CORE FEATURE

Implement a fully functional real-time preview.

Expected behavior:

- When the user types their name, update the preview immediately.
- When the user changes their profession, update the professional title instantly.
- When the user edits their introduction, reflect the changes immediately.
- When the user changes education details, update the education section instantly.

There must be NO need to click Save to see these changes.

The preview must look like an actual professional portfolio, not just a text representation of the form.

Use a beautiful portfolio card design with:
- Name.
- Profession.
- About Me.
- Education.

### Responsive Live Preview

Desktop:
- Editor and preview should appear side by side.

Tablet:
- Adjust panel widths and spacing intelligently.

Mobile:
- Stack the editor and preview vertically.
- Keep the editor easy to use.
- Provide a clearly visible preview section.
- Avoid horizontal scrolling.
- Ensure all buttons and fields fit the screen.

---

## 5. SAVED PORTFOLIO PROTECTION – VERY IMPORTANT

Implement separate handling for:

1. Last Saved Portfolio.
2. Current Unsaved Draft.

Use LocalStorage with separate keys for saved portfolio and draft.

Expected functionality:

- Load the last saved portfolio when opening the builder.
- Keep the previous saved portfolio unchanged while the user edits.
- Update only the live preview when typing.
- Save the new portfolio only when the user explicitly clicks Save & Preview.
- If the user refreshes the builder, restore the unsaved draft.
- Provide a clear option to discard the draft and restore the last saved information.
- Never accidentally overwrite the saved portfolio through live preview.

The live preview must use the current form values, not just the saved LocalStorage data.

---

## 6. SAVE AND PREVIEW FUNCTIONALITY

Add a prominent button:

**Save & Preview**

When clicked:

1. Validate all required fields.
2. Prevent saving empty or whitespace-only values.
3. Save valid information to the saved portfolio LocalStorage key.
4. Update the saved portfolio.
5. Navigate to preview.html.

Also include:
- Discard Changes.
- Back to Home.

Show appropriate feedback when information is saved successfully or validation fails.

---

## 7. PORTFOLIO PREVIEW – preview.html

Create a beautiful, full-page professional portfolio.

Display:

- Full name.
- Profession.
- About Me.
- Education.

Design it as a real personal portfolio that a student could share with recruiters.

Include:
- Clean header.
- Attractive introduction section.
- Well-designed education card.
- Responsive layout.
- Edit Details button.
- Back to Home button.

The Edit Details button must reopen the builder with previously saved information.

The preview page should load the saved portfolio, not unsaved draft data.

Handle cases where no portfolio has been saved.

---

## 8. VIEW EXAMPLE FUNCTIONALITY

The homepage's View Example button should open a sample portfolio.

Requirements:
- Display realistic sample student information.
- Do not overwrite existing saved portfolio data.
- Do not modify the user's existing saved information.
- Keep sample content separate from actual saved portfolio information.

---

## 9. FORM VALIDATION

Implement proper validation using Vanilla JavaScript.

- Full name cannot be empty.
- Profession cannot be empty.
- Introduction cannot be empty.
- Education cannot be empty.
- Reject whitespace-only values.
- Enforce reasonable character limits.
- Show validation messages near the relevant fields.
- Remove validation errors when corrected.

Use semantic HTML and accessible labels.

---

## 10. RESPONSIVENESS

The website must work properly on:

- Desktop.
- Laptop.
- Tablet.
- Android phones.
- iPhones.

Important requirements:

- Mobile-first CSS where appropriate.
- Flexible layouts.
- Responsive typography.
- No horizontal overflow.
- Proper navigation on small screens.
- Touch-friendly buttons.
- Responsive editor and preview panels.
- Proper margins and padding.
- Consistent visual quality at all screen sizes.

Do not simply shrink the desktop layout. Design an appropriate mobile experience.

---

## 11. JAVASCRIPT IMPLEMENTATION

Use the existing JavaScript files:

**js/main.js**
- Homepage interactions.
- Loading saved portfolio information.
- Rendering the portfolio preview.
- Handling sample portfolio display.
- Navigation-related functionality.

**js/builder.js**
- Form handling.
- Input validation.
- Live preview updates.
- Draft management.
- LocalStorage operations.
- Save and discard functionality.
- Editing existing portfolio information.

Write clean, modular and readable JavaScript.

Use safe DOM methods such as textContent when rendering user-provided information. Do not inject untrusted form values through innerHTML.

---

## 12. FINAL TESTING

Test the following scenarios:

1. Create a new portfolio.
2. Type information and verify instant preview updates.
3. Modify every field and check its corresponding preview.
4. Refresh the builder and verify draft restoration.
5. Verify the old saved portfolio remains unchanged before saving.
6. Save a new portfolio and verify it appears on preview.html.
7. Edit an existing portfolio.
8. Discard changes and restore the previous saved version.
9. Open View Example and verify saved information remains untouched.
10. Test all navigation links.
11. Test form validation.
12. Test desktop, tablet and mobile responsiveness.
13. Check browser console for JavaScript errors.

Fix all issues before declaring the project complete.

---

## 13. FINAL DEVELOPMENT RULES

- Do not change the specified technology stack.
- Do not create unnecessary files or folders.
- Do not remove existing working functionality.
- Do not leave non-functional buttons.
- Do not use dummy live-preview functionality.
- Live preview must work with every keystroke.
- The saved portfolio must remain protected until the user explicitly saves.
- Keep the interface clean, creative, modern and professional.
- Make the complete project functional through VS Code Live Server.

At completion, provide:
1. Features implemented.
2. Files modified.
3. LocalStorage keys and their purpose.
4. Testing results.
5. Any remaining issues.

**FINAL GOAL:** Deliver a polished, responsive and fully functional FolioCraft portfolio builder with an instant live preview experience and safe separation between saved information and unsaved edits. The overall quality should be suitable for a professional frontend development challenge submission.