@client @ui
Feature: Client App and Shopping Process UI

  @CLIENT-UI-001
  Scenario: TC-225010R-CLIENT-UI-001 Verify Guest can see the Login and Register links when opening the catalog without logging in
    Given I open the CLIENT catalog page as a guest
    Then the CLIENT header should show Guest links only

  @CLIENT-UI-002
  Scenario: TC-225010R-CLIENT-UI-002 Verify Client can see the username, My Purchases and Logout when opening the catalog after login
    Given I open the CLIENT catalog page as "client"
    Then the CLIENT header should show logged-in links for "user"

  @CLIENT-UI-003
  Scenario: TC-225010R-CLIENT-UI-003 Verify Guest can register when using valid registration data
    Given I open the CLIENT registration page as a guest
    When I submit the CLIENT registration form with valid unique data
    Then the page address should be "/client/login"
    And I should see the text "Registration successful. Please log in."
    And the CLIENT header should show Guest links only

  @CLIENT-UI-004
  Scenario: TC-225010R-CLIENT-UI-004 Verify Guest cannot register when leaving the Full Name field empty
    Given I open the CLIENT registration page as a guest
    When I submit the CLIENT registration form with fullName ""
    Then the CLIENT registration field "fullName" should show error "Full name is required"

  @CLIENT-UI-005
  Scenario: TC-225010R-CLIENT-UI-005 Verify Guest cannot register when entering an email without a domain extension
    Given I open the CLIENT registration page as a guest
    When I submit the CLIENT registration form with email "john@gmail"
    Then the CLIENT registration field "email" should show error "Please enter a valid email address"

  @CLIENT-UI-006
  Scenario: TC-225010R-CLIENT-UI-006 Verify Guest cannot register when entering an existing email in capital letters
    Given I open the CLIENT registration page as a guest
    When I submit the CLIENT registration form with email "USER@QATRAINING.LOCAL"
    Then the CLIENT registration field "email" should show error "Email is already registered"

  @CLIENT-UI-007
  Scenario: TC-225010R-CLIENT-UI-007 Verify Guest cannot register when entering the existing username USER in capital letters
    Given I open the CLIENT registration page as a guest
    When I submit the CLIENT registration form with username "USER"
    Then the CLIENT registration field "username" should show error "Username is already taken"

  @CLIENT-UI-008
  Scenario: TC-225010R-CLIENT-UI-008 Verify Guest cannot register when entering a different Confirm Password
    Given I open the CLIENT registration page as a guest
    When I submit the CLIENT registration form with mismatched confirmPassword "Pass12345"
    Then the CLIENT registration field "confirmPassword" should show error "Passwords do not match"

  @CLIENT-UI-009
  Scenario: TC-225010R-CLIENT-UI-009 Verify Guest can see exactly 12 plants when opening the first catalog page
    Given at least 13 CLIENT catalog plants exist
    When I open the CLIENT catalog page as a guest
    Then the CLIENT catalog page should show 12 plant cards and pagination to page 2

  @CLIENT-UI-010
  Scenario: TC-225010R-CLIENT-UI-010 Verify Guest can see the Only 4 left badge when viewing a plant with stock 4
    Given a CLIENT plant exists with price 8.00 and stock 4
    When I open the CLIENT Plant Catalog page and search for the created plant
    Then the created CLIENT plant card should show the "Only 4 left" badge with class "badge-orange"
    And the created CLIENT plant card Buy button should be enabled

  @CLIENT-UI-011
  Scenario: TC-225010R-CLIENT-UI-011 Verify Guest can see the In Stock badge when viewing a plant with stock 5
    Given a CLIENT plant exists with price 7.00 and stock 5
    When I open the CLIENT Plant Catalog page and search for the created plant
    Then the created CLIENT plant card should show the "In Stock" badge with class "text-bg-success"
    And the created CLIENT plant card Buy button should be enabled

  @CLIENT-UI-012
  Scenario: TC-225010R-CLIENT-UI-012 Verify Guest can see No plants found when searching for a name that does not exist
    Given I open the CLIENT catalog page as a guest
    When I search the CLIENT catalog for "zzzzzz"
    Then I should see the text "No plants found"

  @CLIENT-UI-013
  Scenario: TC-225010R-CLIENT-UI-013 Verify Guest can see the category as Parent > Sub-category when opening Plant Details
    Given a CLIENT plant exists with price 12.50 and stock 10
    When I open the CLIENT Plant Details page for the created plant
    Then the CLIENT Plant Details category should match "Parent > Sub-category" format

  @CLIENT-UI-014
  Scenario: TC-225010R-CLIENT-UI-014 Verify Guest cannot view a plant when opening an unknown plant ID
    Given I open the page "/client/plants/999999"
    Then I should see the text "Plant not found"

  @CLIENT-UI-015
  Scenario: TC-225010R-CLIENT-UI-015 Verify Client can see the total update from 12.50 to 37.50 when changing the quantity from 1 to 3
    Given a CLIENT plant exists with price 12.50 and stock 10
    When I open the CLIENT Buy Plant page for the created plant as "client"
    Then the CLIENT Buy Plant total price should be "12.50"
    When I enter quantity "3" on the CLIENT Buy Plant page
    Then the CLIENT Buy Plant total price should be "37.50"

  @CLIENT-UI-016
  Scenario: TC-225010R-CLIENT-UI-016 Verify Client cannot confirm a purchase when entering a quantity above the available stock
    Given a CLIENT plant exists with price 8.00 and stock 4
    When I open the CLIENT Buy Plant page for the created plant as "client"
    And I enter quantity "5" and confirm the CLIENT purchase
    Then the CLIENT Buy Plant quantity error should be "Only 4 items available in stock"

  @CLIENT-UI-017
  Scenario: TC-225010R-CLIENT-UI-017 Verify Client can buy a plant when entering a quantity equal to the available stock
    Given a CLIENT plant exists with price 5.50 and stock 4
    When I open the CLIENT Buy Plant page for the created plant as "client"
    And I enter quantity "4" and confirm the CLIENT purchase
    Then the page address should be "/client/purchases"
    And I should see the text "Purchase completed successfully."

  @CLIENT-UI-018
  Scenario: TC-225010R-CLIENT-UI-018 Verify Client cannot confirm a purchase when opening the Buy page of a plant with stock 0
    Given a CLIENT plant exists with price 6.00 and stock 0
    When I open the CLIENT Buy Plant page for the created plant as "client"
    Then I should see the text "This plant is out of stock"
    And the CLIENT Buy Plant confirm button should be disabled

  @CLIENT-UI-019 @bug @BUG-CLIENT-002
  Scenario: TC-225010R-CLIENT-UI-019 Verify Client can see the empty message when opening My Purchases with no purchases
    Given the default CLIENT user has at least one purchase
    And I register and log in a fresh CLIENT user with zero purchases
    When I open the CLIENT My Purchases page with the stored user session
    Then the page address should be "/client/purchases"
    And I should see the text "You have not made any purchases yet."

  @CLIENT-UI-020 @bug @BUG-CLIENT-001
  Scenario: TC-225010R-CLIENT-UI-020 Verify Admin can see the plant quantity reduced on the Plant List when a Client buys 2 plants
    Given a CLIENT plant exists with price 12.50 and stock 10
    When I buy quantity 2 of the created CLIENT plant through the Client UI
    And I open the CLIENT Admin Plant List page and search for the created plant
    Then the created CLIENT plant row should display stock quantity 8

  @CLIENT-UI-021 @bug @BUG-CLIENT-004
  Scenario: TC-225010R-CLIENT-UI-021 Verify Guest sees the Out of Stock badge and disabled Buy button when viewing a plant with stock 0 in the catalog
    Given a CLIENT plant exists with price 6.00 and stock 0
    When I open the CLIENT Plant Catalog page and search for the created plant
    Then the created CLIENT plant card should show the "Out of Stock" badge
    And the created CLIENT plant card Buy button should be disabled
