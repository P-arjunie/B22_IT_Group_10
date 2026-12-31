import { Then } from "@badeball/cypress-cucumber-preprocessor";

Then("the response should contain pagination information", () => {
  cy.get("@response").then(({ body }) => {
    expect(body.data).to.exist;
    expect(body.data.content).to.be.an("array");
  });
});

Then("the response should contain no more than 5 plants", () => {
  cy.get("@response").then(({ body }) => {
    expect(body.data.content.length).to.be.at.most(5);
  });
});

Then("the response page number should be 1", () => {
  cy.get("@response").then(({ body }) => {
    expect(body.data.page).to.eq(1);
  });
});

Then("the response should indicate an invalid page number", () => {
  cy.get("@response").its("status").should("be.oneOf", [400, 422]);
});

Then("the response should indicate an invalid page size", () => {
  cy.get("@response").its("status").should("be.oneOf", [400, 422]);
});
