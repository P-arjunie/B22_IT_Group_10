@ui @plant
Feature: Plant Management UI - Search Plants

  Background:
    Given I am logged in as an admin
    And I navigate to the Plant Management page

  @TC-225127G-PLANT-UI-002
  Scenario: Search plants using the complete plant name
    When I enter "Rose" into the plant search field
    Then the matching plant "Rose" should be displayed
    And unrelated plants should not be displayed

  @TC-225127G-PLANT-UI-003
  Scenario: Search plants using a partial name
    When I enter "ros" into the plant search field
    Then plants matching the partial name should be displayed
    And the search should handle letter casing consistently
