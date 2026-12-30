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