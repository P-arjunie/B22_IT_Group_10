import { When, Then } from "@badeball/cypress-cucumber-preprocessor";

When("I send a {string} request to {string}", (method, path) => {
  cy.request({ method, url: path, failOnStatusCode: false }).as("response");
});
Then("the response status should be {int}", (status) => {
  cy.get("@response").its("status").should("eq", status);
});
Then("the response body {string} should be {string}", (path, expected) => {
  cy.get("@response").its("body").then((body) => {
    expect(Cypress._.get(body, path)).to.eq(expected);
  });
});