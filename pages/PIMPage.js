import { BasePage } from "./BasePage";
import { expect } from "@playwright/test";

export class PIMPage extends BasePage {
  constructor(page) {
    super(page);
    this.pimMenuLink = page.getByRole("link", { name: "PIM", exact: true });
    this.expandEmployeeInfoButton = page.locator(
      "button.oxd-icon-button:has(.bi-caret-down-fill)",
    );
    this.collapseEmployeeInfoButton = page.locator(
      "button.oxd-icon-button:has(.bi-caret-up-fill)",
    );

    this.configurationPIMHeaderDropdown = page.locator(
      ".oxd-topbar-body-nav-tab-item",
      { hasText: "Configuration" },
    );
    this.employeeListPIMHeaderTab = page.getByRole("link", {
      name: "Employee List",
    });
    this.addEmployeePIMHeaderTab = page.getByRole("link", {
      name: "Add Employee",
    });
    this.reportsPIMHeaderTab = page.getByRole("link", { name: "Reports" });

    //Employee Info Section
    this.employeeInfoTitle = page.getByRole("heading", {
      level: 5,
      name: "Employee Information",
    });

    this.employeeNameInput = page
      .locator(".oxd-input-group", { hasText: "Employee Name" })
      .getByPlaceholder("Type for hints...");
    this.employeeIdInput = page
      .locator(".oxd-input-group", { hasText: "Employee Id" })
      .locator("input");

    this.searchButton = page.getByRole("button", { name: "Search" });
    this.resetButton = page.getByRole("button", { name: "Reset" });
    this.saveRequiredFieldsButton = page
      .locator(".oxd-form-actions")
      .filter({ hasText: "* Required" })
      .getByRole("button", { name: "Save" });

    //Add Employee Section
    this.firstNameAddEmployeeInput = page
      .locator(".orangehrm-card-container", { hasText: "Add Employee" })
      .getByPlaceholder("First Name");
    this.middleNameAddEmployeeInput = page
      .locator(".orangehrm-card-container", { hasText: "Add Employee" })
      .getByPlaceholder("Middle Name");
    this.lastNameAddEmployeeInput = page
      .locator(".orangehrm-card-container", { hasText: "Add Employee" })
      .getByPlaceholder("Last Name");
    this.employeeIdAddEmployeeInput = page
      .locator(".oxd-input-group", { hasText: "Employee Id" })
      .locator("input");

    //Employee List Section

    this.employeeIdPersonalDetailsInput = page.locator(
      "//h6[text()='Personal Details']/ancestor::div[contains(@class, 'orangehrm-horizontal-padding')]//label[text()='Employee Id']/ancestor::div[contains(@class, 'oxd-input-group')]//input",
    );
    this.employeeNamePersonalDetailsInput = page.locator(
      ".orangehrm-firstname",
    );

    this.employeeMiddleNamePersonalDetailsInput = page.locator(
      ".orangehrm-middlename",
    );
    this.employeeLastNamePersonalDetailsInput = page.locator(
      ".orangehrm-lastname",
    );

    //Records table

    this.addButton = page.getByRole("button", { name: "Add" });

    this.pimHeading = page.getByRole("heading", {
      level: 6,
      name: "PIM",
      exact: true,
    });

    this.idCheckbox = page.locator(
      'th.oxd-table-header-cell:has-text("Id") input[type="checkbox"]',
    );
    this.firstNameCheckbox = page.getByRole("checkbox", {
      name: "First (\x26 Middle) Name",
    });
    this.lastNameCheckbox = page.getByRole("checkbox", { name: "Last Name" });
    this.jobTitleCheckbox = page.getByRole("checkbox", { name: "Job Title" });
    this.employmentStatusCheckbox = page.getByRole("checkbox", {
      name: "Employment Status",
    });
    this.subUnitCheckbox = page.getByRole("checkbox", { name: "Sub Unit" });
    this.supervisorCheckbox = page.getByRole("checkbox", {
      name: "Supervisor",
    });
  }

  async openPIM() {
    await this.page.getByRole("link", { name: "PIM" }).click();

    await expect(this.page.getByRole("heading", { name: "PIM" })).toBeVisible();
  }

  getPIMNavItems(name) {
    return this.page.locator(".oxd-topbar-body-nav-tab", {
      hasText: name,
    });
  }

  getPIMColumnHeader(name) {
    const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return this.page.getByRole("columnheader", {
      name: new RegExp(`^${escapedName}(?:\\s|$)`),
    });
  }

  async searchEmployee(employeeId) {
    await this.employeeIdInput.fill(employeeId);
    await this.searchButton.click();
  }

  async verifyEmployeeInTable({ id, firstAndMiddleName, lastName }) {
    const row = this.page.getByRole("row").filter({
      has: this.page.getByRole("cell", {
        name: id,
        exact: true,
      }),
    });

    await expect(row).toHaveCount(1);
    await expect(row).toBeVisible();

    const cells = row.getByRole("cell");

    await expect(cells.nth(1)).toHaveText(id);

    if (firstAndMiddleName) {
      await expect(cells.nth(2)).toHaveText(firstAndMiddleName);
    }

    if (lastName) {
      await expect(cells.nth(3)).toHaveText(lastName);
    }
  }

  async verifyEmptyEmployeeList() {
    const tableRows = this.page.locator(".oxd-table-body .oxd-table-card");
    await expect(tableRows).toHaveCount(0);
  }

  getEmployeeRow(employeeId) {
    return this.page.getByRole("row").filter({
      has: this.page.getByRole("cell", {
        name: employeeId,
        exact: true,
      }),
    });
  }

  getEditEmployeeButton(employeeId) {
    return this.getEmployeeRow(employeeId).locator(
      "button:has(.bi-pencil-fill)",
    );
  }
}
