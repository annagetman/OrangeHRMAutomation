import { expect } from "@playwright/test";

export class LoginPage {
  constructor(page) {
    this.page = page;
    this.usernameInput = page.getByPlaceholder("Username");
    this.passwordInput = page.getByPlaceholder("Password");
    this.loginButton = page.getByRole("button", { name: "Login" });
    this.invalidLoginErrorMessage = page.locator(".oxd-alert-content-text");
    this.invalidLoginFieldErrorMessage = page.locator(
      ".oxd-input-field-error-message",
    );
    this.forgotPasswordLink = page.locator(
      ".orangehrm-login-forgot > .orangehrm-login-forgot-header",
    );
    this.linkedInLink = page.locator('a[href*="linkedin"]');
    this.facebookLink = page.locator('a[href*="facebook"]');
    this.twitterLink = page.locator('a[href*="twitter"]');
    this.youtubeLink = page.locator('a[href*="youtube"]');
  }

  async open() {
    await this.page.goto("auth/login");
    await expect(this.usernameInput).toBeVisible();
  }

  async login(username, password) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }
}
