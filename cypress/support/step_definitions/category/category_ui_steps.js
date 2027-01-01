
import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";

// Helper: Search for a category
function searchCategory(name) {
  cy.get("#search").clear().type(name);
  cy.contains("button", "Search").click();
}

// Helper: Check whether a category exists under a specific parent
function categoryExists(name, parentName) {
  return cy.get("#categories-body tr").then(($rows) => {
    return [...$rows].some((row) => {
      const cells = [...row.querySelectorAll("td")].map((cell) =>
        cell.innerText.trim()
      );

      const expectedParent = parentName || "—";

      return cells[1] === name && cells[2] === expectedParent;
    });
  });
}

// Helper: Verify a category and its parent in the table
function verifyCategory(name, parentName) {
  searchCategory(name);

  cy.get("#categories-body tr").then(($rows) => {
    const expectedParent = parentName || "—";

    const found = [...$rows].some((row) => {
      const cells = [...row.querySelectorAll("td")].map((cell) =>
        cell.innerText.trim()
      );

      return cells[1] === name && cells[2] === expectedParent;
    });

    expect(found).to.eq(true);
  });
}

// Helper: Create a category only if it does not already exist
function ensureCategory(name, parentName) {
  cy.visit("/admin/categories");

  searchCategory(name);

  categoryExists(name, parentName).then((exists) => {
    if (!exists) {
      cy.visit("/admin/categories/add");

      cy.get("#name").clear().type(name);
      cy.get("#parentId").select(parentName || "");
      cy.get("#save-button").click();

      cy.location("pathname").should("eq", "/admin/categories");
      cy.contains("Category created successfully").should("be.visible");
    }
  });

  cy.visit("/admin/categories");
  verifyCategory(name, parentName);
}

// Open Category List page as admin
Given("I open the Category List page as admin", () => {
  cy.visitAs("admin", "/admin/categories");
});

// Open Add Category page as admin
Given("I open the Add Category page as admin", () => {
  cy.visitAs("admin", "/admin/categories/add");
});

// UI-001: Verify category list page
Then("the category list page should display the required elements", () => {
  cy.title().should("eq", "Categories | QA Training App Admin");

  cy.get("table thead th").should("have.length.at.least", 4);
  cy.get("table thead").should("contain", "ID");
  cy.get("table thead").should("contain", "Name");
  cy.get("table thead").should("contain", "Parent");
  cy.get("table thead").should("contain", "Actions");

  cy.get("#search").should("be.visible");
  cy.contains("button", "Search").should("be.visible");
  cy.get("select").first().should("be.visible");
  cy.get("#reset-filters").should("be.visible");
  cy.contains("Add Category").should("be.visible");

  cy.get("#categories-body").should("be.visible");
  cy.get("body").should("contain.text", "Showing");
});

// UI-002: Partial search
When("I search for category {string}", (name) => {
  searchCategory(name);
});

Then("only the matching Indoor category should be displayed", () => {
  cy.get("#categories-body tr").should("have.length", 1);
  cy.get("#categories-body").should("contain", "Indoor");
});

// UI-003: Case-insensitive search
Then("the Indoor category should be displayed", () => {
  cy.get("#categories-body").should("contain", "Indoor");
});


// UI-004: Filter by parent
When("I filter categories by parent {string}", (parentName) => {
  cy.get("select").first().select(parentName);
});

Then(
  "only categories belonging to parent {string} should be displayed",
  (parentName) => {
    cy.get("#categories-body tr").should(($rows) => {
      expect($rows.length).to.be.greaterThan(0);

      [...$rows].forEach((row) => {
        const cells = row.querySelectorAll("td");

        expect(cells[1].innerText.trim()).to.eq("Garden");
        expect(cells[2].innerText.trim()).to.eq(parentName);
      });
    });
  }
);

// UI-005: ID ascending order
Then("categories should be sorted by ID in ascending order", () => {
  cy.get("#categories-body tr").then(($rows) => {
    const ids = [...$rows].map((row) =>
      Number(row.querySelector("td").innerText.trim())
    );

    const sortedIds = [...ids].sort((a, b) => a - b);

    expect(ids).to.deep.equal(sortedIds);
  });
});

// UI-006: Name ascending order
When("I sort categories by name in ascending order", () => {
  cy.get("th .sort-label")
    .contains("Name")
    .click();
});

Then("categories should be sorted by name in ascending order", () => {
  cy.get("#categories-body tr").should(($rows) => {
    const names = [...$rows].map((row) =>
      row.querySelectorAll("td")[1].innerText.trim().toLowerCase()
    );

    const sortedNames = [...names].sort((a, b) =>
      a.localeCompare(b)
    );

    expect(names).to.deep.equal(sortedNames);
  });
});

