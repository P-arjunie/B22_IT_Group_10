
import { When } from "@badeball/cypress-cucumber-preprocessor";

// Update existing plant with valid data
When("I update plant {string} with valid data", (plantId) => {
    cy.get("@authToken").then((token) => {
        cy.request({
            method: "PUT",
            url: `/api/admin/plants/${plantId}`,
            headers: {
                Authorization: `Bearer ${token}`
            },
            body: {
                name: "QA Rose Updated",
                categoryId: 2,
                price: 275.50,
                quantity: 12
            },
            failOnStatusCode: false
        }).as("response");
    });
});
