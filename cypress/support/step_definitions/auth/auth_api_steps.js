import {
  Given,
  When,
  Then
} from "@badeball/cypress-cucumber-preprocessor";

// Obtain an authentication token for the specified role
Given("I obtain an AUTH token as {string}", (role) => {
  cy.apiLogin(role).then((data) => {
    expect(data.token).to.be.a("string").and.not.be.empty;

    cy.wrap(data.token, { log: false })
      .as("authToken", { type: "static" });
  });
});

// Send an API request using the stored authentication token
When(
  "I send an AUTH {string} request to {string} with the stored token",
  (method, path) => {
    cy.get("@authToken").then((token) => {
      cy.request({
        method: method,
        url: path,
        headers: {
          Authorization: `Bearer ${token}`
        },
        failOnStatusCode: false
      }).as("response");
    });
  }
);

// Verify that the response success value is false
Then("the AUTH response success should be false", () => {
  cy.get("@response")
    .its("body.success")
    .should("eq", false);
});