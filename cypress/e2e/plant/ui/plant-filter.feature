@ui @plant
Feature: Plant Management UI - Category Filtering

  Background:
    Given I am logged in as an admin
    And I navigate to the Plant Management page

  @TC-225127G-PLANT-UI-004
  Scenario: Filter plants by sub-category
    When I select the sub-category "Roses"
    Then only plants belonging to the "Roses" sub-category should be displayed

  @TC-225127G-PLANT-UI-005
  Scenario: Filter plants by main category
    When I select the main category "Indoor"
    Then plants belonging to its sub-categories should be displayed
    And plants from other main categories should not be displayed
