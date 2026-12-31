@api
Feature: Plant Management - Plant Delete Validation

  Scenario: API Scenario: PM-API-15 - Prevent deletion of plant with sales records
    Given I am authenticated as an admin
    When I delete plant "19"
    Then the response status should be 409
       And the response body success should be "false"