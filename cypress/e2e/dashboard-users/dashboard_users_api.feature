@dashboard-users @api
Feature: Dashboard and Users API

  @DASH-API-001
  Scenario: TC-225092R-DASH-API-001 Verify admin can view the dashboard summary when using a valid admin token
    Given I obtain a dashboard-users token as "admin"
    When I send a dashboard-users "GET" request to "/api/admin/dashboard/summary" with the stored token
    Then the response status should be 200
    And the dashboard-users response success should be true
    And the response body "message" should be "Dashboard summary retrieved successfully"
    And the dashboard-users response should contain the full dashboard summary

  @DASH-API-002
  Scenario: TC-225092R-DASH-API-002 Verify a guest cannot view the dashboard summary when no token is sent
    When I send a "GET" request to "/api/admin/dashboard/summary"
    Then the response status should be 401
    And the dashboard-users response success should be false
    And the response body "message" should be "Authentication required"

  @DASH-API-003
  Scenario: TC-225092R-DASH-API-003 Verify a client cannot view the dashboard summary when using a client token
    Given the client user "user" is set to "ACTIVE"
    And I obtain a dashboard-users token as "client"
    When I send a dashboard-users "GET" request to "/api/admin/dashboard/summary" with the stored token
    Then the response status should be 403
    And the dashboard-users response success should be false
    And the response body "message" should be "You do not have permission to access this resource"

  @DASH-API-004
  Scenario: TC-225092R-DASH-API-004 Verify admin can see updated client counts on the dashboard summary when an active client is deactivated
    Given the client user "user" is set to "ACTIVE"
    And I obtain a dashboard-users token as "admin"
    When I capture the dashboard-users summary counts via API
    And I deactivate the client user "user" via API
    And I send a dashboard-users "GET" request to "/api/admin/dashboard/summary" with the stored token
    Then the response status should be 200
    And the dashboard-users response success should be true
    And the response body "message" should be "Dashboard summary retrieved successfully"
    And the dashboard-users API user counts should reflect one deactivation

  @USER-API-001
  Scenario: TC-225092R-USER-API-001 Verify admin can view the user list with default paging and sorting when no parameters are given
    Given I obtain a dashboard-users token as "admin"
    When I send a dashboard-users "GET" request to "/api/admin/users" with the stored token
    Then the response status should be 200
    And the dashboard-users response success should be true
    And the response body "message" should be "Users retrieved successfully"
    And the dashboard-users user list should contain only clients on page 1 size 10 sorted newest first

  @USER-API-002
  Scenario: TC-225092R-USER-API-002 Verify admin can search users by a partial, case-insensitive username when using the search parameter
    Given I obtain a dashboard-users token as "admin"
    When I send a dashboard-users "GET" request to "/api/admin/users?search=NIMAL" with the stored token
    Then the response status should be 200
    And the dashboard-users response success should be true
    And the response body "message" should be "Users retrieved successfully"
    And the dashboard-users user list should have 1 user with username "nimal_01"

  @USER-API-003
  Scenario: TC-225092R-USER-API-003 Verify admin can filter users by inactive status when status=INACTIVE
    Given the client user "nimal_01" is set to "INACTIVE"
    And I obtain a dashboard-users token as "admin"
    When I send a dashboard-users "GET" request to "/api/admin/users?status=INACTIVE" with the stored token
    Then the response status should be 200
    And the dashboard-users response success should be true
    And the response body "message" should be "Users retrieved successfully"
    And every user in the dashboard-users response should have status "INACTIVE"
    And the dashboard-users response should include username "nimal_01"

  @USER-API-004
  Scenario: TC-225092R-USER-API-004 Verify admin cannot sort the user list by an unsupported field when using sortBy=password
    Given I obtain a dashboard-users token as "admin"
    When I send a dashboard-users "GET" request to "/api/admin/users?sortBy=password" with the stored token
    Then the response status should be 400
    And the dashboard-users response success should be false
    And the response body "message" should be "Invalid sortBy value. Allowed: registeredDate, username"

  @USER-API-005
  Scenario: TC-225092R-USER-API-005 Verify admin cannot request a page size above the maximum when using size=101
    Given I obtain a dashboard-users token as "admin"
    When I send a dashboard-users "GET" request to "/api/admin/users?size=101" with the stored token
    Then the response status should be 400
    And the dashboard-users response success should be false
    And the response body "message" should be "Size must be between 1 and 100"
    When I send a dashboard-users "GET" request to "/api/admin/users?size=100" with the stored token
    Then the response status should be 200
    And the dashboard-users response success should be true

  @USER-API-006
  Scenario: TC-225092R-USER-API-006 Verify admin can deactivate an active client when using a valid user id
    Given the client user "kamal_02" is set to "ACTIVE"
    And I obtain a dashboard-users token as "admin"
    When I deactivate the client user "kamal_02" via API
    Then the response status should be 200
    And the dashboard-users response success should be true
    And the response body "message" should be "User deactivated successfully."
    And the response body "data.username" should be "kamal_02"
    And the response body "data.status" should be "INACTIVE"
    When I send a dashboard-users "GET" request to "/api/admin/users?status=INACTIVE" with the stored token
    Then the dashboard-users response should include username "kamal_02"

  @USER-API-007
  Scenario: TC-225092R-USER-API-007 Verify admin cannot deactivate an already inactive client when using the same user id again
    Given the client user "kamal_02" is set to "INACTIVE"
    And I obtain a dashboard-users token as "admin"
    When I deactivate the client user "kamal_02" via API
    Then the response status should be 409
    And the dashboard-users response success should be false
    And the response body "message" should be "User is already inactive"
    And the client user "kamal_02" should have status "INACTIVE" via API

  @USER-API-008
  Scenario: TC-225092R-USER-API-008 Verify admin can activate an inactive client when using a valid user id
    Given the client user "kamal_02" is set to "INACTIVE"
    And I obtain a dashboard-users token as "admin"
    When I activate the client user "kamal_02" via API
    Then the response status should be 200
    And the dashboard-users response success should be true
    And the response body "message" should be "User activated successfully."
    And the response body "data.username" should be "kamal_02"
    And the response body "data.status" should be "ACTIVE"
    When I send a dashboard-users "GET" request to "/api/admin/users?status=ACTIVE" with the stored token
    Then the dashboard-users response should include username "kamal_02"

  @USER-API-009
  Scenario: TC-225092R-USER-API-009 Verify admin cannot deactivate a user when using a user id that does not exist
    Given I obtain a dashboard-users token as "admin"
    When I send a dashboard-users "PATCH" request to "/api/admin/users/999999/deactivate" with the stored token
    Then the response status should be 404
    And the dashboard-users response success should be false
    And the response body "message" should be "User not found"

  @USER-API-010
  Scenario: TC-225092R-USER-API-010 Verify a client cannot deactivate a user when using a client token
    Given the client user "user" is set to "ACTIVE"
    And the client user "kamal_02" is set to "ACTIVE"
    And I obtain a dashboard-users token as "client"
    When I deactivate the client user "kamal_02" using the stored token
    Then the response status should be 403
    And the dashboard-users response success should be false
    And the response body "message" should be "You do not have permission to access this resource"
    And the client user "kamal_02" should have status "ACTIVE" via API

  @USER-API-011
  Scenario: TC-225092R-USER-API-011 Verify a deactivated client cannot access a client protected endpoint when using a token issued before deactivation
    Given the client user "user" is set to "ACTIVE"
    And I obtain a dashboard-users token as "client"
    When I deactivate the client user "user" via API as admin
    And I send a dashboard-users "GET" request to "/api/client/purchases" with the stored token
    Then the response status should be 401
    And the dashboard-users response success should be false
    And the response body "message" should be "Your account is inactive. Please contact support."

  @USER-API-012
  Scenario: TC-225092R-USER-API-012 Verify admin cannot activate an already active client when using the id of an active user
    Given the client user "kamal_02" is set to "ACTIVE"
    And I obtain a dashboard-users token as "admin"
    When I activate the client user "kamal_02" via API
    Then the response status should be 409
    And the dashboard-users response success should be false
    And the response body "message" should be "User is already active"
    And the client user "kamal_02" should have status "ACTIVE" via API

  @USER-API-013
  Scenario: TC-225092R-USER-API-013 Verify admin cannot deactivate the admin account when using the admin account's id
    Given I obtain a dashboard-users token as "admin"
    When I deactivate the admin account via API
    Then the response status should be 404
    And the dashboard-users response success should be false
    And the response body "message" should be "User not found"
    And the admin account can still log in via API

  @USER-API-014
  Scenario: TC-225092R-USER-API-014 Verify admin can receive an empty user list when requesting a page after the last page
    Given I obtain a dashboard-users token as "admin"
    When I send a dashboard-users "GET" request to "/api/admin/users?page=999&size=10" with the stored token
    Then the response status should be 200
    And the dashboard-users response success should be true
    And the response body "message" should be "Users retrieved successfully"
    And the dashboard-users empty page response should have page 999 and size 10
