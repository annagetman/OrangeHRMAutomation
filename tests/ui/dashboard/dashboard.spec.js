import { test, expect } from "../../../fixtures/test";

const expectedTitles = ["My Actions", "Quick Launch", "Buzz Latest Posts"];

test.describe("Dashboard", () => {
  test("Verify dashboard page after login", async ({
    loginPage,
    dashboardPage,
  }) => {
    await loginPage.open();
    await loginPage.login("Admin", "admin123");

    await expect(dashboardPage.dashboardHeading).toBeVisible();

    for (const title of expectedTitles) {
      await expect(dashboardPage.getSectionTitle(title)).toBeVisible();
    }
  });
});

test.describe("Dashboard with saved authentication", () => {
  test.use({
    storageState: "playwright/.auth/admin.json",
  });

  test("Verify StorageState authentication", async ({ dashboardPage }) => {
    await dashboardPage.page.goto("dashboard/index");
    await expect(dashboardPage.page).toHaveURL(/\/dashboard/);
    await expect(dashboardPage.dashboardHeading).toBeVisible();

    for (const title of expectedTitles) {
      await expect(dashboardPage.getSectionTitle(title)).toBeVisible();
    }
  });
});
