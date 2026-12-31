@ui @plant
Feature: Plant Management UI - Display and Validation

  Background:
    Given I am logged in as an admin
    And I navigate to the Plant Management page

  @TC-225127G-PLANT-UI-010
  Scenario: Display low-stock badge for plants below the threshold
    Then plants with quantity 0 should display a low-stock badge
    And plants with quantity 4 should display a low-stock badge
    And plants with quantity 5 should not display a low-stock badge

  @TC-225127G-PLANT-UI-011
  Scenario: Display plant prices with two decimal places
    Then plant prices should be displayed with exactly two decimal places
    And a price of 12.5 should be displayed as "12.50"
    And a price of 20 should be displayed as "20.00"

  @TC-225127G-PLANT-UI-012
  Scenario: Display an empty message when no plants match
    When I search for a plant named "ZZZ-no-match"
    Then the empty plant list message should be displayed
    And the message should indicate that no plants were found
