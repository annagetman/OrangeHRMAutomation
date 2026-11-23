import { test as setup, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const authFile = path.resolve("playwright/.auth/admin.json");

setup("authenticate as admin", async ({ page }) => {
  if (!process.env.ADMIN_USERNAME || !process.env.ADMIN_PASSWORD) {
    throw new Error("Admin credentials are missing in .env");
  }

  const response = await page.goto("auth/login");

console.log("Login response status:", response?.status());
console.log("Current URL:", page.url());

const usernameInput = page.getByPlaceholder("Username");

await expect(usernameInput).toBeVisible({
  timeout: 15000,
});

await usernameInput.fill(process.env.ADMIN_USERNAME);
await page.getByPlaceholder("Password").fill(process.env.ADMIN_PASSWORD);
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
  const cookies = await page.context().cookies();

console.log(
  "Saved auth cookies:",
  cookies.map(({ name, domain, expires, sameSite, secure, httpOnly }) => ({
    name,
    domain,
    expires,
    sameSite,
    secure,
    httpOnly,
  })),
);
  await page.reload();
  await expect(page).toHaveURL(/\/dashboard/);
  await expect(dashboardHeading).toBeVisible();

  console.log("Admin authentication state saved successfully.");
});
