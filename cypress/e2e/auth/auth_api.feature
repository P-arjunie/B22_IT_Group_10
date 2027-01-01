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

  @AUTH-API-005
  Scenario: TC-225111D-AUTH-API-005 Verify the admin API cannot be accessed when using a tampered token
    Given I obtain an AUTH token as "admin"
    And I change the last character of the stored AUTH token
    When I send an AUTH "GET" request to "/api/admin/categories" with the stored token
    Then the response status should be 401
    And the AUTH response success should be false
    And the response body "message" should be "Invalid or expired token"

  @AUTH-API-006
  Scenario: TC-225111D-AUTH-API-006 Verify admin token cannot be used after logout
    Given I obtain an AUTH token as "admin"
    When I send an AUTH "POST" request to "/api/admin/auth/logout" with the stored token
    Then the response status should be 200
    And the AUTH response success should be true
    And the response body "message" should be "You have been logged out successfully."
    And the AUTH response should not contain a data field
    When I send an AUTH "GET" request to "/api/admin/categories" with the stored token
    Then the response status should be 401
    And the response body "message" should be "Invalid or expired token"

  @AUTH-API-007
  Scenario: TC-225111D-AUTH-API-007 Verify the client public API treats a request with an invalid token as a guest
    Given I use the invalid AUTH token "invalid.token.value"
    When I send an AUTH "GET" request to "/api/client/public/plants" with the stored token
    Then the response status should be 200
    And the AUTH response success should be true
    And the AUTH response should contain a plant catalog  

  @AUTH-API-008
  Scenario: TC-225111D-AUTH-API-008 Verify the health endpoint reports the application and database as UP without a token
    When I send a "GET" request to "/api/health"
    Then the response status should be 200
    And the AUTH response success should be true
    And the response body "message" should be "Application is running"
    And the response body "data.database" should be "UP"
    And the response body "data.status" should be "UP"

  @AUTH-API-009
  Scenario: TC-225111D-AUTH-API-009 Verify client token cannot be used after client logout
    Given I obtain an AUTH token as "client"
    When I send an AUTH "POST" request to "/api/client/auth/logout" with the stored token
    Then the response status should be 200
    And the AUTH response success should be true
    And the response body "message" should be "You have been logged out successfully."
    And the AUTH response should not contain a data field
    When I send an AUTH "GET" request to "/api/client/purchases" with the stored token
    Then the response status should be 401
    And the response body "message" should be "Invalid or expired token"

  @AUTH-API-010
  Scenario: TC-225111D-AUTH-API-010 Verify the admin logout API cannot be used without a token
    When I send a "POST" request to "/api/admin/auth/logout"
    Then the response status should be 401
    And the AUTH response success should be false
    And the response body "message" should be "Authentication required"

  @AUTH-API-011
  Scenario: TC-225111D-AUTH-API-011 Verify admin cannot use the client logout API when using an admin token
    Given I obtain an AUTH token as "admin"
    When I send an AUTH "POST" request to "/api/client/auth/logout" with the stored token
    Then the response status should be 403
    And the AUTH response success should be false
    And the response body "message" should be "You do not have permission to access this resource"  

  @AUTH-API-012
  Scenario: TC-225111D-AUTH-API-012 Verify an unknown admin URL returns resource not found
    Given I obtain an AUTH token as "admin"
    When I send an AUTH "GET" request to "/api/admin/unknown-resource" with the stored token
    Then the response status should be 404
    And the AUTH response success should be false
    And the response body "message" should be "Resource not found"

  @AUTH-API-013
  Scenario: TC-225111D-AUTH-API-013 Verify a wrong HTTP method on the health endpoint returns method not allowed
    When I send an AUTH "POST" request to "/api/health" with an empty JSON body and no token
    Then the response status should be 405
    And the AUTH response success should be false
    And the response body "message" should be "Method POST is not supported for this endpoint"

  @AUTH-API-014
  Scenario: TC-225111D-AUTH-API-014 Verify the client public API can be accessed by guest, client and admin
    When I send a "GET" request to "/api/client/public/plants"
    Then the response status should be 200
    And the AUTH response success should be true
    And the AUTH response should contain a plant catalog

    Given I obtain an AUTH token as "client"
    When I send an AUTH "GET" request to "/api/client/public/plants" with the stored token
    Then the response status should be 200
    And the AUTH response success should be true
    And the AUTH response should contain a plant catalog

    Given I obtain an AUTH token as "admin"
    When I send an AUTH "GET" request to "/api/client/public/plants" with the stored token
    Then the response status should be 200
    And the AUTH response success should be true
    And the AUTH response should contain a plant catalog  

  @AUTH-API-015
  Scenario: TC-225111D-AUTH-API-015 Verify the admin API cannot be accessed when using an expired token
    Given I have a previously expired AUTH admin token
    When I send an AUTH "GET" request to "/api/admin/categories" with the stored token
    Then the response status should be 401
    And the AUTH response success should be false
    And the response body "message" should be "Invalid or expired token"  