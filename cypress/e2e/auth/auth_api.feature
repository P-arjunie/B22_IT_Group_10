@auth @api
Feature: Authentication and Access Control API

  @AUTH-API-001
  Scenario: TC-225111D-AUTH-API-001 Verify the admin API cannot be accessed without a token
    When I send a "GET" request to "/api/admin/categories"
    Then the response status should be 401
    And the AUTH response success should be false
    And the response body "message" should be "Authentication required"

  @AUTH-API-002
  Scenario: TC-225111D-AUTH-API-002 Verify client cannot access the admin API when using a client token
    Given I obtain an AUTH token as "client"
    When I send an AUTH "GET" request to "/api/admin/categories" with the stored token
    Then the response status should be 403
    And the AUTH response success should be false
    And the response body "message" should be "You do not have permission to access this resource"

  @AUTH-API-003
  Scenario: TC-225111D-AUTH-API-003 Verify admin cannot access the client protected API when using an admin token
    Given I obtain an AUTH token as "admin"
    When I send an AUTH "GET" request to "/api/client/purchases" with the stored token
    Then the response status should be 403
    And the AUTH response success should be false
    And the response body "message" should be "You do not have permission to access this resource"

  @AUTH-API-004
  Scenario: TC-225111D-AUTH-API-004 Verify the client protected API cannot be accessed without a token
    When I send a "GET" request to "/api/client/purchases"
    Then the response status should be 401
    And the AUTH response success should be false
    And the response body "message" should be "Authentication required"  