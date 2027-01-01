import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";

/*
 * ============================================================================
 * SALES UI STEP DEFINITIONS (cypress/e2e/sales/sales_ui.feature)
 * Quick Test Case Index (Search by ID, e.g. SALES-UI-001):
 * ============================================================================
 *   SALES-UI-001 : [@bug @BUG-SAL-002] Open Sales page as Admin (/admin/sales)
 *   SALES-UI-002 : Customer display (Admin grey badge vs Client plain name)
 *   SALES-UI-003 : Search sales by plant name / customer (Enter & Reset)
 *   SALES-UI-004 : Filter sales by customer type (All, Admin, Client)
 *   SALES-UI-005 : Filter sales by sold date (valid dates & Sold from > Sold to error)
 *   SALES-UI-006 : Sort sales table by column headers (Sold date, Total price, Quantity, Plant)
 *   SALES-UI-007 : Empty search result ("No sales found", hidden paging, Reset)
 *   SALES-UI-008 : Sell Plant page dropdown (only in-stock plants, sorted by name)
 *   SALES-UI-009 : Sell a plant with valid plant & quantity (summary, alert, stock reduced)
 *   SALES-UI-010 : Sell Plant validation when plant & quantity are empty
 *   SALES-UI-011 : Sell Plant validation when quantity is 0
 *   SALES-UI-012 : Sell Plant validation when quantity exceeds available stock
 *   SALES-UI-013 : Delete a Client purchase (confirm dialog, cancel, delete, stock restored)
 *   SALES-UI-014 : Existing sale totals remain unchanged after plant price update
 *   SALES-UI-015 : Guest redirect to /admin/login (uses common/ui_steps.js)
 *
 *   Note: Shared UI steps ("I open the page {string}", "the page address should be {string}",
 *   "I should see the text {string}") live in common/ui_steps.js.
 *   API setup/stock steps ("I obtain a SALES token...", "I create a SALES test plant...",
 *   "I create a SALES sale...", "the stored SALES plant should have stock...") live in sales_api_steps.js.
 * ============================================================================
 */

// Element locators (data-testid values are defined by the application pages)
const SEARCH = '[data-testid="sale-search"]';
const TYPE = '[data-testid="sale-customer-type"]';
const FROM = '[data-testid="sale-sold-from"]';
const TO = '[data-testid="sale-sold-to"]';
const TO_ERROR = '[data-testid="sale-sold-to-error"]';
const SEARCH_BUTTON = '[data-testid="sale-search-button"]';
const RESET = '[data-testid="sale-reset-button"]';
const SUMMARY = '[data-testid="list-summary"]';
const ALERT = '[data-testid="page-alert"]';
const ROWS = "#sales-body tr";
const PLANT_SELECT = '[data-testid="sell-plant-select"]';
const QUANTITY = '[data-testid="sell-quantity"]';

// "today" means today's date in Sri Lanka (the application filters by Sri Lanka days)
const resolveDate = (value) =>
    value === "today"
        ? new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" })
        : value;

const searchFor = (text) => {
    cy.get(SEARCH).clear();
    if (text) {
        cy.get(SEARCH).type(text);
    }
    cy.get(SEARCH_BUTTON).click();
};

// ---------- Setup (API) ----------

// Test Cases: SALES-UI-001, SALES-UI-002, SALES-UI-003, SALES-UI-004, SALES-UI-005, SALES-UI-006, SALES-UI-007, SALES-UI-008, SALES-UI-009, SALES-UI-010, SALES-UI-011, SALES-UI-012, SALES-UI-013, SALES-UI-014
// Log in through the API as the given role, then open the page (uses the shared visitAs command)
Given("I open the SALES page {string} as {string}", (path, role) => {
    cy.visitAs(role, path);
});

