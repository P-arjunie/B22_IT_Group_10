@api
Feature: Plant Management - Plant List

  Scenario: API Scenario: PM-API-01 - Retrieve plant list with Admin authentication
    Given I am authenticated as an admin
    When I retrieve the plant list
    Then the response status should be 200
     And the response body success should be "true"

  Scenario: API Scenario: PM-API-02 - Retrieve plant list without authentication
    When I retrieve the plant list without authentication
    Then the response status should be 401
     And the response body success should be "false"