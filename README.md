# BriefReady — MVP

A database-backed MVP for turning rough project requests into clear, editable briefs. The web app uses **React, TypeScript, Vite, Tailwind CSS, and Lucide React**. A **FastAPI** service provides a REST API and persists project workspaces in **SQLite**.

> **MVP scope.** Projects and sample templates are seeded into SQLite on first run. Project edits, analysis, questions, deliverables, and brief sections are saved by the API, not in browser localStorage. Analysis uses server-side rules by default and optional Gemini when configured. Judge access is a no-password demo gate, not real authentication.

## Run locally

```bash
python -m venv .venv
# Windows PowerShell: .venv\Scripts\Activate.ps1
# macOS/Linux: source .venv/bin/activate
python -m pip install -r backend/requirements.txt
npm install
npm run dev
```

Open `http://localhost:5173`. The dev command starts FastAPI on port `8000` and Vite on port `5173`; Vite proxies `/api` requests to FastAPI. The SQLite database is created at `backend/briefready.db` and is seeded with sample templates and starter briefs when empty. Set `BRIEFREADY_DB` to choose another database file.

The API health check is at `http://localhost:8000/api/health`, and interactive API docs are at `http://localhost:8000/docs`.

## GitHub Pages demo

The `main` branch deploys to GitHub Pages through the workflow in `.github/workflows/pages.yml`. In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**. The published version is a static demo: projects and edits are stored in that browser's local storage, are not shared between visitors, and analysis uses local rules. The FastAPI service and Gemini integration are available only when running the app with `npm run dev`.

### Optional Gemini analysis

Copy `.env.example` to `.env`, add your Google AI Studio key to `GEMINI_API_KEY`, and restart the dev server. The key is read only by FastAPI and is never exposed to the browser. `GEMINI_MODEL` defaults to `gemini-3.8-flash` and can be changed in `.env`. With no key, the app uses the seeded portal analysis and rule-based analysis for other requests. When enabled, project request text is sent to the Gemini API; use sample or non-sensitive text for a public judging workspace. Gemini analysis is capped at 30 calls per minute per API process to reduce accidental key usage.

Gemini returns schema-constrained JSON that is validated on the server. Any result classified as confirmed without a source quote found verbatim in the request is downgraded to unclear.

### Judge access

The app opens with a no-password **Explore as judge** screen. It creates a temporary session marker in the current browser tab so judges can enter without accounts or personal details. This is only a demo gate, not real authentication or API security; everyone shares the same seeded workspace and can edit it. Restore starter data between judging sessions if needed.

### Useful commands

```bash
npm run dev        # Start the development server
npm run typecheck  # Strict TypeScript check
npm run build      # Typecheck + production build
npm run preview    # Serve the production build locally
npm test           # Playwright end-to-end tests (desktop + mobile Chromium)
node scripts/capture-screenshots.mjs  # Regenerate screenshots (server must be running)
```

For a fresh Playwright environment, install the browser once:

```bash
npx playwright install chromium
# On minimal Linux images, if shared libraries are missing:
npx playwright install-deps chromium
```

## MVP workflow

1. **Overview** — review recent briefs, filter by status, manage/rename/duplicate/delete projects, or load a sample template.
2. **Request input** — paste a request, see live character count and validation, clear safely, or load the Orbit sample.
3. **Analysis workspace** — run server-side analysis, filter Confirmed / Unclear / Missing, select a finding to highlight its source quotation, and edit or add requirements.
4. **Project brief** — edit all ten sections, preview the document, copy or download Markdown, and sync only confirmed requirements. Unresolved fields remain **“To be confirmed”**.
5. **Deliverables** — check off work, filter by category, hide completed items, and add/edit/delete deliverables with live progress.
6. **Clarification questions** — filter by group and priority, copy one or all visible questions, record client responses, mark resolved, and add/edit questions.

Extras: command palette (`Ctrl/⌘ K`), workspace switcher, seeded-data restore, guide modal, responsive sidebar, SQLite persistence, empty states, and toast feedback.

## Project structure

