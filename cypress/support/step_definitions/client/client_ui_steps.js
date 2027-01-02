import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import ClientCatalogPage from "../../pages/client/ClientCatalogPage";
import ClientRegisterPage from "../../pages/client/ClientRegisterPage";
import ClientBuyPage from "../../pages/client/ClientBuyPage";
import ClientPurchasesPage from "../../pages/client/ClientPurchasesPage";
import AdminPlantListPage from "../../pages/client/AdminPlantListPage";

function uniqueSuffix() {
  return `${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 90 + 10)}`;
}

// --- Common Navigation & Header Steps (UI-001, UI-002) ---

Given("I open the CLIENT catalog page as a guest", () => {
  ClientCatalogPage.openAsGuest();
});

Given("I open the CLIENT catalog page as {string}", (role) => {
  ClientCatalogPage.openAs(role);
});

Then("the CLIENT header should show Guest links only", () => {
  ClientCatalogPage.getHeaderLogin().should("be.visible");
  ClientCatalogPage.getHeaderRegister().should("be.visible");
  ClientCatalogPage.getHeaderUsername().should("not.exist");
  ClientCatalogPage.getHeaderMyPurchases().should("not.exist");
  ClientCatalogPage.getHeaderLogout().should("not.exist");
});

Then(
  "the CLIENT header should show logged-in links for {string}",
  (username) => {
    ClientCatalogPage.getHeaderUsername()
      .should("be.visible")
      .and("have.text", username);
    ClientCatalogPage.getHeaderMyPurchases().should("be.visible");
    ClientCatalogPage.getHeaderLogout().should("be.visible");
    ClientCatalogPage.getHeaderLogin().should("not.exist");
    ClientCatalogPage.getHeaderRegister().should("not.exist");
  }
);

// --- Registration UI Steps (UI-003 to UI-008) ---

Given("I open the CLIENT registration page as a guest", () => {
  ClientRegisterPage.openAsGuest();
  ClientRegisterPage.getForm().should("be.visible");
});

When("I submit the CLIENT registration form with valid unique data", () => {
  const id = uniqueSuffix();
  ClientRegisterPage.fillAndSubmit({
    fullName: "Nimal Perera",
    email: `ui_${id}@test.com`,
    username: `ui_${id}`,
    password: "Pass1234",
    confirmPassword: "Pass1234",
  });
});

When(
  "I submit the CLIENT registration form with fullName {string}",
  (fullName) => {
    const id = uniqueSuffix();
    ClientRegisterPage.fillAndSubmit({
      fullName,
      email: `uifn_${id}@test.com`,
      username: `uifn_${id}`,
      password: "Pass1234",
      confirmPassword: "Pass1234",
    });
  }
);

When("I submit the CLIENT registration form with email {string}", (email) => {
  const id = uniqueSuffix();
  ClientRegisterPage.fillAndSubmit({
    fullName: "John Smith",
    email,
    username: `uiem_${id}`,
    password: "Pass1234",
    confirmPassword: "Pass1234",
  });
});

When(
  "I submit the CLIENT registration form with username {string}",
  (username) => {
    const id = uniqueSuffix();
    ClientRegisterPage.fillAndSubmit({
      fullName: "Case Test",
      email: `uiun_${id}@test.com`,
      username,
      password: "Pass1234",
      confirmPassword: "Pass1234",
    });
  }
);

When(
  "I submit the CLIENT registration form with mismatched confirmPassword {string}",
  (confirmPassword) => {
    const id = uniqueSuffix();
    ClientRegisterPage.fillAndSubmit({
      fullName: "Mismatch User",
      email: `uipw_${id}@test.com`,
      username: `uipw_${id}`,
      password: "Pass1234",
      confirmPassword,
    });
  }
);

Then(
  "the CLIENT registration field {string} should show error {string}",
  (field, expectedMessage) => {
    ClientRegisterPage.getFieldError(field)
      .should("be.visible")
      .and("have.text", expectedMessage);
  }
);

// --- Plant Catalog & Details UI Steps (UI-009 to UI-014, UI-021) ---

Given("at least {int} CLIENT catalog plants exist", (minCount) => {
  cy.request("GET", "/api/client/public/plants?size=1").then((res) => {
    const total = res.body.data.totalElements || 0;
    if (total >= minCount) return;

    const needed = minCount - total;
    cy.apiLogin("admin").then((adminData) => {
      const adminToken = adminData.token;
      cy.request({
        method: "GET",
        url: "/api/admin/categories/sub",
        headers: { Authorization: `Bearer ${adminToken}` },
      }).then((subRes) => {
        const subId = subRes.body.data[0].id;
        for (let i = 0; i < needed; i++) {
          cy.request({
            method: "POST",
            url: "/api/admin/plants",
            headers: { Authorization: `Bearer ${adminToken}` },
            body: {
              name: `PagePlant ${uniqueSuffix()}${i}`,
              categoryId: subId,
              price: 5.0,
              quantity: 10,
            },
          });
        }
      });
    });
  });
});

