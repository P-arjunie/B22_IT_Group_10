import { Given, When, Then, After } from "@badeball/cypress-cucumber-preprocessor";
import DashboardUsersApi from "../../pages/dashboard-users/DashboardUsersApi";
import DashboardPage from "../../pages/dashboard-users/DashboardPage";
import AdminUsersPage from "../../pages/dashboard-users/AdminUsersPage";

// Track temporary records created during a scenario so After cleans them up
let createdPlantIds = [];
let createdSaleIds = [];

// --- Small helpers ---

function withAdminToken(callback) {
  return cy.apiLogin("admin").then((data) => callback(data.token, data.user));
}

function findUserByUsername(token, username) {
  return DashboardUsersApi.findUserByUsername(token, username);
}

function getSubCategoryId(token) {
  return DashboardUsersApi.getSubCategoryId(token);
}

After({ tags: "@dashboard-users" }, () => {
  if (createdSaleIds.length === 0 && createdPlantIds.length === 0) return;
  const salesToDelete = [...createdSaleIds];
  const plantsToDelete = [...createdPlantIds];
  createdSaleIds = [];
  createdPlantIds = [];

  withAdminToken((token) => {
    salesToDelete.forEach((id) => {
      DashboardUsersApi.deleteSale(token, id);
    });
    plantsToDelete.forEach((id) => {
      DashboardUsersApi.deletePlant(token, id);
    });
  });
});

// --- Shared precondition / auth steps ---

Given("I obtain a dashboard-users token as {string}", (role) => {
  cy.apiLogin(role).then((data) => {
    expect(data.token).to.be.a("string").and.not.be.empty;
    cy.wrap(data.token, { log: false }).as("duToken", { type: "static" });
    cy.wrap(data.user, { log: false }).as("duUser", { type: "static" });
  });
});

Given("the client user {string} is set to {string}", (username, targetStatus) => {
  withAdminToken((token) => {
    findUserByUsername(token, username).then((user) => {
      if (user.status !== targetStatus) {
        const action = targetStatus === "ACTIVE" ? "activate" : "deactivate";
        DashboardUsersApi.setUserStatus(token, user.id, action).its("status").should("eq", 200);
      }
    });
  });
});

Given("I am logged in as admin and open {string}", (path) => {
  DashboardPage.openAs("admin", path);
});

When("I open {string} as logged in admin", (path) => {
  DashboardPage.openAs("admin", path);
});

// --- API steps ---

When(
  "I send a dashboard-users {string} request to {string} with the stored token",
  (method, path) => {
    cy.get("@duToken").then((token) => {
      DashboardUsersApi.send(method, path, token);
    });
  }
);

Then("the dashboard-users response success should be true", () => {
  cy.get("@response").its("body.success").should("eq", true);
});

Then("the dashboard-users response success should be false", () => {
  cy.get("@response").its("body.success").should("eq", false);
});

Then("the dashboard-users response should contain the full dashboard summary", () => {
  cy.get("@response").its("body.data").then((data) => {
    expect(data.categories).to.have.all.keys("mainCategories", "subCategories");
    expect(data.plants).to.have.all.keys("total", "lowStock");
    expect(data.sales).to.have.all.keys("total", "revenue");
    expect(data.users).to.have.all.keys("total", "active", "inactive");
  });
});

When("I capture the dashboard-users summary counts via API", () => {
  cy.get("@duToken").then((token) => {
    DashboardUsersApi.getSummary(token).then((res) => {
      cy.wrap(res.body.data.users, { log: false }).as("initialApiUserCounts");
    });
  });
});

When("I deactivate the client user {string} via API", (username) => {
  cy.get("@duToken").then((token) => {
    findUserByUsername(token, username).then((user) => {
      DashboardUsersApi.setUserStatusAndAlias(token, user.id, "deactivate");
    });
  });
});

When("I deactivate the client user {string} via API as admin", (username) => {
  withAdminToken((token) => {
    findUserByUsername(token, username).then((user) => {
      DashboardUsersApi.setUserStatus(token, user.id, "deactivate").its("status").should("eq", 200);
    });
  });
});

