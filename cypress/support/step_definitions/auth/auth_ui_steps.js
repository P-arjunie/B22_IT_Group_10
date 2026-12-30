import {
  Given,
  When,
  Then
} from "@badeball/cypress-cucumber-preprocessor";

// UI-003 - Verify that the protected plants table is absent
Then("the AUTH admin plants table should not be displayed", () => {
  cy.get('[data-testid="plants-table"]').should("not.exist");
});

// UI-009 - Log in using the actual client login form
When("I log in through the AUTH client login form", () => {
  cy.fixture("users").then((users) => {
    const { username, password } = users.client;

    cy.get('[data-testid="login-username"]')
      .should("be.visible")
      .clear()
      .type(username);

    cy.get('[data-testid="login-password"]')
      .should("be.visible")
      .clear()
      .type(password, { log: false });

    cy.get('[data-testid="login-submit"]')
      .should("be.enabled")
      .click();
  });
});

// Verify that the client plant catalog is displayed
Then("the AUTH plant catalog should be displayed", () => {
  cy.get('[data-testid="page-title"]')
    .should("be.visible")
    .and("contain.text", "Plant Catalog");

  cy.get('[data-testid="plant-grid"]')
    .should("exist");
});

// UI-010 - Store the second browser window reference
let secondAdminWindow;

// Establish the authenticated admin session
Given("I am logged in to the AUTH admin dashboard", () => {
  cy.viewport(1280, 800);

  cy.visitAs("admin", "/admin/dashboard");

  cy.location("pathname").should("eq", "/admin/dashboard");

  cy.get('[data-testid="page-title"]')
    .should("be.visible")
    .and("contain.text", "Dashboard");

  cy.get('[data-testid="nav-logout"]')
    .should("be.visible");
});

// Open the dashboard in a second browser window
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

    expect(logoutButton, "Second window logout button")
      .to.exist;
  });
});

// Click Logout in the second window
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
    expect(win.localStorage.getItem("qa.admin.session"))
      .to.eq(null);
  });

  cy.then(() => {
    secondAdminWindow.close();
    secondAdminWindow = undefined;
  });
});

// Click Plants in the original dashboard window
When(
  "I click the Plants navigation link in the original AUTH window",
  () => {
    cy.location("pathname").should("eq", "/admin/dashboard");

    cy.get('#admin-menu a[href="/admin/plants"]')
      .should("be.visible")
      .click();
  }
);

// Close the second window if an earlier step fails
afterEach(() => {
  if (secondAdminWindow && !secondAdminWindow.closed) {
    secondAdminWindow.close();
  }

  secondAdminWindow = undefined;
});