// Test Cases: SALES-UI-002, SALES-UI-004, SALES-UI-013
// A Client buys the stored plant through the API
Given(
    "I make a SALES client purchase of quantity {int} for the stored plant",
    (quantity) => {
        cy.apiLogin("client").then((data) => {
            cy.get("@salesPlantId").then((plantId) => {
                cy.request({
                    method: "POST",
                    url: "/api/client/purchases",
                    headers: { Authorization: `Bearer ${data.token}` },
                    body: { plantId: plantId, quantity: quantity }
                }).its("status").should("eq", 201);
            });
        });
    }
);

// Test Cases: SALES-UI-008
// Keep the name of the stored plant under a label, so a second plant can be created
Given("I remember the stored SALES plant as {string}", (label) => {
    cy.get("@salesPlantName").then((name) => {
        cy.wrap(name, { log: false }).as(`remembered_${label}`);
    });
});

// Test Cases: SALES-UI-014
// Change the price of the stored plant through the API (name, category and stock stay the same)
Given(
    "I change the stored SALES plant price to {string} through the API",
    (price) => {
        cy.get("@salesToken").then((token) => {
            cy.get("@salesPlantName").then((name) => {
                cy.get("@salesPlantId").then((plantId) => {
                    cy.get("@salesCategoryId").then((categoryId) => {
                        const headers = { Authorization: `Bearer ${token}` };
                        cy.request({
                            method: "GET",
                            url: `/api/admin/plants?search=${encodeURIComponent(name)}&size=100`,
                            headers
                        }).then((res) => {
                            const plant = res.body.data.content.find((p) => p.name === name);
                            cy.request({
                                method: "PUT",
                                url: `/api/admin/plants/${plantId}`,
                                headers,
                                body: {
                                    name: name,
                                    categoryId: categoryId,
                                    price: Number(price),
                                    quantity: plant.quantity
                                }
                            }).its("status").should("eq", 200);
                        });
                    });
                });
            });
        });
    }
);

// ---------- Sales list: search, filters, sorting ----------

// Test Cases: SALES-UI-007
// Type text into the search box and click Search
When("I search the SALES list for {string}", (text) => {
    searchFor(text);
});

// Test Cases: SALES-UI-003
// Type text into the search box and submit by pressing Enter
When("I search the SALES list for {string} by pressing Enter", (text) => {
    cy.get(SEARCH).clear().type(`${text}{enter}`);
});

// Test Cases: SALES-UI-002, SALES-UI-004, SALES-UI-009, SALES-UI-013, SALES-UI-014
// Search the sales list using the stored test plant's name
When("I search the SALES list for the stored plant name", () => {
    cy.get("@salesPlantName").then((name) => searchFor(name));
});

// Test Cases: SALES-UI-003
// Search the sales list using the stored plant's name converted to upper case (case-insensitive check)
When("I search the SALES list for the stored plant name in upper case", () => {
    cy.get("@salesPlantName").then((name) => searchFor(name.toUpperCase()));
});

// Test Cases: SALES-UI-003, SALES-UI-007
// Click the Reset button to clear search and filters
When("I click the SALES Reset button", () => {
    cy.get(RESET).click();
});

// Test Cases: SALES-UI-003
// Verify the search input field is cleared
Then("the SALES search box should be empty", () => {
    cy.get(SEARCH).should("have.value", "");
});

// Test Cases: SALES-UI-004
// Select a customer type option (All, Admin, or Client) from the filter dropdown
When("I choose the SALES customer type {string}", (label) => {
    cy.get(TYPE).select(label);
});

// Test Cases: SALES-UI-004
// Verify the currently selected customer type filter option
Then("the SALES customer type filter should be {string}", (label) => {
    cy.get(TYPE).find("option:selected").should("have.text", label);
});

// Test Cases: SALES-UI-005
// Enter the "Sold from" date filter ("today" resolves to Asia/Colombo date)
When("I set the SALES sold from date to {string}", (value) => {
    cy.get(FROM).type(resolveDate(value));
});

// Test Cases: SALES-UI-005
// Enter the "Sold to" date filter ("today" resolves to Asia/Colombo date)
When("I set the SALES sold to date to {string}", (value) => {
    cy.get(TO).type(resolveDate(value));
});

