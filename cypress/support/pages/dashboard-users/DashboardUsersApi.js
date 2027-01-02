class DashboardUsersApi {
  #headers(token) {
    return { Authorization: `Bearer ${token}` };
  }

  send(method, path, token) {
    return cy.request({
      method,
      url: path,
      headers: this.#headers(token),
      failOnStatusCode: false,
    }).as("response");
  }

  getSummary(token) {
    return cy.request({
      method: "GET",
      url: "/api/admin/dashboard/summary",
      headers: this.#headers(token),
    });
  }

  findUserByUsername(token, username) {
    return cy
      .request({
        method: "GET",
        url: `/api/admin/users?search=${encodeURIComponent(username)}&status=ALL&page=1&size=10`,
        headers: this.#headers(token),
      })
      .then((res) => {
        const user = res.body.data.content.find((u) => u.username === username);
        expect(user, `user "${username}" should exist`).to.not.be.undefined;
        return user;
      });
  }

  setUserStatus(token, userId, status) {
    return cy.request({
      method: "PATCH",
      url: `/api/admin/users/${userId}/${status}`,
      headers: this.#headers(token),
      failOnStatusCode: false,
    });
  }

  setUserStatusAndAlias(token, userId, status) {
    return this.setUserStatus(token, userId, status).as("response");
  }

  getUsers(token, status) {
    return cy.request({
      method: "GET",
      url: status
        ? `/api/admin/users?status=${encodeURIComponent(status)}`
        : "/api/admin/users",
      headers: this.#headers(token),
    });
  }

  getSubCategoryId(token) {
    return cy
      .request({
        method: "GET",
        url: "/api/admin/categories/sub",
        headers: this.#headers(token),
      })
      .then((res) => {
        expect(res.body.data.length, "at least one sub-category should exist").to.be.greaterThan(0);
        return res.body.data[0].id;
      });
  }

  createPlant(token, body) {
    return cy.request({
      method: "POST",
      url: "/api/admin/plants",
      headers: this.#headers(token),
      body,
    });
  }

  deleteSale(token, id) {
    return cy.request({
      method: "DELETE",
      url: `/api/admin/sales/${id}`,
      headers: this.#headers(token),
      failOnStatusCode: false,
    });
  }

  deletePlant(token, id) {
    return cy.request({
      method: "DELETE",
      url: `/api/admin/plants/${id}`,
      headers: this.#headers(token),
      failOnStatusCode: false,
    });
  }
}

export default new DashboardUsersApi();
