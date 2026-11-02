export class EmployeeFactory {
  static create(overrides = {}) {
    const uniqueId = Date.now().toString().slice(-6);

    return {
      firstName: "Hanna",
      middleName: "Automation",
      lastName: "Hetman",
      employeeId: uniqueId,
      ...overrides,
    };
  }
}

// special data for testing search by name
//const employee = EmployeeFactory.create({
//  firstName: "John",
// lastName: "Smith",
//});
