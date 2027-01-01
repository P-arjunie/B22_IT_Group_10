@api @plant
Feature: Plant Management API - Price Validation

  Background:
    Given I am authenticated as an admin

  @TC-225127G-PLANT-API-015
  Scenario: Reject plant creation without a price
    When I create a plant without a price
    Then the response status should be 400
    And the response body success should be false

  @TC-225127G-PLANT-API-016
  Scenario: Reject non-numeric plant price
    When I create a plant with price "abc"
    Then the response should indicate an invalid price

  @TC-225127G-PLANT-API-017
  Scenario: Reject zero plant price
    When I create a plant with price 0
    Then the response status should be 400
    And the response body success should be false

  @TC-225127G-PLANT-API-018
  Scenario: Reject negative plant price
    When I create a plant with price -1
    Then the response status should be 400
    And the response body success should be false

  @TC-225127G-PLANT-API-019
  Scenario: Accept the maximum permitted plant price
    When I create a plant with price 10000
    Then the response status should be 201
    And the response body success should be true

  @TC-225127G-PLANT-API-020
  Scenario: Reject plant price above maximum
    When I create a plant with price 10000.01
    Then the response status should be 400
    And the response body success should be false

  @TC-225127G-PLANT-API-021
  Scenario: Reject price with more than two decimal places
    When I create a plant with price 10.123
    Then the response should indicate an invalid price precision

  @TC-225127G-PLANT-API-022
  Scenario: Handle price with trailing zero decimal places
    When I create a plant with price 10.500
    Then the response should indicate the trailing decimal handling result
