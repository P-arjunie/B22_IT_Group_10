@auth @ui
Feature: Authentication and Access Control UI

  @AUTH-UI-003
  Scenario: TC-225111D-AUTH-UI-003 Verify guest cannot access admin pages without logging in
    Given I open the page "/admin/plants"
    Then the page address should be "/admin/login"
    And I should see the text "Admin Login"
    And the AUTH admin plants table should not be displayed

  @AUTH-UI-009 @known-bug
  Scenario: TC-225111D-AUTH-UI-009 Verify the Client goes to the Plant Catalog when the returnTo value points outside the Client App
    Given I open the page "/client/login?returnTo=/client/../admin/dashboard"
    When I log in through the AUTH client login form
    Then the page address should be "/client/plants"
    And the AUTH plant catalog should be displayed 

  @AUTH-UI-010 @known-bug
  Scenario: TC-225111D-AUTH-UI-010 Verify the Admin is redirected to the login page with the session-expired message after logging out in another tab
    Given I am logged in to the AUTH admin dashboard
    When I open the AUTH admin dashboard in a second window
    And I log out from the second AUTH admin window
    And I click the Plants navigation link in the original AUTH window
    Then the page address should be "/admin/login"
    And I should see the text "Your session has expired. Please log in again."  