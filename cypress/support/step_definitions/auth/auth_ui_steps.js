import {
  Given,
  When,
  Then
} from "@badeball/cypress-cucumber-preprocessor";

// Shared helper functions for AUTH UI test cases
const byId = (id) => `[data-testid="${id}"]`;

const get = (id) => cy.get(byId(id));

const desktop = () => cy.viewport(1280, 800);

// Verify that the authenticated client purchases page is displayed
function purchases() {
  cy.location("pathname").should("eq", "/client/purchases");

  get("page-title")
    .should("be.visible")
    .and("have.text", "My Purchases");

  get("header-logout").should("be.visible");

  get("purchases-table").should("exist");
}

// Verify that the authenticated admin dashboard is displayed
function dashboard() {
  cy.location("pathname").should("eq", "/admin/dashboard");

  get("page-title")
    .should("be.visible")
    .and("have.text", "Dashboard");

  get("nav-logout").should("be.visible");
}

// UI-001 - Verify admin can successfully log out (UI-010, UI-011 and UI-013)
Given("I am logged in to the AUTH admin dashboard", () => {
  desktop();

  cy.visitAs("admin", "/admin/dashboard");

  dashboard();
});

When("I click the AUTH admin logout button", () => {
  get("nav-logout")
    .should("be.visible")
    .click();

  cy.location("pathname").should("eq", "/admin/login");

  cy.window().should((win) => {
    expect(
      win.localStorage.getItem("qa.admin.session")
    ).to.eq(null);
  });
});

// UI-002 - Verify client can successfully log out (Client login precondition-UI-006, UI-012, UI-015)
Given("I am on the AUTH purchases page as a client", () => {
  desktop();

  cy.visitAs("client", "/client/purchases");

  purchases();
});

When("I click the AUTH client logout button", () => {
  get("header-logout")
    .should("be.visible")
    .click();

  cy.location("pathname").should("eq", "/client/plants");
});

// UI-002 and UI-007 - Verify that the client application displays guest access
Then("the AUTH header should show guest access", () => {
  get("header-login").should("be.visible");

  get("header-logout").should("not.exist");
});

// UI-003 - Verify that the protected plants table is absent
Then("the AUTH admin plants table should not be displayed", () => {
  get("plants-table").should("not.exist");
});

// UI-004 - Verify guest redirection to client login and return to My Purchases (UI-008 and UI-012)
Then("AUTH client login should retain the purchases destination", () => {
  cy.location("pathname").should("eq", "/client/login");

  cy.location("search").should((search) => {
    expect(
      new URLSearchParams(search).get("returnTo")
    ).to.eq("/client/purchases");
  });

  get("login-form").should("be.visible");

  get("purchases-table").should("not.exist");
});

Then("the AUTH purchases page should be visible", () => {
  purchases();
});

// UI-005 - Verify client login page navigation links
When("I follow the AUTH guest link", () => {
  get("continue-as-guest")
    .should("be.visible")
    .click();
});

When("I follow the AUTH registration link", () => {
  get("register-link")
    .should("be.visible")
    .click();
});

Then("the AUTH registration form should be visible", () => {
  get("register-form").should("be.visible");
});

// UI-005 and UI-011 - Navigate back using browser history
When("I go back in the AUTH browser", () => {
  cy.go("back");
});

// UI-006 - Verify a client cannot access the admin dashboard (UI-011)
Then("the AUTH dashboard should be absent", () => {
  cy.get("#dashboard-cards").should("not.exist");
});

// UI-007 - Verify guest can browse the Plant Catalog (UI-002, UI-005 and UI-009)
Then("the AUTH plant catalog should be displayed", () => {
  get("page-title")
    .should("be.visible")
    .and("contain.text", "Plant Catalog");

  get("plant-grid").should("exist");
});

