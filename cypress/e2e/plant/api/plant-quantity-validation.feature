@api @plant
Feature: Plant Management API - Quantity Validation

  Background:
    Given I am authenticated as an admin

  @TC-225127G-PLANT-API-023
  Scenario: Reject plant creation without quantity
    When I create a plant without quantity
    Then the response status should be 400
    And the response body success should be false

  @TC-225127G-PLANT-API-024
  Scenario: Reject fractional plant quantity
    When I create a plant with quantity 2.5
    Then the response status should be 400
    And the response body success should be false

  @TC-225127G-PLANT-API-025
  Scenario: Reject negative plant quantity
    When I create a plant with quantity -1
    Then the response status should be 400
    And the response body success should be false
