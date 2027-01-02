// Page Object for Admin Plant List screen (/admin/plants) used in cross-app stock verification
// Rule: Locators stay private, methods represent user actions, no assertions inside.
class AdminPlantListPage {
  #locators = {
    tableRow: "table tbody tr",
  };

  openWithSearchAsAdmin(plantName) {
    cy.visitAs("admin", `/admin/plants?search=${encodeURIComponent(plantName)}`);
  }

  getPlantRow(plantName) {
    return cy.contains(this.#locators.tableRow, plantName);
  }

  // Column index 3 is Quantity (0: Name, 1: Category, 2: Price, 3: Quantity)
  getDisplayedQuantity(plantName) {
    return this.getPlantRow(plantName)
      .find("td")
      .eq(3)
      .invoke("text")
      .then((text) => parseInt(text.replace(/,/g, "").trim(), 10));
  }
}

export default new AdminPlantListPage();
