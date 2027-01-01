@api @plant
Feature: Plant Management API - Pagination

  Background:
    Given I am authenticated as an admin

  @TC-225127G-PLANT-API-002
  Scenario: Retrieve plants using default pagination
    When I send a GET request to "/api/admin/plants" with admin authentication
    Then the response status should be 200
    And the response body success should be true
    And the response should contain pagination information

  @TC-225127G-PLANT-API-003
  Scenario: Retrieve plants using valid pagination parameters
    When I send a GET request to "/api/admin/plants?page=1&size=5" with admin authentication
    Then the response status should be 200
    And the response body success should be true
    And the response should contain no more than 5 plants
    And the response page number should be 1

  @TC-225127G-PLANT-API-004
  Scenario: Reject invalid page number
    When I send a GET request to "/api/admin/plants?page=0" with admin authentication
    Then the response should indicate an invalid page number

  @TC-225127G-PLANT-API-005
  Scenario: Reject page size above the permitted maximum
    When I send a GET request to "/api/admin/plants?size=101" with admin authentication
    Then the response should indicate an invalid page size
