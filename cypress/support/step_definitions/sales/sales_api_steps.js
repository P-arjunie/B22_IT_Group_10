import {
    Given,
    When,
    Then
} from "@badeball/cypress-cucumber-preprocessor";

/*
 * ============================================================================
 * SALES API STEP DEFINITIONS (cypress/e2e/sales/sales_api.feature)
 * Quick Test Case Index (Search by ID, e.g. SALES-API-001):
 * ============================================================================
 *   SALES-API-001 : Create sale (valid plant ID & quantity -> 201, stock reduced)
 *   SALES-API-002 : Create sale unauthenticated (no token -> 401)
 *   SALES-API-003 : Create sale as Client role (forbidden -> 403)
 *   SALES-API-004 : Create sale with missing plantId (validation -> 400)
 *   SALES-API-005 : Create sale with quantity = 0 (validation -> 400)
 *   SALES-API-006 : Create sale with decimal quantity 2.5 (validation -> 400)
 *   SALES-API-007 : Create sale with quantity > available stock (400, stock unchanged)
 *   SALES-API-008 : Create sale when plant is out of stock (409, stock unchanged)
 *   SALES-API-009 : [@bug @BUG-SAL-001] Create sale with non-existent plant ID (404)
 *   SALES-API-010 : List sales with default paging & newest-first sorting (200)
 *   SALES-API-011 : Search sales by customer "ADMIN" (200)
 *   SALES-API-012 : Filter sales with soldFrom > soldTo (400)
 *   SALES-API-013 : List sales with invalid sortBy value (400)
 *   SALES-API-014 : Delete sale with valid sale ID (200, stock restored)
 *   SALES-API-015 : Delete non-existent sale ID (404)
 *
 *   Note: Shared assertions ("the response status should be {int}",
 *   "the response body {string} should be {string}") live in common/api_steps.js.
 *   Several setup/stock steps here are also reused by sales_ui.feature (SALES-UI-*).
 * ============================================================================
 */

// ---------- Auth & Test Data Setup ----------

// Test Cases: SALES-API-001, SALES-API-003, SALES-API-004, SALES-API-005, SALES-API-006, SALES-API-007, SALES-API-008, SALES-API-009, SALES-API-010, SALES-API-011, SALES-API-012, SALES-API-013, SALES-API-014, SALES-API-015
// Also used in UI: SALES-UI-002, SALES-UI-003, SALES-UI-004, SALES-UI-005, SALES-UI-006, SALES-UI-007, SALES-UI-008, SALES-UI-009, SALES-UI-011, SALES-UI-012, SALES-UI-013, SALES-UI-014
// Obtain a login token for the given role (admin or client)
Given("I obtain a SALES token as {string}", (role) => {
    cy.apiLogin(role).then((data) => {
        expect(data.token).to.be.a("string").and.not.be.empty;

        cy.wrap(data.token, { log: false })
            .as("salesToken", { type: "static" });
    });
});

// ---------- Generic API Request Helpers ----------

// Test Cases: SALES-API-003, SALES-API-004, SALES-API-009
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

// Test Cases: SALES-API-002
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

// Test Cases: SALES-API-010, SALES-API-011, SALES-API-012, SALES-API-013, SALES-API-015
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

// ---------- Plant & Sale Setup Helpers ----------

// Test Cases: SALES-API-005, SALES-API-006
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

// Test Cases: SALES-API-001, SALES-API-007, SALES-API-008, SALES-API-014
// Also used in UI: SALES-UI-002, SALES-UI-003, SALES-UI-004, SALES-UI-005, SALES-UI-006, SALES-UI-007, SALES-UI-008, SALES-UI-009, SALES-UI-011, SALES-UI-012, SALES-UI-013, SALES-UI-014
// Create a new main category, a sub-category and a plant for this test (admin token must be stored)
Given(
    "I create a SALES test plant with price {string} and quantity {int}",
    (price, quantity) => {
        cy.get("@salesToken").then((token) => {
            const headers = { Authorization: `Bearer ${token}` };
            const suffix = String(Date.now()).slice(-6);
            const plantName = `SalesTest${suffix}`;

            cy.request({
                method: "POST",
                url: "/api/admin/categories",
                headers,
                body: { name: `T${suffix}`, parentId: null }
            }).then((main) => {
                cy.request({
                    method: "POST",
                    url: "/api/admin/categories",
                    headers,
                    body: { name: `S${suffix}`, parentId: main.body.data.id }
                }).then((sub) => {
                    cy.request({
                        method: "POST",
                        url: "/api/admin/plants",
                        headers,
                        body: {
                            name: plantName,
                            categoryId: sub.body.data.id,
                            price: Number(price),
                            quantity: quantity
                        }
                    }).then((plant) => {
                        cy.wrap(sub.body.data.id, { log: false })
                            .as("salesCategoryId", { type: "static" });
                        cy.wrap(plant.body.data.id, { log: false })
                            .as("salesPlantId", { type: "static" });
                        cy.wrap(plantName, { log: false })
                            .as("salesPlantName", { type: "static" });
                    });
                });
            });
        });
    }
);

