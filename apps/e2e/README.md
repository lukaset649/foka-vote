# E2E: Cypress

Browser tests of the main user and admin flows against the real API and web. Validation and edge cases live in the API tests.

```bash
docker compose up -d db   # once
npm run e2e               # starts api + web, runs cypress headless, stops both
npm run e2e:open          # same, with the interactive Cypress runner
```

- The API runs on `127.0.0.1:3100` with the `foka_vote_e2e` database on `localhost:5433` (override with `E2E_DATABASE_URL`; the name must end with `_e2e`). `scripts/start-api.ts` migrates the database and resets a temporary uploads directory first.
- The web runs as the Vite dev server on `127.0.0.1:5174` (no PWA service worker), talking to the API through `VITE_API_URL`. Ports, URLs and the API env are in `env.ts`.
- `cypress/e2e/`: one spec per flow. Every test starts from empty tables (`db:reset` task in `cypress/support/e2e.ts`).
- `cy.seed(factory, ...args)` creates rows with the API test factories (`apps/api/test/factories.ts`) through the `db:seed` task. Arguments and results pass through JSON, so dates reach the factory and come back as ISO strings.
- `cy.loginAsAdmin()` logs in through the API once per spec (`cy.session`).
- `cypress/support/ui/`: helpers for UI parts used by more than one spec (access gate, upload form, home page sections, contest schedule, dates). Plain functions imported by specs; `cy.*` commands are kept for infrastructure (`seed`, `loginAsAdmin`). Helpers used by one spec stay in that spec.
- The UI language is forced to `pl`. Select by role, label and text (`@testing-library/cypress`), not by CSS classes.
- `cypress/fixtures/photo.jpg` (1200x900) is the upload fixture.
