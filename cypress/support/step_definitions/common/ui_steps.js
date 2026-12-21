import { Given, Then } from "@badeball/cypress-cucumber-preprocessor";

Given("I open the page {string}", (path) => { cy.visit(path); });
Then("the page address should be {string}", (path) => {
  cy.location("pathname").should("eq", path);
});
Then("I should see the text {string}", (text) => { cy.contains(text).should("be.visible"); });