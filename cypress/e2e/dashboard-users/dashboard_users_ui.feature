@dashboard-users @ui
Feature: Dashboard and Users UI

  @DASH-UI-001
  Scenario: TC-225092R-DASH-UI-001 Verify admin can access the Dashboard when logging in with valid credentials
    Given I open the page "/admin/login"
    When I log in on the admin login page with valid admin credentials
    Then the page address should be "/admin/dashboard"
    And the dashboard should display all four summary cards

  @DASH-UI-002
  Scenario: TC-225092R-DASH-UI-002 Verify admin can see matching plant totals and low stock on the Dashboard when plants have quantity 0, 4 and 5
    Given boundary test plants exist with quantities 0, 4 and 5
    And I am logged in as admin and open "/admin/plants"
    When I note the plant total and Low badge count on the plants page
    And I open "/admin/dashboard" as logged in admin
    Then the dashboard plant total and low stock counts should match the plants page

  @DASH-UI-003
  Scenario: TC-225092R-DASH-UI-003 Verify admin can see matching category counts on the Dashboard when categories exist in the category list
    Given I am logged in as admin and open "/admin/categories"
    When I note the main and sub-category counts on the categories page
    And I open "/admin/dashboard" as logged in admin
    Then the dashboard category counts should match the categories page

  @DASH-UI-004
  Scenario: TC-225092R-DASH-UI-004 Verify admin can see updated sales total and revenue on the Dashboard when a plant is sold from the Sell Plant page
    Given a sellable test plant exists priced 12.50 with quantity 5
    And I am logged in as admin and open "/admin/dashboard"
    When I note the dashboard sales total and revenue
    And I sell quantity 2 of the test plant on "/admin/sales/new"
    And I open "/admin/dashboard" as logged in admin
    Then the dashboard sales total should increase by 1 and revenue should increase by 25.00

  @DASH-UI-005
  Scenario: TC-225092R-DASH-UI-005 Verify admin can see updated client user counts on the Dashboard when a client is deactivated
    Given the client user "user" is set to "ACTIVE"
    And I am logged in as admin and open "/admin/dashboard"
    When I note the dashboard client user counts
    And I open "/admin/users" as logged in admin
    And I click "Deactivate" on user row "user"
    And I confirm the deactivate dialog
    And I open "/admin/dashboard" as logged in admin
    Then the dashboard client user counts should reflect one deactivation

  @DASH-UI-006
  Scenario: TC-225092R-DASH-UI-006 Verify a guest cannot access the Dashboard or Users page when not logged in
    When I open the page "/admin/dashboard"
    Then the page address should be "/admin/login"
    When I open the page "/admin/users"
    Then the page address should be "/admin/login"

  @DASH-UI-007
  Scenario: TC-225092R-DASH-UI-007 Verify admin can see the current page highlighted in the navigation menu when moving between the Dashboard and Users pages
    Given I am logged in as admin and open "/admin/dashboard"
    Then the "Dashboard" navigation item should be active
    When I click the "Users" navigation item
    Then the page address should be "/admin/users"
    And the "Users" navigation item should be active

  @DASH-UI-008
  Scenario: TC-225092R-DASH-UI-008 Verify the View users link on the Client Users Dashboard card opens the Users page
    Given I am logged in as admin and open "/admin/dashboard"
    When I click the "View users" link on the "Client Users" card
    Then the page address should be "/admin/users"
    And the "Users" navigation item should be active

  @USER-UI-001
  Scenario: TC-225092R-USER-UI-001 Verify admin can view client accounts only on the Users page when opening /admin/users
    Given I am logged in as admin and open "/admin/users"
    Then the users table should display the required columns
    And the "admin" account should not appear in the users list

  @USER-UI-002
  Scenario: TC-225092R-USER-UI-002 Verify admin can see green Active and grey Inactive status badges on the Users page when users have different statuses
    Given the client user "user" is set to "ACTIVE"
    And the client user "kamal_02" is set to "INACTIVE"
    And I am logged in as admin and open "/admin/users"
    Then user row "user" should have a green "Active" badge
    And user row "kamal_02" should have a grey "Inactive" badge

  @USER-UI-003
  Scenario: TC-225092R-USER-UI-003 Verify admin can search users by a partial, case-insensitive username when entering text in the search box
    Given I am logged in as admin and open "/admin/users"
    When I search for "NIMAL" on the users page
    Then the users table should list only username "nimal_01"
    When I search for "NIM" on the users page
    Then the users table should list only username "nimal_01"
    When I search for "N" on the users page
    Then the users table should include username "nimal_01"
    When I reset the users page filters
    Then the users table should show all client users

  @USER-UI-004
  Scenario: TC-225092R-USER-UI-004 Verify admin can filter users by inactive status when selecting the Inactive filter
    Given the client user "user" is set to "ACTIVE"
    And the client user "kamal_02" is set to "INACTIVE"
    And I am logged in as admin and open "/admin/users"
    Then the status filter should default to "All" and show both Active and Inactive users
    When I select status filter "Inactive" on the users page
    Then every visible user row should have status "Inactive"

  @USER-UI-005
  Scenario: TC-225092R-USER-UI-005 Verify admin can view users sorted newest first on the Users page when no sorting is applied
    Given I am logged in as admin and open "/admin/users"
    Then the users should be sorted by Registered Date descending

  @USER-UI-006
  Scenario: TC-225092R-USER-UI-006 Verify admin can see the 'No users found' message when searching with text that matches no user
    Given I am logged in as admin and open "/admin/users"
    When I search for "zzzzzz" on the users page
    Then I should see the text "No users found"

  @USER-UI-007
  Scenario: TC-225092R-USER-UI-007 Verify admin can cancel the Deactivate user dialog without changing the user's status
    Given the client user "user" is set to "ACTIVE"
    And I am logged in as admin and open "/admin/users"
    And I watch for deactivate user API requests
    When I select user row "user"
    And I click "Deactivate" on the selected user row
    Then the deactivate confirmation dialog should be visible
    When I click "Cancel" in the confirmation dialog
    Then the deactivate confirmation dialog should be closed
    And no deactivate user API request should have been sent
    And the selected user row should still be "Active" with a "Deactivate" button
    And no deactivation success message should be displayed

  @USER-UI-008
  Scenario: TC-225092R-USER-UI-008 Verify admin can deactivate an active user when confirming the prompt
    Given the client user "user" is set to "ACTIVE"
    And I am logged in as admin and open "/admin/users"
    When I select user row "user"
    And I click "Deactivate" on the selected user row
    And I confirm the deactivate dialog
    Then I should see the text "User deactivated successfully."
    And the selected user row should now be "Inactive" with an "Activate" button

  @USER-UI-009
  Scenario: TC-225092R-USER-UI-009 Verify an inactive client cannot log in to the Client App when entering correct credentials
    Given the client user "user" is set to "INACTIVE"
    And I open the page "/client/login"
    When I log in on the client login page with valid client credentials
    Then I should see the inactive client login error "Your account is inactive. Please contact support."

  @USER-UI-010
  Scenario: TC-225092R-USER-UI-010 Verify admin can activate an inactive user when clicking Activate without a confirmation prompt
    Given the client user "user" is set to "INACTIVE"
    And I am logged in as admin and open "/admin/users"
    When I select user row "user"
    And I click "Activate" on the selected user row
    Then no confirmation dialog should be visible
    And I should see the text "User activated successfully."
    And the selected user row should now be "Active" with a "Deactivate" button
