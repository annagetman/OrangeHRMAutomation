
import { test, expect } from "../../fixtures/test";
import { UserFactory } from "../../test-data/factories/user.factory";
import { LoginPage } from "../../pages/LoginPage";
import { PIMApiClient } from "../../api/clients/PIMApiClient";

test.describe("Admin API - ESS users", () => {
  test("Admin can create an ESS user linked to an employee", async ({
    createdEmployee,
    adminApi,
  }) => {
    const essUser = UserFactory.createEssUser(
      createdEmployee.empNumber,
    );

    let userId;

    try {
      const response = await adminApi.createUser(essUser);

      expect(
        response.ok(),
        `Create ESS user failed: ${response.status()} ${await response.text()}`,
      ).toBeTruthy();

      const body = await response.json();

      userId = body.data.id;

      expect(body.data.userName).toBe(essUser.username);
      expect(body.data.status).toBe(true);
      expect(body.data.employee.empNumber).toBe(
        createdEmployee.empNumber,
      );
      expect(body.data.userRole.name).toBe("ESS");
    } finally {
      if (userId) {
        const deleteResponse = await adminApi.deleteUser(userId);

        expect(
          deleteResponse.ok(),
          `Delete ESS user failed: ${deleteResponse.status()}`,
        ).toBeTruthy();
      }
    }
  });
});

test.describe("ESS API Authorization", () => {
  test("ESS user can access own personal details", async ({
    browser,
    createdEmployee,
    adminApi,
  }) => {
    const essUser = UserFactory.createEssUser(
      createdEmployee.empNumber,
    );

    let userId;
    let essContext;

    try {
      // 1. Create ESS user
      const createResponse = await adminApi.createUser(essUser);

      expect(createResponse.ok()).toBeTruthy();

      const createBody = await createResponse.json();
      userId = createBody.data.id;

      // 2. Create a separate browser context for ESS
      essContext = await browser.newContext({
        baseURL:
          "https://opensource-demo.orangehrmlive.com/web/index.php",
      });

      const essPage = await essContext.newPage();
      const essLoginPage = new LoginPage(essPage);

      // 3. Login as ESS
      await essLoginPage.open();
      await essLoginPage.login(
        essUser.username,
        essUser.password,
      );

      await expect(essPage).toHaveURL(/\/dashboard/);

      // 4. Create API client using ESS session
      const essPimApi = new PIMApiClient(essPage.request);

      // 5. Get own personal details
      const response = await essPimApi.getPersonalDetails(
        createdEmployee.empNumber,
      );

      expect(response.status()).toBe(200);

      const body = await response.json();

      expect(body.data.empNumber).toBe(
        createdEmployee.empNumber,
      );

      expect(body.data.firstName).toBe(
        createdEmployee.firstName,
      );

      expect(body.data.lastName).toBe(
        createdEmployee.lastName,
      );
    } finally {
      // 6. Cleanup
      if (essContext) {
        await essContext.close();
      }

      if (userId) {
        const deleteResponse = await adminApi.deleteUser(userId);
        expect(deleteResponse.ok()).toBeTruthy();
      }
    }
  });
});