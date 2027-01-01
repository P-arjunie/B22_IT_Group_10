import { When, Then } from "@badeball/cypress-cucumber-preprocessor";

function createWithPrice(price, includePrice = true) {
  cy.get("@authToken").then((token) => {
    const body = { name: `QA Price ${Date.now().toString().slice(-6)}`, categoryId: 2, quantity: 10 };
    if (includePrice) body.price = price;
    cy.request({
      method: "POST",
      url: "/api/admin/plants",
      headers: { Authorization: `Bearer ${token}` },
      body,
      failOnStatusCode: false
    }).as("response");
  });
}

When("I create a plant without a price", () => createWithPrice(null, false));
When("I create a plant with price {string}", (price) => createWithPrice(price));
When("I create a plant with price {float}", (price) => createWithPrice(price));

Then("the response should indicate an invalid price", () => {
  cy.get("@response").its("status").should("be.oneOf", [400, 422]);
});

Then("the response should indicate an invalid price precision", () => {
  cy.get("@response").its("status").should("be.oneOf", [400, 422]);
});

Then("the response should indicate the trailing decimal handling result", () => {
  cy.get("@response").its("status").should("be.oneOf", [201, 400, 422]);
});
