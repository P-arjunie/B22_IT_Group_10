
import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";

// Reusable API request
When("I send a {string} request to {string}", (method, path) => {
  cy.request({
    method,
    url: path,
    failOnStatusCode: false
  }).as("response");
});

// Reusable response status validation
Then("the response status should be {int}", (status) => {
  cy.get("@response").its("status").should("eq", status);
});

// Reusable response body validation
Then("the response body {string} should be {string}", (path, expected) => {
  cy.get("@response").its("body").then((body) => {
    expect(String(Cypress._.get(body, path))).to.eq(expected);
  });
});

// Plant Management: Admin authentication
Given("I am authenticated as an admin", () => {
  cy.apiLogin("admin").then((data) => {
    cy.wrap(data.token).as("adminToken");
  });
});

// Plant Management: Create plant with zero price
When("I create a plant with zero price", () => {
  cy.get("@adminToken").then((token) => {
    cy.request({
      method: "POST",
      url: "/api/admin/plants",
      failOnStatusCode: false,
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: {
        name: `Automation Plant ${Date.now()}`,
        categoryId: 2,
        price: 0,
        quantity: 5
      }
    }).as("response");
  });
});
