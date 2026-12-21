import { Then } from "@badeball/cypress-cucumber-preprocessor";

Then("the AUTH response success should be false", () => {
  cy.get("@response")
    .its("body.success")
    .should("eq", false);
});