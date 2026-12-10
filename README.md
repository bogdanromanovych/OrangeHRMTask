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

   Create the file if it does not already exist. Tests load `resources/env.json` when present; otherwise they fall back to `resources/env.github.json`.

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
│   ├── env.ts              # Loads env.json, or env.github.json as fallback
│   ├── env.json            # Local environment config (optional if fallback is used)
│   ├── env.github.json     # Fallback / shared environment config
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

- Lack of Acceptance criteria hinders the speed at which test cases could be written and automated.
- In the future it would be good to get access to API to shorten time spent on creation and deletion of a prerequisites for the tests.
- Create a separate environment for testing and additional account for testing so test will be more stable and less affected by other tests that could be run at the same time
- Look into issue with 'path' and 'fs' showing error inside the project while working normally
- Add additional pipelines that could be manually launched with options to change features that would be tests in said run
- Add GitHub pages integration into the pipeline so report is upload there and u could have a more visual and useful history for the test runs
