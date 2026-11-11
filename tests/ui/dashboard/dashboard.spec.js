import { test, expect } from "../../../fixtures/test";

test.describe("Dashboard", () => {
  test("Verify dashboard page", async ({ loginPage, dashboardPage }) => {
    const expectedTitles = ["My Actions", "Quick Launch", "Buzz Latest Posts"];

    await loginPage.open();
    await loginPage.login("Admin", "admin123");

    await expect(dashboardPage.dashboardHeading).toBeVisible();

    for (const title of expectedTitles) {
      await expect(dashboardPage.getSectionTitle(title)).toBeVisible();
    }
  });

  test.describe("Saved authentication", () => {
    test.use({
      storageState: "playwright/.auth/admin.json",
    });

    test("Verify StorageState authentication", async ({ dashboardPage }) => {
      const expectedTitles = [
        "My Actions",
        "Quick Launch",
        "Buzz Latest Posts",
      ];

      await dashboardPage.page.goto("dashboard/index");

      await expect(dashboardPage.page).toHaveURL(/\/dashboard\/index/);
      await expect(dashboardPage.dashboardHeading).toBeVisible();

      for (const title of expectedTitles) {
        await expect(dashboardPage.getSectionTitle(title)).toBeVisible();
      }
    });
  });
});
