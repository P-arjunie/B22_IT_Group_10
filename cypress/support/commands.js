
const SESSION_KEYS = {
  admin: "qa.admin.session",
  client: "qa.client.session"
};

const LOGIN_URLS = {
  admin: "/api/admin/auth/login",
  client: "/api/client/public/auth/login"
};

Cypress.Commands.add("apiLogin", (role) => {
  cy.fixture("users").then((users) => {
    const { username, password } = users[role];

    return cy.request({
      method: "POST",
      url: LOGIN_URLS[role],
      body: { username, password }
    }).then((response) => {
      return response.body.data;
    });
  });
});

Cypress.Commands.add("visitAs", (role, path) => {
  cy.apiLogin(role).then((data) => {
    const session = {
      token: data.token,
      expiresAt: data.expiresAt,
      username: data.user.username,
      fullName: data.user.fullName
    };

    cy.visit(path, {
      onBeforeLoad(win) {
        win.localStorage.setItem(
          SESSION_KEYS[role],
          JSON.stringify(session)
        );
      }
    });
  });
});
