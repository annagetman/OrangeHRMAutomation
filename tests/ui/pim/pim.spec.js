import { test, expect } from "../../../fixtures/test";
import { EmployeeFactory } from "../../../test-data/factories/employee.factory";

test.describe("PIM page verification", () => {
  test.beforeEach(async ({ loginPage, pimPage }) => {
    await loginPage.open();
    await loginPage.login("Admin", "admin123");
    await pimPage.openPIM();

    await expect(pimPage.employeeInfoTitle).toBeVisible();
  });

  test("Verify UI PIM page", async ({ pimPage }) => {
    const expectedPIMNavItem = [
      "Configuration",
      "Employee List",
      "Add Employee",
      "Reports",
    ];

    const expectedTableHeaders = [
      "Id",
      "First (\x26 Middle) Name",
      "Last Name",
      "Job Title",
      "Employment Status",
      "Sub Unit",
      "Supervisor",
      "Actions",
    ];

    await expect(pimPage.pimHeading).toBeVisible();

    for (const title of expectedPIMNavItem) {
      await expect(pimPage.getPIMNavItems(title)).toBeVisible();
    }

    for (const header of expectedTableHeaders) {
      await expect(pimPage.getPIMColumnHeader(header)).toBeVisible();
    }
  });

  test("Create employee and verify generated ID", async ({ pimPage }) => {
    await pimPage.addButton.click();

    await expect(
      pimPage.page.getByRole("heading", {
        level: 6,
        name: "Add Employee",
      }),
    ).toBeVisible();

    const employee = EmployeeFactory.create({
      middleName: "Middle",
    });

    await pimPage.firstNameAddEmployeeInput.fill(employee.firstName);
    await pimPage.middleNameAddEmployeeInput.fill(employee.middleName);
    await pimPage.lastNameAddEmployeeInput.fill(employee.lastName);

    const addedEmployeeId =
      await pimPage.employeeIdAddEmployeeInput.inputValue();

    await expect(pimPage.employeeIdAddEmployeeInput).not.toBeEmpty();

    await pimPage.clickSaveButton("Add Employee");

    await expect(
      pimPage.page.getByRole("heading", {
        level: 6,
        name: "Personal Details",
      }),
    ).toBeVisible({ timeout: 15000 });

    await expect(pimPage.employeeIdPersonalDetailsInput).toHaveValue(
      addedEmployeeId,
    );

    await expect(pimPage.employeeNamePersonalDetailsInput).toHaveValue(
      employee.firstName,
    );

    await expect(pimPage.employeeMiddleNamePersonalDetailsInput).toHaveValue(
      employee.middleName,
    );

    await expect(pimPage.employeeLastNamePersonalDetailsInput).toHaveValue(
      employee.lastName,
    );

    await pimPage.employeeListPIMHeaderTab.click();

    await pimPage.employeeIdInput.fill(addedEmployeeId);
    await pimPage.searchButton.click();

    await pimPage.verifyEmployeeInTable({
      id: addedEmployeeId,
      firstAndMiddleName: `${employee.firstName} ${employee.middleName}`,
      lastName: employee.lastName,
    });
  });

  test("Search employee by incorrect ID", async ({ pimPage }) => {
    await pimPage.searchEmployee("999999");

    const notification = pimPage.page
      .getByText("No Records Found", { exact: true })
      .first();
    await expect(notification).toContainText("No Records Found");
    await pimPage.verifyEmptyEmployeeList();
  });
});

