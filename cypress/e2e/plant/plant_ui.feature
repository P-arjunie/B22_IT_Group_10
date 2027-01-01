@ui @plant
Feature: Plant Management UI

  Background:
    Given I am logged in as an admin

  @TC-225127G-PLANT-UI-001
  Scenario: TC-225127G-PLANT-UI-001 Verify Admin can view plant details on the Plants page
    When I navigate to the Plant Management page
    Then the plant list should be displayed
    And each plant should display its name
    And each plant should display its category
    And each plant should display its price
    And each plant should display its quantity

  @TC-225127G-PLANT-UI-002
  Scenario: TC-225127G-PLANT-UI-002 Verify Admin can search plants using a complete plant name
    And I navigate to the Plant Management page
    When I enter "Rose" into the plant search field
    And I click the Plant Search button
    Then the matching plant "Rose" should be displayed
    And unrelated plants should not be displayed

  @TC-225127G-PLANT-UI-003
  Scenario: TC-225127G-PLANT-UI-003 Verify Admin can search plants using a partial plant name
    And I navigate to the Plant Management page
    When I enter "ros" into the plant search field
    And I click the Plant Search button
    Then plants matching the partial name should be displayed
    And the search should handle letter casing consistently

  @TC-225127G-PLANT-UI-004
  Scenario: TC-225127G-PLANT-UI-004 Verify Admin can filter plants by sub-category
    And I navigate to the Plant Management page
    When I select the sub-category "Roses"
    Then only plants belonging to the "Roses" sub-category should be displayed

  @TC-225127G-PLANT-UI-005
  Scenario: TC-225127G-PLANT-UI-005 Verify Admin can filter plants by main category
    And I navigate to the Plant Management page
    When I select the main category "Indoor"
    Then plants belonging to its sub-categories should be displayed
    And plants from other main categories should not be displayed

  @TC-225127G-PLANT-UI-006
  Scenario: TC-225127G-PLANT-UI-006 Verify Admin sees the default plant sorting order
    And I navigate to the Plant Management page
    Then plants should be displayed using the default sorting order

  @TC-225127G-PLANT-UI-007
  Scenario: TC-225127G-PLANT-UI-007 Verify Admin can sort plants by name in ascending and descending order
    And I navigate to the Plant Management page
    When I sort plants by name in ascending order
    Then plants should be displayed in alphabetical order
    When I sort plants by name in descending order
    Then plants should be displayed in reverse alphabetical order

  @TC-225127G-PLANT-UI-008
  Scenario: TC-225127G-PLANT-UI-008 Verify Admin can sort plants by price in ascending and descending order
    And I navigate to the Plant Management page
    When I sort plants by price in ascending order
    Then plants should be displayed from lowest to highest price
    When I sort plants by price in descending order
    Then plants should be displayed from highest to lowest price

  @TC-225127G-PLANT-UI-009
  Scenario: TC-225127G-PLANT-UI-009 Verify Admin can sort plants by quantity in ascending and descending order
    And I navigate to the Plant Management page
    When I sort plants by quantity in ascending order
    Then plants should be displayed from lowest to highest quantity
    When I sort plants by quantity in descending order
    Then plants should be displayed from highest to lowest quantity

  @TC-225127G-PLANT-UI-010
  Scenario: TC-225127G-PLANT-UI-010 Verify Admin sees low-stock badges below the threshold
    And I navigate to the Plant Management page
    Then plants with quantity 0 should display a low-stock badge
    And plants with quantity 4 should display a low-stock badge
    And plants with quantity 5 should not display a low-stock badge

  @TC-225127G-PLANT-UI-011
  Scenario: TC-225127G-PLANT-UI-011 Verify Admin sees plant prices formatted to two decimal places
    And I navigate to the Plant Management page
    Then plant prices should be displayed with exactly two decimal places
    And a price of 12.5 should be displayed as "12.50"
    And a price of 20 should be displayed as "20.00"

  @TC-225127G-PLANT-UI-012
  Scenario: TC-225127G-PLANT-UI-012 Verify Admin sees an empty message when no plants match the search
    And I navigate to the Plant Management page
    When I enter "ZZZ-no-match" into the plant search field
    And I click the Plant Search button
    Then the empty plant list message should be displayed
    And the message should indicate that no plants were found

  @TC-225127G-PLANT-UI-013
  Scenario: TC-225127G-PLANT-UI-013 Verify Admin can open the Add Plant form
    And I navigate to the Plant Management page
    When I click the Add Plant button
    Then the Add Plant form should be displayed
    And the plant name field should be visible
    And the category field should be visible
    And the price field should be visible
    And the quantity field should be visible
    And the Save button should be visible
    And the Cancel button should be visible

  @TC-225127G-PLANT-UI-014
  Scenario: TC-225127G-PLANT-UI-014 Verify Admin can open the Edit Plant form with existing values
    And I navigate to the Plant Management page
    When I select an existing plant and click Edit
    Then the Edit Plant form should be displayed
    And the existing plant name should be populated
    And the existing plant category should be populated
    And the existing plant price should be populated
    And the existing plant quantity should be populated

  @TC-225127G-PLANT-UI-015
  Scenario: TC-225127G-PLANT-UI-015 Verify Admin can delete an eligible plant after confirmation
    And I navigate to the Plant Management page
    When I select a plant that has no associated sales
    And I click the Delete button
    Then a delete confirmation dialog should be displayed
    When I confirm the plant deletion
    Then a plant deletion success message should be displayed
    And the deleted plant should no longer appear in the plant list

  @TC-225127G-PLANT-UI-016 @bug @BUG-PLANT-001 @identified-bugs
  Scenario: TC-225127G-PLANT-UI-016 BUG-PLANT-001 Verify UI rejects saving a plant with a zero price
    And I navigate to the Plant Management page
    When I submit a new plant with a zero price
    Then the zero-price UI submission response should be rejected with a price validation error
    And the Add Plant form should remain open
    And the price field should show the greater-than-zero validation message

  @TC-225127G-PLANT-UI-017 @bug @BUG-PLANT-002 @identified-bugs
  Scenario: TC-225127G-PLANT-UI-017 BUG-PLANT-002 Verify Admin UI low-stock status matches the plant API
    And I navigate to the Plant Management page
    Given a plant exists with quantity 5 for low-stock comparison
    When I compare its low-stock indicator in the Admin UI and API
    Then the plant UI and API low-stock indicators should match
