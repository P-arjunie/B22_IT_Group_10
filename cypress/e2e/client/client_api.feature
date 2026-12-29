@client @api
Feature: Client App and Shopping Process API Bugs

  @CLIENT-API-012 @bug @BUG-CLIENT-001
  Scenario: TC-225010R-CLIENT-API-012 Verify Client purchase reduces plant stock from 10 to 9
    Given a CLIENT plant exists with price 12.50 and stock 10
    And I obtain a CLIENT token as "client"
    When I send a CLIENT purchase request for the created plant with quantity 1
    Then the response status should be 201
    And the CLIENT response success should be true
    When I check the created CLIENT plant stock as admin
    Then the response status should be 200
    And the CLIENT plant stock quantity should be 9

  @CLIENT-API-016 @bug @BUG-CLIENT-001
  Scenario: TC-225010R-CLIENT-API-016 Verify buying all remaining stock reduces plant stock from 4 to 0
    Given a CLIENT plant exists with price 5.50 and stock 4
    And I obtain a CLIENT token as "client"
    When I send a CLIENT purchase request for the created plant with quantity 4
    Then the response status should be 201
    And the CLIENT response success should be true
    When I check the created CLIENT plant stock as admin
    Then the response status should be 200
    And the CLIENT plant stock quantity should be 0

  @CLIENT-API-017 @bug @BUG-CLIENT-002
  Scenario: TC-225010R-CLIENT-API-017 Verify Client sees only their own purchases when viewing My Purchases
    Given the default CLIENT user has at least one purchase
    And I register and log in a fresh CLIENT user with zero purchases
    When I send a CLIENT "GET" request to "/api/client/purchases" with the stored token
    Then the response status should be 200
    And the CLIENT response success should be true
    And the CLIENT purchases list should be empty

  @CLIENT-API-BUG-003 @bug @BUG-CLIENT-003
  Scenario: BUG-CLIENT-003 Verify a Client registered via the API can log in with valid credentials
    Given I register a new CLIENT account directly via the API
    Then the response status should be 201
    And the CLIENT response success should be true
    When I log in via API with the newly registered CLIENT credentials
    Then the response status should be 200
    And the CLIENT response success should be true
    And the response body "message" should be "Login successful"
