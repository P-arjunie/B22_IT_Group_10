Feature: Plant Management - Price Validation

  Scenario: Verify that the API rejects a zero plant price
    Given I am authenticated as an admin
    When I create a plant with zero price
    Then the response status should be 400
    And the response body "success" should be "false"


      Scenario: PM-API-11 - Reject price above maximum
  Given I am authenticated as an admin
  When I create a plant with price above maximum
  Then the response status should be 400
  And the response body "success" should be "false"

  Scenario: PM-API-12 - Reject price with more than two decimal places
  Given I am authenticated as an admin
  When I create a plant with more than two decimal places
  Then the response status should be 400
  And the response body "success" should be "false"