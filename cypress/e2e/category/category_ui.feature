
@ui @category
Feature: Category Management UI

  @UI-001
  Scenario: TC-225002U-CAT-UI-001 Verify category list page
    Given I open the Category List page as admin
    Then the category list page should display the required elements

  @UI-002
  Scenario: TC-225002U-CAT-UI-002 Verify partial category search
    Given I open the Category List page as admin
    When I search for category "Ind"
    Then only the matching Indoor category should be displayed

  @UI-003
  Scenario: TC-225002U-CAT-UI-003 Verify case-insensitive category search
    Given I open the Category List page as admin
    When I search for category "indoor"
    Then the Indoor category should be displayed

  @UI-004
  Scenario: TC-225002U-CAT-UI-004 Verify filtering categories by parent
    Given I open the Category List page as admin
    When I filter categories by parent "Outdoor"
    Then only categories belonging to parent "Outdoor" should be displayed

  @UI-005
  Scenario: TC-225002U-CAT-UI-005 Verify default ID ascending order
    Given I open the Category List page as admin
    Then categories should be sorted by ID in ascending order

  @UI-006
  Scenario: TC-225002U-CAT-UI-006 Verify category name ascending sort
    Given I open the Category List page as admin
    When I sort categories by name in ascending order
    Then categories should be sorted by name in ascending order

  @UI-007
  Scenario: TC-225002U-CAT-UI-007 Verify category name descending sort
    Given I open the Category List page as admin
    When I sort categories by name in descending order
    Then categories should be sorted by name in descending order

  @UI-008
  Scenario: TC-225002U-CAT-UI-008 Verify Add Category navigation
    Given I open the Category List page as admin
    When I click the Add Category button
    Then the Add Category form should be displayed

  @UI-009
  Scenario: TC-225002U-CAT-UI-009 Verify validation for empty category name
    Given I open the Add Category page as admin
    When I save the category without entering a name
    Then the category name required validation should be displayed

  @UI-010
  Scenario: TC-225002U-CAT-UI-010 Verify validation for category name shorter than 3 characters
    Given I open the Add Category page as admin
    When I enter category name "IT" and save
    Then the category name length validation should be displayed

  @UI-011
  Scenario: TC-225002U-CAT-UI-011 Verify validation for category name longer than 10 characters
    Given I open the Add Category page as admin
    When I enter category name "IndoorPlants" and save
    Then the category name length validation should be displayed

  @UI-012
  Scenario: TC-225002U-CAT-UI-012 Verify creation of a main category
    Given I open the Category List page as admin
    When I ensure the main category "Outdoor" exists
    Then the main category "Outdoor" should be displayed

  @UI-013
  Scenario: TC-225002U-CAT-UI-013 Verify creation of a subcategory
    Given I open the Category List page as admin
    When I ensure subcategory "Garden" exists under "Outdoor"
    Then category "Garden" should have parent "Outdoor"

  @UI-014
  Scenario: TC-225002U-CAT-UI-014 Verify duplicate category name under the same parent
    Given I open the Add Category page as admin
    When I enter category name "Garden" under parent "Outdoor" and save
    Then the duplicate category validation should be displayed

  @UI-015
  Scenario: TC-225002U-CAT-UI-015 Verify same category name under a different parent
    Given I open the Category List page as admin
    When I ensure subcategory "Garden" exists under "Indoor"
    Then category "Garden" should have parent "Indoor"

  @BUG-CAT-001
  Scenario: TC-225002U-CAT-UI-021 Verify reset button clears the search box
    Given I open the Category List page as admin
    When I search for category "Clothing"
    And I click the Reset button
    Then the category search box should be empty

  @BUG-CAT-002
  Scenario: TC-225002U-CAT-UI-023 Verify deleted main category is removed from Parent category dropdown
    Given I open the Category List page as admin
    When I create a temporary main category
    And I delete the temporary main category
    Then the deleted category should not appear in the parent dropdown

  @BUG-CAT-003
  Scenario: TC-225002U-CAT-UI-022 Verify invalid page size falls back to default
    Given I open the Category List page as admin with invalid page size
    Then the category list should display the default 10 categories
