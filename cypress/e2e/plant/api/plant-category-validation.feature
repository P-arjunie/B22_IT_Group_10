@api @plant
Feature: Plant Management API - Category Validation

  Background:
    Given I am authenticated as an admin

  @TC-225127G-PLANT-API-012
  Scenario: Reject plant creation without a category
    When I create a plant without a category
    Then the response status should be 400
    And the response body success should be false

  @TC-225127G-PLANT-API-013
  Scenario: Reject using a main category for plant creation
    When I create a plant using main category ID 1
    Then the response should indicate an invalid plant category

  @TC-225127G-PLANT-API-014
  Scenario: Reject an invalid category ID
    When I create a plant using category ID 999999
    Then the response should indicate that the category was not found
