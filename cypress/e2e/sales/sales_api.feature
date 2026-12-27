@sales @api
Feature: Sales Management API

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

  @SALES-API-009
  Scenario: TC-225117C-SALES-API-009 Verify Admin cannot create a sale when the plant ID does not exist
    Given I obtain a SALES token as "admin"
    When I send a SALES "POST" request to "/api/admin/sales" with the stored token and this JSON body
      """
      {"plantId": 99999, "quantity": 1}
      """
    Then the response status should be 404
    And the SALES response success should be false
    And the response body "message" should be "Plant not found"