import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";

// Generates a short unique suffix so test data never collides across re-runs
function uniqueSuffix() {
  return `${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 90 + 10)}`;
}

// Reuses an existing sub-category, or creates a Main + Sub pair on a fresh DB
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

function createPlantAsAdmin(adminToken, name, categoryId, price, quantity) {
  return cy
    .request({
      method: "POST",
      url: "/api/admin/plants",
      headers: { Authorization: `Bearer ${adminToken}` },
      body: { name, categoryId, price, quantity },
    })
    .then((res) => {
      expect(res.status).to.eq(201);
      return res.body.data;
    });
}

// --- Registration API Steps (API-001 to API-005, API-020) ---

When("I send a CLIENT registration request with valid unique user data", () => {
  const id = uniqueSuffix();
  const username = `c_reg_${id}`;
  cy.wrap(username, { log: false }).as("expectedRegUsername", {
    type: "static", // keeps the stored value fixed across steps
  });
  cy.request({
    method: "POST",
    url: "/api/client/public/auth/register",
    body: {
      fullName: "Nimal Perera",
      email: `${username}@test.com`,
      username,
      password: "Pass1234",
      confirmPassword: "Pass1234",
    },
    failOnStatusCode: false, // allow asserting 4xx/5xx responses in Then steps
  }).as("response");
});

Then(
  "the CLIENT registered account should have role {string} and status {string}",
  (role, status) => {
    cy.get("@expectedRegUsername").then((username) => {
      cy.get("@response").its("body.data.username").should("eq", username);
      cy.get("@response").its("body.data.role").should("eq", role);
      cy.get("@response").its("body.data.status").should("eq", status);
    });
  }
);

When("I send a CLIENT registration request with fullName {string}", (fullName) => {
  const id = uniqueSuffix();
  cy.request({
    method: "POST",
    url: "/api/client/public/auth/register",
    body: {
      fullName,
      email: `fn_${id}@test.com`,
      username: `fn_${id}`,
      password: "Pass1234",
      confirmPassword: "Pass1234",
    },
    failOnStatusCode: false,
  }).as("response");
});

When("I send a CLIENT registration request with email {string}", (email) => {
  const id = uniqueSuffix();
  cy.request({
    method: "POST",
    url: "/api/client/public/auth/register",
    body: {
      fullName: "John Smith",
      email,
      username: `em_${id}`,
      password: "Pass1234",
      confirmPassword: "Pass1234",
    },
    failOnStatusCode: false,
  }).as("response");
});

Given("a CLIENT account already exists with a unique email", () => {
  const id = uniqueSuffix();
  const email = `dup_${id}@test.com`;
  cy.wrap(email, { log: false }).as("existingEmail", { type: "static" });
  cy.request({
    method: "POST",
    url: "/api/client/public/auth/register",
    body: {
      fullName: "Original User",
      email,
      username: `orig_${id}`,
      password: "Pass1234",
      confirmPassword: "Pass1234",
    },
  })
    .its("status")
    .should("eq", 201);
});

When(
  "I send a CLIENT registration request using that same email in uppercase",
  () => {
    const id = uniqueSuffix();
    cy.get("@existingEmail").then((email) => {
      cy.request({
        method: "POST",
        url: "/api/client/public/auth/register",
        body: {
          fullName: "Dup Mail",
          email: email.toUpperCase(),
          username: `dup2_${id}`,
          password: "Pass1234",
          confirmPassword: "Pass1234",
        },
        failOnStatusCode: false,
      }).as("response");
    });
  }
);

When("I send a CLIENT registration request with username {string}", (username) => {
  const id = uniqueSuffix();
  cy.request({
    method: "POST",
    url: "/api/client/public/auth/register",
    body: {
      fullName: "Short Name",
      email: `un_${id}@test.com`,
      username,
      password: "Pass1234",
      confirmPassword: "Pass1234",
    },
    failOnStatusCode: false,
  }).as("response");
});

When("I send a CLIENT registration request with password {string}", (password) => {
  const id = uniqueSuffix();
  cy.request({
    method: "POST",
    url: "/api/client/public/auth/register",
    body: {
      fullName: "John Smith",
      email: `pw_${id}@test.com`,
      username: `pw_${id}`,
      password,
      confirmPassword: password,
    },
    failOnStatusCode: false,
  }).as("response");
});

// --- Plant Setup & Catalog / Details API Steps (API-006 to API-011) ---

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
        createPlantAsAdmin(adminToken, plantName, categoryId, price, stock).then(
          (plant) => {
            cy.wrap(plant, { log: false }).as("clientPlant", { type: "static" });
          }
        );
      });
    });
  }
);

