# OrangeHRMTask

Automated end-to-end UI tests for the [OrangeHRM demo application](https://opensource-demo.orangehrmlive.com/) using [Playwright](https://playwright.dev/) and TypeScript.

## Project overview

This project covers key OrangeHRM flows with browser automation:

- **Login** — valid credentials, invalid credentials, missing fields, and forgot-password behavior
- **Dashboard** — Time at Work and Employee Distribution by Sub Unit charts
- **Admin / PIM** — create an employee, then add, edit, and delete a system user
- **My Info** — upload, download, and delete an attachment
- **Recruitment** — create a vacancy and search by filters

Tests use the Page Object Model, external JSON test data, and a shared authenticated session so most suites skip repeated login.

## Prerequisites

- [Node.js](https://nodejs.org/) (LTS recommended)
- npm (comes with Node.js)
- Network access to `https://opensource-demo.orangehrmlive.com/`

## Setup

1. Clone the repository and open the project folder:

   ```bash
   git clone https://github.com/bogdanromanovych/OrangeHRMTask.git
   cd OrangeHRMTask
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Install Playwright browsers:

   ```bash
   npx playwright install
   ```

4. Configure environment settings in `resources/env.json`.

   Create the file if it does not already exist. All tests use `resources/env.json`.

   Fill these keys with your target OrangeHRM instance values:

   | Key | Description |
   |---|---|
   | `url` | Base URL of the OrangeHRM instance under test |
   | `username` | Login username used by auth setup and login tests |
   | `password` | Login password for that user |

   Example shape (replace the placeholders with your own values):

   ```json
   {
     "url": "<your-orangehrm-url>",
     "username": "<your-username>",
     "password": "<your-password>"
   }
   ```

   For GitHub Actions, set repository variables `ORANGEHRM_URL`, `ORANGEHRM_USERNAME`, and `ORANGEHRM_PASSWORD`. The workflow writes `resources/env.json` from those variables before running tests.

## How to run the tests

Run the full suite:

```bash
npx playwright test
```

Run a specific file:

```bash
npx playwright test tests/login.test.ts
```

Run in headed mode (visible browser):

```bash
npx playwright test --headed
```

Open the HTML report after a run:

```bash
npx playwright show-report
```

### Auth and projects

`playwright.config.ts` defines three projects:

| Project | Purpose |
|---|---|
| `setup` | Logs in once and saves storage state to `playwright/.auth/user.json` |
| `chromium` | Unauthenticated tests (`login.test.ts` only) |
| `chromium-authenticated` | All other tests; reuses saved auth state and depends on `setup` |

Authenticated tests load the saved session automatically. Re-run `setup` (or the full suite) if the session expires.

## Project structure and approach

```
OrangeHRMTask/
├── pages/                  # Page Object classes (locators + actions)
├── tests/                  # Playwright test specs and auth setup
│   └── auth.setup.ts       # One-time login; writes storage state
├── resources/
│   ├── env.json            # Base URL and credentials (gitignored; create locally / in CI)
│   └── test-data/          # JSON fixtures and upload files
├── playwright/
│   └── .auth/              # Saved authenticated browser state
└── playwright.config.ts    # Projects, retries, reporters
```

**Approach:**

- **Page Object Model** — UI interactions live in `pages/*.page.ts`; tests stay focused on flow and assertions.
- **Data-driven cases** — login negatives and similar scenarios iterate over JSON in `resources/test-data/`.
- **Auth reuse** — `auth.setup.ts` authenticates once; authenticated projects inject `storageState` so suites start logged in.
- **Unique data** — user, vacancy, and attachment flows append timestamps so parallel or repeated runs do not collide on the shared demo environment.
- **Chromium only** — configured for Desktop Chrome; extend `projects` in `playwright.config.ts` for other browsers if needed.

## Assumptions, limitations, or suggestions for improvement

### Assumptions

- The system under test is the public OrangeHRM demo, accessed with Admin credentials from `resources/env.json`.
- Covered scenarios are smoke / core-regression flows (login, dashboard charts, user CRUD, attachments, vacancy search), not exhaustive product coverage.
- Without formal acceptance criteria, tests follow observable demo behavior and common HRM expectations for those flows.
- Timestamp-based unique names are enough to reduce collisions when multiple runs share the same demo instance.

### Limitations

- The shared demo environment is unstable by nature: other users and parallel runs can create, edit, or delete the same data.
- There is no dedicated test environment or isolated test account, so suite stability depends on current demo state.
- Setup and teardown for several flows are still UI-driven, which increases runtime and flakiness risk.
- The suite runs on Chromium only.
- Chart checks rely on widget metadata (title, legend, canvas drawing). They do not do full visual/pixel comparison.
- API helpers use OrangeHRM’s session-based `/api/v2` endpoints; that contract may change and is not a guaranteed public API.

### Suggestions for improvement

- Extend API usage beyond the subunit chart flow so employee, user, and vacancy prerequisites are created and cleaned up via API, while UI stays focused on assertions.
- Move runs to a dedicated OrangeHRM environment with a dedicated automation account.
- Add `workflow_dispatch` pipelines that can run selected suites on demand.
- Publish Playwright HTML reports to GitHub Pages (or keep richer report history via artifacts) for easier failure triage over time.
- Broaden browser coverage when a stable environment is available.
