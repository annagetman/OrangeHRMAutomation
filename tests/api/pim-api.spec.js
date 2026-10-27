import { test, expect } from "../../fixtures/test";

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
    updatedEmployee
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

    test("Search employee by incorrect ID API", async ({ pimApi }) => {
    const response = await pimApi.searchEmployee("999999");
    const body = await response.json();

    expect(response.status()).toBe(200);
    expect(body.data).toHaveLength(0);
    expect(body.meta.total).toBe(0);
  });

});
