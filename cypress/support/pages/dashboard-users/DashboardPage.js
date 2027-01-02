class DashboardPage {
  #locators = {
    loginUsername: "[data-testid='login-username']",
    loginPassword: "[data-testid='login-password']",
    loginSubmit: "[data-testid='login-submit']",
    categoryCard: "#card-categories",
    plantCard: "#card-plants",
    salesCard: "#card-sales",
    usersCard: "#card-users",
    usersCardLink: "#card-users a",
    plantsTableRows: "#plants-table tbody tr",
    plantNames: "#plants-table tbody tr .plant-name",
    listSummary: "#list-summary",
    categoryRows: "#categories-table tbody tr",
    categoryParents: "#categories-table tbody tr .category-parent",
    totalPlants: "[data-testid='dashboard-total-plants']",
    lowStock: "[data-testid='dashboard-low-stock']",
    mainCategories: "[data-testid='dashboard-main-categories']",
    subCategories: "[data-testid='dashboard-sub-categories']",
    totalSales: "[data-testid='dashboard-total-sales']",
    totalRevenue: "[data-testid='dashboard-total-revenue']",
    totalUsers: "[data-testid='dashboard-total-users']",
    activeUsers: "[data-testid='dashboard-active-users']",
    inactiveUsers: "[data-testid='dashboard-inactive-users']",
    sellPlantSelect: "[data-testid='sell-plant-select']",
    sellQuantity: "[data-testid='sell-quantity']",
    sellSubmit: "[data-testid='sell-submit']",
  };

  openAs(role, path) {
    cy.visitAs(role, path);
  }

  visit(path) {
    cy.visit(path);
  }

  login(username, password) {
    cy.get(this.#locators.loginUsername).clear().type(username);
    cy.get(this.#locators.loginPassword).clear().type(password);
    cy.get(this.#locators.loginSubmit).click();
  }

  getCategoryCard() {
    return cy.get(this.#locators.categoryCard);
  }

  getPlantCard() {
    return cy.get(this.#locators.plantCard);
  }

  getSalesCard() {
    return cy.get(this.#locators.salesCard);
  }

  getUsersCard() {
    return cy.get(this.#locators.usersCard);
  }

  getPlantNames() {
    return cy.get(this.#locators.plantNames);
  }

  getListSummary() {
    return cy.get(this.#locators.listSummary);
  }

  getPlantRows() {
    return cy.get(this.#locators.plantsTableRows);
  }

  getCategoryParentCells() {
    return cy.get(this.#locators.categoryParents);
  }

  getTotalPlants() {
    return cy.get(this.#locators.totalPlants);
  }

  getLowStock() {
    return cy.get(this.#locators.lowStock);
  }

  getMainCategories() {
    return cy.get(this.#locators.mainCategories);
  }

  getSubCategories() {
    return cy.get(this.#locators.subCategories);
  }

  getTotalSales() {
    return cy.get(this.#locators.totalSales);
  }

  getTotalRevenue() {
    return cy.get(this.#locators.totalRevenue);
  }

  getTotalUsers() {
    return cy.get(this.#locators.totalUsers);
  }

  getActiveUsers() {
    return cy.get(this.#locators.activeUsers);
  }

  getInactiveUsers() {
    return cy.get(this.#locators.inactiveUsers);
  }

  sellPlant(plantId, quantity) {
    cy.get(this.#locators.sellPlantSelect).select(String(plantId));
    cy.get(this.#locators.sellQuantity).clear().type(String(quantity));
    cy.get(this.#locators.sellSubmit).click();
  }

  clickNavigationItem(navLabel) {
    cy.contains("#admin-menu a.nav-link", navLabel).click();
  }

  clickCardLink(cardTitle, linkText) {
    if (cardTitle === "Client Users") {
      cy.get(this.#locators.usersCardLink).contains(linkText).click();
      return;
    }
    cy.contains(".card, section, article", cardTitle)
      .contains("a, button", linkText)
      .click();
  }

  getNavigationItem(navLabel) {
    return cy.contains("nav a, aside a, [role='navigation'] a", navLabel);
  }
}

export default new DashboardPage();
