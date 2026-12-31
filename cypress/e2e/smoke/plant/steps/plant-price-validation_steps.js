
import { When } from "@badeball/cypress-cucumber-preprocessor";

// Reject zero price
When("I create a plant with zero price", () => {
    cy.get("@authToken").then((token) => {
        cy.request({
            method: "POST",
            url: "/api/admin/plants",
            headers: {
                Authorization: `Bearer ${token}`
            },
            body: {
                name: "QA Zero Price Plant",
                categoryId: 2,
                price: 0,
                quantity: 10
            },
            failOnStatusCode: false
        }).as("response");
    });
});

// Reject price above maximum
When("I create a plant with price above the maximum", () => {
    cy.get("@authToken").then((token) => {
        cy.request({
            method: "POST",
            url: "/api/admin/plants",
            headers: {
                Authorization: `Bearer ${token}`
            },
            body: {
                name: "QA High Price Plant",
                categoryId: 2,
                price: 10000.01,
                quantity: 10
            },
            failOnStatusCode: false
        }).as("response");
    });
});

// Reject price with more than two decimal places
When("I create a plant with more than two decimal places", () => {
    cy.get("@authToken").then((token) => {
        cy.request({
            method: "POST",
            url: "/api/admin/plants",
            headers: {
                Authorization: `Bearer ${token}`
            },
            body: {
                name: "QA Decimal Price Plant",
                categoryId: 2,
                price: 10.123,
                quantity: 10
            },
            failOnStatusCode: false
        }).as("response");
    });
});
