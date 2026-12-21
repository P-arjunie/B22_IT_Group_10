Feature: Smoke test - the application is running

  @smoke @api
  Scenario: Health endpoint reports the application and database as UP
    When I send a "GET" request to "/api/health"
    Then the response status should be 200
    And the response body "data.status" should be "UP"
    And the response body "data.database" should be "UP"

  @smoke @ui
  Scenario: Admin login page opens
    Given I open the page "/admin/login"
    Then I should see the text "Admin Login"