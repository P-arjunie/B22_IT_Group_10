import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";

function uniqueSuffix() {
  return `${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 90 + 10)}`;
}

function ensureSubCategory(adminToken) {
  return cy
    .request({
      method: "GET",
      url: "/api/admin/categories/sub",
      headers: { Authorization: `Bearer ${adminToken}` },
    })
    .then((res) => {
      const subs = res.body.data || [];
      if (subs.length > 0) {
        return subs[0].id;
      }
      const tag = uniqueSuffix().slice(-4);
      return cy
        .request({
          method: "POST",
          url: "/api/admin/categories",
          headers: { Authorization: `Bearer ${adminToken}` },
          body: { name: `Main${tag}` },
        })
        .then((mainRes) =>
          cy
            .request({
              method: "POST",
              url: "/api/admin/categories",
              headers: { Authorization: `Bearer ${adminToken}` },
              body: { name: `Sub${tag}`, parentId: mainRes.body.data.id },
            })
            .then((subRes) => subRes.body.data.id)
        );
    });
}

// Create a fresh plant with the requested price and stock using Admin API
Given(
  "a CLIENT plant exists with price {float} and stock {int}",
  (price, stock) => {
    cy.apiLogin("admin").then((adminData) => {
      const adminToken = adminData.token;
      cy.wrap(adminToken, { log: false }).as("clientAdminToken", {
        type: "static",
      });

      ensureSubCategory(adminToken).then((categoryId) => {
        const plantName = `CliPlant ${uniqueSuffix()}`;
        cy.request({
          method: "POST",
          url: "/api/admin/plants",
          headers: { Authorization: `Bearer ${adminToken}` },
          body: {
            name: plantName,
            categoryId,
            price,
            quantity: stock,
          },
        }).then((res) => {
          expect(res.status).to.eq(201);
          cy.wrap(res.body.data, { log: false }).as("clientPlant", {
            type: "static",
          });
        });
      });
    });
  }
);

// Obtain an auth token for the specified role ("client" or "admin")
Given("I obtain a CLIENT token as {string}", (role) => {
  cy.apiLogin(role).then((data) => {
    expect(data.token).to.be.a("string").and.not.be.empty;
    cy.wrap(data.token, { log: false }).as("clientToken", { type: "static" });
  });
});

// Send a Client purchase request for the created plant
When(
  "I send a CLIENT purchase request for the created plant with quantity {int}",
  (quantity) => {
    cy.get("@clientToken").then((token) => {
      cy.get("@clientPlant").then((plant) => {
        cy.request({
          method: "POST",
          url: "/api/client/purchases",
          headers: { Authorization: `Bearer ${token}` },
          body: { plantId: plant.id, quantity },
          failOnStatusCode: false,
        }).as("response");
      });
    });
  }
);

// Check the created plant's current stock via Admin API
When("I check the created CLIENT plant stock as admin", () => {
  cy.get("@clientAdminToken").then((adminToken) => {
    cy.get("@clientPlant").then((plant) => {
      cy.request({
        method: "GET",
        url: `/api/admin/plants/${plant.id}`,
        headers: { Authorization: `Bearer ${adminToken}` },
        failOnStatusCode: false,
      }).as("response");
    });
  });
});

Then("the CLIENT plant stock quantity should be {int}", (expectedQty) => {
  cy.get("@response").its("body.data.quantity").should("eq", expectedQty);
});

Then("the CLIENT response success should be true", () => {
  cy.get("@response").its("body.success").should("eq", true);
});

Then("the CLIENT response success should be false", () => {
  cy.get("@response").its("body.success").should("eq", false);
});

// Ensure default client ("user") has at least one purchase in the database
Given("the default CLIENT user has at least one purchase", () => {
  cy.apiLogin("client").then((clientData) => {
    const clientToken = clientData.token;
    cy.request({
      method: "GET",
      url: "/api/client/purchases",
      headers: { Authorization: `Bearer ${clientToken}` },
    }).then((res) => {
      const existing = (res.body.data && res.body.data.content) || [];
      if (existing.length > 0) return;

      cy.apiLogin("admin").then((adminData) => {
        ensureSubCategory(adminData.token).then((categoryId) => {
          cy.request({
            method: "POST",
            url: "/api/admin/plants",
            headers: { Authorization: `Bearer ${adminData.token}` },
            body: {
              name: `SeedBuy ${uniqueSuffix()}`,
              categoryId,
              price: 10.0,
              quantity: 5,
            },
          }).then((plantRes) => {
            cy.request({
              method: "POST",
              url: "/api/client/purchases",
              headers: { Authorization: `Bearer ${clientToken}` },
              body: { plantId: plantRes.body.data.id, quantity: 1 },
            });
          });
        });
      });
    });
  });
});

// Register a fresh client (via web-app header so login works) with 0 purchases and log in
Given("I register and log in a fresh CLIENT user with zero purchases", () => {
  const id = uniqueSuffix();
  const username = `cli_u_${id}`;
  const password = "Pass1234";

  cy.request({
    method: "POST",
    url: "/api/client/public/auth/register",
    headers: { "X-Requested-With": "XMLHttpRequest" },
    body: {
      fullName: "Fresh Client",
      email: `${username}@test.com`,
      username,
      password,
      confirmPassword: password,
    },
  }).then((regRes) => {
    expect(regRes.status).to.eq(201);
    cy.request({
      method: "POST",
      url: "/api/client/public/auth/login",
      body: { username, password },
    }).then((loginRes) => {
      expect(loginRes.status).to.eq(200);
      const data = loginRes.body.data;
      cy.wrap(data.token, { log: false }).as("clientToken", { type: "static" });
      cy.wrap(
        {
          token: data.token,
          expiresAt: data.expiresAt,
          username: data.user.username,
          fullName: data.user.fullName,
        },
        { log: false }
      ).as("clientSession", { type: "static" });
    });
  });
});

When(
  "I send a CLIENT {string} request to {string} with the stored token",
  (method, path) => {
    cy.get("@clientToken").then((token) => {
      cy.request({
        method,
        url: path,
        headers: { Authorization: `Bearer ${token}` },
        failOnStatusCode: false,
      }).as("response");
    });
  }
);

Then("the CLIENT purchases list should be empty", () => {
  cy.get("@response").its("body.data.content").should("have.length", 0);
});

// Register directly via API (without X-Requested-With, matching Swagger UI) for BUG-CLIENT-003
Given("I register a new CLIENT account directly via the API", () => {
  const id = uniqueSuffix();
  const username = `api_u_${id}`;
  const password = "Pass1234";

  cy.wrap({ username, password }, { log: false }).as("newClientCreds", {
    type: "static",
  });

  cy.request({
    method: "POST",
    url: "/api/client/public/auth/register",
    body: {
      fullName: "John Perera",
      email: `${username}@example.com`,
      username,
      password,
      confirmPassword: password,
    },
    failOnStatusCode: false,
  }).as("response");
});

When("I log in via API with the newly registered CLIENT credentials", () => {
  cy.get("@newClientCreds").then(({ username, password }) => {
    cy.request({
      method: "POST",
      url: "/api/client/public/auth/login",
      body: { username, password },
      failOnStatusCode: false,
    }).as("response");
  });
});
