@client @ui
Feature: Client App and Shopping Process UI Bugs

  @CLIENT-UI-020 @bug @BUG-CLIENT-001
  Scenario: TC-225010R-CLIENT-UI-020 Verify Admin Plant List shows reduced stock after Client buys 2 plants
    Given a CLIENT plant exists with price 12.50 and stock 10
    When I buy quantity 2 of the created CLIENT plant through the Client UI
    And I open the CLIENT Admin Plant List page and search for the created plant
    Then the created CLIENT plant row should display stock quantity 8

  @CLIENT-UI-019 @bug @BUG-CLIENT-002
  Scenario: TC-225010R-CLIENT-UI-019 Verify Client with no purchases sees empty message on My Purchases page
    Given the default CLIENT user has at least one purchase
    And I register and log in a fresh CLIENT user with zero purchases
    When I open the CLIENT My Purchases page with the stored user session
    Then the page address should be "/client/purchases"
    And I should see the text "You have not made any purchases yet."

  @CLIENT-UI-021 @bug @BUG-CLIENT-004
  Scenario: TC-225010R-CLIENT-UI-021 Verify Guest sees Out of Stock badge and disabled Buy button for a 0-stock plant
    Given a CLIENT plant exists with price 6.00 and stock 0
    When I open the CLIENT Plant Catalog page and search for the created plant
    Then the created CLIENT plant card should show the "Out of Stock" badge
    And the created CLIENT plant card Buy button should be disabled