When("I deactivate the client user {string} using the stored token", (username) => {
  withAdminToken((adminToken) => {
    findUserByUsername(adminToken, username).then((user) => {
      cy.get("@duToken").then((token) => {
        DashboardUsersApi.setUserStatusAndAlias(token, user.id, "deactivate");
      });
    });
  });
});

When("I activate the client user {string} via API", (username) => {
  cy.get("@duToken").then((token) => {
    findUserByUsername(token, username).then((user) => {
      DashboardUsersApi.setUserStatusAndAlias(token, user.id, "activate");
    });
  });
});

When("I deactivate the admin account via API", () => {
  cy.get("@duToken").then((token) => {
    cy.get("@duUser").then((adminUser) => {
      DashboardUsersApi.setUserStatusAndAlias(token, adminUser.id, "deactivate");
    });
  });
});

Then("the admin account can still log in via API", () => {
  cy.apiLogin("admin").its("token").should("be.a", "string").and("not.be.empty");
});

Then("the dashboard-users API user counts should reflect one deactivation", () => {
  cy.get("@initialApiUserCounts").then((before) => {
    cy.get("@response").its("body.data.users").then((after) => {
      expect(after.total).to.eq(before.total);
      expect(after.active).to.eq(before.active - 1);
      expect(after.inactive).to.eq(before.inactive + 1);
    });
  });
});

Then(
  "the dashboard-users user list should contain only clients on page 1 size 10 sorted newest first",
  () => {
    cy.get("@response").its("body.data").then((data) => {
      expect(data.page).to.eq(1);
      expect(data.size).to.eq(10);
      expect(data.content.length).to.be.greaterThan(0);

      data.content.forEach((user) => {
        expect(user.role).to.eq("CLIENT");
        expect(user.username).to.not.eq("admin");
      });

      const times = data.content.map((u) => new Date(u.registeredAt).getTime());
      for (let i = 1; i < times.length; i++) {
        expect(times[i - 1], "registeredAt should be descending").to.be.at.least(times[i]);
      }
    });
  }
);

Then("the dashboard-users user list should have {int} user with username {string}", (count, username) => {
  cy.get("@response").its("body.data").then((data) => {
    expect(data.totalElements).to.eq(count);
    expect(data.content).to.have.length(count);
    expect(data.content[0].username).to.eq(username);
  });
});

Then("every user in the dashboard-users response should have status {string}", (status) => {
  cy.get("@response").its("body.data.content").then((content) => {
    expect(content.length).to.be.greaterThan(0);
    content.forEach((u) => expect(u.status).to.eq(status));
  });
});

Then("the dashboard-users response should include username {string}", (username) => {
  cy.get("@response").its("body.data.content").then((content) => {
    const found = content.some((u) => u.username === username);
    expect(found, `response should include "${username}"`).to.eq(true);
  });
});

Then("the client user {string} should have status {string} via API", (username, expectedStatus) => {
  withAdminToken((token) => {
    findUserByUsername(token, username).then((user) => {
      expect(user.status).to.eq(expectedStatus);
    });
  });
});

Then(
  "requesting {string} with the stored token should return status {int} and success true",
  (path, expectedStatus) => {
    cy.get("@duToken").then((token) => {
      DashboardUsersApi.send("GET", path, token).then((res) => {
        expect(res.status).to.eq(expectedStatus);
        expect(res.body.success).to.eq(true);
      });
    });
  }
);

Then(
  "the client user {string} should be listed under status {string} via API",
  (username, status) => {
    cy.get("@duToken").then((token) => {
      DashboardUsersApi.getUsers(token, status).then((res) => {
        const found = res.body.data.content.some((u) => u.username === username);
        expect(found, `"${username}" should be listed under status "${status}"`).to.eq(true);
      });
    });
  }
);

Then("the dashboard-users empty page response should have page {int} and size {int}", (page, size) => {
  cy.get("@response").its("body.data").then((data) => {
    expect(data.content).to.deep.eq([]);
    expect(data.page).to.eq(page);
    expect(data.size).to.eq(size);
  });
});