// UI-008 - Log in through the admin login form (UI-013 and UI-014)
Given("I sign in through the AUTH admin form", () => {
  desktop();

  cy.visit("/admin/login");

  cy.fixture("users").then((users) => {
    const { username, password } = users.admin;

    get("login-username")
      .should("be.visible")
      .clear()
      .type(username);

    get("login-password")
      .should("be.visible")
      .clear()
      .type(password, {
        log: false,
        parseSpecialCharSequences: false
      });

    get("login-submit")
      .should("be.enabled")
      .click();
  });

  dashboard();
});

// UI-009 - Verify client login with an invalid returnTo destination (UI-004)
When("I log in through the AUTH client login form", () => {
  cy.fixture("users").then((users) => {
    const { username, password } = users.client;

    get("login-username")
      .should("be.visible")
      .clear()
      .type(username);

    get("login-password")
      .should("be.visible")
      .clear()
      .type(password, {
        log: false,
        parseSpecialCharSequences: false
      });

    get("login-submit")
      .should("be.enabled")
      .click();
  });
});

// UI-010 - Verify session expiration after logout in another browser window
let secondAdminWindow;

// UI-010 - Open the admin dashboard in a second browser window
When("I open the AUTH admin dashboard in a second window", () => {
  cy.window().then((win) => {
    secondAdminWindow = win.open(
      "/admin/dashboard",
      "_blank"
    );

    expect(
      secondAdminWindow,
      "Second admin window opened"
    ).to.exist;
  });

  cy.wrap(null, { timeout: 15000 }).should(() => {
    expect(secondAdminWindow.closed).to.eq(false);

    expect(secondAdminWindow.location.pathname)
      .to.eq("/admin/dashboard");

    const logoutButton =
      secondAdminWindow.document.querySelector(
        '[data-testid="nav-logout"]'
      );

    expect(
      logoutButton,
      "Second window logout button"
    ).to.exist;
  });
});

// UI-010 - Click Logout in the second admin window
When("I log out from the second AUTH admin window", () => {
  cy.then(() => {
    const logoutButton =
      secondAdminWindow.document.querySelector(
        '[data-testid="nav-logout"]'
      );

    logoutButton.click();
  });

  cy.wrap(null, { timeout: 15000 }).should(() => {
    expect(secondAdminWindow.location.pathname)
      .to.eq("/admin/login");

    const loginAlert =
      secondAdminWindow.document.querySelector(
        '[data-testid="login-alert"]'
      );

    expect(loginAlert).to.exist;

    expect(loginAlert.textContent)
      .to.contain("You have been logged out successfully.");
  });

  cy.window().should((win) => {
    expect(
      win.localStorage.getItem("qa.admin.session")
    ).to.eq(null);
  });

  cy.then(() => {
    secondAdminWindow.close();
    secondAdminWindow = undefined;
  });
});

// UI-010 - Click the Plants navigation link in the original admin window
When(
  "I click the Plants navigation link in the original AUTH window",
  () => {
    cy.location("pathname").should("eq", "/admin/dashboard");

    cy.get('#admin-menu a[href="/admin/plants"]')
      .should("be.visible")
      .click();
  }
);

// UI-011 - Verify admin cannot reopen the dashboard after logout
// Establish protected browser history before logging out
Given("the AUTH dashboard is open with protected browser history", () => {
  desktop();

  cy.visitAs("admin", "/admin/plants");

  cy.location("pathname").should("eq", "/admin/plants");

  cy.get('#admin-menu a[href="/admin/dashboard"]')
    .should("be.visible")
    .click();

  dashboard();
});

// UI-012 - Verify client cannot reopen My Purchases after logout
// Reuses the client login and logout steps from UI-002
// Reuses the login redirection validation from UI-004

// UI-013 and UI-014 - Verify independent admin and client sessions
let clientWindow;
let previousDocument;

