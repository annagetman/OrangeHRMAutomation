import { test as base, expect } from "@playwright/test";
import { LoginPage } from "../pages/LoginPage";
import { DashboardPage } from "../pages/DashboardPage";
import { PIMPage } from "../pages/PIMPage";
import { BasePage } from "../pages/BasePage";
import { PIMApiClient } from "../api/clients/PIMApiClient";
import { EmployeeFactory } from "../test-data/factories/employee.factory";
import { AdminApiClient } from "../api/clients/AdminApiClient";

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
      process.env.ADMIN_PASSWORD,
    );

    await expect(page).toHaveURL(/\/dashboard/);

    const pimApi = new PIMApiClient(page.request);

    await use(pimApi);
  },

  adminApi: async ({ page, authenticatedPimApi }, use) => {
    const adminApi = new AdminApiClient(page.request);

    await use(adminApi);
  },

  essPimApi: async ({ page, loginPage }, use) => {
    if (!process.env.ESS_USERNAME || !process.env.ESS_PASSWORD) {
      throw new Error("ESS credentials are missing in .env");
    }

    await loginPage.open();

    await loginPage.login(process.env.ESS_USERNAME, process.env.ESS_PASSWORD);

    const errorMessage = page.locator(".oxd-alert-content-text");

    if (await errorMessage.isVisible()) {
      console.log("Login error:", await errorMessage.innerText());
    }

    await expect(page).toHaveURL(/\/dashboard/);

    const pimApi = new PIMApiClient(page.request);

    await use(pimApi);
  },

  createdEmployee: async ({ authenticatedPimApi }, use) => {
    const employee = EmployeeFactory.create();

    const response = await authenticatedPimApi.createEmployee(employee);

    if (!response.ok()) {
      throw new Error(`Failed to create employee: ${response.status()}`);
    }

    const body = await response.json();
    const empNumber = body.data.empNumber;

    try {
      await use({
        ...employee,
        empNumber,
      });
    } finally {
      const deleteResponse =
        await authenticatedPimApi.deleteEmployee(empNumber);

      if (!deleteResponse.ok()) {
        throw new Error(
          `Failed to delete employee: ${deleteResponse.status()}`,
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

  adminApi: async ({ authenticatedPimApi }, use) => {
    // Використовуємо той самий авторизований browser context,
    // у якому вже виконано Admin login.
    const adminApi = new AdminApiClient(authenticatedPimApi.request);

    await use(adminApi);
  },
});

export { expect };
