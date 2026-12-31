import { Given, When } from "@badeball/cypress-cucumber-preprocessor";

Given("I am authenticated as an admin", () => {
  cy.apiLogin("admin");
});

When("I retrieve the plant list", () => {
  cy.request({
    method: "GET",
    url: "/api/admin/plants",
    headers: {
      Authorization: `Bearer ${Cypress.env("token")}`
    },
    failOnStatusCode: false
  }).as("response");
});

When("I retrieve the plant list without authentication", () => {
  cy.request({
    method: "GET",
    url: "/api/admin/plants",
    failOnStatusCode: false
  }).as("response");
});