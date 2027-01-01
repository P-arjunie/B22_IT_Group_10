import { After, When, Then } from "@badeball/cypress-cucumber-preprocessor";

let zeroPricePlantIds = [];

function createWithPrice(price, includePrice = true) {
  cy.get("@authToken").then((token) => {
    const name = `QA Price ${Date.now().toString().slice(-6)}`;
    const body = { name, categoryId: 2, quantity: 10 };
    if (includePrice) body.price = price;
    cy.request({
      method: "POST",
      url: "/api/admin/plants",
      headers: { Authorization: `Bearer ${token}` },
      body,
      failOnStatusCode: false
    }).then((response) => {
      if (includePrice && Number(price) === 0) {
        cy.wrap(name, { log: false }).as("zeroPricePlantName", { type: "static" });
        if (response.body && response.body.data && response.body.data.id) {
          zeroPricePlantIds.push(response.body.data.id);
        }
      }
      cy.wrap(response).as("response");
    });
  });
}

After({ tags: "@BUG-PLANT-001" }, () => {
  if (zeroPricePlantIds.length === 0) return;

  const plantIds = [...zeroPricePlantIds];
  zeroPricePlantIds = [];
  return cy.apiLogin("admin").then(({ token }) => {
    plantIds.forEach((id) => {
      cy.request({
        method: "DELETE",
        url: `/api/admin/plants/${id}`,
        headers: { Authorization: `Bearer ${token}` },
        failOnStatusCode: false
      }).its("status").should("be.oneOf", [200, 204]);
    });
  });
});

When("I create a plant without a price", () => createWithPrice(null, false));
When("I create a plant with price {string}", (price) => createWithPrice(price));
When("I create a plant with price {float}", (price) => createWithPrice(price));

Then("the zero-price API response should be rejected with a price validation message", () => {
  cy.get("@response").then(({ status, body }) => {
    const responseDetails = `API response body: ${JSON.stringify(body)}`;
    expect(status, responseDetails).to.eq(400);
    expect(body.success, responseDetails).to.eq(false);
    expect(body.message, responseDetails).to.eq("Validation failed");
    expect(body.errors, responseDetails).to.have.property("price").that.is.a("string").and.not.empty;
  });
});

Then("the plant should not be created", () => {
  cy.get("@zeroPricePlantName").then((name) => {
    cy.get("@authToken").then((token) => {
      cy.request({
        method: "GET",
        url: `/api/admin/plants?search=${encodeURIComponent(name)}&size=100`,
        headers: { Authorization: `Bearer ${token}` },
        failOnStatusCode: false
      }).then(({ body }) => {
        const plants = body.data && body.data.content ? body.data.content : body.data;
        expect(plants, "plants matching the rejected name").to.be.an("array").that.is.empty;
      });
    });
  });
});

Then("the response should indicate an invalid price", () => {
  cy.get("@response").its("status").should("be.oneOf", [400, 422]);
});

Then("the response should indicate an invalid price precision", () => {
  cy.get("@response").its("status").should("be.oneOf", [400, 422]);
});

Then("the response should indicate the trailing decimal handling result", () => {
  cy.get("@response").its("status").should("be.oneOf", [201, 400, 422]);
});