// UI-007: Name descending order
When("I sort categories by name in descending order", () => {
  cy.get("th .sort-label")
    .contains("Name")
    .click();

  cy.get("th .sort-label")
    .contains("Name")
    .click();
});

Then("categories should be sorted by name in descending order", () => {
  cy.get("#categories-body tr").should(($rows) => {
    const names = [...$rows].map((row) =>
      row.querySelectorAll("td")[1].innerText.trim().toLowerCase()
    );

    const sortedNames = [...names].sort((a, b) =>
      b.localeCompare(a)
    );

    expect(names).to.deep.equal(sortedNames);
  });
});


// UI-008: Add Category navigation
When("I click the Add Category button", () => {
  cy.contains("Add Category").click();
});

Then("the Add Category form should be displayed", () => {
  cy.location("pathname").should("eq", "/admin/categories/add");

  cy.contains("Add Category").should("be.visible");
  cy.get("#name").should("be.visible");
  cy.get("#parentId").should("be.visible");
  cy.get("#parentId option").first().should("contain", "None");
  cy.get("#save-button").should("be.visible");
  cy.contains("Cancel").should("be.visible");
});

// UI-009: Empty category name
When("I save the category without entering a name", () => {
  cy.get("#name").clear();
  cy.get("#parentId").select("");
  cy.get("#save-button").click();
});

Then("the category name required validation should be displayed", () => {
  cy.contains("Category name is required").should("be.visible");
});

// UI-010 and UI-011: Category name length validation
When("I enter category name {string} and save", (name) => {
  cy.get("#name").clear().type(name);
  cy.get("#parentId").select("");
  cy.get("#save-button").click();
});

Then("the category name length validation should be displayed", () => {
  cy.contains(
    "Category name must be between 3 and 10 characters"
  ).should("be.visible");
});

// UI-012: Main category
When("I ensure the main category {string} exists", (name) => {
  ensureCategory(name, "");
});

Then("the main category {string} should be displayed", (name) => {
  verifyCategory(name, "");
});

// UI-013: Subcategory
When(
  "I ensure subcategory {string} exists under {string}",
  (name, parentName) => {
    ensureCategory(name, parentName);
  }
);

Then(
  "category {string} should have parent {string}",
  (name, parentName) => {
    verifyCategory(name, parentName);
  }
);

// UI-014: Duplicate category under same parent
When(
  "I enter category name {string} under parent {string} and save",
  (name, parentName) => {
    cy.get("#name").clear().type(name);
    cy.get("#parentId").select(parentName);
    cy.get("#save-button").click();
  }
);

Then("the duplicate category validation should be displayed", () => {
  cy.contains("Category name already exists").should("be.visible");
});

// UI-015: Same category name under a different parent


// BUG-CAT-001: Search and Reset
When("I click the Reset button", () => {
  cy.get("#reset-filters").click();
});

Then("the category search box should be empty", () => {
  cy.get("#search").should("have.value", "");
});

// BUG-CAT-002: Create temporary main category
When("I create a temporary main category", () => {
  const categoryName = `T${Date.now().toString().slice(-8)}`;

  cy.wrap(categoryName).as("temporaryCategoryName");

  cy.visit("/admin/categories/add");

  cy.get("#name").clear().type(categoryName);
  cy.get("#parentId").select("");
  cy.get("#save-button").click();

  cy.location("pathname").should("eq", "/admin/categories");

  cy.get("@temporaryCategoryName").then((name) => {
    searchCategory(name);
    cy.contains("#categories-body tr", name).should("be.visible");
  });
});

// BUG-CAT-002: Delete temporary category
When("I delete the temporary main category", () => {
  cy.get("@temporaryCategoryName").then((name) => {
    cy.contains("#categories-body tr", name)
      .find("button")
      .click();

    cy.get("#confirm-dialog .btn.btn-danger").click();
  });
});

// BUG-CAT-002: Verify deleted category is removed from parent dropdown
Then(
  "the deleted category should not appear in the parent dropdown",
  () => {
    cy.get("@temporaryCategoryName").then((name) => {
      cy.get("#parentId option").should("not.contain", name);
    });
  }
);

// BUG-CAT-003: Invalid page size
Given("I open the Category List page as admin with invalid page size", () => {
  cy.visitAs("admin", "/admin/categories?size=101");
});

Then("the category list should display the default 10 categories", () => {
  cy.get("body").should(
    "not.contain.text",
    "Size must be between 1 and 100"
  );

  cy.get("body").should(
    "not.contain.text",
    "Categories could not be loaded"
  );

  cy.get("#categories-body tr").should("have.length", 10);
});
