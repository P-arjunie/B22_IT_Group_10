import { Given, When } from "@badeball/cypress-cucumber-preprocessor";

Given("I am authenticated as an admin", () => {
    cy.apiLogin("admin");
});

When("I delete a plant with sales records", () => {
    const plantId = 18;

    cy.request({
        method: "DELETE",
        url: `/api/admin/plants/${plantId}`,
        headers: {
            Authorization: `Bearer ${Cypress.env("token")}`
        },
        failOnStatusCode: false
    }).as("response");
});