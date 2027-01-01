@client @api
Feature: Client App and Shopping Process API

  @CLIENT-API-001
  Scenario: TC-225010R-CLIENT-API-001 Verify Guest can register successfully when using valid full name, email, username and password
    When I send a CLIENT registration request with valid unique user data
    Then the response status should be 201
    And the CLIENT response success should be true
    And the CLIENT registered account should have role "CLIENT" and status "ACTIVE"

  @CLIENT-API-002
  Scenario: TC-225010R-CLIENT-API-002 Verify Guest cannot register when using a Full Name with 1 character
    When I send a CLIENT registration request with fullName "A"
    Then the response status should be 400
    And the CLIENT response success should be false
    And the response body "message" should be "Validation failed"
    And the response body "errors.fullName" should be "Full name must be between 2 and 50 characters"

  @CLIENT-API-003
  Scenario: TC-225010R-CLIENT-API-003 Verify Guest cannot register when using an email without a domain extension
    When I send a CLIENT registration request with email "john@gmail"
    Then the response status should be 400
    And the CLIENT response success should be false
    And the response body "message" should be "Validation failed"
    And the response body "errors.email" should be "Please enter a valid email address"

  @CLIENT-API-004
  Scenario: TC-225010R-CLIENT-API-004 Verify Guest cannot register when using an existing email in different letter case
    Given a CLIENT account already exists with a unique email
    When I send a CLIENT registration request using that same email in uppercase
    Then the response status should be 409
    And the CLIENT response success should be false
    And the response body "errors.email" should be "Email is already registered"

  @CLIENT-API-005
  Scenario: TC-225010R-CLIENT-API-005 Verify Guest cannot register when using a username with 3 characters
    When I send a CLIENT registration request with username "abc"
    Then the response status should be 400
    And the CLIENT response success should be false
    And the response body "message" should be "Validation failed"
    And the response body "errors.username" should be "Username must be between 4 and 20 characters"

  @CLIENT-API-006
  Scenario: TC-225010R-CLIENT-API-006 Verify Guest can find a plant when searching with the capital letters ALO
    Given CLIENT catalog plants with prefix "Aloe" and "Fern" exist
    When I send a "GET" request to "/api/client/public/plants?search=ALO"
    Then the response status should be 200
    And the CLIENT response success should be true
    And the CLIENT catalog response should include the created Aloe plant and exclude the Fern plant

  @CLIENT-API-007
  Scenario: TC-225010R-CLIENT-API-007 Verify Guest can see plants of all sub-categories when filtering by a main category
    Given a CLIENT main category with two sub-categories and one plant in each exists
    When I send a CLIENT public plants request filtered by that main category
    Then the response status should be 200
    And the CLIENT response success should be true
    And the CLIENT catalog response should include both main-category plants

  @CLIENT-API-008
  Scenario: TC-225010R-CLIENT-API-008 Verify Guest can see plants in descending price order when sorting by price
    Given a CLIENT plant exists with price 12.50 and stock 10
    And a second CLIENT plant exists with price 8.00 and stock 4
    When I send a "GET" request to "/api/client/public/plants?sortBy=price&sortDir=desc&size=100"
    Then the response status should be 200
    And the CLIENT response success should be true
    And the CLIENT catalog response prices should be sorted in descending order

  @CLIENT-API-009
  Scenario: TC-225010R-CLIENT-API-009 Verify Guest can see the exact stock when viewing a plant with stock 4
    Given a CLIENT plant exists with price 8.00 and stock 4
    When I send a CLIENT public plant details request for the created plant
    Then the response status should be 200
    And the CLIENT response success should be true
    And the response body "data.stockLabel" should be "Only 4 left"
    And the CLIENT plant details availableQuantity should be 4

  @CLIENT-API-010
  Scenario: TC-225010R-CLIENT-API-010 Verify Guest cannot see the exact stock when viewing a plant with stock 5
    Given a CLIENT plant exists with price 7.00 and stock 5
    When I send a CLIENT public plant details request for the created plant
    Then the response status should be 200
    And the CLIENT response success should be true
    And the response body "data.stockLabel" should be "In Stock"
    And the CLIENT plant details availableQuantity should be hidden

  @CLIENT-API-011
  Scenario: TC-225010R-CLIENT-API-011 Verify Guest cannot view plant details when using a plant ID that does not exist
    When I send a "GET" request to "/api/client/public/plants/999999"
    Then the response status should be 404
    And the CLIENT response success should be false
    And the response body "message" should be "Plant not found"

  @CLIENT-API-012 @bug @BUG-CLIENT-001
  Scenario: TC-225010R-CLIENT-API-012 Verify Client can buy a plant when using a valid quantity of 1
    Given a CLIENT plant exists with price 12.50 and stock 10
    And I obtain a CLIENT token as "client"
    When I send a CLIENT purchase request for the created plant with quantity 1
    Then the response status should be 201
    And the CLIENT response success should be true
    And the CLIENT purchase totalPrice should be 12.5
    When I check the created CLIENT plant stock as admin
    Then the response status should be 200
    And the CLIENT plant stock quantity should be 9

  @CLIENT-API-013
  Scenario: TC-225010R-CLIENT-API-013 Verify Client cannot buy a plant when using quantity 0
    Given a CLIENT plant exists with price 12.50 and stock 10
    And I obtain a CLIENT token as "client"
    When I send a CLIENT purchase request for the created plant with quantity 0
    Then the response status should be 400
    And the CLIENT response success should be false
    And the response body "message" should be "Validation failed"
    And the response body "errors.quantity" should be "Quantity must be greater than 0"
    When I check the created CLIENT plant stock as admin
    Then the response status should be 200
    And the CLIENT plant stock quantity should be 10

  @CLIENT-API-014
  Scenario: TC-225010R-CLIENT-API-014 Verify Client cannot buy a plant when using the decimal quantity 1.5
    Given a CLIENT plant exists with price 12.50 and stock 10
    And I obtain a CLIENT token as "client"
    When I send a CLIENT purchase request for the created plant with decimal quantity 1.5
    Then the response status should be 400
    And the CLIENT response success should be false
    And the response body "message" should be "Validation failed"
    And the response body "errors.quantity" should be "Quantity must be a whole number"

  @CLIENT-API-015
  Scenario: TC-225010R-CLIENT-API-015 Verify Client cannot buy a plant when the plant has stock 0
    Given a CLIENT plant exists with price 6.00 and stock 0
    And I obtain a CLIENT token as "client"
    When I send a CLIENT purchase request for the created plant with quantity 1
    Then the response status should be 409
    And the CLIENT response success should be false
    And the response body "message" should be "This plant is out of stock"
    When I check the created CLIENT plant stock as admin
    Then the response status should be 200
    And the CLIENT plant stock quantity should be 0

  @CLIENT-API-016 @bug @BUG-CLIENT-001
  Scenario: TC-225010R-CLIENT-API-016 Verify Client can buy a plant when using a quantity equal to the remaining stock
    Given a CLIENT plant exists with price 5.50 and stock 4
    And I obtain a CLIENT token as "client"
    When I send a CLIENT purchase request for the created plant with quantity 4
    Then the response status should be 201
    And the CLIENT response success should be true
    When I check the created CLIENT plant stock as admin
    Then the response status should be 200
    And the CLIENT plant stock quantity should be 0

  @CLIENT-API-017 @bug @BUG-CLIENT-002
  Scenario: TC-225010R-CLIENT-API-017 Verify Client can see only their own purchases when viewing My Purchases
    Given the default CLIENT user has at least one purchase
    And I register and log in a fresh CLIENT user with zero purchases
    When I send a CLIENT "GET" request to "/api/client/purchases" with the stored token
    Then the response status should be 200
    And the CLIENT response success should be true
    And the CLIENT purchases list should be empty

  @CLIENT-API-018
  Scenario: TC-225010R-CLIENT-API-018 Verify Client can see the old unit price when viewing a purchase made before a price change
    Given a CLIENT plant exists with price 12.50 and stock 10
    And I obtain a CLIENT token as "client"
    When I send a CLIENT purchase request for the created plant with quantity 1
    Then the response status should be 201
    When the Admin updates the created CLIENT plant price to 20.00
    And I send a CLIENT "GET" request to "/api/client/purchases?size=100" with the stored token
    Then the response status should be 200
    And the CLIENT purchase record for the created plant should keep unitPrice 12.5 and totalPrice 12.5

  @CLIENT-API-019 @bug @BUG-CLIENT-001
  Scenario: TC-225010R-CLIENT-API-019 Verify only one Client can buy the last item when two Clients send a purchase at the same moment
    Given a CLIENT plant exists with price 5.00 and stock 1
    And I obtain a CLIENT token as "client"
    When I send two simultaneous CLIENT purchase requests for the created plant with quantity 1
    Then exactly one concurrent CLIENT purchase should succeed and stock should be 0

  @CLIENT-API-020
  Scenario: TC-225010R-CLIENT-API-020 Verify Guest cannot register when using a password without an uppercase letter
    When I send a CLIENT registration request with password "abc12345"
    Then the response status should be 400
    And the CLIENT response success should be false
    And the response body "message" should be "Validation failed"
    And the response body "errors.password" should be "Password must contain at least one uppercase letter, one lowercase letter and one number"

  @CLIENT-API-BUG-003 @bug @BUG-CLIENT-003
  Scenario: BUG-CLIENT-003 Verify a Client registered via the API can log in with valid credentials
    Given I register a new CLIENT account directly via the API
    Then the response status should be 201
    And the CLIENT response success should be true
    When I log in via API with the newly registered CLIENT credentials
    Then the response status should be 200
    And the CLIENT response success should be true
    And the response body "message" should be "Login successful"
