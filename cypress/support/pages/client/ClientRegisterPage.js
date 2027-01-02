// Page Object for Client Registration screen (/client/register)
// Rule: Locators stay private, methods represent user actions, no assertions inside.
class ClientRegisterPage {
  #locators = {
    form: "#register-form",
    fullNameInput: 'input[name="fullName"]',
    emailInput: 'input[name="email"]',
    usernameInput: 'input[name="username"]',
    passwordInput: 'input[name="password"]',
    confirmPasswordInput: 'input[name="confirmPassword"]',
    submitButton: "#register-submit",
  };

  openAsGuest() {
    cy.visit("/client/register", {
      onBeforeLoad(win) {
        win.localStorage.removeItem("qa.client.session");
      },
    });
  }

  getForm() {
    return cy.get(this.#locators.form);
  }

  fillAndSubmit({ fullName, email, username, password, confirmPassword }) {
    this.#typeOrClear(this.#locators.fullNameInput, fullName);
    this.#typeOrClear(this.#locators.emailInput, email);
    this.#typeOrClear(this.#locators.usernameInput, username);
    this.#typeOrClear(this.#locators.passwordInput, password);
    this.#typeOrClear(this.#locators.confirmPasswordInput, confirmPassword);
    cy.get(this.#locators.submitButton).click();
  }

  getFieldError(field) {
    return cy.get(`#${field}-error`);
  }

  #typeOrClear(selector, value) {
    if (value) {
      cy.get(selector).clear().type(value);
    } else {
      cy.get(selector).clear();
    }
  }
}

export default new ClientRegisterPage();
