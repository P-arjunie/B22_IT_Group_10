@api
Feature: Plant Management - Plant Price Validation

  Scenario: API Scenario: PM-API-10 - Reject price equal to zero
    Given I am authenticated as an admin
    When I create a plant with zero price
    Then the response status should be 400
    And the response body success should be "false"

  Scenario: API Scenario: PM-API-11 - Reject price above the maximum
    Given I am authenticated as an admin
    When I create a plant with price above the maximum
    Then the response status should be 400
    And the response body success should be "false"

  Scenario: API Scenario: PM-API-12 - Reject price with more than two decimal places
    Given I am authenticated as an admin
    When I create a plant with more than two decimal places
    Then the response status should be 400
    And the response body success should be "false"