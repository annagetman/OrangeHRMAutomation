import { test, expect } from "../../fixtures/test";
import { request } from "@playwright/test";

test.describe("PIM API", () => {
  test.beforeEach(async ({ page, loginPage }) => {
    await loginPage.open();
    await loginPage.login("Admin", "admin123");
    await expect(page).toHaveURL(/dashboard/);
  });

  test("Create employee through API - POST", async ({ pimApi }) => {
    const employee = {
      firstName: "Hanna",
      middleName: "",
      lastName: "Hetman",
      employeeId: String(Date.now()).slice(-6),
    };
    let empNumber;
    try {
      const response = await pimApi.createEmployee(employee);
      const body = await response.json();

      expect(response.status()).toBe(200);
      expect(body.data.firstName).toBe(employee.firstName);
      expect(body.data.lastName).toBe(employee.lastName);
      expect(body.data.employeeId).toBe(employee.employeeId);
      expect(body.data.empNumber).toBeTruthy();
    } finally {
      // Cleanup
      if (empNumber !== undefined) {
        const deleteResponse = await pimApi.deleteEmployee(empNumber);
        expect(deleteResponse.status()).toBe(200);
      }
    }
  });

  test("Verify search employee by name API - GET", async ({ pimApi }) => {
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

      // Search employee
      const response = await pimApi.searchEmployee(employee.employeeId);
      const body = await response.json();

      expect(response.status()).toBe(200);
      expect(body.meta.total).toBe(1);
      expect(body.data).toHaveLength(1);
      expect(body.data[0].firstName).toBe(employee.firstName);
      expect(body.data[0].lastName).toBe(employee.lastName);
      expect(body.data[0].employeeId).toBe(employee.employeeId);
    } finally {
      // Cleanup
      if (empNumber !== undefined) {
        const deleteResponse = await pimApi.deleteEmployee(empNumber);
        expect(deleteResponse.status()).toBe(200);
      }
    }
  });

  test("Update employee through API - PUT", async ({ pimApi }) => {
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
      const empNumber = createdBody.data.empNumber;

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
    } finally {
      // Cleanup
      if (empNumber !== undefined) {
        const deleteResponse = await pimApi.deleteEmployee(empNumber);
        expect(deleteResponse.status()).toBe(200);
      }
    }
  });

  test("Delete employee through API - DELETE", async ({ pimApi }) => {
    const employee = {
      firstName: "Hanna",
      middleName: "",
      lastName: "Hetman",
      employeeId: String(Date.now()).slice(-6),
    };

    // Create employee
    const createResponse = await pimApi.createEmployee(employee);
    expect(createResponse.status()).toBe(200);

    const createdBody = await createResponse.json();
    const empNumber = createdBody.data.empNumber;

    // Delete employee
    const deleteResponse = await pimApi.deleteEmployee(empNumber);
    const deleteBody = await deleteResponse.json();

    expect(deleteResponse.status()).toBe(200);
    expect(deleteBody.data).toContain(String(empNumber));

    // Verify employee no longer exists
    const searchResponse = await pimApi.searchEmployee(employee.employeeId);
    const searchBody = await searchResponse.json();

    expect(searchResponse.status()).toBe(200);
    expect(searchBody.data).toHaveLength(0);
    expect(searchBody.meta.total).toBe(0);
  });
});

test.describe("PIM API - Negative", () => {
  test.beforeEach(async ({ page, loginPage }) => {
    await loginPage.open();
    await loginPage.login("Admin", "admin123");
    await expect(page).toHaveURL(/dashboard/);
  });

  test("Create employee without firstName", async ({ pimApi }) => {
    const employee = {
      firstName: "",
      middleName: "",
      lastName: "Hetman",
      employeeId: String(Date.now()).slice(-6),
    };

    const response = await pimApi.createEmployee(employee);
    const body = await response.json();

    expect(response.status()).toBe(422);
    expect(body.error.message).toBe("Invalid Parameter");
    expect(body.error.data.invalidParamKeys).toContain("firstName");
  });

  test("Create employee without lastName", async ({ pimApi }) => {
    const employee = {
      firstName: "Hanna",
      middleName: "",
      lastName: "",
      employeeId: String(Date.now()).slice(-6),
    };

    const response = await pimApi.createEmployee(employee);
    const body = await response.json();

    expect(response.status()).toBe(422);
    expect(body.error.message).toBe("Invalid Parameter");
    expect(body.error.data.invalidParamKeys).toContain("lastName");
  });

  test("Create employee with duplicate employeeId", async ({ pimApi }) => {
    const employeeId = String(Date.now()).slice(-6);

    const firstEmployee = {
      firstName: "Hanna",
      middleName: "",
      lastName: "Hetman",
      employeeId,
    };

    const duplicateEmployee = {
      firstName: "Anna",
      middleName: "",
      lastName: "Smith",
      employeeId, // той самий ID
    };

    let empNumber;

    try {
      const createResponse = await pimApi.createEmployee(firstEmployee);

      expect(createResponse.status()).toBe(200);

      const createdBody = await createResponse.json();
      empNumber = createdBody.data.empNumber;

      const duplicateResponse = await pimApi.createEmployee(duplicateEmployee);

      const duplicateBody = await duplicateResponse.json();

      expect(duplicateResponse.status()).toBe(422);
      expect(duplicateBody.error.status).toBe("422");
      expect(duplicateBody.error.message).toBe("Invalid Parameter");
      expect(duplicateBody.error.data.invalidParamKeys).toContain("employeeId");
    } finally {
      if (empNumber !== undefined) {
        const deleteResponse = await pimApi.deleteEmployee(empNumber);
        expect(deleteResponse.status()).toBe(200);
      }
    }
  });

  test("Update nonexistent employee through API", async ({ pimApi }) => {
    const nonexistentEmpNumber = 999999;

    const updatedEmployee = {
      firstName: "HannaUpdated",
      middleName: "",
      lastName: "HHH",
      employeeId: "999999",
    };

    const updateResponse = await pimApi.updateEmployee(
      nonexistentEmpNumber,
      updatedEmployee,
    );

    const updatedBody = await updateResponse.json();

    expect(updateResponse.status()).toBe(422);
    expect(updatedBody.error.status).toBe("422");
    expect(updatedBody.error.message).toBe("Invalid Parameter");
    expect(updatedBody.error.data.invalidParamKeys).toContain("empNumber");
  });

  test("Delete employee with invalid ID", async ({ pimApi }) => {
    const nonexistentEmpNumber = 999999;

    const deleteResponse = await pimApi.deleteEmployee(nonexistentEmpNumber);

    const deleteBody = await deleteResponse.json();

    console.log("Delete status:", deleteResponse.status());
    console.log("Delete response:", JSON.stringify(deleteBody, null, 2));

    expect(deleteResponse.status()).toBe(404);
  });

 test("Search employee by incorrect ID API", async ({ pimApi }) => {
    const response = await pimApi.searchEmployee("999999");
    const body = await response.json();

    expect(response.status()).toBe(200);
    expect(body.data).toHaveLength(0);
    expect(body.meta.total).toBe(0);
  });
});

test("Unauthorized request", async () => {
  const unauthenticatedRequest = await request.newContext();

  try {
    const response = await unauthenticatedRequest.post(
      "https://opensource-demo.orangehrmlive.com/web/index.php/api/v2/pim/employees",
      {
        data: {
          firstName: "Hanna",
          middleName: "",
          lastName: "Hetman",
          employeeId: String(Date.now()).slice(-6),
        },
      },
    );

    expect(response.status()).toBe(401);
  } finally {
    await unauthenticatedRequest.dispose();
  }
});
