
export class AdminApiClient {
  constructor(request) {
    this.request = request;
    this.baseUrl =
      "https://opensource-demo.orangehrmlive.com/web/api/v2/admin/users";
  }

  createUser({ username, password, empNumber }) {
    return this.request.post(this.baseUrl, {
      data: {
        username,
        password,
        status: true,
        userRoleId: 2,
        empNumber,
      },
    });
  }

  deleteUser(userId) {
    return this.request.delete(this.baseUrl, {
      data: {
        ids: [userId],
      },
    });
  }
}