// Test Cases: SALES-API-014
// Also used in UI: SALES-UI-002, SALES-UI-003, SALES-UI-004, SALES-UI-005, SALES-UI-006, SALES-UI-007, SALES-UI-014
// Create a sale for the stored plant (setup step) and remember the sale ID
Given(
    "I create a SALES sale for the stored plant with quantity {int}",
    (quantity) => {
        cy.get("@salesToken").then((token) => {
            cy.get("@salesPlantId").then((plantId) => {
                cy.request({
                    method: "POST",
                    url: "/api/admin/sales",
                    headers: { Authorization: `Bearer ${token}` },
                    body: { plantId: plantId, quantity: quantity }
                }).then((res) => {
                    expect(res.status).to.eq(201);
                    cy.wrap(res.body.data.id, { log: false })
                        .as("salesSaleId", { type: "static" });
                });
            });
        });
    }
);

// ---------- Sales API Actions (Create & Delete Sale) ----------

// Test Cases: SALES-API-001, SALES-API-005, SALES-API-006, SALES-API-007, SALES-API-008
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

// Test Cases: SALES-API-014
// Delete the stored sale
When("I delete the stored SALES sale", () => {
    cy.get("@salesToken").then((token) => {
        cy.get("@salesSaleId").then((saleId) => {
            cy.request({
                method: "DELETE",
                url: `/api/admin/sales/${saleId}`,
                headers: { Authorization: `Bearer ${token}` },
                failOnStatusCode: false
            }).as("response");
        });
    });
});

// ---------- Response & Stock Assertions ----------

// Test Cases: SALES-API-001, SALES-API-014
// Verify that the response success value is true
Then("the SALES response success should be true", () => {
    cy.get("@response")
        .its("body.success")
        .should("eq", true);
});

// Test Cases: SALES-API-002, SALES-API-003, SALES-API-004, SALES-API-005, SALES-API-006, SALES-API-007, SALES-API-008, SALES-API-009, SALES-API-012, SALES-API-013, SALES-API-015
// Verify that the response success value is false
Then("the SALES response success should be false", () => {
    cy.get("@response")
        .its("body.success")
        .should("eq", false);
});

// Test Cases: SALES-API-001
// Compare a number in the response body (text or number in the JSON)
Then("the response body {string} should be the number {string}", (path, expected) => {
    cy.get("@response").its("body").then((body) => {
        expect(Number(Cypress._.get(body, path))).to.eq(Number(expected));
    });
});

// Test Cases: SALES-API-013
// Verify that a response body text starts with the given text
Then("the response body {string} should start with {string}", (path, prefix) => {
    cy.get("@response").its("body").then((body) => {
        expect(Cypress._.get(body, path)).to.be.a("string").and.satisfy((text) => text.startsWith(prefix));
    });
});

// Test Cases: SALES-API-007, SALES-API-008
// Verify the response contains a text anywhere in its JSON
Then("the SALES response should contain the text {string}", (text) => {
    cy.get("@response").its("body").then((body) => {
        expect(JSON.stringify(body)).to.contain(text);
    });
});

// Test Cases: SALES-API-014
// Verify the response has no data (field missing or null)
Then("the SALES response should have no data", () => {
    cy.get("@response").its("body").then((body) => {
        expect(body.data == null, "data should be missing or null").to.eq(true);
    });
});

// Test Cases: SALES-API-001, SALES-API-007, SALES-API-008, SALES-API-014
// Also used in UI: SALES-UI-009, SALES-UI-012, SALES-UI-013
// Verify the stock of the stored plant by reading the plant list
Then("the stored SALES plant should have stock {int}", (expected) => {
    cy.get("@salesToken").then((token) => {
        cy.get("@salesPlantName").then((name) => {
            cy.request({
                method: "GET",
                url: `/api/admin/plants?search=${encodeURIComponent(name)}&size=100`,
                headers: { Authorization: `Bearer ${token}` }
            }).then((res) => {
                const plant = res.body.data.content.find((p) => p.name === name);
                expect(plant, "the test plant must exist").to.exist;
                expect(plant.quantity).to.eq(expected);
            });
        });
    });
});

// ---------- Sales List API Assertions (Paging, Search & Sorting) ----------

// Test Cases: SALES-API-010
// Verify the list in data.content has no more than the given number of items
Then("the SALES response list should have at most {int} items", (max) => {
    cy.get("@response")
        .its("body.data.content")
        .should("have.length.at.most", max);
});

// Test Cases: SALES-API-011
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

// Test Cases: SALES-API-010
// Verify the list is sorted by sold date, newest first
Then("the SALES response list should be sorted by sold date newest first", () => {
    cy.get("@response").its("body.data.content").then((items) => {
        const times = items.map((item) => Date.parse(item.soldDate));
        for (let i = 1; i < times.length; i++) {
            expect(times[i - 1], `row ${i} should not be newer than row ${i - 1}`).to.be.at.least(times[i]);
        }
    });
});