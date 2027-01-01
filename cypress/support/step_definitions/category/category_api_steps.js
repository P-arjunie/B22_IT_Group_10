
import {
  When,
  Then,
  Before,
} from "@badeball/cypress-cucumber-preprocessor";

// Login before every API scenario
Before({ tags: "@API" }, () => {
  cy.apiLogin("admin").then((data) => {
    cy.wrap(data.token).as("apiToken");
  });
});

// Common API request
const apiRequest = (method, path, body) => {
  return cy.get("@apiToken").then((token) => {
    return cy.request({
      method,
      url: path,
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body,
      failOnStatusCode: false,
    }).as("response");
  });
};

// Generate unique category names
const uniqueName = (prefix) => {
  return `${prefix}${Date.now().toString().slice(-6)}`;
};

// Create category
const createCategory = (name, parentId = null) => {
  return apiRequest("POST", "/api/admin/categories", {
    name,
    parentId,
  }).then((response) => {
    if (response.body?.data?.id) {
      cy.wrap(response.body.data.id).as("createdCategoryId");
    }
  });
};

// API-001 to API-010: GET requests
When("I request {string} from the category API", (path) => {
  apiRequest("GET", path);
});

// API-001
Then("the category list should be returned successfully", () => {
  cy.get("@response").then((response) => {
    expect(response.body.success).to.eq(true);
    expect(response.body.data.content).to.be.an("array");
    expect(response.body.data.content.length).to.be.greaterThan(0);
  });
});

// API-002 and API-003
Then("the search results should include category {string}", (name) => {
  cy.get("@response").then((response) => {
    const categories = response.body.data.content;

    expect(
      categories.some((category) => category.name === name)
    ).to.eq(true);
  });
});

// API-004
Then(
  "all returned categories should belong to parent ID {int}",
  (parentId) => {
    cy.get("@response").then((response) => {
      const categories = response.body.data.content;

      expect(categories.length).to.be.greaterThan(0);

      categories.forEach((category) => {
        expect(category.parentId).to.eq(parentId);
      });
    });
  }
);

// API-005
Then("the category page should contain {int} records", (count) => {
  cy.get("@response").then((response) => {
    expect(response.body.data.content).to.have.length(count);
    expect(response.body.data.size).to.eq(count);
    expect(response.body.data.page).to.eq(1);
  });
});

// API-006
Then("categories should be sorted by name ascending", () => {
  cy.get("@response").then((response) => {
    const names = response.body.data.content.map(
      (category) => category.name
    );

    const sortedNames = [...names].sort((a, b) =>
      a.localeCompare(b)
    );

    expect(names).to.deep.eq(sortedNames);
  });
});

// API-007
Then("categories should be sorted by name descending", () => {
  cy.get("@response").then((response) => {
    const names = response.body.data.content.map(
      (category) => category.name
    );

    const sortedNames = [...names].sort((a, b) =>
      b.localeCompare(a)
    );

    expect(names).to.deep.eq(sortedNames);
  });
});

// API-011
When("I create a temporary main category through the API", () => {
  createCategory(uniqueName("Main"));
});

// API-012
When("I create a temporary subcategory through the API", () => {
  createCategory(uniqueName("Sub"), 1);
});

// API-011 and API-012
Then("the category should be created successfully and cleaned up", () => {
  cy.get("@response").then((response) => {
    expect(response.status).to.eq(201);
    expect(response.body.success).to.eq(true);
    expect(response.body.data.id).to.exist;
  });

  cy.get("@createdCategoryId").then((id) => {
    apiRequest("DELETE", `/api/admin/categories/${id}`).then(
      (response) => {
        expect(response.status).to.eq(200);
      }
    );
  });
});

// API-013
When("I submit a category with an empty name through the API", () => {
  apiRequest("POST", "/api/admin/categories", {
    name: "",
    parentId: null,
  });
});

// API-014
When("I create a temporary category and update it through the API", () => {
  const originalName = uniqueName("Old");
  const updatedName = uniqueName("New");

  cy.wrap(updatedName).as("updatedCategoryName");

  createCategory(originalName).then(() => {
    cy.get("@createdCategoryId").then((id) => {
      apiRequest("PUT", `/api/admin/categories/${id}`, {
        name: updatedName,
        parentId: null,
      });
    });
  });
});

Then("the category should be updated successfully and cleaned up", () => {
  cy.get("@response").then((response) => {
    expect(response.status).to.eq(200);
    expect(response.body.success).to.eq(true);

    cy.get("@updatedCategoryName").then((name) => {
      expect(response.body.data.name).to.eq(name);
    });
  });

  cy.get("@createdCategoryId").then((id) => {
    apiRequest("DELETE", `/api/admin/categories/${id}`).then(
      (response) => {
        expect(response.status).to.eq(200);
      }
    );
  });
});

// API-015
When("I create a temporary category and delete it through the API", () => {
  createCategory(uniqueName("Del")).then(() => {
    cy.get("@createdCategoryId").then((id) => {
      apiRequest("DELETE", `/api/admin/categories/${id}`);
    });
  });
});

Then("the category should be deleted successfully", () => {
  cy.get("@response").then((response) => {
    expect(response.status).to.eq(200);
    expect(response.body.success).to.eq(true);
  });
});
