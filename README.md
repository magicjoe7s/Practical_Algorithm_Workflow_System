# PAWS — Practical Algorithm & Workflow System

PAWS is a browser-based collection of veterinary clinical calculators, documentation builders, treatment references, and patient-care checklists.

## Current application

PAWS is a plain multi-page static website: ordinary HTML, CSS, and JavaScript files with no build step and no framework.

```text
index.html                  Home page: search and tool cards, grouped by category
tools/<tool>.html           One page per tool (e.g. tools/rox.html)
assets/css/paws.css         Shared styles
assets/js/common.js         Shared page code: result/error/copy helpers, accessibility, footer
assets/js/tools.js          The list of tools (title, description, category, page)
assets/js/home.js           Builds the home page cards from the tool list
assets/js/pages/<tool>.js   Each tool's on-page behaviour
src/                        Tested clinical calculations (calculators.js, math.js, sepsis.js)
tests/                      Automated tests (npm test)
```

- Every tool page shares the same header (Home button and category links), a breadcrumb, and a footer with the local-only note.
- `veterinary_calculators.html` is a compatibility redirect to the home page, and old single-page links such as `index.html#tool-rox` redirect to the tool's page.
- Scripts are classic (non-module) scripts, so pages also work when opened directly from disk.
- Calculations run locally in the browser.
- There is no backend, account system, database, network API, or persistent browser storage.
- Generated text is only transferred outside the page when a user explicitly copies it to the clipboard.

PAWS includes these workflow areas:

- Intake and documentation: informed consent, hospitalization plans, and outpatient medication instructions
- Nutrition and fluid support
- Sedation and blood-draw guidance
- Clinical scoring and calculations: BSA, EDD, APPLE, Glasgow, SOFA, ROX / modified ROX (ROX-HR), feline shock index, FENa/FECl, ATT, and DOGiBAT
- Math calculators: electrolyte ratios, free water deficit, sodium deficit, Adrogué–Madias, Fencl acid-base with unmeasured anions, blood gas compensation, A–a gradient, bicarbonate supplementation, and N:L ratio + band %
- Treatment contingencies and Rule of 20 monitoring

## Run locally

No build step is required. Open `index.html` in a modern browser.

## Adding or editing a tool

1. Copy an existing page in `tools/` (for example `tools/sofa.html`) and change its title, description, breadcrumb, tool markup, and page script. Keep the shared header and footer unchanged.
2. Put the tool's behaviour in `assets/js/pages/<tool>.js`. It should finish its set-up in a `DOMContentLoaded` handler that calls `initPage()` last.
3. Put any clinical formula in `src/` with tests in `tests/`, so it can be checked without a browser.
4. Add the tool to `assets/js/tools.js` so it appears on the home page and in search.
5. Run `npm test`. The site tests check that the page is listed, its header and footer match the other pages, its links resolve, and its buttons call functions that exist.

For consistent browser behavior, especially clipboard permissions, serve the repository from a local HTTP server rather than opening it from a `file://` URL.

## Privacy and access

PAWS currently has no application-level authentication. Anyone who can reach a hosted copy can use it.

User-entered values are read from page controls and retained only in the active browser page's DOM and JavaScript memory. The application does not use cookies, `localStorage`, `sessionStorage`, or HTTP API requests. Reloading the page clears its working state. Copying a result places that text on the operating-system clipboard.

If PAWS later stores patient information or integrates with clinical systems, authentication, authorization, encrypted transport, retention rules, audit logging, and minimum-necessary-data handling must be designed before those features are enabled.

## Clinical safety

PAWS is decision-support software, not a substitute for clinical judgment. Before production use, every formula, threshold, dose, unit, and generated instruction should have:

1. An identified clinical owner.
2. A versioned source or reference.
3. Boundary and regression tests.
4. A visible last-reviewed date.
5. A documented review and release process.

Changes to clinical logic should be isolated from visual refactoring and reviewed by an appropriately qualified clinician.

## Development direction

The proposed improvement sequence is documented in [`docs/IMPROVEMENT_PLAN.md`](docs/IMPROVEMENT_PLAN.md). PAWS will remain private-by-design and local-only: no case sharing, account system, backend, analytics, or patient-data persistence is planned. Current priorities are:

1. Expand automated tests while preserving established outputs.
2. Move remaining clinical logic from page scripts into tested functions in `src/`.
3. Improve validation, accessibility, navigation, and responsive behavior.
4. Keep all exports and clipboard actions explicit and user-initiated.

## Tests

The test suite uses Node.js' built-in test runner and has no third-party runtime dependencies:

```sh
npm test
```

Tests run automatically for pull requests and changes to `main`. Privacy regression tests also prevent accidental addition of browser persistence, form submission, or application network primitives to the runtime sources. Site tests check the tool list against the pages in `tools/`, the shared header and footer, breadcrumbs, local links, and that every page's scripts load and its buttons call functions that exist.

## Contribution approach

Use short-lived branches and pull requests. A pull request that changes a clinical calculation should include:

- The clinical reference and version used
- Examples covering normal, boundary, and invalid inputs
- Unit and rounding expectations
- Reviewer confirmation
- User-facing release notes when output changes
