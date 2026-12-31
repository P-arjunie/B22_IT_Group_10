
import { When } from "@badeball/cypress-cucumber-preprocessor";

// Validate plant quantity
When("I create a plant with quantity {string}", (quantity) => {
    cy.get("@authToken").then((token) => {
        cy.request({
            method: "POST",
            url: "/api/admin/plants",
            headers: {
                Authorization: `Bearer ${token}`
            },
            body: {
                name: `QA Quantity Test ${quantity}`,
                categoryId: 2,
                price: 100,
                quantity: Number(quantity)
            },
            failOnStatusCode: false
        }).as("response");
    });
});
