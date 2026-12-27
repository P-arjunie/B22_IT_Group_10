@sales @ui
Feature: Sales Management UI

  @SALES-UI-015
  Scenario: TC-225117C-SALES-UI-015 Verify a Guest cannot open the Sales page when not logged in to the Admin App
    Given I open the page "/admin/sales"
    Then the page address should be "/admin/login"
    And I should see the text "Admin Login"