@api @plant
Feature: Plant Management API

  Background:
    Given I am authenticated as an admin

  @TC-225127G-PLANT-API-001
  Scenario: TC-225127G-PLANT-API-001 Verify Admin can retrieve all plants with valid authentication
    When I send a GET request to "/api/admin/plants" with admin authentication
    Then the response status should be 200
    And the response body success should be true
    And the response should contain plant records
    And each plant should contain id name categoryId price and quantity

  @TC-225127G-PLANT-API-002
  Scenario: TC-225127G-PLANT-API-002 Verify Admin can retrieve plants using default pagination
    When I send a GET request to "/api/admin/plants" with admin authentication
    Then the response status should be 200
    And the response body success should be true
    And the response should contain pagination information

  @TC-225127G-PLANT-API-003
  Scenario: TC-225127G-PLANT-API-003 Verify Admin can retrieve plants with valid pagination parameters
    When I send a GET request to "/api/admin/plants?page=1&size=5" with admin authentication
    Then the response status should be 200
    And the response body success should be true
    And the response should contain no more than 5 plants
    And the response page number should be 1

  @TC-225127G-PLANT-API-004
  Scenario: TC-225127G-PLANT-API-004 Verify Admin cannot retrieve plants with page number 0
    When I send a GET request to "/api/admin/plants?page=0" with admin authentication
    Then the response should indicate an invalid page number

  @TC-225127G-PLANT-API-005
  Scenario: TC-225127G-PLANT-API-005 Verify Admin cannot retrieve plants with page size above 100
    When I send a GET request to "/api/admin/plants?size=101" with admin authentication
    Then the response should indicate an invalid page size

  @TC-225127G-PLANT-API-006
  Scenario: TC-225127G-PLANT-API-006 Verify Admin can create a plant with valid details
    When I create a plant using the following details
      | name            | categoryId | price | quantity |
      | QA Rose API 006 | 2          | 25.50 | 10       |
    Then the response status should be 201
    And the response body success should be true
    And the created plant should contain the submitted details

  @TC-225127G-PLANT-API-007
  Scenario: TC-225127G-PLANT-API-007 Verify Admin cannot create a plant without a name
    When I create a plant without a name
    Then the response status should be 400
    And the response body success should be false
    And the response should contain a name validation message

  @TC-225127G-PLANT-API-008
  Scenario: TC-225127G-PLANT-API-008 Verify Admin cannot create a plant with a name shorter than 3 characters
    When I create a plant with name "Ab"
    Then the response status should be 400
    And the response body success should be false

  @TC-225127G-PLANT-API-009
  Scenario: TC-225127G-PLANT-API-009 Verify Admin cannot create a plant with a name longer than 25 characters
    When I create a plant with name "ABCDEFGHIJKLMNOPQRSTUVWXYZA"
    Then the response status should be 400
    And the response body success should be false

  @TC-225127G-PLANT-API-010
  Scenario: TC-225127G-PLANT-API-010 Verify Admin cannot create a plant with a duplicate name in different letter case
    Given a plant named "Rose" already exists
    When I create a plant with name "rose"
    Then the response should indicate a duplicate plant name

  @TC-225127G-PLANT-API-011
  Scenario: TC-225127G-PLANT-API-011 Verify Admin plant-name handling for leading and trailing spaces
    When I create a plant with name "  Tulip  "
    Then the response should indicate the plant name whitespace handling result

  @TC-225127G-PLANT-API-012
  Scenario: TC-225127G-PLANT-API-012 Verify Admin cannot create a plant without a category
    When I create a plant without a category
    Then the response status should be 400
    And the response body success should be false

  @TC-225127G-PLANT-API-013
  Scenario: TC-225127G-PLANT-API-013 Verify Admin cannot create a plant using a main category
    When I create a plant using main category ID 1
    Then the response should indicate an invalid plant category

  @TC-225127G-PLANT-API-014
  Scenario: TC-225127G-PLANT-API-014 Verify Admin cannot create a plant using an unknown category ID
    When I create a plant using category ID 999999
    Then the response should indicate that the category was not found

  @TC-225127G-PLANT-API-015
  Scenario: TC-225127G-PLANT-API-015 Verify Admin cannot create a plant without a price
    When I create a plant without a price
    Then the response status should be 400
    And the response body success should be false

  @TC-225127G-PLANT-API-016
  Scenario: TC-225127G-PLANT-API-016 Verify Admin cannot create a plant with a non-numeric price
    When I create a plant with price "abc"
    Then the response should indicate an invalid price

  @TC-225127G-PLANT-API-018
  Scenario: TC-225127G-PLANT-API-018 Verify Admin cannot create a plant with a negative price
    When I create a plant with price -1
    Then the response status should be 400
    And the response body success should be false

  @TC-225127G-PLANT-API-019
  Scenario: TC-225127G-PLANT-API-019 Verify Admin can create a plant at the maximum permitted price
    When I create a plant with price 10000
    Then the response status should be 201
    And the response body success should be true

  @TC-225127G-PLANT-API-020
  Scenario: TC-225127G-PLANT-API-020 Verify Admin cannot create a plant above the maximum permitted price
    When I create a plant with price 10000.01
    Then the response status should be 400
    And the response body success should be false

  @TC-225127G-PLANT-API-021
  Scenario: TC-225127G-PLANT-API-021 Verify Admin cannot create a plant price with more than two decimal places
    When I create a plant with price 10.123
    Then the response should indicate an invalid price precision

  @TC-225127G-PLANT-API-022
  Scenario: TC-225127G-PLANT-API-022 Verify Admin plant-price handling with trailing decimal zeros
    When I create a plant with price 10.500
    Then the response should indicate the trailing decimal handling result

  @TC-225127G-PLANT-API-023
  Scenario: TC-225127G-PLANT-API-023 Verify Admin cannot create a plant without a quantity
    When I create a plant without quantity
    Then the response status should be 400
    And the response body success should be false

  @TC-225127G-PLANT-API-024
  Scenario: TC-225127G-PLANT-API-024 Verify Admin cannot create a plant with a fractional quantity
    When I create a plant with quantity 2.5
    Then the response status should be 400
    And the response body success should be false

  @TC-225127G-PLANT-API-025
  Scenario: TC-225127G-PLANT-API-025 Verify Admin cannot create a plant with a negative quantity
    When I create a plant with quantity -1
    Then the response status should be 400
    And the response body success should be false

  @TC-225127G-PLANT-API-017 @bug @BUG-PLANT-001 @identified-bugs
  Scenario: TC-225127G-PLANT-API-017 BUG-PLANT-001 Verify API rejects a plant price of zero
    When I create a plant with price 0
    Then the zero-price API response should be rejected with a price validation message
    And the plant should not be created
