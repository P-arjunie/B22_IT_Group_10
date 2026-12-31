
import { When } from "@badeball/cypress-cucumber-preprocessor";

// Retrieve plant list with admin authentication
When("I retrieve the plant list", () => {
  cy.get("@authToken").then((token) => {
    cy.request({
      method: "GET",
      url: "/api/admin/plants",
      headers: {
        Authorization: `Bearer ${token}`
      },
      failOnStatusCode: false
    }).as("response");
  });
});

// Retrieve plant list without authentication
When("I retrieve the plant list without authentication", () => {
  cy.request({
    method: "GET",
    url: "/api/admin/plants",
    failOnStatusCode: false
  }).as("response");
});
