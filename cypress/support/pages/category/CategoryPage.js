
// Page Object for Admin Category List and Add Category pages
// Locators stay private. Methods represent UI actions and element access.

class CategoryPage {
  #locators = {
    searchInput: "#search",
    resetButton: "#reset-filters",
    categoryRows: "#categories-body tr",
    categoryTableBody: "#categories-body",
    parentSelect: "#parentId",
    categoryNameInput: "#name",
    saveButton: "#save-button",
    sortLabel: "th .sort-label",
    confirmDeleteButton: "#confirm-dialog .btn.btn-danger",
  };

  // Navigation
  openAsAdmin() {
    cy.visitAs("admin", "/admin/categories");
  }

  openAddCategoryAsAdmin() {
    cy.visitAs("admin", "/admin/categories/add");
  }

  openWithInvalidPageSizeAsAdmin() {
    cy.visitAs("admin", "/admin/categories?size=101");
  }

  openCategoryList() {
    cy.visit("/admin/categories");
  }

  openAddCategory() {
    cy.visit("/admin/categories/add");
  }

  // Search
  search(name) {
    cy.get(this.#locators.searchInput).clear().type(name);
    cy.contains("button", "Search").click();
  }

  clickReset() {
    cy.get(this.#locators.resetButton).click();
  }

  getSearchInput() {
    return cy.get(this.#locators.searchInput);
  }

  // Category table
  getCategoryRows() {
    return cy.get(this.#locators.categoryRows);
  }

  getCategoryTableBody() {
    return cy.get(this.#locators.categoryTableBody);
  }

  getCategoryRow(name) {
    return cy.contains(this.#locators.categoryRows, name);
  }

  categoryExists(name, parentName) {
    return this.getCategoryRows().then(($rows) => {
      return [...$rows].some((row) => {
        const cells = [...row.querySelectorAll("td")].map((cell) =>
          cell.innerText.trim()
        );

        const expectedParent = parentName || "\u2014";

        return cells[1] === name && cells[2] === expectedParent;
      });
    });
  }

  // Parent category filter and dropdown
  getParentFilter() {
    return cy.get("select").first();
  }

  filterByParent(parentName) {
    cy.get("select").first().select(parentName);
    cy.get("#categories-body tr").should("exist");
  }

  getParentDropdown() {
    return cy.get(this.#locators.parentSelect);
  }

  // Sorting
  clickNameSort() {
    cy.get(this.#locators.sortLabel).contains("Name").click();
  }

  // Add category form
  enterCategoryName(name) {
    cy.get(this.#locators.categoryNameInput).clear().type(name);
  }

  selectParent(parentName) {
    cy.get(this.#locators.parentSelect).select(parentName || "");
  }

  enterCategoryDetails(name, parentName) {
    this.enterCategoryName(name);
    this.selectParent(parentName);
  }

  saveCategory() {
    cy.get(this.#locators.saveButton).click();
  }

  clickAddCategoryButton() {
    cy.contains("Add Category").click();
  }

  // BUG-CAT-002: Create temporary main category
  createTemporaryMainCategory(name) {
    this.openAddCategory();
    this.enterCategoryDetails(name, "");
    this.saveCategory();
  }

  // Delete category
  deleteCategory(name) {
    this.getCategoryRow(name).find("button").click();
    cy.get(this.#locators.confirmDeleteButton).click();
  }
}

export default new CategoryPage();
