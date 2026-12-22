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

// Change the last character of the test token - API-005
Given("I change the last character of the stored AUTH token", () => {
  cy.get("@authToken").then((token) => {
    const lastCharacter = token.slice(-1);
    const replacement = lastCharacter === "A" ? "_" : "A";

    const alteredToken = token.slice(0, -1) + replacement;

    cy.wrap(alteredToken, { log: false })
      .as("authToken", { type: "static" });
  });
});

// Verify that the response success value is true
Then("the AUTH response success should be true", () => {
  cy.get("@response")
    .its("body.success")
    .should("eq", true);
});

// Verify that the response does not contain a data field
Then("the AUTH response should not contain a data field", () => {
  cy.get("@response")
    .its("body")
    .should("not.have.property", "data");
});

// Store a predefined invalid test token - API-007
Given("I use the invalid AUTH token {string}", (token) => {
  cy.wrap(token, { log: false })
    .as("authToken", { type: "static" });
});

// Verify that the public API returns a catalog
Then("the AUTH response should contain a plant catalog", () => {
  cy.get("@response")
    .its("body.data.content")
    .should("be.an", "array");
});

// Send an unauthenticated request with an empty JSON body - API-013
When(
  "I send an AUTH {string} request to {string} with an empty JSON body and no token",
  (method, path) => {
    cy.request({
      method: method,
      url: path,
      headers: {
        "Content-Type": "application/json"
      },
      body: {},
      failOnStatusCode: false
    }).as("response");
  }
);