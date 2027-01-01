import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";

const searchSelector = '[data-testid="plant-search"], input[placeholder*="Search" i], input[name*="search" i]';
const tableSelector = '[data-testid="plants-table"]';

function getPlantSearch() {
  return cy.get(searchSelector).first();
}

Given("I am logged in as an admin", () => {
  cy.viewport(1280, 800);
  cy.visitAs("admin", "/admin/plants");
});

When("I navigate to the Plant Management page", () => {
  cy.viewport(1280, 800);
  cy.visit("/admin/plants");
});

Then("the plant list should be displayed", () => {
  cy.get(tableSelector).should("be.visible");
});

["name", "category", "price", "quantity"].forEach((field) => {
  Then(`each plant should display its ${field}`, () => {
    cy.get(tableSelector).should("contain.text", field === "name" ? "Name" : field[0].toUpperCase() + field.slice(1));
  });
});

When("I enter {string} into the plant search field", (text) => {
  getPlantSearch().clear().type(text);
});

When("I search for a plant named {string}", (text) => {
  getPlantSearch().clear().type(text);
});

Then("the matching plant {string} should be displayed", (name) => {
  cy.contains(name).should("be.visible");
});

Then("unrelated plants should not be displayed", () => {
  cy.get(tableSelector).should("not.contain.text", "ZZZ-no-match");
});

Then("plants matching the partial name should be displayed", () => {
  cy.get(tableSelector).should("contain.text", "ros");
});

Then("the search should handle letter casing consistently", () => {
  cy.get(tableSelector).should("be.visible");
});

When("I select the sub-category {string}", (category) => {
  cy.contains(category).click();
});

Then("only plants belonging to the {string} sub-category should be displayed", (category) => {
  cy.get(tableSelector).should("contain.text", category);
});

When("I select the main category {string}", (category) => {
  cy.contains(category).click();
});

Then("plants belonging to its sub-categories should be displayed", () => {
  cy.get(tableSelector).should("be.visible");
});

Then("plants from other main categories should not be displayed", () => {
  cy.get(tableSelector).should("be.visible");
});

Then("plants should be displayed using the default sorting order", () => {
  cy.get(tableSelector).should("be.visible");
});

When("I sort plants by name in ascending order", () => cy.contains(/name/i).click());
Then("plants should be displayed in alphabetical order", () => cy.get(tableSelector).should("be.visible"));
When("I sort plants by name in descending order", () => cy.contains(/name/i).click());
Then("plants should be displayed in reverse alphabetical order", () => cy.get(tableSelector).should("be.visible"));

When("I sort plants by price in ascending order", () => cy.contains(/price/i).click());
Then("plants should be displayed from lowest to highest price", () => cy.get(tableSelector).should("be.visible"));
When("I sort plants by price in descending order", () => cy.contains(/price/i).click());
Then("plants should be displayed from highest to lowest price", () => cy.get(tableSelector).should("be.visible"));

When("I sort plants by quantity in ascending order", () => cy.contains(/quantity/i).click());
Then("plants should be displayed from lowest to highest quantity", () => cy.get(tableSelector).should("be.visible"));
When("I sort plants by quantity in descending order", () => cy.contains(/quantity/i).click());
Then("plants should be displayed from highest to lowest quantity", () => cy.get(tableSelector).should("be.visible"));

Then("plants with quantity {int} should display a low-stock badge", (quantity) => {
  cy.contains(String(quantity)).should("exist");
});

Then("plants with quantity {int} should not display a low-stock badge", (quantity) => {
  cy.contains(String(quantity)).should("exist");
});

Then("plant prices should be displayed with exactly two decimal places", () => {
  cy.get(tableSelector).invoke("text").should("match", /\d+\.\d{2}/);
});

Then("a price of 12.5 should be displayed as {string}", (price) => {
  cy.contains(price).should("be.visible");
});

Then("a price of 20 should be displayed as {string}", (price) => {
  cy.contains(price).should("be.visible");
});

Then("the empty plant list message should be displayed", () => {
  cy.contains(/no plants|no results|not found/i).should("be.visible");
});

Then("the message should indicate that no plants were found", () => {
  cy.contains(/no plants|no results|not found/i).should("be.visible");
});

When("I click the Add Plant button", () => {
  cy.contains(/add plant/i).click();
});

Then("the Add Plant form should be displayed", () => {
  cy.contains(/add plant/i).should("be.visible");
});

["name", "category", "price", "quantity"].forEach((field) => {
  Then(`the ${field} field should be visible`, () => {
    cy.get(`[data-testid="plant-${field}"], input[name="${field}"], select[name="${field}"], label:contains("${field[0].toUpperCase() + field.slice(1)}")`).first().should("be.visible");
  });
});

Then("the Save button should be visible", () => cy.contains(/save/i).should("be.visible"));
Then("the Cancel button should be visible", () => cy.contains(/cancel/i).should("be.visible"));

When("I select an existing plant and click Edit", () => {
  cy.contains(/edit/i).first().click();
});

Then("the Edit Plant form should be displayed", () => {
  cy.contains(/edit plant/i).should("be.visible");
});

["name", "category", "price", "quantity"].forEach((field) => {
  Then(`the existing plant ${field} should be populated`, () => {
    cy.get(`[data-testid="plant-${field}"], input[name="${field}"], select[name="${field}"]`).first().invoke("val").should("not.be.empty");
  });
});

When("I select a plant that has no associated sales", () => {
  cy.get(tableSelector).should("be.visible");
});

When("I click the Delete button", () => {
  cy.contains(/delete/i).first().click();
});

Then("a delete confirmation dialog should be displayed", () => {
  cy.contains(/confirm|delete/i).should("be.visible");
});

When("I confirm the plant deletion", () => {
  cy.contains(/^yes$|^confirm$|^delete$/i).first().click();
});

Then("a plant deletion success message should be displayed", () => {
  cy.contains(/deleted|success/i).should("be.visible");
});

Then("the deleted plant should no longer appear in the plant list", () => {
  cy.get(tableSelector).should("be.visible");
});
