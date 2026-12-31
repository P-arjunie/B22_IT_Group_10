import { When, Then } from "@badeball/cypress-cucumber-preprocessor";

When("I send a GET request to {string} with admin authentication", (endpoint) => {
  cy.get("@authToken").then((token) => {
    cy.request({
      method: "GET",
      url: endpoint,
      headers: { Authorization: `Bearer ${token}` },
      failOnStatusCode: false
    }).as("response");
  });
});

Then("the response body success should be true", () => {
  cy.get("@response").its("body.success").should("eq", true);
});

Then("the response body success should be false", () => {
  cy.get("@response").its("body.success").should("eq", false);
});

Then("the response should contain plant records", () => {
  cy.get("@response").then(({ body }) => {
    expect(body.data).to.exist;
  });
});

Then("each plant should contain id name categoryId price and quantity", () => {
  cy.get("@response").then(({ body }) => {
    const plants = body.data.content || body.data;
    expect(plants).to.be.an("array");
    plants.forEach((plant) => {
      ["id", "name", "categoryId", "price", "quantity"].forEach((field) => {
        expect(plant).to.have.property(field);
      });
    });
  });
});
