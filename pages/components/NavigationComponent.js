export class Navigation {
  constructor(page) {
    this.page = page;
    this.searchInput = page.getByPlaceholder("Search");
    this.backNavPanelButton = page.locator(".oxd-main-menu-search .oxd-icon-button");
  }
  
  getMenuItem(name) {
    return this.page.getByText(name, { exact: true });
  }
}
