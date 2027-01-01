@sales @ui
Feature: Sales Management UI

  @SALES-UI-001 @bug @BUG-SAL-002
  Scenario: TC-225117C-SALES-UI-001 Verify Admin can view the sales list when opening the Sales page
    Given I open the SALES page "/admin/sales" as "admin"
    Then the page address should be "/admin/sales"
    And I should see the text "QA Training App · Admin"

  @SALES-UI-002
  Scenario: TC-225117C-SALES-UI-002 Verify Admin can see the correct customer when sales are made by Admin and by a Client
    Given I obtain a SALES token as "admin"
    And I create a SALES test plant with price "25.50" and quantity 10
    And I create a SALES sale for the stored plant with quantity 1
    And I make a SALES client purchase of quantity 1 for the stored plant
    And I open the SALES page "/admin/sales" as "admin"
    When I search the SALES list for the stored plant name
    Then the SALES Admin sale should show the grey badge "Admin"
    And the SALES Client purchase should show the plain customer name "user"

  @SALES-UI-003
  Scenario: TC-225117C-SALES-UI-003 Verify Admin can search sales when entering a plant name or customer
    Given I obtain a SALES token as "admin"
    And I create a SALES test plant with price "25.50" and quantity 10
    And I create a SALES sale for the stored plant with quantity 1
    And I open the SALES page "/admin/sales" as "admin"
    When I search the SALES list for the stored plant name in upper case
    Then every SALES list row should show the stored plant name
    When I search the SALES list for "admin" by pressing Enter
    Then every SALES list row should have a "admin" customer
    When I click the SALES Reset button
    Then the SALES search box should be empty

  @SALES-UI-004
  Scenario: TC-225117C-SALES-UI-004 Verify Admin can filter sales by customer type when selecting All, Admin or Client
    Given I obtain a SALES token as "admin"
    And I create a SALES test plant with price "25.50" and quantity 10
    And I create a SALES sale for the stored plant with quantity 1
    And I make a SALES client purchase of quantity 1 for the stored plant
    And I open the SALES page "/admin/sales" as "admin"
    When I search the SALES list for the stored plant name
    Then the SALES customer type filter should be "All"
    When I choose the SALES customer type "Client"
    Then every SALES list row should have a "client" customer
    When I choose the SALES customer type "Admin"
    Then every SALES list row should have a "admin" customer
    When I choose the SALES customer type "All"
    Then the SALES list should show both an Admin customer and a Client customer

  @SALES-UI-005
  Scenario: TC-225117C-SALES-UI-005 Verify Admin can filter sales by sold date when entering valid From and To dates
    Given I obtain a SALES token as "admin"
    And I create a SALES test plant with price "25.50" and quantity 10
    And I create a SALES sale for the stored plant with quantity 1
    And I open the SALES page "/admin/sales" as "admin"
    When I set the SALES sold from date to "today"
    And I set the SALES sold to date to "today"
    And I click the SALES Search button
    Then the SALES list should show a row for the stored plant
    When I set the SALES sold from date to "2026-11-20"
    And I set the SALES sold to date to "2026-11-10"
    And I click the SALES Search button
    Then the SALES Sold to error should be '"Sold to" must be on or after "Sold from"'
    And the SALES list should show a row for the stored plant

  @SALES-UI-006
  Scenario: TC-225117C-SALES-UI-006 Verify Admin can sort sales when clicking a column header
    Given I obtain a SALES token as "admin"
    And I create a SALES test plant with price "25.50" and quantity 20
    And I create a SALES sale for the stored plant with quantity 1
    And I create a SALES sale for the stored plant with quantity 3
    And I open the SALES page "/admin/sales" as "admin"
    Then the SALES "Sold date" column should be sorted "descending"
    When I click the SALES "Total price" column header
    Then the SALES "Total price" column should be sorted "ascending"
    And the SALES list should be ordered by total price "ascending"
    When I click the SALES "Total price" column header
    Then the SALES "Total price" column should be sorted "descending"
    And the SALES list should be ordered by total price "descending"
    When I click the SALES "Quantity" column header
    Then the SALES "Quantity" column should be sorted "ascending"
    When I click the SALES "Plant" column header
    Then the SALES "Plant" column should be sorted "ascending"
    And the SALES "Customer" column header should not be sortable
    And the SALES "Actions" column header should not be sortable

  @SALES-UI-007
  Scenario: TC-225117C-SALES-UI-007 Verify Admin sees No sales found when searching with text that matches no sale
    Given I obtain a SALES token as "admin"
    And I create a SALES test plant with price "25.50" and quantity 10
    And I create a SALES sale for the stored plant with quantity 1
    And I open the SALES page "/admin/sales" as "admin"
    When I search the SALES list for "zzzz"
    Then the SALES list should show the message "No sales found"
    And the SALES list summary should be empty
    And the SALES list paging should be hidden
    When I click the SALES Reset button
    Then the SALES list should show at least one sale

  @SALES-UI-008
  Scenario: TC-225117C-SALES-UI-008 Verify Admin can choose only in-stock plants when opening the Plant dropdown on the Sell Plant page
    Given I obtain a SALES token as "admin"
    And I create a SALES test plant with price "18.00" and quantity 3
    And I remember the stored SALES plant as "in_stock"
    And I create a SALES test plant with price "9.75" and quantity 0
    And I remember the stored SALES plant as "out_of_stock"
    When I open the SALES page "/admin/sales/new" as "admin"
    Then the SALES plant dropdown should start with the option "Select a plant"
    And the SALES quantity field should be empty
    And the SALES plant dropdown should list the remembered plant "in_stock" with stock 3
    And the SALES plant dropdown should not list the remembered plant "out_of_stock"
    And the SALES plant dropdown options should be sorted by name

  @SALES-UI-009
  Scenario: TC-225117C-SALES-UI-009 Verify Admin can sell a plant when selecting a plant and a valid quantity
    Given I obtain a SALES token as "admin"
    And I create a SALES test plant with price "25.50" and quantity 10
    And I open the SALES page "/admin/sales/new" as "admin"
    When I select the stored SALES plant with stock 10
    And I enter the SALES sale quantity "2"
    Then the SALES sale summary should show unit price "25.50", quantity "2" and total "51.00"
    When I click the SALES Sell button
    Then the page address should be "/admin/sales"
    And the SALES page alert should contain "Sale completed successfully"
    When I search the SALES list for the stored plant name
    Then the SALES list row for the stored plant should show the customer "Admin" and total "51.00"
    And the stored SALES plant should have stock 8

  @SALES-UI-010
  Scenario: TC-225117C-SALES-UI-010 Verify Admin cannot sell a plant when the plant and quantity are empty
    Given I open the SALES page "/admin/sales/new" as "admin"
    When I click the SALES Sell button
    Then the SALES Sell Plant page should show the "plant" error "Plant is required"
    And the SALES Sell Plant page should show the "quantity" error "Quantity is required"

  @SALES-UI-011
  Scenario: TC-225117C-SALES-UI-011 Verify Admin cannot sell a plant when the quantity is 0
    Given I obtain a SALES token as "admin"
    And I create a SALES test plant with price "25.50" and quantity 10
    And I open the SALES page "/admin/sales/new" as "admin"
    When I select the stored SALES plant with stock 10
    And I enter the SALES sale quantity "0"
    And I click the SALES Sell button
    Then the SALES Sell Plant page should show the "quantity" error "Quantity must be greater than 0"

  @SALES-UI-012
  Scenario: TC-225117C-SALES-UI-012 Verify Admin cannot sell a plant when the quantity is above the available stock
    Given I obtain a SALES token as "admin"
    And I create a SALES test plant with price "18.00" and quantity 3
    And I open the SALES page "/admin/sales/new" as "admin"
    When I select the stored SALES plant with stock 3
    And I enter the SALES sale quantity "5"
    And I click the SALES Sell button
    Then the SALES Sell Plant page should show the "quantity" error "Only 3 items available in stock"
    And the stored SALES plant should have stock 3

    @SALES-UI-013
  Scenario: TC-225117C-SALES-UI-013 Verify Admin can delete a Client purchase when confirming the delete prompt
    Given I obtain a SALES token as "admin"
    And I create a SALES test plant with price "25.50" and quantity 10
    And I make a SALES client purchase of quantity 2 for the stored plant
    And the stored SALES plant should have stock 8
    And I open the SALES page "/admin/sales" as "admin"
    When I search the SALES list for the stored plant name
    And I click Delete on the SALES list row for the stored plant
    Then the SALES delete dialog should ask about 2 items of the stored plant for customer "user"
    When I cancel the SALES delete dialog
    Then the SALES list should show a row for the stored plant
    And the stored SALES plant should have stock 8
    When I click Delete on the SALES list row for the stored plant
    And I confirm the SALES delete dialog
    Then the SALES page alert should contain "Sale deleted successfully"
    And the SALES list should show the message "No sales found"
    And the stored SALES plant should have stock 10
    And the SALES client purchases should not include the stored plant

  @SALES-UI-014
  Scenario: TC-225117C-SALES-UI-014 Verify Admin sees unchanged totals on existing sales when a plant price is changed later
    Given I obtain a SALES token as "admin"
    And I create a SALES test plant with price "25.50" and quantity 10
    And I create a SALES sale for the stored plant with quantity 2
    And I change the stored SALES plant price to "30.00" through the API
    And I create a SALES sale for the stored plant with quantity 1
    And I open the SALES page "/admin/sales" as "admin"
    When I search the SALES list for the stored plant name
    Then a SALES list row for the stored plant should show the total "51.00"
    And a SALES list row for the stored plant should show the total "30.00"

  @SALES-UI-015
  Scenario: TC-225117C-SALES-UI-015 Verify a Guest cannot open the Sales page when not logged in to the Admin App
    Given I open the page "/admin/sales"
    Then the page address should be "/admin/login"
    And I should see the text "Admin Login"