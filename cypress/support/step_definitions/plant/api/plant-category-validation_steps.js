import { When, Then } from "@badeball/cypress-cucumber-preprocessor";

function createWithCategory(categoryId, includeCategory = true) {
  cy.get("@authToken").then((token) => {
    const body = { name: `QA Cat ${Date.now().toString().slice(-6)}`, price: 100, quantity: 10 };
    if (includeCategory) body.categoryId = categoryId;
    cy.request({
      method: "POST",
      url: "/api/admin/plants",
      headers: { Authorization: `Bearer ${token}` },
      body,
      failOnStatusCode: false
    }).as("response");
  });
}

When("I create a plant without a category", () => createWithCategory(null, false));
When("I create a plant using main category ID {int}", (id) => createWithCategory(id));
When("I create a plant using category ID {int}", (id) => createWithCategory(id));

Then("the response should indicate an invalid plant category", () => {
  cy.get("@response").its("status").should("be.oneOf", [400, 404]);
});

Then("the response should indicate that the category was not found", () => {
  cy.get("@response").its("status").should("be.oneOf", [400, 404]);
});
