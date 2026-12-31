@api @plant
Feature: Plant Management API - Retrieve Plants

  Background:
    Given I am authenticated as an admin

  @TC-225127G-PLANT-API-001
  Scenario: Retrieve all plants using admin authentication
    When I send a GET request to "/api/admin/plants" with admin authentication
    Then the response status should be 200
    And the response body success should be true
    And the response should contain plant records
    And each plant should contain id name categoryId price and quantity