// UI-013 and UI-014 - Wait for and validate the second client window
function checkClientWindow(check) {
  cy.window({ timeout: 15000 }).should(() => {
    expect(
      clientWindow && !clientWindow.closed,
      "Client window is open"
    ).to.eq(true);

    check(
      clientWindow.document,
      clientWindow.location.pathname
    );
  });
}

// UI-013 and UI-014 - Verify authenticated purchases in the second window
function checkPurchasesWindow(doc, path) {
  expect(path).to.eq("/client/purchases");

  expect(
    doc.querySelector(byId("page-title"))?.textContent.trim()
  ).to.eq("My Purchases");

  expect(
    doc.querySelector(byId("header-logout"))
  ).to.exist;

  expect(
    doc.querySelector(byId("purchases-table"))
  ).to.exist;

  expect(
    doc.querySelector(byId("page-title"))
      .getClientRects().length
  ).to.be.greaterThan(0);

  expect(
    doc.body.classList.contains("d-none")
  ).to.eq(false);
}

// UI-013 and UI-014 - Log in as a client in the second browser window
Given("I sign in as a client in a second AUTH window", () => {
  cy.window().then((win) => {
    clientWindow = win.open(
      "/client/login?returnTo=%2Fclient%2Fpurchases",
      "_blank"
    );

    expect(
      clientWindow,
      "Second client window opened"
    ).to.exist;
  });

  checkClientWindow((doc, path) => {
    expect(path).to.eq("/client/login");

    expect(doc.readyState).to.eq("complete");

    expect(
      doc.querySelector(byId("login-submit"))
    ).to.exist;

    expect(
      doc.querySelector(byId("header-login"))
    ).to.exist;
  });

  cy.fixture("users").then((users) => {
    const { username, password } = users.client;

    const doc = clientWindow.document;

    doc.querySelector(
      byId("login-username")
    ).value = username;

    doc.querySelector(
      byId("login-password")
    ).value = password;

    doc.querySelector(
      byId("login-submit")
    ).click();
  });

  checkClientWindow(checkPurchasesWindow);

  dashboard();
});

// UI-013 - Reload My Purchases after admin logout
When("I reload purchases in the second AUTH window", () => {
  cy.then(() => {
    previousDocument = clientWindow.document;

    clientWindow.location.reload();
  });
});

// UI-013 - Verify client session remains active after admin logout
Then(
  "the second AUTH window should still show authenticated purchases",
  () => {
    checkClientWindow((doc, path) => {
      expect(
        doc !== previousDocument,
        "Client purchases page reload completed"
      ).to.eq(true);

      checkPurchasesWindow(doc, path);
    });
  }
);

// UI-014 - Log out the client from the second browser window
When("I log out the client in the second AUTH window", () => {
  cy.then(() => {
    const logoutButton =
      clientWindow.document.querySelector(
        byId("header-logout")
      );

    logoutButton.click();
  });

  checkClientWindow((doc, path) => {
    expect(path).to.eq("/client/plants");

    expect(
      doc.querySelector(byId("header-login"))
    ).to.exist;

    expect(
      clientWindow.localStorage.getItem("qa.client.session")
    ).to.eq(null);
  });
});

// UI-014 - Reload the original admin dashboard
When("I reload the original AUTH dashboard", () => {
  cy.reload();
});

// UI-014 - Verify admin session remains active after client logout
Then("the AUTH dashboard should still be authenticated", () => {
  dashboard();
});

// UI-015 - Verify client cannot access the admin Categories page
Then("the AUTH categories table should be absent", () => {
  get("categories-table").should("not.exist");
});

// UI-010, UI-013 and UI-014 - Close additional browser windows after execution
afterEach(() => {
  if (secondAdminWindow && !secondAdminWindow.closed) {
    secondAdminWindow.close();
  }

  if (clientWindow && !clientWindow.closed) {
    clientWindow.close();
  }

  secondAdminWindow = undefined;
  clientWindow = undefined;
  previousDocument = undefined;
});