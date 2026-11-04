import { test as base, expect } from "@playwright/test";
import { LoginPage } from "../pages/LoginPage";
import { DashboardPage } from "../pages/DashboardPage";
import { PIMPage } from "../pages/PIMPage";
import { BasePage } from "../pages/BasePage";
import { PIMApiClient } from "../api/clients/PIMApiClient";
import { EmployeeFactory } from "../test-data/factories/employee.factory";

export const test = base.extend({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

authenticatedPimApi: async ({ page, loginPage }, use) => {
  if (!process.env.ADMIN_USERNAME || !process.env.ADMIN_PASSWORD) {
    throw new Error("Admin credentials are missing in .env");
  }

  await loginPage.open();

  await loginPage.login(
    process.env.ADMIN_USERNAME,
    process.env.ADMIN_PASSWORD
  );

  // Wait until login is completed
await page.waitForURL(/\/dashboard(\/|$)/);

  console.log("Login successful:", page.url());

  const pimApi = new PIMApiClient(page.request);

  await use(pimApi);
},

  createdEmployee: async ({ authenticatedPimApi }, use) => {
    const employee = EmployeeFactory.create();

    // Setup: create employee
    const response = await authenticatedPimApi.createEmployee(employee);

    if (!response.ok()) {
      const errorBody = await response.text();

      throw new Error(
        `Failed to create employee: ${response.status()}, ${errorBody}`,
      );
    }

    const body = await response.json();
    const empNumber = body?.data?.empNumber;

    if (empNumber == null) {
      throw new Error("Employee ID was not returned by API");
    }

    try {
      await use({
        ...employee,
        empNumber,
      });
    } finally {
      // Teardown: delete employee
      const deleteResponse =
        await authenticatedPimApi.deleteEmployee(empNumber);

      if (!deleteResponse.ok()) {
        const errorBody = await deleteResponse.text();

        throw new Error(
          `Failed to delete employee ${empNumber}: ${deleteResponse.status()}, ${errorBody}`,
        );
      }
    }
  },

  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },

  pimPage: async ({ page }, use) => {
    await use(new PIMPage(page));
  },

  basePage: async ({ page }, use) => {
    await use(new BasePage(page));
  },

  pimApi: async ({ page }, use) => {
    await use(new PIMApiClient(page.request));
  },
});

export { expect };
