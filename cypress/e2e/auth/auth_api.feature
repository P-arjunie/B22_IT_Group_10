@auth @api
Feature: Authentication and Access Control API

  @AUTH-API-001
  Scenario: TC-225111D-AUTH-API-001 Verify the admin API cannot be accessed without a token
    When I send a "GET" request to "/api/admin/categories"
    Then the response status should be 401
    And the AUTH response success should be false
    And the response body "message" should be "Authentication required"