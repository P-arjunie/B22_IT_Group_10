class AdminUsersPage {
  #locators = {
    loginUsername: "[data-testid='login-username']",
    loginPassword: "[data-testid='login-password']",
    loginSubmit: "[data-testid='login-submit']",
    loginAlert: "[data-testid='login-alert']",
    table: "#users-table",
    tableHeaders: "#users-table thead th",
    tableRows: "#users-table tbody tr",
    usernames: "#users-table tbody .user-username",
    registeredDates: "#users-table tbody .user-registered",
    statusFilter: "[data-testid='user-status-filter']",
    selectedStatusBadges: "#users-table tbody .badge",
    searchInput: "[data-testid='user-search']",
    searchButton: "[data-testid='user-search-button']",
    resetButton: "[data-testid='user-reset-button']",
    activeStatus: "#users-table tbody .status-active",
    inactiveStatus: "#users-table tbody .status-inactive",
    confirmDialog: "[data-testid='confirm-dialog']",
    confirmOk: "[data-testid='confirm-ok']",
  };

  login(username, password) {
    cy.get(this.#locators.loginUsername).clear().type(username);
    cy.get(this.#locators.loginPassword).clear().type(password);
    cy.get(this.#locators.loginSubmit).click();
  }

  getLoginAlert() {
    return cy.get(this.#locators.loginAlert);
  }

  getTableHeaders() {
    return cy.get(this.#locators.tableHeaders);
  }

  getUsernames() {
    return cy.get(this.#locators.usernames);
  }

  getTableRows() {
    return cy.get(this.#locators.tableRows);
  }

  getRow(username) {
    return cy.contains(this.#locators.tableRows, username);
  }

  getRowButton(username, buttonText) {
    return this.getRow(username).contains("button", buttonText);
  }

  search(term) {
    cy.get(this.#locators.searchInput).clear().type(term);
    cy.get(this.#locators.searchButton).click();
  }

  resetFilters() {
    cy.get(this.#locators.resetButton).click();
  }

  getStatusFilter() {
    return cy.get(this.#locators.statusFilter);
  }

  selectStatus(label) {
    cy.get(this.#locators.statusFilter).select(label);
  }

  getActiveStatuses() {
    return cy.get(this.#locators.activeStatus);
  }

  getInactiveStatuses() {
    return cy.get(this.#locators.inactiveStatus);
  }

  getStatusBadges() {
    return cy.get(this.#locators.selectedStatusBadges);
  }

  getRegisteredDates() {
    return cy.get(this.#locators.registeredDates);
  }

  getConfirmationDialog() {
    return cy.get(this.#locators.confirmDialog);
  }

  recordDialogAndClick(buttonText) {
    this.getConfirmationDialog()
      .should("have.class", "show")
      .and("be.visible")
      .then(($dialog) => {
        cy.wrap($dialog.text()).as("deactivateDialogText");
      });
    cy.wait(400);
    this.getConfirmationDialog().contains("button", buttonText).click();
  }

  clickConfirmationButton(buttonText) {
    this.getConfirmationDialog().should("have.class", "show").and("be.visible");
    cy.wait(400);
    this.getConfirmationDialog().contains("button", buttonText).click();
  }

  confirmDeactivate() {
    this.getConfirmationDialog().should("have.class", "show").and("be.visible");
    cy.wait(400);
    cy.get(this.#locators.confirmOk).click();
  }
}

export default new AdminUsersPage();
