import { Given, When } from "@badeball/cypress-cucumber-preprocessor";

Given("I am authenticated as an admin", () => {
    cy.apiLogin("admin");
});

When("I create a plant with negative quantity", () => {
    cy.request({
        method: "POST",
        url: "/api/admin/plants",
        headers: {
            Authorization: `Bearer ${Cypress.env("token")}`
        },
        body: {
            name: "QA Negative Quantity Plant",
            categoryId: 2,
            price: 100,
            quantity: -1
        },
        failOnStatusCode: false
    }).as("response");
});

When("I create a plant with decimal quantity", () => {
    cy.request({
        method: "POST",
        url: "/api/admin/plants",
        headers: {
            Authorization: `Bearer ${Cypress.env("token")}`
        },
        body: {
            name: "QA Decimal Quantity Plant",
            categoryId: 2,
            price: 100,
            quantity: 1.5
        },
        failOnStatusCode: false
    }).as("response");
});