// --- Dashboard UI steps ---

When("I log in on the admin login page with valid admin credentials", () => {
  cy.fixture("users").then(({ admin }) => {
    DashboardPage.login(admin.username, admin.password);
  });
});

Then("the dashboard should display all four summary cards", () => {
  DashboardPage.getCategoryCard().should("be.visible").and("contain.text", "Categories");
  DashboardPage.getPlantCard().should("be.visible").and("contain.text", "Plants");
  DashboardPage.getSalesCard().should("be.visible").and("contain.text", "Sales");
  DashboardPage.getUsersCard().should("be.visible").and("contain.text", "Client Users");
});

Given("boundary test plants exist with quantities {int}, {int} and {int}", (q1, q2, q3) => {
  const stamp = Date.now().toString().slice(-4);
  withAdminToken((token) => {
    getSubCategoryId(token).then((categoryId) => {
      [q1, q2, q3].forEach((qty) => {
        DashboardUsersApi.createPlant(token, {
          name: `Bnd ${qty} ${stamp}`,
          categoryId,
          price: 10.0,
          quantity: qty,
        }).then((res) => {
          createdPlantIds.push(res.body.data.id);
        });
      });
    });
  });
});

When("I note the plant total and Low badge count on the plants page", () => {
  DashboardPage.getPlantNames().should("have.length.greaterThan", 0);
  DashboardPage.getListSummary()
    .should("contain.text", "Showing")
    .invoke("text")
    .then((text) => {
      const match = text.match(/of\s+(\d+)/i);
      const total = match ? Number(match[1]) : 0;
      cy.wrap(total).as("expectedPlantTotal");
    });

  DashboardPage.getPlantRows().then(($rows) => {
    const lowCount = [...$rows].filter((r) => r.textContent.includes("Low")).length;
    cy.wrap(lowCount).as("expectedLowStock");
  });
});

Then("the dashboard plant total and low stock counts should match the plants page", () => {
  cy.get("@expectedPlantTotal").then((total) => {
    DashboardPage.getTotalPlants().invoke("text").then((t) => {
      expect(Number(t.replace(/,/g, "").trim())).to.eq(total);
    });
  });
  cy.get("@expectedLowStock").then((low) => {
    DashboardPage.getLowStock().invoke("text").then((t) => {
      expect(Number(t.replace(/,/g, "").trim())).to.eq(low);
    });
  });
});

When("I note the main and sub-category counts on the categories page", () => {
  DashboardPage.getCategoryParentCells()
    .should("have.length.greaterThan", 0)
    .then(($cells) => {
      let main = 0;
      let sub = 0;
      $cells.each((_, cell) => {
        const parentText = cell.textContent.trim();
        if (parentText === "—" || parentText === "-") main++;
        else sub++;
      });
      cy.wrap({ main, sub }).as("expectedCategoryCounts");
    });
});

Then("the dashboard category counts should match the categories page", () => {
  cy.get("@expectedCategoryCounts").then(({ main, sub }) => {
    DashboardPage.getMainCategories().invoke("text").then((t) => {
      expect(Number(t.replace(/,/g, "").trim())).to.eq(main);
    });
    DashboardPage.getSubCategories().invoke("text").then((t) => {
      expect(Number(t.replace(/,/g, "").trim())).to.eq(sub);
    });
  });
});

Given("a sellable test plant exists priced {float} with quantity {int}", (price, quantity) => {
  const name = `SalePlt ${Date.now().toString().slice(-5)}`;
  withAdminToken((token) => {
    getSubCategoryId(token).then((categoryId) => {
      DashboardUsersApi.createPlant(token, { name, categoryId, price, quantity }).then((res) => {
        createdPlantIds.push(res.body.data.id);
        cy.wrap(res.body.data).as("testSalePlant");
      });
    });
  });
});

