@auth @ui
Feature: Authentication and Access Control UI

  @AUTH-UI-003
  Scenario: TC-225111D-AUTH-UI-003 Verify guest cannot access admin pages without logging in
    Given I open the page "/admin/plants"
    Then the page address should be "/admin/login"
    And I should see the text "Admin Login"
    And the AUTH admin plants table should not be displayed