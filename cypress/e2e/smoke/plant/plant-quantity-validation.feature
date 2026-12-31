@api
Feature: Plant Management - Plant Quantity Validation

  Scenario: API Scenario: PM-API-13 - Reject invalid quantity
    Given I am authenticated as an admin
    When I create a plant with quantity "-1"
    Then the response status should be 400
    And the response body success should be "false"

  Scenario: API Scenario: PM-API-14 - Reject decimal quantity
    Given I am authenticated as an admin
    When I create a plant with quantity "1.5"
    Then the response status should be 400
    And the response body success should be "false"