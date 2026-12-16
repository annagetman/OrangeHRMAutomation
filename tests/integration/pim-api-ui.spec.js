import { test, expect } from "../../fixtures/test";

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

test.describe("PIM - Edit Employee", () => {
  test("Update employee details through UI and verify changes through API", async ({
    pimPage,
    createdEmployee,
    authenticatedPimApi,
  }) => {
    await pimPage.openPIM();

    await pimPage.searchEmployee(createdEmployee.employeeId);

    await pimPage.verifyEmployeeInTable({
      id: createdEmployee.employeeId,
      firstAndMiddleName: `${createdEmployee.firstName} ${createdEmployee.middleName}`,
      lastName: createdEmployee.lastName,
    });

    await pimPage.getEditEmployeeButton(createdEmployee.employeeId).click();

    const personalDetailsHeading = pimPage.page.getByRole("heading", {
      level: 6,
      name: "Personal Details",
    });

    await expect(personalDetailsHeading).toBeVisible();
    await expect(pimPage.employeeNamePersonalDetailsInput).toHaveValue(
      createdEmployee.firstName,
    );
    await expect(pimPage.employeeLastNamePersonalDetailsInput).toHaveValue(
      createdEmployee.lastName,
    );

    const updatedFirstName = "UpdatedFirstName";
    const updatedLastName = "UpdatedLastName";

    await pimPage.employeeNamePersonalDetailsInput.fill(updatedFirstName);
    await expect(pimPage.employeeNamePersonalDetailsInput).toHaveValue(
      updatedFirstName,
    );

    await pimPage.employeeLastNamePersonalDetailsInput.fill(updatedLastName);
    await expect(pimPage.employeeLastNamePersonalDetailsInput).toHaveValue(
      updatedLastName,
    );

    // Wait for PUT response before clicking Save
    const saveResponsePromise = pimPage.page.waitForResponse(
      (response) =>
        response
          .url()
          .includes(
            `/employees/${createdEmployee.empNumber}/personal-details`,
          ) && response.request().method() === "PUT",
    );

    await pimPage.saveRequiredFieldsButton.click();

    const saveResponse = await saveResponsePromise;
    expect(saveResponse.status()).toBe(200);

    const saveBody = await saveResponse.json();

    expect(saveBody.data.firstName).toBe(updatedFirstName);
    expect(saveBody.data.lastName).toBe(updatedLastName);

    const response = await authenticatedPimApi.getPersonalDetails(
      createdEmployee.empNumber,
    );

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body.data.firstName).toBe(updatedFirstName);
    expect(body.data.lastName).toBe(updatedLastName);
  });
});