// Test Cases: SALES-UI-005
// Click the Search button to apply search/date filters
When("I click the SALES Search button", () => {
    cy.get(SEARCH_BUTTON).click();
});

// Test Cases: SALES-UI-005
// Verify the validation error shown under the "Sold to" date input
Then("the SALES Sold to error should be {string}", (message) => {
    cy.get(TO_ERROR).should("have.text", message);
});

// Test Cases: SALES-UI-006
// Click a sortable table column header button
When("I click the SALES {string} column header", (label) => {
    cy.contains("#sales-table th", label).find("button.sort-link").click();
});

// Test Cases: SALES-UI-006
// Verify the aria-sort direction ("ascending" or "descending") on a column header
Then("the SALES {string} column should be sorted {string}", (label, direction) => {
    cy.contains("#sales-table th", label).should("have.attr", "aria-sort", direction);
});

// Test Cases: SALES-UI-006
// Verify a column header has no sort button (not sortable)
Then("the SALES {string} column header should not be sortable", (label) => {
    cy.contains("#sales-table th", label).find("button").should("not.exist");
});

// Test Cases: SALES-UI-006
// Verify all visible rows are ordered by total price ascending or descending
Then("the SALES list should be ordered by total price {string}", (direction) => {
    cy.get("#sales-body .sale-total").should(($cells) => {
        const totals = [...$cells].map((cell) => Number(cell.textContent.replace(/,/g, "")));
        const expected = [...totals].sort((a, b) => a - b);
        if (direction === "descending") {
            expected.reverse();
        }
        expect(totals.length).to.be.greaterThan(1);
        expect(totals).to.deep.eq(expected);
    });
});

// ---------- Sales list: what the rows show ----------

// Test Cases: SALES-UI-003
// Verify every visible row in the sales table displays the stored plant name
Then("every SALES list row should show the stored plant name", () => {
    cy.get("@salesPlantName").then((name) => {
        cy.get(ROWS).should(($rows) => {
            expect($rows.length).to.be.greaterThan(0);
            $rows.each((index, row) => {
                expect(Cypress.$(row).find(".sale-plant").text()).to.eq(name);
            });
        });
    });
});

// Test Cases: SALES-UI-003, SALES-UI-004
// Verify every visible row belongs to the expected customer type ("admin" or "client")
Then("every SALES list row should have a {string} customer", (kind) => {
    const selector = kind === "admin" ? ".customer-admin" : ".customer-client";
    cy.get(ROWS).should(($rows) => {
        expect($rows.length).to.be.greaterThan(0);
        $rows.each((index, row) => {
            expect(Cypress.$(row).find(selector).length, `row ${index + 1} customer`).to.eq(1);
        });
    });
});

// Test Cases: SALES-UI-004
// Verify both Admin and Client sales appear in the filtered list
Then("the SALES list should show both an Admin customer and a Client customer", () => {
    cy.get("#sales-body .customer-admin").should("exist");
    cy.get("#sales-body .customer-client").should("exist");
});

// Test Cases: SALES-UI-002
// Verify Admin sale customer cell displays a grey Bootstrap badge
Then("the SALES Admin sale should show the grey badge {string}", (text) => {
    cy.get("#sales-body .customer-admin")
        .first()
        .should("have.text", text)
        .and("have.class", "badge")
        .and("have.class", "text-bg-secondary");
});

// Test Cases: SALES-UI-002
// Verify Client purchase customer cell displays plain text (no badge class)
Then("the SALES Client purchase should show the plain customer name {string}", (name) => {
    cy.get("#sales-body .customer-client")
        .first()
        .should("have.text", name)
        .and("not.have.class", "badge");
});

// Test Cases: SALES-UI-005, SALES-UI-013
// Verify at least one visible row matches the stored plant name
Then("the SALES list should show a row for the stored plant", () => {
    cy.get("@salesPlantName").then((name) => {
        cy.contains(ROWS, name).should("be.visible");
    });
});

