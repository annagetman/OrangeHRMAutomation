export class PIMApiClient {
  constructor(request) {
    this.request = request;
    this.baseUrl =
      "https://opensource-demo.orangehrmlive.com/web/api/v2/pim";
  }

  searchEmployee(nameOrId) {
    return this.request.get(`${this.baseUrl}/employees`, {
      params: {
        nameOrId,
        includeEmployees: "onlyCurrent",
      },
    });
  }

  getPersonalDetails(empNumber) {
    return this.request.get(
      `${this.baseUrl}/employees/${empNumber}/personal-details`,
    );
  }

  createEmployee({
    firstName,
    middleName = "",
    lastName,
    employeeId,
  }) {
    return this.request.post(`${this.baseUrl}/employees`, {
      data: {
        firstName,
        middleName,
        lastName,
        employeeId,
      },
    });
  }

  updateEmployee(empNumber, employee) {
    return this.request.put(
      `${this.baseUrl}/employees/${empNumber}/personal-details`,
      {
        data: employee,
      },
    );
  }

  deleteEmployee(empNumbers) {
    return this.request.delete(`${this.baseUrl}/employees`, {
      data: {
        ids: Array.isArray(empNumbers) ? empNumbers : [empNumbers],
      },
    });
  }
}