Then(
  "the CLIENT catalog page should show {int} plant cards and pagination to page 2",
  (expectedCount) => {
    ClientCatalogPage.getPlantCards().should("have.length", expectedCount);
    ClientCatalogPage.getPaginationButton(2).should("be.visible");
  }
);

When(
  "I open the CLIENT Plant Catalog page and search for the created plant",
  () => {
    cy.get("@clientPlant").then((plant) => {
      ClientCatalogPage.openWithSearchAsGuest(plant.name);
      ClientCatalogPage.getPlantCard(plant.name).should("be.visible");
    });
  }
);

When("I search the CLIENT catalog for {string}", (term) => {
  ClientCatalogPage.search(term);
});

Then(
  "the created CLIENT plant card should show the {string} badge",
  (expectedBadge) => {
    cy.get("@clientPlant").then((plant) => {
      ClientCatalogPage.getStockBadge(plant.name).should(
        "have.text",
        expectedBadge
      );
    });
  }
);

Then(
  "the created CLIENT plant card should show the {string} badge with class {string}",
  (expectedBadge, badgeClass) => {
    cy.get("@clientPlant").then((plant) => {
      ClientCatalogPage.getStockBadge(plant.name)
        .should("have.text", expectedBadge)
        .and("have.class", badgeClass);
    });
  }
);

Then("the created CLIENT plant card Buy button should be enabled", () => {
  cy.get("@clientPlant").then((plant) => {
    ClientCatalogPage.getBuyButton(plant.name).should("not.be.disabled");
  });
});

Then("the created CLIENT plant card Buy button should be disabled", () => {
  cy.get("@clientPlant").then((plant) => {
    ClientCatalogPage.getBuyButton(plant.name).should("be.disabled");
  });
});

When("I open the CLIENT Plant Details page for the created plant", () => {
  cy.get("@clientPlant").then((plant) => {
    ClientCatalogPage.openPlantDetailsAsGuest(plant.id);
    ClientCatalogPage.getPlantDetails().should("be.visible");
  });
});

Then(
  "the CLIENT Plant Details category should match {string} format",
  () => {
    cy.get("@clientPlant").then((plant) => {
      const expectedPath = `${plant.parentCategoryName} > ${plant.categoryName}`;
      ClientCatalogPage.getPlantCategory().should("have.text", expectedPath);
    });
  }
);

// --- Buy Plant, My Purchases & Cross-App UI Steps (UI-015 to UI-020) ---

When(
  "I open the CLIENT Buy Plant page for the created plant as {string}",
  (role) => {
    cy.get("@clientPlant").then((plant) => {
      ClientBuyPage.openAs(role, plant.id);
      ClientBuyPage.getBuyCard().should("be.visible");
    });
  }
);

When("I enter quantity {string} on the CLIENT Buy Plant page", (qty) => {
  ClientBuyPage.enterQuantity(qty);
});

When(
  "I enter quantity {string} and confirm the CLIENT purchase",
  (qty) => {
    ClientBuyPage.buyQuantity(qty);
  }
);

Then("the CLIENT Buy Plant total price should be {string}", (expectedTotal) => {
  ClientBuyPage.getTotalPrice().should("have.text", expectedTotal);
});

Then(
  "the CLIENT Buy Plant quantity error should be {string}",
  (expectedError) => {
    ClientBuyPage.getQuantityError()
      .should("be.visible")
      .and("have.text", expectedError);
  }
);

Then("the CLIENT Buy Plant confirm button should be disabled", () => {
  ClientBuyPage.getConfirmButton().should("be.disabled");
});

When(
  "I buy quantity {int} of the created CLIENT plant through the Client UI",
  (quantity) => {
    cy.get("@clientPlant").then((plant) => {
      ClientBuyPage.openAs("client", plant.id);
      ClientBuyPage.getBuyCard().should("be.visible");
      ClientBuyPage.buyQuantity(quantity);
      cy.location("pathname").should("eq", "/client/purchases");
      cy.contains("Purchase completed successfully.").should("be.visible");
    });
  }
);

When(
  "I open the CLIENT Admin Plant List page and search for the created plant",
  () => {
    cy.get("@clientPlant").then((plant) => {
      AdminPlantListPage.openWithSearchAsAdmin(plant.name);
      AdminPlantListPage.getPlantRow(plant.name).should("be.visible");
    });
  }
);

Then(
  "the created CLIENT plant row should display stock quantity {int}",
  (expectedQty) => {
    cy.get("@clientPlant").then((plant) => {
      AdminPlantListPage.getDisplayedQuantity(plant.name).then(
        (displayedNumber) => {
          expect(displayedNumber).to.eq(expectedQty);
        }
      );
    });
  }
);

// Injects the freshly registered 0-purchase user's session before page load
When("I open the CLIENT My Purchases page with the stored user session", () => {
  cy.get("@clientSession").then((session) => {
    ClientPurchasesPage.openWithSession(session);
  });
});
