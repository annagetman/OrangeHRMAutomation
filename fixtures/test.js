import { test as base, expect } from "@playwright/test";
import { LoginPage } from "../pages/LoginPage";
import { DashboardPage } from "../pages/DashboardPage";
import { PIMPage } from "../pages/PIMPage";
import { PIMApiClient } from "../api/clients/PIMApiClient";

export const test = base.extend({
    loginPage: async ({ page }, use) => {
        await use(new LoginPage(page));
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