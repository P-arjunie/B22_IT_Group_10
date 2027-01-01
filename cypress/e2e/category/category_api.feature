
@API
Feature: Category Management API

  @API-001
  Scenario: TC-225002U-CAT-API-001 Verify admin can retrieve category list
    When I request "/api/admin/categories" from the category API
    Then the response status should be 200
    And the category list should be returned successfully

  @API-002
  Scenario: TC-225002U-CAT-API-002 Verify partial category name search
    When I request "/api/admin/categories?search=Ind" from the category API
    Then the response status should be 200
    And the search results should include category "Indoor"

  @API-003
  Scenario: TC-225002U-CAT-API-003 Verify case insensitive category search
    When I request "/api/admin/categories?search=indoor" from the category API
    Then the response status should be 200
    And the search results should include category "Indoor"

  @API-004
  Scenario: TC-225002U-CAT-API-004 Verify filtering categories by parent ID
    When I request "/api/admin/categories?parentId=2" from the category API
    Then the response status should be 200
    And all returned categories should belong to parent ID 2

  @API-005
  Scenario: TC-225002U-CAT-API-005 Verify category pagination
    When I request "/api/admin/categories?page=1&size=2" from the category API
    Then the response status should be 200
    And the category page should contain 2 records

  @API-006
  Scenario: TC-225002U-CAT-API-006 Verify categories sorted by name ascending
    When I request "/api/admin/categories?sortBy=name&sortDir=asc" from the category API
    Then the response status should be 200
    And categories should be sorted by name ascending

  @API-007
  Scenario: TC-225002U-CAT-API-007 Verify categories sorted by name descending
    When I request "/api/admin/categories?sortBy=name&sortDir=desc" from the category API
    Then the response status should be 200
    And categories should be sorted by name descending

  @API-008
  Scenario: TC-225002U-CAT-API-008 Verify invalid page number
    When I request "/api/admin/categories?page=-1" from the category API
    Then the response status should be 400

  @API-009
  Scenario: TC-225002U-CAT-API-009 Verify invalid page size
    When I request "/api/admin/categories?size=101" from the category API
    Then the response status should be 400

  @API-010
  Scenario: TC-225002U-CAT-API-010 Verify invalid sort field
    When I request "/api/admin/categories?sortBy=invalidField&sortDir=asc" from the category API
    Then the response status should be 400

  @API-011
  Scenario: TC-225002U-CAT-API-011 Verify creating a main category
    When I create a temporary main category through the API
    Then the category should be created successfully and cleaned up

  @API-012
  Scenario: TC-225002U-CAT-API-012 Verify creating a subcategory
    When I create a temporary subcategory through the API
    Then the category should be created successfully and cleaned up

  @API-013
  Scenario: TC-225002U-CAT-API-013 Verify empty category name validation
    When I submit a category with an empty name through the API
    Then the response status should be 400

  @API-014
  Scenario: TC-225002U-CAT-API-014 Verify updating a category
    When I create a temporary category and update it through the API
    Then the category should be updated successfully and cleaned up

  @API-015
  Scenario: TC-225002U-CAT-API-015 Verify deleting a category
    When I create a temporary category and delete it through the API
    Then the category should be deleted successfully
