@api @plant
Feature: Plant Management API - Name Validation

  Background:
    Given I am authenticated as an admin

  @TC-225127G-PLANT-API-008
  Scenario: Reject plant name below minimum length
    When I create a plant with name "Ab"
    Then the response status should be 400
    And the response body success should be false

  @TC-225127G-PLANT-API-009
  Scenario: Reject plant name above maximum length
    When I create a plant with name "ABCDEFGHIJKLMNOPQRSTUVWXYZA"
    Then the response status should be 400
    And the response body success should be false

  @TC-225127G-PLANT-API-010
  Scenario: Reject duplicate plant name ignoring case
    Given a plant named "Rose" already exists
    When I create a plant with name "rose"
    Then the response should indicate a duplicate plant name

  @TC-225127G-PLANT-API-011
  Scenario: Handle leading and trailing spaces in plant name
    When I create a plant with name "  Tulip  "
    Then the response should indicate the plant name whitespace handling result
