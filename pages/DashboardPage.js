export class DashboardPage {
  constructor(page) {
    this.page = page;
    this.dashboardHeading = page.getByRole("heading", {
      level: 6,
      name: "Dashboard",
      exact: true,
    });
  }

  async openDashboard() {
    await this.page.goto("dashboard");
  }

  getSectionTitle(name) {
    return this.page.locator(".oxd-text.oxd-text--p", {
      hasText: name,
    });
  }
}
