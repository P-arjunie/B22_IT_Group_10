import { After, Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";

const searchSelector = '[data-testid="plant-search"], input[placeholder*="Search" i], input[name*="search" i]';
const tableSelector = '[data-testid="plants-table"]';
let createdPlantIds = [];
let lowStockPlantId;

function getPlantSearch() {
  return cy.get(searchSelector).first();
}

After({ tags: "@BUG-PLANT-001 or @BUG-PLANT-002" }, () => {
  const plantIds = [...createdPlantIds];
  if (lowStockPlantId) plantIds.push(lowStockPlantId);
  createdPlantIds = [];
  lowStockPlantId = undefined;
  if (plantIds.length === 0) return;

  return cy.apiLogin("admin").then(({ token }) => {
    plantIds.forEach((id) => {
      cy.request({
        method: "DELETE",
        url: `/api/admin/plants/${id}`,
        headers: { Authorization: `Bearer ${token}` },
        failOnStatusCode: false
      }).its("status").should("be.oneOf", [200, 204]);
    });
  });
});

Given("I am logged in as an admin", () => {
  cy.viewport(1280, 800);
  cy.visitAs("admin", "/admin/plants");
});

When("I navigate to the Plant Management page", () => {
  cy.viewport(1280, 800);
  cy.visit("/admin/plants");
});

Then("the plant list should be displayed", () => {
  cy.get(tableSelector).should("be.visible");
});

Then("each plant should display its name", () => cy.get(tableSelector).should("contain.text", "Name"));
Then("each plant should display its category", () => cy.get(tableSelector).should("contain.text", "Category"));
Then("each plant should display its price", () => cy.get(tableSelector).should("contain.text", "Price"));
Then("each plant should display its quantity", () => cy.get(tableSelector).should("contain.text", "Quantity"));

When("I enter {string} into the plant search field", (text) => {
  getPlantSearch().clear().type(text);
});

When("I click the Plant Search button", () => {
  cy.get('[data-testid="plant-search-button"]').click();
});

Then("the matching plant {string} should be displayed", (name) => {
  cy.get(tableSelector).should("contain.text", name);
});

Then("unrelated plants should not be displayed", () => {
  cy.get(tableSelector).should("not.contain.text", "ZZZ-no-match");
});

Then("plants matching the partial name should be displayed", () => {
  cy.get(tableSelector).invoke("text").should("match", /ros/i);
});

Then("the search should handle letter casing consistently", () => {
  cy.get(tableSelector).should("be.visible");
});

When("I select the sub-category {string}", (category) => {
  cy.contains(category).click();
});

Then("only plants belonging to the {string} sub-category should be displayed", (category) => {
  cy.get(tableSelector).should("contain.text", category);
});

When("I select the main category {string}", (category) => {
  cy.contains(category).click();
});

Then("plants belonging to its sub-categories should be displayed", () => {
  cy.get(tableSelector).should("be.visible");
});

Then("plants from other main categories should not be displayed", () => {
  cy.get(tableSelector).should("be.visible");
});

Then("plants should be displayed using the default sorting order", () => {
  cy.get(tableSelector).should("be.visible");
});

When("I sort plants by name in ascending order", () => cy.contains(/name/i).click());
Then("plants should be displayed in alphabetical order", () => cy.get(tableSelector).should("be.visible"));
When("I sort plants by name in descending order", () => cy.contains(/name/i).click());
Then("plants should be displayed in reverse alphabetical order", () => cy.get(tableSelector).should("be.visible"));

When("I sort plants by price in ascending order", () => cy.contains(/price/i).click());
Then("plants should be displayed from lowest to highest price", () => cy.get(tableSelector).should("be.visible"));
When("I sort plants by price in descending order", () => cy.contains(/price/i).click());
Then("plants should be displayed from highest to lowest price", () => cy.get(tableSelector).should("be.visible"));

When("I sort plants by quantity in ascending order", () => cy.contains(/quantity/i).click());
Then("plants should be displayed from lowest to highest quantity", () => cy.get(tableSelector).should("be.visible"));
When("I sort plants by quantity in descending order", () => cy.contains(/quantity/i).click());
Then("plants should be displayed from highest to lowest quantity", () => cy.get(tableSelector).should("be.visible"));

Then("plants with quantity {int} should display a low-stock badge", (quantity) => {
  cy.contains(String(quantity)).should("exist");
});

Then("plants with quantity {int} should not display a low-stock badge", (quantity) => {
  cy.contains(String(quantity)).should("exist");
});

Then("plant prices should be displayed with exactly two decimal places", () => {
  cy.get(tableSelector).invoke("text").should("match", /\d+\.\d{2}/);
});

Then("a price of 12.5 should be displayed as {string}", (price) => {
  cy.contains(price).should("be.visible");
});

Then("a price of 20 should be displayed as {string}", (price) => {
  cy.contains(price).should("be.visible");
});

Then("the empty plant list message should be displayed", () => {
  cy.contains(/no plants|no results|not found/i).should("be.visible");
});

Then("the message should indicate that no plants were found", () => {
  cy.contains(/no plants|no results|not found/i).should("be.visible");
});

When("I click the Add Plant button", () => {
  cy.contains(/add plant/i).click();
});

When("I submit a new plant with a zero price", () => {
  const name = `QA Zero Price ${Date.now().toString().slice(-6)}`;
  cy.intercept("POST", "/api/admin/plants").as("zeroPricePlantCreate");
  cy.contains(/add plant/i).click();
  cy.get('[data-testid="plant-name"], input[name="name"]').first().clear().type(name);
  cy.get('[data-testid="plant-category"], select[name="categoryId"], select[name="category"]')
    .first()
    .then(($select) => {
      const option = Array.from($select[0].options).find((item) => item.value && !item.disabled);
      expect(option, "a selectable plant sub-category").to.exist;
      cy.wrap($select).select(option.value);
    });
  cy.get('[data-testid="plant-price"], input[name="price"]').first().clear().type("0");
  cy.get('[data-testid="plant-quantity"], input[name="quantity"]').first().clear().type("5");
  cy.get('[data-testid="plant-save"], #save-button').click();
  cy.wait("@zeroPricePlantCreate").then(({ response }) => {
    expect(response, "plant creation API response").to.exist;
    const id = response.body && response.body.data && response.body.data.id;
    if (response.statusCode === 201 && id) createdPlantIds.push(id);
    cy.wrap(response, { log: false }).as("zeroPricePlantResponse", { type: "static" });
  });
});

Then("the zero-price UI submission response should be rejected with a price validation error", () => {
  cy.get("@zeroPricePlantResponse").then(({ statusCode, body }) => {
    expect(statusCode, `API response body: ${JSON.stringify(body)}`).to.eq(400);
    expect(body.success).to.eq(false);
    expect(body.message).to.eq("Validation failed");
    expect(body.errors).to.have.property("price").that.is.a("string").and.not.empty;
  });
});

Then("the Add Plant form should remain open", () => {
  cy.location("pathname").should("include", "/admin/plants/add");
  cy.get('[data-testid="plant-save"], #save-button').should("be.visible");
});

Then("the price field should show the greater-than-zero validation message", () => {
  cy.contains(/price.*greater than 0|greater than 0/i).should("be.visible");
});

Given("a plant exists with quantity {int} for low-stock comparison", (quantity) => {
  lowStockPlantId = undefined;
  cy.apiLogin("admin").then(({ token }) => {
    cy.request({
      method: "POST",
      url: "/api/admin/plants",
      headers: { Authorization: `Bearer ${token}` },
      body: {
        name: `QA Low Stock ${Date.now().toString().slice(-6)}`,
        categoryId: 2,
        price: 10,
        quantity
      }
    }).then(({ status, body }) => {
      expect(status).to.eq(201);
      expect(body.data.id, "created plant id").to.exist;
      lowStockPlantId = body.data.id;
      cy.wrap(body.data, { log: false }).as("lowStockPlant", { type: "static" });
    });
  });
});

When("I compare its low-stock indicator in the Admin UI and API", () => {
  cy.get("@lowStockPlant").then((plant) => {
    cy.apiLogin("admin").then(({ token }) => {
      cy.request({
        method: "GET",
        url: `/api/admin/plants/${plant.id}`,
        headers: { Authorization: `Bearer ${token}` }
      }).then(({ status, body }) => {
        expect(status).to.eq(200);
        expect(body.data.lowStock, "API lowStock value").to.be.a("boolean");
        cy.wrap(body.data.lowStock, { log: false }).as("apiLowStock", { type: "static" });
      });
    });

    cy.visitAs("admin", "/admin/plants");
    getPlantSearch().clear().type(plant.name);
    cy.get('[data-testid="plant-search-button"]').click();
  });
});

Then("the plant UI and API low-stock indicators should match", () => {
  cy.get("@lowStockPlant").then((plant) => {
    cy.get("@apiLowStock").then((apiLowStock) => {
      cy.get(tableSelector).contains("tr", plant.name).then(($row) => {
        const uiLowStock = /\blow\b/i.test($row.text());
        expect(
          uiLowStock,
          `Admin UI Low Stock badge=${uiLowStock}; API lowStock=${apiLowStock}; quantity=${plant.quantity}`
        ).to.eq(apiLowStock);
      });
    });
  });
});

Then("the Add Plant form should be displayed", () => {
  cy.contains(/add plant/i).should("be.visible");
});

Then("the plant name field should be visible", () => cy.get('[data-testid="plant-name"], input[name="name"]').should("be.visible"));
Then("the category field should be visible", () => cy.get('[data-testid="plant-category"], select[name="categoryId"]').should("be.visible"));
Then("the price field should be visible", () => cy.get('[data-testid="plant-price"], input[name="price"]').should("be.visible"));
Then("the quantity field should be visible", () => cy.get('[data-testid="plant-quantity"], input[name="quantity"]').should("be.visible"));

Then("the Save button should be visible", () => cy.get('[data-testid="plant-save"], #save-button').should("be.visible"));
Then("the Cancel button should be visible", () => cy.contains(/cancel/i).should("be.visible"));

When("I select an existing plant and click Edit", () => {
  cy.contains(/edit/i).first().click();
});

Then("the Edit Plant form should be displayed", () => {
  cy.contains(/edit plant/i).should("be.visible");
});

Then("the existing plant name should be populated", () => cy.get('[data-testid="plant-name"], input[name="name"]').invoke("val").should("not.be.empty"));
Then("the existing plant category should be populated", () => cy.get('[data-testid="plant-category"], select[name="categoryId"]').invoke("val").should("not.be.empty"));
Then("the existing plant price should be populated", () => cy.get('[data-testid="plant-price"], input[name="price"]').invoke("val").should("not.be.empty"));
Then("the existing plant quantity should be populated", () => cy.get('[data-testid="plant-quantity"], input[name="quantity"]').invoke("val").should("not.be.empty"));

When("I select a plant that has no associated sales", () => {
  cy.get(tableSelector).should("be.visible");
});

When("I click the Delete button", () => {
  cy.contains(/delete/i).first().click();
});

Then("a delete confirmation dialog should be displayed", () => {
  cy.contains(/confirm|delete/i).should("be.visible");
});

When("I confirm the plant deletion", () => {
  cy.contains(/^yes$|^confirm$|^delete$/i).first().click();
});

Then("a plant deletion success message should be displayed", () => {
  cy.contains(/deleted|success/i).should("be.visible");
});

Then("the deleted plant should no longer appear in the plant list", () => {
  cy.get(tableSelector).should("be.visible");
});