// Test Cases: SALES-UI-009
// Verify the row for the stored plant displays the expected customer and total price
Then(
    "the SALES list row for the stored plant should show the customer {string} and total {string}",
    (customer, total) => {
        cy.get("@salesPlantName").then((name) => {
            cy.contains(ROWS, name)
                .should("contain.text", customer)
                .and("contain.text", total);
        });
    }
);

// Test Cases: SALES-UI-014
// Verify a row for the stored plant shows the expected total (used to check old vs new price totals)
Then("a SALES list row for the stored plant should show the total {string}", (total) => {
    cy.get("@salesPlantName").then((name) => {
        cy.get(ROWS).should(($rows) => {
            const totals = [...$rows]
                .filter((row) => row.textContent.includes(name))
                .map((row) => row.querySelector(".sale-total").textContent);
            expect(totals).to.include(total);
        });
    });
});

// Test Cases: SALES-UI-007, SALES-UI-013
// Verify the empty-state message when no sales match
Then("the SALES list should show the message {string}", (message) => {
    cy.get('[data-testid="sales-empty"]').should("have.text", message);
});

// Test Cases: SALES-UI-007
// Verify the list summary text is empty when no sales match
Then("the SALES list summary should be empty", () => {
    cy.get(SUMMARY).should("have.text", "");
});

// Test Cases: SALES-UI-007
// Verify pagination items are hidden when no sales match
Then("the SALES list paging should be hidden", () => {
    cy.get('[data-testid="pagination"]').find(".page-item").should("not.exist");
});

// Test Cases: SALES-UI-007
// Verify at least one sale row is displayed (e.g. after Reset)
Then("the SALES list should show at least one sale", () => {
    cy.get("#sales-body .sale-plant").should("have.length.greaterThan", 0);
});

// ---------- Sell Plant page ----------

// Test Cases: SALES-UI-008
// Verify the first option in the plant dropdown is the placeholder (e.g. "Select a plant")
Then("the SALES plant dropdown should start with the option {string}", (text) => {
    cy.get(`${PLANT_SELECT} option`).first().should("have.text", text);
});

// Test Cases: SALES-UI-008
// Verify the quantity input starts empty
Then("the SALES quantity field should be empty", () => {
    cy.get(QUANTITY).should("have.value", "");
});

// Test Cases: SALES-UI-008
// Verify an in-stock remembered plant appears in the dropdown with its stock count
Then(
    "the SALES plant dropdown should list the remembered plant {string} with stock {int}",
    (label, stock) => {
        cy.get(`@remembered_${label}`).then((name) => {
            cy.get(`${PLANT_SELECT} option`).should(($options) => {
                const texts = [...$options].map((option) => option.textContent);
                expect(texts).to.include(`${name} (Stock: ${stock})`);
            });
        });
    }
);

// Test Cases: SALES-UI-008
// Verify an out-of-stock remembered plant is excluded from the dropdown
Then(
    "the SALES plant dropdown should not list the remembered plant {string}",
    (label) => {
        cy.get(`@remembered_${label}`).then((name) => {
            cy.get(`${PLANT_SELECT} option`).should(($options) => {
                const texts = [...$options].map((option) => option.textContent);
                expect(texts.some((text) => text.startsWith(`${name} (Stock:`))).to.eq(false);
            });
        });
    }
);

// Test Cases: SALES-UI-008
// Verify all plant options (excluding the placeholder) are sorted alphabetically by name
Then("the SALES plant dropdown options should be sorted by name", () => {
    cy.get(`${PLANT_SELECT} option`).should(($options) => {
        const names = [...$options]
            .map((option) => option.textContent)
            .filter((text) => text !== "Select a plant")
            .map((text) => text.replace(/ \(Stock: \d+\)$/, ""));
        const sorted = [...names].sort((a, b) =>
            a.localeCompare(b, undefined, { sensitivity: "base" })
        );
        expect(names.length).to.be.greaterThan(0);
        expect(names).to.deep.eq(sorted);
    });
});

