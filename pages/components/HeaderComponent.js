export class HeaderComponent {
  constructor(page) {
    this.page = page;
    this.upgradeHeaderButton = page.getByRole("button", { name: "Upgrade" });
    this.userProfileDropdown = page.locator(".oxd-userdropdown-name");
    this.helpHeaderButton = page.locator('button[title="Help"]');
  }
}