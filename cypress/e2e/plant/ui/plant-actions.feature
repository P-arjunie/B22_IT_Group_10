@ui @plant
Feature: Plant Management UI - Plant Actions

  Background:
    Given I am logged in as an admin
    And I navigate to the Plant Management page

  @TC-225127G-PLANT-UI-013
  Scenario: Open the Add Plant form
    When I click the Add Plant button
    Then the Add Plant form should be displayed
    And the plant name field should be visible
    And the category field should be visible
    And the price field should be visible
    And the quantity field should be visible
    And the Save button should be visible
    And the Cancel button should be visible

  @TC-225127G-PLANT-UI-014
  Scenario: Open the Edit Plant form with existing values
    When I select an existing plant and click Edit
    Then the Edit Plant form should be displayed
    And the existing plant name should be populated
    And the existing category should be populated
    And the existing price should be populated
    And the existing quantity should be populated

  @TC-225127G-PLANT-UI-015
  Scenario: Delete an eligible plant with confirmation
    When I select a plant that has no associated sales
    And I click the Delete button
    Then a delete confirmation dialog should be displayed
    When I confirm the plant deletion
    Then a plant deletion success message should be displayed
    And the deleted plant should no longer appear in the plant list
