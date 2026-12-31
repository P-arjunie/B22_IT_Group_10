import { When, Then } from "@badeball/cypress-cucumber-preprocessor";

function createPlant(body) {
  cy.get("@authToken").then((token) => {
    cy.request({
      method: "POST",
      url: "/api/admin/plants",
      headers: { Authorization: `Bearer ${token}` },
      body,
      failOnStatusCode: false
    }).as("response");
  });
}

When("I create a plant using the following details", (dataTable) => {
  const details = dataTable.hashes()[0];
  createPlant({
    name: `${details.name} ${Date.now().toString().slice(-6)}`,
    categoryId: Number(details.categoryId),
    price: Number(details.price),
    quantity: Number(details.quantity)
  });
});

When("I create a plant without a name", () => {
  createPlant({ categoryId: 2, price: 25.5, quantity: 10 });
});

Then("the created plant should contain the submitted details", () => {
  cy.get("@response").then(({ body }) => {
    expect(body.data).to.exist;
    expect(body.data.name).to.include("QA Rose API 006");
    expect(Number(body.data.price)).to.eq(25.5);
  });
});

Then("the response should contain a name validation message", () => {
  cy.get("@response").its("status").should("eq", 400);
});
