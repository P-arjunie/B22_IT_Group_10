import {
    Given,
    When,
    Then
} from "@badeball/cypress-cucumber-preprocessor";

// Obtain a login token for the given role (admin or client)
Given("I obtain a SALES token as {string}", (role) => {
    cy.apiLogin(role).then((data) => {
        expect(data.token).to.be.a("string").and.not.be.empty;

        cy.wrap(data.token, { log: false })
            .as("salesToken", { type: "static" });
    });
});

// Send an API request with the stored token and a JSON body (doc string)
When(
    "I send a SALES {string} request to {string} with the stored token and this JSON body",
    (method, path, docString) => {
        cy.get("@salesToken").then((token) => {
            cy.request({
                method: method,
                url: path,
                headers: {
                    Authorization: `Bearer ${token}`
                },
                body: JSON.parse(docString),
                failOnStatusCode: false
            }).as("response");
        });
    }
);

// Send an API request with no token and a JSON body (doc string)
When(
    "I send a SALES {string} request to {string} without a token and this JSON body",
    (method, path, docString) => {
        cy.request({
            method: method,
            url: path,
            body: JSON.parse(docString),
            failOnStatusCode: false
        }).as("response");
    }
);

// Verify that the response success value is false
Then("the SALES response success should be false", () => {
    cy.get("@response")
        .its("body.success")
        .should("eq", false);
});