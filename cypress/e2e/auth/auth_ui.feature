@auth @ui
Feature: Authentication and Access Control UI

  @authRemaining @AUTH-UI-001 @authLogout
  Scenario: TC-225111D-AUTH-UI-001 Admin logout returns to Admin Login
    Given I am logged in to the AUTH admin dashboard
    When I click the AUTH admin logout button
    Then the page address should be "/admin/login"
    And I should see the text "Admin Login"
    And I should see the text "You have been logged out successfully."

  @authRemaining @AUTH-UI-002 @authLogout
  Scenario: TC-225111D-AUTH-UI-002 Client logout returns to the catalog as a guest
    Given I am on the AUTH purchases page as a client
    When I click the AUTH client logout button
    Then the page address should be "/client/plants"
    And the AUTH plant catalog should be displayed
    And I should see the text "You have been logged out successfully."
    And the AUTH header should show guest access
  
  @AUTH-UI-003
  Scenario: TC-225111D-AUTH-UI-003 Verify guest cannot access admin pages without logging in
    Given I open the page "/admin/plants"
    Then the page address should be "/admin/login"
    And I should see the text "Admin Login"
    And the AUTH admin plants table should not be displayed

  @authRemaining @AUTH-UI-004 @authNavigation
  Scenario: TC-225111D-AUTH-UI-004 Guest returns to My Purchases after login
    Given I open the page "/client/purchases"
    Then AUTH client login should retain the purchases destination
    When I log in through the AUTH client login form
    Then the page address should be "/client/purchases"
    And the AUTH purchases page should be visible

  @authRemaining @AUTH-UI-005 @authNavigation
  Scenario: TC-225111D-AUTH-UI-005 Client login links open the catalog and registration
    Given I open the page "/client/login"
    When I follow the AUTH guest link
    Then the page address should be "/client/plants"
    And the AUTH plant catalog should be displayed
    When I go back in the AUTH browser
    Then the page address should be "/client/login"
    When I follow the AUTH registration link
    Then the page address should be "/client/register"
    And the AUTH registration form should be visible

  @authRemaining @AUTH-UI-006 @authRoles
  Scenario: TC-225111D-AUTH-UI-006 A client cannot open the admin dashboard
    Given I am on the AUTH purchases page as a client
    When I open the page "/admin/dashboard"
    Then the page address should be "/admin/login"
    And I should see the text "Admin Login"
    And the AUTH dashboard should be absent

  @authRemaining @AUTH-UI-007 @authNavigation
  Scenario: TC-225111D-AUTH-UI-007 Guests can browse the catalog from either client URL
    Given I open the page "/client/plants"
    Then the page address should be "/client/plants"
    And the AUTH plant catalog should be displayed
    And the AUTH header should show guest access
    When I open the page "/client"
    Then the page address should be "/client/plants"
    And the AUTH plant catalog should be displayed
    And the AUTH header should show guest access

  @authRemaining @AUTH-UI-008 @authRoles
  Scenario: TC-225111D-AUTH-UI-008 An admin session does not grant access to client purchases
    Given I sign in through the AUTH admin form
    When I open the page "/client/purchases"
    Then AUTH client login should retain the purchases destination  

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

  @authRemaining @AUTH-UI-011 @authLogout
  Scenario: TC-225111D-AUTH-UI-011 Back and direct navigation cannot reopen the dashboard after logout
    Given the AUTH dashboard is open with protected browser history
    When I click the AUTH admin logout button
    Then the page address should be "/admin/login"
    When I go back in the AUTH browser
    Then the page address should be "/admin/login"
    And I should see the text "Admin Login"
    And the AUTH dashboard should be absent
    When I open the page "/admin/dashboard"
    Then the page address should be "/admin/login"
    And I should see the text "Admin Login"
    And the AUTH dashboard should be absent

  @authRemaining @AUTH-UI-012 @authLogout
  Scenario: TC-225111D-AUTH-UI-012 My Purchases stays protected after client logout
    Given I am on the AUTH purchases page as a client
    When I click the AUTH client logout button
    Then the page address should be "/client/plants"
    And the AUTH header should show guest access
    When I open the page "/client/purchases"
    Then AUTH client login should retain the purchases destination

  @authRemaining @AUTH-UI-013 @authWindows
  Scenario: TC-225111D-AUTH-UI-013 Admin logout preserves the client session
    Given I sign in through the AUTH admin form
    And I sign in as a client in a second AUTH window
    When I click the AUTH admin logout button
    Then the page address should be "/admin/login"
    And I should see the text "You have been logged out successfully."
    When I reload purchases in the second AUTH window
    Then the second AUTH window should still show authenticated purchases

  @authRemaining @AUTH-UI-014 @authWindows
  Scenario: TC-225111D-AUTH-UI-014 Client logout preserves the admin session
    Given I sign in through the AUTH admin form
    And I sign in as a client in a second AUTH window
    When I log out the client in the second AUTH window
    And I reload the original AUTH dashboard
    Then the page address should be "/admin/dashboard"
    And the AUTH dashboard should still be authenticated

  @authRemaining @AUTH-UI-015 @authRoles
  Scenario: TC-225111D-AUTH-UI-015 A client cannot access admin Categories
    Given I am on the AUTH purchases page as a client
    When I open the page "/admin/categories"
    Then the page address should be "/admin/login"
    And I should see the text "Admin Login"
    And the AUTH categories table should be absent