Given(
  "a second CLIENT plant exists with price {float} and stock {int}",
  (price, stock) => {
    cy.get("@clientAdminToken").then((adminToken) => {
      ensureSubCategory(adminToken).then((categoryId) => {
        const plantName = `CliPlant2 ${uniqueSuffix()}`;
        createPlantAsAdmin(adminToken, plantName, categoryId, price, stock).then(
          (plant) => {
            cy.wrap(plant, { log: false }).as("clientPlant2", {
              type: "static",
            });
          }
        );
      });
    });
  }
);

Given(
  "CLIENT catalog plants with prefix {string} and {string} exist",
  (prefix1, prefix2) => {
    cy.apiLogin("admin").then((adminData) => {
      const adminToken = adminData.token;
      ensureSubCategory(adminToken).then((categoryId) => {
        const tag = uniqueSuffix();
        createPlantAsAdmin(
          adminToken,
          `${prefix1} ${tag}`,
          categoryId,
          12.5,
          10
        ).then((p1) => {
          cy.wrap(p1, { log: false }).as("aloePlant", { type: "static" });
          createPlantAsAdmin(
            adminToken,
            `${prefix2} ${tag}`,
            categoryId,
            8.0,
            4
          ).then((p2) => {
            cy.wrap(p2, { log: false }).as("fernPlant", { type: "static" });
          });
        });
      });
    });
  }
);

Then(
  "the CLIENT catalog response should include the created Aloe plant and exclude the Fern plant",
  () => {
    cy.get("@aloePlant").then((aloe) => {
      cy.get("@fernPlant").then((fern) => {
        cy.get("@response")
          .its("body.data.content")
          .then((content) => {
            const names = content.map((p) => p.name);
            expect(names).to.include(aloe.name);
            expect(names).to.not.include(fern.name);
          });
      });
    });
  }
);

Given(
  "a CLIENT main category with two sub-categories and one plant in each exists",
  () => {
    cy.apiLogin("admin").then((adminData) => {
      const adminToken = adminData.token;
      const tag = uniqueSuffix().slice(-4);
      cy.request({
        method: "POST",
        url: "/api/admin/categories",
        headers: { Authorization: `Bearer ${adminToken}` },
        body: { name: `In${tag}` },
      }).then((mainRes) => {
        const mainId = mainRes.body.data.id;
        cy.wrap(mainId, { log: false }).as("clientMainCatId", {
          type: "static",
        });
        cy.request({
          method: "POST",
          url: "/api/admin/categories",
          headers: { Authorization: `Bearer ${adminToken}` },
          body: { name: `Suc${tag}`, parentId: mainId },
        }).then((sub1Res) => {
          cy.request({
            method: "POST",
            url: "/api/admin/categories",
            headers: { Authorization: `Bearer ${adminToken}` },
            body: { name: `Fol${tag}`, parentId: mainId },
          }).then((sub2Res) => {
            createPlantAsAdmin(
              adminToken,
              `CatAloe ${tag}`,
              sub1Res.body.data.id,
              12.5,
              10
            ).then((p1) => {
              cy.wrap(p1, { log: false }).as("catPlant1", { type: "static" });
              createPlantAsAdmin(
                adminToken,
                `CatFern ${tag}`,
                sub2Res.body.data.id,
                8.0,
                4
              ).then((p2) => {
                cy.wrap(p2, { log: false }).as("catPlant2", { type: "static" });
              });
            });
          });
        });
      });
    });
  }
);

When(
  "I send a CLIENT public plants request filtered by that main category",
  () => {
    cy.get("@clientMainCatId").then((mainId) => {
      cy.request({
        method: "GET",
        url: `/api/client/public/plants?categoryId=${mainId}`,
        failOnStatusCode: false,
      }).as("response");
    });
  }
);

Then(
  "the CLIENT catalog response should include both main-category plants",
  () => {
    cy.get("@catPlant1").then((p1) => {
      cy.get("@catPlant2").then((p2) => {
        cy.get("@response")
          .its("body.data.content")
          .then((content) => {
            const names = content.map((p) => p.name);
            expect(names).to.include(p1.name);
            expect(names).to.include(p2.name);
          });
      });
    });
  }
);

Then(
  "the CLIENT catalog response prices should be sorted in descending order",
  () => {
    cy.get("@response")
      .its("body.data.content")
      .then((content) => {
        expect(content.length).to.be.at.least(2);
        for (let i = 1; i < content.length; i++) {
          expect(Number(content[i - 1].price)).to.be.at.least(
            Number(content[i].price)
          );
        }
      });
  }
);

When("I send a CLIENT public plant details request for the created plant", () => {
  cy.get("@clientPlant").then((plant) => {
    cy.request({
      method: "GET",
      url: `/api/client/public/plants/${plant.id}`,
      failOnStatusCode: false,
    }).as("response");
  });
});

