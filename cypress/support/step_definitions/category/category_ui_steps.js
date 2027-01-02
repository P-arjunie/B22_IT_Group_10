
import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import CategoryPage from "../../pages/category/CategoryPage";

// Helper: Ensure a category exists under the expected parent
function ensureCategory(name, parentName) {
  CategoryPage.openCategoryList();
  CategoryPage.search(name);

  CategoryPage.categoryExists(name, parentName).then((exists) => {
    if (!exists) {
      CategoryPage.openAddCategory();
      CategoryPage.enterCategoryDetails(name, parentName);
      CategoryPage.saveCategory();
    }
  });
}

// Helper: Verify category and its parent
function verifyCategory(name, parentName) {
  CategoryPage.openCategoryList();
  CategoryPage.search(name);

  CategoryPage.categoryExists(name, parentName).then((exists) => {
    expect(exists).to.equal(true);
  });
}

// UI-001 to UI-015
// Common navigation

Given("I open the Category List page as admin", () => {
  CategoryPage.openAsAdmin();
});

Given("I open the Add Category page as admin", () => {
  CategoryPage.openAddCategoryAsAdmin();
});

// UI-001: Verify category list page

Then("the category list page should display the required elements", () => {
  cy.get("#search").should("be.visible");
  cy.get("#reset-filters").should("be.visible");
  cy.get("#categories-body").should("be.visible");
  cy.contains("Add Category").should("be.visible");
});

// UI-002: Partial category search

When("I search for category {string}", (name) => {
  CategoryPage.search(name);
});

Then("only the matching Indoor category should be displayed", () => {
  CategoryPage.getCategoryRows().should("have.length", 1);
  CategoryPage.getCategoryRows().first().should("contain.text", "Indoor");
});

// UI-003: Case-insensitive search

Then("the Indoor category should be displayed", () => {
  CategoryPage.getCategoryRows().should("have.length.greaterThan", 0);
  CategoryPage.getCategoryRows().each(($row) => {
    cy.wrap($row).should("contain.text", "Indoor");
  });
});

// UI-004: Filter by parent category
When("I filter categories by parent {string}", (parentName) => {
  CategoryPage.filterByParent(parentName);
});

Then("only categories belonging to parent {string} should be displayed", (parentName) => {
  CategoryPage.getCategoryRows().each(($row) => {
    cy.wrap($row).find("td").eq(2).should("contain.text", parentName);
  });
});



// UI-005: Default ID ascending order

Then("categories should be sorted by ID in ascending order", () => {
  CategoryPage.getCategoryRows().then(($rows) => {
    const ids = [...$rows].map((row) =>
      Number(row.querySelectorAll("td")[0].innerText.trim())
    );

    expect(ids).to.deep.equal([...ids].sort((a, b) => a - b));
  });
});

// UI-006: Name ascending sort

When("I sort categories by name in ascending order", () => {
  CategoryPage.clickNameSort();
});

Then("categories should be sorted by name in ascending order", () => {
  CategoryPage.getCategoryRows().then(($rows) => {
    const names = [...$rows].map((row) =>
      row.querySelectorAll("td")[1].innerText.trim().toLowerCase()
    );

    expect(names).to.deep.equal([...names].sort());
  });
});

// UI-007: Name descending sort

When("I sort categories by name in descending order", () => {
  CategoryPage.clickNameSort();
  CategoryPage.clickNameSort();
});

Then("categories should be sorted by name in descending order", () => {
  CategoryPage.getCategoryRows().then(($rows) => {
    const names = [...$rows].map((row) =>
      row.querySelectorAll("td")[1].innerText.trim().toLowerCase()
    );

    expect(names).to.deep.equal([...names].sort().reverse());
  });
});

// UI-008: Add Category navigation

When("I click the Add Category button", () => {
  CategoryPage.clickAddCategoryButton();
});

Then("the Add Category form should be displayed", () => {
  cy.location("pathname").should("eq", "/admin/categories/add");
  cy.get("#name").should("be.visible");
  cy.get("#parentId").should("be.visible");
  cy.get("#save-button").should("be.visible");
});

// UI-009: Empty category name validation

When("I save the category without entering a name", () => {
  cy.get("#name").clear();
  CategoryPage.selectParent("");
  CategoryPage.saveCategory();
});

Then("the category name required validation should be displayed", () => {
  cy.contains("Category name is required").should("be.visible");
});

// UI-010 and UI-011: Category name length validation

When("I enter category name {string} and save", (name) => {
  CategoryPage.enterCategoryName(name);
  CategoryPage.selectParent("");
  CategoryPage.saveCategory();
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

// UI-013 and UI-015: Subcategory

When("I ensure subcategory {string} exists under {string}", (name, parentName) => {
  ensureCategory(name, parentName);
});

Then("category {string} should have parent {string}", (name, parentName) => {
  verifyCategory(name, parentName);
});

// UI-014: Duplicate category validation

When("I enter category name {string} under parent {string} and save", (name, parentName) => {
  CategoryPage.enterCategoryDetails(name, parentName);
  CategoryPage.saveCategory();
});

Then("the duplicate category validation should be displayed", () => {
  cy.contains(/already exists|duplicate/i).should("be.visible");
});

// BUG-CAT-001: Reset button does not clear search box

When("I click the Reset button", () => {
  CategoryPage.clickReset();
});

Then("the category search box should be empty", () => {
  CategoryPage.getSearchInput().should("have.value", "");
});

// BUG-CAT-002: Deleted main category remains in Parent dropdown

When("I create a temporary main category", () => {
  const temporaryName = `T${Date.now().toString().slice(-8)}`;

  cy.wrap(temporaryName).as("temporaryCategoryName");

  CategoryPage.createTemporaryMainCategory(temporaryName);

  cy.location("pathname").should("eq", "/admin/categories");
});

When("I delete the temporary main category", () => {
  cy.get("@temporaryCategoryName").then((name) => {
    CategoryPage.search(name);
    CategoryPage.getCategoryRow(name).should("exist");
    CategoryPage.deleteCategory(name);
  });
});

Then("the deleted category should not appear in the parent dropdown", () => {
  cy.get("@temporaryCategoryName").then((name) => {
    CategoryPage.openAddCategory();

    CategoryPage.getParentDropdown().should(($dropdown) => {
      const options = [...$dropdown[0].options].map((option) =>
        option.text.trim()
      );

      expect(options).to.not.include(name);
    });
  });
});

// BUG-CAT-003: Invalid page size fallback

Given("I open the Category List page as admin with invalid page size", () => {
  CategoryPage.openWithInvalidPageSizeAsAdmin();
});

Then("the category list should display the default 10 categories", () => {
  CategoryPage.getCategoryRows().should("have.length", 10);
});
