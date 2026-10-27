export class BasePage {
  constructor(page) {
    this.page = page;
  }

  async clickSaveButton(sectionTitle = null) {
    if (sectionTitle) {
      await this.page
        .locator('.orangehrm-card-container, .orangehrm-horizontal-padding')
        .filter({ hasText: sectionTitle })
        .locator('button[type="submit"]')
        .click();
    } else {
      // Якщо на сторінці лише одна кнопка Save
      await this.page.locator('button[type="submit"]', { hasText: 'Save' }).click();
    }
  }
}