When("I note the dashboard sales total and revenue", () => {
  DashboardPage.getTotalSales().invoke("text").then((salesText) => {
    DashboardPage.getTotalRevenue().invoke("text").then((revText) => {
      cy.wrap({
        total: Number(salesText.replace(/,/g, "").trim()),
        revenue: Number(revText.replace(/,/g, "").trim()),
      }).as("initialSales");
    });
  });
});

When("I sell quantity {int} of the test plant on {string}", (qty, path) => {
  cy.intercept("POST", "/api/admin/sales").as("createSale");
  DashboardPage.openAs("admin", path);
  cy.get("@testSalePlant").then((plant) => {
    DashboardPage.sellPlant(plant.id, qty);
    cy.wait("@createSale").then((interception) => {
      expect(interception.response.statusCode).to.eq(201);
      createdSaleIds.push(interception.response.body.data.id);
    });
  });
});

Then(
  "the dashboard sales total should increase by {int} and revenue should increase by {float}",
  (totalInc, revInc) => {
    cy.get("@initialSales").then((before) => {
      DashboardPage.getTotalSales().invoke("text").then((t) => {
        expect(Number(t.replace(/,/g, "").trim())).to.eq(before.total + totalInc);
      });
      DashboardPage.getTotalRevenue().invoke("text").then((t) => {
        const trimmed = t.trim();
        expect(trimmed).to.match(/\.\d{2}$/);
        expect(Number(trimmed.replace(/,/g, ""))).to.be.closeTo(before.revenue + revInc, 0.001);
      });
    });
  }
);

When("I note the dashboard client user counts", () => {
  DashboardPage.getTotalUsers().invoke("text").then((total) => {
    DashboardPage.getActiveUsers().invoke("text").then((active) => {
      DashboardPage.getInactiveUsers().invoke("text").then((inactive) => {
        cy.wrap({
          total: Number(total.replace(/,/g, "").trim()),
          active: Number(active.replace(/,/g, "").trim()),
          inactive: Number(inactive.replace(/,/g, "").trim()),
        }).as("initialUiUserCounts");
      });
    });
  });
});

Then("the dashboard client user counts should reflect one deactivation", () => {
  cy.get("@initialUiUserCounts").then((before) => {
    DashboardPage.getTotalUsers().invoke("text").then((t) => {
      expect(Number(t.replace(/,/g, "").trim())).to.eq(before.total);
    });
    DashboardPage.getActiveUsers().invoke("text").then((t) => {
      expect(Number(t.replace(/,/g, "").trim())).to.eq(before.active - 1);
    });
    DashboardPage.getInactiveUsers().invoke("text").then((t) => {
      expect(Number(t.replace(/,/g, "").trim())).to.eq(before.inactive + 1);
    });
  });
});

When("I visit {string} and {string} as a guest", (path1, path2) => {
  const paths = [];
  DashboardPage.visit(path1);
  cy.location("pathname").then((p1) => {
    paths.push(p1);
    DashboardPage.visit(path2);
    cy.location("pathname").then((p2) => {
      paths.push(p2);
      cy.wrap(paths).as("guestRedirectPaths");
    });
  });
});

Then("both guest visits should redirect to {string}", (expectedPath) => {
  cy.get("@guestRedirectPaths").then((paths) => {
    expect(paths).to.deep.eq([expectedPath, expectedPath]);
  });
});

When("I click the {string} navigation item", (navLabel) => {
  DashboardPage.clickNavigationItem(navLabel);
});

When("I click the {string} link on the {string} card", (linkText, cardTitle) => {
  DashboardPage.clickCardLink(cardTitle, linkText);
});

Then("the {string} navigation item should be active", (navLabel) => {
  DashboardPage.getNavigationItem(navLabel)
    .should("be.visible")
    .and(($el) => {
      const isActive =
        $el.hasClass("active") ||
        $el.attr("aria-current") === "page" ||
        ($el.attr("class") || "").includes("active");
      expect(isActive, `"${navLabel}" nav item should be active`).to.eq(true);
    });
});

// --- Users UI steps ---

