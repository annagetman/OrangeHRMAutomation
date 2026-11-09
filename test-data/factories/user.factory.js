import { randomUUID } from "node:crypto";

export class UserFactory {
  static createEssUser(empNumber) {
    if (!process.env.ESS_TEST_PASSWORD) {
      throw new Error("ESS_TEST_PASSWORD is missing in .env");
    }

    return {
      username: `ess_${randomUUID().slice(0, 8)}`,
      password: process.env.ESS_TEST_PASSWORD,
      empNumber,
    };
  }
}
