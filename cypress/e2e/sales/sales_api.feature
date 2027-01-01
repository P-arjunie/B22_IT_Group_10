@sales @api
Feature: Sales Management API

  @SALES-API-001
  Scenario: TC-225117C-SALES-API-001 Verify Admin can create a sale when using a valid plant ID and quantity
    Given I obtain a SALES token as "admin"
    And I create a SALES test plant with price "25.50" and quantity 10
    When I send a SALES sale request with the stored token and the stored plant ID and quantity "2"
    Then the response status should be 201
    And the SALES response success should be true
    And the response body "message" should be "Sale completed successfully"
    And the response body "data.quantity" should be the number "2"
    And the response body "data.unitPrice" should be the number "25.5"
    And the response body "data.totalPrice" should be the number "51"
    And the response body "data.customer" should be "Admin"
    And the response body "data.customerType" should be "ADMIN"
    And the stored SALES plant should have stock 8

  @SALES-API-002
  Scenario: TC-225117C-SALES-API-002 Verify an unauthenticated user cannot create a sale when no token is sent
    When I send a SALES "POST" request to "/api/admin/sales" without a token and this JSON body
      """
      {"plantId": 1, "quantity": 1}
      """
    Then the response status should be 401
    And the SALES response success should be false
    And the response body "message" should be "Authentication required"

  @SALES-API-003
  Scenario: TC-225117C-SALES-API-003 Verify a Client cannot create a sale when using a Client token
    Given I obtain a SALES token as "client"
    When I send a SALES "POST" request to "/api/admin/sales" with the stored token and this JSON body
      """
      {"plantId": 1, "quantity": 1}
      """
    Then the response status should be 403
    And the SALES response success should be false
    And the response body "message" should be "You do not have permission to access this resource"

  @SALES-API-004
  Scenario: TC-225117C-SALES-API-004 Verify Admin cannot create a sale when plantId is missing
    Given I obtain a SALES token as "admin"
    When I send a SALES "POST" request to "/api/admin/sales" with the stored token and this JSON body
      """
      {"quantity": 1}
      """
    Then the response status should be 400
    And the SALES response success should be false
    And the response body "message" should be "Validation failed"
    And the response body "errors.plantId" should be "Plant is required"

  @SALES-API-005
  Scenario: TC-225117C-SALES-API-005 Verify Admin cannot create a sale when quantity is 0
    Given I obtain a SALES token as "admin"
    And I find an existing SALES plant ID using the stored token
    When I send a SALES sale request with the stored token and the stored plant ID and quantity "0"
    Then the response status should be 400
    And the SALES response success should be false
    And the response body "errors.quantity" should be "Quantity must be greater than 0"

  @SALES-API-006
  Scenario: TC-225117C-SALES-API-006 Verify Admin cannot create a sale when quantity is a decimal number
    Given I obtain a SALES token as "admin"
    And I find an existing SALES plant ID using the stored token
    When I send a SALES sale request with the stored token and the stored plant ID and quantity "2.5"
    Then the response status should be 400
    And the SALES response success should be false
    And the response body "errors.quantity" should be "Quantity must be a whole number"

  @SALES-API-007
  Scenario: TC-225117C-SALES-API-007 Verify Admin cannot create a sale when quantity is above the available stock
    Given I obtain a SALES token as "admin"
    And I create a SALES test plant with price "18.00" and quantity 3
    When I send a SALES sale request with the stored token and the stored plant ID and quantity "5"
    Then the response status should be 400
    And the SALES response success should be false
    And the SALES response should contain the text "Only 3 items available in stock"
    And the stored SALES plant should have stock 3

  @SALES-API-008
  Scenario: TC-225117C-SALES-API-008 Verify Admin cannot create a sale when the plant is out of stock
    Given I obtain a SALES token as "admin"
    And I create a SALES test plant with price "9.75" and quantity 0
    When I send a SALES sale request with the stored token and the stored plant ID and quantity "1"
    Then the response status should be 409
    And the SALES response success should be false
    And the SALES response should contain the text "This plant is out of stock"
    And the stored SALES plant should have stock 0

  @SALES-API-009 @bug @BUG-SAL-001
  Scenario: TC-225117C-SALES-API-009 Verify Admin cannot create a sale when the plant ID does not exist
    Given I obtain a SALES token as "admin"
    When I send a SALES "POST" request to "/api/admin/sales" with the stored token and this JSON body
      """
      {"plantId": 99999, "quantity": 1}
      """
    Then the response status should be 404
    And the SALES response success should be false
    And the response body "message" should be "Plant not found"

  @SALES-API-010
  Scenario: TC-225117C-SALES-API-010 Verify Admin can view the sales list when using default paging and sorting
    Given I obtain a SALES token as "admin"
    When I send a SALES "GET" request to "/api/admin/sales" with the stored token
    Then the response status should be 200
    And the response body "message" should be "Sales retrieved successfully"
    And the SALES response list should have at most 10 items
    And the SALES response list should be sorted by sold date newest first

  @SALES-API-011
  Scenario: TC-225117C-SALES-API-011 Verify Admin can search sales by customer when the search term is ADMIN
    Given I obtain a SALES token as "admin"
    When I send a SALES "GET" request to "/api/admin/sales?search=ADMIN&size=100" with the stored token
    Then the response status should be 200
    And every item in the SALES response list should have "customer" equal to "Admin"

  @SALES-API-012
  Scenario: TC-225117C-SALES-API-012 Verify Admin cannot filter sales when soldFrom is after soldTo
    Given I obtain a SALES token as "admin"
    When I send a SALES "GET" request to "/api/admin/sales?soldFrom=2026-11-20&soldTo=2026-11-10" with the stored token
    Then the response status should be 400
    And the SALES response success should be false
    And the response body "message" should be "soldFrom must be on or before soldTo"

  @SALES-API-013
  Scenario: TC-225117C-SALES-API-013 Verify Admin cannot list sales when the sortBy value is invalid
    Given I obtain a SALES token as "admin"
    When I send a SALES "GET" request to "/api/admin/sales?sortBy=abc" with the stored token
    Then the response status should be 400
    And the SALES response success should be false
    And the response body "message" should start with "Invalid sortBy value. Allowed:"

  @SALES-API-014
  Scenario: TC-225117C-SALES-API-014 Verify Admin can delete a sale when using a valid sale ID
    Given I obtain a SALES token as "admin"
    And I create a SALES test plant with price "25.50" and quantity 10
    And I create a SALES sale for the stored plant with quantity 2
    And the stored SALES plant should have stock 8
    When I delete the stored SALES sale
    Then the response status should be 200
    And the SALES response success should be true
    And the response body "message" should be "Sale deleted successfully"
    And the SALES response should have no data
    And the stored SALES plant should have stock 10

  @SALES-API-015
  Scenario: TC-225117C-SALES-API-015 Verify Admin cannot delete a sale when the sale ID does not exist
    Given I obtain a SALES token as "admin"
    When I send a SALES "DELETE" request to "/api/admin/sales/99999" with the stored token
    Then the response status should be 404
    And the SALES response success should be false
    And the response body "message" should be "Sale not found"