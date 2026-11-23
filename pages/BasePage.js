import { expect } from "@playwright/test";

export class BasePage {
  constructor(page) {
    this.page = page;
    this.headerUserDropdown = page.locator(".oxd-topbar-header-userarea");
    this.dropdownMenu = page.locator("ul.oxd-dropdown-menu[role='menu']");
    this.dropdownItems = page.locator(
      "ul.oxd-dropdown-menu[role='menu'] a.oxd-userdropdown-link",
    );
  }

  async clickSaveButton(sectionTitle = null) {
    if (sectionTitle) {
      await this.page
        .locator(".orangehrm-card-container, .orangehrm-horizontal-padding")
        .filter({ hasText: sectionTitle })
        .locator('button[type="submit"]')
        .click();
    } else {
      // Якщо на сторінці лише одна кнопка Save
      await this.page
        .locator('button[type="submit"]', { hasText: "Save" })
        .click();
    }
  }

  /**
   * @param {string} optionName - Назва пункту меню (наприклад: "Logout", "Support", "About")
   */
  async selectUserDropdownOption(optionName) {
    await this.headerUserDropdown.click();

    await expect(this.dropdownMenu).toBeVisible({ timeout: 5000 });

    const option = this.dropdownItems.filter({ hasText: optionName });

    await expect(option).toBeVisible();
    await option.click();
  }
}