// Test Cases: SALES-UI-009, SALES-UI-011, SALES-UI-012
// Select the stored plant from the Sell Plant dropdown
When("I select the stored SALES plant with stock {int}", (stock) => {
    cy.get("@salesPlantName").then((name) => {
        cy.get(PLANT_SELECT).select(`${name} (Stock: ${stock})`);
    });
});

// Test Cases: SALES-UI-009, SALES-UI-011, SALES-UI-012
// Enter the sale quantity on the Sell Plant page
When("I enter the SALES sale quantity {string}", (quantity) => {
    cy.get(QUANTITY).clear().type(quantity);
});

// Test Cases: SALES-UI-009
// Verify the live sale summary (unit price, quantity, total price)
Then(
    "the SALES sale summary should show unit price {string}, quantity {string} and total {string}",
    (unitPrice, quantity, total) => {
        cy.get('[data-testid="sale-summary"]').should("be.visible");
        cy.get('[data-testid="sale-unit-price"]').should("have.text", unitPrice);
        cy.get('[data-testid="sale-summary-quantity"]').should("have.text", quantity);
        cy.get('[data-testid="sale-total-price"]').should("have.text", total);
    }
);

// Test Cases: SALES-UI-009, SALES-UI-010, SALES-UI-011, SALES-UI-012
// Click the Sell submit button
When("I click the SALES Sell button", () => {
    cy.get('[data-testid="sell-submit"]').click();
});

// Test Cases: SALES-UI-009, SALES-UI-013
// Verify the page alert banner contains the expected success message
Then("the SALES page alert should contain {string}", (text) => {
    cy.get(ALERT).should("contain.text", text);
});

// Test Cases: SALES-UI-010, SALES-UI-011, SALES-UI-012
// Verify field validation error on the Sell Plant page ("plant" or "quantity")
Then("the SALES Sell Plant page should show the {string} error {string}", (field, message) => {
    const selector = field === "plant"
        ? '[data-testid="sell-plant-error"]'
        : '[data-testid="sell-quantity-error"]';
    cy.get(selector).should("have.text", message);
});

// ---------- Delete a sale ----------

// Test Cases: SALES-UI-013
// Click the Delete button on the sales list row matching the stored plant
When("I click Delete on the SALES list row for the stored plant", () => {
    cy.get("@salesPlantName").then((name) => {
        cy.contains(ROWS, name).find("button.btn-delete").click();
    });
});

// Test Cases: SALES-UI-013
// Verify the delete confirmation modal message shows quantity, plant name, and customer
Then(
    "the SALES delete dialog should ask about {int} items of the stored plant for customer {string}",
    (quantity, customer) => {
        cy.get("@salesPlantName").then((name) => {
            cy.get('[data-testid="confirm-message"]').should(
                "have.text",
                `Are you sure you want to delete the sale of ${quantity} × "${name}" to ${customer}? The quantity will be returned to stock.`
            );
        });
    }
);

// Test Cases: SALES-UI-013
// Cancel the delete confirmation dialog
When("I cancel the SALES delete dialog", () => {
    cy.get('[data-testid="confirm-cancel"]').click();
});

// Test Cases: SALES-UI-013
// Confirm the delete confirmation dialog
When("I confirm the SALES delete dialog", () => {
    cy.get('[data-testid="confirm-ok"]').click();
});

// Test Cases: SALES-UI-013
// Verify via API that the deleted sale no longer appears in the client's purchases
Then("the SALES client purchases should not include the stored plant", () => {
    cy.apiLogin("client").then((data) => {
        cy.get("@salesPlantName").then((name) => {
            cy.request({
                method: "GET",
                url: "/api/client/purchases?size=100",
                headers: { Authorization: `Bearer ${data.token}` }
            }).then((res) => {
                expect(JSON.stringify(res.body)).to.not.contain(name);
            });
        });
    });
});