Then(
  "the CLIENT plant details availableQuantity should be {int}",
  (expectedQty) => {
    cy.get("@response")
      .its("body.data.availableQuantity")
      .should("eq", expectedQty);
  }
);

Then("the CLIENT plant details availableQuantity should be hidden", () => {
  cy.get("@response")
    .its("body.data.availableQuantity")
    .should("be.null");
});

// --- Purchase & My Purchases API Steps (API-012 to API-019, BUG-CLIENT-003) ---

Given("I obtain a CLIENT token as {string}", (role) => {
  cy.apiLogin(role).then((data) => {
    expect(data.token).to.be.a("string").and.not.be.empty;
    cy.wrap(data.token, { log: false }).as("clientToken", { type: "static" });
  });
});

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

When(
  "I send a CLIENT purchase request for the created plant with decimal quantity {float}",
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

Then("the CLIENT purchase totalPrice should be {float}", (expectedTotal) => {
  cy.get("@response").its("body.data.totalPrice").should("eq", expectedTotal);
});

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

When(
  "the Admin updates the created CLIENT plant price to {float}",
  (newPrice) => {
    cy.get("@clientAdminToken").then((adminToken) => {
      cy.get("@clientPlant").then((plant) => {
        cy.request({
          method: "PUT",
          url: `/api/admin/plants/${plant.id}`,
          headers: { Authorization: `Bearer ${adminToken}` },
          body: {
            name: plant.name,
            categoryId: plant.categoryId,
            price: newPrice,
            quantity: plant.quantity,
          },
        })
          .its("status")
          .should("eq", 200);
      });
    });
  }
);

Then(
  "the CLIENT purchase record for the created plant should keep unitPrice {float} and totalPrice {float}",
  (expectedUnit, expectedTotal) => {
    cy.get("@clientPlant").then((plant) => {
      cy.get("@response")
        .its("body.data.content")
        .then((content) => {
          const match = content.find((p) => p.plantId === plant.id);
          expect(match, `purchase for ${plant.name}`).to.exist;
          expect(Number(match.unitPrice)).to.eq(expectedUnit);
          expect(Number(match.totalPrice)).to.eq(expectedTotal);
        });
    });
  }
);

When(
  "I send two simultaneous CLIENT purchase requests for the created plant with quantity {int}",
  (quantity) => {
    cy.get("@clientToken").then((token) => {
      cy.get("@clientPlant").then((plant) => {
        const baseUrl = Cypress.config("baseUrl");
        const opts = {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ plantId: plant.id, quantity }),
        };
        // Promise.all fires both requests concurrently (unlike sequential cy.request)
        cy.wrap(null).then(() =>
          Promise.all([
            fetch(`${baseUrl}/api/client/purchases`, opts).then((r) => r.status),
            fetch(`${baseUrl}/api/client/purchases`, opts).then((r) => r.status),
          ]).then((statuses) => {
            cy.wrap(statuses, { log: false }).as("concurrentStatuses", {
              type: "static",
            });
          })
        );
      });
    });
  }
);

Then(
  "exactly one concurrent CLIENT purchase should succeed and stock should be {int}",
  (expectedStock) => {
    cy.get("@concurrentStatuses").then((statuses) => {
      const successCount = statuses.filter((s) => s === 201).length;
      expect(successCount, "number of 201 responses").to.eq(1);
    });
    cy.get("@clientAdminToken").then((adminToken) => {
      cy.get("@clientPlant").then((plant) => {
        cy.request({
          method: "GET",
          url: `/api/admin/plants/${plant.id}`,
          headers: { Authorization: `Bearer ${adminToken}` },
        })
          .its("body.data.quantity")
          .should("eq", expectedStock);
      });
    });
  }
);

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
          createPlantAsAdmin(
            adminData.token,
            `SeedBuy ${uniqueSuffix()}`,
            categoryId,
            10.0,
            5
          ).then((plant) => {
            cy.request({
              method: "POST",
              url: "/api/client/purchases",
              headers: { Authorization: `Bearer ${clientToken}` },
              body: { plantId: plant.id, quantity: 1 },
            });
          });
        });
      });
    });
  });
});

Given("I register and log in a fresh CLIENT user with zero purchases", () => {
  const id = uniqueSuffix();
  const username = `cli_u_${id}`;
  const password = "Pass1234";

  cy.request({
    method: "POST",
    url: "/api/client/public/auth/register",
    // X-Requested-With mimics the web UI so this setup user can log in normally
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

Given("I register a new CLIENT account directly via the API", () => {
  const id = uniqueSuffix();
  const username = `api_u_${id}`;
  const password = "Pass1234";

  cy.wrap({ username, password }, { log: false }).as("newClientCreds", {
    type: "static",
  });

  // Sent without X-Requested-With (same as Swagger) to reproduce BUG-CLIENT-003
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