Then("the users table should display the required columns", () => {
  const expectedHeaders = ["Username", "Full Name", "Email", "Registered Date", "Status", "Action"];
  AdminUsersPage.getTableHeaders().should("have.length", expectedHeaders.length);
  expectedHeaders.forEach((label, index) => {
    AdminUsersPage.getTableHeaders().eq(index).should("contain.text", label);
  });
});

Then("the {string} account should not appear in the users list", (username) => {
  AdminUsersPage.getUsernames().should("have.length.greaterThan", 0).then(($cells) => {
    const names = [...$cells].map((c) => c.textContent.trim());
    expect(names).to.not.include(username);
  });
});

Then("user row {string} should have a green {string} badge", (username, badgeText) => {
  AdminUsersPage.getRow(username)
    .find(".badge")
    .should("have.text", badgeText)
    .and("have.class", "text-bg-success");
});

Then("user row {string} should have a grey {string} badge", (username, badgeText) => {
  AdminUsersPage.getRow(username)
    .find(".badge")
    .should("have.text", badgeText)
    .and("have.class", "text-bg-secondary");
});

When(
  "I run partial username searches for {string}, {string} and {string} and reset filters",
  (term1, term2, term3) => {
    const results = {};
    AdminUsersPage.getUsernames().should("have.length.greaterThan", 1);

    const runSearch = (term, key) => {
      cy.intercept("GET", `/api/admin/users?*search=${encodeURIComponent(term)}*`).as(`search_${key}`);
      AdminUsersPage.search(term);
      cy.wait(`@search_${key}`);
      AdminUsersPage.getUsernames().then(($cells) => {
        results[key] = [...$cells].map((c) => c.textContent.trim());
      });
    };

    runSearch(term1, "term1");
    runSearch(term2, "term2");
    runSearch(term3, "term3");

    cy.intercept("GET", "/api/admin/users?*").as("resetSearch");
    AdminUsersPage.resetFilters();
    cy.wait("@resetSearch");
    AdminUsersPage.getUsernames().then(($cells) => {
      results.reset = [...$cells].map((c) => c.textContent.trim());
      cy.wrap(results).as("partialSearchResults");
    });
  }
);

Then(
  "only {string} should match {string} and {string}, {string} should appear for {string}, and reset should show all users",
  (username, term1, term2, expectedInTerm3, term3) => {
    cy.get("@partialSearchResults").then((results) => {
      expect(results.term1, `search "${term1}"`).to.deep.eq([username]);
      expect(results.term2, `search "${term2}"`).to.deep.eq([username]);
      expect(results.term3, `search "${term3}"`).to.include(expectedInTerm3);
      expect(results.reset.length, "reset restores full client list").to.be.greaterThan(1);
    });
  }
);

When("I search for {string} on the users page", (searchText) => {
  AdminUsersPage.search(searchText);
});

When("I reset the users page filters", () => {
  AdminUsersPage.resetFilters();
});

Then("the users table should list only username {string}", (username) => {
  AdminUsersPage.getTableRows().should("have.length", 1);
  AdminUsersPage.getUsernames().first().should("have.text", username);
});

Then("the users table should include username {string}", (username) => {
  AdminUsersPage.getUsernames().then(($cells) => {
    const names = [...$cells].map((c) => c.textContent.trim());
    expect(names).to.include(username);
  });
});

Then("the users table should show all client users", () => {
  AdminUsersPage.getTableRows().should("have.length.greaterThan", 1);
});

Then("the status filter should default to {string} and show both Active and Inactive users", (label) => {
  AdminUsersPage.getStatusFilter().find("option:selected").should("have.text", label);
  AdminUsersPage.getActiveStatuses().should("have.length.greaterThan", 0);
  AdminUsersPage.getInactiveStatuses().should("have.length.greaterThan", 0);
});

When("I select status filter {string} on the users page", (label) => {
  cy.intercept("GET", "/api/admin/users?*").as("filterUsers");
  AdminUsersPage.selectStatus(label);
  cy.wait("@filterUsers");
});

Then("every visible user row should have status {string}", (statusText) => {
  AdminUsersPage.getStatusBadges().should("have.length.greaterThan", 0).each(($badge) => {
    expect($badge.text().trim()).to.eq(statusText);
  });
});

