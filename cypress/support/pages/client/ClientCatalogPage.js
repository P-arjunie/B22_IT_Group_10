// Page Object for Client Plant Catalog (/client/plants) & Plant Details (/client/plants/:id)
// Rule: Locators stay private, methods represent user actions, no assertions inside.
class ClientCatalogPage {
  #locators = {
    headerLogin: '[data-testid="header-login"]',
    headerRegister: '[data-testid="header-register"]',
    headerUsername: '[data-testid="header-username"]',
    headerMyPurchases: '[data-testid="header-my-purchases"]',
    headerLogout: '[data-testid="header-logout"]',
    plantCard: ".plant-card",
    pagination: "#pagination",
    searchInput: "#search",
    filterForm: "#filter-form",
    stockBadge: ".stock-badge",
    buyButton: ".btn-buy",
    plantDetails: "#plant-details",
    plantCategory: "#plant-category",
  };

  openAsGuest() {
    cy.visit("/client/plants", {
      onBeforeLoad(win) {
        win.localStorage.removeItem("qa.client.session");
      },
    });
  }

  openAs(role) {
    cy.visitAs(role, "/client/plants");
  }

  openWithSearchAsGuest(term) {
    cy.visit(`/client/plants?search=${encodeURIComponent(term)}`, {
      onBeforeLoad(win) {
        win.localStorage.removeItem("qa.client.session");
      },
    });
  }

  openPlantDetailsAsGuest(plantId) {
    cy.visit(`/client/plants/${plantId}`, {
      onBeforeLoad(win) {
        win.localStorage.removeItem("qa.client.session");
      },
    });
  }

  search(term) {
    cy.get(this.#locators.searchInput).clear().type(term);
    cy.get(this.#locators.filterForm).submit();
  }

  getHeaderLogin() {
    return cy.get(this.#locators.headerLogin);
  }

  getHeaderRegister() {
    return cy.get(this.#locators.headerRegister);
  }

  getHeaderUsername() {
    return cy.get(this.#locators.headerUsername);
  }

  getHeaderMyPurchases() {
    return cy.get(this.#locators.headerMyPurchases);
  }

  getHeaderLogout() {
    return cy.get(this.#locators.headerLogout);
  }

  getPlantCards() {
    return cy.get(this.#locators.plantCard);
  }

  getPaginationButton(pageNumber) {
    return cy.get(this.#locators.pagination).contains("button", String(pageNumber));
  }

  getPlantCard(plantName) {
    return cy.contains(this.#locators.plantCard, plantName);
  }

  getStockBadge(plantName) {
    return this.getPlantCard(plantName).find(this.#locators.stockBadge);
  }

  getBuyButton(plantName) {
    return this.getPlantCard(plantName).find(this.#locators.buyButton);
  }

  getPlantDetails() {
    return cy.get(this.#locators.plantDetails);
  }

  getPlantCategory() {
    return cy.get(this.#locators.plantCategory);
  }
}

export default new ClientCatalogPage();
