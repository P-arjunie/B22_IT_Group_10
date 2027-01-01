@api @plant
Feature: Plant Management API - Create Plant

  Background:
    Given I am authenticated as an admin

  @TC-225127G-PLANT-API-006
  Scenario: Create a plant with valid details
    When I create a plant using the following details
      | name | categoryId | price | quantity |
      | QA Rose API 006 | 2 | 25.50 | 10 |
    Then the response status should be 201
    And the response body success should be true
    And the created plant should contain the submitted details

  @TC-225127G-PLANT-API-007
  Scenario: Reject plant creation without a name
    When I create a plant without a name
    Then the response status should be 400
    And the response body success should be false
    And the response should contain a name validation message
