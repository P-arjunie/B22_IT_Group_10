import { When, Then } from "@badeball/cypress-cucumber-preprocessor";

// Buy a specific quantity of the created plant via Client Buy Plant UI (BUG-CLIENT-001 / UI-020)
When(
  "I buy quantity {int} of the created CLIENT plant through the Client UI",
  (quantity) => {
    cy.get("@clientPlant").then((plant) => {
      cy.visitAs("client", `/client/plants/${plant.id}/buy`);
      cy.get("#buy-card").should("be.visible");
      cy.get("#quantity").clear().type(String(quantity));
      cy.get("#confirm-purchase").click();
      cy.location("pathname").should("eq", "/client/purchases");
      cy.contains("Purchase completed successfully.").should("be.visible");
    });
  }
);

// Open Admin Plant List and search for the created plant (BUG-CLIENT-001 / UI-020)
When(
  "I open the CLIENT Admin Plant List page and search for the created plant",
  () => {
    cy.get("@clientPlant").then((plant) => {
      cy.visitAs(
        "admin",
        `/admin/plants?search=${encodeURIComponent(plant.name)}`
      );
      cy.contains("table tbody tr", plant.name).should("be.visible");
    });
  }
);

Then(
  "the created CLIENT plant row should display stock quantity {int}",
  (expectedQty) => {
    cy.get("@clientPlant").then((plant) => {
      cy.contains("table tbody tr", plant.name)
        .find("td")
        .eq(3)
        .invoke("text")
        .then((text) => {
          const displayedNumber = parseInt(text.replace(/,/g, "").trim(), 10);
          expect(displayedNumber).to.eq(expectedQty);
        });
    });
  }
);

// Open My Purchases page using the stored fresh 0-purchase client session (BUG-CLIENT-002 / UI-019)
When("I open the CLIENT My Purchases page with the stored user session", () => {
  cy.get("@clientSession").then((session) => {
    cy.visit("/client/purchases", {
      onBeforeLoad(win) {
        win.localStorage.setItem("qa.client.session", JSON.stringify(session));
      },
    });
  });
});

// Open Plant Catalog as Guest and search for the created 0-stock plant (BUG-CLIENT-004 / UI-021)
When(
  "I open the CLIENT Plant Catalog page and search for the created plant",
  () => {
    cy.get("@clientPlant").then((plant) => {
      cy.visit(`/client/plants?search=${encodeURIComponent(plant.name)}`, {
        onBeforeLoad(win) {
          win.localStorage.removeItem("qa.client.session");
        },
      });
      cy.contains(".plant-card", plant.name).should("be.visible");
    });
  }
);

Then(
  "the created CLIENT plant card should show the {string} badge",
  (expectedBadge) => {
    cy.get("@clientPlant").then((plant) => {
      cy.contains(".plant-card", plant.name)
        .find(".stock-badge")
        .should("have.text", expectedBadge);
    });
  }
);

Then("the created CLIENT plant card Buy button should be disabled", () => {
  cy.get("@clientPlant").then((plant) => {
    cy.contains(".plant-card", plant.name)
      .find(".btn-buy")
      .should("be.disabled");
  });
});
