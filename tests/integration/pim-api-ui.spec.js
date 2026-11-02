import { test, expect } from "../../fixtures/test";
import { EmployeeFactory } from "../../test-data/factories/employee.factory";

test.describe("PIM API + UI integration", () => {
  test("Employee created via API is visible in UI", async ({
    pimPage,
    createdEmployee,
  }) => {
    await pimPage.openPIM();
    await pimPage.searchEmployee(createdEmployee.employeeId);
    await pimPage.verifyEmployeeInTable({
      id: createdEmployee.employeeId,
      firstAndMiddleName: `${createdEmployee.firstName} ${createdEmployee.middleName}`,
      lastName: createdEmployee.lastName,
    });
  });

  test("Employee updated via API is visible in UI", async ({
    authenticatedPimApi,
    pimPage,
    createdEmployee,
  }) => {
    const updatedEmployee = {
      firstName: "HannaUpdated",
      middleName: createdEmployee.middleName,
      lastName: createdEmployee.lastName,
      employeeId: createdEmployee.employeeId,
      otherId: "",
      drivingLicenseNo: "",
      drivingLicenseExpiredDate: null,
      gender: null,
      birthday: null,
    };

    // Update employee via API
    const updateResponse = await authenticatedPimApi.updateEmployee(
      createdEmployee.empNumber,
      updatedEmployee,
    );

    expect(updateResponse.status()).toBe(200);

    const updatedBody = await updateResponse.json();

    expect(updatedBody.data.empNumber).toBe(createdEmployee.empNumber);
    expect(updatedBody.data.firstName).toBe(updatedEmployee.firstName);
    expect(updatedBody.data.employeeId).toBe(createdEmployee.employeeId);

    // Verify updated employee in UI
    await pimPage.openPIM();
    await pimPage.searchEmployee(createdEmployee.employeeId);

    await pimPage.verifyEmployeeInTable({
      id: createdEmployee.employeeId,
      firstAndMiddleName: `${updatedEmployee.firstName} ${updatedEmployee.middleName}`,
      lastName: updatedEmployee.lastName,
    });
  });
});
