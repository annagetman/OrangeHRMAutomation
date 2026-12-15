import { test, expect } from "../../../fixtures/test";

test.describe("Login", () => {
  test("Login with valid credentials", async ({ page, loginPage }) => {
    await loginPage.open();
    await loginPage.login(
      process.env.ADMIN_USERNAME,
      process.env.ADMIN_PASSWORD,
    );

    await expect(
      page.getByRole("heading", { name: "Dashboard" }),
    ).toBeVisible();
  });

  test("Login with invalid credentials - valid username + invalid password", async ({
     page,
    loginPage,
  }) => {
    await loginPage.open();

    await loginPage.login("Admin", "wrongpassword");
    await expect(loginPage.invalidLoginErrorMessage).toContainText(
      /Invalid credentials/i,
     // { timeout: 15000 },
    );
    await expect(page).toHaveURL(/auth\/login/);

    await expect(page.getByRole("button", { name: "Login" })).toBeVisible();
  });

  test("Login with invalid credentials - invalid username + invalid password", async ({
    page,
    loginPage,
  }) => {
    await loginPage.open();

    await loginPage.login("Admin8899", "wrongpassword");
    await expect(loginPage.invalidLoginErrorMessage).toContainText(
      /Invalid credentials/i,
    //  { timeout: 15000 },
    );
    await expect(page).toHaveURL(/auth\/login/);

    await expect(page.getByRole("button", { name: "Login" })).toBeVisible();
  });

  test("Login with invalid credentials - empty username + valid password", async ({
    page,
    loginPage,
  }) => {
    await loginPage.open();

    await loginPage.login("", "admin123");
    await expect(loginPage.invalidLoginFieldErrorMessage).toContainText(
      /Required/i,
     // { timeout: 15000 },
    );
    await expect(page).toHaveURL(/auth\/login/);

    await expect(page.getByRole("button", { name: "Login" })).toBeVisible();
  });

  test("Login with invalid credentials - valid username + empty password", async ({
    page,
    loginPage,
  }) => {
    await loginPage.open();

    await loginPage.login("Admin", "");
    await expect(loginPage.invalidLoginFieldErrorMessage).toContainText(
      /Required/i,
    //  { timeout: 15000 },
    );
    await expect(page).toHaveURL(/auth\/login/);

    await expect(page.getByRole("button", { name: "Login" })).toBeVisible();
  });

  test("Login with invalid credentials - empty username + empty password", async ({
    page,
    loginPage,
  }) => {
    await loginPage.open();

    await loginPage.login("", "");
    await expect(loginPage.invalidLoginFieldErrorMessage).toHaveCount(2);
    await expect(loginPage.invalidLoginFieldErrorMessage).toHaveText([
      "Required",
      "Required",
    ]);

    await expect(page).toHaveURL(/auth\/login/);

    await expect(page.getByRole("button", { name: "Login" })).toBeVisible();
  });

  test("Login page footer links are visible", async ({ loginPage }) => {
    await loginPage.open();

    await expect(loginPage.facebookLink).toHaveAttribute("href", /facebook/);
    await expect(loginPage.linkedInLink).toHaveAttribute("href", /linkedin/);
    await expect(loginPage.twitterLink).toHaveAttribute("href", /twitter/);
    await expect(loginPage.youtubeLink).toHaveAttribute("href", /youtube/);
  });
});
