# OrangeHRM Automation

Automated UI, API, and integration tests for the OrangeHRM demo application using **Playwright and JavaScript**.

The project demonstrates test automation practices, reusable test architecture, API testing, UI/API integration, and CI execution with GitHub Actions.

## Tech Stack

- **Language:** JavaScript
- **Test framework:** Playwright Test
- **UI automation:** Playwright locators and assertions
- **API testing:** Playwright APIRequestContext
- **Design pattern:** Page Object Model (POM)
- **Test architecture:** Custom fixtures and API client
- **CI/CD:** GitHub Actions
- **Reporting:** Playwright HTML Report

## Application Under Test

OrangeHRM Open Source Demo

https://opensource-demo.orangehrmlive.com/

The project focuses on login, dashboard, and employee management (PIM) functionality.

## Test Coverage

### UI Tests
- Login with valid and invalid credentials
- Validation of required login fields
- Dashboard content verification
- PIM navigation and employee-related workflows
- Employee creation and generated employee ID verification

### API Tests
- Create an employee
- Search for an employee
- Update employee details
- Delete an employee
- Validate API responses for invalid requests
- Verify behavior for duplicate employee IDs
- Check unauthorized access

### Integration Tests
- Combine API and UI workflows
- Verify employee data across API and UI
- Validate consistency between backend responses and the user interface

## Project Structure

```text
.
├── api/
│   └── clients/
│       └── PIMApiClient.js
├── fixtures/
│   └── test.js
├── pages/
│   ├── components/
│   │   ├── HeaderComponent.js
│   │   └── NavigationComponent.js
│   ├── BasePage.js
│   ├── LoginPage.js
│   ├── DashboardPage.js
│   └── PIMPage.js
├── test-data/
│   ├── factories/
│   │   └── employee.factory.js
│   └── test-data.constants.js
├── tests/
│   ├── api/
│   │   └── pim-api.spec.js
│   ├── integration/
│   │   └── pim-api-ui.spec.js
│   └── ui/
│       ├── dashboard/
│       ├── login/
│       └── pim/
├── .github/
│   └── workflows/
├── playwright.config.js
└── package.json
```

## Architecture and Best Practices

- **Page Object Model:** Page-specific locators and actions are encapsulated in page classes.
- **Custom fixtures:** Reusable page objects and the API client are provided through Playwright fixtures.
- **API client:** Employee-related API requests are centralized in `PIMApiClient`.
- **Assertions:** Playwright's auto-waiting assertions are used to reduce timing-related test failures.
- **Test data:** Employee IDs are generated dynamically to reduce collisions between test runs.
- **Cleanup:** Created test data is cleaned up where applicable.
- **Negative testing:** API validation errors, missing parameters, duplicate IDs, and unauthorized requests are covered.

## Running Tests Locally

Install dependencies:

```bash
npm ci
```

Install Playwright browsers:

```bash
npx playwright install
```

Run all tests:

```bash
npm test
```

Run tests with a visible browser:

```bash
npm run test:headed
```

Open Playwright UI mode:

```bash
npm run test:ui
```

Open the HTML report:

```bash
npm run report
```

## Continuous Integration

The project uses **GitHub Actions** to execute Playwright tests automatically on pushes and pull requests to the configured branches.

The workflow:

1. Checks out the repository.
2. Sets up Node.js.
3. Installs project dependencies and Playwright browsers.
4. Runs the automated test suite.
5. Uploads the Playwright HTML report and test results as workflow artifacts.

The Playwright configuration also supports retries in CI and captures traces, screenshots, and videos for failed tests according to the configured settings.

## Test Reports and Debugging

After a GitHub Actions run, open the workflow artifacts to download the HTML report and test results.

These artifacts help investigate failed tests and identify timing issues, unexpected UI behavior, and other execution problems.

## Repository

[OrangeHRMAutomation on GitHub](https://github.com/annagetman/OrangeHRMAutomation)
