import { Given, When } from "@badeball/cypress-cucumber-preprocessor";

Given("I am authenticated as an admin", () => {
  cy.apiLogin("admin");
});

When("I create a plant with zero price", () => {
  cy.request({
    method: "POST",
    url: "/api/admin/plants",
    headers: {
      Authorization: `Bearer ${Cypress.env("token")}`
    },
    body: {
      name: "QA Zero Price Plant",
      categoryId: 2,
      price: 0,
      quantity: 10
    },
    failOnStatusCode: false
  }).as("response");
});

When("I create a plant with price above the maximum", () => {
  cy.request({
    method: "POST",
    url: "/api/admin/plants",
    headers: {
      Authorization: `Bearer ${Cypress.env("token")}`
    },
    body: {
      name: "QA High Price Plant",
      categoryId: 2,
      price: 10000.01,
      quantity: 10
    },
    failOnStatusCode: false
  }).as("response");
});

When("I create a plant with more than two decimal places", () => {
  cy.request({
    method: "POST",
    url: "/api/admin/plants",
    headers: {
      Authorization: `Bearer ${Cypress.env("token")}`
    },
    body: {
      name: "QA Decimal Price Plant",
      categoryId: 2,
      price: 10.123,
      quantity: 10
    },
    failOnStatusCode: false
  }).as("response");
});