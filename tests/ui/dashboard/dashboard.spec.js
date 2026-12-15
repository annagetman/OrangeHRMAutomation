import { test, expect } from "../../../fixtures/test";

const expectedTitles = ["My Actions", "Quick Launch", "Buzz Latest Posts"];

test.describe("Dashboard - Authentication Positive", () => {
  test("Login with valid credentials", async ({
    loginPage,
    dashboardPage,
  }) => {
    await loginPage.open();

    await loginPage.login(
      process.env.ADMIN_USERNAME,
      process.env.ADMIN_PASSWORD,
    );

    await expect(dashboardPage.dashboardHeading).toBeVisible();

    for (const title of expectedTitles) {
      await expect(
        dashboardPage.getSectionTitle(title),
      ).toBeVisible();
    }
  });
});

test.describe("Dashboard - StorageState", () => {
  test.use({
    storageState: "playwright/.auth/admin.json",
  });

  test("Access Dashboard with saved authentication", async ({
    page,
    dashboardPage,
  }) => {
    await page.goto("dashboard/index");

    await expect(page).toHaveURL(/\/dashboard/);
    await expect(dashboardPage.dashboardHeading).toBeVisible();

    for (const title of expectedTitles) {
      await expect(dashboardPage.getSectionTitle(title)).toBeVisible();
    }
  });
});

test.describe("Dashboard - Authentication Negative", () => {
  test.use({
    storageState: {
      cookies: [],
      origins: [],
    },
  });

  test("Unauthenticated user should be redirected to Login Page", async ({
    page,
    loginPage,
  }) => {
    await page.goto("dashboard/index");

    await expect(page).toHaveURL(/\/auth\/login/);
    await expect(loginPage.usernameInput).toBeVisible();
  });
});

test.describe("Dashboard - Session Management", () => {
  test("Logout should invalidate user session", async ({
    page,
    loginPage,
    dashboardPage,
  }) => {
    // Login
    await loginPage.open();
    await loginPage.login(
      process.env.ADMIN_USERNAME,
      process.env.ADMIN_PASSWORD,
    );

    await expect(dashboardPage.dashboardHeading).toBeVisible();

    // Logout
    await dashboardPage.selectUserDropdownOption("Logout");

    await expect(loginPage.usernameInput).toBeVisible();

    // Try to access Dashboard after logout
    await page.goto("dashboard/index");

    await expect(page).toHaveURL(/\/auth\/login/);
    await expect(loginPage.usernameInput).toBeVisible();
  });
});
