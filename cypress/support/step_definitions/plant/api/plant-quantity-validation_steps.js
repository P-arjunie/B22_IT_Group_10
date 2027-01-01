import { When, Then } from "@badeball/cypress-cucumber-preprocessor";

function createWithQuantity(quantity, includeQuantity = true) {
  cy.get("@authToken").then((token) => {
    const body = { name: `QA Qty ${Date.now().toString().slice(-6)}`, categoryId: 2, price: 100 };
    if (includeQuantity) body.quantity = quantity;
    cy.request({
      method: "POST",
      url: "/api/admin/plants",
      headers: { Authorization: `Bearer ${token}` },
      body,
      failOnStatusCode: false
    }).as("response");
  });
}

When("I create a plant without quantity", () => createWithQuantity(null, false));
When("I create a plant with quantity {float}", (quantity) => createWithQuantity(quantity));
