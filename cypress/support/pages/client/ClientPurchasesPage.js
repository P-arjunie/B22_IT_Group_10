// Page Object for Client My Purchases screen (/client/purchases)
// Rule: Locators stay private, methods represent user actions, no assertions inside.
class ClientPurchasesPage {
  openWithSession(session) {
    cy.visit("/client/purchases", {
      onBeforeLoad(win) {
        win.localStorage.setItem("qa.client.session", JSON.stringify(session));
      },
    });
  }
}

export default new ClientPurchasesPage();
