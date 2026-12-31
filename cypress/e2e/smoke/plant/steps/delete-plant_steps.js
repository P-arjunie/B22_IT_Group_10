
import { When } from "@badeball/cypress-cucumber-preprocessor";

// Delete plant with sales records
When("I delete plant {string}", (plantId) => {
    cy.get("@authToken").then((token) => {
        cy.request({
            method: "DELETE",
            url: `/api/admin/plants/${plantId}`,
            headers: {
                Authorization: `Bearer ${token}`
            },
            failOnStatusCode: false
        }).as("response");
    });
});