```text
briefready/
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── playwright.config.ts
├── public/
│   └── favicon.svg
├── scripts/
│   └── capture-screenshots.mjs
├── screenshots/                  # Generated verification screenshots
├── src/
│   ├── main.tsx
│   ├── App.tsx                   # Router + route definitions
│   ├── index.css                 # Tailwind v4 theme + component styles
│   ├── components/
│   │   ├── AppModals.tsx         # New brief, guide, workspace, command palette
│   │   ├── HighlightedText.tsx   # Source-quotation highlighting
│   │   ├── Layout.tsx            # Sidebar, topbar, footer, responsive shell
│   │   ├── Logo.tsx
│   │   ├── RequirementCard.tsx
│   │   └── ui.tsx                # Buttons, fields, modals, badges, empty states…
│   ├── context/
│   │   ├── ProjectContext.tsx    # Project UI cache + API persistence
│   │   └── UIContext.tsx         # Shared modal state
│   ├── data/
│   │   └── brief.ts              # Brief section metadata + unresolved helpers
│   ├── pages/
│   │   ├── Dashboard.tsx
│   │   ├── RequestInput.tsx
│   │   ├── Analysis.tsx
│   │   ├── BriefEditor.tsx
│   │   ├── Deliverables.tsx
│   │   └── Questions.tsx
│   ├── services/
│   │   ├── api.ts                # HTTP client for the FastAPI service
│   │   ├── briefService.ts       # Confirmed-only brief sync
│   │   ├── exportService.ts      # Markdown/text export + clipboard helpers
│   │   ├── format.ts
│   │   └── id.ts
│   └── types/
│       └── index.ts              # Shared domain types
├── backend/
│   ├── main.py                   # REST API, SQLite persistence, and seed records
│   └── requirements.txt
└── tests/
    └── briefready.spec.ts
```

## API and persistence

The UI is intentionally separated from database records and analysis:

- `src/types/index.ts` defines the domain contracts (`Project`, `Requirement`, `BriefSections`, `Deliverable`, `ClarificationQuestion`).
- `backend/main.py` owns the REST API, SQLite database initialization, seed records, server-side rule-based analysis, and optional Gemini integration.
- `src/services/api.ts` calls the API. `src/context/ProjectContext.tsx` keeps a UI cache and sends changes to the database; it is not the source of truth.
- Seeded starter projects and templates are inserted into SQLite only when their tables are empty. Reset repopulates the workspace with those seed projects.
- Main endpoints: `GET /api/projects`, `POST /api/projects`, `PUT /api/projects/{id}`, `DELETE /api/projects/{id}`, `POST /api/projects/{id}/duplicate`, `POST /api/projects/{id}/analyse`, `GET /api/templates`, `GET /api/config`, and `POST /api/reset`.

The application preserves confirmed/unclear/missing classifications and source quotations. Manual review is expected before treating any generated finding as an agreement.

## Verification

Checked after the database/API migration:

- `python -m py_compile backend/main.py` — passed.
- `node --check scripts/dev.mjs` — passed.
- `npm run typecheck` — passed.
- `npm run build` — passed.

The Playwright suite was updated for a server-backed workspace, but has not yet been run after this migration.

## Screenshots

All major pages are captured in `screenshots/`:

| Page | Desktop | Mobile |
| --- | --- | --- |
| Overview / Dashboard | `dashboard-desktop.png` | `dashboard-mobile.png` |
| Request input | `request-desktop.png` | — |
| Analysis workspace | `analysis-desktop.png` | — |
| Project brief editor | `brief-desktop.png` | — |
| Deliverables checklist | `deliverables-desktop.png` | — |
| Clarification questions | `questions-desktop.png` | — |
| New brief modal | `new-brief-modal.png` | — |
| Responsive sidebar | — | `sidebar-mobile.png` |

A self-contained gallery is available at `docs/verification.html`.

## Remaining limitations

- **Suggested questions are templates.** The server rules identify common decision gaps across scope, users, design, budget, dates, quality, and ownership. They do not replace project-specific discovery.
- **Mock judge access only.** The password-free entry screen helps judges explore. It does not secure the API or isolate users; do not expose the shared database to an untrusted network.
- **Not real AI.** The API uses curated findings for one seed request and conservative server-side keyword/sentence rules for other requests. It can miss context, synonyms, and implied dependencies; review findings with the client.
- **SQLite deployment.** The local database is a single SQLite file. Production hosting needs backups, migration management, and an appropriate managed database if concurrent multi-user use is required.
- **Export scope.** Brief export is Markdown; questions export is copied text. PDF/DOCX export is not included.
- **Browser coverage.** Browser flows have not yet been rerun after the API migration. Safari/Firefox and assistive-technology audits are also outstanding.
- **Heuristic checklist.** Suggested deliverables are a starting point, not an agreed scope or estimate.
