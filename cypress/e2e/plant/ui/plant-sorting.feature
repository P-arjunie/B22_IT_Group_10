@ui @plant
Feature: Plant Management UI - Plant Sorting

  Background:
    Given I am logged in as an admin
    And I navigate to the Plant Management page

  @TC-225127G-PLANT-UI-006
  Scenario: Display plants using the default sorting order
    Then plants should be displayed using the default sorting order

  @TC-225127G-PLANT-UI-007
  Scenario: Sort plants by name
    When I sort plants by name in ascending order
    Then plants should be displayed in alphabetical order
    When I sort plants by name in descending order
    Then plants should be displayed in reverse alphabetical order

  @TC-225127G-PLANT-UI-008
  Scenario: Sort plants by price
    When I sort plants by price in ascending order
    Then plants should be displayed from lowest to highest price
    When I sort plants by price in descending order
    Then plants should be displayed from highest to lowest price

  @TC-225127G-PLANT-UI-009
  Scenario: Sort plants by quantity
    When I sort plants by quantity in ascending order
    Then plants should be displayed from lowest to highest quantity
    When I sort plants by quantity in descending order
    Then plants should be displayed from highest to lowest quantity
