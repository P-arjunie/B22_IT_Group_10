@ui @plant
Feature: Plant Management UI - Plant List

  Background:
    Given I am logged in as an admin

  @TC-225127G-PLANT-UI-001
  Scenario: Display plant details on the Plants page
    When I navigate to the Plant Management page
    Then the plant list should be displayed
    And each plant should display its name
    And each plant should display its category
    And each plant should display its price
    And each plant should display its quantity
