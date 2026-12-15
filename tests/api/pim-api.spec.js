import { test, expect } from "../../fixtures/test";
import { request } from "@playwright/test";
import { EmployeeFactory } from "../../test-data/factories/employee.factory";

test.describe("PIM API", () => {
  test("Create employee through API - POST", async ({
    authenticatedPimApi,
  }) => {
    const employee = EmployeeFactory.create();

    expect(employee.employeeId).toBeTruthy();

    let empNumber;

    try {
      const response =
        await authenticatedPimApi.createEmployee(employee);

      expect(
        response.status(),
        `Create employee failed: ${response.status()} ${await response.text()}`,
      ).toBe(200);

      const body = await response.json();
      empNumber = body.data.empNumber;

      expect(body.data.firstName).toBe(employee.firstName);
      expect(body.data.lastName).toBe(employee.lastName);
      expect(body.data.employeeId).toBe(employee.employeeId);
      expect(empNumber).toBeTruthy();
    } finally {
      if (empNumber !== undefined) {
        const deleteResponse =
          await authenticatedPimApi.deleteEmployee(empNumber);

        expect(
          deleteResponse.status(),
          `Delete employee failed: ${deleteResponse.status()} ${await deleteResponse.text()}`,
        ).toBe(200);
      }
    }
  });

  test("Search employee by ID through API - GET", async ({
    authenticatedPimApi,
    createdEmployee,
  }) => {
    const response = await authenticatedPimApi.searchEmployee(
      createdEmployee.employeeId,
    );

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body.meta.total).toBe(1);
    expect(body.data).toHaveLength(1);
    expect(body.data[0].firstName).toBe(createdEmployee.firstName);
    expect(body.data[0].lastName).toBe(createdEmployee.lastName);
    expect(body.data[0].employeeId).toBe(createdEmployee.employeeId);
  });

  test("Update employee through API - PUT", async ({
    authenticatedPimApi,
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

    const updateResponse =
      await authenticatedPimApi.updateEmployee(
        createdEmployee.empNumber,
        updatedEmployee,
      );

    expect(
      updateResponse.status(),
      `Update employee failed: ${updateResponse.status()} ${await updateResponse.text()}`,
    ).toBe(200);

    const updatedBody = await updateResponse.json();

    expect(updatedBody.data.empNumber).toBe(
      createdEmployee.empNumber,
    );
    expect(updatedBody.data.firstName).toBe(
      updatedEmployee.firstName,
    );
    expect(updatedBody.data.employeeId).toBe(
      createdEmployee.employeeId,
    );

    // Verify updated employee through GET
    const getResponse = await authenticatedPimApi.searchEmployee(
      createdEmployee.employeeId,
    );

    expect(getResponse.status()).toBe(200);

    const getBody = await getResponse.json();

    expect(getBody.data).toHaveLength(1);
    expect(getBody.data[0].firstName).toBe(
      updatedEmployee.firstName,
    );
    expect(getBody.data[0].lastName).toBe(
      updatedEmployee.lastName,
    );
    expect(getBody.data[0].employeeId).toBe(
      updatedEmployee.employeeId,
    );
  });

  test("Delete employee through API - DELETE", async ({
    authenticatedPimApi,
  }) => {
    const employee = EmployeeFactory.create();

    let empNumber;
    let deleted = false;

    try {
      const createResponse =
        await authenticatedPimApi.createEmployee(employee);

      expect(
        createResponse.status(),
        `Create employee failed: ${createResponse.status()} ${await createResponse.text()}`,
      ).toBe(200);

      const createdBody = await createResponse.json();
      empNumber = createdBody.data.empNumber;

      const deleteResponse =
        await authenticatedPimApi.deleteEmployee(empNumber);

      expect(deleteResponse.status()).toBe(200);
      deleted = true;

      const deleteBody = await deleteResponse.json();

      expect(deleteBody.data).toContain(String(empNumber));

      // Verify employee no longer exists
      const searchResponse =
        await authenticatedPimApi.searchEmployee(
          employee.employeeId,
        );

      expect(searchResponse.status()).toBe(200);

      const searchBody = await searchResponse.json();

      expect(searchBody.data).toHaveLength(0);
      expect(searchBody.meta.total).toBe(0);
    } finally {
      if (empNumber !== undefined && !deleted) {
        const cleanupResponse =
          await authenticatedPimApi.deleteEmployee(empNumber);

        expect(
          cleanupResponse.status(),
          `Cleanup failed: ${cleanupResponse.status()} ${await cleanupResponse.text()}`,
        ).toBe(200);
      }
    }
  });
});

