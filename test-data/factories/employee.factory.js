import { randomUUID, randomInt } from "node:crypto";

export class EmployeeFactory {
  static create(overrides = {}) {
    const uniqueSuffix = randomUUID().slice(0, 8);

    return {
      firstName: "Hanna",
      middleName: "Automation",
      lastName: `Hetman_${uniqueSuffix}`,
      employeeId: this.createEmployeeId(),
      ...overrides,
    };
  }

  static createEmployeeId() {
    return randomInt(100000000, 1000000000).toString();
  }
}

// special data for testing search by name
//const employee = EmployeeFactory.create({
//  firstName: "John",
// lastName: "Smith",
//});
