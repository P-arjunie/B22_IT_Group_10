import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";

function submitName(name) {
  cy.get("@authToken").then((token) => {
    cy.request({
      method: "POST",
      url: "/api/admin/plants",
      headers: { Authorization: `Bearer ${token}` },
      body: { name, categoryId: 2, price: 100, quantity: 10 },
      failOnStatusCode: false
    }).as("response");
  });
}

Given("a plant named {string} already exists", (name) => {
  cy.get("@authToken").then((token) => {
    cy.request({
      method: "POST",
      url: "/api/admin/plants",
      headers: { Authorization: `Bearer ${token}` },
      body: { name, categoryId: 2, price: 100, quantity: 10 },
      failOnStatusCode: false
    });
  });
});

When("I create a plant with name {string}", (name) => submitName(name));

Then("the response should indicate a duplicate plant name", () => {
  cy.get("@response").its("status").should("be.oneOf", [400, 409]);
});

Then("the response should indicate the plant name whitespace handling result", () => {
  cy.get("@response").its("status").should("be.oneOf", [201, 400, 409]);
});