test.describe("PIM API - Negative", () => {
  test("Create employee without firstName", async ({
    authenticatedPimApi,
  }) => {
    const employee = EmployeeFactory.create({
      firstName: "",
    });

    const response =
      await authenticatedPimApi.createEmployee(employee);

    expect(response.status()).toBe(422);

    const body = await response.json();

    expect(body.error.message).toBe("Invalid Parameter");
    expect(body.error.data.invalidParamKeys).toContain("firstName");
  });

  test("Create employee without lastName", async ({
    authenticatedPimApi,
  }) => {
    const employee = EmployeeFactory.create({
      lastName: "",
    });

    const response =
      await authenticatedPimApi.createEmployee(employee);

    expect(response.status()).toBe(422);

    const body = await response.json();

    expect(body.error.message).toBe("Invalid Parameter");
    expect(body.error.data.invalidParamKeys).toContain("lastName");
  });

  test("Create employee with duplicate employeeId", async ({
    authenticatedPimApi,
  }) => {
    const firstEmployee = EmployeeFactory.create();

    const duplicateEmployee = EmployeeFactory.create({
      firstName: "Anna",
      middleName: "",
      lastName: "Smith",
      employeeId: firstEmployee.employeeId,
    });

    let empNumber;

    try {
      const createResponse =
        await authenticatedPimApi.createEmployee(firstEmployee);

      expect(createResponse.status()).toBe(200);

      const createdBody = await createResponse.json();
      empNumber = createdBody.data.empNumber;

      const duplicateResponse =
        await authenticatedPimApi.createEmployee(
          duplicateEmployee,
        );

      expect(duplicateResponse.status()).toBe(422);

      const duplicateBody = await duplicateResponse.json();

      expect(duplicateBody.error.status).toBe("422");
      expect(duplicateBody.error.message).toBe("Invalid Parameter");
      expect(
        duplicateBody.error.data.invalidParamKeys,
      ).toContain("employeeId");
    } finally {
      if (empNumber !== undefined) {
        const deleteResponse =
          await authenticatedPimApi.deleteEmployee(empNumber);

        expect(deleteResponse.status()).toBe(200);
      }
    }
  });

  test("Delete employee with nonexistent ID", async ({
    authenticatedPimApi,
  }) => {
    const nonexistentEmpNumber = 999999;

    const response =
      await authenticatedPimApi.deleteEmployee(
        nonexistentEmpNumber,
      );

    expect(response.status()).toBe(404);
  });

  test("Search employee by incorrect ID API", async ({
    authenticatedPimApi,
  }) => {
    const employeeId = String(Date.now()).slice(-6);

    const response =
      await authenticatedPimApi.searchEmployee(employeeId);

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body.data).toHaveLength(0);
    expect(body.meta.total).toBe(0);
  });

  test("Update nonexistent employee", async ({
    authenticatedPimApi,
  }) => {
    const nonexistentEmpNumber = 999999999;

    const updatedEmployee = {
      firstName: "Hanna",
      middleName: "",
      lastName: "Updated",
      employeeId: "123456789",
      otherId: "",
      drivingLicenseNo: "",
      drivingLicenseExpiredDate: null,
      gender: null,
      birthday: null,
    };

    const response =
      await authenticatedPimApi.updateEmployee(
        nonexistentEmpNumber,
        updatedEmployee,
      );

    expect(response.status()).toBe(422);
  });
});

test("Unauthorized request", async () => {
  const unauthenticatedRequest = await request.newContext();
  const employee = EmployeeFactory.create();

  try {
    const response = await unauthenticatedRequest.post(
      "https://opensource-demo.orangehrmlive.com/web/index.php/api/v2/pim/employees",
      {
        data: employee,
      },
    );

    expect(response.status()).toBe(401);
  } finally {
    await unauthenticatedRequest.dispose();
  }
});
