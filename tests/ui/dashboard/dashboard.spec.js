import { test, expect } from "../../../fixtures/test";

test.describe("Dashboard", () => {
  test("Verify dashboard page", async ({ loginPage, dashboardPage }) => {
    const expectedTitles = [
     // "Time at Work",
      "My Actions",
      "Quick Launch",
      "Buzz Latest Posts",
      //"Employee Distribution by Sub Unit",
     // "Employee Distribution by Location",
    ];

    await loginPage.open();
    await loginPage.login("Admin", "admin123");
    
    await expect(dashboardPage.dashboardHeading).toBeVisible();

    for (const title of expectedTitles) {
      await expect(dashboardPage.getSectionTitle(title)).toBeVisible();
    }
  });
});