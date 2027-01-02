// Page Object for Client Buy Plant screen (/client/plants/:id/buy)
// Rule: Locators stay private, methods represent user actions, no assertions inside.
class ClientBuyPage {
  #locators = {
    buyCard: "#buy-card",
    quantityInput: "#quantity",
    confirmButton: "#confirm-purchase",
    totalPrice: "#total-price",
    quantityError: "#quantity-error",
  };

  openAs(role, plantId) {
    cy.visitAs(role, `/client/plants/${plantId}/buy`);
  }

  getBuyCard() {
    return cy.get(this.#locators.buyCard);
  }

  enterQuantity(quantity) {
    cy.get(this.#locators.quantityInput).clear().type(String(quantity));
  }

  confirmPurchase() {
    cy.get(this.#locators.confirmButton).click();
  }

  buyQuantity(quantity) {
    this.enterQuantity(quantity);
    this.confirmPurchase();
  }

  getTotalPrice() {
    return cy.get(this.#locators.totalPrice);
  }

  getQuantityError() {
    return cy.get(this.#locators.quantityError);
  }

  getConfirmButton() {
    return cy.get(this.#locators.confirmButton);
  }
}

export default new ClientBuyPage();
