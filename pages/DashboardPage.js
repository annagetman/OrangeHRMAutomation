import { BasePage } from "./BasePage";

export class DashboardPage extends BasePage {
  constructor(page) {
    super(page);

    this.dashboardHeading = page.getByRole("heading", {
      level: 6,
      name: "Dashboard",
      exact: true,
    });
  }

  async openDashboard() {
    await this.page.goto("dashboard/index");
  }

  getSectionTitle(name) {
    return this.page.locator(".oxd-text.oxd-text--p", {
      hasText: name,
    });
  }
}