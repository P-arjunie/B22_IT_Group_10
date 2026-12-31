import { Given, When } from "@badeball/cypress-cucumber-preprocessor";

Given("I am authenticated as an admin", () => {
  cy.apiLogin("admin");
});

When("I update an existing plant with valid details", () => {
  const plantId = 1;

  cy.request({
    method: "PUT",
    url: `/api/admin/plants/${plantId}`,
    headers: {
      Authorization: `Bearer ${Cypress.env("token")}`
    },
    body: {
      name: "QA Rose Updated",
      categoryId: 2,
      price: 275.50,
      quantity: 12
    },
    failOnStatusCode: false
  }).as("response");
});