Then("the users should be sorted by Registered Date descending", () => {
  AdminUsersPage.getRegisteredDates().should("have.length.greaterThan", 1).then(($cells) => {
    const times = [...$cells].map((c) => new Date(c.getAttribute("title")).getTime());
    for (let i = 1; i < times.length; i++) {
      expect(times[i - 1], "Registered Date should be descending").to.be.at.least(times[i]);
    }
  });
});

// --- Deactivate / Activate / Cancel dialog steps ---

Given("I watch for deactivate user API requests", () => {
  cy.intercept("PATCH", "/api/admin/users/*/deactivate").as("deactivateUser");
});

When("I select user row {string}", (username) => {
  AdminUsersPage.getRow(username).as("selectedUserRow");
  cy.wrap(username).as("selectedUserName");
});

When("I click {string} on user row {string}", (buttonText, username) => {
  AdminUsersPage.getRowButton(username, buttonText).click();
});

When("I click {string} on the selected user row", (buttonText) => {
  cy.get("@selectedUserRow").contains("button", buttonText).click();
});

When("I record the deactivate dialog details and click {string}", (buttonText) => {
  AdminUsersPage.recordDialogAndClick(buttonText);
});

Then("the deactivate confirmation dialog should have been displayed properly", () => {
  cy.get("@deactivateDialogText").then((text) => {
    expect(text).to.include("Deactivate user");
    expect(text).to.include("Are you sure you want to deactivate");
    expect(text).to.include("Cancel");
  });
});

Then("the deactivate confirmation dialog should be visible", () => {
  AdminUsersPage.getConfirmationDialog()
    .should("be.visible")
    .and("contain.text", "Deactivate user")
    .and("contain.text", "Are you sure you want to deactivate")
    .and("contain.text", "Cancel");
});

When("I click {string} in the confirmation dialog", (buttonText) => {
  AdminUsersPage.clickConfirmationButton(buttonText);
});

When("I confirm the deactivate dialog", () => {
  cy.intercept("PATCH", "/api/admin/users/*/deactivate").as("confirmDeactivate");
  AdminUsersPage.confirmDeactivate();
  cy.wait("@confirmDeactivate").its("response.statusCode").should("eq", 200);
});

Then("the deactivate confirmation dialog should be closed", () => {
  AdminUsersPage.getConfirmationDialog().should("not.be.visible");
});

Then("no confirmation dialog should be visible", () => {
  AdminUsersPage.getConfirmationDialog().should("not.exist");
});

Then("no deactivate user API request should have been sent", () => {
  cy.wait(500);
  cy.get("@deactivateUser.all").should("have.length", 0);
});

Then(
  "the selected user row should still be {string} with a {string} button",
  (statusText, buttonText) => {
    cy.get("@selectedUserName").then((userName) => {
      AdminUsersPage.getRow(userName)
        .should("contain.text", statusText)
        .contains("button", buttonText)
        .should("be.visible");
    });
  }
);

Then(
  "the selected user row should now be {string} with a {string} button",
  (statusText, buttonText) => {
    cy.get("@selectedUserName").then((userName) => {
      AdminUsersPage.getRow(userName)
        .should("contain.text", statusText)
        .contains("button", buttonText)
        .should("be.visible");
    });
  }
);

Then(
  "the selected user row should now be {string} with an {string} button",
  (statusText, buttonText) => {
    cy.get("@selectedUserName").then((userName) => {
      AdminUsersPage.getRow(userName)
        .should("contain.text", statusText)
        .contains("button", buttonText)
        .should("be.visible");
    });
  }
);

Then("no deactivation success message should be displayed", () => {
  cy.contains(/deactivated successfully/i).should("not.exist");
});

// --- Client login UI step ---

When("I log in on the client login page with valid client credentials", () => {
  cy.fixture("users").then(({ client }) => {
    AdminUsersPage.login(client.username, client.password);
  });
});

Then("I should see the inactive client login error {string}", (message) => {
  AdminUsersPage.getLoginAlert().should("be.visible").and("contain.text", message);
});
