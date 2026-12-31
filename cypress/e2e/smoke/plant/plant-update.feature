@api
Feature: Plant Management - Plant Update Validation

  Scenario: API Scenario: PM-API-14 - Update an existing plant with valid data
    Given I am authenticated as an admin
    When I update plant "1" with valid data
    Then the response status should be 200
     And the response body success should be "true"