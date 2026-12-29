import { Given } from "@badeball/cypress-cucumber-preprocessor";

// Log in through the API as the given role, then open the page (uses the shared visitAs command)
Given("I open the SALES page {string} as {string}", (path, role) => {
    cy.visitAs(role, path);
});