import { test as setup, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const authFile = path.resolve("playwright/.auth/admin.json");

setup("authenticate as admin", async ({ page }) => {
  if (!process.env.ADMIN_USERNAME || !process.env.ADMIN_PASSWORD) {
    throw new Error("Admin credentials are missing in .env");
  }

  await page.goto("auth/login");

  await page.getByPlaceholder("Username").fill(
    process.env.ADMIN_USERNAME
  );

  await page.getByPlaceholder("Password").fill(
    process.env.ADMIN_PASSWORD
  );

  await page.getByRole("button", { name: "Login" }).click();

  await expect(page).toHaveURL(/\/dashboard/);

  const dashboardHeading = page.getByRole("heading", {
    level: 6,
    name: "Dashboard",
    exact: true,
  });

  await expect(dashboardHeading).toBeVisible();

  fs.mkdirSync(path.dirname(authFile), { recursive: true });

  await page.context().storageState({
    path: authFile,
  });

  console.log("Admin authentication state saved successfully.");
});