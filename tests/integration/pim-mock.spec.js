import { test, expect } from "../../fixtures/test";

test.describe("Mock PIM API", () => {
  test("PIM displays empty employee list when API returns empty data", async ({
    pimPage,
    loginPage,
    page,
  }) => {
    await page.route("**/api/v2/pim/employees**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          data: [],
          meta: {
            total: 0,
          },
        }),
      });
    });

    await loginPage.open();

    await loginPage.login(
      process.env.ADMIN_USERNAME,
      process.env.ADMIN_PASSWORD
    );

    await expect(page).toHaveURL(/\/dashboard/);

    await pimPage.openPIM();

    await pimPage.verifyEmptyEmployeeList();
  });
});