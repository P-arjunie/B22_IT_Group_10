import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";

function uniqueSuffix() {
  return `${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 90 + 10)}`;
}

// --- Common Navigation & Header Steps (UI-001, UI-002) ---

Given("I open the CLIENT catalog page as a guest", () => {
  cy.visit("/client/plants", {
    onBeforeLoad(win) {
      win.localStorage.removeItem("qa.client.session");
    },
  });
});

Given("I open the CLIENT catalog page as {string}", (role) => {
  cy.visitAs(role, "/client/plants");
});

Then("the CLIENT header should show Guest links only", () => {
  cy.get('[data-testid="header-login"]').should("be.visible");
  cy.get('[data-testid="header-register"]').should("be.visible");
  cy.get('[data-testid="header-username"]').should("not.exist");
  cy.get('[data-testid="header-my-purchases"]').should("not.exist");
  cy.get('[data-testid="header-logout"]').should("not.exist");
});

Then(
  "the CLIENT header should show logged-in links for {string}",
  (username) => {
    cy.get('[data-testid="header-username"]')
      .should("be.visible")
      .and("have.text", username);
    cy.get('[data-testid="header-my-purchases"]').should("be.visible");
    cy.get('[data-testid="header-logout"]').should("be.visible");
    cy.get('[data-testid="header-login"]').should("not.exist");
    cy.get('[data-testid="header-register"]').should("not.exist");
  }
);

// --- Registration UI Steps (UI-003 to UI-008) ---

Given("I open the CLIENT registration page as a guest", () => {
  cy.visit("/client/register", {
    onBeforeLoad(win) {
      win.localStorage.removeItem("qa.client.session");
    },
  });
  cy.get("#register-form").should("be.visible");
});

function fillAndSubmitRegistration({
  fullName,
  email,
  username,
  password,
  confirmPassword,
}) {
  if (fullName) cy.get('input[name="fullName"]').clear().type(fullName);
  else cy.get('input[name="fullName"]').clear();
  if (email) cy.get('input[name="email"]').clear().type(email);
  else cy.get('input[name="email"]').clear();
  if (username) cy.get('input[name="username"]').clear().type(username);
  else cy.get('input[name="username"]').clear();
  if (password) cy.get('input[name="password"]').clear().type(password);
  else cy.get('input[name="password"]').clear();
  if (confirmPassword)
    cy.get('input[name="confirmPassword"]').clear().type(confirmPassword);
  else cy.get('input[name="confirmPassword"]').clear();
  cy.get("#register-submit").click();
}

When("I submit the CLIENT registration form with valid unique data", () => {
  const id = uniqueSuffix();
  fillAndSubmitRegistration({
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
    fillAndSubmitRegistration({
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
  fillAndSubmitRegistration({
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
    fillAndSubmitRegistration({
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
    fillAndSubmitRegistration({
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
    cy.get(`#${field}-error`)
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
    cy.get(".plant-card").should("have.length", expectedCount);
    cy.get("#pagination").contains("button", "2").should("be.visible");
  }
);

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

When("I search the CLIENT catalog for {string}", (term) => {
  cy.get("#search").clear().type(term);
  cy.get("#filter-form").submit();
});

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

Then(
  "the created CLIENT plant card should show the {string} badge with class {string}",
  (expectedBadge, badgeClass) => {
    cy.get("@clientPlant").then((plant) => {
      cy.contains(".plant-card", plant.name)
        .find(".stock-badge")
        .should("have.text", expectedBadge)
        .and("have.class", badgeClass);
    });
  }
);

Then("the created CLIENT plant card Buy button should be enabled", () => {
  cy.get("@clientPlant").then((plant) => {
    cy.contains(".plant-card", plant.name)
      .find(".btn-buy")
      .should("not.be.disabled");
  });
});

Then("the created CLIENT plant card Buy button should be disabled", () => {
  cy.get("@clientPlant").then((plant) => {
    cy.contains(".plant-card", plant.name)
      .find(".btn-buy")
      .should("be.disabled");
  });
});

When("I open the CLIENT Plant Details page for the created plant", () => {
  cy.get("@clientPlant").then((plant) => {
    cy.visit(`/client/plants/${plant.id}`, {
      onBeforeLoad(win) {
        win.localStorage.removeItem("qa.client.session");
      },
    });
    cy.get("#plant-details").should("be.visible");
  });
});

Then(
  "the CLIENT Plant Details category should match {string} format",
  () => {
    cy.get("@clientPlant").then((plant) => {
      const expectedPath = `${plant.parentCategoryName} > ${plant.categoryName}`;
      cy.get("#plant-category").should("have.text", expectedPath);
    });
  }
);

// --- Buy Plant, My Purchases & Cross-App UI Steps (UI-015 to UI-020) ---

When(
  "I open the CLIENT Buy Plant page for the created plant as {string}",
  (role) => {
    cy.get("@clientPlant").then((plant) => {
      cy.visitAs(role, `/client/plants/${plant.id}/buy`);
      cy.get("#buy-card").should("be.visible");
    });
  }
);

When("I enter quantity {string} on the CLIENT Buy Plant page", (qty) => {
  cy.get("#quantity").clear().type(qty);
});

When(
  "I enter quantity {string} and confirm the CLIENT purchase",
  (qty) => {
    cy.get("#quantity").clear().type(qty);
    cy.get("#confirm-purchase").click();
  }
);

Then("the CLIENT Buy Plant total price should be {string}", (expectedTotal) => {
  cy.get("#total-price").should("have.text", expectedTotal);
});

Then(
  "the CLIENT Buy Plant quantity error should be {string}",
  (expectedError) => {
    cy.get("#quantity-error")
      .should("be.visible")
      .and("have.text", expectedError);
  }
);

Then("the CLIENT Buy Plant confirm button should be disabled", () => {
  cy.get("#confirm-purchase").should("be.disabled");
});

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

When("I open the CLIENT My Purchases page with the stored user session", () => {
  cy.get("@clientSession").then((session) => {
    cy.visit("/client/purchases", {
      onBeforeLoad(win) {
        win.localStorage.setItem("qa.client.session", JSON.stringify(session));
      },
    });
  });
});
