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

// Find an existing plant ID (any plant) using the stored admin token
Given("I find an existing SALES plant ID using the stored token", () => {
    cy.get("@salesToken").then((token) => {
        cy.request({
            method: "GET",
            url: "/api/admin/plants?size=100",
            headers: { Authorization: `Bearer ${token}` }
        }).then((res) => {
            const plants = res.body.data.content;
            expect(plants.length, "at least one plant must exist").to.be.greaterThan(0);

            cy.wrap(plants[0].id, { log: false })
                .as("salesPlantId", { type: "static" });
        });
    });
});

// Create a sale for the stored plant with the given quantity (JSON value as text)
When(
    "I send a SALES sale request with the stored token and the stored plant ID and quantity {string}",
    (quantity) => {
        cy.get("@salesToken").then((token) => {
            cy.get("@salesPlantId").then((plantId) => {
                cy.request({
                    method: "POST",
                    url: "/api/admin/sales",
                    headers: {
                        Authorization: `Bearer ${token}`
                    },
                    body: { plantId: plantId, quantity: JSON.parse(quantity) },
                    failOnStatusCode: false
                }).as("response");
            });
        });
    }
);

// Send an API request with the stored token and no body (GET / DELETE)
When(
    "I send a SALES {string} request to {string} with the stored token",
    (method, path) => {
        cy.get("@salesToken").then((token) => {
            cy.request({
                method: method,
                url: path,
                headers: {
                    Authorization: `Bearer ${token}`
                },
                failOnStatusCode: false
            }).as("response");
        });
    }
);

// Verify that a response body text starts with the given text
Then("the response body {string} should start with {string}", (path, prefix) => {
    cy.get("@response").its("body").then((body) => {
        expect(Cypress._.get(body, path)).to.be.a("string").and.satisfy((text) => text.startsWith(prefix));
    });
});

// Verify the list in data.content has no more than the given number of items
Then("the SALES response list should have at most {int} items", (max) => {
    cy.get("@response")
        .its("body.data.content")
        .should("have.length.at.most", max);
});

// Verify every item of the list has the given field value (list must not be empty)
Then(
    "every item in the SALES response list should have {string} equal to {string}",
    (field, value) => {
        cy.get("@response").its("body.data.content").then((items) => {
            expect(items.length, "the list must contain at least one sale").to.be.greaterThan(0);
            items.forEach((item) => {
                expect(item[field]).to.eq(value);
            });
        });
    }
);

// Verify the list is sorted by sold date, newest first
Then("the SALES response list should be sorted by sold date newest first", () => {
    cy.get("@response").its("body.data.content").then((items) => {
        const times = items.map((item) => Date.parse(item.soldDate));
        for (let i = 1; i < times.length; i++) {
            expect(times[i - 1], `row ${i} should not be newer than row ${i - 1}`).to.be.at.least(times[i]);
        }
    });
});