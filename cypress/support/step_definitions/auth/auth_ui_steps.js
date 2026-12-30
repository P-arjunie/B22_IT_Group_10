import {
  Given,
  When,
  Then
} from "@badeball/cypress-cucumber-preprocessor";

// UI-003 - Verify that the protected plants table is absent
Then("the AUTH admin plants table should not be displayed", () => {
  cy.get('[data-testid="plants-table"]').should("not.exist");
});