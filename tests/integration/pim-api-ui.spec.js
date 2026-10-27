import { test, expect } from "../../fixtures/test";

test.describe("PIM API + UI integration", () => {
  test.beforeEach(async ({ page, loginPage }) => {
    await loginPage.open();
    await loginPage.login("Admin", "admin123");

    await expect(page).toHaveURL(/dashboard/);
  });

  test("Employee created via API is visible in UI", async ({
    pimApi,
    pimPage,
  }) => {
    const employee = {
      firstName: "Hanna",
      middleName: "",
      lastName: "Hetman",
      employeeId: String(Date.now()).slice(-6),
    };

    let empNumber;

    try {
      // 1. Create employee through API
      const createResponse = await pimApi.createEmployee(employee);

      expect(createResponse.status()).toBe(200);

      const createdBody = await createResponse.json();
      empNumber = createdBody.data.empNumber;

      expect(empNumber).toBeDefined();

      // 2. Open PIM and search for the employee in UI
      await pimPage.openPIM();
      await pimPage.searchEmployee(employee.employeeId);

      // 3. Verify employee data in the UI table
      await pimPage.verifyEmployeeInTable({
        id: employee.employeeId,
        firstAndMiddleName: employee.firstName,
        lastName: employee.lastName,
      });
    } finally {
      // 4. Clean up test data through API
      if (empNumber !== undefined) {
        const deleteResponse = await pimApi.deleteEmployee(empNumber);
        expect(deleteResponse.status()).toBe(200);
      }
    }
  });

  test("Employee updated via API is visible in UI", async ({
    pimApi,
    pimPage,
  }) => {
    const employee = {
      firstName: "Hanna",
      middleName: "",
      lastName: "Hetman",
      employeeId: String(Date.now()).slice(-6),
    };

    let empNumber;

    try {
      // Create employee
      const createResponse = await pimApi.createEmployee(employee);
      expect(createResponse.status()).toBe(200);

      const createdBody = await createResponse.json();
      empNumber = createdBody.data.empNumber;
      // Prepare updated data
      const updatedEmployee = {
        lastName: employee.lastName,
        firstName: "HannaUpdated",
        middleName: employee.middleName,
        employeeId: employee.employeeId,
        otherId: "",
        drivingLicenseNo: "",
        drivingLicenseExpiredDate: null,
        gender: null,
        birthday: null,
      };

      // Update employee
      const updateResponse = await pimApi.updateEmployee(
        empNumber,
        updatedEmployee,
      );
      const responseText = await updateResponse.text();

      expect(updateResponse.status()).toBe(200);

      const updatedBody = JSON.parse(responseText);

      expect(updateResponse.status()).toBe(200);
      expect(updatedBody.data.empNumber).toBe(empNumber);
      expect(updatedBody.data.firstName).toBe("HannaUpdated");
      expect(updatedBody.data.employeeId).toBe(employee.employeeId);

      // 2. Open PIM and search for the employee in UI
      await pimPage.openPIM();
      await pimPage.searchEmployee(employee.employeeId);

      // 3. Verify employee data in the UI table
      await pimPage.verifyEmployeeInTable({
        id: employee.employeeId,
        firstAndMiddleName: updatedEmployee.firstName,
        lastName: updatedEmployee.lastName,
      });
    } finally {
      // Cleanup
      if (empNumber !== undefined) {
        const deleteResponse = await pimApi.deleteEmployee(empNumber);
        expect(deleteResponse.status()).toBe(200);
      }
    }
  });
});