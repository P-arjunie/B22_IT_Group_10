
import {
  Given,
  When,
  Then
} from "@badeball/cypress-cucumber-preprocessor";

// Admin authentication
Given("I am authenticated as an admin", () => {
  cy.apiLogin("admin").then((data) => {
    cy.wrap(data.token).as("authToken");
  });
});

// Generic API request
When("I send a {string} request to {string}", (method, endpoint) => {
  cy.request({
    method,
    url: endpoint,
    failOnStatusCode: false
  }).as("response");
});

// Verify response status
Then("the response status should be {int}", (status) => {
  cy.get("@response")
    .its("status")
    .should("eq", status);
});

// Verify response body field
Then("the response body {string} should be {string}", (field, expected) => {
  cy.get("@response")
    .its("body")
    .its(field)
    .should("eq", expected);
});
Then("the response body success should be {string}", (expected) => {
  cy.get("@response")
    .its("body.success")
    .should("eq", expected === "true");
});