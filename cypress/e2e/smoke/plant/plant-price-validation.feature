
Feature: Plant price validation

  @api @bug
  Scenario: Verify that the API rejects a zero plant price
    Given I am authenticated as an admin
    When I create a plant with zero price
    Then the response status should be 400
     And the response body "success" should be "false"
